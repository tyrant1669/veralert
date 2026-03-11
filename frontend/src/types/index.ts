export interface Patient {
  id: number;
  patient_id?: string;
  name: string;
  age: number;
  ward: string;
  patient_condition: string;
  doctor_phone: string;
  doctor_email: string;
  attender_phone?: string;
  created_at: string;
}

export interface Vitals {
  id: number;
  patient_id: number;
  pulse: number;
  spo2: number;
  systolic_bp: number;
  respiratory_rate: number;
  temperature: number;
  avpu: "A" | "V" | "P" | "U";
  news2_score: number;
  recorded_at: string;
}

export interface PatientAlert {
  id: number;
  patient_id: number;
  patient_name: string | null;
  news2_score: number;
  message: string;
  acknowledged: boolean;
  sent_at: string;
}

export type RiskLevel = "NORMAL" | "LOW-MEDIUM" | "HIGH" | "CRITICAL";

export interface PatientCreate {
  patient_id?: string;
  name: string;
  age: number;
  ward: string;
  patient_condition: string;
  doctor_email: string;
  doctor_phone: string;
  attender_phone: string;
}

export interface VitalsPayload {
  pulse: number;
  spo2: number;
  systolic_bp: number;
  respiratory_rate: number;
  temperature: number;
  avpu: "A" | "V" | "P" | "U";
}

export interface VitalsResponse {
  news2_score: number;
  risk: RiskLevel;
}