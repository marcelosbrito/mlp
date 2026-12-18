"use client";

import { useState, useMemo } from "react";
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
 */
export default function ContractsPage() {
  const [search, setSearch] = useState("");
  const [uploadProjectId, setUploadProjectId] = useState<string>("");
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  // Seeded contract data matching the demo projects
  const contracts: ContractRow[] = useMemo(
    () => [
      {
        id: "b0000000-0000-0000-0000-000000000101",
        project_id: "b0000000-0000-0000-0000-000000000001",
        file_name: "meridian-comms-sla.pdf",
        storage_path: "contracts/meridian-comms-sla.pdf",
        page_count: 24,
        parsing_status: "parsed",
        clause_count: 2,
        uploaded_at: "2026-03-15T10:00:00Z",
      },
      {
        id: "b0000000-0000-0000-0000-000000000102",
        project_id: "b0000000-0000-0000-0000-000000000002",
        file_name: "nex-tel-sla.pdf",
        storage_path: "contracts/nex-tel-sla.pdf",
        page_count: 18,
        parsing_status: "parsed",
        clause_count: 3,
        uploaded_at: "2026-02-20T14:30:00Z",
      },
      {
        id: "b0000000-0000-0000-0000-000000000103",
        project_id: "b0000000-0000-0000-0000-000000000003",
        file_name: "apexconn-sla.pdf",
        storage_path: "contracts/apexconn-sla.pdf",
        page_count: 12,
        parsing_status: "parsed",
        clause_count: 1,
        uploaded_at: "2026-04-10T09:15:00Z",
      },
      {
        id: "b0000000-0000-0000-0000-000000000104",
        project_id: "b0000000-0000-0000-0000-000000000004",
        file_name: "velocloud-sla.pdf",
        storage_path: "contracts/velocloud-sla.pdf",
        page_count: 31,
        parsing_status: "parsed",
        clause_count: 3,
        uploaded_at: "2026-05-05T11:45:00Z",
      },
    ],
    []
  );

  // Seeded project options for the upload selector
  const projects: ProjectOption[] = useMemo(
    () => [
      { id: "b0000000-0000-0000-0000-000000000001", client_name: "Meridian Communications" },
      { id: "b0000000-0000-0000-0000-000000000002", client_name: "NexusTel Solutions" },
      { id: "b0000000-0000-0000-0000-000000000003", client_name: "ApexConnect Systems" },
      { id: "b0000000-0000-0000-0000-000000000004", client_name: "VeloCloud Partners" },
    ],
    []
  );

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
      {filtered.length === 0 ? (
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
