const express = require('express');
const cors = require('cors');
const axios = require('axios');

const assetService = require('./services/assetService');
const validationService = require('./services/validationService');
const thermoService = require('./services/thermoService');
const carbonService = require('./services/carbonService');
const marketplaceService = require('./services/marketplaceService');
const auditService = require('./services/auditService');

const app = express();
const PORT = process.env.PORT || 8000;
const PYTHON_AI_SERVICE_URL = process.env.PYTHON_AI_SERVICE_URL || 'http://127.0.0.1:8001';

app.use(cors());
app.use(express.json());

// In-memory state store for dispatch approval workflow
let currentOptimizationSchedule = null;
let currentDispatchStatus = "RECOMMENDED";

// Pre-populate initial optimization schedule
const initOptimization = async () => {
  try {
    const forecastRes = await axios.post(`${PYTHON_AI_SERVICE_URL}/forecast/predict`, { durationHours: 24 });
    const forecastData = forecastRes.data.data;
    const assets = assetService.getAllAssets();
    const batteryStates = assets.batteries;
    const optRes = await axios.post(`${PYTHON_AI_SERVICE_URL}/optimization/solve`, {
      forecastData,
      batteryStates
    });
    if (optRes.data && optRes.data.optimization) {
      currentOptimizationSchedule = optRes.data.optimization;
    }
  } catch (err) {
    console.warn("Initial optimization pre-fetch:", err.message);
  }
};

setTimeout(initOptimization, 1000);

// ==========================================
// 1. ASSET APIS
// ==========================================
app.get('/api/assets', (req, res) => {
  res.json({ status: "SUCCESS", data: assetService.getAllAssets() });
});

app.get('/api/assets/:id', (req, res) => {
  const asset = assetService.getAssetById(req.params.id);
  if (!asset) return res.status(404).json({ status: "ERROR", message: "Asset not found" });
  res.json({ status: "SUCCESS", data: asset });
});

app.post('/api/assets', (req, res) => {
  const { type, assetData } = req.body;
  if (!type || !assetData) return res.status(400).json({ status: "ERROR", message: "Missing type or assetData" });
  const created = assetService.addAsset(type, assetData);
  auditService.logAction("Admin User", "Network Administrator", "CREATED_ASSET", `Created ${type} ${assetData.name || assetData.id}`);
  res.json({ status: "SUCCESS", data: created });
});

// ==========================================
// 2. TELEMETRY & VALIDATION APIS
// ==========================================
app.post('/api/telemetry', (req, res) => {
  const telemetryPayload = req.body;
  if (!telemetryPayload || !telemetryPayload.assetId) {
    return res.status(400).json({ status: "ERROR", message: "Invalid telemetry payload" });
  }

  const valResult = validationService.validateTelemetry(telemetryPayload);

  const asset = assetService.getAssetById(telemetryPayload.assetId);
  if (asset && asset.type === "BATTERY") {
    const battery = asset.data;
    if (typeof telemetryPayload.temperature === "number") {
      const socPct = Math.min(100, Math.max(0, ((telemetryPayload.temperature - battery.minTempC) / (battery.maxTempC - battery.minTempC)) * 100));
      const currentEnergy = (socPct / 100.0) * battery.capacityMWh;
      assetService.updateBatteryState(battery.id, {
        currentEnergyMWh: Math.round(currentEnergy * 100) / 100,
        status: valResult.isValid ? (telemetryPayload.pumpStatus === "ON" ? "CHARGING" : "IDLE") : "FAULT"
      });
    }
  }

  res.json({ status: "SUCCESS", validation: valResult });
});

app.get('/api/telemetry/:assetId/latest', (req, res) => {
  const history = validationService.getTelemetryHistory(req.params.assetId);
  const latest = history.length > 0 ? history[history.length - 1] : null;
  res.json({ status: "SUCCESS", data: latest });
});

app.get('/api/telemetry/:assetId', (req, res) => {
  const history = validationService.getTelemetryHistory(req.params.assetId);
  res.json({ status: "SUCCESS", data: history });
});

app.get('/api/alerts', (req, res) => {
  res.json({ status: "SUCCESS", data: validationService.getActiveAlerts() });
});

