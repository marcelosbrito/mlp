"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  eac_cost_cents: number;
  risk_level: "green" | "amber" | "red";
}

const RISK_FILTERS = ["All", "Critical", "Warning", "Healthy"] as const;
type RiskFilter = (typeof RISK_FILTERS)[number];

/**
 * Portfolio-level projects table with search and risk filter pills.
 */
export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("All");

  // In production this would fetch from Supabase; for now seeded data matches the demo.
  const projects: ProjectRow[] = useMemo(
    () => [
      {
        id: "b0000000-0000-0000-0000-000000000001",
        client_name: "Meridian Communications",
        contract_reference: "MERIDIAN-2026-001",
        budget_cents: 8_000_000_00,
        committed_hours: 400,
        hourly_rate_cents: 7500,
        burn_rate_pct: 7.5,
        margin_pct: 32.5,
        eac_cost_cents: 18_000_000,
        risk_level: "green",
      },
      {
        id: "b0000000-0000-0000-0000-000000000002",
        client_name: "NexusTel Solutions",
        contract_reference: "NEXTEL-2026-015",
        budget_cents: 12_000_000_00,
        committed_hours: 800,
        hourly_rate_cents: 9500,
        burn_rate_pct: 13.75,
        margin_pct: -4.2,
        eac_cost_cents: 62_000_000,
        risk_level: "red",
      },
      {
        id: "b0000000-0000-0000-0000-000000000003",
        client_name: "ApexConnect Systems",
        contract_reference: "APEXCONN-2026-042",
        budget_cents: 5_000_000_00,
        committed_hours: 300,
        hourly_rate_cents: 8500,
        burn_rate_pct: 17.33,
        margin_pct: -6.8,
        eac_cost_cents: 24_000_000,
        risk_level: "red",
      },
      {
        id: "b0000000-0000-0000-0000-000000000004",
        client_name: "VeloCloud Partners",
        contract_reference: "VELOCLD-2026-088",
        budget_cents: 15_000_000_00,
        committed_hours: 600,
        hourly_rate_cents: 9000,
        burn_rate_pct: 7.33,
        margin_pct: 28.4,
        eac_cost_cents: 10_800_000,
        risk_level: "red",
      },
    ],
    []
  );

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
            {filtered.length === 0 && (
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
                  35.0%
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
