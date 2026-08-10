"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, ShieldAlert, ExternalLink, Cpu, Check, Activity, AlertCircle } from "lucide-react";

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
    <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-indigo-500/10 to-purple-500/10" />
      
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 font-mono">
          <Cpu className="w-4 h-4 text-slate-400 animate-spin" style={{ animationDuration: "12s" }} />
          Active Strategies Board
        </h3>
        <span className="text-[10px] bg-slate-800/60 text-slate-300 px-3 py-1 rounded-full border border-slate-700/50 font-mono font-bold">
          {intents.length} Deployed
        </span>
      </div>

      <div className="space-y-6 max-h-[350px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-800">
        {intents.length === 0 ? (
          <div className="text-center py-10 text-slate-500 font-mono text-xs border border-dashed border-slate-800/80 rounded-2xl flex flex-col items-center justify-center gap-3">
            <ShieldAlert className="w-6 h-6 text-slate-700 animate-pulse" />
            <span>No strategies registered. Deploy one above to start monitoring!</span>
          </div>
        ) : (
          intents.map((intent) => {
            const isExecuted = intent.status === "executed";
            
            return (
              <div
                key={intent.id}
                className={`bg-slate-950/40 border p-6 rounded-2xl transition-all duration-300 relative overflow-hidden ${
                  isExecuted
                    ? "border-emerald-500/20 hover:border-emerald-500/30"
                    : "border-slate-800/60 hover:border-slate-700/60"
                }`}
              >
                {/* Intent Details Header */}
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="space-y-1">
                    <div className="text-sm font-mono text-slate-200 leading-relaxed font-medium">
                      &ldquo;{intent.userPolicy}&rdquo;
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono flex items-center gap-4 mt-2">
                      <span>Deposit: <strong className="text-slate-300 font-bold">{intent.amountIn} OKB</strong></span>
                      <span>Created: {intent.timestamp}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    {isExecuted ? (
                      <span className="flex items-center gap-1.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        Executed
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                        Monitoring
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress Stepper Visualizer - Hackathon Win Element */}
                <div className="mt-4 mb-4 pt-4 border-t border-slate-900/60">
                  <div className="relative flex justify-between max-w-md mx-auto">
                    {/* Background line */}
                    <div className="absolute top-[9px] left-[5%] right-[5%] h-0.5 bg-slate-900 z-0" />
                    
                    {/* Active Line Progress */}
                    <div 
                      className={`absolute top-[9px] left-[5%] h-0.5 bg-indigo-500 transition-all duration-700 z-0 ${
                        isExecuted ? "w-[90%]" : "w-[45%]"
                      }`}
                    />

                    {/* Step 1: Signed */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[9px] font-bold">
                        <Check className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-[9px] font-bold text-indigo-400 font-mono mt-1.5 uppercase">Signed</span>
                    </div>

                    {/* Step 2: Monitoring */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div className="w-5 h-5 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[9px] font-bold">
                        <Activity className="w-3 h-3 text-white animate-pulse" />
                      </div>
                      <span className="text-[9px] font-bold text-indigo-400 font-mono mt-1.5 uppercase">Polling</span>
                    </div>

                    {/* Step 3: Triggered */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div 
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all duration-300 ${
                          isExecuted 
                            ? "bg-indigo-500 text-white" 
                            : "bg-slate-900 border border-slate-800 text-slate-500"
                        }`}
                      >
                        {isExecuted ? <Check className="w-3 h-3 text-white" /> : <AlertCircle className="w-3 h-3 text-slate-500" />}
                      </div>
                      <span className={`text-[9px] font-bold font-mono mt-1.5 uppercase ${
                        isExecuted ? "text-indigo-400" : "text-slate-600"
                      }`}>
                        Triggered
                      </span>
                    </div>

                    {/* Step 4: Success */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div 
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all duration-300 ${
                          isExecuted 
                            ? "bg-emerald-500 text-white" 
                            : "bg-slate-900 border border-slate-800 text-slate-500"
                        }`}
                      >
                        {isExecuted ? <Check className="w-3 h-3 text-white" /> : "4"}
                      </div>
                      <span className={`text-[9px] font-bold font-mono mt-1.5 uppercase ${
                        isExecuted ? "text-emerald-400" : "text-slate-600"
                      }`}>
                        Success
                      </span>
                    </div>

                  </div>
                </div>

                {/* Explorer Links */}
                {intent.txHash && (
                  <div className="mt-5 pt-4 border-t border-slate-900/60 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Receipt Hash:</span>
                    <a
                      href={`https://www.okx.com/explorer/xlayer-test/tx/${intent.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1.5 transition-colors"
                    >
                      {intent.txHash.substring(0, 14)}...{intent.txHash.substring(intent.txHash.length - 10)}
                      <ExternalLink className="w-3 h-3 text-emerald-400" />
                    </a>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
