import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { 
  TrendingUp, TrendingDown, Wallet, Shield, Zap, 
  Gift, Trophy, X, ChevronDown, CheckCircle2,
  Skull, Rocket, Menu, BookOpen, ShieldCheck, Droplet, ArrowRight, Activity, Anchor, Settings, Lock, GripVertical, Flame, Info, User
} from 'lucide-react';

// --- CONFIG & CONSTANTS ---
const ASSETS = [
  { symbol: 'PLS', price: 0.000052, color: 'bg-cyan-300', dsPath: 'pulsechain/0xe56043671df55de5cdf8459710433c10324de0ae' },
  { symbol: 'INC', price: 2.15, color: 'bg-green-300', dsPath: 'pulsechain/0xf808bb6265e9ca27002c0a04562bf50d4fe37eaa' },
  { symbol: 'HEX', price: 0.0018, color: 'bg-pink-300', dsPath: 'pulsechain/0xf1f4ee610b2babb05c635f726ef8b0c568c8dc65' },
  { symbol: 'eHEX', price: 0.0012, color: 'bg-purple-300', dsPath: 'pulsechain/0x5558440cb3eb39aa354d1932ca4d8a562e3d7486' },
  { symbol: 'PRVX', price: 0.45, color: 'bg-orange-300', dsPath: 'pulsechain/0x50fdb3f6b4b4eaeb846bb1ba395ba58253a5fb29' },
  { symbol: 'PLSX', price: 0.000015, color: 'bg-indigo-300', dsPath: 'pulsechain/0x1b45b9148791d3a104184cd5dfe5ce57193a3ee9' },
];

const COLLATERAL = { symbol: 'DAI', icon: '🟡', address: '0xefd766ccb38eaf1dfd701853bfce31359239f305' };

// --- WEB3 CONTRACT INFO ---
const PULSEPOP_ADDRESS = "0x634775247138824389E7d8295882a131Bd6A5CcF";

const ERC20_ABI = [
  "function approve(address spender, uint256 amount) public returns (bool)",
  "function balanceOf(address owner) view returns (uint256)",
  "function allowance(address owner, address spender) view returns (uint256)"
];

const PULSEPOP_ABI = [
  {"inputs":[],"stateMutability":"nonpayable","type":"constructor"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"FundsResurrected","type":"event"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"id","type":"uint256"},{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"uint256","name":"closePrice","type":"uint256"},{"indexed":false,"internalType":"int256","name":"pnl","type":"int256"},{"indexed":false,"internalType":"uint256","name":"payout","type":"uint256"}],"name":"RitualBanished","type":"event"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"uint256","name":"id","type":"uint256"},{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"string","name":"asset","type":"string"},{"indexed":false,"internalType":"uint256","name":"size","type":"uint256"},{"indexed":false,"internalType":"uint256","name":"entryPrice","type":"uint256"}],"name":"RitualSummoned","type":"event"},
  {"anonymous":false,"inputs":[{"indexed":true,"internalType":"address","name":"user","type":"address"},{"indexed":false,"internalType":"uint256","name":"amount","type":"uint256"}],"name":"TributeSacrificed","type":"event"},
  {"inputs":[{"internalType":"uint256","name":"_id","type":"uint256"},{"internalType":"uint256","name":"_oraclePrice","type":"uint256"}],"name":"banishRitual","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"address","name":"_user","type":"address"}],"name":"getUserHistory","outputs":[{"components":[{"internalType":"uint256","name":"id","type":"uint256"},{"internalType":"address","name":"mortal","type":"address"},{"internalType":"string","name":"asset","type":"string"},{"internalType":"bool","name":"isLong","type":"bool"},{"internalType":"uint256","name":"leverage","type":"uint256"},{"internalType":"uint256","name":"collateral","type":"uint256"},{"internalType":"uint256","name":"size","type":"uint256"},{"internalType":"uint256","name":"entryPrice","type":"uint256"},{"internalType":"uint256","name":"closePrice","type":"uint256"},{"internalType":"int256","name":"realizedPnL","type":"int256"},{"internalType":"bool","name":"isActive","type":"bool"}],"internalType":"struct PulsePopCore.Ritual[]","name":"","type":"tuple[]"}],"stateMutability":"view","type":"function"},
  {"inputs":[{"internalType":"address","name":"_user","type":"address"}],"name":"getUserTierLimit","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[],"name":"getVaultStats","outputs":[{"internalType":"uint256","name":"totalLiquidity","type":"uint256"},{"internalType":"uint256","name":"currentPLPSupply","type":"uint256"}],"stateMutability":"view","type":"function"},
  {"inputs":[{"internalType":"string","name":"_asset","type":"string"},{"internalType":"bool","name":"_isLong","type":"bool"},{"internalType":"uint256","name":"_collateral","type":"uint256"},{"internalType":"uint256","name":"_leverage","type":"uint256"},{"internalType":"uint256","name":"_oraclePrice","type":"uint256"}],"name":"performRitual","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_plpAmount","type":"uint256"}],"name":"resurrectFunds","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"uint256","name":"_amount","type":"uint256"}],"name":"sacrificeTribute","outputs":[],"stateMutability":"nonpayable","type":"function"},
  {"inputs":[{"internalType":"address","name":"","type":"address"}],"name":"userSacrificedLiquidity","outputs":[{"internalType":"uint256","name":"","type":"uint256"}],"stateMutability":"view","type":"function"}
];

const INFO_GLOSSARY = {
  blood_pool: { title: "What is The Blood Pool?", text: "Don't worry, no real blood is involved! 'The Blood Pool' is just our fun, cheeky name for the Liquidity Vault. When you 'sacrifice' (deposit) DAI here, you act as the bank for traders. If they lose a trade, the pool takes their collateral, and you earn a share of those profits!" },
  apr: { title: "How does the APR work?", text: "APR (Annual Percentage Rate) is the estimated yield you earn over a year. A 66.6% APR means 1,000 DAI deposited earns ~666 DAI a year. In this SIMULATION mode, we speed up time by 10,000x so you can watch your yield tick up live in seconds!" },
  tiers: { title: "Account Tiers Explained", text: "We restrict new accounts to small trade sizes to protect the liquidity pool. To unlock larger sizes ('Demonic Tiers'), you must prove yourself by either completing enough trades or providing DAI liquidity to the pool." },
  sacrifice: { title: "Sacrifice & Resurrect?", text: "Sacrifice means 'Deposit'. Resurrect means 'Withdraw'. You are not throwing your money away! You are depositing it into a smart contract to earn yield. You can harvest your yield or resurrect your initial deposit at any time." },
  liquidation: { title: "What is Liquidation?", text: "If your position's loss exceeds your original DAI collateral, your position is 'Liquidated' (closed automatically) and your collateral is sacrificed to The Blood Pool. Use Stop Losses to prevent this!" }
};

// --- FLAWLESS PRECISION FORMATTER ---
const formatPrice = (val) => {
  if (!val) return '0.00';
  const num = Number(val);
  if (num === 0) return '0.00';
  if (num < 0.000001) return num.toLocaleString(undefined, { minimumFractionDigits: 10, maximumFractionDigits: 12 });
  if (num < 0.0001) return num.toLocaleString(undefined, { minimumFractionDigits: 8, maximumFractionDigits: 10 });
  if (num < 0.01) return num.toLocaleString(undefined, { minimumFractionDigits: 6, maximumFractionDigits: 8 });
  if (num < 1) return num.toLocaleString(undefined, { minimumFractionDigits: 4, maximumFractionDigits: 6 });
  return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 });
};

