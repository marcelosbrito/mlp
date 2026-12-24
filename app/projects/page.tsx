"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TARGET_MARGIN_PCT } from "@/lib/financial-engine";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ProjectRow {
  id: string;
  client_name: string;
  contract_reference: string;
  budget_cents: number;
  committed_hours: number;
  hourly_rate_cents: number;
  burn_rate_pct: number;
  margin_pct: number | null;
  risk_level: "green" | "amber" | "red";
}

const RISK_FILTERS = ["All", "Critical", "Warning", "Healthy"] as const;
type RiskFilter = (typeof RISK_FILTERS)[number];

/**
 * Portfolio-level projects table with search and risk filter pills.
 * Fetches data from /api/projects which computes KPIs via the financial engine.
 */
export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("All");
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data: Array<Record<string, unknown>>) => {
        if (Array.isArray(data)) {
          setProjects(
            data.map((p) => ({
              id: p.id as string,
              client_name: p.client_name as string,
              contract_reference: (p.contract_reference as string) || "",
              budget_cents: Number(p.budget_cents),
              committed_hours: Number(p.committed_hours),
              hourly_rate_cents: Number(p.hourly_rate_cents),
              burn_rate_pct: typeof p.burnRatePct === "number" ? Number(p.burnRatePct) : 0,
              margin_pct: (() => { const mr = p.marginResult as Record<string, unknown> | undefined; return typeof mr?.marginPct === "number" ? Number(mr.marginPct) : null; })(),
              risk_level: (p.riskLevel as "green" | "amber" | "red") || "green",
            }))
          );
        }
        setLoading(false);
      })
      .catch(() => {
        setProjects([]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    let result = projects;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.client_name.toLowerCase().includes(q) ||
          p.contract_reference.toLowerCase().includes(q)
      );
    }
    if (riskFilter !== "All") {
      const key =
        riskFilter === "Critical"
          ? "red"
          : riskFilter === "Warning"
            ? "amber"
            : "green";
      result = result.filter((p) => p.risk_level === key);
    }
    return result;
  }, [projects, search, riskFilter]);

  const formatCurrency = (cents: number) =>
    `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  const riskBadgeColor = (level: string) =>
    level === "red"
      ? "bg-red-500 text-white"
      : level === "amber"
        ? "bg-amber-400 text-black"
        : "bg-green-500 text-white";

  const router = useRouter();

  const navigateToProject = (id: string) => {
    router.push(`/projects/${id}`);
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects &amp; P&amp;L</h1>
          <p className="text-sm text-muted-foreground">
            Portfolio overview — {filtered.length} of {projects.length} projects
          </p>
        </div>
        <Link href="/projects/new">
          <Button>New Project</Button>
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search client name or contract ref…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <div className="flex items-center gap-1.5">
          {RISK_FILTERS.map((filter) => (
            <Button
              key={filter}
              variant={riskFilter === filter ? "default" : "outline"}
              size="sm"
              onClick={() => setRiskFilter(filter)}
              className={`text-xs ${
                riskFilter === filter
                  ? filter !== "All"
                    ? `${riskBadgeColor(
                        filter === "Critical"
                          ? "red"
                          : filter === "Warning"
                            ? "amber"
                            : "green"
                      )} border-transparent`
                    : ""
                  : ""
              }`}
            >
              {filter}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Contract Ref</TableHead>
              <TableHead className="text-right tabular-nums">Contract Value</TableHead>
              <TableHead className="text-right tabular-nums">Target Margin</TableHead>
              <TableHead className="text-right tabular-nums">Projected Margin</TableHead>
              <TableHead className="text-right tabular-nums">Burn Rate</TableHead>
              <TableHead className="text-right tabular-nums">Completion %</TableHead>
              <TableHead>Risk</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {!loading && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  No projects match your filters.
                </TableCell>
              </TableRow>
            )}
            {filtered.map((p) => (
              <tr
                key={p.id}
                onClick={() => navigateToProject(p.id)}
                className="cursor-pointer hover:bg-muted/50"
                tabIndex={0}
                role="link"
                aria-label={`View ${p.client_name}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    navigateToProject(p.id);
                  }
                }}
              >
                <TableCell className="font-medium">{p.client_name}</TableCell>
                <TableCell>{p.contract_reference}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatCurrency(p.budget_cents)}
                </TableCell>
                <TableCell className="text-right tabular-nums text-green-600 font-medium">
                  {TARGET_MARGIN_PCT}%
                </TableCell>
                <TableCell
                  className={`text-right tabular-nums ${p.margin_pct != null && p.margin_pct < 0 ? "text-red-600" : ""}`}
                >
                  {p.margin_pct != null ? `${p.margin_pct}%` : "N/A"}
                </TableCell>
                <TableCell
                  className={`text-right tabular-nums ${p.burn_rate_pct > 10 ? "text-red-600 font-semibold" : ""}`}
                >
                  {p.burn_rate_pct}%
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {Math.round(p.burn_rate_pct)}%
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className={`${riskBadgeColor(p.risk_level)}`}>
                    {p.risk_level === "red" ? "Critical" : p.risk_level === "amber" ? "Warning" : "Healthy"}
                  </Badge>
                </TableCell>
              </tr>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
