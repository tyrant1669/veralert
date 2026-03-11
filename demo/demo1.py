import requests
import time
import random
import math

BACKEND = "http://localhost:8000"
PATIENT_ID = "VW-20260305-4UB5"
INTERVAL = 1
t = 0

def generate_normal_vitals(t: int) -> dict:
    """Simulate healthy, stable vitals with minor natural fluctuation."""

    pulse = int(72 + math.sin(t / 8) * 4 + random.uniform(-3, 3))
    spo2 = round(98.5 + math.sin(t / 12) * 0.5 + random.uniform(-0.3, 0.3), 1)
    sbp = int(118 + math.sin(t / 10) * 4 + random.uniform(-3, 3))
    rr = int(15 + math.sin(t / 9) * 1 + random.uniform(-1, 1))
    temp = round(36.7 + math.sin(t / 20) * 0.15 + random.uniform(-0.1, 0.1), 1)
    avpu = "A"

    # Clamp to tight normal ranges
    pulse = max(60, min(90, pulse))
    spo2 = max(97.0, min(100.0, spo2))
    sbp = max(110, min(130, sbp))
    rr = max(12, min(18, rr))
    temp = max(36.2, min(37.2, temp))

    return {
        "pulse": pulse,
        "spo2": spo2,
        "systolic_bp": sbp,
        "respiratory_rate": rr,
        "temperature": temp,
        "avpu": avpu,
    }


def run():
    global t
    print(f"[SIMULATOR] Starting — sending vitals for Patient #{PATIENT_ID} every {INTERVAL}s")
    print(f"[SIMULATOR] Mode: NORMAL (stable, healthy vitals)")
    print("-" * 50)

    while True:
        payload = generate_normal_vitals(t)

        try:
            res = requests.post(f"{BACKEND}/vitals/{PATIENT_ID}", json=payload, timeout=5)
            data = res.json()

            print(
                f"t={t:>3}s | "
                f"HR:{payload['pulse']:>3} | "
                f"SpO2:{payload['spo2']:>5}% | "
                f"BP:{payload['systolic_bp']:>3} | "
                f"RR:{payload['respiratory_rate']:>2} | "
                f"Temp:{payload['temperature']} | "
                f"NEWS2:{data.get('news2_score','?'):>2} | "
                f"{data.get('risk','?')}"
            )

        except requests.exceptions.ConnectionError:
            print(f"[ERROR] Cannot connect to backend at {BACKEND}. Is it running?")
        except Exception as e:
            print(f"[ERROR] {e}")

        t += INTERVAL
        time.sleep(INTERVAL)


if __name__ == "__main__":
    run()





"""as of now in the demo versions the demo1.py file directly connects to the 'id' field from the database, now I want it to connect to the """