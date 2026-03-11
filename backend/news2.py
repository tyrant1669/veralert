def calculate_news2(
    pulse: int,
    spo2: float,
    sbp: int,
    rr: int,
    temp: float,
    avpu: str = "A"
) -> int:
    score = 0

    # Respiratory Rate
    if rr <= 8 or rr >= 25:
        score += 3
    elif 21 <= rr <= 24:
        score += 2
    elif 9 <= rr <= 11:
        score += 1
    # 12-20 = 0

    # SpO2
    if spo2 <= 91:
        score += 3
    elif spo2 <= 93:
        score += 2
    elif spo2 <= 95:
        score += 1
    # >= 96 = 0

    # Systolic BP
    if sbp <= 90 or sbp >= 220:
        score += 3
    elif sbp <= 100:
        score += 2
    elif sbp <= 110:
        score += 1
    # 111-219 = 0

    # Pulse
    if pulse <= 40 or pulse >= 131:
        score += 3
    elif 111 <= pulse <= 130:
        score += 2
    elif pulse <= 50 or 91 <= pulse <= 110:
        score += 1
    # 51-90 = 0

    # Temperature
    if temp <= 35.0:
        score += 3
    elif temp <= 36.0:
        score += 1
    elif temp >= 39.1:
        score += 2
    elif temp >= 38.1:
        score += 1
    # 36.1-38.0 = 0

    # Consciousness (AVPU)
    if avpu != "A":
        score += 3

    return score


def get_risk_level(score: int) -> str:
    if score >= 7:
        return "CRITICAL"
    if score >= 5:
        return "HIGH"
    if score >= 1:
        return "LOW-MEDIUM"
    return "NORMAL"


def get_clinical_recommendation(score: int) -> str:
    if score >= 7:
        return "Urgent clinical review required. Escalate immediately to medical team."
    if score >= 5:
        return "Urgent review by clinician within 30 minutes."
    if score >= 1:
        return "Increase frequency of monitoring. Ward-based care."
    return "Routine monitoring. Patient is stable."