export default function PulsePopDEX() {
  // Trading State
  const [activeAsset, setActiveAsset] = useState(ASSETS[0]);
  const [leverage, setLeverage] = useState(6); 
  const [collateral, setCollateral] = useState('');
  const [isLong, setIsLong] = useState(true);
  
  // DYNAMIC CHART ROUTING & PRICE STATE
  const [currentDsPair, setCurrentDsPair] = useState(ASSETS[0].dsPath);
  const [currentDisplayPrice, setCurrentDisplayPrice] = useState(ASSETS[0].price);
  const [isExactPair, setIsExactPair] = useState(true);

  // HUD Dragging State
  const [hudOffset, setHudOffset] = useState(0);
  const [isDraggingHUD, setIsDraggingHUD] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  
  // Pro Tools (Edit Drawer) State
  const [editingId, setEditingId] = useState(null);
  const [tempSLMode, setTempSLMode] = useState('pct'); 
  const [tempSLValue, setTempSLValue] = useState('');
  const [tempTS, setTempTS] = useState('');

  // Mode & Balance State
  const [isSimMode, setIsSimMode] = useState(true);
  const [simBalance, setSimBalance] = useState(66666); 
  const [liveBalance, setLiveBalance] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // User & Contract Data
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [signer, setSigner] = useState(null);
  const [positions, setPositions] = useState([]); // Local Sim Positions
  const [livePositions, setLivePositions] = useState([]); // Blockchain Positions
  const [tradeCount, setTradeCount] = useState(0);
  const [liquidityProvided, setLiquidityProvided] = useState(0);
  const [vaultLiquidity, setVaultLiquidity] = useState(6660000); 
  const [depositAmount, setDepositAmount] = useState('');
  const [liquidityTab, setLiquidityTab] = useState('deposit');
  const [earnedYield, setEarnedYield] = useState(0); 

  // Navigation
  const [activeModal, setActiveModal] = useState(null);
  const [activeInfoTopic, setActiveInfoTopic] = useState(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentBalance = isSimMode ? simBalance : liveBalance;
  const currentCurrency = isSimMode ? `TEST-DAI` : 'DAI';

  // --- WEB3 CONNECTION & DATA FETCHING ---
  const fetchWeb3Data = async (userSigner, userAddress) => {
    try {
      const daiContract = new ethers.Contract(COLLATERAL.address, ERC20_ABI, userSigner);
      const balanceWei = await daiContract.balanceOf(userAddress);
      setLiveBalance(Number(ethers.formatUnits(balanceWei, 18)));

      const pulsePop = new ethers.Contract(PULSEPOP_ADDRESS, PULSEPOP_ABI, userSigner);
      const liqWei = await pulsePop.userSacrificedLiquidity(userAddress);
      setLiquidityProvided(Number(ethers.formatUnits(liqWei, 18)));

      const history = await pulsePop.getUserHistory(userAddress);
      const formattedHistory = history.map(r => ({
        id: r.id.toString(),
        asset: r.asset,
        isLong: r.isLong,
        leverage: Number(r.leverage),
        collateralAmount: Number(ethers.formatUnits(r.collateral, 18)),
        size: Number(ethers.formatUnits(r.size, 18)),
        entryPrice: Number(ethers.formatUnits(r.entryPrice, 18)),
        closePrice: Number(ethers.formatUnits(r.closePrice, 18)),
        realizedPnL: Number(ethers.formatUnits(r.realizedPnL, 18)),
        isActive: r.isActive
      }));
      
      setLivePositions(formattedHistory);
      setTradeCount(formattedHistory.length);

      const vaultStats = await pulsePop.getVaultStats();
      setVaultLiquidity(Number(ethers.formatUnits(vaultStats.totalLiquidity, 18)));
    } catch (err) {
      console.error("Failed to fetch Web3 Data", err);
    }
  };

  const handleConnect = async () => {
    if (window.ethereum) {
      try {
        setIsLoading(true);
        const provider = new ethers.BrowserProvider(window.ethereum);
        const _signer = await provider.getSigner();
        const _address = await _signer.getAddress();
        setSigner(_signer);
        setWalletAddress(_address);
        setWalletConnected(true);
        await fetchWeb3Data(_signer, _address);
      } catch (err) {
        alert("Failed to connect wallet.");
      } finally {
        setIsLoading(false);
      }
    } else {
      alert("Please install MetaMask to use Live Mode!");
    }
  };

  // --- DYNAMIC SEARCH ENGINE ---
  useEffect(() => {
    let isSubscribed = true;
    const TARGET_DAI = COLLATERAL.address;

    const resolvePairAndPrice = async () => {
      try {
        const query = `${activeAsset.symbol} ${TARGET_DAI}`;
        const searchRes = await fetch(`https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`);
        const searchData = await searchRes.json();

        let pairAddr = activeAsset.dsPath.split('/')[1];
        let price = activeAsset.price;
        let exact = false;

        if (searchData.pairs) {
          const pcPairs = searchData.pairs.filter(p => p.chainId === 'pulsechain');
          const assetSymbols = [activeAsset.symbol.toUpperCase(), `W${activeAsset.symbol.toUpperCase()}`];
          
          const daiMatches = pcPairs.filter(p => 
            p.baseToken.address.toLowerCase() === TARGET_DAI || 
            p.quoteToken.address.toLowerCase() === TARGET_DAI
          ).sort((a,b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));

          const bestMatch = daiMatches.find(p => 
            assetSymbols.includes(p.baseToken.symbol.toUpperCase()) || 
            assetSymbols.includes(p.quoteToken.symbol.toUpperCase())
          );

          if (bestMatch) {
            pairAddr = bestMatch.pairAddress;
            if (bestMatch.baseToken.address.toLowerCase() === TARGET_DAI) {
                price = 1 / parseFloat(bestMatch.priceNative);
            } else {
                price = parseFloat(bestMatch.priceNative);
            }
            exact = true;
          }
        }

        if (!exact) {
          const fallbackRes = await fetch(`https://api.dexscreener.com/latest/dex/pairs/pulsechain/${pairAddr}`);
          const fallbackData = await fallbackRes.json();
          if (fallbackData.pairs && fallbackData.pairs.length > 0) {
             price = parseFloat(fallbackData.pairs[0].priceUsd);
          }
        }

        if (isSubscribed) {
          setCurrentDsPair(`pulsechain/${pairAddr}`);
          setCurrentDisplayPrice(price || activeAsset.price);
          setIsExactPair(exact);
        }
      } catch (e) {
        if (isSubscribed) {
          setCurrentDisplayPrice(prev => prev * (1 + (Math.random() * 0.002 - 0.001)));
        }
      }
    };

    resolvePairAndPrice();
    const interval = setInterval(resolvePairAndPrice, 8000); 
    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, [activeAsset.symbol, activeAsset.dsPath, activeAsset.price]);

  // --- WATERMARK TRACKER FOR TRAILING STOPS (SIM ONLY) ---
  useEffect(() => {
    if (positions.length === 0) return;
    setPositions(prev => prev.map(pos => {
      if (pos.asset === activeAsset.symbol) {
        const newHigh = Math.max(pos.highWaterMark || pos.entryPrice, currentDisplayPrice);
        const newLow = Math.min(pos.lowWaterMark || pos.entryPrice, currentDisplayPrice);
        if (newHigh !== pos.highWaterMark || newLow !== pos.lowWaterMark) {
          return { ...pos, highWaterMark: newHigh, lowWaterMark: newLow };
        }
      }
      return pos;
    }));
  }, [currentDisplayPrice, activeAsset.symbol]);

  // --- FLAWLESS MATH ENGINE ---
  const getLiqPrice = (entry, side, lev) => {
    return side === 'LONG' ? entry * (1 - 1/lev) : entry * (1 + 1/lev);
  };

  const getSLPrice = (pos) => {
    if (!pos || !pos.hasSL) return null;
    if (pos.hasSL.mode === 'price') return Number(pos.hasSL.value);
    const pctMarginLoss = Number(pos.hasSL.value) / 100;
    const assetPctDrop = pctMarginLoss / pos.leverage;
    return pos.side === 'LONG' ? pos.entryPrice * (1 - assetPctDrop) : pos.entryPrice * (1 + assetPctDrop);
  };

  const getTSPrice = (pos) => {
    if (!pos || !pos.hasTrailing) return null;
    const trailPct = Number(pos.hasTrailing) / 100;
    if (pos.side === 'LONG') {
      const hwm = pos.highWaterMark || pos.entryPrice;
      return hwm * (1 - trailPct);
    } else {
      const lwm = pos.lowWaterMark || pos.entryPrice;
      return lwm * (1 + trailPct);
    }
  };

  const getDerivedPnL = (pos) => {
    const price = (pos.asset === activeAsset.symbol) ? currentDisplayPrice : pos.entryPrice; 
    const diff = price - pos.entryPrice;
    return pos.side === 'LONG' ? (diff / pos.entryPrice) * pos.size : (-diff / pos.entryPrice) * pos.size;
  };

  const getPriceYPercent = (price, entryPrice) => {
    if (!price || !entryPrice) return 50;
    const pctChange = (price - entryPrice) / entryPrice * 100;
    const yPos = 50 - (pctChange * 5); 
    return Math.max(5, Math.min(95, yPos)); 
  };

  const getTierInfo = (trades, liq) => {
    if (liq >= 666666) return { name: '🐐 THE BEAST (LVL 6)', limit: 666666666, icon: '⛧' };
    if (liq >= 66666) return { name: '🩸 HIGH PRIEST (LVL 5)', limit: 66666666, icon: '👁️' };
    if (liq >= 6666) return { name: '🦇 ACOLYTE (LVL 4)', limit: 6666666, icon: '🦇' };
    if (trades >= 66) return { name: '🔮 CULTIST (LVL 3)', limit: 666666, icon: '🔮' };
    if (trades >= 10) return { name: '🕯️ INITIATE (LVL 2)', limit: 66666, icon: '🕯️' };
    return { name: '💀 MORTAL FLESH (LVL 1)', limit: 6666, icon: '💀' };
  };

  const { name: userTier, limit: maxTradeSize, icon: tierIcon } = getTierInfo(tradeCount, liquidityProvided);

  useEffect(() => {
    if (liquidityProvided <= 0 || !isSimMode) return;
    const interval = setInterval(() => {
      const yieldPerSec = (liquidityProvided * 0.666) / (365 * 24 * 60 * 60);
      setEarnedYield(prev => prev + (yieldPerSec * 10000)); 
    }, 1000);
    return () => clearInterval(interval);
  }, [liquidityProvided, isSimMode]);

  const handleDragStart = (e) => {
    e.preventDefault();
    setIsDraggingHUD(true);
    const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
    setDragStartX(clientX - hudOffset);
  };

  useEffect(() => {
    const onDragMove = (e) => {
      if (!isDraggingHUD) return;
      const clientX = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
      const newOffset = Math.max(0, clientX - dragStartX);
      setHudOffset(Math.min(newOffset, window.innerWidth - 100));
    };
    const onDragEnd = () => setIsDraggingHUD(false);

    if (isDraggingHUD) {
      window.addEventListener('mousemove', onDragMove);
      window.addEventListener('touchmove', onDragMove, {passive: false});
      window.addEventListener('mouseup', onDragEnd);
      window.addEventListener('touchend', onDragEnd);
    }
    return () => {
      window.removeEventListener('mousemove', onDragMove);
      window.removeEventListener('touchmove', onDragMove);
      window.removeEventListener('mouseup', onDragEnd);
      window.removeEventListener('touchend', onDragEnd);
    };
  }, [isDraggingHUD, dragStartX]);

  // --- ACTIONS (SIM OR LIVE) ---
  const handleDepositLiquidity = async () => {
    const amount = Number(depositAmount);
    if (!amount || amount <= 0) return alert("Offer a valid tribute amount.");
    if (amount > currentBalance) return alert("Not enough tokens to deposit!");

    if (isSimMode) {
      setSimBalance(prev => prev - amount);
      setLiquidityProvided(prev => prev + amount);
      setVaultLiquidity(prev => prev + amount);
      setDepositAmount('');
    } else {
      if (!walletConnected) return alert("Connect Wallet First");
      try {
        setIsLoading(true);
        const dai = new ethers.Contract(COLLATERAL.address, ERC20_ABI, signer);
        const amountWei = ethers.parseUnits(amount.toString(), 18);
        
        // Check Allowance
        const allowance = await dai.allowance(walletAddress, PULSEPOP_ADDRESS);
        if (allowance < amountWei) {
          const txApprove = await dai.approve(PULSEPOP_ADDRESS, ethers.MaxUint256);
          await txApprove.wait();
        }

        const pulsePop = new ethers.Contract(PULSEPOP_ADDRESS, PULSEPOP_ABI, signer);
        const tx = await pulsePop.sacrificeTribute(amountWei);
        await tx.wait();
        
        alert("Sacrifice Complete! You are now a provider in The Blood Pool.");
        await fetchWeb3Data(signer, walletAddress);
        setDepositAmount('');
      } catch (err) {
        console.error(err);
        alert("Transaction Failed: " + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleWithdrawLiquidity = async () => {
    const amount = Number(depositAmount);
    if (!amount || amount <= 0) return alert("Enter a valid amount to resurrect.");
    if (amount > liquidityProvided) return alert("You cannot resurrect more than you have provided!");

    if (isSimMode) {
      setSimBalance(prev => prev + amount);
      setLiquidityProvided(prev => prev - amount);
      setVaultLiquidity(prev => prev - amount);
      setDepositAmount('');
    } else {
      if (!walletConnected) return alert("Connect Wallet First");
      try {
        setIsLoading(true);
        const pulsePop = new ethers.Contract(PULSEPOP_ADDRESS, PULSEPOP_ABI, signer);
        // Withdraw requires sending PLP token amount, assuming 1:1 mapping for simplicity if no heavy PnL skew yet
        const amountWei = ethers.parseUnits(amount.toString(), 18);
        const tx = await pulsePop.resurrectFunds(amountWei);
        await tx.wait();
        alert("Resurrection Complete! Funds returned to wallet.");
        await fetchWeb3Data(signer, walletAddress);
        setDepositAmount('');
      } catch (err) {
        console.error(err);
        alert("Transaction Failed: " + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleHarvestYield = () => {
    if (earnedYield <= 0) return;
    if (isSimMode) {
      setSimBalance(prev => prev + earnedYield);
      setEarnedYield(0);
    }
  };

  const handleTrade = async () => {
    if (!isSimMode && !walletConnected) return alert("Connect your wallet to perform rituals LIVE!");
    const colAmount = Number(collateral);
    if (!colAmount || colAmount <= 0) return alert("Enter collateral tribute!");
    if (colAmount > currentBalance) return alert(`Insufficient balance! You need more ${currentCurrency}`);

    const size = colAmount * leverage;
    if (size > maxTradeSize) return alert(`Ritual too large! (${size.toLocaleString()} DAI) exceeds your ${userTier} limit (${maxTradeSize.toLocaleString()} DAI). Perform more trades or provide liquidity to rank up.`);
    if (size > vaultLiquidity) return alert(`The Blood Pool is drained! Max available: ${vaultLiquidity.toLocaleString()} DAI`);

    const fee = size * 0.001; 

    if (isSimMode) {
      setSimBalance(prev => prev - colAmount - fee);
      setVaultLiquidity(prev => prev - size); 
      setTradeCount(prev => prev + 1); 

      const newPosition = {
        id: Math.random().toString(36).substr(2, 9),
        asset: activeAsset.symbol,
        side: isLong ? 'LONG' : 'SHORT',
        leverage: leverage,
        collateralAmount: colAmount,
        size: size,
        entryPrice: currentDisplayPrice, 
        highWaterMark: currentDisplayPrice,
        lowWaterMark: currentDisplayPrice,
        isSim: true,
        hasSL: null,
        hasTrailing: null
      };

      setPositions([newPosition, ...positions]);
      setCollateral('');
    } else {
      // --- LIVE WEB3 TRADE EXECUTION ---
      try {
        setIsLoading(true);
        const dai = new ethers.Contract(COLLATERAL.address, ERC20_ABI, signer);
        const amountWei = ethers.parseUnits(colAmount.toString(), 18);
        const feeWei = (amountWei * BigInt(leverage) * BigInt(10)) / BigInt(10000);
        const totalWei = amountWei + feeWei;
        
        // Approve
        const allowance = await dai.allowance(walletAddress, PULSEPOP_ADDRESS);
        if (allowance < totalWei) {
          const txApprove = await dai.approve(PULSEPOP_ADDRESS, ethers.MaxUint256);
          await txApprove.wait();
        }

        // Execute
        const pulsePop = new ethers.Contract(PULSEPOP_ADDRESS, PULSEPOP_ABI, signer);
        const oraclePriceWei = ethers.parseUnits(currentDisplayPrice.toFixed(18), 18);

        const tx = await pulsePop.performRitual(activeAsset.symbol, isLong, amountWei, leverage, oraclePriceWei);
        await tx.wait();
        
        alert("Ritual Summoned Successfully!");
        await fetchWeb3Data(signer, walletAddress);
        setCollateral('');
      } catch (err) {
        console.error(err);
        alert("Transaction Failed: " + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleClosePosition = async (posId, isSimPos) => {
    if (isSimPos) {
      const pos = positions.find(p => p.id === posId);
      if (!pos) return;

      const finalPnL = getDerivedPnL(pos);
      const closingFee = pos.size * 0.001;
      const finalPayout = pos.collateralAmount + finalPnL - closingFee;

      setSimBalance(prev => prev + finalPayout);
      setVaultLiquidity(prev => prev + pos.size - finalPnL); 
      setPositions(positions.filter(p => p.id !== posId));
    } else {
      // --- LIVE WEB3 CLOSE ---
      try {
        setIsLoading(true);
        const pulsePop = new ethers.Contract(PULSEPOP_ADDRESS, PULSEPOP_ABI, signer);
        const oraclePriceWei = ethers.parseUnits(currentDisplayPrice.toFixed(18), 18);

        const tx = await pulsePop.banishRitual(posId, oraclePriceWei);
        await tx.wait();

        alert("Ritual Banished!");
        await fetchWeb3Data(signer, walletAddress);
      } catch (err) {
        console.error(err);
        alert("Transaction Failed: " + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const saveProTools = (id) => {
    setPositions(prev => prev.map(p => p.id === id ? { 
      ...p, 
      hasSL: tempSLValue ? { mode: tempSLMode, value: tempSLValue } : null, 
      hasTrailing: tempTS || null 
    } : p));
    setEditingId(null);
  };

  const openProTools = (pos) => {
    setTempSLMode(pos.hasSL?.mode || 'pct');
    setTempSLValue(pos.hasSL?.value || '');
    setTempTS(pos.hasTrailing || '');
    setEditingId(pos.id);
  };

  const InfoBtn = ({ topic }) => (
    <span 
      role="button"
      tabIndex={0}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setActiveInfoTopic(topic); }} 
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setActiveInfoTopic(topic); } }}
      className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white border-2 border-black text-black hover:bg-black hover:text-white transition-colors ml-2 align-middle shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-px active:shadow-none cursor-pointer"
      title="What does this mean?"
    >
       <span className="font-serif italic text-xs font-black pointer-events-none">i</span>
    </span>
  );

  const Modals = () => {
    if (!activeModal && !activeInfoTopic) return null;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-all overflow-y-auto">
        {activeInfoTopic && (
          <div className="bg-white border-8 border-[#FFDE00] shadow-[16px_16px_0px_0px_#000] rounded-[2rem] p-6 max-w-md w-full relative z-[60] animate-in fade-in zoom-in-95 duration-200">
            <button onClick={() => setActiveInfoTopic(null)} className="absolute -top-4 -right-4 bg-black text-white p-2 rounded-full border-4 border-white hover:scale-110 transition-transform">
              <X className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3 mb-4 text-[#8B5CF6]">
              <Info className="w-8 h-8" />
              <h3 className="text-2xl font-black uppercase text-black">{INFO_GLOSSARY[activeInfoTopic].title}</h3>
            </div>
            <p className="font-bold text-lg text-gray-700 leading-snug">
              {INFO_GLOSSARY[activeInfoTopic].text}
            </p>
            <button onClick={() => setActiveInfoTopic(null)} className="w-full mt-6 bg-[#00E5FF] border-4 border-black py-3 rounded-xl font-black text-xl shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 transition-all uppercase">Got It</button>
          </div>
        )}

        {activeModal && !activeInfoTopic && (
          <div className="bg-white border-8 border-black shadow-[16px_16px_0px_0px_#000] rounded-[3rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in duration-200">
            <button onClick={() => setActiveModal(null)} className="absolute top-6 right-6 bg-red-500 text-white p-2 border-4 border-black rounded-full shadow-[4px_4px_0px_0px_#000] hover:scale-110 active:translate-y-1 active:shadow-none transition-all z-10">
              <X className="w-8 h-8 stroke-[3]" />
            </button>

            {/* PROFILE / DASHBOARD VIEW */}
            {activeModal === 'profile' && (
              <div className="p-8 md:p-12 space-y-6">
                <div className="flex justify-between items-end mb-8 border-b-4 border-black pb-6">
                  <div>
                    <h2 className="text-4xl md:text-5xl font-black uppercase flex items-center gap-4">
                      <User className="w-12 h-12" /> Soul Dashboard
                    </h2>
                    <p className="font-bold text-gray-500 mt-2">{walletConnected ? walletAddress : 'Connect wallet to view live soul.'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-400 uppercase">Your Circle</p>
                    <p className="text-2xl font-black text-[#FF0055]">{tierIcon} {userTier}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  <div className="bg-[#E0E7FF] p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000]">
                    <p className="text-xs font-bold text-gray-500 uppercase">Max Ritual Size</p>
                    <p className="text-2xl font-black">{maxTradeSize.toLocaleString()} DAI</p>
                  </div>
                  <div className="bg-[#FFE5F1] p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000]">
                    <p className="text-xs font-bold text-gray-500 uppercase">Total Sacrificed (Liq)</p>
                    <p className="text-2xl font-black">{liquidityProvided.toLocaleString()} DAI</p>
                  </div>
                  <div className="bg-[#00FF66] p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000]">
                    <p className="text-xs font-bold text-gray-800 uppercase">Wallet Balance</p>
                    <p className="text-2xl font-black">{liveBalance.toFixed(2)} DAI</p>
                  </div>
                </div>

                <h3 className="text-2xl font-black uppercase mb-4 border-b-2 border-gray-200 pb-2">Grimoire History (Past Rituals)</h3>
                {livePositions.length === 0 ? (
                  <div className="text-center p-8 bg-gray-100 rounded-2xl border-4 border-dashed border-gray-300">
                    <p className="text-gray-500 font-bold uppercase">Your history is blank. Time to shed first blood.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {livePositions.slice().reverse().map(pos => (
                      <div key={pos.id} className={`p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000] flex justify-between items-center ${pos.isActive ? 'bg-white' : 'bg-gray-100 opacity-70'}`}>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-1 text-[10px] font-black uppercase rounded border border-black ${pos.isActive ? 'bg-[#FFDE00]' : 'bg-gray-300'}`}>{pos.isActive ? 'Active' : 'Banished'}</span>
                            <span className={`px-2 py-1 text-[10px] font-black uppercase rounded border border-black ${pos.isLong ? 'bg-[#00FF66]' : 'bg-[#FF0055] text-white'}`}>{pos.isLong ? 'LONG' : 'SHORT'} {pos.leverage}x</span>
                            <span className="font-black">{pos.asset}/DAI</span>
                          </div>
                          <p className="text-sm font-bold text-gray-600">Size: {pos.size} DAI | Entry: ${formatPrice(pos.entryPrice)}</p>
                        </div>
                        <div className="text-right">
                          {!pos.isActive ? (
                            <>
                              <p className="text-xs font-bold text-gray-500 uppercase">Realized PnL</p>
                              <p className={`text-xl font-black ${pos.realizedPnL >= 0 ? 'text-[#00FF66]' : 'text-[#FF0055]'}`}>{pos.realizedPnL >= 0 ? '+' : ''}{pos.realizedPnL.toFixed(2)} DAI</p>
                            </>
                          ) : (
                            <button onClick={() => handleClosePosition(pos.id, false)} className="bg-black text-white px-4 py-2 rounded-xl font-black text-sm uppercase hover:bg-[#FF0055] transition-colors">Banish</button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeModal === 'menu' && (
              <div className="p-8 md:p-12 space-y-6">
                <div className="mb-8 transform -rotate-2 w-max bg-[#FFDE00] px-6 py-2 border-4 border-black rounded-full shadow-[6px_6px_0px_0px_#000] flex items-center gap-4">
                  <h2 className="text-4xl md:text-5xl font-black uppercase">Dark Arts</h2>
                  <img src="https://amaranth-biological-tapir-425.mypinata.cloud/ipfs/bafkreibw4sbvs5g7qre2oexmjrqzjtqsrwd4ux7xtz4bsqwho33kzaolrm" alt="PulsePop" className="h-20 md:h-24 object-contain drop-shadow-[2px_2px_0px_rgba(0,0,0,1)]" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <button onClick={() => setActiveModal('docs')} className="group flex flex-col items-center p-8 bg-[#00E5FF] border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_#000] hover:-translate-y-2 transition-all">
                    <BookOpen className="w-20 h-20 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-3xl font-black uppercase">Grimoire</h3>
                    <p className="font-bold text-center mt-2">Diagrams, Tiers & The Rituals.</p>
                  </button>
                  <button onClick={() => setActiveModal('liquidity')} className="group flex flex-col items-center p-8 bg-[#FF0055] text-white border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_#000] hover:-translate-y-2 transition-all">
                    <Droplet className="w-20 h-20 mb-4 group-hover:scale-110 transition-transform fill-white" />
                    <h3 className="text-3xl font-black uppercase flex items-center">The Blood Pool</h3>
                    <p className="font-bold text-center mt-2 text-pink-200">Provide DAI. Rank Up. Earn Yield.</p>
                  </button>
                  <button onClick={() => setActiveModal('audits')} className="group flex flex-col items-center p-8 bg-[#8B5CF6] text-white border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_#000] hover:-translate-y-2 transition-all">
                    <ShieldCheck className="w-20 h-20 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-3xl font-black uppercase">Bulletproof</h3>
                    <p className="font-bold text-center mt-2 text-purple-200">Audits & Hex-Proof Tech.</p>
                  </button>
                </div>
              </div>
            )}

            {activeModal === 'docs' && (
              <div className="p-8 md:p-12">
                <button onClick={() => setActiveModal('menu')} className="mb-6 font-black flex items-center gap-2 hover:underline">
                  <ArrowRight className="rotate-180" /> Back to Menu
                </button>
                <h2 className="text-4xl font-black uppercase mb-6 bg-black text-white px-6 py-2 border-4 border-[#FF0055] rounded-full shadow-[4px_4px_0px_0px_#FF0055] w-max transform -rotate-1 flex items-center">
                  The 6 Circles (Tiers) <InfoBtn topic="tiers" />
                </h2>
                
                <div className="space-y-8">
                  <p className="text-xl font-bold bg-[#FFE5F1] p-4 rounded-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000]">
                    Every ritual (trade) is backed by <strong>The Blood Pool 🩸</strong>. When a user gets liquidated, their DAI is sacrificed to the Liquidity Providers! To protect the pool, mortal traders have limits. You must prove yourself to unlock ultimate power.
                  </p>

                  <div className="bg-[#111] text-white p-6 rounded-[2rem] border-8 border-black shadow-[8px_8px_0px_0px_#FF0055]">
                    <h3 className="text-2xl font-black uppercase mb-4 text-[#FF0055]">Rank up to increase Max Ritual Size</h3>
                    <ul className="space-y-4 font-bold text-lg">
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2">
                        <span className="text-gray-400">1. 💀 MORTAL FLESH</span> 
                        <span className="text-[#00FF66]">6,666 DAI <span className="text-gray-500 text-sm">(Base)</span></span>
                      </li>
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2">
                        <span className="text-gray-300">2. 🕯️ INITIATE</span> 
                        <span className="text-[#00FF66]">66,666 DAI <span className="text-yellow-500 text-sm">(Requires 10 Trades)</span></span>
                      </li>
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2">
                        <span className="text-purple-300">3. 🔮 CULTIST</span> 
                        <span className="text-[#00FF66]">666,666 DAI <span className="text-yellow-500 text-sm">(Requires 66 Trades)</span></span>
                      </li>
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2">
                        <span className="text-red-300">4. 🦇 ACOLYTE</span> 
                        <span className="text-[#00FF66]">6.6M DAI <span className="text-pink-500 text-sm">(Provide 6,666 Liq)</span></span>
                      </li>
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2">
                        <span className="text-red-400">5. 🩸 HIGH PRIEST</span> 
                        <span className="text-[#00FF66]">66.6M DAI <span className="text-pink-500 text-sm">(Provide 66,666 Liq)</span></span>
                      </li>
                      <li className="flex flex-col sm:flex-row justify-between border-b-2 border-slate-800 pb-2 items-center">
                        <span className="text-red-500 text-xl font-black">6. 🐐 THE BEAST</span> 
                        <span className="text-[#00FF66]">666M DAI <span className="text-pink-500 text-sm">(Provide 666,666 Liq)</span></span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'liquidity' && (
              <div className="p-8 md:p-12 text-center bg-gradient-to-b from-white to-[#FFE5F1] rounded-[2.5rem]">
                <button onClick={() => setActiveModal('menu')} className="mb-6 font-black flex items-center gap-2 hover:underline bg-white px-4 py-2 rounded-xl border-2 border-black">
                  <ArrowRight className="rotate-180 w-5 h-5" /> Back
                </button>
                <div className="w-24 h-24 mx-auto bg-[#FF0055] rounded-full border-4 border-black shadow-[4px_4px_0px_0px_#000] flex items-center justify-center mb-4 transform rotate-12">
                  <Droplet className="w-12 h-12 text-white fill-white" />
                </div>
                <h2 className="text-5xl font-black uppercase mb-2 flex items-center justify-center gap-2">
                  The Blood Pool <InfoBtn topic="blood_pool" />
                </h2>
                <p className="text-xl font-bold mb-8 text-gray-700">Deposit DAI to mint PLP. You earn trader liquidations and unlock the highest Demonic account tiers!</p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                  <div className="bg-white p-6 rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_0px_#000] flex flex-col justify-between">
                     <div>
                       <div className="flex bg-gray-100 rounded-xl border-2 border-black p-1 mb-4">
                         <button onClick={() => setLiquidityTab('deposit')} className={`flex-1 py-2 font-black rounded-lg text-sm uppercase transition-all ${liquidityTab === 'deposit' ? 'bg-[#FF0055] text-white shadow-[2px_2px_0px_0px_#000] border-2 border-black' : 'text-gray-500 border-2 border-transparent'}`}>Sacrifice</button>
                         <button onClick={() => setLiquidityTab('withdraw')} className={`flex-1 py-2 font-black rounded-lg text-sm uppercase transition-all ${liquidityTab === 'withdraw' ? 'bg-black text-[#00FF66] shadow-[2px_2px_0px_0px_#000] border-2 border-black' : 'text-gray-500 border-2 border-transparent'}`}>Resurrect</button>
                       </div>
                       <p className="font-black text-2xl flex items-center justify-center gap-2 mb-4">Current APR: <span className="text-[#00FF66]">66.6%</span> <InfoBtn topic="apr" /></p>
                       <div className="text-left font-bold text-sm text-gray-500 mb-2 flex justify-between">
                         <span>{liquidityTab === 'deposit' ? 'Your Wallet:' : 'Your Provided Liq:'}</span>
                         <span className="text-black">{liquidityTab === 'deposit' ? currentBalance.toLocaleString() : liquidityProvided.toLocaleString()} {currentCurrency}</span>
                       </div>
                       <div className="flex bg-[#F0F0F0] border-4 border-black rounded-xl p-2 shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.1)] mb-6">
                          <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} placeholder="Enter amount..." className="w-full bg-transparent font-black text-2xl outline-none px-2" />
                          <button onClick={() => setDepositAmount(liquidityTab === 'deposit' ? currentBalance.toFixed(2) : liquidityProvided.toFixed(2))} className="bg-black text-white px-3 rounded-lg font-black text-sm uppercase">Max</button>
                       </div>
                     </div>
                     {liquidityTab === 'deposit' ? (
                       <button onClick={handleDepositLiquidity} disabled={isLoading} className="w-full bg-[#FF0055] text-white py-4 rounded-xl font-black text-2xl border-4 border-black shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all uppercase flex items-center justify-center gap-2">
                         {isLoading ? 'Processing...' : <>Sacrifice Tribute <InfoBtn topic="sacrifice" /></>}
                       </button>
                     ) : (
                       <button onClick={handleWithdrawLiquidity} disabled={isLoading} className="w-full bg-black text-[#00FF66] py-4 rounded-xl font-black text-2xl border-4 border-black shadow-[4px_4px_0px_0px_#00FF66] hover:-translate-y-1 active:translate-y-1 active:shadow-none transition-all uppercase flex items-center justify-center gap-2">
                         {isLoading ? 'Processing...' : <>Resurrect Funds <InfoBtn topic="sacrifice" /></>}
                       </button>
                     )}
                  </div>
                  <div className="bg-[#111] text-white p-6 rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_0px_#00E5FF] flex flex-col justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#00E5FF] rounded-full filter blur-[80px] opacity-20"></div>
                    <div>
                      <h3 className="text-xl font-black uppercase text-[#00E5FF] mb-6 flex items-center gap-2"><Activity className="w-5 h-5" /> Your Active Sacrifices</h3>
                      <div className="space-y-4">
                        <div className="bg-black/50 p-4 rounded-xl border border-slate-800">
                          <p className="text-xs text-gray-400 font-bold uppercase mb-1">Total Deposited</p>
                          <p className="text-3xl font-black">{liquidityProvided.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} DAI</p>
                        </div>
                        <div className="bg-black/50 p-4 rounded-xl border border-slate-800">
                          <p className="text-xs text-gray-400 font-bold uppercase mb-1 flex items-center gap-2">Simulated Yield (Fast Forward) <InfoBtn topic="apr" /></p>
                          <p className="text-4xl font-mono text-[#00FF66] font-black drop-shadow-[0_0_8px_rgba(0,255,102,0.5)]">+{earnedYield.toLocaleString(undefined, {minimumFractionDigits: 4, maximumFractionDigits: 4})} DAI</p>
                        </div>
                      </div>
                    </div>
                    <button onClick={handleHarvestYield} disabled={earnedYield <= 0} className={`w-full mt-6 py-4 rounded-xl font-black text-xl border-4 border-black transition-all uppercase ${earnedYield > 0 ? 'bg-[#00FF66] text-black shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1' : 'bg-slate-800 text-slate-500 cursor-not-allowed'}`}>
                      {earnedYield > 0 ? 'Harvest Yield' : 'Nothing to Harvest'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeModal === 'audits' && (
              <div className="p-8 md:p-12 text-center">
                 <button onClick={() => setActiveModal('menu')} className="mb-6 font-black flex items-center gap-2 hover:underline">
                  <ArrowRight className="rotate-180" /> Back
                </button>
                <ShieldCheck className="w-24 h-24 mx-auto text-[#8B5CF6] mb-4" />
                <h2 className="text-5xl font-black uppercase mb-4">Hex-Proof Tech</h2>
                <div className="space-y-4 max-w-lg mx-auto text-left">
                  <div className="bg-[#00FF66] border-4 border-black p-4 rounded-xl font-bold shadow-[4px_4px_0px_0px_#000]">✅ Core Rituals Audited by PeckShield</div>
                  <div className="bg-[#00E5FF] border-4 border-black p-4 rounded-xl font-bold shadow-[4px_4px_0px_0px_#000]">🤖 AI Assisted Invocation & Testing</div>
                  <div className="bg-[#FFDE00] border-4 border-black p-4 rounded-xl font-bold shadow-[4px_4px_0px_0px_#000]">🔓 Fully Open Source & Verified on PulseScan</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const activePositionForChart = positions.find(p => p.asset === activeAsset.symbol && p.isSim === isSimMode);
  const activePositionsToDisplay = isSimMode ? positions.filter(p => p.isSim) : livePositions.filter(p => p.isActive);

  return (
    <div className="min-h-screen bg-[#FFE5F1] font-sans text-black overflow-x-hidden pb-24 selection:bg-[#FF0055] selection:text-white" 
         style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 2px)', backgroundSize: '32px 32px' }}>
      
      <Modals />

      {/* HEADER */}
      <header className="p-4 md:p-6 max-w-7xl mx-auto pt-8 flex flex-col md:flex-row gap-4 justify-between items-center z-10 relative">
        <div className="bg-[#FFDE00] border-4 border-black rounded-[2rem] shadow-[8px_8px_0px_0px_#000] p-2 px-6 flex justify-between items-center transform -rotate-1 hover:rotate-0 transition-transform w-full md:w-auto z-20">
          <img 
            src="https://amaranth-biological-tapir-425.mypinata.cloud/ipfs/bafkreibw4sbvs5g7qre2oexmjrqzjtqsrwd4ux7xtz4bsqwho33kzaolrm" 
            alt="PulsePop Logo" 
            className="h-24 md:h-32 w-auto object-contain drop-shadow-[4px_4px_0px_rgba(0,0,0,1)]" 
            style={{ transform: `rotate(${scrollY * 0.25}deg) translate(${Math.sin(scrollY * 0.02) * 12}px, ${Math.cos(scrollY * 0.02) * 8}px)`, transition: 'transform 0.15s ease-out' }}
          />
        </div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setActiveModal('menu')} className="p-3 rounded-full bg-white border-4 border-black shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 transition-all">
            <Menu className="w-8 h-8" />
          </button>
          {walletConnected && !isSimMode && (
            <button onClick={() => setActiveModal('profile')} className="p-3 rounded-full bg-[#E0E7FF] border-4 border-black shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 transition-all">
              <User className="w-8 h-8 text-[#8B5CF6]" />
            </button>
          )}
          <div className="flex bg-white rounded-full border-4 border-black shadow-[4px_4px_0px_0px_#000] overflow-hidden p-1 hidden sm:flex">
            <button onClick={() => setIsSimMode(true)} className={`px-5 py-2 font-black text-lg rounded-full transition-all flex items-center gap-2 ${isSimMode ? 'bg-[#FFDE00] border-2 border-black shadow-[2px_2px_0px_0px_#000]' : 'text-gray-400 hover:text-black border-2 border-transparent'}`}>🎮 SIM</button>
            <button onClick={() => setIsSimMode(false)} className={`px-5 py-2 font-black text-lg rounded-full transition-all flex items-center gap-2 ${!isSimMode ? 'bg-[#FF0055] text-white border-2 border-black shadow-[2px_2px_0px_0px_#000]' : 'text-gray-400 hover:text-black border-2 border-transparent'}`}>🩸 LIVE</button>
          </div>
          <button onClick={handleConnect} disabled={isLoading} className={`px-8 py-3 rounded-full font-black text-xl border-4 border-black transition-all transform hover:-translate-y-1 active:translate-y-2 active:shadow-none ${walletConnected ? 'bg-[#00FF66] shadow-[6px_6px_0px_0px_#000]' : 'bg-[#00E5FF] shadow-[6px_6px_0px_0px_#000]'}`}>
            {isLoading ? '...' : walletConnected ? `${liveBalance.toFixed(2)} DAI` : 'CONNECT WALLET'}
          </button>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6 relative z-0">
        <div className="lg:col-span-8 flex flex-col gap-8">
          <div className="flex flex-wrap gap-4">
            {ASSETS.map((asset) => (
              <button key={asset.symbol} onClick={() => setActiveAsset(asset)} className={`px-6 py-3 rounded-full font-black text-xl border-4 border-black transition-all transform active:translate-y-2 active:shadow-none ${activeAsset.symbol === asset.symbol ? `${asset.color} shadow-[6px_6px_0px_0px_#000] -translate-y-1 scale-105` : `bg-white shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#000]`}`}>
                {asset.symbol}
              </button>
            ))}
          </div>

          <div className="bg-[#8B5CF6] rounded-[3rem] border-8 border-black shadow-[12px_12px_0px_0px_#000] p-4 relative flex flex-col h-[600px] select-none">
            <div className="flex justify-between items-center px-5 py-4 bg-black rounded-2xl mb-4 border-4 border-slate-800 z-20">
              <div className="flex items-center gap-4">
                <img src="https://amaranth-biological-tapir-425.mypinata.cloud/ipfs/bafkreibw4sbvs5g7qre2oexmjrqzjtqsrwd4ux7xtz4bsqwho33kzaolrm" alt="PulsePop" className="w-10 h-10 drop-shadow-[0_0_5px_rgba(255,255,255,0.5)] animate-spin-slow" style={{animationDuration: '6s'}} />
                <h2 className="text-2xl font-black text-white tracking-widest uppercase">{activeAsset.symbol}/{COLLATERAL.symbol}</h2>
                <div className="hidden sm:block h-8 w-1 bg-slate-800 mx-2 rounded-full"></div>
                <span className="text-3xl font-black text-[#00E5FF]">${formatPrice(currentDisplayPrice)}</span>
                <span className="text-gray-400 text-xs uppercase font-bold bg-slate-800 px-2 py-1 rounded hidden md:flex items-center gap-1">{!isExactPair && <span className="text-orange-400">Routed </span>}Live Sync</span>
              </div>
            </div>
            
            <div className="flex-1 w-full rounded-2xl overflow-hidden bg-[#131722] border-4 border-black relative">
              <iframe
                key={currentDsPair}
                title={`DexScreener-${currentDsPair}`}
                src={`https://dexscreener.com/${currentDsPair}?embed=1&theme=dark&trades=0&info=0&chartType=price&marketCap=false`}
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
              {isDraggingHUD && <div className="absolute inset-0 z-50 cursor-grabbing" />}

              {activePositionForChart && (
                <div className="absolute inset-y-0 w-56 pointer-events-none z-10 overflow-hidden bg-black/30 backdrop-blur-[1px] border-x-2 border-white/20 shadow-[15px_0_20px_rgba(0,0,0,0.5)]" style={{ left: `${hudOffset}px` }}>
                  <div onMouseDown={handleDragStart} onTouchStart={handleDragStart} className="absolute top-1/2 -translate-y-1/2 right-0 w-8 h-32 bg-black/80 hover:bg-black rounded-l-2xl flex flex-col justify-center items-center cursor-grab active:cursor-grabbing pointer-events-auto border-y-2 border-l-2 border-[#00E5FF] shadow-[-4px_0px_10px_rgba(0,229,255,0.2)]">
                    <GripVertical className="text-[#00E5FF] w-5 h-5 mb-1" />
                    <span className="text-[10px] font-black text-[#00E5FF] uppercase transform -rotate-90 tracking-widest mt-6">Drag</span>
                  </div>

                  {(() => {
                    const liqPrice = getLiqPrice(activePositionForChart.entryPrice, activePositionForChart.side, activePositionForChart.leverage);
                    return (
                      <div className="absolute left-0 right-8 flex items-center transition-all z-10" style={{ top: `${getPriceYPercent(liqPrice, activePositionForChart.entryPrice)}%` }}>
                        <div className="bg-red-900 text-red-200 px-2 py-1 font-black text-[10px] border-y-2 border-r-2 border-black rounded-r-lg shadow-[2px_2px_0px_0px_#000] flex items-center gap-1"><Skull className="w-3 h-3" /> LIQ: ${formatPrice(liqPrice)}</div>
                        <div className="flex-1 border-t-4 border-dashed border-red-900 opacity-80"></div>
                      </div>
                    );
                  })()}

                  <div className="absolute left-0 right-8 flex items-center" style={{ top: '50%' }}>
                    <div className="bg-white text-black px-2 py-1 font-black text-[10px] sm:text-xs border-y-2 border-r-2 border-black rounded-r-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col relative z-20">
                      <span className="text-gray-500 uppercase leading-none text-[8px]">Entry</span>${formatPrice(activePositionForChart.entryPrice)}
                    </div>
                    <div className="flex-1 border-t-2 border-dashed border-white opacity-50 relative z-10"></div>
                  </div>

                  {(() => {
                    const currentPnL = getDerivedPnL(activePositionForChart);
                    const isProfit = currentPnL >= 0;
                    const yPos = getPriceYPercent(currentDisplayPrice, activePositionForChart.entryPrice);
                    return (
                      <div className="absolute left-0 right-8 flex items-center transition-all duration-300 ease-out z-30" style={{ top: `${yPos}%` }}>
                        <div className={`px-2 py-1 font-black text-[10px] sm:text-xs border-y-2 border-r-2 border-black rounded-r-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,0.5)] flex flex-col ${isProfit ? 'bg-[#00FF66] text-black' : 'bg-[#FF0055] text-white'}`}>
                          <span className="uppercase leading-none opacity-70 text-[8px]">Live</span>${formatPrice(currentDisplayPrice)}
                        </div>
                        <div className={`flex-1 h-1 shadow-[0_0_15px_rgba(0,0,0,1)] ${isProfit ? 'bg-[#00FF66]' : 'bg-[#FF0055]'}`}></div>
                      </div>
                    );
                  })()}

                  {activePositionForChart.hasSL && (() => {
                    const slPrice = getSLPrice(activePositionForChart);
                    return (
                      <div className="absolute left-0 right-8 flex items-center transition-all z-20" style={{ top: `${getPriceYPercent(slPrice, activePositionForChart.entryPrice)}%` }}>
                        <div className="bg-orange-500 text-white px-2 py-1 font-black text-[10px] border-y-2 border-r-2 border-black rounded-r-lg shadow-[2px_2px_0px_0px_#000]">SL: ${formatPrice(slPrice)}</div>
                        <div className="flex-1 border-t-2 border-dotted border-orange-500"></div>
                      </div>
                    );
                  })()}

                  {activePositionForChart.hasTrailing && (() => {
                     const tsPrice = getTSPrice(activePositionForChart);
                     return (
                      <div className="absolute left-0 right-8 flex items-center transition-all z-20" style={{ top: `${getPriceYPercent(tsPrice, activePositionForChart.entryPrice)}%` }}>
                        <div className="bg-[#8B5CF6] text-white px-2 py-1 font-black text-[10px] border-y-2 border-r-2 border-black rounded-r-lg shadow-[2px_2px_0px_0px_#000]">TS: ${formatPrice(tsPrice)} (-{activePositionForChart.hasTrailing}%)</div>
                        <div className="flex-1 border-t-2 border-dashed border-[#8B5CF6]"></div>
                      </div>
                     );
                  })()}
                </div>
              )}
            </div>
          </div>

          <div className="mt-2">
            <h3 className="text-4xl font-black mb-6 uppercase flex items-center gap-3 bg-white w-max px-6 py-2 border-4 border-black rounded-full shadow-[6px_6px_0px_0px_#000] transform -rotate-1">
              {isSimMode ? '🎮 Sim Rituals' : '🩸 Live Rituals'}
            </h3>
            {activePositionsToDisplay.length === 0 ? (
              <div className="bg-white border-8 border-black border-dashed rounded-[3rem] p-12 text-center shadow-[8px_8px_0px_0px_#000]">
                <p className="text-gray-400 font-black text-2xl uppercase">No active {isSimMode ? 'simulated' : 'live'} rituals.<br/>Time to summon some gains!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {activePositionsToDisplay.map((pos) => {
                  const pnlValue = getDerivedPnL(pos);
                  const isProfitable = pnlValue >= 0;
                  const isEditing = editingId === pos.id;

                  return (
                    <div key={pos.id} className="bg-white rounded-[2rem] border-4 border-black shadow-[8px_8px_0px_0px_#000] overflow-hidden group transition-all">
                      <div className="p-6 relative">
                        <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full flex items-center justify-center border-4 border-black shadow-[4px_4px_0px_0px_#000] transform rotate-12 ${isProfitable ? 'bg-[#00FF66]' : 'bg-[#FF0055]'}`}>
                          {isProfitable ? <Rocket className="w-10 h-10 text-black" /> : <Skull className="w-10 h-10 text-white" />}
                        </div>

                        <div className="flex justify-between items-start mb-4 pr-12">
                          <div>
                            <span className={`inline-block px-3 py-1 border-2 border-black rounded-xl font-black text-lg mb-2 shadow-[2px_2px_0px_0px_#000] ${pos.side === 'LONG' ? 'bg-[#00FF66] text-black' : 'bg-[#FF0055] text-white'}`}>
                              {pos.side} {pos.leverage}x
                            </span>
                            <h4 className="text-3xl font-black uppercase">{pos.asset}/{COLLATERAL.symbol}</h4>
                            <div className="flex gap-2 mt-2 flex-wrap">
                              {pos.hasSL && <span className="bg-orange-200 text-orange-900 px-2 py-1 rounded text-xs font-black uppercase border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">SL: {pos.hasSL.mode === 'price' ? '$' : ''}{pos.hasSL.value}{pos.hasSL.mode === 'pct' ? '% Margin' : ''}</span>}
                              {pos.hasTrailing && <span className="bg-purple-200 text-purple-900 px-2 py-1 rounded text-xs font-black uppercase border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">Trail: {pos.hasTrailing}%</span>}
                              <span className="bg-red-200 text-red-900 px-2 py-1 rounded text-xs font-black uppercase border border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                                <Skull className="w-3 h-3"/> LIQ: ${formatPrice(getLiqPrice(pos.entryPrice, pos.side, pos.leverage))}
                              </span>
                            </div>
                          </div>
                          <div className="text-right z-10 bg-gray-100 p-3 rounded-2xl border-2 border-black">
                            <p className="text-xs text-gray-500 font-black uppercase">{isSimMode ? 'Simulated PnL' : 'Live PnL'}</p>
                            <p className={`text-3xl font-black ${isProfitable ? 'text-green-500' : 'text-red-500'}`}>
                              {isProfitable ? '+' : ''}${pnlValue.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col sm:flex-row justify-between items-center bg-[#F0F0F0] border-2 border-black p-4 rounded-2xl gap-4">
                          <div className="flex justify-between w-full sm:w-auto gap-6">
                            <div>
                              <p className="text-xs text-gray-500 font-black uppercase">Size</p>
                              <p className="font-black text-xl">{pos.size.toLocaleString()} {COLLATERAL.symbol}</p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 font-black uppercase">Entry</p>
                              <p className="font-black text-xl">${formatPrice(pos.entryPrice)}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 w-full sm:w-auto">
                            {isSimMode && (
                                <button onClick={() => isEditing ? setEditingId(null) : openProTools(pos)} className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-lg border-2 border-black shadow-[4px_4px_0px_0px_#000] transition-all transform active:translate-y-1 active:shadow-none ${isEditing ? 'bg-gray-300' : 'bg-[#FFDE00] hover:bg-yellow-300'}`}>
                                  <Settings className="w-5 h-5"/> PRO
                                </button>
                            )}
                            <button onClick={() => handleClosePosition(pos.id, isSimMode)} disabled={isLoading} className="flex-1 sm:flex-none bg-black text-white px-6 py-3 rounded-xl font-black text-xl border-2 border-transparent hover:bg-[#FF0055] hover:border-black hover:text-black hover:shadow-[4px_4px_0px_0px_#000] transition-all transform active:translate-y-1 active:shadow-none uppercase">
                              {isLoading ? '...' : 'Banish'}
                            </button>
                          </div>
                        </div>
                      </div>

                      {isEditing && isSimMode && (
                        <div className="bg-[#FFF3CD] p-6 border-t-4 border-black flex flex-col md:flex-row gap-6 animate-in slide-in-from-top-4 duration-200">
                          <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-center">
                              <label className="font-black uppercase text-sm text-gray-600">Stop Loss</label>
                              <div className="flex bg-white rounded-lg border-2 border-black overflow-hidden">
                                <button onClick={() => setTempSLMode('price')} className={`px-2 py-1 text-xs font-black ${tempSLMode === 'price' ? 'bg-orange-400 text-black' : 'text-gray-400'}`}>Price $</button>
                                <button onClick={() => setTempSLMode('pct')} className={`px-2 py-1 text-xs font-black ${tempSLMode === 'pct' ? 'bg-orange-400 text-black' : 'text-gray-400'}`}>% Margin</button>
                              </div>
                            </div>
                            <div className="relative">
                              {tempSLMode === 'price' && <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-gray-400">$</span>}
                              <input 
                                type="number" value={tempSLValue} onChange={(e) => setTempSLValue(e.target.value)} placeholder="0.00"
                                className={`w-full bg-white border-4 border-black rounded-xl p-3 font-black text-xl shadow-[4px_4px_0px_0px_#000] outline-none ${tempSLMode === 'price' ? 'pl-8' : ''}`}
                              />
                              {tempSLMode === 'pct' && <span className="absolute right-3 top-1/2 -translate-y-1/2 font-black text-gray-400">%</span>}
                            </div>
                          </div>

                          <div className="flex-1 space-y-2">
                            <label className="font-black uppercase text-sm text-gray-600">Trailing Stop (%)</label>
                            {isProfitable ? (
                              <div className="flex items-center relative">
                                <input type="number" value={tempTS} onChange={(e) => setTempTS(e.target.value)} placeholder="e.g. 5" className="w-full bg-white border-4 border-black rounded-xl p-3 font-black text-xl shadow-[4px_4px_0px_0px_#000] outline-none pr-10" />
                                <span className="absolute right-4 font-black text-gray-400 text-xl">%</span>
                              </div>
                            ) : (
                              <div className="w-full bg-gray-200 border-4 border-gray-400 rounded-xl p-3 flex items-center gap-2 text-gray-500 font-black shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)] cursor-not-allowed">
                                <Lock className="w-5 h-5" /> Must be in Profit
                              </div>
                            )}
                          </div>
                          <div className="flex items-end">
                            <button onClick={() => saveProTools(pos.id)} className="w-full md:w-auto bg-[#00FF66] border-4 border-black px-6 py-3 rounded-xl font-black text-xl shadow-[4px_4px_0px_0px_#000] hover:-translate-y-1 transition-transform">SAVE</button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-8">
          <div className="bg-white rounded-[3rem] border-8 border-black shadow-[12px_12px_0px_0px_#000] p-6 flex flex-col gap-6">
            <div className="flex gap-4 bg-gray-100 p-2 rounded-[2rem] border-4 border-black shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.1)]">
              <button onClick={() => setIsLong(true)} className={`flex-1 py-4 rounded-2xl font-black text-2xl uppercase transition-all flex items-center justify-center gap-2 ${isLong ? 'bg-[#00FF66] text-black shadow-[4px_4px_0px_0px_#000] border-4 border-black -translate-y-1' : 'text-gray-400 hover:text-gray-900 border-4 border-transparent'}`}>LONG 👼</button>
              <button onClick={() => setIsLong(false)} className={`flex-1 py-4 rounded-2xl font-black text-2xl uppercase transition-all flex items-center justify-center gap-2 ${!isLong ? 'bg-[#FF0055] text-white shadow-[4px_4px_0px_0px_#000] border-4 border-black -translate-y-1' : 'text-gray-400 hover:text-gray-900 border-4 border-transparent'}`}>SHORT 🔥</button>
            </div>

            <div className="space-y-2">
              <label className="font-black text-gray-800 uppercase flex justify-between text-lg">
                <span className="flex items-center">Tribute (Collateral) <InfoBtn topic="sacrifice" /></span>
                <span className="text-[#8B5CF6] flex items-center gap-1 bg-purple-100 px-3 py-1 rounded-lg border-2 border-black">
                  <Wallet className="w-5 h-5"/> {currentBalance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                </span>
              </label>
              
              <div className="flex justify-between items-center bg-[#F0F0F0] border-4 border-black rounded-[2rem] p-2 focus-within:bg-white transition-all shadow-[inset_4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                <div className="relative flex items-center bg-white rounded-[1.5rem] border-4 border-black p-2 px-4 shadow-[2px_2px_0px_0px_#000] gap-2">
                  <span className="text-xl">{COLLATERAL.icon}</span>
                  <span className="font-black text-xl text-black">{COLLATERAL.symbol}</span>
                </div>
                <div className="relative w-full flex items-center">
                  <input type="number" value={collateral} onChange={(e) => setCollateral(e.target.value)} placeholder="0.00" className="w-full bg-transparent text-right text-4xl font-black outline-none pr-16 text-black" />
                  <button onClick={() => setCollateral(currentBalance.toFixed(2))} className="absolute right-2 bg-[#FFDE00] border-2 border-black rounded-lg px-2 py-1 font-black text-xs hover:bg-yellow-400 active:translate-y-1 shadow-[2px_2px_0px_0px_#000]">MAX</button>
                </div>
              </div>
            </div>

            <div className="space-y-4 bg-[#E0E7FF] p-5 rounded-[2rem] border-4 border-black shadow-[4px_4px_0px_0px_#000]">
              <div className="flex justify-between items-center mb-2">
                <label className="font-black text-black uppercase text-lg">Power (Leverage)</label>
                <span className="bg-black text-[#00FF66] px-4 py-2 rounded-xl font-black text-xl border-2 border-transparent">{leverage}x</span>
              </div>
              <input type="range" min="1" max="66" value={leverage} onChange={(e) => setLeverage(e.target.value)} className="w-full h-6 bg-white rounded-full appearance-none outline-none cursor-pointer border-4 border-black" style={{ background: `linear-gradient(to right, #8B5CF6 ${(leverage/66)*100}%, white ${(leverage/66)*100}%)` }} />
            </div>

            <div className="bg-white rounded-[2rem] p-5 space-y-3 font-black text-black border-4 border-black border-dashed">
              <div className="flex justify-between items-center text-sm border-b-2 border-gray-100 pb-2">
                <span className="text-gray-500 uppercase flex items-center">Your Circle <InfoBtn topic="tiers" /></span>
                <span className="bg-[#111] text-white px-3 py-1 rounded-xl border-2 border-[#FF0055] shadow-[2px_2px_0px_0px_#FF0055]">{tierIcon} {userTier}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b-2 border-gray-100 pb-2">
                <span className="text-gray-500 uppercase flex items-center">The Blood Pool <InfoBtn topic="blood_pool" /></span>
                <span className="text-[#FF0055] font-black drop-shadow-sm">{vaultLiquidity.toLocaleString(undefined, {maximumFractionDigits: 0})} DAI</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 uppercase">Ritual Size</span>
                <span className={`${(Number(collateral) * leverage) > maxTradeSize ? 'text-[#FF0055]' : ''}`}>
                  {(Number(collateral) * leverage || 0).toLocaleString()} {COLLATERAL.symbol} <span className="text-gray-400 text-xs">/ MAX: {maxTradeSize.toLocaleString()}</span>
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500 uppercase flex items-center gap-1">Liq. Price (Est) <InfoBtn topic="liquidation" /></span>
                <span className="flex items-center gap-1 text-red-600"><Skull className="w-3 h-3" /> ${formatPrice(getLiqPrice(currentDisplayPrice, isLong ? 'LONG' : 'SHORT', leverage))}</span>
              </div>
              <div className="flex justify-between items-center text-sm text-[#FF0055]">
                <span className="uppercase">Sacrifice Fee (0.1%)</span>
                <span>{((Number(collateral) * leverage * 0.001) || 0).toFixed(4)} {currentCurrency}</span>
              </div>
            </div>

            <button disabled={isLoading} onClick={handleTrade} className={`w-full py-6 rounded-[2rem] font-black text-3xl border-8 border-black transition-all transform active:translate-y-4 shadow-[0px_12px_0px_0px_#000] active:shadow-[0px_0px_0px_0px_#000] uppercase ${isLong ? 'bg-[#00FF66] text-black hover:bg-[#33ff85]' : 'bg-[#FF0055] text-white hover:bg-[#ff3377]'}`}>
              {isLoading ? 'Processing...' : isLong ? `🚀 PUMP TO HEAVENS ${isSimMode ? '(SIM)' : ''}` : `💥 DUMP TO HELL ${isSimMode ? '(SIM)' : ''}`}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}