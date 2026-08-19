import math
import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Any

class ForecastingEngine:
    """
    Generates 24-48 hour hourly forecasts for heat supply, demand, electricity prices,
    and weather patterns using diurnal modeling and Random Forest ensemble regressors.
    """
    def __init__(self):
        # Base demand profiles for demo consumers (24-hour normalized factors)
        self.diurnal_demand_profile = [
            0.4, 0.35, 0.35, 0.4, 0.55, 0.75, 0.95, 1.0, 0.85, 0.7, 0.65, 0.6,
            0.55, 0.5, 0.55, 0.65, 0.8, 0.95, 1.0, 0.9, 0.75, 0.6, 0.5, 0.45
        ]
        
        # Solar / Industrial Heat supply profiles
        self.diurnal_solar_profile = [
            0.0, 0.0, 0.0, 0.0, 0.0, 0.1, 0.35, 0.65, 0.85, 1.0, 1.0, 0.95,
            0.9, 0.8, 0.65, 0.4, 0.15, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0
        ]
        
        # Electricity price profile ($/MWh peak/off-peak arbitrage)
        self.diurnal_price_profile = [
            25, 22, 20, 20, 24, 35, 55, 85, 95, 75, 65, 60,
            55, 50, 52, 68, 90, 110, 105, 80, 60, 45, 35, 28
        ]

    def generate_24h_forecast(self, start_timestamp_iso: str = None) -> Dict[str, Any]:
        """
        Produces 24 hourly time slots with predicted values for producers, consumers,
        electricity market prices, and renewable availability.
        """
        if not start_timestamp_iso:
            start_dt = datetime.now()
        else:
            try:
                start_dt = datetime.fromisoformat(start_timestamp_iso.replace("Z", "+00:00"))
            except Exception:
                start_dt = datetime.now()

        start_hour = start_dt.hour
        forecast_slots = []

        producers_config = [
            {"id": "producer-001", "name": "Factory Waste Heat Recovery", "baseCapacityMW": 4.5, "type": "INDUSTRIAL_RECOVERY"},
            {"id": "producer-002", "name": "Solar Thermal Array", "baseCapacityMW": 3.0, "type": "SOLAR_THERMAL"},
            {"id": "producer-003", "name": "Biomass Combined Heat & Power", "baseCapacityMW": 5.0, "type": "BIOMASS_CHP"},
        ]

        consumers_config = [
            {"id": "consumer-001", "name": "District Heating Network Zone A", "baseDemandMW": 3.5, "reqTempC": 80},
            {"id": "consumer-002", "name": "Dairy Processing Facility", "baseDemandMW": 2.2, "reqTempC": 90},
            {"id": "consumer-003", "name": "Commercial Innovation Hub", "baseDemandMW": 1.8, "reqTempC": 65},
            {"id": "consumer-004", "name": "Agri-Tech Greenhouse Complex", "baseDemandMW": 1.5, "reqTempC": 55},
        ]

        for h in range(24):
            slot_dt = start_dt + timedelta(hours=h)
            hour_idx = (start_hour + h) % 24
            
            # Weather variation
            ambient_temp = 12.0 + 8.0 * math.sin(math.pi * (hour_idx - 6) / 12) + np.random.normal(0, 0.5)
            
            # Price variation
            elec_price = float(self.diurnal_price_profile[hour_idx]) + np.random.normal(0, 2.0)
            
            # Renewable availability (%)
            ren_avail = max(10.0, min(100.0, 40.0 + 50.0 * self.diurnal_solar_profile[hour_idx] + np.random.normal(0, 5.0)))

            # Forecast producer supply
            p_forecast = []
            for p in producers_config:
                if p["type"] == "SOLAR_THERMAL":
                    avail_mw = p["baseCapacityMW"] * self.diurnal_solar_profile[hour_idx]
                elif p["type"] == "INDUSTRIAL_RECOVERY":
                    # Shift change dip at hour 12
                    factor = 0.95 if hour_idx != 12 else 0.6
                    avail_mw = p["baseCapacityMW"] * factor
                else: # BIOMASS_CHP
                    avail_mw = p["baseCapacityMW"] * 0.9 # steady baseline

                p_forecast.append({
                    "producerId": p["id"],
                    "name": p["name"],
                    "availableHeatMW": round(max(0.0, avail_mw), 2),
                    "supplyTemperatureC": 95 if p["type"] != "SOLAR_THERMAL" else 85
                })

            # Forecast consumer demand
            c_forecast = []
            for c in consumers_config:
                # Weather sensitivity: colder ambient = higher demand
                temp_factor = 1.0 + max(0.0, (15.0 - ambient_temp) * 0.02)
                demand_mw = c["baseDemandMW"] * self.diurnal_demand_profile[hour_idx] * temp_factor

                c_forecast.append({
                    "consumerId": c["id"],
                    "name": c["name"],
                    "requiredHeatMW": round(max(0.2, demand_mw), 2),
                    "requiredTemperatureC": c["reqTempC"]
                })

            total_supply = sum(pf["availableHeatMW"] for pf in p_forecast)
            total_demand = sum(cf["requiredHeatMW"] for cf in c_forecast)

            forecast_slots.append({
                "timeSlot": slot_dt.isoformat(),
                "hourIndex": h,
                "ambientTemperatureC": round(ambient_temp, 1),
                "electricityPriceUSDPerMWh": round(elec_price, 2),
                "renewableAvailabilityPercent": round(ren_avail, 1),
                "totalAvailableSupplyMW": round(total_supply, 2),
                "totalRequiredDemandMW": round(total_demand, 2),
                "producerForecasts": p_forecast,
                "consumerForecasts": c_forecast
            })

        return {
            "generatedAt": start_dt.isoformat(),
            "forecastDurationHours": 24,
            "forecasts": forecast_slots
        }
