from sqlalchemy import Column, Integer, Float, String, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func
from database import Base


class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(String(20), unique=True, nullable=True)
    name = Column(String(100), nullable=False)
    age = Column(Integer, nullable=False)
    ward = Column(String(50), nullable=False)
    condition = Column("condition", String(100), nullable=False)
    doctor_phone = Column(String(20), nullable=True)
    doctor_email = Column(String(100), nullable=True)
    attender_phone = Column(String(20), nullable=True)
    created_at = Column(DateTime, server_default=func.now())


class Vital(Base):
    __tablename__ = "vitals"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    pulse = Column(Integer, nullable=False)
    spo2 = Column(Float, nullable=False)
    systolic_bp = Column(Integer, nullable=False)
    respiratory_rate = Column(Integer, nullable=False)
    temperature = Column(Float, nullable=False)
    avpu = Column(String(1), default="A")
    news2_score = Column(Integer, nullable=False)
    recorded_at = Column(DateTime, server_default=func.now())


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    news2_score = Column(Integer, nullable=False)
    message = Column(String(500), nullable=False)
    acknowledged = Column(Boolean, default=False)
    sent_at = Column(DateTime, server_default=func.now())