import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { getRisk, AVATAR_COLORS, initials } from "../utils/helpers";

export default function WardsPage() {
  const navigate = useNavigate();
  const { patients, setSelectedPatientId, latestVitalsMap } = useAppContext();

  const wards = Array.from(new Set(patients.map((p) => p.ward)));

  function wardStats(wardName: string) {
    const wp = patients.filter((p) => p.ward === wardName);
    const scores = wp.map((p) => latestVitalsMap[p.id]?.news2_score ?? 0);
    const critical = scores.filter((s) => s >= 7).length;
    const high = scores.filter((s) => s >= 5 && s < 7).length;
    const maxScore = Math.max(0, ...scores);
    return { patients: wp, critical, high, maxScore };
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">Wards</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          {wards.length} ward{wards.length !== 1 ? "s" : ""} monitored
        </p>
      </div>

      {/* Ward summary badges */}
      <div className="grid grid-cols-3 gap-4">
        {wards.map((ward) => {
          const { patients: wp, critical, high, maxScore } = wardStats(ward);
          const r = getRisk(maxScore);
          return (
            <div
              key={ward}
              className={
                "rounded-2xl p-4 border-l-4 bg-white shadow-sm " +
                (critical > 0
                  ? "border-rose-400"
                  : high > 0
                    ? "border-amber-400"
                    : "border-sky-300")
              }
            >
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm font-bold text-gray-800">{ward}</div>
                <span
                  className={
                    "text-[9px] font-bold px-2 py-0.5 rounded-full " + r.badge
                  }
                >
                  {r.label}
                </span>
              </div>
              <div className="text-[11px] text-gray-400">
                {wp.length} patient{wp.length !== 1 ? "s" : ""}
                {critical > 0 && (
                  <span className="ml-2 text-rose-600 font-semibold">
                    · {critical} critical
                  </span>
                )}
                {high > 0 && (
                  <span className="ml-2 text-amber-600 font-semibold">
                    · {high} high
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ward Cards */}
      {wards.map((ward) => {
        const { patients: wp } = wardStats(ward);
        return (
          <div key={ward} className="bg-white rounded-2xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-800">{ward}</h3>
              <span className="text-xs text-gray-400">
                {wp.length} patient{wp.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {wp.map((p) => {
                const pScore = latestVitalsMap[p.id]?.news2_score ?? 0;
                const pRisk = getRisk(pScore);
                const ci = p.id % AVATAR_COLORS.length;
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setSelectedPatientId(p.id);
                      navigate("/");
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-violet-50 cursor-pointer transition-colors"
                  >
                    <div
                      className={
                        "w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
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
                      <div className="flex items-center gap-1 mt-0.5">
                        <span
                          className={
                            "text-[9px] font-bold px-1.5 py-0.5 rounded-full " +
                            pRisk.badge
                          }
                        >
                          {pRisk.label}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          NEWS2: {pScore}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
