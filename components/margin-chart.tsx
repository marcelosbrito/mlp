"use client";

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChartTheme } from "@/lib/chart-theme";

interface MarginData {
  month: string;
  marginPct: number | null;
}

/**
 * Gross margin trend chart.
 */
export function MarginChart({ data }: { data: MarginData[] }) {
  const theme = useChartTheme();
  if (data.length === 0) return null;

  const validData = data.filter((d) => d.marginPct != null);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Gross Margin Trend</CardTitle>
      </CardHeader>
      <CardContent>
        {validData.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No margin data available yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} style={{ fontFeatureSettings: '"tnum"' }} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} domain={["dataMin - 5", "dataMax + 5"]} style={{ fontFeatureSettings: '"tnum"' }} />
              <Tooltip
                cursor={{ fill: theme.tooltipCursor }}
                contentStyle={{ backgroundColor: theme.tooltipBg, border: `1px solid ${theme.tooltipBorder}`, borderRadius: "6px" }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Legend />
              <Line type="monotone" dataKey="marginPct" name="Margin %" stroke={theme.secondaryActual} strokeWidth={2} dot={{ fill: theme.secondaryActual }} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
