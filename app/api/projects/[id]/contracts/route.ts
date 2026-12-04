import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["application/pdf"];

/**
 * POST /api/projects/[id]/contracts — Upload a PDF contract.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Verify project exists
  const supabase = createServerSupabase();
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", id)
    .single();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  // Parse multipart form data
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json(
      { error: "No file provided" },
      { status: 422 }
    );
  }

  // Validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: `Invalid file type. Only PDF files are allowed.` },
      { status: 422 }
    );
  }

  // Validate file size
  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: `File too large. Maximum size is 10 MB.` },
      { status: 422 }
    );
  }

  // Generate a unique storage path
  const fileName = `${id}-${Date.now()}-${file.name.replace(/\s+/g, "_")}.pdf`;
  const storagePath = `contracts/${id}/${fileName}`;

  // Upload to Supabase Storage
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from("contracts")
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Create contract record
    const { data: contract, error: dbError } = await supabase
      .from("contracts")
      .insert({
        project_id: id,
        storage_path: storagePath,
      })
      .select()
      .single();

    if (dbError) throw dbError;

    return NextResponse.json(contract, { status: 201 });
  } catch (_err: unknown) {
    const message =
      _err instanceof Error ? _err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * GET /api/projects/[id]/contracts — List contracts for a project.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerSupabase();

  const { data, error } = await supabase
    .from("contracts")
    .select("*")
    .eq("project_id", id)
    .order("uploaded_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}
