import { useState, useEffect } from "react";
import { usePatients, useVitals, useAlerts } from "../hooks/useVitals";
import PatientCard from "./PatientCard";
import AlertPanel from "./AlertPanel";
import VitalsChart from "./VitalsChart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

// ── Helpers ──────────────────────────────────────────────────────────────────

function getRisk(score: number) {
  if (score >= 7)
    return {
      label: "CRITICAL",
      text: "text-rose-600",
      bg: "bg-rose-50",
      badge: "bg-rose-100 text-rose-700",
    };
  if (score >= 5)
    return {
      label: "HIGH",
      text: "text-amber-600",
      bg: "bg-amber-50",
      badge: "bg-amber-100 text-amber-700",
    };
  if (score >= 1)
    return {
      label: "LOW-MED",
      text: "text-emerald-600",
      bg: "bg-emerald-50",
      badge: "bg-emerald-100 text-emerald-700",
    };
  return {
    label: "NORMAL",
    text: "text-sky-600",
    bg: "bg-sky-50",
    badge: "bg-sky-100 text-sky-700",
  };
}

function getRecommendation(score: number) {
  if (score >= 7)
    return "Urgent clinical review required. Escalate immediately.";
  if (score >= 5) return "Urgent review by a clinician within 30 minutes.";
  if (score >= 1) return "Increased frequency of monitoring. Ward-based care.";
  return "Routine monitoring. Patient stable.";
}

const AVATAR_COLORS = [
  "bg-violet-100 text-violet-600",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
];

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// ── NEWS2 Ring ────────────────────────────────────────────────────────────────

function News2Ring({ score }: { score: number }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.min(score / 12, 1));
  const stroke =
    score >= 7
      ? "#f43f5e"
      : score >= 5
        ? "#f59e0b"
        : score >= 1
          ? "#10b981"
          : "#38bdf8";
  const risk = getRisk(score);
  return (
    <div className="relative w-24 h-24 mx-auto">
      <svg width="96" height="96" className="-rotate-90">
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke="#f3f4f6"
          strokeWidth="7"
        />
        <circle
          cx="48"
          cy="48"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="7"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={"text-xl font-extrabold " + risk.text}>{score}</span>
        <span className="text-[9px] text-gray-400 leading-none">NEWS2</span>
      </div>
    </div>
  );
}

// ── Nav ───────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { icon: "⊞", label: "Dashboard" },
  { icon: "📥", label: "Alerts" },
  { icon: "👤", label: "Patients" },
  { icon: "📋", label: "Vitals" },
  { icon: "🏥", label: "Wards" },
];

// ── Dashboard ─────────────────────────────────────────────────────────────────

