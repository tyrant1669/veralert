import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import VitalsChart from "../components/VitalsChart";
import {
  getRisk,
  getRecommendation,
  AVATAR_COLORS,
  initials,
  timeAgo,
} from "../utils/helpers";
import { postVitals } from "../api/client";

export default function DashboardPage() {
  const navigate = useNavigate();
  const {
    patients,
    selectedPatientId,
    setSelectedPatientId,
    selectedPatient,
    vitals,
    latest,
    alerts,
    score,
    latestVitalsMap,
  } = useAppContext();

  const risk = getRisk(score);
  const [avpuUpdating, setAvpuUpdating] = useState(false);
  const [lastUpdatedStr, setLastUpdatedStr] = useState("");

  // Update "last updated" string every second
  useEffect(() => {
    function update() {
      if (latest?.recorded_at) {
        setLastUpdatedStr(timeAgo(latest.recorded_at));
      }
    }
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [latest?.recorded_at]);

  async function handleAvpu(avpu: "A" | "V" | "P" | "U") {
    if (!selectedPatientId || !latest) return;
    setAvpuUpdating(true);
    try {
      await postVitals(selectedPatientId, {
        pulse: latest.pulse,
        spo2: latest.spo2,
        systolic_bp: latest.systolic_bp,
        respiratory_rate: latest.respiratory_rate,
        temperature: latest.temperature,
        avpu,
      });
    } finally {
      setAvpuUpdating(false);
    }
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-violet-600 to-indigo-500 rounded-2xl p-7 text-white overflow-hidden shrink-0">
        <div className="relative z-10 max-w-sm">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-200 mb-2">
            ICU MONITORING
          </p>
          <h1 className="text-2xl font-extrabold leading-tight mb-2">
            Real-Time Patient Vitals at a Glance
          </h1>
          <p className="text-violet-200 text-xs mb-5">
            {alerts.length} active alert{alerts.length !== 1 ? "s" : ""} ·{" "}
            {patients.length} patient{patients.length !== 1 ? "s" : ""}{" "}
            monitored · Highest NEWS2:{" "}
            {Math.max(
              0,
              ...Object.values(latestVitalsMap)
                .filter(Boolean)
                .map((v) => v!.news2_score),
            )}
          </p>
          <button
            onClick={() => navigate("/patients")}
            className="flex items-center gap-2 bg-black/20 hover:bg-black/30 transition-colors px-5 py-2.5 rounded-full text-sm font-semibold border-0 cursor-pointer text-white"
          >
            View Patients
            <span className="w-6 h-6 bg-white text-violet-700 rounded-full flex items-center justify-center text-xs font-bold leading-none">
              ›
            </span>
          </button>
        </div>
        <div className="absolute right-10 top-1/2 -translate-y-1/2 text-9xl opacity-20 select-none pointer-events-none">
          ✦
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Active Alerts",
            value: alerts.length,
            sub: "Require attention",
            icon: "🚨",
            iconBg: "bg-rose-100",
            accent: "text-rose-600",
            onClick: () => navigate("/alerts"),
          },
          {
            label: "Total Patients",
            value: patients.length,
            sub: "Being monitored",
            icon: "👥",
            iconBg: "bg-violet-100",
            accent: "text-violet-600",
            onClick: () => navigate("/patients"),
          },
          {
            label: "Highest NEWS2",
            value: Math.max(
              0,
              ...Object.values(latestVitalsMap)
                .filter(Boolean)
                .map((v) => v!.news2_score),
            ),
            sub: "Across all patients",
            icon: "📈",
            iconBg: "bg-emerald-100",
            accent: "text-emerald-600",
            onClick: undefined,
          },
        ].map((c) => (
          <div
            key={c.label}
            onClick={c.onClick}
            className={
              "bg-white rounded-2xl shadow-sm px-5 py-4 flex items-center gap-4 " +
              (c.onClick
                ? "cursor-pointer hover:shadow-md transition-shadow"
                : "")
            }
          >
            <div
              className={
                "w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0 " +
                c.iconBg
              }
            >
              {c.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">
                {c.label}
              </div>
              <div
                className={"text-2xl font-extrabold leading-tight " + c.accent}
              >
                {c.value}
              </div>
              <div className="text-[11px] text-gray-400 truncate">{c.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Patient Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-800">
            Patient Overview
          </h2>
          <button
            onClick={() => navigate("/patients")}
            className="text-xs font-semibold text-violet-600 hover:underline border-0 bg-transparent cursor-pointer"
          >
            Manage →
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {patients.map((p) => {
            const isSelected = p.id === selectedPatientId;
            const pScore = latestVitalsMap[p.id]?.news2_score ?? 0;
            const pRisk = getRisk(pScore);
            const ci = p.id % AVATAR_COLORS.length;
            return (
              <div
                key={p.id}
                onClick={() => setSelectedPatientId(p.id)}
                className={
                  "bg-white rounded-2xl shadow-sm p-5 cursor-pointer transition-all " +
                  (isSelected
                    ? "ring-2 ring-violet-500 ring-offset-1"
                    : "hover:shadow-md")
                }
              >
                <div
                  className={
                    "w-full h-24 rounded-xl flex items-center justify-center mb-4 " +
                    AVATAR_COLORS[ci]
                  }
                >
                  <span className="text-3xl font-extrabold opacity-40 select-none">
                    {initials(p.name)}
                  </span>
                </div>
                <span
                  className={
                    "inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mb-2 " +
                    pRisk.badge
                  }
                >
                  {pRisk.label}
                </span>
                <div className="text-sm font-semibold text-gray-800 leading-snug">
                  {p.name}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5 mb-3">
                  {p.patient_condition}
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-gray-50">
                  <div
                    className={
                      "w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 " +
                      AVATAR_COLORS[(ci + 1) % AVATAR_COLORS.length]
                    }
                  >
                    {p.ward.charAt(0)}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-gray-600">
                      {p.ward}
                    </div>
                    <div className="text-[10px] text-gray-400">Ward</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Vitals */}
      {selectedPatient && latest && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-gray-800">
                Live Vitals — {selectedPatient.name}
              </h2>
              {lastUpdatedStr && (
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Last reading: {lastUpdatedStr}
                </p>
              )}
            </div>
            <span
              className={
                "text-[11px] font-bold px-3 py-1 rounded-full " + risk.badge
              }
            >
              {risk.label}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              {
                label: "Heart Rate",
                value: latest.pulse,
                unit: "bpm",
                color: "text-rose-600",
                bg: "bg-rose-50",
              },
              {
                label: "SpO₂",
                value: latest.spo2 + "%",
                unit: "",
                color: "text-sky-600",
                bg: "bg-sky-50",
              },
              {
                label: "Systolic BP",
                value: latest.systolic_bp,
                unit: "mmHg",
                color: "text-violet-600",
                bg: "bg-violet-50",
              },
              {
                label: "Resp. Rate",
                value: latest.respiratory_rate,
                unit: "/min",
                color: "text-emerald-600",
                bg: "bg-emerald-50",
              },
              {
                label: "Temperature",
                value: latest.temperature + "°C",
                unit: "",
                color: "text-amber-600",
                bg: "bg-amber-50",
              },
            ].map((v) => (
              <div key={v.label} className={"rounded-2xl p-4 " + v.bg}>
                <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  {v.label}
                </div>
                <span className={"text-2xl font-extrabold " + v.color}>
                  {v.value}
                </span>
                {v.unit && (
                  <span className="text-xs text-gray-400 ml-1">{v.unit}</span>
                )}
              </div>
            ))}

            {/* AVPU Card */}
            <div className="rounded-2xl p-4 bg-indigo-50">
              <div className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Consciousness (AVPU)
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {(["A", "V", "P", "U"] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => handleAvpu(level)}
                    disabled={avpuUpdating}
                    className={
                      "w-9 h-9 rounded-xl text-sm font-extrabold transition-all border-0 cursor-pointer " +
                      (latest.avpu === level
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-white text-indigo-600 hover:bg-indigo-100")
                    }
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <VitalsChart
              vitals={vitals}
              dataKey="pulse"
              color="#f43f5e"
              label="Heart Rate"
              unit="bpm"
            />
            <VitalsChart
              vitals={vitals}
              dataKey="spo2"
              color="#0ea5e9"
              label="SpO₂"
              unit="%"
            />
            <VitalsChart
              vitals={vitals}
              dataKey="systolic_bp"
              color="#8b5cf6"
              label="Systolic BP"
              unit="mmHg"
            />
            <VitalsChart
              vitals={vitals}
              dataKey="respiratory_rate"
              color="#10b981"
              label="Respiratory Rate"
              unit="/min"
            />
          </div>

          <div className={"rounded-2xl px-5 py-4 " + risk.bg}>
            <div
              className={
                "text-[10px] font-bold uppercase tracking-wider mb-1 " +
                risk.text
              }
            >
              Clinical Recommendation
            </div>
            <div className={"text-sm font-medium " + risk.text}>
              {score >= 7
                ? "🚨 "
                : score >= 5
                  ? "⚠️ "
                  : score >= 1
                    ? "📋 "
                    : "✅ "}
              {getRecommendation(score)}
            </div>
          </div>
        </div>
      )}

      {/* Vitals Log */}
      {selectedPatient && vitals.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
            <h2 className="text-sm font-bold text-gray-800">Vitals Log</h2>
            <button
              onClick={() => navigate("/vitals")}
              className="text-xs font-semibold text-violet-600 hover:underline border-0 bg-transparent cursor-pointer"
            >
              See all
            </button>
          </div>
          <table className="w-full">
            <thead>
              <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-50">
                <th className="px-5 py-3 text-left">Patient</th>
                <th className="px-4 py-3 text-left">Risk</th>
                <th className="px-4 py-3 text-left">Vitals</th>
                <th className="px-4 py-3 text-left">Time</th>
              </tr>
            </thead>
            <tbody>
              {vitals
                .slice(-5)
                .reverse()
                .map((v) => {
                  const r = getRisk(v.news2_score);
                  return (
                    <tr
                      key={v.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={
                              "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                              AVATAR_COLORS[
                                selectedPatient.id % AVATAR_COLORS.length
                              ]
                            }
                          >
                            {initials(selectedPatient.name)}
                          </div>
                          <div className="text-xs font-semibold text-gray-700">
                            {selectedPatient.name}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            "text-[10px] font-bold px-2 py-1 rounded-full " +
                            r.badge
                          }
                        >
                          {r.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        HR {v.pulse} · SpO₂ {v.spo2}% · BP {v.systolic_bp} ·
                        Temp {v.temperature}°C
                      </td>
                      <td className="px-4 py-3 text-[11px] text-gray-400">
                        {new Date(v.recorded_at).toLocaleTimeString()}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
