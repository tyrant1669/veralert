export function getRisk(score: number) {
  if (score >= 7)
    return {
      label: "CRITICAL",
      text: "text-rose-600",
      bg: "bg-rose-50",
      badge: "bg-rose-100 text-rose-700",
      border: "border-rose-400",
    };
  if (score >= 5)
    return {
      label: "HIGH",
      text: "text-amber-600",
      bg: "bg-amber-50",
      badge: "bg-amber-100 text-amber-700",
      border: "border-amber-400",
    };
  if (score >= 1)
    return {
      label: "LOW-MED",
      text: "text-emerald-600",
      bg: "bg-emerald-50",
      badge: "bg-emerald-100 text-emerald-700",
      border: "border-emerald-400",
    };
  return {
    label: "NORMAL",
    text: "text-sky-600",
    bg: "bg-sky-50",
    badge: "bg-sky-100 text-sky-700",
    border: "border-sky-300",
  };
}

export function getRecommendation(score: number) {
  if (score >= 7) return "Urgent clinical review required. Escalate immediately.";
  if (score >= 5) return "Urgent review by a clinician within 30 minutes.";
  if (score >= 1) return "Increased frequency of monitoring. Ward-based care.";
  return "Routine monitoring. Patient stable.";
}

export const AVATAR_COLORS = [
  "bg-violet-100 text-violet-600",
  "bg-rose-100 text-rose-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
];

export function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function timeAgo(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 10) return "just now";
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export function patientScore(
  patientId: number,
  selectedPatientId: number | null,
  currentScore: number,
  alerts: { patient_id: number; news2_score: number }[],
): number {
  if (patientId === selectedPatientId) return currentScore;
  return alerts
    .filter((a) => a.patient_id === patientId)
    .reduce((max, a) => Math.max(max, a.news2_score), 0);
}
