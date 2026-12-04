import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/projects — List all projects.
 */
export async function GET() {
  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

/**
 * POST /api/projects — Create a new project.
 */
export async function POST(request: Request) {
  const body = await request.json();

  // Validate required fields
  const errors: Record<string, string> = {};

  if (!body.client_name?.trim()) {
    errors.client_name = "Client name is required";
  }
  if (!body.budget_cents || Number(body.budget_cents) <= 0) {
    errors.budget_cents = "Budget must be a positive number (in cents)";
  }
  if (!body.hourly_rate_cents || Number(body.hourly_rate_cents) <= 0) {
    errors.hourly_rate_cents = "Hourly rate must be a positive number (in cents)";
  }
  if (!body.start_date) {
    errors.start_date = "Start date is required";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const supabase = createServerSupabase();
  const { data, error } = await supabase
    .from("projects")
    .insert({
      client_name: body.client_name.trim(),
      contract_reference: body.contract_reference?.trim() || null,
      start_date: body.start_date,
      end_date: body.end_date || null,
      budget_cents: Number(body.budget_cents),
      committed_hours: Number(body.committed_hours) || 0,
      hourly_rate_cents: Number(body.hourly_rate_cents),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data, { status: 201 });
}
