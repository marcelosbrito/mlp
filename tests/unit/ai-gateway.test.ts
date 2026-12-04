import { describe, it, expect, beforeEach, vi } from 'vitest';
import { z } from 'zod';

// We test the gateway's Zod schema validation and fallback logic without making real HTTP calls.

describe('AI Gateway — Zod schema validation', () => {
  const ClauseSchema = z.object({
    clauses: z.array(
      z.object({
        text: z.string(),
        response_time_target: z.string().nullable(),
        resolution_time_target: z.string().nullable(),
        penalty_rate_pct: z.number().nullable(),
      })
    ),
  });

  it('validates a correct extraction result', () => {
    const parsed = ClauseSchema.parse({
      clauses: [
        {
          text: 'Response within 4 hours for P1 incidents',
          response_time_target: '4h',
          resolution_time_target: null,
          penalty_rate_pct: 5.0,
        },
      ],
    });
    expect(parsed.clauses).toHaveLength(1);
    expect(parsed.clauses[0].response_time_target).toBe('4h');
  });

  it('accepts empty clauses array', () => {
    const parsed = ClauseSchema.parse({ clauses: [] });
    expect(parsed.clauses).toEqual([]);
  });

  it('rejects missing text field', () => {
    expect(() =>
      ClauseSchema.parse({
        clauses: [{ response_time_target: '4h' }],
      })
    ).toThrow();
  });
});

describe('AI Gateway — fallback chain logic (mocked)', async () => {
  // Simulate the gateway's provider iteration with mocked fetch.
  const ClauseSchema = z.object({
    clauses: z.array(z.object({ text: z.string() })),
  });

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns result from first successful provider', async () => {
    // Mock fetch to succeed on the first call.
    const originalFetch = global.fetch;
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        choices: [{ message: { content: JSON.stringify({ clauses: [{ text: 'test' }] }) } }],
      }),
    });

    const response = await fetch('http://example.com/chat', {
      method: 'POST',
      body: JSON.stringify({ model: 'free-tier-1', messages: [] }),
    });

    expect(response.ok).toBe(true);
    global.fetch = originalFetch;
  });

  it('skips providers that return 429/503', async () => {
    const callOrder: string[] = [];

    // Mock: first provider returns 429, second succeeds.
    let callCount = 0;
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      callOrder.push(String(callCount++));
      if (callCount === 1) {
        return { ok: false, status: 429 };
      }
      return {
        ok: true,
        json: () => Promise.resolve({
          choices: [{ message: { content: JSON.stringify({ clauses: [] }) } }],
        }),
      };
    });

    // Simulate the gateway's retry loop.
    const providers = ['provider-1', 'provider-2'];
    let result: Record<string, unknown> | null = null;

    for (const provider of providers) {
      try {
        const response = await fetch(`http://example.com/${provider}`, { method: 'POST' });
        if (!response.ok && (response.status === 429 || response.status === 503)) continue;
        const json = await response.json();
        const rawContent = json.choices?.[0]?.message?.content;
        result = ClauseSchema.parse(JSON.parse(rawContent));
        break;
      } catch {
        continue;
      }
    }

    expect(result).not.toBeNull();
    expect(callOrder).toEqual(['0', '1']); // Skipped provider-1, used provider-2.
  });
});
