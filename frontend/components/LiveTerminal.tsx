"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal, RefreshCw } from "lucide-react";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warn" | "system";
}

export default function LiveTerminal() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    // Connect to Server-Sent Events endpoint on the backend
    const eventSource = new EventSource("http://localhost:5000/api/stream-logs");

    eventSource.onmessage = (event) => {
      try {
        const logEntry: LogEntry = JSON.parse(event.data);
        setLogs((prev) => [...prev.slice(-49), logEntry]);
      } catch (error) {
        console.error("Failed to parse log event:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.warn("SSE connection error, closing EventSource:", error);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="bg-slate-950/80 backdrop-blur-xl border border-slate-900 rounded-3xl flex flex-col h-[530px] overflow-hidden shadow-2xl relative group">
      {/* Glow border effect */}
      <div className="absolute inset-0 border border-indigo-500/10 rounded-3xl pointer-events-none group-hover:border-indigo-500/20 transition-all duration-300" />
      
      {/* Terminal Header */}
      <div className="bg-slate-950/90 border-b border-slate-900 px-5 py-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-5 h-5 text-emerald-400 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-200 font-mono tracking-wider">AI-INTENT-MONITOR-V1</span>
            <span className="text-[9px] text-slate-500 font-mono">NODE: xlayer-testnet-executor-1</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-mono border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
            LISTENING
          </div>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 overflow-y-auto p-6 font-mono text-xs space-y-3 z-10 scrollbar-thin scrollbar-thumb-slate-800">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-600 gap-2">
            <RefreshCw className="w-6 h-6 animate-spin text-slate-700" />
            <div className="italic text-center text-xs">
              Awaiting SSE connection to API stream...<br/>
              <span className="text-[9px] not-italic text-slate-700">Make sure backend server is running on port 5000</span>
            </div>
          </div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-3.5 leading-relaxed">
              <span className="text-slate-600 select-none font-bold">[{log.timestamp}]</span>
              <span
                className={
                  log.type === "success"
                    ? "text-emerald-400"
                    : log.type === "warn"
                    ? "text-amber-400"
                    : log.type === "system"
                    ? "text-purple-400"
                    : "text-slate-300"
                }
              >
                <span className="text-slate-500 mr-1.5">&gt;</span>
                {log.message}
              </span>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
