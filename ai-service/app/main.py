from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.battery_model.digital_twin import ThermalBatteryDigitalTwin
from app.forecasting.forecast_engine import ForecastingEngine
from app.optimization.optimizer import DispatchOptimizer

app = FastAPI(
    title="AI Thermal-Energy Management Service",
    description="Microservice providing Digital Twin physical state modeling, ML forecasting, and PuLP Linear Programming optimization for heat networks.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

forecast_engine = ForecastingEngine()
optimizer = DispatchOptimizer()

class BatteryStepRequest(BaseModel):
    batteryConfig: Dict[str, Any]
    chargeMW: float = 0.0
    dischargeMW: float = 0.0
    durationHours: float = 1.0
    ambientTempC: float = 15.0

class ForecastRequest(BaseModel):
    startTimestamp: Optional[str] = None
    durationHours: int = 24

class OptimizationRequest(BaseModel):
    forecastData: Dict[str, Any]
    batteryStates: List[Dict[str, Any]]

@app.get("/health")
def health_check():
    return {"status": "HEALTHY", "service": "Thermal Energy AI Microservice", "version": "1.0.0"}

@app.post("/digital-twin/step")
def digital_twin_step(req: BatteryStepRequest):
    try:
        twin = ThermalBatteryDigitalTwin(req.batteryConfig)
        updated_state = twin.update_state(
            charge_mw=req.chargeMW,
            discharge_mw=req.dischargeMW,
            duration_hours=req.durationHours,
            ambient_temp=req.ambientTempC
        )
        return {"status": "SUCCESS", "batteryState": updated_state}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/forecast/predict")
def generate_forecast(req: ForecastRequest):
    try:
        forecast_result = forecast_engine.generate_24h_forecast(req.startTimestamp)
        return {"status": "SUCCESS", "data": forecast_result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/optimization/solve")
def solve_optimization(req: OptimizationRequest):
    try:
        sol = optimizer.solve_dispatch(req.forecastData, req.batteryStates)
        return {"status": "SUCCESS", "optimization": sol}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
