"use client";

import React, { useState } from "react";
import { Cpu, DollarSign, Loader2 } from "lucide-react";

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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
          <Cpu className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Deploy AI Strategy</h2>
          <p className="text-sm text-slate-400">Describe your strategy in plain language</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Intent Strategy Instruction
          </label>
          <textarea
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            placeholder="e.g. Swap USDT to OKB when gas is under 5 gwei and RSI < 40"
            className="w-full h-32 bg-slate-950 border border-slate-800 rounded-xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all resize-none text-sm leading-relaxed"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Initial Vault Deposit (OKB)
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.0"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-4 pl-12 pr-16 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all font-mono"
              required
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <DollarSign className="w-5 h-5" />
            </div>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-800 text-xs font-bold text-slate-300 rounded border border-slate-700">
              OKB
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full relative group overflow-hidden bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
        >
          {status === "loading" ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin" />
              Deploying & Depositing...
            </span>
          ) : status === "success" ? (
            <span className="text-emerald-400 font-bold">✓ Strategy Deployed Successfully</span>
          ) : status === "error" ? (
            <span className="text-red-400 font-bold">✗ Connection Error</span>
          ) : (
            <span>Deploy Strategy & Deposit</span>
          )}
        </button>
      </form>
    </div>
  );
}
