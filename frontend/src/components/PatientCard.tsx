import type { Patient, Vitals } from "../types";

interface Props {
  patient: Patient;
  latest: Vitals | null;
  selected: boolean;
  onClick: () => void;
}

const AVATAR_COLORS = [
  "bg-teal-100 text-[#5B9C9D]",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
];

function getRiskDot(score: number) {
  if (score >= 7) return "bg-rose-500";
  if (score >= 5) return "bg-amber-400";
  if (score >= 1) return "bg-emerald-400";
  return "bg-sky-400";
}

export default function PatientCard({
  patient,
  latest,
  selected,
  onClick,
}: Props) {
  const score = latest?.news2_score ?? 0;
  const dotColor = getRiskDot(score);
  const colorClass = AVATAR_COLORS[patient.id % AVATAR_COLORS.length];
  const initials = patient.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      onClick={onClick}
      className={
        "flex items-center gap-3 mx-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors " +
        (selected ? "bg-[#5B9C9D]/20" : "hover:bg-[#2e1620]")
      }
    >
      <div
        className={
          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 " +
          colorClass
        }
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <div
          className={
            "text-sm font-medium truncate " +
            (selected ? "text-[#5B9C9D]" : "text-gray-300")
          }
        >
          {patient.name}
        </div>
        <div className="text-[11px] text-gray-400">
          {patient.age}y · {patient.ward}
        </div>
      </div>
      {latest && (
        <div
          className={"w-2 h-2 rounded-full shrink-0 " + dotColor}
          title={`NEWS2: ${score}`}
        />
      )}
    </div>
  );
}
