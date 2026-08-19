import React from 'react';
import { Factory, Sun, Flame, Database, Home, Building, Cpu, Layers, Activity } from 'lucide-react';

export default function NetworkMap({ assets, liveTelemetry, energyBalance }) {
  const producers = assets?.producers || [];
  const batteries = assets?.batteries || [];
  const consumers = assets?.consumers || [];

  return (
    <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
      {/* Canvas Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-heading font-bold text-lg text-white flex items-center gap-2">
            <Activity className="h-5 w-5 text-brand-cyan" />
            Digital Twin Industrial Heat Network Topology
          </h2>
          <p className="text-xs text-slate-400">Live SVG schematic representing thermal energy flows, storage batteries, and heat consumers.</p>
        </div>
        
        {/* Color Legend */}
        <div className="flex items-center space-x-4 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
            <span className="text-slate-300">Producer (Normal)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-purple-500 shadow-sm shadow-purple-500/50"></span>
            <span className="text-slate-300">Thermal Battery</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-brand-cyan shadow-sm shadow-cyan-500/50"></span>
            <span className="text-slate-300">Heat Consumer</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-brand-orange animate-ping"></span>
            <span className="text-brand-orange">Heat Flow Pulse</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas Container */}
      <div className="w-full h-[420px] bg-dark-900/90 rounded-xl border border-slate-800 relative p-4 flex items-center justify-between">
        
        {/* SVG Pipeline Paths Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10" viewBox="0 0 1000 400">
          <defs>
            <linearGradient id="heatFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ff6b35" />
              <stop offset="50%" stopColor="#00f2fe" />
              <stop offset="100%" stopColor="#9d4edf" />
            </linearGradient>
          </defs>

          {/* Lines from Producers to Batteries */}
          <path d="M 220 90 L 450 140" stroke="#ff6b35" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 220 90 L 450 140" stroke="#ff6b35" strokeWidth="3" fill="none" className="animated-heat-flow" />

          <path d="M 220 200 L 450 140" stroke="#ff6b35" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 220 200 L 450 260" stroke="#ff6b35" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 220 200 L 450 140" stroke="#ff6b35" strokeWidth="3" fill="none" className="animated-heat-flow" />

          <path d="M 220 310 L 450 260" stroke="#ff6b35" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 220 310 L 450 260" stroke="#ff6b35" strokeWidth="3" fill="none" className="animated-heat-flow" />

          {/* Lines from Batteries to Consumers */}
          <path d="M 550 140 L 780 70" stroke="#00f2fe" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 550 140 L 780 150" stroke="#00f2fe" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 550 140 L 780 70" stroke="#00f2fe" strokeWidth="3" fill="none" className="animated-heat-flow" />

          <path d="M 550 260 L 780 230" stroke="#00f2fe" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 550 260 L 780 320" stroke="#00f2fe" strokeWidth="2.5" strokeOpacity="0.4" fill="none" />
          <path d="M 550 260 L 780 230" stroke="#00f2fe" strokeWidth="3" fill="none" className="animated-heat-flow" />
        </svg>

        {/* COLUMN 1: HEAT PRODUCERS */}
        <div className="w-[240px] space-y-4 z-20">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-orange px-2 flex items-center justify-between">
            <span>Heat Producers</span>
            <span className="text-[10px] text-slate-400 font-normal">Captured: {energyBalance?.totalHeatCapturedMW || 12.5} MW</span>
          </div>

          {producers.map((p, idx) => (
            <div key={p.id} className="bg-dark-800/90 border border-slate-700/80 rounded-xl p-3 shadow-lg hover:border-brand-orange transition-all">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-brand-orange/10 text-brand-orange">
                    {p.heatSourceType === "SOLAR_THERMAL" ? <Sun className="h-4 w-4" /> : <Factory className="h-4 w-4" />}
                  </div>
                  <span className="font-bold text-xs text-white truncate max-w-[130px]">{p.name}</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {p.maxHeatGenerationMW} MW
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Supply: {85 + idx * 5}°C</span>
                <span>Fluid: Water/Oil</span>
              </div>
            </div>
          ))}
        </div>

        {/* COLUMN 2: THERMAL STORAGE BATTERIES */}
        <div className="w-[220px] space-y-6 z-20">
          <div className="text-xs font-bold uppercase tracking-wider text-purple-400 px-2 text-center">
            Thermal Storage Batteries
          </div>

          {batteries.map((b) => {
            const soc = Math.round((b.currentEnergyMWh / b.capacityMWh) * 100);
            return (
              <div key={b.id} className="bg-dark-800/95 border border-purple-500/40 rounded-xl p-3.5 shadow-xl glow-purple hover:border-purple-400 transition-all">
                <div className="flex items-center space-x-2 mb-2">
                  <Database className="h-4 w-4 text-purple-400" />
                  <span className="font-bold text-xs text-white truncate">{b.name}</span>
                </div>

                {/* State of Charge Progress Bar */}
                <div className="space-y-1 mb-2">
                  <div className="flex justify-between text-[10px] text-slate-300 font-mono">
                    <span>SOC: {soc}%</span>
                    <span>{b.currentEnergyMWh} / {b.capacityMWh} MWh</span>
                  </div>
                  <div className="h-2.5 w-full bg-dark-900 rounded-full overflow-hidden p-0.5 border border-slate-700">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-brand-cyan rounded-full transition-all duration-500"
                      style={{ width: `${soc}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>Temp: {Math.round(b.minTempC + (soc/100)*(b.maxTempC - b.minTempC))}°C</span>
                  <span className="text-purple-300 font-bold">{b.status}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* COLUMN 3: HEAT CONSUMERS */}
        <div className="w-[240px] space-y-3 z-20">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-cyan px-2 flex items-center justify-between">
            <span>Heat Consumers</span>
            <span className="text-[10px] text-slate-400 font-normal">Delivered: {energyBalance?.totalHeatDeliveredMW || 9.0} MW</span>
          </div>

          {consumers.map((c) => (
            <div key={c.id} className="bg-dark-800/90 border border-slate-700/80 rounded-xl p-2.5 shadow-lg hover:border-brand-cyan transition-all">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-lg bg-brand-cyan/10 text-brand-cyan">
                    {c.id.includes('001') ? <Home className="h-3.5 w-3.5" /> : <Building className="h-3.5 w-3.5" />}
                  </div>
                  <span className="font-bold text-xs text-white truncate max-w-[130px]">{c.name}</span>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30">
                  {c.baseHourlyDemandMW} MW
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                <span>Req Temp: {c.requiredTempC}°C</span>
                <span className="text-emerald-400">Pmax: ${c.maxPurchasePriceUSDPerMWh}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
