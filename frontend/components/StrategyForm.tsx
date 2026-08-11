"use client";

import React, { useState } from "react";
import { Cpu, DollarSign, Loader2, Play } from "lucide-react";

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
    <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-6 shadow-2xl relative overflow-hidden font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[#16171f] pb-4 mb-5">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center">
            <Cpu className="w-3 h-3 text-indigo-400" />
          </div>
          <span className="font-bold text-white uppercase tracking-wider text-[10px]">
            DEPLOY_STRATEGY_COMPILER.json
          </span>
        </div>
        <span className="text-[9px] text-[#475569] uppercase font-bold">
          Ready for deployment
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Preset Strategies */}
        <div>
          <label className="block text-[9px] font-bold text-[#64748b] uppercase tracking-widest mb-2">
            {"// Preset instructions"}
          </label>
          <div className="space-y-1.5">
            {STRATEGY_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStrategy(preset)}
                className="w-full text-left text-[10px] bg-[#0a0b10] hover:bg-[#11131c] border border-[#1b1c26] text-slate-400 hover:text-white p-2.5 rounded transition-all duration-200"
              >
                &gt; {preset}
              </button>
            ))}
          </div>
        </div>

        {/* IDE Textarea */}
        <div>
          <label className="block text-[9px] font-bold text-[#64748b] uppercase tracking-widest mb-2">
            {"// Natural language input console"}
          </label>
          
          <div className="relative flex border border-[#1b1c26] bg-[#030304] rounded overflow-hidden focus-within:border-indigo-500/80 transition-colors">
            {/* Line Numbers Column */}
            <div className="bg-[#090a0f] border-r border-[#1b1c26] select-none text-[#334155] text-right py-3 px-2 flex flex-col gap-1 w-9 font-bold">
              <span>01</span>
              <span>02</span>
              <span>03</span>
              <span>04</span>
              <span>05</span>
            </div>
            
            <textarea
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              placeholder="Describe your execution strategy in plain English...
e.g. Swap USDT to OKB when gas is under 5 gwei"
              className="flex-1 min-h-[90px] bg-transparent p-3 text-[#e2e8f0] placeholder-[#475569] focus:outline-none resize-none leading-relaxed"
              required
            />
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-[9px] font-bold text-[#64748b] uppercase tracking-widest mb-2">
            {"// Initial deposit value"}
          </label>
          <div className="relative">
            <input
              type="number"
              step="any"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-[#030304] border border-[#1b1c26] focus:border-indigo-500/80 rounded py-3 pl-10 pr-16 text-white placeholder-[#475569] focus:outline-none font-bold"
              required
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]">
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-[#0f1118] text-[9px] font-black text-indigo-300 rounded border border-[#222433]">
              OKB
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>COMPILING_AND_DEPOSITING...</span>
            </>
          ) : status === "success" ? (
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              ✓ STRATEGY_DEPLOYED_SUCCESSFULLY
            </span>
          ) : status === "error" ? (
            <span className="text-red-400 font-bold">✗ CORE_NODE_CONNECTION_ERROR</span>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span className="tracking-wide">COMPILE & RUN INTENT</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
