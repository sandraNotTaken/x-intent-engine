"use client";

import React, { useState, useEffect } from "react";
import { Gauge, Zap, Flame, Compass } from "lucide-react";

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
        const res = await fetch("http://localhost:5000/api/gas-metrics");
        if (res.ok) {
          const data = await res.json();
          setMetrics(data);
        }
      } catch (err) {
        console.error("Failed to fetch gas metrics:", err);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 3000);
    return () => clearInterval(interval);
  }, []);

  if (!metrics) {
    return (
      <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/60 rounded-3xl p-6 h-[170px] animate-pulse flex items-center justify-center text-slate-500 font-mono text-xs">
        Connecting to gas station...
      </div>
    );
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 font-mono">
          <Gauge className="w-4 h-4 text-indigo-400" />
          X Layer Gas Station
        </h3>
        <span
          className={`text-[9px] px-2.5 py-1 rounded-full font-black font-mono tracking-wider uppercase border ${
            metrics.status === "Optimal"
              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
              : metrics.status === "Normal"
              ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20"
              : "bg-amber-500/10 text-amber-400 border-amber-500/20"
          }`}
        >
          {metrics.status} Execution
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3.5">
        <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl text-center transition-all duration-300 hover:border-slate-800">
          <Zap className="w-4 h-4 text-amber-400 mx-auto mb-1 animate-pulse" />
          <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Instant</div>
          <div className="text-sm font-mono font-bold text-white mt-0.5">{metrics.instant} Gwei</div>
        </div>

        <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl text-center transition-all duration-300 hover:border-slate-800">
          <Flame className="w-4 h-4 text-orange-400 mx-auto mb-1" />
          <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Fast</div>
          <div className="text-sm font-mono font-bold text-white mt-0.5">{metrics.fast} Gwei</div>
        </div>

        <div className="bg-slate-950/40 border border-slate-800/40 p-3 rounded-xl text-center transition-all duration-300 hover:border-slate-800">
          <Compass className="w-4 h-4 text-indigo-400 mx-auto mb-1" />
          <div className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Standard</div>
          <div className="text-sm font-mono font-bold text-white mt-0.5">{metrics.standard} Gwei</div>
        </div>
      </div>
    </div>
  );
}
