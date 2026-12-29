"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ProjectFormData {
  client_name: string;
  contract_reference?: string;
  start_date: string;
  end_date?: string;
  budget_cents: number | string;
  committed_hours: number | string;
  hourly_rate_cents: number | string;
  response_time_target?: string;
  resolution_time_target?: string;
  penalty_rate_pct?: number | string;
}

interface ProjectFormProps {
  projectId?: string;
  initialData?: Partial<ProjectFormData>;
}

export function ProjectForm({
  projectId,
  initialData,
}: ProjectFormProps) {
  const [isPending, setIsPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<ProjectFormData>({
    client_name: initialData?.client_name ?? "",
    contract_reference: initialData?.contract_reference ?? "",
    start_date: initialData?.start_date ?? "",
    end_date: initialData?.end_date ?? "",
    budget_cents: initialData?.budget_cents ?? "",
    committed_hours: initialData?.committed_hours ?? "",
    hourly_rate_cents: initialData?.hourly_rate_cents ?? "",
    response_time_target: initialData?.response_time_target ?? "",
    resolution_time_target: initialData?.resolution_time_target ?? "",
    penalty_rate_pct: initialData?.penalty_rate_pct ?? "",
  });

  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (!form.client_name.trim()) errs.client_name = "Client name is required";
    if (!form.start_date) errs.start_date = "Start date is required";
    if (
      !form.budget_cents ||
      Number(form.budget_cents) <= 0
    ) {
      errs.budget_cents = "Budget must be a positive number (in cents)";
    }
    if (
      !form.hourly_rate_cents ||
      Number(form.hourly_rate_cents) <= 0
    ) {
      errs.hourly_rate_cents =
        "Hourly rate must be a positive number (in cents)";
    }
    return errs;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsPending(true);
    setErrors({});
    setSuccess(false);

    try {
      const url = projectId
        ? `/api/projects/${projectId}`
        : "/api/projects";
      const method = projectId ? "PATCH" : "POST";

      const body: Record<string, unknown> = { ...form };
      if (body.end_date === "") delete body.end_date;
      if (body.contract_reference === "")
        delete body.contract_reference;
      if (body.committed_hours === "")
        delete body.committed_hours;
      if (body.response_time_target === "")
        delete body.response_time_target;
      if (body.resolution_time_target === "")
        delete body.resolution_time_target;
      if (body.penalty_rate_pct === "" || body.penalty_rate_pct === null)
        delete body.penalty_rate_pct;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.errors) {
          setErrors(data.errors);
        } else {
          throw new Error(data.error || "Failed to save project");
        }
        return;
      }

      setSuccess(true);
      // Redirect after short delay so user sees the success message.
      setTimeout(() => {
        window.location.href = projectId ? `/projects/${projectId}` : "/";
      }, 1500);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setErrors({ _form: message });
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {(errors._form || success) && (
        <Alert variant={success ? "success" : "destructive"}>
          <AlertDescription>{success ? "Project saved successfully!" : errors._form}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="client_name">Client Name *</Label>
        <Input
          id="client_name"
          name="client_name"
          value={form.client_name}
          onChange={handleChange}
          placeholder="Acme Corp"
        />
        {errors.client_name && (
          <p className="text-sm text-destructive">{errors.client_name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="contract_reference">Contract Reference</Label>
        <Input
          id="contract_reference"
          name="contract_reference"
          value={form.contract_reference ?? ""}
          onChange={handleChange}
          placeholder="CTR-2024-001"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date *</Label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            value={form.start_date}
            onChange={handleChange}
          />
          {errors.start_date && (
            <p className="text-sm text-destructive">{errors.start_date}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="end_date">End Date</Label>
          <Input
            id="end_date"
            name="end_date"
            type="date"
            value={form.end_date ?? ""}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="budget_cents">Budget (cents) *</Label>
          <Input
            id="budget_cents"
            name="budget_cents"
            type="number"
            value={form.budget_cents}
            onChange={handleChange}
            placeholder="10000000"
          />
          {errors.budget_cents && (
            <p className="text-sm text-destructive">{errors.budget_cents}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="committed_hours">Committed Hours</Label>
          <Input
            id="committed_hours"
            name="committed_hours"
            type="number"
            value={form.committed_hours}
            onChange={handleChange}
            placeholder="500"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="hourly_rate_cents">Hourly Rate (cents) *</Label>
          <Input
            id="hourly_rate_cents"
            name="hourly_rate_cents"
            type="number"
            value={form.hourly_rate_cents}
            onChange={handleChange}
            placeholder="15000"
          />
          {errors.hourly_rate_cents && (
            <p className="text-sm text-destructive">{errors.hourly_rate_cents}</p>
          )}
        </div>
      </div>

      {/* SLA Terms Section */}
      <div className="space-y-3 pt-2">
        <h3 className="text-sm font-medium">SLA Terms (optional — can also be extracted from PDF contract)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="response_time_target">Response Time Target</Label>
            <Input
              id="response_time_target"
              name="response_time_target"
              value={form.response_time_target ?? ""}
              onChange={handleChange}
              placeholder="e.g., 4h, 2 hours"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resolution_time_target">Resolution Time Target</Label>
            <Input
              id="resolution_time_target"
              name="resolution_time_target"
              value={form.resolution_time_target ?? ""}
              onChange={handleChange}
              placeholder="e.g., 24h, 1 business day"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="penalty_rate_pct">Penalty Rate (%)</Label>
            <Input
              id="penalty_rate_pct"
              name="penalty_rate_pct"
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.penalty_rate_pct ?? ""}
              onChange={handleChange}
              placeholder="e.g., 5"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : projectId ? "Update Project" : "Create Project"}
        </Button>
      </div>
    </form>
  );
}
