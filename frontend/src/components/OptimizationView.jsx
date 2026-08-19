import React, { useState } from 'react';
import { Cpu, CheckCircle, XCircle, Zap, TrendingUp, DollarSign, Leaf, RefreshCw, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function OptimizationView({ optimizationData, dispatchStatus, onScheduleUpdate }) {
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState(null);

  const summary = optimizationData?.summary || {
    estimatedCostSavingsUSD: 1404.00,
    estimatedCO2eAvoidedTonnes: 6.3,
    storageEfficiencyGainPercent: 24.5,
    avoidedBackupEnergyMWh: 31.2,
    aiTotalCleanHeatDeliveredMWh: 110.5,
    aiTotalBackupEnergyMWh: 8.5
  };

  const schedule = optimizationData?.schedule || [];

  const handleRunOptimizer = async () => {
    setLoading(true);
    setActionMessage(null);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/dispatch/optimize');
      if (onScheduleUpdate) onScheduleUpdate(res.data.optimization, res.data.dispatchStatus);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/dispatch/sched-2026/approve');
      setActionMessage({ type: 'success', text: res.data.message });
      if (onScheduleUpdate) onScheduleUpdate(optimizationData, 'APPROVED');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://127.0.0.1:8000/api/dispatch/sched-2026/cancel');
      setActionMessage({ type: 'warning', text: res.data.message });
      if (onScheduleUpdate) onScheduleUpdate(optimizationData, 'CANCELLED');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner & Mode Indicator */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <div className="p-2 rounded-xl bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/30">
              <Cpu className="h-6 w-6" />
            </div>
            <h2 className="font-heading font-extrabold text-xl text-white">PuLP Linear Programming Dispatch Optimizer</h2>
          </div>
          <p className="text-xs text-slate-400">
            Computes mathematically optimal 24-hour heat storage charging, discharging, and backup fuel avoidance schedule.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunOptimizer}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-brand-cyan to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-dark-900 font-bold text-xs shadow-lg glow-cyan flex items-center gap-2 transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Re-Run LP Optimization
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 ${
          actionMessage.type === 'success' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
        }`}>
          <AlertCircle className="h-4 w-4" />
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* KPI Comparison Cards (AI LP vs No-Storage Baseline) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Estimated Cost Savings</span>
            <DollarSign className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="font-heading font-extrabold text-2xl text-emerald-400">${summary.estimatedCostSavingsUSD}</div>
          <div className="text-[10px] text-slate-500 mt-1">vs. No-Storage Baseline</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Estimated CO₂e Avoided</span>
            <Leaf className="h-4 w-4 text-brand-cyan" />
          </div>
          <div className="font-heading font-extrabold text-2xl text-brand-cyan">{summary.estimatedCO2eAvoidedTonnes} <span className="text-xs text-slate-400 font-normal">Tonnes</span></div>
          <div className="text-[10px] text-slate-500 mt-1">Displaced fossil gas boiler fuel</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Avoided Backup Energy</span>
            <Zap className="h-4 w-4 text-brand-orange" />
          </div>
          <div className="font-heading font-extrabold text-2xl text-brand-orange">{summary.avoidedBackupEnergyMWh} <span className="text-xs text-slate-400 font-normal">MWh</span></div>
          <div className="text-[10px] text-slate-500 mt-1">Peak demand covered by storage</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Storage Efficiency Gain</span>
            <TrendingUp className="h-4 w-4 text-purple-400" />
          </div>
          <div className="font-heading font-extrabold text-2xl text-purple-400">+{summary.storageEfficiencyGainPercent}%</div>
          <div className="text-[10px] text-slate-500 mt-1">Thermal battery utilization</div>
        </div>

      </div>

      {/* Operator Approval Workflow (Recommendation Mode) */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-800 gap-4 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-heading font-bold text-base text-white">Recommended 24-Hour Dispatch Schedule</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                dispatchStatus === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                dispatchStatus === 'CANCELLED' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              }`}>
                STATUS: {dispatchStatus}
              </span>
            </div>
            <p className="text-xs text-slate-400">Recommendation Mode: Review AI optimization rationale before operator dispatch approval.</p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleCancel}
              disabled={loading || dispatchStatus === 'CANCELLED'}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <XCircle className="h-4 w-4 text-rose-400" />
              Cancel / Override
            </button>

            <button
              onClick={handleApprove}
              disabled={loading || dispatchStatus === 'APPROVED'}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-dark-900 font-extrabold text-xs shadow-lg glow-green flex items-center gap-1.5 transition-all"
            >
              <CheckCircle className="h-4 w-4" />
              Approve Dispatch Schedule
            </button>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800 font-mono uppercase tracking-wider">
                <th className="pb-3">Hour Slot</th>
                <th className="pb-3">Target Asset</th>
                <th className="pb-3">Command Action</th>
                <th className="pb-3">Power (MW)</th>
                <th className="pb-3">AI Optimization Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-slate-200">
              {schedule.slice(0, 8).flatMap((slot, idx) => 
                (slot.actions || []).map((act, aIdx) => (
                  <tr key={`${idx}-${aIdx}`} className="hover:bg-slate-800/40">
                    <td className="py-2.5 text-slate-400">Hour t+{slot.hourIndex || idx}</td>
                    <td className="py-2.5 font-bold text-white">{act.batteryId || act.consumerId}</td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        act.action === 'CHARGE' ? 'bg-emerald-500/20 text-emerald-400' :
                        act.action === 'DISCHARGE' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-brand-cyan/20 text-brand-cyan'
                      }`}>
                        {act.action}
                      </span>
                    </td>
                    <td className="py-2.5 font-bold text-slate-100">{act.powerMW} MW</td>
                    <td className="py-2.5 text-slate-300 font-sans">{act.rationale || 'Optimal thermal balance matching customer required temperature.'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
