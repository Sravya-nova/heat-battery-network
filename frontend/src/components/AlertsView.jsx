import React from 'react';
import { AlertTriangle, ShieldAlert, History, UserCheck } from 'lucide-react';

export default function AlertsView({ alerts, auditLogs }) {
  const alertList = alerts || [];
  const logs = auditLogs || [];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h2 className="font-heading font-extrabold text-xl text-white flex items-center gap-2 mb-1">
          <ShieldAlert className="h-5 w-5 text-amber-400" />
          Sensor Telemetry Validation & System Audit Logs
        </h2>
        <p className="text-xs text-slate-400">Automated sensor validation range checks, temperature jump anomaly detection, and security audit trail.</p>
      </div>

      {/* Active Sensor Alerts */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-rose-400" />
          Active Validation Alerts ({alertList.length})
        </h3>

        {alertList.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-800 rounded-xl">
            No active validation alerts. All sensor streams operating within normal parameters.
          </div>
        ) : (
          <div className="space-y-3">
            {alertList.map(a => (
              <div key={a.id} className="p-3.5 bg-dark-800/90 rounded-xl border border-rose-500/30 flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 font-mono mt-0.5">{a.type}</span>
                  <div>
                    <div className="text-xs font-bold text-white">Asset: {a.assetId}</div>
                    <div className="text-xs text-slate-300">{a.message}</div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">{new Date(a.timestamp).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Security & System Audit Trail */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
          <History className="h-4 w-4 text-brand-cyan" />
          Role-Based Audit Trail Logs
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">User</th>
                <th className="pb-3">Role</th>
                <th className="pb-3">Action Type</th>
                <th className="pb-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {logs.map(l => (
                <tr key={l.id} className="hover:bg-slate-800/40">
                  <td className="py-3 text-slate-400">{new Date(l.timestamp).toLocaleString()}</td>
                  <td className="py-3 font-bold text-white">{l.userName}</td>
                  <td className="py-3 text-brand-cyan">{l.role}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-purple-300 font-bold border border-slate-700">
                      {l.action}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300 font-sans">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
