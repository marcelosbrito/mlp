import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/projects/[id] — Get a single project.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerSupabase();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

/**
 * PATCH /api/projects/[id] — Update a project's commercial baseline.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  // Validate fields if provided
  const errors: Record<string, string> = {};

  if ("budget_cents" in body && (Number(body.budget_cents) <= 0)) {
    errors.budget_cents = "Budget must be a positive number (in cents)";
  }
  if ("hourly_rate_cents" in body && Number(body.hourly_rate_cents) <= 0) {
    errors.hourly_rate_cents = "Hourly rate must be a positive number (in cents)";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const supabase = createServerSupabase();

  // Only allow updating commercial baseline fields
  const allowedFields = [
    "client_name",
    "contract_reference",
    "start_date",
    "end_date",
    "budget_cents",
    "committed_hours",
    "hourly_rate_cents",
  ];

  const updates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 422 }
    );
  }

  const { data, error } = await supabase
    .from("projects")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
