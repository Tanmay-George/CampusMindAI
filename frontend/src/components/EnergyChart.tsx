
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const sampleData = [
  { time: "8 AM", actual: 100, predicted: 95 },
  { time: "10 AM", actual: 140, predicted: 130 },
  { time: "12 PM", actual: 180, predicted: 170 },
  { time: "2 PM", actual: 160, predicted: 155 },
  { time: "4 PM", actual: 120, predicted: 125 },
  { time: "6 PM", actual: 110, predicted: 100 }
];

export default function EnergyChart() {
  return (
    <div className="bg-white rounded-xl p-6 border border-slate-100">
      <h2 className="font-semibold text-lg mb-5">
        Actual vs Predicted Energy
      </h2>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sampleData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="actual"
              stroke="#2563eb"
              strokeWidth={3}
            />

            <Line
              type="monotone"
              dataKey="predicted"
              stroke="#16a34a"
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
