import { describe, it, expect } from 'vitest';
import Papa from 'papaparse';

describe('CSV parsing (papaparse)', () => {
  const csv = `date,engineer,hours
2026-12-01,A. Silva,8
2026-12-02,B. Costa,7.5
invalid-date,C. Patel,6`;

  it('parses valid CSV rows', () => {
    const result = Papa.parse(csv, { header: true, skipEmptyLines: true });
    expect(result.errors).toHaveLength(0);
    expect(result.data).toHaveLength(3);
    expect((result.data[0] as Record<string, string>).date).toBe('2026-12-01');
  });

  it('skips empty lines', () => {
    const result = Papa.parse(csv + '\n\n', { header: true, skipEmptyLines: true });
    expect(result.data.length).toBe(3);
  });
});

describe('Row validation logic (hours import)', () => {
  function validateHourRow(row: Record<string, unknown>): { valid: boolean; reason?: string } {
    if (!row.date && !row.work_date) return { valid: false, reason: 'Missing date' };
    if (!row.engineer && !row.name) return { valid: false, reason: 'Missing engineer name' };
    const hours = Number(row.hours ?? row.value);
    if (!hours || hours <= 0) return { valid: false, reason: `Invalid hours value: ${row.hours}` };
    return { valid: true };
  }

  it('accepts a valid row', () => {
    expect(validateHourRow({ date: '2026-12-01', engineer: 'A. Silva', hours: 8 })).toEqual({ valid: true });
  });

  it('rejects missing date', () => {
    const r = validateHourRow({ engineer: 'A. Silva', hours: 8 });
    expect(r.valid).toBe(false);
    expect(r.reason).toContain('Missing date');
  });

  it('rejects negative hours', () => {
    const r = validateHourRow({ date: '2026-12-01', engineer: 'A. Silva', hours: -5 });
    expect(r.valid).toBe(false);
  });

  it('accepts work_date alias', () => {
    expect(validateHourRow({ work_date: '2026-12-01', name: 'A. Silva', value: 8 })).toEqual({ valid: true });
  });
});

describe('Ticket normalization', () => {
  function normalizeTicket(row: Record<string, unknown>): { ticket_id?: string; status: string | null } {
    const status = typeof row.status === 'string' ? row.status.toLowerCase().trim() : null;
    return {
      ticket_id: row.ticket_id ? String(row.ticket_id) : undefined,
      status,
    };
  }

  it('lowercases status', () => {
    expect(normalizeTicket({ ticket_id: 'TKT-001', status: 'OPEN' })).toEqual({ ticket_id: 'TKT-001', status: 'open' });
  });

  it('handles missing status as null', () => {
    const r = normalizeTicket({ ticket_id: 'TKT-002' });
    expect(r.status).toBeNull();
  });
});