// ==========================================
// 3. BATTERY & DIGITAL TWIN APIS
// ==========================================
app.get('/api/batteries/:id/state', async (req, res) => {
  const asset = assetService.getAssetById(req.params.id);
  if (!asset || asset.type !== "BATTERY") {
    return res.status(404).json({ status: "ERROR", message: "Battery asset not found" });
  }

  try {
    const response = await axios.post(`${PYTHON_AI_SERVICE_URL}/digital-twin/step`, {
      batteryConfig: asset.data,
      chargeMW: 0.0,
      dischargeMW: 0.0,
      durationHours: 1.0
    });
    res.json({ status: "SUCCESS", data: response.data.batteryState });
  } catch (err) {
    const b = asset.data;
    res.json({
      status: "SUCCESS",
      data: {
        batteryId: b.id,
        name: b.name,
        storedEnergyMWh: b.currentEnergyMWh,
        maxCapacityMWh: b.capacityMWh,
        stateOfChargePercent: Math.round((b.currentEnergyMWh / b.capacityMWh) * 100),
        internalTemperatureC: Math.round(b.minTempC + (b.currentEnergyMWh / b.capacityMWh) * (b.maxTempC - b.minTempC)),
        status: b.status,
        thermalLossMWh: 0.02
      }
    });
  }
});

app.post('/api/batteries/:id/charge', async (req, res) => {
  const { chargeMW, durationHours } = req.body;
  const asset = assetService.getAssetById(req.params.id);
  if (!asset || asset.type !== "BATTERY") return res.status(404).json({ status: "ERROR", message: "Battery not found" });

  try {
    const response = await axios.post(`${PYTHON_AI_SERVICE_URL}/digital-twin/step`, {
      batteryConfig: asset.data,
      chargeMW: chargeMW || 1.5,
      dischargeMW: 0.0,
      durationHours: durationHours || 1.0
    });
    const updatedState = response.data.batteryState;
    assetService.updateBatteryState(req.params.id, {
      currentEnergyMWh: updatedState.storedEnergyMWh,
      status: updatedState.status
    });
    auditService.logAction("Operator", "Thermal-Battery Operator", "CHARGE_BATTERY", `Manual charge of ${chargeMW} MW on ${asset.data.name}`);
    res.json({ status: "SUCCESS", data: updatedState });
  } catch (err) {
    res.status(500).json({ status: "ERROR", message: err.message });
  }
});

app.post('/api/batteries/:id/discharge', async (req, res) => {
  const { dischargeMW, durationHours } = req.body;
  const asset = assetService.getAssetById(req.params.id);
  if (!asset || asset.type !== "BATTERY") return res.status(404).json({ status: "ERROR", message: "Battery not found" });

  try {
    const response = await axios.post(`${PYTHON_AI_SERVICE_URL}/digital-twin/step`, {
      batteryConfig: asset.data,
      chargeMW: 0.0,
      dischargeMW: dischargeMW || 1.2,
      durationHours: durationHours || 1.0
    });
    const updatedState = response.data.batteryState;
    assetService.updateBatteryState(req.params.id, {
      currentEnergyMWh: updatedState.storedEnergyMWh,
      status: updatedState.status
    });
    auditService.logAction("Operator", "Thermal-Battery Operator", "DISCHARGE_BATTERY", `Manual discharge of ${dischargeMW} MW on ${asset.data.name}`);
    res.json({ status: "SUCCESS", data: updatedState });
  } catch (err) {
    res.status(500).json({ status: "ERROR", message: err.message });
  }
});

// ==========================================
// 4. FORECASTING APIS
// ==========================================
app.get('/api/forecast/network', async (req, res) => {
  try {
    const response = await axios.post(`${PYTHON_AI_SERVICE_URL}/forecast/predict`, { durationHours: 24 });
    res.json({ status: "SUCCESS", data: response.data.data });
  } catch (err) {
    res.status(500).json({ status: "ERROR", message: err.message });
  }
});

