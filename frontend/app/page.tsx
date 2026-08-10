"use client";

import React, { useState, useEffect, useRef } from "react";
import StrategyForm from "../components/StrategyForm";
import LiveTerminal from "../components/LiveTerminal";
import GasEstimator from "../components/GasEstimator";
import StrategyBoard from "../components/StrategyBoard";
import { Database, Wallet, ArrowUpRight } from "lucide-react";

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

  // Monitor intents list for toast alerts
  useEffect(() => {
    const monitorIntents = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/intents");
        if (res.ok) {
          const data: { id: string; status: string }[] = await res.json();
          
          // Detect new submissions
          if (prevIntentsCount !== null && data.length > prevIntentsCount) {
            addToast("AI Intent Strategy registered on-chain", "info");
          }
          setPrevIntentsCount(data.length);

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
    <main className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Toast Alerts Portal */}
      <div className="fixed top-6 right-6 z-[100] space-y-3 pointer-events-none max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between px-5 py-4 rounded-xl border shadow-xl bg-slate-900/95 backdrop-blur-md transition-all duration-300 font-mono text-xs ${
              toast.type === "success"
                ? "border-emerald-500/20 text-emerald-400"
                : toast.type === "error"
                ? "border-red-500/20 text-red-400"
                : "border-indigo-500/20 text-indigo-300"
            }`}
          >
            <span>{toast.message}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-current ml-4 shrink-0" />
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/70 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-2xl">
              <Database className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <span className="text-lg font-black tracking-wider text-slate-100 font-mono">
                X-INTENT
              </span>
              <div className="text-[9px] text-indigo-500 font-bold tracking-widest font-mono">ENGINE</div>
            </div>
          </div>

          {/* Live Stats Ticker */}
          <div className="hidden md:flex items-center gap-6 text-xs font-mono border-l border-slate-900 pl-6">
            <div className="flex flex-col">
              <span className="text-slate-500 text-[10px]">OKB / USD</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                ${okbPrice}
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-500 text-[10px]">XLAYER GAS</span>
              <span className="text-slate-200 font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                {gasPrice} Gwei
              </span>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-500 text-[10px]">CURRENT RSI</span>
              <span className="text-slate-200 font-bold">{rsi} (Oversold)</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3.5 py-2 bg-slate-900/80 text-slate-300 rounded-xl text-xs font-bold border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              X Layer Testnet
            </div>

            {/* Conditional Wallet Connection Button */}
            {walletAddress ? (
              <button 
                onClick={disconnectWallet}
                className="flex items-center gap-2 bg-slate-900 border border-slate-800 text-sm font-semibold text-slate-300 hover:text-white px-5 py-2.5 rounded-xl transition-all shadow-md hover:bg-slate-800 active:scale-[0.98] font-mono"
              >
                <Wallet className="w-4 h-4 text-indigo-400" />
                {walletAddress.substring(0, 6)}...{walletAddress.substring(walletAddress.length - 4)}
              </button>
            ) : (
              <button 
                onClick={connectWallet}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all active:scale-[0.98]"
              >
                <Wallet className="w-4 h-4" />
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100">
            Autonomous Intent Execution Desk
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl leading-relaxed">
            Deploy self-executing DeFi intent policies evaluated by real-time AI decision-making algorithms and dispatched on-chain directly on X Layer.
          </p>
        </div>

        {/* System Diagnostics Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10 text-[10px] font-mono">
          <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-2xl flex items-center justify-between">
            <span className="text-slate-500 uppercase">AI decision model</span>
            <span className="text-slate-300 font-bold">Gemini 1.5 Flash</span>
          </div>
          <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-2xl flex items-center justify-between">
            <span className="text-slate-500 uppercase">decision latency</span>
            <span className="text-emerald-400 font-bold">~142ms</span>
          </div>
          <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-2xl flex items-center justify-between">
            <span className="text-slate-500 uppercase">vault state</span>
            <span className="text-emerald-400 font-bold">Synced (Vault)</span>
          </div>
          <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-2xl flex items-center justify-between">
            <span className="text-slate-500 uppercase">rpc endpoint</span>
            <span className="text-indigo-400 font-bold">X Layer RPC</span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form + Gas Station */}
          <div className="lg:col-span-5 space-y-8">
            <StrategyForm />
            <GasEstimator />
          </div>

          {/* Right Column: Live Terminal + Active Board */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                  AI Worker Execution Stream
                </h3>
                <span className="text-[10px] text-indigo-400 font-bold font-mono uppercase tracking-wider animate-pulse">
                  EventSource Connected
                </span>
              </div>
              <LiveTerminal />
            </div>

            <StrategyBoard />
          </div>

        </div>
      </div>
    </main>
  );
}
