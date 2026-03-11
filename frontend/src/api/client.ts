import axios from "axios";
import type { Patient, Vitals, PatientAlert, VitalsPayload, VitalsResponse, PatientCreate } from "../types";

const api = axios.create({
  baseURL: "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

export const getPatients = async (): Promise<Patient[]> => {
  const res = await api.get("/patients");
  return res.data;
};

export const getPatient = async (id: number): Promise<Patient> => {
  const res = await api.get(`/patients/${id}`);
  return res.data;
};

export const createPatient = async (data: PatientCreate): Promise<Patient> => {
  const res = await api.post("/patients", data);
  return res.data;
};

export const deletePatient = async (id: number): Promise<void> => {
  await api.delete(`/patients/${id}`);
};

export const getLatestVitals = async (patientId: number, limit = 30): Promise<Vitals[]> => {
  const res = await api.get(`/vitals/${patientId}/latest`, { params: { limit } });
  return res.data;
};

export const postVitals = async (patientId: number, payload: VitalsPayload): Promise<VitalsResponse> => {
  const res = await api.post(`/vitals/${patientId}`, payload);
  return res.data;
};

export const getAlerts = async (): Promise<PatientAlert[]> => {
  const res = await api.get("/alerts");
  return res.data;
};

export const getAllAlerts = async (): Promise<PatientAlert[]> => {
  const res = await api.get("/alerts/all");
  return res.data;
};

export const acknowledgeAlert = async (alertId: number): Promise<void> => {
  await api.patch(`/alerts/${alertId}/ack`);
};

export const resetSession = async (): Promise<void> => {
  await api.post("/session/reset");
};