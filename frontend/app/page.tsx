"use client";

import React, { useState, useEffect } from "react";
import StrategyForm from "../components/StrategyForm";
import LiveTerminal from "../components/LiveTerminal";
import { Coins, Database, ExternalLink, ShieldCheck, Wallet, ArrowUpRight, TrendingUp, Cpu } from "lucide-react";

export default function Home() {
  const [gasPrice, setGasPrice] = useState("4.2");
  const [rsi, setRsi] = useState("38");
  const [okbPrice, setOkbPrice] = useState("47.20");
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  // Fluctuating metric simulator in header for hackathon presentation feel
  useEffect(() => {
    const interval = setInterval(() => {
      setGasPrice((3.8 + Math.random() * 1.2).toFixed(1));
      setRsi((34 + Math.floor(Math.random() * 8)).toString());
      setOkbPrice((47.05 + Math.random() * 0.3).toFixed(2));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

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

  // Injected Web3 connection trigger (OKX Wallet / MetaMask / Rabby / etc.)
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
      {/* Background Neon Glowing Spotlights */}
      <div className="glow-spot-1" />
      <div className="glow-spot-2" />
      <div className="glow-spot-3" />

      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/60 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 rounded-2xl shadow-lg shadow-indigo-500/20">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent font-mono">
                X-INTENT
              </span>
              <div className="text-[9px] text-indigo-400 font-bold tracking-widest font-mono mt-0.5">ENGINE</div>
            </div>
          </div>

          {/* Live Hackathon Stats Ticker */}
          <div className="hidden md:flex items-center gap-6 text-xs font-mono border-l border-slate-800 pl-6">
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
            <div className="flex items-center gap-2 px-3.5 py-2 bg-indigo-500/10 text-indigo-300 rounded-xl text-xs font-bold border border-indigo-500/20 shadow-inner">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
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
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-sm font-semibold text-white px-5 py-2.5 rounded-xl transition-all shadow-md shadow-indigo-500/10 active:scale-[0.98] hover:shadow-indigo-500/20"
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
        <div className="mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Autonomous Intent Execution Desk
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-2xl leading-relaxed">
            Deploy self-executing DeFi intent policies evaluated by real-time AI decision-making algorithms and dispatched on-chain directly on X Layer.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form + Vault Balances */}
          <div className="lg:col-span-5 space-y-8">
            <StrategyForm />

            {/* Vault Balances */}
            <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-indigo-500/20 to-purple-500/20" />
              
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 font-mono">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  Intent Vault Status
                </h3>
                <span className="text-[10px] text-indigo-400 font-mono flex items-center gap-1 hover:underline cursor-pointer">
                  0x8a3fd...9b12
                  <ExternalLink className="w-3 h-3 text-indigo-400" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950/60 border border-slate-800/60 p-4 rounded-2xl transition-all duration-300 group-hover:border-slate-800/80">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">OKB Balance</div>
                  <div className="text-2xl font-mono font-black text-white flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-500" />
                    24.50
                  </div>
                  <div className="text-[9px] text-slate-500 mt-1.5 font-bold font-mono">~ $1,157.00 USD</div>
                </div>

                <div className="bg-slate-950/60 border border-slate-800/60 p-4 rounded-2xl transition-all duration-300 group-hover:border-slate-800/80">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">USDT Balance</div>
                  <div className="text-2xl font-mono font-black text-white flex items-center gap-2">
                    <Coins className="w-5 h-5 text-emerald-500" />
                    150.00
                  </div>
                  <div className="text-[9px] text-slate-500 mt-1.5 font-bold font-mono">~ $150.00 USD</div>
                </div>
              </div>

              {/* Dynamic status indicators */}
              <div className="mt-5 pt-5 border-t border-slate-800/50 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Yield Utilization: 94.2%
                </span>
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-indigo-400 animate-spin" style={{ animationDuration: '6s' }} />
                  Node: Synced (Block 192804)
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Live Terminal */}
          <div className="lg:col-span-7">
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
          </div>

        </div>
      </div>
    </main>
  );
}
