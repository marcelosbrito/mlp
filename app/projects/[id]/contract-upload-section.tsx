"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface ContractUploadSectionProps {
  projectId: string;
  contracts: Array<{ id: string; storage_path: string; uploaded_at: string }>;
}

export default function ContractUploadSection({
  projectId,
  contracts,
}: ContractUploadSectionProps) {
  const [uploading, setUploading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUploading(true);
    setMessage(null);

    const formData = new FormData(e.currentTarget);
    try {
      const res = await fetch(`/api/projects/${projectId}/contracts`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      setMessage({ type: "success", text: "Contract uploaded successfully." });
      (e.currentTarget as HTMLFormElement).reset();
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Upload failed" });
    } finally {
      setUploading(false);
    }
  };

  const handleExtract = async () => {
    setExtracting(true);
    setMessage(null);

    try {
      const res = await fetch(`/api/projects/${projectId}/extract`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Extraction failed");
      }

      const data = await res.json();
      setMessage({ type: "success", text: `Extraction complete. Clauses extracted using ${data?.provider ?? "a free-tier provider"}.` });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Extraction failed" });
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div className="space-y-4">
      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "success"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {/* Upload form */}
      <form onSubmit={handleUpload} encType="multipart/form-data" className="space-y-2">
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label htmlFor="contract-file" className="text-sm font-medium mb-1 block">
              Upload PDF Contract (≤10 MB)
            </label>
            <input
              id="contract-file"
              name="file"
              type="file"
              accept=".pdf,application/pdf"
              required={contracts.length === 0}
              className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-muted file:text-sm"
            />
          </div>
          <Button type="submit" disabled={uploading || contracts.length > 0}>
            {uploading ? "Uploading..." : "Upload"}
          </Button>
        </div>
      </form>

      {/* Contracts list + extract button */}
      {contracts.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium">Uploaded contracts:</p>
            {contracts.map((c) => (
              <Badge key={c.id} variant="secondary" className="mr-2">
                {c.storage_path.split("/").pop()}
              </Badge>
            ))}
          </div>
          <Button onClick={handleExtract} disabled={extracting}>
            {extracting ? "Extracting..." : "Run Extraction"}
          </Button>
        </div>
      )}
    </div>
  );
}
