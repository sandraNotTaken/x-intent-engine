"use client";

import React, { useState } from "react";
import { Cpu, DollarSign, Loader2, Sparkles } from "lucide-react";

const STRATEGY_PRESETS = [
  "Swap USDT to OKB when gas is under 5 gwei and RSI < 40",
  "Buy OKB with USDT if RSI drops below 30 (oversold)",
  "Reallocate vault capital to USDT if gas spikes above 10 gwei",
];

export default function StrategyForm() {
  const [strategy, setStrategy] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strategy || !depositAmount) return;
    
    setStatus("loading");
    try {
      const response = await fetch("http://localhost:5000/api/intents", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userPolicy: strategy,
          vaultAddress: "0x8a3fd762e847c1b52b822d99d14ea1769b12f671", // Simulated Vault Address
          tokenIn: "0x1111111111111111111111111111111111111111",      // Simulated USDT
          tokenOut: "0x2222222222222222222222222222222222222222",     // Simulated OKB
          amountIn: depositAmount
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to deploy strategy");
      }

      setStatus("success");
      setStrategy("");
      setDepositAmount("");
      setTimeout(() => setStatus("idle"), 3000);
    } catch (error) {
      console.error("Error submitting strategy:", error);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
      {/* Top decorative gradient line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80" />
      
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 text-indigo-400 rounded-2xl border border-indigo-500/20 shadow-inner">
          <Cpu className="w-6 h-6 animate-pulse text-indigo-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Deploy AI Strategy
            <Sparkles className="w-4 h-4 text-purple-400 animate-bounce" />
          </h2>
          <p className="text-sm text-slate-400">Describe your custom intent or choose a preset</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Preset Strategies */}
        <div>
          <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2.5">
            Quick Preset Prompts
          </label>
          <div className="space-y-2">
            {STRATEGY_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStrategy(preset)}
                className="w-full text-left text-xs bg-slate-950/40 hover:bg-indigo-500/10 border border-slate-800/60 hover:border-indigo-500/30 text-slate-300 hover:text-indigo-200 p-3 rounded-xl transition-all duration-200 active:scale-[0.99] font-mono leading-relaxed"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            Intent Strategy Instruction
          </label>
          <textarea
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            placeholder="Describe your execution strategy in plain english..."
            className="w-full h-28 bg-slate-950/80 border border-slate-800/60 focus:border-indigo-500/80 rounded-2xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 resize-none text-sm leading-relaxed font-mono"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
            Initial Vault Deposit (OKB)
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-slate-950/80 border border-slate-800/60 focus:border-indigo-500/80 rounded-2xl py-4 pl-12 pr-16 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all duration-300 font-mono text-lg font-bold"
              required
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-800/80 text-xs font-black text-indigo-300 rounded-lg border border-slate-700 font-mono">
              OKB
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full relative overflow-hidden bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 hover:opacity-95 text-white font-bold py-4 rounded-2xl transition-all duration-300 shadow-xl shadow-indigo-500/10 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none hover:shadow-indigo-500/20 hover:scale-[1.01]"
        >
          {status === "loading" ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Deploying Strategy & Depositing Capital...
            </span>
          ) : status === "success" ? (
            <span className="text-emerald-300 font-bold flex items-center justify-center gap-1.5 animate-pulse">
              ✓ Protocol Strategy Deployed Successfully
            </span>
          ) : status === "error" ? (
            <span className="text-red-400 font-bold">✗ Node Connection Error</span>
          ) : (
            <span className="tracking-wide">Deploy Strategy & Deposit</span>
          )}
        </button>
      </form>
    </div>
  );
}
