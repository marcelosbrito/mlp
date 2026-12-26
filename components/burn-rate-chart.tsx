"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChartTheme } from "@/lib/chart-theme";

interface HourData {
  month: string;
  committed: number;
  actual: number;
}

/**
 * Burn rate chart — cumulative planned vs. actual hours over time.
 */
export function BurnRateChart({ hoursByMonth }: { hoursByMonth: HourData[] }) {
  const theme = useChartTheme();
  if (hoursByMonth.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Burn Rate Trend</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={hoursByMonth} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} style={{ fontFeatureSettings: '"tnum"' }} />
            <YAxis fontSize={12} tickLine={false} axisLine={false} style={{ fontFeatureSettings: '"tnum"' }} />
            <Tooltip
              cursor={{ fill: theme.tooltipCursor }}
              contentStyle={{ backgroundColor: theme.tooltipBg, border: `1px solid ${theme.tooltipBorder}`, borderRadius: "6px" }}
              labelStyle={{ fontWeight: 600 }}
            />
            <Legend />
            <Bar dataKey="committed" name="Committed Hours" fill={theme.primaryBaseline} radius={[4, 4, 0, 0]} />
            <Bar dataKey="actual" name="Actual Hours" fill={theme.secondaryActual} opacity={0.7} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
