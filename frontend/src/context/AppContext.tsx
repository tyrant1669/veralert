import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import type { Patient, Vitals, PatientAlert } from "../types";
import {
  usePatients,
  useVitals,
  useAlerts,
  useAllPatientsLatestVitals,
} from "../hooks/useVitals";
import { resetSession } from "../api/client";

interface AppContextValue {
  patients: Patient[];
  pLoading: boolean;
  selectedPatientId: number | null;
  setSelectedPatientId: (id: number | null) => void;
  selectedPatient: Patient | null;
  vitals: Vitals[];
  latest: Vitals | null;
  alerts: PatientAlert[];
  refetchAlerts: () => void;
  score: number;
  latestVitalsMap: Record<number, Vitals | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(
    null,
  );

  // Clear all vitals and alerts whenever the app is opened
  useEffect(() => {
    resetSession();
  }, []);
  const { patients, loading: pLoading } = usePatients();
  const { vitals, latest } = useVitals(selectedPatientId);
  const { alerts, refetch: refetchAlerts } = useAlerts();
  const patientIds = patients.map((p) => p.id);
  const latestVitalsMap = useAllPatientsLatestVitals(patientIds);

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? null;
  // Prefer the polled selected-patient vital (most up-to-date from the chart
  // hook) but fall back to the all-patients map so score is never stale.
  const score =
    latest?.news2_score ??
    latestVitalsMap[selectedPatientId ?? -1]?.news2_score ??
    0;

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0)
      setSelectedPatientId(patients[0].id);
  }, [patients, selectedPatientId]);

  return (
    <AppContext.Provider
      value={{
        patients,
        pLoading,
        selectedPatientId,
        setSelectedPatientId,
        selectedPatient,
        vitals,
        latest,
        alerts,
        refetchAlerts,
        score,
        latestVitalsMap,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
