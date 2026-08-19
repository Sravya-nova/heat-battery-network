/**
 * Sensor Data Validation Module
 * Validates, cleanses, imputes, and monitors industrial telemetry streams.
 */

class ValidationService {
  constructor() {
    this.lastReadingsMap = new Map(); // assetId -> last telemetry reading
    this.activeAlerts = [];
    this.processedTelemetryHistory = [];
    this.MAX_HISTORY = 500;
  }

  validateTelemetry(telemetry) {
    const { assetId, timestamp, temperature, flowRate, pressure, pumpStatus } = telemetry;
    const now = new Date();
    const readingTime = timestamp ? new Date(timestamp) : now;

    const validationResult = {
      assetId,
      timestamp: readingTime.toISOString(),
      isValid: true,
      anomalies: [],
      imputedFields: [],
      telemetryData: { ...telemetry }
    };

    // 1. Duplicate Timestamp & Freshness check
    const lastReading = this.lastReadingsMap.get(assetId);
    if (lastReading) {
      const timeDiffSec = (readingTime - new Date(lastReading.timestamp)) / 1000;
      if (timeDiffSec <= 0) {
        validationResult.anomalies.push("DUPLICATE_TIMESTAMP");
        // Duplicate readings are ignored from triggering state changes
        validationResult.isValid = false;
        return validationResult;
      }

      // Check communication timeout (>60 seconds)
      if (timeDiffSec > 60) {
        this.triggerAlert({
          type: "COMMUNICATION_FAILURE",
          severity: "WARNING",
          assetId,
          message: `No telemetry received from asset ${assetId} for ${Math.round(timeDiffSec)} seconds.`
        });
      }
    }

    // 2. Out-of-bounds Temperature Range Check
    if (typeof temperature !== "number" || isNaN(temperature)) {
      validationResult.anomalies.push("MISSING_TEMPERATURE");
      if (lastReading && typeof lastReading.temperature === "number") {
        validationResult.telemetryData.temperature = lastReading.temperature; // Impute with last known value
        validationResult.imputedFields.push("temperature");
      } else {
        validationResult.telemetryData.temperature = 65.0; // Default safe fallback
        validationResult.imputedFields.push("temperature");
      }
    } else if (temperature < 0.0 || temperature > 150.0) {
      validationResult.isValid = false;
      validationResult.anomalies.push("IMPOSSIBLE_TEMPERATURE_REJECTED");
      this.triggerAlert({
        type: "UNSAFE_TEMPERATURE_READING",
        severity: "CRITICAL",
        assetId,
        message: `Rejected abnormal temperature reading of ${temperature}°C on asset ${assetId}.`
      });
    }

    // 3. Sudden Abnormal Spike Check (>20°C in <1 minute)
    if (lastReading && typeof temperature === "number" && typeof lastReading.temperature === "number") {
      const tempDelta = Math.abs(temperature - lastReading.temperature);
      const timeDeltaMinutes = Math.max(0.1, (readingTime - new Date(lastReading.timestamp)) / 60000);
      const rateOfChange = tempDelta / timeDeltaMinutes;

      if (rateOfChange > 20.0) {
        validationResult.anomalies.push("SUDDEN_TEMPERATURE_SPIKE");
        this.triggerAlert({
          type: "ANOMALY_TEMPERATURE_SPIKE",
          severity: "HIGH",
          assetId,
          message: `Sudden temperature change of ${tempDelta.toFixed(1)}°C detected within ${timeDeltaMinutes.toFixed(1)} minutes on ${assetId}.`
        });
      }
    }

    // Update last known valid reading
    if (validationResult.isValid) {
      this.lastReadingsMap.set(assetId, validationResult.telemetryData);
    }

    // Save history
    this.processedTelemetryHistory.push(validationResult);
    if (this.processedTelemetryHistory.length > this.MAX_HISTORY) {
      this.processedTelemetryHistory.shift();
    }

    return validationResult;
  }

  triggerAlert(alert) {
    const alertRecord = {
      id: `alert-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      timestamp: new Date().toISOString(),
      status: "ACTIVE",
      ...alert
    };
    this.activeAlerts.unshift(alertRecord);
    if (this.activeAlerts.length > 100) this.activeAlerts.pop();
    return alertRecord;
  }

  getActiveAlerts() {
    return this.activeAlerts;
  }

  getTelemetryHistory(assetId = null) {
    if (assetId) {
      return this.processedTelemetryHistory.filter(t => t.assetId === assetId);
    }
    return this.processedTelemetryHistory;
  }
}

module.exports = new ValidationService();
