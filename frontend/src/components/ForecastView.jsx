import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { TrendingUp, Sun, DollarSign, CloudRain } from 'lucide-react';

export default function ForecastView({ forecastData }) {
  const forecasts = forecastData?.forecasts || [];

  const chartData = forecasts.map((f, idx) => ({
    hour: `t+${idx}`,
    SupplyMW: f.totalAvailableSupplyMW,
    DemandMW: f.totalRequiredDemandMW,
    ElectricityPrice: f.electricityPriceUSDPerMWh,
    RenewablePercent: f.renewableAvailabilityPercent,
    AmbientTempC: f.ambientTemperatureC
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="font-heading font-extrabold text-xl text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-brand-orange" />
            24-Hour Multi-Horizon Supply & Demand Forecast
          </h2>
          <p className="text-xs text-slate-400">ML Random Forest prediction model based on diurnal production profiles, grid tariffs, and weather forecasts.</p>
        </div>
      </div>

      {/* Chart 1: Supply vs Demand Curve */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-heading font-bold text-sm text-white mb-4">Total Heat Network Supply vs. Consumer Demand (24h Window)</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="supplyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff6b35" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#ff6b35" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="demandGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00f2fe" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#00f2fe" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
              <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} unit=" MW" />
              <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area type="monotone" dataKey="SupplyMW" name="Available Supply (MW)" stroke="#ff6b35" fillOpacity={1} fill="url(#supplyGrad)" strokeWidth={2} />
              <Area type="monotone" dataKey="DemandMW" name="Consumer Demand (MW)" stroke="#00f2fe" fillOpacity={1} fill="url(#demandGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Electricity Market Price & Renewable Availability */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <h3 className="font-heading font-bold text-sm text-white mb-4">Grid Electricity Arbitrage Price ($/MWh) vs Renewable Factor (%)</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
              <XAxis dataKey="hour" stroke="#94a3b8" fontSize={11} />
              <YAxis yAxisId="left" stroke="#10b981" fontSize={11} unit=" $" />
              <YAxis yAxisId="right" orientation="right" stroke="#9d4edf" fontSize={11} unit=" %" />
              <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line yAxisId="left" type="monotone" dataKey="ElectricityPrice" name="Elec Price ($/MWh)" stroke="#10b981" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="RenewablePercent" name="Renewable Availability (%)" stroke="#9d4edf" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
