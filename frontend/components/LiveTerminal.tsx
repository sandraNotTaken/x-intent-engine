"use client";

import React, { useState, useEffect, useRef } from "react";
import { RefreshCw } from "lucide-react";
import { API_BASE_URL } from "../utils/config";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "success" | "warn" | "system";
}

export default function LiveTerminal() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    // Connect to Server-Sent Events endpoint on the backend
    const eventSource = new EventSource(`${API_BASE_URL}/api/stream-logs`);

    eventSource.onmessage = (event) => {
      try {
        const logEntry: LogEntry = JSON.parse(event.data);
        setLogs((prev) => [...prev.slice(-39), logEntry]);
      } catch (error) {
        console.error("Failed to parse log event:", error);
      }
    };

    eventSource.onerror = (error) => {
      console.warn("SSE connection error, closing EventSource:", error);
      eventSource.close();
      setLogs([
        { 
          timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false }), 
          message: "Engine connection offline. Initializing simulation mode...", 
          type: "warn" 
        },
        { 
          timestamp: new Date().toLocaleTimeString("en-GB", { hour12: false }), 
          message: "Awaiting strategy registration details...", 
          type: "system" 
        },
      ]);
    };

    return () => {
      eventSource.close();
    };
  }, []);

  return (
    <div className="flex flex-col h-[280px] overflow-hidden relative font-mono text-[11px] leading-relaxed">
      {/* Terminal Output */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pr-2 space-y-2.5">
        {logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[#475569] gap-2 select-none">
            <RefreshCw className="w-5 h-5 animate-spin text-slate-700" />
            <div className="text-center text-[10px]">
              {"Awaiting stream logs..."}
            </div>
          </div>
        ) : (
          logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2.5">
              <span className="text-[#334155] select-none font-bold">[{log.timestamp}]</span>
              <span
                className={
                  log.type === "success"
                    ? "text-emerald-400"
                    : log.type === "warn"
                    ? "text-amber-400"
                    : log.type === "system"
                    ? "text-[#d4ff00]"
                    : "text-slate-300"
                }
              >
                <span className="text-[#475569] mr-1.5">&gt;</span>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
