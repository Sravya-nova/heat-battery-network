import React from 'react';
import { Flame, ShieldCheck, Activity, User, Sliders } from 'lucide-react';

export default function Navbar({ activeRole, setActiveRole, isLive, activeTab, setActiveTab, activeAlertCount }) {
  const roles = [
    "Thermal-Battery Operator",
    "Network Administrator",
    "Heat Producer",
    "Heat Consumer",
    "Maintenance Engineer",
    "Financial & Sustainability Manager"
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-6 py-3.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand & Platform Identifier */}
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-orange via-amber-500 to-brand-cyan p-0.5 shadow-lg glow-orange flex items-center justify-center">
            <div className="h-full w-full bg-dark-900 rounded-[10px] flex items-center justify-center">
              <Flame className="h-5 w-5 text-brand-orange animate-pulse-slow" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-heading font-extrabold text-xl tracking-tight text-white">AURA</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30 font-mono font-medium">
                Recommendation Mode
              </span>
            </div>
            <p className="text-xs text-slate-400">AI Thermal Energy Storage & Dispatch Platform</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <nav className="hidden md:flex items-center space-x-1 bg-dark-800/80 p-1.5 rounded-xl border border-slate-700/50">
          {[
            { id: 'network', label: 'Network Twin' },
            { id: 'optimization', label: 'AI Optimization' },
            { id: 'forecast', label: '24h Forecast' },
            { id: 'marketplace', label: 'Marketplace' },
            { id: 'carbon', label: 'Carbon Ledger' },
            { id: 'alerts', label: 'Alerts & Audit', badge: activeAlertCount }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all relative ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-brand-orange to-amber-500 text-dark-900 shadow-md font-bold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              {tab.label}
              {tab.badge > 0 && (
                <span className="ml-1.5 px-1.5 py-0.2 text-[10px] rounded-full bg-rose-500 text-white font-mono">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Role Selector & System Telemetry Status */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-mono font-medium">Telemetry Connected</span>
          </div>

          <div className="relative group">
            <button className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-dark-800 border border-slate-700 text-xs text-slate-200 hover:border-slate-500">
              <User className="h-3.5 w-3.5 text-brand-cyan" />
              <span className="max-w-[130px] truncate">{activeRole}</span>
              <Sliders className="h-3 w-3 text-slate-400" />
            </button>
            <div className="absolute right-0 top-full mt-1 w-56 glass-panel rounded-xl shadow-2xl p-2 hidden group-hover:block z-50">
              <div className="text-[10px] font-semibold text-slate-400 px-2 py-1 uppercase tracking-wider">Select Role</div>
              {roles.map(r => (
                <button
                  key={r}
                  onClick={() => setActiveRole(r)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    activeRole === r ? 'bg-brand-cyan/20 text-brand-cyan font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}
