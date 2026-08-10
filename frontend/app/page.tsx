import StrategyForm from "../components/StrategyForm";
import LiveTerminal from "../components/LiveTerminal";
import { Coins, Database, ExternalLink, ShieldCheck, Wallet } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                x-intent-engine
              </span>
              <div className="text-[10px] text-slate-500 font-mono mt-0.5">V1.0.0-BETA</div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-full text-xs font-semibold border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              X Layer Testnet
            </div>

            <button className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-sm font-semibold text-slate-200 px-4 py-2.5 rounded-xl border border-slate-800 transition-all active:scale-[0.98]">
              <Wallet className="w-4 h-4 text-indigo-400" />
              Connect Wallet
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-6 py-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form + Vault Balances */}
          <div className="lg:col-span-5 space-y-8">
            <StrategyForm />

            {/* Vault Balances */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" />
                  Intent Vault Status
                </h3>
                <span className="text-xs text-indigo-400 font-mono flex items-center gap-1 hover:underline cursor-pointer">
                  0xVault...3a2f
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800/60 p-4 rounded-xl">
                  <div className="text-xs text-slate-500 mb-1">OKB Balance</div>
                  <div className="text-xl font-mono font-bold text-white flex items-center gap-1.5">
                    <Coins className="w-5 h-5 text-amber-500" />
                    24.50
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">~ $1,152.00 USD</div>
                </div>

                <div className="bg-slate-950 border border-slate-800/60 p-4 rounded-xl">
                  <div className="text-xs text-slate-500 mb-1">USDT Balance</div>
                  <div className="text-xl font-mono font-bold text-white flex items-center gap-1.5">
                    <Coins className="w-5 h-5 text-emerald-500" />
                    150.00
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1">~ $150.00 USD</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Terminal */}
          <div className="lg:col-span-7">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">
                  AI Worker Execution Stream
                </h3>
                <span className="text-xs text-slate-500 font-mono">Metrics poll frequency: 30s</span>
              </div>
              <LiveTerminal />
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
