import React from 'react';
import { ShoppingCart, DollarSign, Tag, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MarketplaceView({ marketplaceData }) {
  const offers = marketplaceData?.activeOffers || [];
  const bids = marketplaceData?.activeBids || [];
  const spotTariff = marketplaceData?.spotThermalTariffUSDPerMWh || 22.50;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-white flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-brand-cyan" />
            Thermal Energy Marketplace & Order Book
          </h2>
          <p className="text-xs text-slate-400">P2P and Grid thermal trading between heat producers, storage operators, and industrial consumers.</p>
        </div>

        <div className="flex items-center space-x-3 bg-dark-900/80 px-4 py-2 rounded-xl border border-slate-800">
          <DollarSign className="h-5 w-5 text-emerald-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase font-mono">Spot Thermal Tariff</div>
            <div className="font-heading font-extrabold text-base text-white">${spotTariff} <span className="text-xs text-slate-400 font-normal">/ MWh-th</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active Producer Offers */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
            <ArrowUpRight className="h-4 w-4 text-emerald-400" />
            Active Producer Heat Offers
          </h3>
          <div className="space-y-3">
            {offers.map(o => (
              <div key={o.id} className="bg-dark-800/80 rounded-xl p-3.5 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-white">{o.producerName}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Available: {o.availableHeatMWh} MWh @ {o.temperatureC}°C</div>
                </div>
                <div className="text-right">
                  <div className="font-heading font-extrabold text-sm text-emerald-400">${o.priceUSDPerMWh} <span className="text-[10px] font-normal text-slate-400">/MWh</span></div>
                  <span className="px-2 py-0.5 rounded text-[9px] bg-emerald-500/20 text-emerald-400 font-mono font-bold">ACTIVE</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Consumer Bids */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800">
          <h3 className="font-heading font-bold text-base text-white mb-4 flex items-center gap-2">
            <ArrowDownRight className="h-4 w-4 text-brand-cyan" />
            Active Consumer Heat Requests
          </h3>
          <div className="space-y-3">
            {bids.map(b => (
              <div key={b.id} className="bg-dark-800/80 rounded-xl p-3.5 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="font-bold text-xs text-white">{b.consumerName}</div>
                  <div className="text-[10px] text-slate-400 font-mono">Required: {b.requiredHeatMWh} MWh @ {b.requiredTempC}°C</div>
                </div>
                <div className="text-right">
                  <div className="font-heading font-extrabold text-sm text-brand-cyan">${b.maxPriceUSDPerMWh} <span className="text-[10px] font-normal text-slate-400">max/MWh</span></div>
                  <span className="px-2 py-0.5 rounded text-[9px] bg-brand-cyan/20 text-brand-cyan font-mono font-bold">MATCHED</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
