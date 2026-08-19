import React from 'react';
import { ShieldCheck, Leaf, Download, FileText, CheckCircle2, Factory } from 'lucide-react';

export default function CarbonLedger({ carbonData }) {
  const summary = carbonData?.summary || {
    totalNetEstimatedCO2eAvoidedTonnes: 44.1,
    totalCleanHeatDeliveredMWh: 218.3,
    equivalentTreesPlanted: 1980,
    equivalentCarsOffRoad: 9
  };

  const transactions = carbonData?.transactions || [];

  const handleDownloadCSV = () => {
    const headers = "ID,Timestamp,MeterSource,HeatDeliveredMWh,BaselineFuel,DisplacedFactor,NetEstimatedCO2eAvoidedTonnes,Status\n";
    const rows = transactions.map(t => 
      `${t.id},${t.timestamp},${t.meterSource},${t.heatDeliveredMWh},${t.baselineFuelType},${t.baselineEmissionFactor},${t.netEstimatedCO2eAvoidedTonnes},${t.verificationStatus}`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AURA_Carbon_Ledger_Report_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-1">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="font-heading font-extrabold text-xl text-white">Auditable Carbon-Accounting Ledger</h2>
          </div>
          <p className="text-xs text-slate-400">
            Calculates verified <strong>estimated CO₂e avoided</strong> based on baseline fossil fuel displacement and meter sources.
          </p>
        </div>

        <button
          onClick={handleDownloadCSV}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all flex items-center gap-2"
        >
          <Download className="h-4 w-4 text-emerald-400" />
          Export Audit CSV Report
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-xl p-4 border border-slate-800 glow-green">
          <div className="text-xs text-slate-400 mb-1">Net Estimated CO₂e Avoided</div>
          <div className="font-heading font-extrabold text-3xl text-emerald-400">{summary.totalNetEstimatedCO2eAvoidedTonnes} <span className="text-xs text-slate-400 font-normal">tCO₂e</span></div>
          <div className="text-[10px] text-emerald-500 mt-1">Verified self-audited ledger</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1">Total Clean Heat Delivered</div>
          <div className="font-heading font-extrabold text-3xl text-white">{summary.totalCleanHeatDeliveredMWh} <span className="text-xs text-slate-400 font-normal">MWh</span></div>
          <div className="text-[10px] text-slate-500 mt-1">Recovered thermal energy</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1">Equivalent Tree Seedlings</div>
          <div className="font-heading font-extrabold text-3xl text-brand-cyan">{summary.equivalentTreesPlanted}</div>
          <div className="text-[10px] text-slate-500 mt-1">Grown for 10 years</div>
        </div>

        <div className="glass-panel rounded-xl p-4 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1">Equivalent Passenger Cars</div>
          <div className="font-heading font-extrabold text-3xl text-purple-400">{summary.equivalentCarsOffRoad}</div>
          <div className="text-[10px] text-slate-500 mt-1">Removed from roads for 1 year</div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-emerald-400" />
          Audit Trail Transactions
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                <th className="pb-3">Transaction ID</th>
                <th className="pb-3">Timestamp</th>
                <th className="pb-3">Meter Source</th>
                <th className="pb-3">Clean Heat (MWh)</th>
                <th className="pb-3">Displaced Fuel</th>
                <th className="pb-3">Net Avoided (tCO₂e)</th>
                <th className="pb-3">Verification Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-200">
              {transactions.map(t => (
                <tr key={t.id} className="hover:bg-slate-800/40">
                  <td className="py-3 font-bold text-brand-cyan">{t.id}</td>
                  <td className="py-3 text-slate-400">{new Date(t.timestamp).toLocaleString()}</td>
                  <td className="py-3 text-slate-300">{t.meterSource}</td>
                  <td className="py-3 font-bold text-white">{t.heatDeliveredMWh} MWh</td>
                  <td className="py-3 text-slate-300">{t.baselineFuelType}</td>
                  <td className="py-3 font-bold text-emerald-400">+{t.netEstimatedCO2eAvoidedTonnes} tCO₂e</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit">
                      <CheckCircle2 className="h-3 w-3" />
                      {t.verificationStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
