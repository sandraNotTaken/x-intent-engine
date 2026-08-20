"use client";

import React, { useState, useEffect } from "react";
import { Cpu, Check, Activity, AlertCircle, CheckCircle2, ExternalLink, ShieldAlert, Trash2 } from "lucide-react";
import { API_BASE_URL } from "../utils/config";

interface IntentItem {
  id: string;
  userPolicy: string;
  vaultAddress: string;
  tokenIn: string;
  tokenOut: string;
  amountIn: string;
  status: "pending" | "executed" | "failed";
  timestamp: string;
  txHash?: string;
}

export default function StrategyBoard() {
  const [intents, setIntents] = useState<IntentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("intent_strategies");
      if (saved) {
        setIntents(JSON.parse(saved));
        setIsLoading(false);
      }
    }

    const fetchIntents = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/intents`);
        if (res.ok) {
          const data = await res.json();
          setIntents(data);
          localStorage.setItem("intent_strategies", JSON.stringify(data));
        }
      } catch (err) {
        console.error("Failed to fetch intents:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchIntents();
    const interval = setInterval(fetchIntents, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/intents/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        setIntents(prev => prev.filter(intent => intent.id !== id));
      }
    } catch (err) {
      console.error("Failed to delete intent:", err);
    }
  };

  return (
    <div className="bg-[#07080c] border border-[#16171f] rounded-lg p-5 shadow-2xl relative overflow-hidden font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[#16171f] pb-3 mb-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-mono">
          <Cpu className="w-3.5 h-3.5 text-slate-400 animate-spin" style={{ animationDuration: "12s" }} />
          Active Strategies Board
        </h3>
        <span className="text-[9px] bg-[#11131c] text-[#d4ff00] px-2 py-0.5 rounded border border-[#222433] font-mono font-bold">
          {isLoading ? "..." : intents.length} STRATEGIES
        </span>
      </div>

      <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="space-y-4 divide-y divide-[#16171f]">
            {[1, 2].map((i) => (
              <div key={i} className="p-4 space-y-4 animate-pulse">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="h-3 bg-slate-800 rounded w-3/4" />
                    <div className="flex gap-4">
                      <div className="h-2.5 bg-slate-800 rounded w-16" />
                      <div className="h-2.5 bg-slate-800 rounded w-24" />
                    </div>
                  </div>
                  <div className="w-16 h-4 bg-[#11131c] border border-[#222433] rounded shrink-0" />
                </div>
                
                <div className="relative flex justify-between max-w-sm mx-auto px-4 pt-1">
                  <div className="absolute top-[8px] left-[10%] right-[10%] h-[1px] bg-[#16171f] z-0" />
                  {[1, 2, 3, 4].map((step) => (
                    <div key={step} className="flex flex-col items-center z-10 relative">
                      <div className="w-4 h-4 rounded-full bg-slate-800" />
                      <div className="h-2 bg-slate-800 rounded w-8 mt-1.5" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : intents.length === 0 ? (
          <div className="text-center py-8 text-slate-500 font-mono text-[11px] border border-dashed border-[#1b1c26] rounded flex flex-col items-center justify-center gap-2 select-none">
            <ShieldAlert className="w-5 h-5 text-slate-700 animate-pulse" />
            <span>No strategies registered. Deploy one to begin monitoring!</span>
          </div>
        ) : (
          <div className="divide-y divide-[#16171f]">
            {intents.map((intent) => {
              const isExecuted = intent.status === "executed";
              
              return (
                <div key={intent.id} className="p-4 space-y-4 hover:bg-[#07080c]/50 transition-colors">
                  {/* Title & Info */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-bold text-slate-200 leading-normal">
                        &gt; &ldquo;{intent.userPolicy}&rdquo;
                      </div>
                      <div className="text-[10px] text-[#64748b] font-mono flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
                        <span>DEPOSIT: <strong className="text-[#d4ff00]">{intent.amountIn} OKB</strong></span>
                        <span>CREATED: {intent.timestamp}</span>
                      </div>
                    </div>

                    <div className="shrink-0 pt-0.5 flex items-center gap-2">
                      {isExecuted ? (
                        <span className="flex items-center gap-1 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          SUCCESS
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                          <span className="w-1 h-1 rounded-full bg-amber-400 animate-ping"></span>
                          POLLING
                        </span>
                      )}
                      {deleteConfirmId === intent.id ? (
                        <div className="flex items-center gap-1 shrink-0 select-none">
                          <button
                            onClick={() => {
                              handleDelete(intent.id);
                              setDeleteConfirmId(null);
                            }}
                            className="px-2 py-1 text-[8px] bg-red-950/40 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white rounded font-bold uppercase transition-all"
                            title="Confirm Delete"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="px-1.5 py-1 text-[8px] bg-[#0c0d13] text-slate-400 border border-[#1b1c26] hover:text-white rounded font-bold uppercase transition-all"
                            title="Cancel"
                          >
                            Esc
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setDeleteConfirmId(intent.id);
                            // Automatically reset confirmation state after 4 seconds
                            setTimeout(() => {
                              setDeleteConfirmId(prev => prev === intent.id ? null : prev);
                            }, 4000);
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 border border-[#1b1c26] hover:border-red-500/20 rounded transition-all shrink-0"
                          title="Delete Strategy"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Visual Stepper */}
                  <div className="relative flex justify-between max-w-sm mx-auto px-4 pt-1">
                    {/* Background line */}
                    <div className="absolute top-[8px] left-[10%] right-[10%] h-[1px] bg-[#16171f] z-0" />
                    
                    {/* Active Line Progress */}
                    <div 
                      className={`absolute top-[8px] left-[10%] h-[1px] bg-[#d4ff00] transition-all duration-700 z-0 ${
                        isExecuted ? "w-[80%]" : "w-[40%]"
                      }`}
                    />

                    {/* Step 1: Signed */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div className="w-4 h-4 rounded-full bg-[#d4ff00] text-black flex items-center justify-center text-[8px] font-bold">
                        <Check className="w-2.5 h-2.5 text-black font-black" />
                      </div>
                      <span className="text-[8px] font-bold text-[#d4ff00] mt-1 uppercase">Signed</span>
                    </div>

                    {/* Step 2: Polling */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div className="w-4 h-4 rounded-full bg-[#d4ff00] text-black flex items-center justify-center text-[8px] font-bold">
                        <Activity className="w-2.5 h-2.5 text-black animate-pulse" />
                      </div>
                      <span className="text-[8px] font-bold text-[#d4ff00] mt-1 uppercase">Polling</span>
                    </div>

                    {/* Step 3: Triggered */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div 
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold transition-all duration-300 ${
                          isExecuted 
                            ? "bg-[#d4ff00] text-black" 
                            : "bg-[#090a0f] border border-[#1b1c26] text-[#334155]"
                        }`}
                      >
                        {isExecuted ? <Check className="w-2.5 h-2.5 text-black font-black" /> : <AlertCircle className="w-2.5 h-2.5 text-[#334155]" />}
                      </div>
                      <span className={`text-[8px] font-bold mt-1 uppercase ${
                        isExecuted ? "text-[#d4ff00]" : "text-[#334155]"
                      }`}>
                        Trigger
                      </span>
                    </div>

                    {/* Step 4: Success */}
                    <div className="flex flex-col items-center z-10 relative">
                      <div 
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold transition-all duration-300 ${
                          isExecuted 
                            ? "bg-emerald-500 text-white" 
                            : "bg-[#090a0f] border border-[#1b1c26] text-[#334155]"
                        }`}
                      >
                        {isExecuted ? <Check className="w-2.5 h-2.5 text-white" /> : "4"}
                      </div>
                      <span className={`text-[8px] font-bold mt-1 uppercase ${
                        isExecuted ? "text-emerald-400" : "text-[#334155]"
                      }`}>
                        Success
                      </span>
                    </div>
                  </div>

                  {/* Tx explorer hash link */}
                  {intent.txHash && (
                    <div className="pt-2 border-t border-[#16171f] flex items-center justify-between text-[9px] font-mono">
                      <span className="text-[#475569]">ONCHAIN_TX:</span>
                      <a
                        href={`https://www.okx.com/explorer/xlayer-test/tx/${intent.txHash}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition-colors"
                      >
                        {intent.txHash.substring(0, 6)}...{intent.txHash.substring(intent.txHash.length - 4)}
                        <ExternalLink className="w-2.5 h-2.5 text-emerald-400" />
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