// ==========================================
// 5. OPTIMIZATION & DISPATCH APIS
// ==========================================
app.post('/api/dispatch/optimize', async (req, res) => {
  try {
    const forecastRes = await axios.post(`${PYTHON_AI_SERVICE_URL}/forecast/predict`, { durationHours: 24 });
    const forecastData = forecastRes.data.data;
    const assets = assetService.getAllAssets();
    const batteryStates = assets.batteries;

    const optRes = await axios.post(`${PYTHON_AI_SERVICE_URL}/optimization/solve`, {
      forecastData,
      batteryStates
    });

    currentOptimizationSchedule = optRes.data.optimization;
    currentDispatchStatus = "RECOMMENDED";

    res.json({
      status: "SUCCESS",
      controlMode: "RECOMMENDATION",
      dispatchStatus: currentDispatchStatus,
      optimization: currentOptimizationSchedule
    });
  } catch (err) {
    console.error("Optimization route error:", err.response?.data || err.message);
    res.status(500).json({ status: "ERROR", message: err.message });
  }
});

app.get('/api/dispatch/current', (req, res) => {
  if (!currentOptimizationSchedule) {
    return res.json({ status: "SUCCESS", dispatchStatus: "NONE", optimization: null });
  }
  res.json({
    status: "SUCCESS",
    controlMode: "RECOMMENDATION",
    dispatchStatus: currentDispatchStatus,
    optimization: currentOptimizationSchedule
  });
});

app.post('/api/dispatch/:id/approve', (req, res) => {
  currentDispatchStatus = "APPROVED";
  auditService.logAction("Sophia Chen", "Thermal-Battery Operator", "APPROVED_DISPATCH", `Operator approved AI schedule ${req.params.id} in Recommendation Mode.`);
  
  if (currentOptimizationSchedule && currentOptimizationSchedule.summary) {
    carbonService.recordTransaction({
      heatDeliveredMWh: currentOptimizationSchedule.summary.aiTotalCleanHeatDeliveredMWh,
      baselineFuelType: "NATURAL_GAS_BOILER"
    });
  }

  res.json({
    status: "SUCCESS",
    message: "Dispatch schedule approved by operator. Action commands dispatched to gateway.",
    dispatchStatus: currentDispatchStatus
  });
});

app.post('/api/dispatch/:id/cancel', (req, res) => {
  currentDispatchStatus = "CANCELLED";
  auditService.logAction("Sophia Chen", "Thermal-Battery Operator", "CANCELLED_DISPATCH", `Operator cancelled AI schedule ${req.params.id}. Reverted to Manual mode.`);
  res.json({
    status: "SUCCESS",
    message: "Dispatch schedule cancelled.",
    dispatchStatus: currentDispatchStatus
  });
});

// ==========================================
// 6. REPORTING APIS
// ==========================================
app.get('/api/reports/energy', (req, res) => {
  const assets = assetService.getAllAssets();
  const balance = thermoService.calculateNetworkEnergyBalance(
    [{ flowRate: 35, tIn: 45, tOut: 90 }, { flowRate: 25, tIn: 50, tOut: 95 }],
    assets.batteries,
    [{ flowRate: 25, returnTemp: 45, supplyTemp: 80 }, { flowRate: 20, returnTemp: 50, supplyTemp: 90 }]
  );
  res.json({ status: "SUCCESS", data: balance });
});

app.get('/api/reports/cost', (req, res) => {
  const marketplace = marketplaceService.getMarketplaceOverview();
  res.json({
    status: "SUCCESS",
    data: {
      dailyRevenueUSD: 4250.00,
      dailyAvoidedFuelSavingsUSD: 3120.00,
      netDailyProfitUSD: 7370.00,
      marketplace
    }
  });
});

app.get('/api/reports/carbon', (req, res) => {
  res.json({ status: "SUCCESS", data: carbonService.getCarbonLedger() });
});

// ==========================================
// 7. MARKETPLACE & AUDIT APIS
// ==========================================
app.get('/api/marketplace', (req, res) => {
  res.json({ status: "SUCCESS", data: marketplaceService.getMarketplaceOverview() });
});

app.get('/api/users', (req, res) => {
  res.json({ status: "SUCCESS", data: auditService.getUsers() });
});

app.get('/api/audit', (req, res) => {
  res.json({ status: "SUCCESS", data: auditService.getAuditLogs() });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Core Thermal Energy Backend running on port ${PORT}`);
});
