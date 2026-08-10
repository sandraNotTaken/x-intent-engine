"use client";

import React, { useState, useEffect, useRef } from "react";
import { Terminal } from "lucide-react";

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
    <div className="bg-black border border-slate-900 rounded-2xl flex flex-col h-[500px] overflow-hidden shadow-2xl">
      {/* Terminal Header */}
      <div className="bg-slate-950 border-b border-slate-900 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-slate-300 font-mono">execution-worker-node-1</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            ACTIVE
          </div>
        </div>
      </div>

      {/* Terminal Output */}
      <div className="flex-1 overflow-y-auto p-5 font-mono text-sm space-y-2.5 scrollbar-thin scrollbar-thumb-slate-800">
        {logs.length === 0 ? (
          <div className="text-slate-500 italic animate-pulse">Waiting for logs from execution worker stream...</div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-3 leading-relaxed">
              <span className="text-slate-600 select-none">[{log.timestamp}]</span>
              <span
                className={
                  log.type === "success"
                    ? "text-emerald-400 font-semibold"
                    : log.type === "warn"
                    ? "text-amber-400 font-semibold"
                    : log.type === "system"
                    ? "text-indigo-400 font-semibold"
                    : "text-slate-300"
                }
              >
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
