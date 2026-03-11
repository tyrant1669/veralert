from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
from vitals import process_vitals

from database import get_db, engine
import models
import schemas
from news2 import calculate_news2, get_risk_level, get_clinical_recommendation
from alerts import send_alert

# Create tables automatically on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VitalWatch API",
    description="Real-time ICU patient monitoring backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],  # Vite dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Patients ─────────────────────────────────────────────

@app.post("/patients", response_model=schemas.PatientOut, tags=["Patients"])
def create_patient(patient: schemas.PatientIn, db: Session = Depends(get_db)):
    db_patient = models.Patient(
        patient_id=patient.patient_id,
        name=patient.name,
        age=patient.age,
        ward=patient.ward,
        condition=patient.patient_condition,
        doctor_phone=patient.doctor_phone,
        doctor_email=patient.doctor_email,
        attender_phone=patient.attender_phone,
    )
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    return db_patient


@app.get("/patients", response_model=List[schemas.PatientOut], tags=["Patients"])
def get_all_patients(db: Session = Depends(get_db)):
    return db.query(models.Patient).all()


@app.get("/patients/{patient_id}", response_model=schemas.PatientOut, tags=["Patients"])
def get_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@app.delete("/patients/{patient_id}", tags=["Patients"])
def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    db.delete(patient)
    db.commit()
    return {"status": "deleted", "patient_id": patient_id}


# ─── Vitals ───────────────────────────────────────────────

@app.post("/vitals/{patient_id}", response_model=schemas.VitalResponse, tags=["Vitals"])
def receive_vitals(patient_id: str, data: schemas.VitalIn, db: Session = Depends(get_db)):
    patient = db.query(models.Patient).filter(models.Patient.patient_id == patient_id).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    processed = process_vitals({"pulse": data.pulse, "spo2": data.spo2, "temp": data.temp})

    score = calculate_news2(
        pulse=int(processed["pulse"]),
        spo2=processed["spo2"],
        sbp=int(processed["systolic_bp"]),
        rr=int(processed["respiratory_rate"]),
        temp=processed["temperature"],
        avpu=processed["avpu"]
    )
    risk = get_risk_level(score)
    recommendation = get_clinical_recommendation(score)

    # Save vitals to DB
    vital = models.Vital(
        patient_id=patient.id,
        pulse=int(processed["pulse"]),
        spo2=processed["spo2"],
        systolic_bp=int(processed["systolic_bp"]),
        respiratory_rate=int(processed["respiratory_rate"]),
        temperature=processed["temperature"],
        avpu=processed["avpu"],
        news2_score=score
    )
    db.add(vital)

    # ── Alert logic ───────────────────────────────────────────────────────────
    # Find any existing unacknowledged alert for this patient
    open_alert = (
        db.query(models.Alert)
        .filter(models.Alert.patient_id == patient.id, models.Alert.acknowledged == False)
        .first()
    )

    if score >= 5:
        # Only fire a new alert if there is no unacknowledged one already open.
        # This prevents duplicate alerts on every vitals reading while the patient
        # remains in a high/critical state.
        if not open_alert:
            alert = models.Alert(
                patient_id=patient.id,
                news2_score=score,
                message=f"{risk} risk detected for {patient.name}. Score: {score}. {recommendation}"
            )
            db.add(alert)
            send_alert(patient, score, risk, recommendation)
    else:
        # Patient has returned to a safe range — auto-acknowledge any open alert
        # so the next escalation will fire a fresh alert.
        if open_alert:
            open_alert.acknowledged = True

    db.commit()

    return {
        "news2_score": score,
        "risk": risk,
        "recommendation": recommendation
    }


@app.get("/vitals/{patient_id}/latest", response_model=List[schemas.VitalOut], tags=["Vitals"])
def get_latest_vitals(patient_id: int, limit: int = 30, db: Session = Depends(get_db)):
    return (
        db.query(models.Vital)
        .filter(models.Vital.patient_id == patient_id)
        .order_by(models.Vital.recorded_at.desc())
        .limit(limit)
        .all()
    )


# ─── Alerts ───────────────────────────────────────────────

def _enrich_alerts(alerts, db):
    patient_names = {p.id: p.name for p in db.query(models.Patient).all()}
    result = []
    for a in alerts:
        result.append({
            "id": a.id,
            "patient_id": a.patient_id,
            "patient_name": patient_names.get(a.patient_id),
            "news2_score": a.news2_score,
            "message": a.message,
            "acknowledged": a.acknowledged,
            "sent_at": a.sent_at,
        })
    return result


@app.get("/alerts", response_model=List[schemas.AlertOut], tags=["Alerts"])
def get_unacknowledged_alerts(db: Session = Depends(get_db)):
    alerts = db.query(models.Alert).filter(models.Alert.acknowledged == False).order_by(models.Alert.sent_at.desc()).all()
    return _enrich_alerts(alerts, db)


@app.get("/alerts/all", response_model=List[schemas.AlertOut], tags=["Alerts"])
def get_all_alerts(db: Session = Depends(get_db)):
    alerts = db.query(models.Alert).order_by(models.Alert.sent_at.desc()).all()
    return _enrich_alerts(alerts, db)


@app.patch("/alerts/{alert_id}/ack", tags=["Alerts"])
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(models.Alert).filter(models.Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.acknowledged = True
    db.commit()
    return {"status": "acknowledged", "alert_id": alert_id}


# ─── Session Reset ────────────────────────────────────────

@app.post("/session/reset", tags=["Session"])
def reset_session(db: Session = Depends(get_db)):
    """Clear all vitals and alerts — called each time the frontend app is opened."""
    db.query(models.Alert).delete()
    db.query(models.Vital).delete()
    db.commit()
    return {"status": "session cleared"}


# ─── Health Check ─────────────────────────────────────────

@app.get("/", tags=["Health"])
def root():
    return {"status": "VitalWatch API is running"}