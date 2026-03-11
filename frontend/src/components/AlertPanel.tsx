import type { PatientAlert } from "../types";
import { acknowledgeAlert } from "../api/client";

interface Props {
  alerts: PatientAlert[];
  onAck: () => void;
}

export default function AlertPanel({ alerts, onAck }: Props) {
  const handleAck = async (id: number) => {
    await acknowledgeAlert(id);
    onAck();
  };

  if (alerts.length === 0) {
    return (
      <div className="px-4 py-5 text-center">
        <p className="text-xs text-gray-400">No active alerts</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className="flex items-start gap-3 px-4 py-3 hover:bg-[#1f4748] transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-sm shrink-0 mt-0.5">
            ⚠
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-gray-200">
              {alert.patient_name ?? `Patient #${alert.patient_id}`}
            </div>
            <div className="text-xs text-gray-400 leading-snug mt-0.5 line-clamp-2">
              {alert.message}
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-[10px] text-gray-400">
                {new Date(alert.sent_at).toLocaleTimeString()}
              </span>
              <button
                onClick={() => handleAck(alert.id)}
                className="text-[10px] font-semibold text-[#5B9C9D] border border-teal-400 rounded-lg px-2.5 py-0.5 hover:bg-[#5B9C9D]/10 transition-colors cursor-pointer bg-transparent"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
