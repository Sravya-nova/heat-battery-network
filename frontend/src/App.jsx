import React, { useState, useEffect } from 'react';
import axios from 'axios';

import Navbar from './components/Navbar';
import NetworkMap from './components/NetworkMap';
import BatteryTwinCard from './components/BatteryTwinCard';
import OptimizationView from './components/OptimizationView';
import ForecastView from './components/ForecastView';
import CarbonLedger from './components/CarbonLedger';
import MarketplaceView from './components/MarketplaceView';
import AlertsView from './components/AlertsView';

const BACKEND_URL = 'http://127.0.0.1:8000/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('network');
  const [activeRole, setActiveRole] = useState('Thermal-Battery Operator');
  
  const [assets, setAssets] = useState({ producers: [], batteries: [], consumers: [] });
  const [energyBalance, setEnergyBalance] = useState(null);
  const [optimizationData, setOptimizationData] = useState(null);
  const [dispatchStatus, setDispatchStatus] = useState('RECOMMENDED');
  const [forecastData, setForecastData] = useState(null);
  const [carbonData, setCarbonData] = useState(null);
  const [marketplaceData, setMarketplaceData] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // Fetch data periodically
  const fetchAllData = async () => {
    try {
      // 1. Assets
      const assetsRes = await axios.get(`${BACKEND_URL}/assets`);
      if (assetsRes.data?.data) setAssets(assetsRes.data.data);

      // 2. Energy Balance
      const energyRes = await axios.get(`${BACKEND_URL}/reports/energy`);
      if (energyRes.data?.data) setEnergyBalance(energyRes.data.data);

      // 3. Current Dispatch Schedule
      const dispatchRes = await axios.get(`${BACKEND_URL}/dispatch/current`);
      if (dispatchRes.data?.optimization) {
        setOptimizationData(dispatchRes.data.optimization);
        setDispatchStatus(dispatchRes.data.dispatchStatus);
      }

      // 4. Forecast
      const forecastRes = await axios.get(`${BACKEND_URL}/forecast/network`);
      if (forecastRes.data?.data) setForecastData(forecastRes.data.data);

      // 5. Carbon Ledger
      const carbonRes = await axios.get(`${BACKEND_URL}/reports/carbon`);
      if (carbonRes.data?.data) setCarbonData(carbonRes.data.data);

      // 6. Marketplace
      const marketRes = await axios.get(`${BACKEND_URL}/marketplace`);
      if (marketRes.data?.data) setMarketplaceData(marketRes.data.data);

      // 7. Alerts & Audit
      const alertRes = await axios.get(`${BACKEND_URL}/alerts`);
      if (alertRes.data?.data) setAlerts(alertRes.data.data);

      const auditRes = await axios.get(`${BACKEND_URL}/audit`);
      if (auditRes.data?.data) setAuditLogs(auditRes.data.data);

    } catch (err) {
      console.warn("Backend connection polling fallback:", err.message);
    }
  };

  useEffect(() => {
    fetchAllData();
    const interval = setInterval(fetchAllData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleBatteryUpdate = (updatedState) => {
    setAssets(prev => ({
      ...prev,
      batteries: prev.batteries.map(b => b.id === updatedState.batteryId ? { ...b, ...updatedState } : b)
    }));
  };

  return (
    <div className="min-h-screen bg-dark-900 text-slate-100 flex flex-col selection:bg-brand-cyan selection:text-dark-900">
      {/* Navigation Header */}
      <Navbar
        activeRole={activeRole}
        setActiveRole={setActiveRole}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeAlertCount={alerts.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {activeTab === 'network' && (
          <div className="space-y-6">
            <NetworkMap assets={assets} energyBalance={energyBalance} />

            <div className="space-y-3">
              <h3 className="font-heading font-bold text-base text-white">Thermal Storage Battery Digital Twins</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(assets.batteries || []).map(b => (
                  <BatteryTwinCard key={b.id} battery={b} onStateUpdate={handleBatteryUpdate} />
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'optimization' && (
          <OptimizationView
            optimizationData={optimizationData}
            dispatchStatus={dispatchStatus}
            onScheduleUpdate={(opt, status) => {
              setOptimizationData(opt);
              setDispatchStatus(status);
            }}
          />
        )}

        {activeTab === 'forecast' && (
          <ForecastView forecastData={forecastData} />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceView marketplaceData={marketplaceData} />
        )}

        {activeTab === 'carbon' && (
          <CarbonLedger carbonData={carbonData} />
        )}

        {activeTab === 'alerts' && (
          <AlertsView alerts={alerts} auditLogs={auditLogs} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        AURA Thermal Energy AI Management Platform • Node.js Core API (8000) • Python PuLP Optimizer (8001)
      </footer>
    </div>
  );
}
