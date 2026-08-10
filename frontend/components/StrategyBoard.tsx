"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, ShieldAlert, ExternalLink, Cpu } from "lucide-react";

interface Intent {
  id: string;
  userPolicy: string;
  vaultAddress: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  status: "monitoring" | "executed";
  txHash: string | null;
  timestamp: string;
}

export default function StrategyBoard() {
  const [intents, setIntents] = useState<Intent[]>([]);

  useEffect(() => {
    const fetchIntents = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/intents");
        if (res.ok) {
          const data = await res.json();
          setIntents(data);
        }
      } catch (err) {
        console.error("Failed to fetch intents:", err);
      }
    };

    fetchIntents();
    const interval = setInterval(fetchIntents, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-indigo-500/20 to-purple-500/20" />
      
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 font-mono">
          <Cpu className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: "8s" }} />
          Active Strategies Board
        </h3>
        <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full border border-indigo-500/20 font-mono font-bold">
          {intents.length} Deployed
        </span>
      </div>

      <div className="space-y-4 max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-850">
        {intents.length === 0 ? (
          <div className="text-center py-8 text-slate-500 font-mono text-xs border border-dashed border-slate-800/80 rounded-2xl flex flex-col items-center justify-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-slate-600 animate-pulse" />
            <span>No strategies registered. Deploy one above to start monitoring!</span>
          </div>
        ) : (
          intents.map((intent) => (
            <div
              key={intent.id}
              className={`bg-slate-950/60 border p-4.5 rounded-2xl transition-all duration-300 relative overflow-hidden ${
                intent.status === "executed"
                  ? "border-emerald-500/20 hover:border-emerald-500/30"
                  : "border-slate-800/80 hover:border-slate-700/80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-mono text-slate-300 italic leading-relaxed">
                    &ldquo;{intent.userPolicy}&rdquo;
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono flex items-center gap-4 mt-2">
                    <span>Deposit: <strong className="text-indigo-400">{intent.amountIn} OKB</strong></span>
                    <span>Created: {intent.timestamp}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  {intent.status === "executed" ? (
                    <span className="flex items-center gap-1 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      Executed
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                      Monitoring
                    </span>
                  )}
                </div>
              </div>

              {intent.txHash && (
                <div className="mt-3.5 pt-3.5 border-t border-slate-900 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-500">Tx Hash:</span>
                  <a
                    href={`https://www.okx.com/explorer/xlayer-test/tx/${intent.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 hover:text-emerald-300 font-black flex items-center gap-1"
                  >
                    {intent.txHash.substring(0, 12)}...{intent.txHash.substring(intent.txHash.length - 8)}
                    <ExternalLink className="w-3 h-3 text-emerald-400" />
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
