import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { getLatestVitals } from "../api/client";
import type { Vitals } from "../types";
import VitalsChart from "../components/VitalsChart";
import { getRisk } from "../utils/helpers";

export default function VitalsPage() {
  const { patients, selectedPatientId, setSelectedPatientId } = useAppContext();
  const [vitals, setVitals] = useState<Vitals[]>([]);
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState<"today" | "7days" | "all">("all");

  const patientId = selectedPatientId;

  useEffect(() => {
    if (!patientId) return;
    setLoading(true);
    getLatestVitals(patientId, 500)
      .then((data) => setVitals(data.reverse()))
      .finally(() => setLoading(false));
  }, [patientId]);

  const filtered = vitals.filter((v) => {
    const d = new Date(v.recorded_at);
    const now = new Date();
    if (range === "today") {
      return d.toDateString() === now.toDateString();
    }
    if (range === "7days") {
      return now.getTime() - d.getTime() <= 7 * 24 * 3600 * 1000;
    }
    return true;
  });

  function exportCSV() {
    if (filtered.length === 0) return;
    const patient = patients.find((p) => p.id === patientId);
    const headers = [
      "Time",
      "HR (bpm)",
      "SpO2 (%)",
      "BP (mmHg)",
      "RR (/min)",
      "Temp (°C)",
      "AVPU",
      "NEWS2",
    ];
    const rows = filtered.map((v) => [
      new Date(v.recorded_at).toLocaleString(),
      v.pulse,
      v.spo2,
      v.systolic_bp,
      v.respiratory_rate,
      v.temperature,
      v.avpu,
      v.news2_score,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vitals_${patient?.name.replace(/\s+/g, "_") ?? patientId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const latest = filtered[filtered.length - 1] ?? null;

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-gray-800">
            Vitals History
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {filtered.length} readings
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Patient selector */}
          <select
            value={patientId ?? ""}
            onChange={(e) => setSelectedPatientId(Number(e.target.value))}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none focus:border-violet-300 cursor-pointer shadow-sm"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {/* Date range */}
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {(["today", "7days", "all"] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border-0 cursor-pointer " +
                  (range === r
                    ? "bg-white text-gray-800 shadow-sm"
                    : "text-gray-500 bg-transparent hover:bg-gray-200")
                }
              >
                {r === "today" ? "Today" : r === "7days" ? "7 Days" : "All"}
              </button>
            ))}
          </div>
          {/* Export */}
          <button
            onClick={exportCSV}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-semibold border-0 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
          >
            ↓ Export CSV
          </button>
        </div>
      </div>

      {!patientId ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
          Select a patient to view vitals history.
        </div>
      ) : loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
          Loading vitals...
        </div>
      ) : (
        <>
          {/* Charts */}
          {latest && (
            <div className="grid grid-cols-2 gap-4">
              <VitalsChart
                vitals={filtered}
                dataKey="pulse"
                color="#f43f5e"
                label="Heart Rate"
                unit="bpm"
              />
              <VitalsChart
                vitals={filtered}
                dataKey="spo2"
                color="#0ea5e9"
                label="SpO₂"
                unit="%"
              />
              <VitalsChart
                vitals={filtered}
                dataKey="systolic_bp"
                color="#8b5cf6"
                label="Systolic BP"
                unit="mmHg"
              />
              <VitalsChart
                vitals={filtered}
                dataKey="respiratory_rate"
                color="#10b981"
                label="Respiratory Rate"
                unit="/min"
              />
              <VitalsChart
                vitals={filtered}
                dataKey="temperature"
                color="#f59e0b"
                label="Temperature"
                unit="°C"
              />
            </div>
          )}

          {/* Vitals history table */}
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
              No vitals for this range.
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                    <th className="px-5 py-3 text-left">Timestamp</th>
                    <th className="px-4 py-3 text-left">HR</th>
                    <th className="px-4 py-3 text-left">SpO₂</th>
                    <th className="px-4 py-3 text-left">BP</th>
                    <th className="px-4 py-3 text-left">RR</th>
                    <th className="px-4 py-3 text-left">Temp</th>
                    <th className="px-4 py-3 text-left">AVPU</th>
                    <th className="px-4 py-3 text-left">NEWS2</th>
                  </tr>
                </thead>
                <tbody>
                  {[...filtered].reverse().map((v) => {
                    const r = getRisk(v.news2_score);
                    return (
                      <tr
                        key={v.id}
                        className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-5 py-2.5 text-[11px] text-gray-500 whitespace-nowrap">
                          {new Date(v.recorded_at).toLocaleString()}
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-rose-600">
                          {v.pulse}
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-sky-600">
                          {v.spo2}%
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-violet-600">
                          {v.systolic_bp}
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-emerald-600">
                          {v.respiratory_rate}
                        </td>
                        <td className="px-4 py-2.5 text-sm font-semibold text-amber-600">
                          {v.temperature}°C
                        </td>
                        <td className="px-4 py-2.5 text-sm font-bold text-indigo-600">
                          {v.avpu}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={
                              "text-[10px] font-bold px-2 py-0.5 rounded-full " +
                              r.badge
                            }
                          >
                            {v.news2_score}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
