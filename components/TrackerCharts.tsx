"use client";

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export interface WeekRow { week: string; indexed: number; clicks: number; pruned: number; kept: number }

export default function TrackerCharts({ data, kind }: { data: WeekRow[]; kind: "indexed" | "clicks" | "pruned" }) {
  const tip = { background: "#FFFFFF", border: "1px solid #E3D9C2", borderRadius: 12, color: "#1F2A22" };
  const axis = { fill: "#4A6584", fontSize: 12 };
  if (kind === "indexed") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,42,34,.12)" />
          <XAxis dataKey="week" tick={axis} />
          <YAxis tick={axis} domain={["auto", "auto"]} />
          <Tooltip contentStyle={tip} />
          <Line type="monotone" dataKey="indexed" stroke="#1E4D38" strokeWidth={3} dot={{ fill: "#1E4D38" }} name="Indexed pages" />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  if (kind === "clicks") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,42,34,.12)" />
          <XAxis dataKey="week" tick={axis} />
          <YAxis tick={axis} domain={["auto", "auto"]} />
          <Tooltip contentStyle={tip} />
          <Line type="monotone" dataKey="clicks" stroke="#10b981" strokeWidth={3} dot={{ fill: "#10b981" }} name="Weekly clicks" />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(31,42,34,.12)" />
        <XAxis dataKey="week" tick={axis} />
        <YAxis tick={axis} allowDecimals={false} />
        <Tooltip contentStyle={tip} />
        <Bar dataKey="pruned" fill="#0ea5e9" radius={[6, 6, 0, 0]} name="Pages pruned" />
        <Bar dataKey="kept" fill="#10b981" radius={[6, 6, 0, 0]} name="Products kept/enriched" />
      </BarChart>
    </ResponsiveContainer>
  );
}
