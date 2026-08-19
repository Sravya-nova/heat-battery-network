import time
import random
import requests

BACKEND_URL = "http://127.0.0.1:8000/api/telemetry"

def simulate_reading(asset_id, asset_type):
    now_iso = time.strftime("%Y-%m-%dT%H:%M:%S+00:00")
    
    if asset_type == "PRODUCER":
        temp = round(85.0 + random.uniform(-3.0, 5.0), 1)
        flow = round(32.0 + random.uniform(-2.0, 4.0), 1)
        pressure = round(2.1 + random.uniform(-0.1, 0.2), 2)
        pump = "ON"
    elif asset_type == "BATTERY":
        temp = round(68.4 + random.uniform(-1.5, 2.5), 1)
        flow = round(15.5 + random.uniform(-1.0, 1.5), 1)
        pressure = round(1.8 + random.uniform(-0.05, 0.1), 2)
        pump = random.choice(["ON", "OFF"])
    else: # CONSUMER
        temp = round(78.0 + random.uniform(-2.0, 3.0), 1)
        flow = round(22.0 + random.uniform(-1.5, 2.0), 1)
        pressure = round(1.5 + random.uniform(-0.1, 0.1), 2)
        pump = "ON"

    payload = {
        "assetId": asset_id,
        "timestamp": now_iso,
        "temperature": temp,
        "flowRate": flow,
        "pressure": pressure,
        "pumpStatus": pump
    }
    return payload

def run_simulation_loop(interval_sec=3):
    print(f"Starting Thermal Network Simulator -> Backend ({BACKEND_URL})")
    assets = [
        ("producer-001", "PRODUCER"),
        ("producer-002", "PRODUCER"),
        ("producer-003", "PRODUCER"),
        ("battery-001", "BATTERY"),
        ("battery-002", "BATTERY"),
        ("consumer-001", "CONSUMER"),
        ("consumer-002", "CONSUMER"),
        ("consumer-003", "CONSUMER"),
        ("consumer-004", "CONSUMER")
    ]

    ticks = 0
    while True:
        ticks += 1
        for asset_id, asset_type in assets:
            payload = simulate_reading(asset_id, asset_type)
            try:
                requests.post(BACKEND_URL, json=payload, timeout=3)
            except Exception:
                pass
        time.sleep(interval_sec)

if __name__ == "__main__":
    run_simulation_loop(interval_sec=3)
