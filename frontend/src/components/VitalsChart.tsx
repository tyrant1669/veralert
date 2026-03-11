import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { Vitals } from "../types";

interface Props {
  vitals: Vitals[];
  dataKey: keyof Vitals;
  color: string;
  label: string;
  unit: string;
}

export default function VitalsChart({
  vitals,
  dataKey,
  color,
  label,
  unit,
}: Props) {
  const data = vitals.map((v) => ({
    time: new Date(v.recorded_at).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
    value: v[dataKey],
  }));

  return (
    <div className="bg-white rounded-2xl shadow-sm px-4 py-4">
      <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3">
        {label}
      </div>
      <ResponsiveContainer width="100%" height={80}>
        <LineChart data={data}>
          <XAxis dataKey="time" hide />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              background: "#ffffff",
              border: "1px solid #f3f4f6",
              borderRadius: 8,
              fontSize: 11,
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
            }}
            labelStyle={{ color: "#9ca3af" }}
            formatter={(value: number | undefined) => [
              `${value ?? ""} ${unit}`,
              label,
            ]}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: color }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
