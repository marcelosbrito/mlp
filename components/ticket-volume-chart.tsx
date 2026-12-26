"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useChartTheme } from "@/lib/chart-theme";

interface TicketData {
  month: string;
  total: number;
  breaches: number;
}

/**
 * Ticket volume vs SLA breach chart.
 */
export function TicketVolumeChart({ data }: { data: TicketData[] }) {
  const theme = useChartTheme();
  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Ticket Volume vs SLA Breaches</CardTitle>
      </CardHeader>
      <CardContent>
        {data.every((d) => d.total === 0) ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No ticket data available yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} style={{ fontFeatureSettings: '"tnum"' }} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} style={{ fontFeatureSettings: '"tnum"' }} />
              <Tooltip
                cursor={{ fill: theme.tooltipCursor }}
                contentStyle={{ backgroundColor: theme.tooltipBg, border: `1px solid ${theme.tooltipBorder}`, borderRadius: "6px" }}
                labelStyle={{ fontWeight: 600 }}
              />
              <Legend />
              <Bar dataKey="total" name="Total Tickets" fill={theme.primaryBaseline} opacity={0.5} radius={[4, 4, 0, 0]} />
              <Bar dataKey="breaches" name="SLA Breaches" fill={theme.riskAlert} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
