/**
 * Thermal-Energy Calculation Module
 * Converts flow rates, temperatures, and fluid properties into thermal energy & power metrics.
 * 
 * Formulas:
 * Q = m * c * deltaT (Thermal Energy in Joules / kWh / MWh)
 * P = mass_flow_rate * c_p * (Tout - Tin) (Thermal Power in kW / MW)
 */

class ThermoService {
  constructor() {
    // Default fluid: Water
    this.SPECIFIC_HEAT_WATER_KJ_KG_K = 4.184; // kJ/(kg * °C)
    this.WATER_DENSITY_KG_M3 = 1000.0;       // kg/m³
  }

  /**
   * Calculates thermal power P (MW) from volumetric flow rate (L/s or m³/h) and delta T (°C)
   * @param {number} flowRateM3PerHour - Volumetric flow rate in m³/h
   * @param {number} tIn - Inlet fluid temperature in °C
   * @param {number} tOut - Outlet fluid temperature in °C
   * @returns {number} Thermal power in Megawatts (MW)
   */
  calculateThermalPowerMW(flowRateM3PerHour, tIn, tOut) {
    const deltaT = Math.max(0, tOut - tIn);
    const massFlowRateKgPerSec = (flowRateM3PerHour * this.WATER_DENSITY_KG_M3) / 3600.0;
    // Power in kW = massFlowRate (kg/s) * c_p (kJ/kg K) * deltaT (K)
    const powerKW = massFlowRateKgPerSec * this.SPECIFIC_HEAT_WATER_KJ_KG_K * deltaT;
    return Math.round((powerKW / 1000.0) * 1000) / 1000; // Convert kW to MW
  }

  /**
   * Calculates thermal energy Q (MWh) transferred over durationHours
   */
  calculateThermalEnergyMWh(powerMW, durationHours = 1.0) {
    return Math.round((powerMW * durationHours) * 1000) / 1000;
  }

  /**
   * Computes battery round-trip storage efficiency
   */
  calculateBatteryEfficiency(totalDischargedMWh, totalChargedMWh) {
    if (!totalChargedMWh || totalChargedMWh <= 0) return 0.0;
    return Math.min(100.0, Math.round((totalDischargedMWh / totalChargedMWh) * 100.0 * 10) / 10);
  }

  /**
   * Process asset thermodynamic metrics from telemetry
   */
  calculateNetworkEnergyBalance(producersTelemetry, batteriesTelemetry, consumersTelemetry) {
    let totalHeatCapturedMW = 0.0;
    let totalHeatStoredMW = 0.0;
    let totalHeatDischargedMW = 0.0;
    let totalHeatDeliveredMW = 0.0;
    let totalHeatLossMW = 0.0;

    producersTelemetry.forEach(p => {
      const pMW = this.calculateThermalPowerMW(p.flowRate || 30.0, p.tIn || 40.0, p.tOut || 90.0);
      totalHeatCapturedMW += pMW;
    });

    batteriesTelemetry.forEach(b => {
      if (b.status === "CHARGING") {
        totalHeatStoredMW += b.chargePowerMW || 1.5;
      } else if (b.status === "DISCHARGING") {
        totalHeatDischargedMW += b.dischargePowerMW || 1.2;
      }
      totalHeatLossMW += b.thermalLossMW || 0.02;
    });

    consumersTelemetry.forEach(c => {
      const cMW = this.calculateThermalPowerMW(c.flowRate || 25.0, c.returnTemp || 45.0, c.supplyTemp || 80.0);
      totalHeatDeliveredMW += cMW;
    });

    const surplusHeatMW = Math.max(0.0, totalHeatCapturedMW + totalHeatDischargedMW - totalHeatDeliveredMW - totalHeatStoredMW);

    return {
      totalHeatCapturedMW: Math.round(totalHeatCapturedMW * 100) / 100,
      totalHeatStoredMW: Math.round(totalHeatStoredMW * 100) / 100,
      totalHeatDischargedMW: Math.round(totalHeatDischargedMW * 100) / 100,
      totalHeatDeliveredMW: Math.round(totalHeatDeliveredMW * 100) / 100,
      totalHeatLossMW: Math.round(totalHeatLossMW * 1000) / 1000,
      surplusUnusedHeatMW: Math.round(surplusHeatMW * 100) / 100
    };
  }
}

module.exports = new ThermoService();
