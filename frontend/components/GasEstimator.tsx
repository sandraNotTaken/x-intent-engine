"use client";

import React, { useState, useEffect } from "react";
import { Gauge, Zap, Flame, Compass } from "lucide-react";
import { API_BASE_URL } from "../utils/config";

interface GasMetrics {
  instant: number;
  fast: number;
  standard: number;
  status: string;
}

export default function GasEstimator() {
  const [metrics, setMetrics] = useState<GasMetrics | null>(null);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/gas-metrics`);
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (err) {
        console.error("Failed to fetch gas metrics, using mock fallback:", err);
        setMetrics({
          instant: 5.2,
          fast: 4.5,
          standard: 3.8,
          status: "Optimal"
        });
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  const triggerDemoOverride = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/gas-metrics/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gas: 2.5, rsi: 28, price: 48.50 })
      });
      if (res.ok) {
        const data = await res.json();
        setMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Failed to trigger demo override:", err);
    }
  };

  if (!metrics) {
    return (
      <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-5 shadow-2xl relative overflow-hidden font-mono text-xs">
        <div className="flex items-center justify-between border-b border-[#16171f] pb-3 mb-4">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
            <Gauge className="w-3.5 h-3.5 text-[#d4ff00]" />
            Gas Fee Oracle
          </h3>
          <span className="w-32 h-4 bg-[#11131c] border border-[#222433] rounded animate-pulse"></span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#030304] border border-[#1b1c26] p-3 rounded flex items-center gap-3 animate-pulse">
              <div className="w-7 h-7 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center shrink-0">
                <div className="w-3.5 h-3.5 bg-slate-800 rounded" />
              </div>
              <div className="space-y-1.5 flex-1">
                <div className="h-2 bg-slate-800 rounded w-12" />
                <div className="h-3 bg-slate-700 rounded w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-5 shadow-2xl relative overflow-hidden font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[#16171f] pb-3 mb-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
          <Gauge className="w-3.5 h-3.5 text-[#d4ff00]" />
          Gas Fee Oracle
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={triggerDemoOverride}
            className="flex items-center gap-1.5 text-[8px] sm:text-[9px] bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 rounded px-2 py-0.5 transition-all active:scale-95 font-bold uppercase"
            title="Force target conditions (Gas = 2.5, RSI = 28) to trigger strategy execution immediately"
          >
            <Zap className="w-2.5 h-2.5" />
            Trigger Execution
          </button>
          <span
            className={`text-[9px] px-2 py-0.5 rounded font-bold uppercase border ${
              metrics.status === "Optimal"
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : metrics.status === "Normal"
                ? "bg-[#d4ff00]/10 text-[#d4ff00] border-[#d4ff00]/20"
                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
            }`}
          >
            {metrics.status} Execution Status
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-[#030304] border border-[#1b1c26] p-3 rounded flex items-center gap-3">
          <div className="w-7 h-7 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center shrink-0">
            <Compass className="w-3.5 h-3.5 text-[#d4ff00]" />
          </div>
          <div>
            <div className="text-[9px] text-[#64748b] uppercase font-bold">Standard</div>
            <div className="text-xs font-bold text-white mt-0.5">{metrics.standard} Gwei</div>
          </div>
        </div>

        <div className="bg-[#030304] border border-[#1b1c26] p-3 rounded flex items-center gap-3">
          <div className="w-7 h-7 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center shrink-0">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div>
            <div className="text-[9px] text-[#64748b] uppercase font-bold">Fast</div>
            <div className="text-xs font-bold text-white mt-0.5">{metrics.fast} Gwei</div>
          </div>
        </div>

        <div className="bg-[#030304] border border-[#1b1c26] p-3 rounded flex items-center gap-3">
          <div className="w-7 h-7 bg-[#0e1017] border border-[#222433] rounded flex items-center justify-center shrink-0">
            <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          </div>
          <div>
            <div className="text-[9px] text-[#64748b] uppercase font-bold">Instant</div>
            <div className="text-xs font-bold text-white mt-0.5">{metrics.instant} Gwei</div>
          </div>
        </div>
      </div>
    </div>
  );
}
