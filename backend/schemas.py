from pydantic import BaseModel, EmailStr, Field, ConfigDict, model_validator
from typing import Optional, Literal
from datetime import datetime
from pydantic import BaseModel


# ─── Vitals ───────────────────────────────────────────────

class VitalIn(BaseModel):
    pulse: int
    spo2: float
    systolic_bp: int
    respiratory_rate: int
    temperature: float
    avpu: Literal["A", "V", "P", "U"] = "A"


class VitalOut(BaseModel):
    id: int
    patient_id: int
    pulse: int
    spo2: float
    systolic_bp: int
    respiratory_rate: int
    temperature: float
    avpu: str
    news2_score: int
    recorded_at: datetime

    class Config:
        from_attributes = True


class VitalResponse(BaseModel):
    news2_score: int
    risk: str
    recommendation: str


# ─── Patient ──────────────────────────────────────────────

class PatientIn(BaseModel):
    patient_id: Optional[str] = None
    name: str
    age: int
    ward: str
    patient_condition: str
    doctor_phone: Optional[str] = None
    doctor_email: Optional[str] = None
    attender_phone: Optional[str] = None

    @model_validator(mode="before")
    @classmethod
    def _strip_empty_strings(cls, values: dict) -> dict:
        for field in ("patient_id", "doctor_phone", "doctor_email", "attender_phone"):
            if values.get(field) == "":
                values[field] = None
        return values


class PatientOut(BaseModel):
    id: int
    patient_id: Optional[str] = None
    name: str
    age: int
    ward: str
    patient_condition: str = Field(validation_alias="condition")
    doctor_phone: Optional[str]
    doctor_email: Optional[str]
    attender_phone: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


# ─── Alert ────────────────────────────────────────────────

class AlertOut(BaseModel):
    id: int
    patient_id: int
    patient_name: Optional[str] = None
    news2_score: int
    message: str
    acknowledged: bool
    sent_at: datetime

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)