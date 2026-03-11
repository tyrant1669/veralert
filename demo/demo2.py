import requests
import time
import random
import math

BACKEND = "http://localhost:8000"
PATIENT_ID = "VW-20260306-NCWK"
INTERVAL = 1
t = 0

def generate_vitals(t: int) -> dict:
    """
    Normal vitals until t=10, deteriorates to critical, then recovers after t=20.
    """

    if t < 10:
        # Stable normal phase
        crisis_factor = 0.0
        recovery_factor = 0.0

    elif t < 20:
        # Deterioration phase: ramp up over 10s
        crisis_factor = (t - 10) / 10.0
        recovery_factor = 0.0

    else:
        # Recovery phase: ramp back down over 10s
        recovery_factor = min(1.0, (t - 20) / 10.0)
        crisis_factor = max(0.0, 1.0 - recovery_factor)

    pulse = int(72 + math.sin(t / 8) * 4 + crisis_factor * 55 - recovery_factor * 55 + random.uniform(-3, 3))
    spo2 = round(98.5 + math.sin(t / 12) * 0.5 - crisis_factor * 10 + recovery_factor * 10 + random.uniform(-0.3, 0.3), 1)
    sbp = int(118 + math.sin(t / 10) * 4 - crisis_factor * 30 + recovery_factor * 30 + random.uniform(-3, 3))
    rr = int(15 + math.sin(t / 9) * 1 + crisis_factor * 12 - recovery_factor * 12 + random.uniform(-1, 1))
    temp = round(36.7 + math.sin(t / 20) * 0.15 + crisis_factor * 2 - recovery_factor * 2 + random.uniform(-0.1, 0.1), 1)
    avpu = "V" if crisis_factor > 0.8 else "A"

    # Clamp values to realistic ranges
    pulse = max(40, min(160, pulse))
    spo2 = max(80.0, min(100.0, spo2))
    sbp = max(70, min(220, sbp))
    rr = max(8, min(35, rr))
    temp = max(34.0, min(41.0, temp))

    return {
        "pulse": pulse,
        "spo2": spo2,
        "systolic_bp": sbp,
        "respiratory_rate": rr,
        "temperature": temp,
        "avpu": avpu,
    }


def get_phase(t: int) -> str:
    if t < 10:
        return "NORMAL"
    elif t < 20:
        return "DETERIORATING"
    elif t < 30:
        return "RECOVERING"
    else:
        return "NORMAL"


def run():
    global t
    print(f"[SIMULATOR] Starting — sending vitals for Patient #{PATIENT_ID} every {INTERVAL}s")
    print(f"[SIMULATOR] Mode: NORMAL → CRITICAL (t=10s) → RECOVERY (t=20s) → NORMAL (t=30s)")
    print("-" * 50)

    while True:
        payload = generate_vitals(t)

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
                f"{data.get('risk','?'):12} | "
                f"[{get_phase(t)}]"
            )

        except requests.exceptions.ConnectionError:
            print(f"[ERROR] Cannot connect to backend at {BACKEND}. Is it running?")
        except Exception as e:
            print(f"[ERROR] {e}")

        t += INTERVAL
        time.sleep(INTERVAL)


if __name__ == "__main__":
    run()