export default function Dashboard() {
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(
    null,
  );
  const [activeNav, setActiveNav] = useState("Dashboard");
  const { patients, loading: pLoading } = usePatients();
  const { vitals, latest } = useVitals(selectedPatientId);
  const { alerts, refetch: refetchAlerts } = useAlerts();

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? null;
  const score = latest?.news2_score ?? 0;
  const risk = getRisk(score);

  useEffect(() => {
    if (!selectedPatientId && patients.length > 0)
      setSelectedPatientId(patients[0].id);
  }, [patients, selectedPatientId]);

  if (pLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 text-gray-400 text-sm">
        Loading VitalWatch...
      </div>
    );
  }

  const chartData = vitals
    .slice(-9)
    .map((v, i) => ({ t: i + 1, score: v.news2_score }));

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 font-sans">
      {/* ── Left Sidebar ────────────────────────────────────────────────── */}
      <aside className="w-56 bg-white flex flex-col shrink-0 border-r border-gray-100 shadow-sm">
        {/* Logo */}
        <div className="px-5 py-5 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-violet-600 flex items-center justify-center text-white font-bold text-sm">
            ♥
          </div>
          <span className="text-base font-extrabold text-gray-800">
            VitalWatch
          </span>
        </div>

        {/* Nav */}
        <div className="px-4 mt-1">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
            Overview
          </p>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              onClick={() => setActiveNav(item.label)}
              className={
                "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium mb-0.5 transition-colors cursor-pointer border-0 " +
                (activeNav === item.label
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-gray-500 hover:bg-gray-50 bg-transparent")
              }
            >
              <span className="text-base leading-none">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Patients list */}
        <div className="px-4 mt-5">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
            Patients
          </p>
        </div>
        <div className="flex-1 overflow-y-auto pb-2">
          {patients.map((p) => (
            <PatientCard
              key={p.id}
              patient={p}
              latest={p.id === selectedPatientId ? latest : null}
              selected={p.id === selectedPatientId}
              onClick={() => setSelectedPatientId(p.id)}
            />
          ))}
        </div>

        {/* Settings / Logout */}
        <div className="px-4 py-4 border-t border-gray-100">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
            Settings
          </p>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer border-0 bg-transparent">
            <span>⚙</span> Settings
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer border-0 bg-transparent">
            <span>↩</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center gap-4 shrink-0">
          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
              🔍
            </span>
            <input
              type="text"
              placeholder="Search patients, wards..."
              className="w-full bg-gray-50 rounded-xl pl-9 pr-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none border border-transparent focus:border-violet-300"
            />
          </div>
          <button className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors border-0 cursor-pointer">
            ✉
          </button>
          <button className="relative w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors border-0 cursor-pointer">
            🔔
            {alerts.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                {alerts.length}
              </span>
            )}
          </button>
          <div className="flex items-center gap-2.5 pl-3 border-l border-gray-100">
            <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-xs font-bold text-violet-600 shrink-0">
              Dr
            </div>
            <div>
              <div className="text-sm font-semibold text-gray-700 leading-tight">
                Dr. Admin
              </div>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                <span className="text-[10px] text-gray-400">Live</span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* ── Dashboard View ────────────────────────────────────────── */}
          {activeNav === "Dashboard" && (
            <>
              {/* Hero Banner */}
              <div className="relative bg-gradient-to-r from-violet-600 to-indigo-500 rounded-2xl p-7 text-white overflow-hidden shrink-0">
                <div className="relative z-10 max-w-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-violet-200 mb-2">
                    ICU MONITORING
                  </p>
                  <h1 className="text-2xl font-extrabold leading-tight mb-5">
                    Real-Time Patient Vitals at a Glance
                  </h1>
                  <button className="flex items-center gap-2 bg-black/20 hover:bg-black/30 transition-colors px-5 py-2.5 rounded-full text-sm font-semibold border-0 cursor-pointer text-white">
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
                  },
                  {
                    label: "Total Patients",
                    value: patients.length,
                    sub: "Being monitored",
                    icon: "👥",
                    iconBg: "bg-violet-100",
                    accent: "text-violet-600",
                  },
                  {
                    label: "NEWS2 Score",
                    value: score,
                    sub: selectedPatient?.name ?? "Select a patient",
                    icon: "📈",
                    iconBg: "bg-emerald-100",
                    accent: "text-emerald-600",
                  },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="bg-white rounded-2xl shadow-sm px-5 py-4 flex items-center gap-4"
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
                        className={
                          "text-2xl font-extrabold leading-tight " + c.accent
                        }
                      >
                        {c.value}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate">
                        {c.sub}
                      </div>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600 border-0 bg-transparent cursor-pointer self-start">
                      ⋯
                    </button>
                  </div>
                ))}
              </div>

              {/* Patient Grid */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-gray-800">
                    Patient Overview
                  </h2>
                  <div className="flex gap-2">
                    <button className="w-8 h-8 rounded-full bg-white shadow-sm text-gray-500 hover:bg-gray-50 flex items-center justify-center font-bold border border-gray-100 cursor-pointer">
                      ‹
                    </button>
                    <button className="w-8 h-8 rounded-full bg-violet-600 text-white shadow-sm hover:bg-violet-700 flex items-center justify-center font-bold border-0 cursor-pointer">
                      ›
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {patients.map((p) => {
                    const isSelected = p.id === selectedPatientId;
                    const pScore = isSelected
                      ? score
                      : alerts
                          .filter((a) => a.patient_id === p.id)
                          .reduce((max, a) => Math.max(max, a.news2_score), 0);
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
                            <div className="text-[10px] text-gray-400">
                              Ward
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live Vitals for Selected Patient */}
              {selectedPatient && latest && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-base font-bold text-gray-800">
                      Live Vitals — {selectedPatient.name}
                    </h2>
                    <span
                      className={
                        "text-[11px] font-bold px-3 py-1 rounded-full " +
                        risk.badge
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
                      {
                        label: "Consciousness",
                        value: latest.avpu,
                        unit: "AVPU",
                        color: "text-indigo-600",
                        bg: "bg-indigo-50",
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
                          <span className="text-xs text-gray-400 ml-1">
                            {v.unit}
                          </span>
                        )}
                      </div>
                    ))}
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
                            : "✓ "}
                      {getRecommendation(score)}
                    </div>
                  </div>
                </div>
              )}

              {/* Vitals Log Table */}
              {selectedPatient && vitals.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                    <h2 className="text-sm font-bold text-gray-800">
                      Vitals Log
                    </h2>
                    <button className="text-xs font-semibold text-violet-600 hover:underline border-0 bg-transparent cursor-pointer">
                      See all
                    </button>
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-50">
                        <th className="px-5 py-3 text-left">Mentor</th>
                        <th className="px-4 py-3 text-left">Type</th>
                        <th className="px-4 py-3 text-left">Desc</th>
                        <th className="px-4 py-3 text-left">Action</th>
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
                                        selectedPatient.id %
                                          AVATAR_COLORS.length
                                      ]
                                    }
                                  >
                                    {initials(selectedPatient.name)}
                                  </div>
                                  <div>
                                    <div className="text-xs font-semibold text-gray-700">
                                      {selectedPatient.name}
                                    </div>
                                    <div className="text-[10px] text-gray-400">
                                      {new Date(v.recorded_at).toLocaleString()}
                                    </div>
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
                                HR {v.pulse} · SpO₂ {v.spo2}% · BP{" "}
                                {v.systolic_bp} · Temp {v.temperature}°C
                              </td>
                              <td className="px-4 py-3">
                                <button className="w-7 h-7 rounded-full bg-violet-100 text-violet-600 flex items-center justify-center text-sm font-bold hover:bg-violet-200 transition-colors border-0 cursor-pointer">
                                  ›
                                </button>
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

          {/* ── Alerts View ───────────────────────────────────────────── */}
          {activeNav === "Alerts" && (
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-extrabold text-gray-800">
                All Alerts
              </h2>
              {alerts.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
                  No active alerts
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {alerts.map((a) => {
                    const pat = patients.find((p) => p.id === a.patient_id);
                    const r = getRisk(a.news2_score);
                    return (
                      <div
                        key={a.id}
                        className={
                          "bg-white rounded-2xl shadow-sm p-5 border-l-4 " +
                          (a.news2_score >= 7
                            ? "border-rose-500"
                            : a.news2_score >= 5
                              ? "border-amber-400"
                              : "border-emerald-400")
                        }
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span
                                className={
                                  "text-[10px] font-bold px-2.5 py-0.5 rounded-full " +
                                  r.badge
                                }
                              >
                                {r.label}
                              </span>
                              <span className="text-xs text-gray-400">
                                {new Date(a.sent_at).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-sm font-semibold text-gray-800">
                              {pat?.name ?? `Patient #${a.patient_id}`}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {pat?.ward} · {pat?.patient_condition}
                            </div>
                            <div className="text-sm text-gray-600 mt-2">
                              {a.message}
                            </div>
                          </div>
                          <div className="text-center shrink-0">
                            <div
                              className={"text-2xl font-extrabold " + r.text}
                            >
                              {a.news2_score}
                            </div>
                            <div className="text-[9px] text-gray-400">
                              NEWS2
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Patients View ─────────────────────────────────────────── */}
          {activeNav === "Patients" && (
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-extrabold text-gray-800">
                All Patients
              </h2>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                      <th className="px-5 py-3 text-left">Patient</th>
                      <th className="px-4 py-3 text-left">Age</th>
                      <th className="px-4 py-3 text-left">Ward</th>
                      <th className="px-4 py-3 text-left">Condition</th>
                      <th className="px-4 py-3 text-left">Doctor Email</th>
                      <th className="px-4 py-3 text-left">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patients.map((p) => {
                      const pScore =
                        p.id === selectedPatientId
                          ? score
                          : alerts
                              .filter((a) => a.patient_id === p.id)
                              .reduce(
                                (max, a) => Math.max(max, a.news2_score),
                                0,
                              );
                      const pRisk = getRisk(pScore);
                      const ci = p.id % AVATAR_COLORS.length;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => {
                            setSelectedPatientId(p.id);
                            setActiveNav("Dashboard");
                          }}
                          className="border-b border-gray-50 hover:bg-violet-50 transition-colors cursor-pointer"
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div
                                className={
                                  "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                                  AVATAR_COLORS[ci]
                                }
                              >
                                {initials(p.name)}
                              </div>
                              <span className="text-sm font-semibold text-gray-800">
                                {p.name}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {p.age}y
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {p.ward}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {p.patient_condition}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-500">
                            {p.doctor_email}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={
                                "text-[10px] font-bold px-2.5 py-0.5 rounded-full " +
                                pRisk.badge
                              }
                            >
                              {pRisk.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── Vitals View ───────────────────────────────────────────── */}
          {activeNav === "Vitals" && !selectedPatient && (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
              Select a patient from the sidebar to view vitals.
            </div>
          )}
          {activeNav === "Vitals" && selectedPatient && (
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-extrabold text-gray-800">
                Vitals — {selectedPatient.name}
              </h2>
              {latest && (
                <div className="grid grid-cols-3 gap-3">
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
                    {
                      label: "Consciousness",
                      value: latest.avpu,
                      unit: "AVPU",
                      color: "text-indigo-600",
                      bg: "bg-indigo-50",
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
                        <span className="text-xs text-gray-400 ml-1">
                          {v.unit}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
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
                <VitalsChart
                  vitals={vitals}
                  dataKey="temperature"
                  color="#f59e0b"
                  label="Temperature"
                  unit="°C"
                />
              </div>
            </div>
          )}

          {/* ── Wards View ────────────────────────────────────────────── */}
          {activeNav === "Wards" && (
            <div className="flex flex-col gap-4">
              <h2 className="text-xl font-extrabold text-gray-800">Wards</h2>
              {Array.from(new Set(patients.map((p) => p.ward))).map((ward) => {
                const wardPatients = patients.filter((p) => p.ward === ward);
                return (
                  <div
                    key={ward}
                    className="bg-white rounded-2xl shadow-sm p-5"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-gray-800">
                        {ward}
                      </h3>
                      <span className="text-xs text-gray-400">
                        {wardPatients.length} patient
                        {wardPatients.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {wardPatients.map((p) => {
                        const pScore =
                          p.id === selectedPatientId
                            ? score
                            : alerts
                                .filter((a) => a.patient_id === p.id)
                                .reduce(
                                  (max, a) => Math.max(max, a.news2_score),
                                  0,
                                );
                        const pRisk = getRisk(pScore);
                        const ci = p.id % AVATAR_COLORS.length;
                        return (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedPatientId(p.id);
                              setActiveNav("Dashboard");
                            }}
                            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-violet-50 cursor-pointer transition-colors"
                          >
                            <div
                              className={
                                "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                                AVATAR_COLORS[ci]
                              }
                            >
                              {initials(p.name)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-semibold text-gray-700 truncate">
                                {p.name}
                              </div>
                              <div className="text-[10px] text-gray-400">
                                {p.age}y · {p.patient_condition}
                              </div>
                            </div>
                            <span
                              className={
                                "text-[9px] font-bold px-1.5 py-0.5 rounded-full " +
                                pRisk.badge
                              }
                            >
                              {pRisk.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Right Panel ─────────────────────────────────────────────────── */}
      <aside className="w-72 bg-white border-l border-gray-100 flex flex-col overflow-hidden shadow-sm">
        <div className="px-5 pt-5 pb-2 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-gray-800">Statistic</h3>
          <button className="text-gray-400 hover:text-gray-600 border-0 bg-transparent cursor-pointer text-lg leading-none">
            ⋯
          </button>
        </div>

        {/* NEWS2 ring */}
        <div className="px-5 pb-4 flex flex-col items-center shrink-0">
          <News2Ring score={score} />
          <div className="mt-3 text-center">
            <div className="text-sm font-bold text-gray-800">
              {selectedPatient
                ? `Monitoring: ${selectedPatient.name}`
                : "No patient selected"}{" "}
              {score >= 7 ? "🔴" : score >= 5 ? "🟠" : score >= 1 ? "🟡" : "🟢"}
            </div>
            <div className="text-[11px] text-gray-400 mt-0.5">
              {selectedPatient
                ? `${selectedPatient.ward} · ${selectedPatient.patient_condition}`
                : "Select a patient from the sidebar"}
            </div>
          </div>
        </div>

        {/* NEWS2 bar chart */}
        {chartData.length > 0 && (
          <div className="mx-4 mb-4 shrink-0 bg-gray-50 rounded-2xl p-4">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              NEWS2 Trend
            </div>
            <ResponsiveContainer width="100%" height={80}>
              <BarChart data={chartData} barSize={8}>
                <XAxis dataKey="t" hide />
                <YAxis hide domain={[0, 12]} />
                <Tooltip
                  contentStyle={{
                    fontSize: 10,
                    borderRadius: 8,
                    border: "none",
                    boxShadow: "0 2px 8px #0001",
                    background: "#fff",
                  }}
                  formatter={(v: number | undefined) => [v ?? 0, "NEWS2"]}
                />
                <Bar dataKey="score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <div className="flex justify-between text-[9px] text-gray-400 mt-1">
              <span>Earliest</span>
              <span>Latest</span>
            </div>
          </div>
        )}

        {/* Active alerts */}
        <div className="px-5 pb-2 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-gray-800">Active Alerts</h3>
          <button className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center text-sm border-0 cursor-pointer font-bold leading-none">
            +
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <AlertPanel alerts={alerts} onAck={refetchAlerts} />
        </div>
        <div className="px-5 py-4 shrink-0">
          <button className="w-full py-2.5 rounded-xl bg-gray-50 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors border-0 cursor-pointer">
            See All Alerts
          </button>
        </div>
      </aside>
    </div>
  );
}
