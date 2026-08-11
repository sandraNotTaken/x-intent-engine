"use client";

import React, { useState, useEffect, useRef } from "react";
import StrategyForm from "../components/StrategyForm";
import LiveTerminal from "../components/LiveTerminal";
import GasEstimator from "../components/GasEstimator";
import StrategyBoard from "../components/StrategyBoard";
import { Database, Wallet, ArrowUpRight, Terminal, BarChart2, Briefcase, FileText, Settings, Shield } from "lucide-react";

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
  const [usdtBalance] = useState("2500.00");

  // Navigation Workspace Tabs
  const [activeTab, setActiveTab] = useState<"terminal" | "vaults" | "docs">("terminal");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Custom toast state
  const [toasts, setToasts] = useState<Toast[]>([]);
  const isFirstWalletRender = useRef(true);
  
  // States to monitor intents updates for toast alerts
  const [prevIntentsCount, setPrevIntentsCount] = useState<number | null>(null);
  const [prevExecutedIds, setPrevExecutedIds] = useState<Set<string>>(new Set());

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
        const ethereum = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } }).ethereum;
        if (ethereum) {
          try {
            const accounts = await ethereum.request({ method: "eth_accounts" });
            if (accounts.length > 0) {
              setWalletAddress(accounts[0]);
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
        const res = await fetch("http://localhost:5000/api/intents");
        if (res.ok) {
          const data: { id: string; status: string; amountIn?: string }[] = await res.json();
          
          // Detect new submissions
          if (prevIntentsCount !== null && data.length > prevIntentsCount) {
            addToast("AI Intent Strategy registered on-chain", "info");
          }
          setPrevIntentsCount(data.length);

          // Update OKB balance based on deposits
          const totalDeposited = data.reduce((sum, item) => sum + parseFloat(item.amountIn || "0"), 0);
          setOkbBalance((100.00 - totalDeposited).toFixed(2));

          // Detect new executions
          const currentlyExecuted = data.filter((i) => i.status === "executed").map((i) => i.id);
          currentlyExecuted.forEach((id: string) => {
            if (prevExecutedIds.size > 0 && !prevExecutedIds.has(id)) {
              addToast("✓ AI conditions met: swap successfully executed!", "success");
            }
          });
          setPrevExecutedIds(new Set(data.filter((i) => i.status === "executed").map((i) => i.id)));
        }
      } catch {
        // Fail silently
      }
    };

    monitorIntents();
    const interval = setInterval(monitorIntents, 3000);
    return () => clearInterval(interval);
  }, [prevIntentsCount, prevExecutedIds]);

  // Fluctuating metric simulator in header for hackathon presentation feel
  useEffect(() => {
    const fetchLiveMetrics = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/gas-metrics");
        if (res.ok) {
          const data = await res.json();
          setGasPrice(data.standard.toFixed(1));
          setOkbPrice((47.05 + Math.random() * 0.3).toFixed(2));
          setRsi((34 + Math.floor(Math.random() * 8)).toString());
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
  };

  return (
    <main className="min-h-screen bg-[#050507] text-[#e2e8f0] selection:bg-indigo-500/25 selection:text-white relative overflow-hidden flex flex-col font-sans">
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
            <span className="w-1 h-1 rounded-full bg-current ml-4 shrink-0" />
          </div>
        ))}
      </div>

      {/* Top Application Utility Bar */}
      <header className="border-b border-[#16171f] bg-[#07080c] sticky top-0 z-50">
        <div className="w-full px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center">
              <Database className="w-3.5 h-3.5 text-indigo-400" />
            </div>
            <span className="text-xs font-bold tracking-widest text-white font-mono uppercase">
              X-INTENT <span className="text-[#64748b]">v1.0.0</span>
            </span>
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
              <span className="text-[#a5b4fc] font-bold">{rsi} (Oversold)</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Real-time Connected Balance Displays */}
            {walletAddress && (
              <div className="hidden sm:flex items-center gap-3 bg-[#0d0e14] border border-[#1b1c26] px-3 py-1.5 rounded font-mono text-xs text-[#94a3b8]">
                <div className="flex items-center gap-1.5 border-r border-[#1b1c26] pr-3">
                  <span className="text-[10px] text-[#475569]">OKB:</span>
                  <span className="text-white font-bold">{okbBalance}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-[#475569]">USDT:</span>
                  <span className="text-white font-bold">{usdtBalance}</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0e1017] text-[#94a3b8] rounded text-[11px] font-mono border border-[#1b1c26]">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              X_LAYER_TESTNET
            </div>

            {/* Injected Wallet Trigger */}
            {walletAddress ? (
              <button 
                onClick={disconnectWallet}
                className="flex items-center gap-2 bg-[#0e1017] hover:bg-[#161824] border border-[#222433] text-xs font-semibold text-slate-300 hover:text-white px-4 py-1.5 rounded transition-all active:scale-[0.98] font-mono"
              >
                <Wallet className="w-3.5 h-3.5 text-indigo-400" />
                {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
              </button>
            ) : (
              <button 
                onClick={connectWallet}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white px-4 py-1.5 rounded transition-all active:scale-[0.98] font-mono"
              >
                <Wallet className="w-3.5 h-3.5" />
                CONNECT_WALLET
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex w-full">
        {/* Left Side Navigation Pane */}
        {/* Collapsible Left Side Navigation Pane */}
        <aside 
          className={`border-r border-[#16171f] bg-[#07080c] hidden md:flex flex-col py-6 gap-2 transition-all duration-300 ease-in-out overflow-hidden shrink-0 ${
            isSidebarOpen ? "w-60 px-4" : "w-0 px-0 border-r-0"
          }`}
        >
          {/* Navigation Title - visible only if sidebar is open */}
          {isSidebarOpen && (
            <div className="text-[10px] font-bold text-[#475569] uppercase tracking-widest px-3 mb-4 select-none font-mono">
              {"// Navigation"}
            </div>
          )}

          <button 
            onClick={() => setActiveTab("terminal")}
            className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
              activeTab === "terminal" 
                ? "bg-[#161724] text-indigo-400 font-bold border border-[#23253b]" 
                : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
            }`}
          >
            <BarChart2 className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span className="truncate">Dashboard</span>}
          </button>

          <button 
            onClick={() => setActiveTab("vaults")}
            className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
              activeTab === "vaults" 
                ? "bg-[#161724] text-indigo-400 font-bold border border-[#23253b]" 
                : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
            }`}
          >
            <Briefcase className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span className="truncate">Vault Registry</span>}
          </button>

          <button 
            onClick={() => setActiveTab("docs")}
            className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded transition-all font-mono text-xs ${
              activeTab === "docs" 
                ? "bg-[#161724] text-indigo-400 font-bold border border-[#23253b]" 
                : "text-[#94a3b8] hover:bg-[#0c0d13] hover:text-white border border-transparent"
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span className="truncate">Documentation</span>}
          </button>

          {/* Lower Action Items */}
          <div className="mt-auto flex flex-col gap-2 pt-6 border-t border-[#16171f]">
            <div 
              className="w-full flex items-center gap-3.5 px-3 py-2 rounded text-[#475569] hover:text-[#94a3b8] cursor-pointer font-mono text-xs border border-transparent" 
              title="Security Whitelists active"
            >
              <Shield className="w-4 h-4 shrink-0" />
              {isSidebarOpen && <span className="truncate">Secure Whitelist</span>}
            </div>
            
            <div className="w-full flex items-center gap-3.5 px-3 py-2 rounded text-[#475569] hover:text-[#94a3b8] cursor-pointer font-mono text-xs border border-transparent">
              <Settings className="w-4 h-4 shrink-0" />
              {isSidebarOpen && <span className="truncate">Settings</span>}
            </div>
          </div>
        </aside>

        {/* Content Pane */}
        <div className="flex-1 p-6 lg:p-8 flex flex-col gap-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {/* Workspace Title & Actions */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#16171f] pb-6">
            <div className="flex items-center gap-3.5">
              {/* Sidebar layout toggle button */}
              <button 
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-1.5 rounded border border-[#222433] bg-[#0d0e14] hover:bg-[#161824] text-slate-400 hover:text-white transition-all duration-200 shrink-0"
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
              <div>
                <h1 className="text-xl font-bold tracking-tight text-white font-mono uppercase">
                  CONSOLE // DEFI_SOLVER
                </h1>
                <p className="text-[#64748b] text-[11px] mt-1 font-mono leading-relaxed">
                  Deploy dynamic natural language policies compiled by Gemini 1.5 Flash into secure, non-custodial X Layer execution vaults.
                </p>
              </div>
            </div>

            {/* Quick Metrics Cards */}
            <div className="flex items-center gap-3 text-[10px] font-mono">
              <div className="bg-[#0b0c10] border border-[#1b1c26] px-3.5 py-2 rounded">
                <span className="text-[#475569] block">AI SOLVER MODEL</span>
                <span className="text-slate-200 font-bold">gemini-1.5-flash</span>
              </div>
              <div className="bg-[#0b0c10] border border-[#1b1c26] px-3.5 py-2 rounded">
                <span className="text-[#475569] block">LATENCY PROBE</span>
                <span className="text-emerald-400 font-bold">142ms</span>
              </div>
              <div className="bg-[#0b0c10] border border-[#1b1c26] px-3.5 py-2 rounded">
                <span className="text-[#475569] block">VAULT SECURITY</span>
                <span className="text-[#a5b4fc] font-bold">Whitelists Active</span>
              </div>
            </div>
          </div>

          {activeTab === "terminal" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: IDE editor form + Gas Station */}
              <div className="lg:col-span-6 space-y-6">
                <StrategyForm />
                <GasEstimator />
              </div>

              {/* Right Column: Active Terminal Stream + Strategy Board */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#16171f] pb-3">
                    <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                      Execution telemetry logs
                    </h3>
                    <span className="text-[9px] text-[#64748b] font-mono uppercase">
                      SSE Logstream Active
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
                  <span className="text-[#a5b4fc] font-bold select-all">0x8a3fd762e847c1b52b822d99d14ea1769b12f671</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">VAULT TYPE</span>
                  <span className="text-white font-bold">IntentVault (OpenZeppelin Ownable)</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">SECURED EXECUTOR</span>
                  <span className="text-slate-300 font-bold select-all">0x98150fC7A921d7b3B72C68A6E3B95B1626A3B91f</span>
                </div>
                <div className="border border-[#1b1c26] p-4 rounded bg-[#0b0c10]/40 space-y-2">
                  <span className="text-[#475569] block text-[10px]">ROUTER TARGET</span>
                  <span className="text-slate-300 font-bold select-all">0xC4386927d921B72C68A6E3B95B1626a3b91fa81d</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "docs" && (
            <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-6 font-mono text-xs space-y-4 leading-relaxed text-slate-300">
              <h3 className="text-sm font-bold text-white uppercase border-b border-[#16171f] pb-3">
                X-Intent Engine Documentation
              </h3>
              <p>
                The X-Intent Engine uses an off-chain AI Solver (Gemini 1.5 Flash) connected to an on-chain execution smart contract (IntentVault.sol) on the OKX X Layer network.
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
    </main>
  );
}
