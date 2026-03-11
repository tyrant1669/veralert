import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import PatientCard from "./PatientCard";
import AlertPanel from "./AlertPanel";
import { getRisk, AVATAR_COLORS, initials } from "../utils/helpers";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const NAV_ITEMS = [
  { icon: "⊞", label: "Dashboard", path: "/" },
  { icon: "📥", label: "Alerts", path: "/alerts" },
  { icon: "👤", label: "Patients", path: "/patients" },
  { icon: "📋", label: "Vitals", path: "/vitals" },
  { icon: "🏥", label: "Wards", path: "/wards" },
];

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

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    patients,
    pLoading,
    selectedPatientId,
    setSelectedPatientId,
    selectedPatient,
    vitals,
    alerts,
    refetchAlerts,
    score,
    latestVitalsMap,
  } = useAppContext();

  const chartData = vitals
    .slice(-9)
    .map((v, i) => ({ t: i + 1, score: v.news2_score }));

  if (pLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 text-gray-400 text-sm">
        Loading VitalWatch...
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50 font-sans">
      {/* ── Left Sidebar ─────────────────────────────────────────────── */}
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
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={
                  "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium mb-0.5 transition-colors cursor-pointer border-0 " +
                  (active
                    ? "bg-violet-600 text-white shadow-sm"
                    : "text-gray-500 hover:bg-gray-50 bg-transparent")
                }
              >
                <span className="text-base leading-none">{item.icon}</span>
                {item.label}
                {item.label === "Alerts" && alerts.length > 0 && (
                  <span className="ml-auto text-[9px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                    {alerts.length}
                  </span>
                )}
              </button>
            );
          })}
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
              latest={latestVitalsMap[p.id] ?? null}
              selected={p.id === selectedPatientId}
              onClick={() => {
                setSelectedPatientId(p.id);
                navigate("/");
              }}
            />
          ))}
        </div>

        {/* Settings / Logout */}
        <div className="px-4 py-4 border-t border-gray-100">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
            Settings
          </p>
          <button
            onClick={() => navigate("/settings")}
            className={
              "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer border-0 " +
              (location.pathname === "/settings"
                ? "bg-violet-600 text-white"
                : "text-gray-500 hover:bg-gray-50 bg-transparent")
            }
          >
            <span>⚙</span> Settings
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer border-0 bg-transparent">
            <span>↩</span> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────────────────── */}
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
          <button
            onClick={() => navigate("/alerts")}
            className="relative w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors border-0 cursor-pointer"
          >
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

        {/* Page content via router */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>

      {/* ── Right Stats Panel ─────────────────────────────────────────── */}
      <aside className="w-72 bg-white border-l border-gray-100 flex flex-col overflow-hidden shadow-sm">
        <div className="px-5 pt-5 pb-2 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-gray-800">Statistics</h3>
          <button className="text-gray-400 hover:text-gray-600 border-0 bg-transparent cursor-pointer text-lg leading-none">
            ⋯
          </button>
        </div>

        {/* Quick patient switcher */}
        <div className="px-4 pb-3 shrink-0">
          <select
            value={selectedPatientId ?? ""}
            onChange={(e) => setSelectedPatientId(Number(e.target.value))}
            className="w-full text-xs bg-gray-50 rounded-xl px-3 py-2 text-gray-700 outline-none border border-transparent focus:border-violet-300 cursor-pointer"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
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

        {/* Avatar legend */}
        {patients.length > 0 && (
          <div className="mx-4 mb-4 shrink-0">
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
              All Patients
            </div>
            <div className="flex flex-col gap-1">
              {patients.map((p) => {
                const ci = p.id % AVATAR_COLORS.length;
                const isSelected = p.id === selectedPatientId;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPatientId(p.id)}
                    className={
                      "flex items-center gap-2 px-2 py-1.5 rounded-xl text-left transition-colors border-0 cursor-pointer w-full " +
                      (isSelected
                        ? "bg-violet-50"
                        : "hover:bg-gray-50 bg-transparent")
                    }
                  >
                    <div
                      className={
                        "w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold shrink-0 " +
                        AVATAR_COLORS[ci]
                      }
                    >
                      {initials(p.name)}
                    </div>
                    <span className="text-xs text-gray-700 font-medium truncate">
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active alerts */}
        <div className="px-5 pb-2 flex items-center justify-between shrink-0">
          <h3 className="text-sm font-bold text-gray-800">Active Alerts</h3>
          <button
            onClick={() => navigate("/alerts")}
            className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 flex items-center justify-center text-sm border-0 cursor-pointer font-bold leading-none"
          >
            +
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <AlertPanel alerts={alerts} onAck={refetchAlerts} />
        </div>
        <div className="px-5 py-4 shrink-0">
          <button
            onClick={() => navigate("/alerts")}
            className="w-full py-2.5 rounded-xl bg-gray-50 text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors border-0 cursor-pointer"
          >
            See All Alerts
          </button>
        </div>
      </aside>
    </div>
  );
}
