import math
from typing import Dict, Any

class ThermalBatteryDigitalTwin:
    """
    Software digital twin representation of a physical thermal energy storage battery.
    Tracks state of charge, thermal loss, internal temperature, usable energy,
    and calculates operational status and remaining duration.
    """
    def __init__(self, battery_config: Dict[str, Any]):
        self.battery_id = battery_config.get("id", "battery-001")
        self.name = battery_config.get("name", "Thermal Storage Tank Alpha")
        self.capacity_mwh = float(battery_config.get("capacityMWh", 10.0))  # Max energy capacity in MWh
        self.current_energy_mwh = float(battery_config.get("currentEnergyMWh", 4.5))
        self.min_temp_c = float(battery_config.get("minTempC", 40.0))
        self.max_temp_c = float(battery_config.get("maxTempC", 95.0))
        self.max_charge_mw = float(battery_config.get("maxChargeMW", 2.5))
        self.max_discharge_mw = float(battery_config.get("maxDischargeMW", 2.0))
        self.charge_efficiency = float(battery_config.get("chargeEfficiency", 0.92))
        self.discharge_efficiency = float(battery_config.get("dischargeEfficiency", 0.90))
        self.loss_rate_per_hour = float(battery_config.get("lossRatePerHour", 0.005)) # 0.5% per hour
        self.ambient_temp_c = 15.0

    def compute_internal_temperature(self) -> float:
        """
        Estimates internal core fluid temperature based on state of charge.
        """
        soc = min(1.0, max(0.0, self.current_energy_mwh / self.capacity_mwh))
        return round(self.min_temp_c + soc * (self.max_temp_c - self.min_temp_c), 2)

    def calculate_thermal_loss(self, ambient_temp: float = 15.0) -> float:
        """
        Calculates thermal standby loss (MWh per hour) based on temperature delta.
        L_t = loss_rate * stored_energy * (1 + 0.01 * (T_internal - T_ambient))
        """
        t_int = self.compute_internal_temperature()
        temp_delta_factor = max(0.2, (t_int - ambient_temp) / 50.0)
        return self.current_energy_mwh * self.loss_rate_per_hour * temp_delta_factor

    def update_state(self, charge_mw: float, discharge_mw: float, duration_hours: float = 1.0, ambient_temp: float = 15.0) -> Dict[str, Any]:
        """
        Updates battery state following the equation:
        E_{t+1} = E_t + (eta_c * C_t) - (D_t / eta_d) - L_t
        """
        self.ambient_temp_c = ambient_temp
        c_energy = min(charge_mw, self.max_charge_mw) * duration_hours
        d_energy = min(discharge_mw, self.max_discharge_mw) * duration_hours

        loss_mwh = self.calculate_thermal_loss(ambient_temp) * duration_hours

        # Compute next state of charge
        next_energy = self.current_energy_mwh + (self.charge_efficiency * c_energy) - (d_energy / self.discharge_efficiency) - loss_mwh
        self.current_energy_mwh = max(0.0, min(self.capacity_mwh, next_energy))
        
        t_internal = self.compute_internal_temperature()

        # Determine status
        status = "IDLE"
        if t_internal > self.max_temp_c or t_internal < (self.min_temp_c - 5.0):
            status = "FAULT"
        elif c_energy > 0.05:
            status = "CHARGING"
        elif d_energy > 0.05:
            status = "DISCHARGING"

        # Calculate remaining duration
        if status == "DISCHARGING" and d_energy > 0:
            remaining_hours = (self.current_energy_mwh * self.discharge_efficiency) / (d_energy / duration_hours)
        elif status == "CHARGING" and c_energy > 0:
            remaining_hours = ((self.capacity_mwh - self.current_energy_mwh) / self.charge_efficiency) / (c_energy / duration_hours)
        else:
            remaining_hours = 0.0

        soc_pct = round((self.current_energy_mwh / self.capacity_mwh) * 100.0, 1)

        return {
            "batteryId": self.battery_id,
            "name": self.name,
            "storedEnergyMWh": round(self.current_energy_mwh, 3),
            "maxCapacityMWh": self.capacity_mwh,
            "stateOfChargePercent": soc_pct,
            "internalTemperatureC": t_internal,
            "status": status,
            "thermalLossMWh": round(loss_mwh, 4),
            "chargeEfficiency": self.charge_efficiency,
            "dischargeEfficiency": self.discharge_efficiency,
            "remainingHours": round(remaining_hours, 1) if remaining_hours > 0 else 0
        }
