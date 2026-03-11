import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { getAllAlerts, acknowledgeAlert } from "../api/client";
import type { PatientAlert } from "../types";
import { getRisk } from "../utils/helpers";

type FilterTab = "Unacknowledged" | "All" | "Acknowledged";

export default function AlertsPage() {
  const { alerts: liveAlerts, refetchAlerts, patients } = useAppContext();
  const [tab, setTab] = useState<FilterTab>("Unacknowledged");
  const [allAlerts, setAllAlerts] = useState<PatientAlert[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getAllAlerts()
      .then(setAllAlerts)
      .finally(() => setLoading(false));
  }, [liveAlerts]);

  const displayed =
    tab === "All"
      ? allAlerts
      : tab === "Unacknowledged"
        ? allAlerts.filter((a) => !a.acknowledged)
        : allAlerts.filter((a) => a.acknowledged);

  async function handleAck(id: number) {
    await acknowledgeAlert(id);
    refetchAlerts();
    setAllAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)),
    );
  }

  const criticalToday = allAlerts.filter(
    (a) => a.news2_score >= 7 && isToday(a.sent_at),
  ).length;
  const highToday = allAlerts.filter(
    (a) => a.news2_score >= 5 && a.news2_score < 7 && isToday(a.sent_at),
  ).length;

  const mostAlerted = (() => {
    const counts: Record<string, { name: string; count: number }> = {};
    allAlerts.forEach((a) => {
      const key = String(a.patient_id);
      if (!counts[key]) {
        const name =
          a.patient_name ??
          patients.find((p) => p.id === a.patient_id)?.name ??
          `#${a.patient_id}`;
        counts[key] = { name, count: 0 };
      }
      counts[key].count++;
    });
    return Object.values(counts).sort((a, b) => b.count - a.count)[0];
  })();

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-800">
            Alert Management
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Real-time escalation feed for all monitored patients
          </p>
        </div>
      </div>

      {/* Bottom stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Critical Alerts Today",
            value: criticalToday,
            accent: "text-rose-600",
            bg: "bg-rose-50",
            icon: "🔴",
          },
          {
            label: "High Alerts Today",
            value: highToday,
            accent: "text-amber-600",
            bg: "bg-amber-50",
            icon: "🟡",
          },
          {
            label: "Most Alerted",
            value: mostAlerted?.name ?? "—",
            accent: "text-violet-600",
            bg: "bg-violet-50",
            icon: "👤",
          },
        ].map((s) => (
          <div key={s.label} className={"rounded-2xl p-4 " + s.bg}>
            <div className="flex items-center gap-2 mb-1">
              <span>{s.icon}</span>
              <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">
                {s.label}
              </span>
            </div>
            <div className={"text-xl font-extrabold " + s.accent}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {(["Unacknowledged", "All", "Acknowledged"] as FilterTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={
              "px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors border-0 cursor-pointer " +
              (tab === t
                ? "bg-white text-gray-800 shadow-sm"
                : "text-gray-500 bg-transparent hover:bg-gray-200")
            }
          >
            {t}
            {t === "Unacknowledged" && liveAlerts.length > 0 && (
              <span className="ml-1.5 text-[9px] font-bold bg-rose-500 text-white rounded-full px-1.5 py-0.5">
                {liveAlerts.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Alert table */}
      {loading ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
          Loading...
        </div>
      ) : displayed.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-10 text-center text-gray-400">
          No {tab.toLowerCase()} alerts
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                <th className="px-5 py-3 text-left">Severity</th>
                <th className="px-4 py-3 text-left">Patient</th>
                <th className="px-4 py-3 text-left">Message</th>
                <th className="px-4 py-3 text-left">NEWS2</th>
                <th className="px-4 py-3 text-left">Time</th>
                <th className="px-4 py-3 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map((a) => {
                const r = getRisk(a.news2_score);
                const patName =
                  a.patient_name ??
                  patients.find((p) => p.id === a.patient_id)?.name ??
                  `Patient #${a.patient_id}`;
                return (
                  <tr
                    key={a.id}
                    className={
                      "border-b border-gray-50 transition-colors " +
                      (a.acknowledged ? "opacity-60" : "hover:bg-gray-50")
                    }
                  >
                    <td className="px-5 py-3">
                      <span className="text-xl">
                        {a.news2_score >= 7 ? "🔴" : "🟡"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm font-semibold text-gray-800">
                        {patName}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500 max-w-xs">
                      {a.message}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "text-[10px] font-bold px-2.5 py-0.5 rounded-full " +
                          r.badge
                        }
                      >
                        {a.news2_score}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-gray-400 whitespace-nowrap">
                      {new Date(a.sent_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      {a.acknowledged ? (
                        <span className="text-[10px] text-gray-400 font-medium">
                          Acknowledged
                        </span>
                      ) : (
                        <button
                          onClick={() => handleAck(a.id)}
                          className="text-[10px] font-semibold text-violet-600 border border-violet-200 rounded-lg px-2.5 py-1 hover:bg-violet-50 transition-colors cursor-pointer bg-transparent"
                        >
                          Acknowledge
                        </button>
                      )}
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

function isToday(dateStr: string) {
  const d = new Date(dateStr);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}
