import React, { useState } from 'react';
import { Database, Zap, Flame, Thermometer, Clock, ShieldAlert, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import axios from 'axios';

export default function BatteryTwinCard({ battery, onStateUpdate }) {
  const [loading, setLoading] = useState(false);
  const soc = Math.round((battery.currentEnergyMWh / battery.capacityMWh) * 100);
  const temp = Math.round(battery.minTempC + (soc / 100) * (battery.maxTempC - battery.minTempC));

  const handleManualCharge = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`http://127.0.0.1:8000/api/batteries/${battery.id}/charge`, {
        chargeMW: 1.5,
        durationHours: 1.0
      });
      if (onStateUpdate) onStateUpdate(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleManualDischarge = async () => {
    setLoading(true);
    try {
      const res = await axios.post(`http://127.0.0.1:8000/api/batteries/${battery.id}/discharge`, {
        dischargeMW: 1.2,
        durationHours: 1.0
      });
      if (onStateUpdate) onStateUpdate(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800 hover:border-purple-500/40 transition-all flex flex-col justify-between">
      <div>
        {/* Header & Status Badge */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm text-white">{battery.name}</h3>
              <p className="text-xs text-slate-400">{battery.storageTechnology}</p>
            </div>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold ${
            battery.status === 'CHARGING' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
            battery.status === 'DISCHARGING' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
            'bg-slate-700/50 text-slate-300'
          }`}>
            {battery.status}
          </span>
        </div>

        {/* Big State of Charge Display */}
        <div className="bg-dark-900/80 rounded-xl p-4 border border-slate-800 mb-4">
          <div className="flex items-baseline justify-between mb-2">
            <span className="text-xs text-slate-400">Stored Thermal Energy</span>
            <span className="font-heading font-extrabold text-2xl text-white">{battery.currentEnergyMWh} <span className="text-xs text-purple-400 font-normal">/ {battery.capacityMWh} MWh</span></span>
          </div>

          <div className="h-3 w-full bg-dark-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-brand-cyan to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${soc}%` }}
            ></div>
          </div>

          <div className="flex justify-between text-[11px] text-slate-400 font-mono mt-2">
            <span>SOC: {soc}%</span>
            <span>Efficiency: {Math.round(battery.chargeEfficiency * battery.dischargeEfficiency * 100)}%</span>
          </div>
        </div>

        {/* Twin Operational Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs mb-4">
          <div className="bg-dark-800/60 rounded-xl p-2.5 border border-slate-800/80">
            <div className="text-slate-400 flex items-center gap-1 mb-1">
              <Thermometer className="h-3.5 w-3.5 text-brand-orange" />
              <span>Internal Core Temp</span>
            </div>
            <div className="font-heading font-bold text-base text-slate-100">{temp}°C</div>
            <div className="text-[10px] text-slate-500">Min: {battery.minTempC}°C | Max: {battery.maxTempC}°C</div>
          </div>

          <div className="bg-dark-800/60 rounded-xl p-2.5 border border-slate-800/80">
            <div className="text-slate-400 flex items-center gap-1 mb-1">
              <Flame className="h-3.5 w-3.5 text-purple-400" />
              <span>Thermal Standby Loss</span>
            </div>
            <div className="font-heading font-bold text-base text-purple-300">0.02 MWh/h</div>
            <div className="text-[10px] text-slate-500">Loss Rate: {(battery.lossRatePerHour * 100).toFixed(1)}%/h</div>
          </div>
        </div>
      </div>

      {/* Manual Dispatch Interlock Controls */}
      <div className="pt-3 border-t border-slate-800 flex gap-2">
        <button
          onClick={handleManualCharge}
          disabled={loading}
          className="flex-1 py-2 px-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center justify-center gap-1"
        >
          <ArrowDownRight className="h-3.5 w-3.5" />
          Charge 1.5MW
        </button>
        <button
          onClick={handleManualDischarge}
          disabled={loading}
          className="flex-1 py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold transition-all flex items-center justify-center gap-1"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
          Discharge 1.2MW
        </button>
      </div>
    </div>
  );
}
