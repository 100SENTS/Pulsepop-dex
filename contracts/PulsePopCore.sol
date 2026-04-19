// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PulsePopCore
 * @dev The decentralized Gamified Perpetual Exchange for PulsePop.
 * Hardcoded to use Ethereum DAI on PulseChain.
 */
contract PulsePopCore is ERC20, ReentrancyGuard, Ownable {
    // Hardcoded Addresses for foolproof deployment
    IERC20 public constant DAI = IERC20(0xefD766cCb38EaF1dfd701853BFCe31359239F305);
    address public masterWallet = 0xC6411B896173dEd4AB211912E368EC8E2E0519A2;

    uint256 public constant FEE_PERCENT = 10; // 0.1% (Denominator 10000)
    
    struct Ritual {
        uint256 id;
        address mortal;
        string asset;
        bool isLong;
        uint256 leverage;
        uint256 collateral;
        uint256 size;
        uint256 entryPrice;
        uint256 closePrice;
        int256 realizedPnL;
        bool isActive;
    }

    mapping(uint256 => Ritual) public rituals;
    uint256 public ritualCount;

    // Tracking for the new Personal Profile / Wallet Dashboard
    mapping(address => uint256[]) private userRitualIds;
    mapping(address => uint256) public userSacrificedLiquidity;

    event TributeSacrificed(address indexed user, uint256 amount);
    event FundsResurrected(address indexed user, uint256 amount);
    event RitualSummoned(uint256 indexed id, address indexed user, string asset, uint256 size, uint256 entryPrice);
    event RitualBanished(uint256 indexed id, address indexed user, uint256 closePrice, int256 pnl, uint256 payout);

    constructor() ERC20("PulsePop Liquidity Provider", "PLP") {}

    // --- TIER ENGINE ---
    function getUserTierLimit(address _user) public view returns (uint256) {
        uint256 liq = userSacrificedLiquidity[_user];
        uint256 trades = userRitualIds[_user].length;

        if (liq >= 666666 * 10**18) return 666666666 * 10**18; // 🐐 THE BEAST
        if (liq >= 66666 * 10**18) return 66666666 * 10**18;   // 🩸 HIGH PRIEST
        if (liq >= 6666 * 10**18) return 6666666 * 10**18;     // 🦇 ACOLYTE
        if (trades >= 66) return 666666 * 10**18;              // 🔮 CULTIST
        if (trades >= 10) return 66666 * 10**18;               // 🕯️ INITIATE
        return 6666 * 10**18;                                  // 💀 MORTAL FLESH
    }

    // --- THE BLOOD POOL (VAULT) ---
    function sacrificeTribute(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Offer a valid tribute");
        
        uint256 vaultBalance = DAI.balanceOf(address(this));
        
        require(DAI.transferFrom(msg.sender, address(this), _amount), "DAI Transfer failed");
        
        uint256 plpToMint = totalSupply() == 0 ? _amount : (_amount * totalSupply()) / vaultBalance;
        _mint(msg.sender, plpToMint);

        userSacrificedLiquidity[msg.sender] += _amount;
        emit TributeSacrificed(msg.sender, _amount);
    }

    function resurrectFunds(uint256 _plpAmount) external nonReentrant {
        require(balanceOf(msg.sender) >= _plpAmount, "Insufficient PLP");

        uint256 daiToReturn = (_plpAmount * DAI.balanceOf(address(this))) / totalSupply();
        
        _burn(msg.sender, _plpAmount);
        require(DAI.transfer(msg.sender, daiToReturn), "DAI Transfer failed");

        if (daiToReturn > userSacrificedLiquidity[msg.sender]) {
            userSacrificedLiquidity[msg.sender] = 0;
        } else {
            userSacrificedLiquidity[msg.sender] -= daiToReturn;
        }

        emit FundsResurrected(msg.sender, daiToReturn);
    }

    // --- TRADING (RITUALS) ---
    
    // Open a Trade
    function performRitual(string memory _asset, bool _isLong, uint256 _collateral, uint256 _leverage, uint256 _oraclePrice) external nonReentrant {
        uint256 size = _collateral * _leverage;
        require(size <= getUserTierLimit(msg.sender), "Ritual exceeds Tier Limit");
        
        uint256 fee = (size * FEE_PERCENT) / 10000;
        uint256 totalRequired = _collateral + fee;

        require(DAI.transferFrom(msg.sender, address(this), totalRequired), "DAI Transfer failed");
        require(DAI.transfer(masterWallet, fee), "Fee transfer failed");

        uint256 id = ++ritualCount;
        rituals[id] = Ritual({
            id: id,
            mortal: msg.sender,
            asset: _asset,
            isLong: _isLong,
            leverage: _leverage,
            collateral: _collateral,
            size: size,
            entryPrice: _oraclePrice,
            closePrice: 0,
            realizedPnL: 0,
            isActive: true
        });

        userRitualIds[msg.sender].push(id);
        emit RitualSummoned(id, msg.sender, _asset, size, _oraclePrice);
    }

    // Close a Trade
    function banishRitual(uint256 _id, uint256 _oraclePrice) external nonReentrant {
        Ritual storage r = rituals[_id];
        require(r.isActive, "Ritual already banished");
        require(r.mortal == msg.sender, "Not your ritual");

        r.isActive = false;
        r.closePrice = _oraclePrice;

        // Calculate PnL: (Price Difference / Entry Price) * Size
        int256 priceDiff = r.isLong 
            ? int256(_oraclePrice) - int256(r.entryPrice)
            : int256(r.entryPrice) - int256(_oraclePrice);

        // Scale by 1e18 to prevent integer division zeroing
        int256 pnl = (priceDiff * 1e18 / int256(r.entryPrice)) * int256(r.size) / 1e18;
        r.realizedPnL = pnl;

        uint256 payout = 0;
        int256 totalReturn = int256(r.collateral) + pnl;

        // If totalReturn is <= 0, the user was Liquidated. The Vault keeps the collateral.
        if (totalReturn > 0) {
            payout = uint256(totalReturn);
            // Protect the vault: ensure we don't pay out more than the vault has
            require(DAI.balanceOf(address(this)) >= payout, "Vault liquidity drained");
            require(DAI.transfer(msg.sender, payout), "Payout transfer failed");
        }

        emit RitualBanished(_id, msg.sender, _oraclePrice, pnl, payout);
    }

    // --- FRONTEND DATA FETCHERS (For Personal Profile Dashboard) ---
    
    // Returns all rituals (active and historical) for a specific user
    function getUserHistory(address _user) external view returns (Ritual[] memory) {
        uint256[] memory ids = userRitualIds[_user];
        Ritual[] memory userHistory = new Ritual[](ids.length);
        for (uint i = 0; i < ids.length; i++) {
            userHistory[i] = rituals[ids[i]];
        }
        return userHistory;
    }

    // Returns vault stats for the UI
    function getVaultStats() external view returns (uint256 totalLiquidity, uint256 currentPLPSupply) {
        return (DAI.balanceOf(address(this)), totalSupply());
    }

    // Admin function to update master wallet if ever compromised
    function setMasterWallet(address _newMaster) external onlyOwner {
        masterWallet = _newMaster;
    }
}