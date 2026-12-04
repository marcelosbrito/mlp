"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Clause {
  id: string;
  clause_text: string;
  response_time_target: string | null;
  resolution_time_target: string | null;
  penalty_rate_pct: number | null;
  status: "extracted" | "confirmed" | "rejected";
}

interface ClauseReviewProps {
  projectId: string;
  clauses: Clause[];
  onRefresh: () => void;
}

export function ClauseReview({ projectId, clauses, onRefresh }: ClauseReviewProps) {
  const [actioning, setActioning] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleConfirm = async (clauseId: string) => {
    setActioning(clauseId);
    try {
      const res = await fetch(`/api/projects/${projectId}/clauses`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clause_id: clauseId, status: "confirmed" }),
      });

      if (!res.ok) throw new Error("Failed to confirm");
      setMessage({ type: "success", text: "Clause confirmed." });
      onRefresh();
    } catch {
      setMessage({ type: "error", text: "Failed to confirm clause." });
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async (clauseId: string) => {
    setActioning(clauseId);
    try {
      const res = await fetch(`/api/projects/${projectId}/clauses`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clause_id: clauseId, status: "rejected" }),
      });

      if (!res.ok) throw new Error("Failed to reject");
      setMessage({ type: "success", text: "Clause rejected." });
      onRefresh();
    } catch {
      setMessage({ type: "error", text: "Failed to reject clause." });
    } finally {
      setActioning(null);
    }
  };

  if (clauses.length === 0) {
    return (
      <Alert>
        <AlertDescription>No clauses extracted yet. Upload a contract PDF and run extraction.</AlertDescription>
      </Alert>
    );
  }

  const pending = clauses.filter((c) => c.status === "extracted");
  const confirmed = clauses.filter((c) => c.status === "confirmed");
  const rejected = clauses.filter((c) => c.status === "rejected");

  return (
    <div className="space-y-4">
      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {/* Pending review */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium">Pending Review ({pending.length})</h3>
          {pending.map((clause) => (
            <Card key={clause.id}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  Clause
                  <Badge variant="warning">{clause.status}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <p className="text-sm whitespace-pre-wrap">{clause.clause_text}</p>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Response:</span>{" "}
                    {clause.response_time_target || "—"}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Resolution:</span>{" "}
                    {clause.resolution_time_target || "—"}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Penalty:</span>{" "}
                    {clause.penalty_rate_pct != null ? `${clause.penalty_rate_pct}%` : "—"}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button size="sm" onClick={() => handleConfirm(clause.id)} disabled={!!actioning}>
                    Confirm
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReject(clause.id)}
                    disabled={!!actioning}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Confirmed */}
      {confirmed.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-green-700 dark:text-green-400">Confirmed ({confirmed.length})</h3>
          {confirmed.map((clause) => (
            <Card key={clause.id}>
              <CardContent className="pt-4 space-y-2">
                <p className="text-sm whitespace-pre-wrap">{clause.clause_text}</p>
                <Badge variant="success">Confirmed</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rejected */}
      {rejected.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">Rejected ({rejected.length})</h3>
          {rejected.map((clause) => (
            <Card key={clause.id} className="opacity-60">
              <CardContent className="pt-4 space-y-2">
                <p className="text-sm line-through">{clause.clause_text}</p>
                <Badge variant="destructive">Rejected</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
