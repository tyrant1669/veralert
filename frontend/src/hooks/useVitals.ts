import { useState, useEffect, useCallback } from "react";
import type { Vitals, PatientAlert, Patient } from "../types";
import { getLatestVitals, getAlerts, getPatients } from "../api/client";

const POLL_INTERVAL = 5000; // 5 seconds

export function usePatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPatients()
      .then(setPatients)
      .catch(() => setError("Failed to load patients"))
      .finally(() => setLoading(false));
  }, []);

  return { patients, loading, error };
}

export function useVitals(patientId: number | null) {
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVitals = useCallback(async () => {
    if (patientId === null) return;
    try {
      const data = await getLatestVitals(patientId);
      // API returns newest first, reverse for chart order
      setVitals(data.reverse());
    } catch (err) {
      console.error("Failed to fetch vitals:", err);
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => {
    fetchVitals();
    const interval = setInterval(fetchVitals, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchVitals]);

  return { vitals, loading, latest: vitals[vitals.length - 1] ?? null };
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<PatientAlert[]>([]);

  const fetchAlerts = useCallback(async () => {
    try {
      const data = await getAlerts();
      setAlerts(data);
    } catch (err) {
      console.error("Failed to fetch alerts:", err);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchAlerts]);

  return { alerts, refetch: fetchAlerts };
}

/**
 * Polls the most-recent vital for every patient and returns a map of
 * patientId -> latest Vitals (or null if none recorded yet).
 * This ensures all patients show their correct risk level regardless of
 * which patient is currently selected.
 */
export function useAllPatientsLatestVitals(patientIds: number[]): Record<number, Vitals | null> {
  const [vitalsMap, setVitalsMap] = useState<Record<number, Vitals | null>>({});

  const fetchAll = useCallback(async () => {
    if (patientIds.length === 0) return;
    try {
      const results = await Promise.all(
        patientIds.map((id) =>
          getLatestVitals(id, 1)
            .then((data) => ({ id, vital: data[0] ?? null }))
            .catch(() => ({ id, vital: null }))
        )
      );
      setVitalsMap(
        Object.fromEntries(results.map(({ id, vital }) => [id, vital]))
      );
    } catch (err) {
      console.error("Failed to fetch all patient vitals:", err);
    }
  }, [patientIds.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchAll]);

  return vitalsMap;
}