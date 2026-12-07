import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";

export function DonutChart({ data }: { data: { name: string; value: number; fill: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={2}>
          {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
        </Pie>
        <Tooltip contentStyle={{ background: "#FFFFFF", border: "1px solid #E3D9C2", borderRadius: 12, color: "#1F2A22" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function MiniBarChart({ data }: { data: { name: string; count: number; fill: string }[] }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,42,34,.12)" />
        <XAxis dataKey="name" tick={{ fill: "#4A6584", fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={50} />
        <YAxis tick={{ fill: "#4A6584", fontSize: 12 }} allowDecimals={false} />
        <Tooltip contentStyle={{ background: "#FFFFFF", border: "1px solid #E3D9C2", borderRadius: 12, color: "#1F2A22" }} />
        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
          {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
