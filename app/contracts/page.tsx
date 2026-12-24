"use client";

import { useState, useMemo, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ContractRow {
  id: string;
  project_id: string;
  file_name: string;
  storage_path: string;
  page_count: number | null;
  parsing_status: "parsed" | "pending" | "failed";
  clause_count: number;
  uploaded_at: string;
}

interface ProjectOption {
  id: string;
  client_name: string;
}

/**
 * Contracts repository table with empty state and upload CTA.
 * Fetches contracts from /api/projects (contracts are included in the response)
 * and projects for the upload selector.
 */
export default function ContractsPage() {
  const [search, setSearch] = useState("");
  const [uploadProjectId, setUploadProjectId] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  // Fetch projects for upload selector and contracts list
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [contracts, setContracts] = useState<ContractRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((res) => res.json()),
      fetch("/api/contracts").then((res) => res.json()),
    ])
      .then(([projectData, contractData]) => {
        if (Array.isArray(projectData)) {
          setProjects(
            projectData.map((p: Record<string, unknown>) => ({
              id: p.id as string,
              client_name: p.client_name as string,
            }))
          );
        }
        if (Array.isArray(contractData)) {
          setContracts(contractData);
        }
        setLoading(false);
      })
      .catch(() => {
        setProjects([]);
        setContracts([]);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return contracts;
    const q = search.toLowerCase();
    return contracts.filter(
      (c) =>
        c.file_name.toLowerCase().includes(q) ||
        c.storage_path.toLowerCase().includes(q)
    );
  }, [contracts, search]);

  const statusBadgeColor = (status: string) =>
    status === "parsed"
      ? "bg-green-500 text-white"
      : status === "pending"
        ? "bg-amber-400 text-black"
        : "bg-red-500 text-white";

  /** Upload PDF contract to Supabase Storage via the existing API endpoint. */
  const handleUpload = async (file: File, projectId: string) => {
    setUploadStatus("uploading");
    setUploadMessage("");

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

      setUploadStatus("success");
      setUploadMessage(`Successfully uploaded "${file.name}" to project.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Upload failed";
      setUploadStatus("error");
      setUploadMessage(message);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contracts &amp; PDFs</h1>
          <p className="text-sm text-muted-foreground">
            Uploaded agreements — {filtered.length} of {contracts.length} contracts
          </p>
        </div>

        {/* Upload CTA with project selector */}
        <div className="flex items-center gap-2">
          <Select value={uploadProjectId} onValueChange={(v) => setUploadProjectId(v as string)}>
            <SelectTrigger className="w-[180px]">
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

          <label className="cursor-pointer">
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file || !uploadProjectId) return;
                await handleUpload(file, uploadProjectId);
                // Reset file input so the same file can be re-uploaded
                e.target.value = "";
              }}
            />
            <Button disabled={!uploadProjectId || uploadStatus === "uploading"}>
              {uploadStatus === "uploading" ? "Uploading…" : "Upload PDF Contract"}
            </Button>
          </label>
        </div>
      </div>

      {/* Upload feedback */}
      {uploadMessage && (
        <p className={`text-sm ${uploadStatus === "error" ? "text-red-600 font-medium" : "text-green-600 font-medium"}`}>
          {uploadMessage}
        </p>
      )}

      {/* Search */}
      <Input
        placeholder="Search file name or storage path…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      {/* Table */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <p className="text-lg font-medium text-muted-foreground">Loading…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <div className="text-center space-y-3">
            <p className="text-lg font-medium text-muted-foreground">No contracts uploaded yet</p>
            <Button>Select a project above and click "Upload PDF Contract" to get started.</Button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b bg-muted/50">
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">File Name</th>
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Project</th>
                <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Pages</th>
                <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Status</th>
                <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Clauses</th>
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Uploaded</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {filtered.map((c) => (
                <tr key={c.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-2 align-middle font-medium">{c.file_name}</td>
                  <td className="p-2 align-middle text-muted-foreground">
                    {c.project_id.slice(-8)}
                  </td>
                  <td className="p-2 align-middle text-right tabular-nums">
                    {c.page_count ?? "—"}
                  </td>
                  <td className="p-2 align-middle text-center">
                    <Badge variant="secondary" className={`${statusBadgeColor(c.parsing_status)} text-xs`}>
                      {c.parsing_status}
                    </Badge>
                  </td>
                  <td className="p-2 align-middle text-right tabular-nums">{c.clause_count}</td>
                  <td className="p-2 align-middle">
                    {new Date(c.uploaded_at).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
