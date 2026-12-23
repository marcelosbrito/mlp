"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InsightRow {
  id: string;
  project_name: string;
  anomaly_type: string;
  confidence_score: number;
  description: string;
  suggested_action: string;
}

/**
 * AI Risk Insights page with seeded data and graceful fallback banner.
 */
export default function InsightsPage() {
  const [data, setData] = useState<InsightRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [quotaExhausted, setQuotaExhausted] = useState(false);

  useEffect(() => {
    async function fetchInsights() {
      setLoading(true);
      try {
        const response = await fetch("/api/insights");
        const json = await response.json();

        // API always returns data (real or seeded fallback) — quotaExhausted flag indicates AI provider exhaustion.
        setData(json.insights ?? []);
        setQuotaExhausted(!!json.quotaExhausted);
      } catch {
        // Network error — show empty state with banner
        setQuotaExhausted(true);
        setData([]);
      } finally {
        setLoading(false);
      }
    }

    fetchInsights();
  }, []);

  const confidenceColor = (score: number) =>
    score >= 80 ? "text-red-600" : score >= 70 ? "text-orange-600" : "text-amber-600";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI Risk Insights</h1>
        <p className="text-sm text-muted-foreground">
          Scope creep signals, anomaly detection, and executive mitigation actions
        </p>
      </div>

      {/* Quota Exhaustion Fallback Banner */}
      {quotaExhausted && (
        <div className="rounded-md border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30">
          <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
            ⚠ AI analysis temporarily unavailable — quota exhausted. All free-tier providers returned 429 or 503.
          </p>
        </div>
      )}

      {/* Loading State */}
      {loading && !quotaExhausted && (
        <Card>
          <CardContent className="p-8 text-center">
            <span className="material-symbols-outlined animate-spin text-[2rem] text-muted-foreground">refresh</span>
            <p className="mt-2 text-sm text-muted-foreground">Analyzing project data…</p>
          </CardContent>
        </Card>
      )}

      {/* Insights Cards */}
      {!loading && !quotaExhausted && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((insight, index) => (
            <Card key={`${insight.project_name}-${insight.anomaly_type}-${index}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{insight.project_name}</CardTitle>
                  <Badge variant="secondary" className={`${confidenceColor(insight.confidence_score)} text-xs`}>
                    {insight.confidence_score}% confidence
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className={`text-sm font-medium ${confidenceColor(insight.confidence_score)}`}>
                  {insight.anomaly_type}
                </p>
                <p className="text-sm text-muted-foreground">{insight.description}</p>
                <div className="rounded-md bg-muted/50 p-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Suggested Action</p>
                  <p className="text-sm">{insight.suggested_action}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Empty state when no data */}
      {!loading && !quotaExhausted && data.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-sm text-muted-foreground">No AI insights available. Try refreshing.</p>
            <Button onClick={() => window.location.reload()} className="mt-3" size="sm">
              Refresh Insights
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
