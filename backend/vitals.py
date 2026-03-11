
def process_vitals(data: dict) -> dict:
    pulse = data["pulse"]
    spo2  = data["spo2"]
    temp  = data["temp"]

    # Systolic BP — regression proxy: 0.5 × HR + SpO2 − 25
    sbp = round(max(70.0, min(190.0, (0.5 * pulse) + (1.0 * spo2) - 25.0)), 1)

    # Respiratory Rate — HR/RR coupling + hypoxic drive + fever drive
    rr = round(max(6.0, min(40.0,
        (pulse / 4.0) +
        ((100.0 - spo2) * 0.4) +
        (max(0.0, temp - 37.0) * 1.0)
    )), 1)

    return {
        "pulse":             round(pulse, 1),
        "spo2":              round(spo2, 1),
        "systolic_bp":       sbp,
        "respiratory_rate":  rr,
        "temperature":       round(temp, 1),
        "avpu":              "A",
    }