"use client";

import React, { useState, useEffect, useRef } from "react";
import StrategyForm from "../components/StrategyForm";
import LiveTerminal from "../components/LiveTerminal";
import GasEstimator from "../components/GasEstimator";
import StrategyBoard from "../components/StrategyBoard";
import { Wallet, ArrowUpRight, BarChart2, Briefcase, FileText } from "lucide-react";
import { API_BASE_URL } from "../utils/config";

interface Toast {
  id: string;
  message: string;
  type: "success" | "info" | "error";
}

export default function Home() {
  const [gasPrice, setGasPrice] = useState("4.2");
  const [rsi, setRsi] = useState("38");
  const [okbPrice, setOkbPrice] = useState("47.20");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  
  // Wallet Balance Tracker (starts at 100.00 OKB, decreases as user deposits to Vault strategies)
  const [okbBalance, setOkbBalance] = useState("100.00");
  const [usdtBalance, setUsdtBalance] = useState("0.00");

  // Navigation Workspace Tabs
  const [activeTab, setActiveTab] = useState<"terminal" | "vaults" | "docs">("terminal");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setIsSidebarOpen(true);
    }
  }, []);

  // Custom toast state
  const [toasts, setToasts] = useState<Toast[]>([]);
  const isFirstWalletRender = useRef(true);
  
  // Refs to monitor intents updates for toast alerts without infinite loops
  const prevIntentsCountRef = useRef<number | null>(null);
  const prevExecutedIdsRef = useRef<Set<string>>(new Set());

  const addToast = (message: string, type: "success" | "info" | "error" = "info") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Check if wallet is already connected on page load
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window !== "undefined") {
        const savedAddress = localStorage.getItem("connected_wallet_address");
        if (savedAddress) {
          setWalletAddress(savedAddress);
        }

        const savedBalance = localStorage.getItem("okbBalance");
        if (savedBalance) {
          setOkbBalance(savedBalance);
        }

        const savedUsdt = localStorage.getItem("usdtBalance");
        if (savedUsdt) {
          setUsdtBalance(savedUsdt);
        }

        const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } }).ethereum;
        if (ethereum) {
          try {
            const accounts = await ethereum.request({ method: "eth_accounts" });
            if (accounts.length > 0) {
              setWalletAddress(accounts[0]);
              localStorage.setItem("connected_wallet_address", accounts[0]);
            }
          } catch (error) {
            console.error("Error checking wallet connection:", error);
          }
        }
      }
    };
    checkConnection();
  }, []);

  // Trigger toasts on wallet change
  useEffect(() => {
    if (isFirstWalletRender.current) {
      isFirstWalletRender.current = false;
      return;
    }
    if (walletAddress) {
      addToast(`Wallet Connected: ${walletAddress.substring(0, 6)}...${walletAddress.substring(walletAddress.length - 4)}`, "success");
    } else {
      addToast("Wallet disconnected", "info");
    }
  }, [walletAddress]);

  // Monitor intents list for toast alerts & update balances
  useEffect(() => {
    const monitorIntents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/intents`);
        if (res.ok) {
          const data: { id: string; status: string; amountIn?: string }[] = await res.json();
          
          // Detect new submissions
          if (prevIntentsCountRef.current !== null && data.length > prevIntentsCountRef.current) {
            addToast("Strategy registered on-chain", "info");
          }
          prevIntentsCountRef.current = data.length;

          // Update OKB balance based on deposits
          const totalDeposited = data.reduce((sum, item) => sum + parseFloat(item.amountIn || "0"), 0);
          const newBalance = (100.00 - totalDeposited).toFixed(2);
          setOkbBalance(newBalance);
          localStorage.setItem("okbBalance", newBalance);

          // Update USDT balance based on executed trades (using mock swap rate $47.20)
          const totalUsdtGained = data
            .filter((item) => item.status === "executed")
            .reduce((sum, item) => sum + parseFloat(item.amountIn || "0") * 47.20, 0);
          const newUsdtBalance = totalUsdtGained.toFixed(2);
          setUsdtBalance(newUsdtBalance);
          localStorage.setItem("usdtBalance", newUsdtBalance);

          // Detect new executions
          const currentlyExecuted = data.filter((i) => i.status === "executed").map((i) => i.id);
          currentlyExecuted.forEach((id: string) => {
            if (prevExecutedIdsRef.current.size > 0 && !prevExecutedIdsRef.current.has(id)) {
              addToast("✓ Execution conditions met: swap successfully executed!", "success");
            }
          });
          prevExecutedIdsRef.current = new Set(data.filter((i) => i.status === "executed").map((i) => i.id));
        }
      } catch {
        // Fail silently
      }
    };

    monitorIntents();
    const interval = setInterval(monitorIntents, 3000);
    return () => clearInterval(interval);
  }, []);

  // Fluctuating metric simulator in header for hackathon presentation feel
  useEffect(() => {
    const fetchLiveMetrics = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/gas-metrics`);
        if (res.ok) {
          const data = await res.json();
          setGasPrice(data.standard.toFixed(1));
          if (data.rsi) setRsi(data.rsi.toString());
          if (data.okbPrice) setOkbPrice(data.okbPrice.toFixed(2));
        }
      } catch {
        // Fallback if backend isn't started yet
        setGasPrice((3.8 + Math.random() * 1.2).toFixed(1));
        setRsi((34 + Math.floor(Math.random() * 8)).toString());
      }
    };

    fetchLiveMetrics();
    const interval = setInterval(fetchLiveMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const connectWallet = async () => {
    if (typeof window !== "undefined") {
      const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } }).ethereum;
      if (ethereum) {
        try {
          const accounts = await ethereum.request({
            method: "eth_requestAccounts",
          });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
            localStorage.setItem("connected_wallet_address", accounts[0]);
          }
        } catch (error) {
          console.error("Error connecting wallet:", error);
        }
      } else {
        alert("No Ethereum provider found. Please install OKX Wallet or MetaMask!");
      }
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    if (typeof window !== "undefined") {
      localStorage.removeItem("connected_wallet_address");
    }
  };

  return (
    <main className="min-h-screen bg-[#050507] text-[#e2e8f0] selection:bg-indigo-500/25 selection:text-white relative overflow-hidden flex font-sans">
      {/* Toast Alerts Portal */}
      <div className="fixed top-6 right-6 z-[100] space-y-3 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between px-4 py-3.5 rounded bg-[#0b0c10] border shadow-2xl transition-all duration-300 font-mono text-[11px] ${
              toast.type === "success"
                ? "border-emerald-500/30 text-emerald-400"
                : toast.type === "error"
                ? "border-red-500/30 text-red-400"
                : "border-slate-800 text-slate-300"
            }`}
          >
            <span>{toast.message}</span>
            <button 
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="ml-4 text-slate-500 hover:text-white shrink-0 hover:bg-slate-800/20 p-0.5 rounded transition-colors"
              title="Close notification"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Collapsible Left Side Navigation Pane (desktop only) */}
      <aside 
        className={`border-r border-[#16171f] bg-[#07080c] hidden md:flex flex-col transition-all duration-300 ease-in-out overflow-x-hidden overflow-y-auto shrink-0 ${
          isSidebarOpen ? "w-60" : "w-0 border-r-0"
        }`}
      >
        {isSidebarOpen && (
          <>
            {/* Sidebar Brand Header */}
            <div className="h-14 border-b border-[#16171f] flex items-center px-6 shrink-0 select-none">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 bg-[#030304] border border-[#1b1c26] rounded flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(212,255,0,0.05)] p-1">
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <path d="M6 18V11C6 8.5 8.5 7 11 7C13.5 7 15 9.5 15 11V18" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11 18L18 8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="6" cy="4.5" r="1.8" fill="#d4ff00" />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-sans font-bold tracking-tight text-white leading-none">intent<span className="text-[#d4ff00]">x</span></div>
                  <div className="text-[8px] text-[#64748b] font-semibold uppercase tracking-widest mt-0.5 leading-none font-sans">Protocol</div>
                </div>
              </div>
            </div>

            {/* Sidebar Navigation Items */}
            <div className="flex-1 flex flex-col gap-2 p-4">
              <div className="text-[10px] font-bold text-[#475569] uppercase tracking-widest px-3 mb-2 select-none">
                Navigation
              </div>

              <button 
                onClick={() => setActiveTab("terminal")}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
                  activeTab === "terminal" 
                    ? "bg-[#0e1017] text-[#d4ff00] font-bold border border-[#d4ff00]/20" 
                    : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
                }`}
              >
                <BarChart2 className="w-4 h-4 shrink-0" />
                <span className="truncate">Dashboard</span>
              </button>

              <button 
                onClick={() => setActiveTab("vaults")}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
                  activeTab === "vaults" 
                    ? "bg-[#0e1017] text-[#d4ff00] font-bold border border-[#d4ff00]/20" 
                    : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
                }`}
              >
                <Briefcase className="w-4 h-4 shrink-0" />
                <span className="truncate">Vault Registry</span>
              </button>

              <button 
                onClick={() => setActiveTab("docs")}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
                  activeTab === "docs" 
                    ? "bg-[#0e1017] text-[#d4ff00] font-bold border border-[#d4ff00]/20" 
                    : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span className="truncate">Documentation</span>
              </button>
            </div>
          </>
        )}
      </aside>

      {/* Right Column Workspace Area */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top Application Utility Bar (starts NEXT to the sidebar) */}
        <header className="border-b border-[#16171f] bg-[#07080c] sticky top-0 z-50">
          <div className="w-full px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Sidebar layout toggle button inside header */}
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden md:block p-1.5 rounded border border-[#222433] bg-[#0d0e14] hover:bg-[#161824] text-slate-400 hover:text-white transition-all duration-200 shrink-0"
                title={isSidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              >
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="w-4 h-4"
                >
                  <rect width="18" height="18" x="3" y="3" rx="2" />
                  <path d="M9 3v18" />
                </svg>
              </button>
 
              <div className={`flex items-center gap-2.5 select-none ${isSidebarOpen ? "md:hidden" : ""}`}>
                <div className="w-6 h-6 bg-[#030304] border border-[#1b1c26] rounded flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(212,255,0,0.05)] p-1">
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <path d="M6 18V11C6 8.5 8.5 7 11 7C13.5 7 15 9.5 15 11V18" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M11 18L18 8" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="6" cy="4.5" r="1.8" fill="#d4ff00" />
                  </svg>
                </div>
                <span className="text-sm font-sans font-bold tracking-tight text-white leading-none">
                  intent<span className="text-[#d4ff00]">x</span>
                  <span className="text-[#475569] font-medium text-[9px] tracking-widest ml-1.5 uppercase font-sans hidden sm:inline border-l border-[#1b1c26] pl-1.5">
                    Protocol
                  </span>
                </span>
              </div>
            </div>
 
            {/* Live Telemetry Ticker Strip */}
            <div className="hidden lg:flex items-center gap-8 text-[11px] font-mono text-[#64748b]">
              <div className="flex items-center gap-2">
                <span>OKB/USD</span>
                <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                  ${okbPrice}
                  <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>XLAYER GAS</span>
                <span className="text-slate-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                  {gasPrice} gwei
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>RSI INDICATOR</span>
                <span className="text-[#d4ff00] font-bold">{rsi} (Oversold)</span>
              </div>
            </div>
 
            <div className="flex items-center gap-1.5 sm:gap-3">
              <div className="flex items-center gap-1.5 px-2 py-1.5 sm:px-2.5 bg-[#0e1017] text-[#94a3b8] rounded-full text-[10px] sm:text-[11px] font-mono border border-[#1b1c26] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[#d4ff00]"></span>
                <span className="hidden sm:inline">X_LAYER_TESTNET</span>
                <span className="inline sm:hidden text-[9px]">X Layer</span>
              </div>
 
              {/* Injected Wallet Trigger with unified balance display */}
              {walletAddress ? (
                <div className="flex items-center bg-[#0d0e14] border border-[#1b1c26] rounded-full overflow-hidden font-mono text-[10px] sm:text-xs shadow-[0_0_12px_rgba(0,0,0,0.2)] shrink-0">
                  <span className="px-2 sm:px-2.5 py-1.5 text-slate-300 font-semibold border-r border-[#1b1c26] select-none bg-[#0a0b0f]">
                    {okbBalance} OKB
                  </span>
                  <button 
                    onClick={() => setIsWalletModalOpen(true)}
                    className="px-2 sm:px-2.5 py-1.5 bg-[#12131c] hover:bg-[#161826] text-[#d4ff00] font-bold flex items-center gap-1 transition-all"
                    title="View Wallet Details"
                  >
                    <span className="w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#d4ff00] animate-pulse"></span>
                    <span>{walletAddress.substring(0, 4)}...{walletAddress.substring(walletAddress.length - 4)}</span>
                  </button>
                </div>
              ) : (
                <button 
                  onClick={connectWallet}
                  className="flex items-center gap-1.5 bg-[#d4ff00] hover:bg-[#bce600] text-[10px] sm:text-xs font-bold text-black px-3.5 py-1.5 rounded-full transition-all active:scale-[0.98] font-mono shadow-[0_0_12px_rgba(212,255,0,0.15)] shrink-0"
                >
                  <Wallet className="w-3 h-3 text-black shrink-0" />
                  <span>CONNECT</span>
                </button>
              )}
            </div>
          </div>
        </header>
 
        {/* Mobile Navigation Tab Bar (only visible on mobile, below header) */}
        <div className="flex md:hidden border-b border-[#16171f] bg-[#07080c] p-2 gap-2 shrink-0">
          <button 
            onClick={() => setActiveTab("terminal")}
            className={`flex-1 py-1.5 text-center text-[10px] sm:text-xs font-mono font-bold rounded transition-all ${
              activeTab === "terminal" 
                ? "bg-[#0e1017] text-[#d4ff00] border border-[#d4ff00]/20" 
                : "text-[#64748b]"
            }`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab("vaults")}
            className={`flex-1 py-1.5 text-center text-[10px] sm:text-xs font-mono font-bold rounded transition-all ${
              activeTab === "vaults" 
                ? "bg-[#0e1017] text-[#d4ff00] border border-[#d4ff00]/20" 
                : "text-[#64748b]"
            }`}
          >
            Registry
          </button>
          <button 
            onClick={() => setActiveTab("docs")}
            className={`flex-1 py-1.5 text-center text-[10px] sm:text-xs font-mono font-bold rounded transition-all ${
              activeTab === "docs" 
                ? "bg-[#0e1017] text-[#d4ff00] border border-[#d4ff00]/20" 
                : "text-[#64748b]"
            }`}
          >
            Docs
          </button>
        </div>

        {/* Content Pane */}
        <div className="flex-1 p-6 lg:p-8 flex flex-col gap-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {/* Header Title */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#16171f] pb-6">
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white font-mono uppercase">
                Strategy Execution Desk
              </h1>
              <p className="text-[#64748b] text-[11px] mt-1 font-mono leading-relaxed">
                Deploy dynamic natural language policies into secure, non-custodial X Layer execution vaults.
              </p>
            </div>
          </div>

          {activeTab === "terminal" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Editor form + Gas Station */}
              <div className="lg:col-span-6 space-y-6">
                <StrategyForm />
                <GasEstimator />
              </div>

              {/* Right Column: Active Terminal Stream + Strategy Board */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#16171f] pb-3">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                      <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
                      Execution telemetry logs
                    </h3>
                    <span className="text-[9px] text-[#64748b] font-mono uppercase">
                      Live
                    </span>
                  </div>
                  <LiveTerminal />
                </div>

                <StrategyBoard />
              </div>
            </div>
          )}

          {activeTab === "vaults" && (
            <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-6 font-mono text-xs space-y-4">
              <h3 className="text-sm font-bold text-white uppercase border-b border-[#16171f] pb-3">
                Non-Custodial Vault Registry
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">DEFI VAULT ADDRESS</span>
                  <span className="text-[#a5b4fc] font-bold select-all break-all">0x8a3fd762e847c1b52b822d99d14ea1769b12f671</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">VAULT TYPE</span>
                  <span className="text-white font-bold">IntentVault (OpenZeppelin Ownable)</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">SECURED EXECUTOR</span>
                  <span className="text-slate-300 font-bold select-all break-all">0x98150fC7A921d7b3B72C68A6E3B95B1626A3B91f</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">ROUTER TARGET</span>
                  <span className="text-slate-300 font-bold select-all break-all">0xC4386927d921B72C68A6E3B95B1626a3b91fa81d</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "docs" && (
            <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-6 font-mono text-xs space-y-4 leading-relaxed text-slate-300">
              <h3 className="text-sm font-bold text-white uppercase border-b border-[#16171f] pb-3">
                Execution Protocol Documentation
              </h3>
              <p>
                IntentX Protocol uses an off-chain decision engine connected to an on-chain execution smart contract (IntentVault.sol) on the OKX X Layer network.
              </p>
              <h4 className="text-white font-bold mt-4 uppercase">Security Framework:</h4>
              <ul className="list-disc pl-5 space-y-1 text-[#94a3b8]">
                <li>Executor restrictions prevent private key leaks from transferring assets out of the vault.</li>
                <li>Dynamic slippage limits are calculated on-chain/off-chain to block MEV sandwich attacks.</li>
                  <li>Only whitelisted tokens are approved for router swaps.</li>
              </ul>
            </div>
          )}
        </div>
        </div>

      {/* Web3 Wallet Profile Details Modal */}
      {isWalletModalOpen && walletAddress && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsWalletModalOpen(false)}
          />
          
          {/* Modal Box */}
          <div className="bg-[#0b0c10] border border-[#1b1c26] rounded-xl w-full max-w-sm p-6 relative z-10 shadow-[0_0_50px_rgba(0,0,0,0.8)] font-mono">
            {/* Close / Cancel Button */}
            <button 
              onClick={() => setIsWalletModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-500 hover:text-white rounded border border-[#222433] bg-[#0d0e14] hover:bg-[#161824] transition-all"
              title="Close"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Title */}
            <h3 className="text-xs font-logo tracking-widest text-[#64748b] uppercase mb-4 select-none">
              Wallet Account
            </h3>

            {/* Account Detail Box */}
            <div className="bg-[#07080c] border border-[#16171f] p-4 rounded-lg space-y-3 mb-6">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-[#475569] uppercase font-bold">Status</span>
                <span className="flex items-center gap-1.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Connected
                </span>
              </div>

              <div className="space-y-1">
                 <span className="text-[9px] text-[#475569] uppercase font-bold block">Address</span>
                 <div className="flex items-center justify-between bg-[#0b0c10] border border-[#1b1c26] px-3 py-2 rounded text-[11px] text-white">
                   <span className="truncate select-all mr-2 font-bold">{walletAddress}</span>
                   <button 
                     onClick={() => {
                       navigator.clipboard.writeText(walletAddress);
                       addToast("Address copied to clipboard", "success");
                     }}
                     className="text-[9px] text-[#d4ff00] hover:text-[#bce600] uppercase font-black tracking-wider shrink-0 transition-colors"
                   >
                     Copy
                   </button>
                 </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#16171f] pt-3 text-[11px]">
                <span className="text-[#475569] font-bold">OKB Balance</span>
                <span className="text-white font-bold">{okbBalance} OKB</span>
              </div>
              <div className="flex items-center justify-between border-t border-[#16171f] pt-2.5 text-[11px]">
                <span className="text-[#475569] font-bold">USDT Balance</span>
                <span className="text-white font-bold">{usdtBalance} USDT</span>
              </div>
            </div>

            {/* Disconnect CTA */}
            <button 
              onClick={() => {
                disconnectWallet();
                setIsWalletModalOpen(false);
              }}
              className="w-full bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 hover:border-red-500/50 text-red-400 hover:text-red-300 font-bold py-2.5 px-4 rounded-lg transition-all text-xs text-center uppercase tracking-wider"
            >
              Disconnect Wallet
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
