import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

/**
 * POST /api/reset-demo — Truncates all seedable tables.
 * Demo data is managed exclusively in SQL (supabase/migrations/20261203_000000_seed_demo_data.sql).
 * Run the migration via Supabase Dashboard → SQL Editor to re-seed.
 */
export async function POST() {
  try {
    const supabase = createServerSupabase();

    // Truncate all seedable tables in dependency order (child → parent)
    await supabase.from('imports').delete();
    await supabase.from('tickets').delete();
    await supabase.from('engineering_hours').delete();
    await supabase.from('sla_clauses').delete();
    await supabase.from('contracts').delete();
    await supabase.from('projects').delete();

    // Reset seed marker
    await supabase.from('seed_marker').update({ created_at: new Date().toISOString() }).eq('id', 1);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[api/reset-demo] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
