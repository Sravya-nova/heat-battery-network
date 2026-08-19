/**
 * Asset Registry Service
 * Manages physical & simulated components: Heat Producers, Thermal Storage Batteries, Heat Consumers.
 */

const initialProducers = [
  {
    id: "producer-001",
    name: "Industrial Steel Factory Waste Heat Recovery",
    location: "Industrial Park East - Plant 4",
    heatSourceType: "EXHAUST_GAS_RECOVERY",
    minTempC: 60,
    maxTempC: 140,
    maxHeatGenerationMW: 4.5,
    operatingSchedule: "24/7 Continuous",
    availabilityForecast: "95% operational",
    heatTransferMedium: "Therminol VP-1 / Water",
    sensorIds: ["sens-p1-temp", "sens-p1-flow", "sens-p1-press"]
  },
  {
    id: "producer-002",
    name: "Concentrated Solar Thermal Array",
    location: "Solar Field North - Sector B",
    heatSourceType: "SOLAR_THERMAL",
    minTempC: 50,
    maxTempC: 110,
    maxHeatGenerationMW: 3.0,
    operatingSchedule: "06:00 - 19:00 Diurnal",
    availabilityForecast: "Weather dependent",
    heatTransferMedium: "Pressurized Water",
    sensorIds: ["sens-p2-temp", "sens-p2-flow", "sens-p2-irr"]
  },
  {
    id: "producer-003",
    name: "Biomass Combined Heat & Power Plant",
    location: "Energy Hub South",
    heatSourceType: "BIOMASS_CHP",
    minTempC: 70,
    maxTempC: 120,
    maxHeatGenerationMW: 5.0,
    operatingSchedule: "Base Load & Dispatchable",
    availabilityForecast: "100% available",
    heatTransferMedium: "Steam / Hot Water",
    sensorIds: ["sens-p3-temp", "sens-p3-flow", "sens-p3-fuel"]
  }
];

const initialBatteries = [
  {
    id: "battery-001",
    name: "High-Temperature Water Storage Vessel Alpha",
    location: "Central Energy Storage Complex",
    storageTechnology: "PRESSURIZED_HOT_WATER",
    capacityMWh: 10.0,
    currentEnergyMWh: 4.5,
    minTempC: 40.0,
    maxTempC: 95.0,
    maxChargeMW: 2.5,
    maxDischargeMW: 2.0,
    chargeEfficiency: 0.92,
    dischargeEfficiency: 0.90,
    lossRatePerHour: 0.005,
    status: "IDLE",
    sensorIds: ["sens-b1-temp", "sens-b1-soc", "sens-b1-flow"]
  },
  {
    id: "battery-002",
    name: "Phase-Change Material (PCM) Thermal Cell Beta",
    location: "Substation West Storage Unit",
    storageTechnology: "PHASE_CHANGE_MATERIAL_SALT",
    capacityMWh: 6.0,
    currentEnergyMWh: 2.8,
    minTempC: 45.0,
    maxTempC: 88.0,
    maxChargeMW: 1.8,
    maxDischargeMW: 1.5,
    chargeEfficiency: 0.94,
    dischargeEfficiency: 0.92,
    lossRatePerHour: 0.003,
    status: "IDLE",
    sensorIds: ["sens-b2-temp", "sens-b2-soc", "sens-b2-flow"]
  }
];

const initialConsumers = [
  {
    id: "consumer-001",
    name: "District Heating Network Zone A",
    location: "Metropolitan Residential Zone A",
    requiredTempC: 80.0,
    baseHourlyDemandMW: 3.5,
    maxAcceptableInterruptionMin: 30,
    maxPurchasePriceUSDPerMWh: 65.0,
    backupHeatingAvailable: true,
    backupFuelType: "NATURAL_GAS_BOILER",
    heatTransferInterface: "Plate Heat Exchanger 1"
  },
  {
    id: "consumer-002",
    name: "Dairy Processing Facility",
    location: "Agri-Industrial Zone",
    requiredTempC: 90.0,
    baseHourlyDemandMW: 2.2,
    maxAcceptableInterruptionMin: 15,
    maxPurchasePriceUSDPerMWh: 75.0,
    backupHeatingAvailable: true,
    backupFuelType: "LIGHT_FUEL_OIL",
    heatTransferInterface: "Pasteurization Steam Loop"
  },
  {
    id: "consumer-003",
    name: "Commercial Innovation Hub",
    location: "Downtown Tech Park",
    requiredTempC: 65.0,
    baseHourlyDemandMW: 1.8,
    maxAcceptableInterruptionMin: 60,
    maxPurchasePriceUSDPerMWh: 55.0,
    backupHeatingAvailable: true,
    backupFuelType: "ELECTRIC_BOILER",
    heatTransferInterface: "HVAC Hot Water Loop"
  },
  {
    id: "consumer-004",
    name: "Agri-Tech Greenhouse Complex",
    location: "Green Belt District",
    requiredTempC: 55.0,
    baseHourlyDemandMW: 1.5,
    maxAcceptableInterruptionMin: 120,
    maxPurchasePriceUSDPerMWh: 45.0,
    backupHeatingAvailable: false,
    backupFuelType: "NONE",
    heatTransferInterface: "Radiant Floor Heating"
  }
];

class AssetService {
  constructor() {
    this.producers = [...initialProducers];
    this.batteries = [...initialBatteries];
    this.consumers = [...initialConsumers];
  }

  getAllAssets() {
    return {
      producers: this.producers,
      batteries: this.batteries,
      consumers: this.consumers
    };
  }

  getAssetById(id) {
    let p = this.producers.find(a => a.id === id);
    if (p) return { type: "PRODUCER", data: p };
    let b = this.batteries.find(a => a.id === id);
    if (b) return { type: "BATTERY", data: b };
    let c = this.consumers.find(a => a.id === id);
    if (c) return { type: "CONSUMER", data: c };
    return null;
  }

  updateBatteryState(batteryId, newState) {
    const idx = this.batteries.findIndex(b => b.id === batteryId);
    if (idx !== -1) {
      this.batteries[idx] = { ...this.batteries[idx], ...newState };
      return this.batteries[idx];
    }
    return null;
  }

  addAsset(type, assetData) {
    if (type === "PRODUCER") {
      this.producers.push(assetData);
    } else if (type === "BATTERY") {
      this.batteries.push(assetData);
    } else if (type === "CONSUMER") {
      this.consumers.push(assetData);
    }
    return assetData;
  }
}

module.exports = new AssetService();
