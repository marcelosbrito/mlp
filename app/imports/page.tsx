"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateCsvRows } from "@/lib/csv-validation";

/** Project options fetched from /api/projects. */
interface ProjectOption {
  id: string;
  client_name: string;
}

/**
 * Ingestion hub with PDF contract upload and CSV import forms.
 * Fetches project list for upload selectors.
 */
export default function ImportsPage() {
  // ─── Projects (fetched from API) ──────────────────────────
  const [projects, setProjects] = useState<ProjectOption[]>([]);

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data: Array<Record<string, unknown>>) => {
        if (Array.isArray(data)) {
          setProjects(
            data.map((p) => ({
              id: p.id as string,
              client_name: p.client_name as string,
            }))
          );
        }
      })
      .catch(() => setProjects([]));
  }, []);

  // ─── PDF Upload State ──────────────────────────────────────
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfProjectId, setPdfProjectId] = useState<string>("");
  const [pdfStatus, setPdfStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [pdfMessage, setPdfMessage] = useState("");

  // ─── CSV Import State ──────────────────────────────────────
  const [csvText, setCsvText] = useState("");
  const [csvMode, setCsvMode] = useState<"tickets" | "hours">("tickets");
  const [csvErrors, setCsvErrors] = useState<Array<{ row: number; reason: string }>>([]);
  const [csvSuccessCount, setCsvSuccessCount] = useState(0);

  // ─── CSV Import State (file-based) ─────────────────────────
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Upload PDF contract to Supabase Storage via the existing API endpoint. */
  const handlePdfUpload = async (file: File, projectId: string) => {
    if (!file || !projectId) return;

    setPdfStatus("uploading");
    setPdfMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`/api/projects/${projectId}/contracts`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? `Upload failed (${response.status})`);
      }

      setPdfStatus("success");
      const projectName = projects.find((p) => p.id === projectId)?.client_name;
      setPdfMessage(`Successfully uploaded "${file.name}" to ${projectName}.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setPdfStatus("error");
      setPdfMessage(message);
    }
  };

  /** Validate CSV text using Zod schemas and display row-level feedback. */
  const handleCsvValidate = () => {
    if (!csvText.trim()) {
      setCsvErrors([{ row: 0, reason: "No CSV data provided" }]);
      setCsvSuccessCount(0);
      return;
    }

    const result = validateCsvRows(csvText, csvMode);
    setCsvErrors(result.errors);
    setCsvSuccessCount(result.validCount);
  };

  /** Read a selected CSV file and populate the textarea. */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.includes("csv") && !file.name.endsWith(".csv")) {
      setPdfStatus("error");
      setPdfMessage(`Invalid file type: ${file.type}. Only CSV files are accepted.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result ?? ""));
      setCsvFile(file);
      // Reset validation state when new file is loaded
      setCsvErrors([]);
      setCsvSuccessCount(0);
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Data Imports</h1>
        <p className="text-sm text-muted-foreground">Upload PDF contracts and import CSV/JSON operational exports</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* ─── PDF Contract Upload Card ─── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="material-symbols-outlined text-[1.25rem]">upload_file</span>
              Upload PDF Contract
            </CardTitle>
            <CardDescription>
              Upload client agreements for AI-powered clause extraction
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Project selector */}
            <div className="space-y-2">
              <Label htmlFor="pdf-project">Project</Label>
              <Select value={pdfProjectId} onValueChange={(v) => setPdfProjectId(v as string)}>
                <SelectTrigger id="pdf-project" className="max-w-sm">
                  <SelectValue placeholder="Select project" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.client_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* File input */}
            <div className="space-y-2">
              <Label htmlFor="pdf-upload">PDF File</Label>
              <Input
                id="pdf-upload"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0] ?? null;
                  if (file && !file.type.includes("pdf")) {
                    setPdfStatus("error");
                    setPdfMessage(`Invalid file type: ${file.type}. Only PDF files are accepted.`);
                    return;
                  }
                  setPdfFile(file);
                  setPdfStatus("idle");
                  setPdfMessage("");
                }}
                className="max-w-sm"
              />
              {pdfFile && (
                <p className="text-xs text-muted-foreground">
                  Selected: {pdfFile.name} ({(pdfFile.size / 1024).toFixed(1)} KB)
                </p>
              )}
            </div>

            {/* Upload button */}
            <Button
              onClick={() => pdfFile && handlePdfUpload(pdfFile, pdfProjectId)}
              disabled={!pdfFile || !pdfProjectId || pdfStatus === "uploading"}
            >
              {pdfStatus === "uploading" ? "Uploading…" : "Upload Contract"}
            </Button>

            {/* Feedback */}
            {pdfMessage && (
              <p className={`text-sm ${pdfStatus === "error" ? "text-red-600 font-medium" : pdfStatus === "success" ? "text-green-600 font-medium" : ""}`}>
                {pdfMessage}
              </p>
            )}
          </CardContent>
        </Card>

        {/* ─── CSV Import Card ─── */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <span className="material-symbols-outlined text-[1.25rem]">table_chart</span>
              Import CSV / JSON
            </CardTitle>
            <CardDescription>
              Paste or upload CSV data for timesheets or ticket exports (row-level validation)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Mode selector */}
            <div className="space-y-2">
              <Label htmlFor="csv-mode">Data Type</Label>
              <Select value={csvMode} onValueChange={(v) => setCsvMode(v as "tickets" | "hours")}>
                <SelectTrigger id="csv-mode" className="max-w-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tickets">Tickets (Jira/Zendesk)</SelectItem>
                  <SelectItem value="hours">Engineering Hours (Timesheets)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* File upload */}
            <div className="space-y-2">
              <Label htmlFor="csv-file-upload">Upload CSV File</Label>
              <Input
                id="csv-file-upload"
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv,application/csv"
                onChange={handleFileSelect}
                className="max-w-sm"
              />
            </div>

            {/* Text area */}
            <div className="space-y-2">
              <Label htmlFor="csv-import">CSV Data</Label>
              <textarea
                id="csv-import"
                value={csvText}
                onChange={(e) => {
                  setCsvText(e.target.value);
                  // Reset validation when text changes
                  setCsvErrors([]);
                  setCsvSuccessCount(0);
                }}
                placeholder={
                  csvMode === "tickets"
                    ? "ticket_id,created_at,status,priority,type\nTKT-001,2026-12-01T10:00:00Z,resolved,P1,incident"
                    : "date,engineer,hours\n2026-12-01,Alice,8.5\n2026-12-02,Bob,6.0"
                }
                rows={6}
                className="w-full rounded-md border bg-transparent px-3 py-2 text-sm font-mono ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            {/* Validate button */}
            <Button onClick={handleCsvValidate} disabled={!csvText.trim()}>
              Validate &amp; Import
            </Button>

            {/* Validation feedback — success */}
            {csvSuccessCount > 0 && (
              <p className="text-sm text-green-600 font-medium">
                ✓ {csvSuccessCount} row{csvSuccessCount !== 1 ? "s" : ""} validated successfully
              </p>
            )}

            {/* Validation feedback — errors */}
            {csvErrors.length > 0 && (
              <div className="space-y-1 rounded-md border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950/30">
                <p className="text-sm font-medium text-red-700 dark:text-red-400">
                  {csvErrors.length} validation error{csvErrors.length !== 1 ? "s" : ""}
                </p>
                {csvErrors.map((err, i) => (
                  <p key={i} className="text-xs text-red-600 dark:text-red-400">
                    {err.row === 0 ? err.reason : `Row ${err.row}: ${err.reason}`}
                  </p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upload CTA from contracts page */}
      <div className="flex gap-3">
        <Link href="/contracts">
          <Button variant="outline">View Contracts Repository</Button>
        </Link>
      </div>
    </div>
  );
}
