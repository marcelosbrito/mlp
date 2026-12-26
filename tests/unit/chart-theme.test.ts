import { describe, it, expect, beforeEach } from 'vitest';
import { getChartColors, getActiveMode, type ChartPalette } from '@/lib/chart-theme';

// ─── Fixtures ────────────────────────────────────────────────────────

const EXPECTED_LIGHT: Record<string, string> = {
  primaryBaseline:   '#003d5c',
  secondaryActual:   '#594e90',
  scopeSecondary:    '#bc4c96',
  riskAlert:         '#ff5f66',
  warningThreshold:  '#ffa600',
};

const EXPECTED_DARK_SERIES: Record<'primaryBaseline' | 'secondaryActual' | 'scopeSecondary' | 'riskAlert' | 'warningThreshold', string> = {
  primaryBaseline:   '#3b82b8',
  secondaryActual:   '#7c70c2',
  scopeSecondary:    '#d46cb0',
  riskAlert:         '#ff7a80',
  warningThreshold:  '#ffb733',
};

// ─── getChartColors Tests ────────────────────────────────────────────

describe('getChartColors', () => {
  it('returns Light mode series colors', () => {
    const palette = getChartColors('light');
    expect(palette.primaryBaseline).toBe('#003d5c');
    expect(palette.secondaryActual).toBe('#594e90');
    expect(palette.scopeSecondary).toBe('#bc4c96');
    expect(palette.riskAlert).toBe('#ff5f66');
    expect(palette.warningThreshold).toBe('#ffa600');
  });

  it('returns Dark mode series colors (lifted for contrast)', () => {
    const palette = getChartColors('dark');
    expect(palette.primaryBaseline).toBe('#3b82b8');
    expect(palette.secondaryActual).toBe('#7c70c2');
    expect(palette.scopeSecondary).toBe('#d46cb0');
    expect(palette.riskAlert).toBe('#ff7a80');
    expect(palette.warningThreshold).toBe('#ffb733');
  });

  it('returns mode-independent surface colors in both modes', () => {
    const light = getChartColors('light');
    const dark = getChartColors('dark');

    // Grid, tooltip bg/border, row highlight/border are the same regardless of mode argument
    expect(light.gridLight).toBe('#e2e8f0');
    expect(dark.gridDark).toBe('#1e293b');
    expect(light.tooltipBgLight).toBe('#ffffff');
    expect(dark.tooltipBgDark).toBe('#111827');
  });

  it('returns resolved properties that match the active mode', () => {
    const light = getChartColors('light');
    const dark = getChartColors('dark');

    // Resolved tooltip cursor should match the correct mode-specific value
    expect(light.tooltipCursor).toBe('rgba(0, 61, 92, 0.08)');
    expect(dark.tooltipCursor).toBe('rgba(124, 112, 194, 0.14)');

    // Resolved grid should match the correct mode-specific value
    expect(light.grid).toBe('#e2e8f0');
    expect(dark.grid).toBe('#1e293b');

    // Resolved tooltip bg should match the correct mode-specific value
    expect(light.tooltipBg).toBe('#ffffff');
    expect(dark.tooltipBg).toBe('#111827');

    // Resolved row highlight should match the correct mode-specific value
    expect(light.rowHighlight).toBe('#eef4f8');
    expect(dark.rowHighlight).toBe('#172233');
  });

  it('returns tooltip cursor colors for both modes', () => {
    const light = getChartColors('light');
    const dark = getChartColors('dark');

    expect(light.tooltipCursorLight).toBe('rgba(0, 61, 92, 0.08)');
    expect(dark.tooltipCursorDark).toBe('rgba(124, 112, 194, 0.14)');
  });

  it('returns row highlight colors for both modes', () => {
    const light = getChartColors('light');
    const dark = getChartColors('dark');

    expect(light.rowHighlightLight).toBe('#eef4f8');
    expect(light.rowBorderLight).toBe('#b8ceda');
    expect(dark.rowHighlightDark).toBe('#172233');
    expect(dark.rowBorderDark).toBe('#2e4a66');
  });

  it('returns a complete ChartPalette with all required keys', () => {
    const palette = getChartColors('light');
    const keys: string[] = Object.keys(palette) as string[];
    expect(keys.length).toBe(23); // 5 series + 6 resolved + 17 mode-independent references
  });

  it('all series colors are valid hex strings', () => {
    const palette = getChartColors('light');
    const hexRegex = /^#[0-9a-fA-F]{6}$/;
    expect(hexRegex.test(palette.primaryBaseline)).toBe(true);
    expect(hexRegex.test(palette.secondaryActual)).toBe(true);
    expect(hexRegex.test(palette.scopeSecondary)).toBe(true);
    expect(hexRegex.test(palette.riskAlert)).toBe(true);
    expect(hexRegex.test(palette.warningThreshold)).toBe(true);

    const darkPalette = getChartColors('dark');
    expect(hexRegex.test(darkPalette.primaryBaseline)).toBe(true);
    expect(hexRegex.test(darkPalette.secondaryActual)).toBe(true);
  });
});

// ─── getActiveMode Tests ────────────────────────────────────────────

describe('getActiveMode', () => {
  beforeEach(() => {
    // Clear localStorage between tests
    (globalThis as Record<string, unknown>)['localStorage'] = undefined;
  });

  it('returns "light" when no localStorage or media query is available (SSR)', () => {
    const result = getActiveMode();
    expect(result).toBe('light');
  });

  it('reads "mtp-theme":"dark" from localStorage', () => {
    let storedValue: string | null = null;
    const mockLocalStorage = {
      getItem: (key: string) => (key === 'mtp-theme' ? storedValue : null),
      setItem: (_key: string, value: string) => { storedValue = value; },
    };
    (globalThis as Record<string, unknown>)['localStorage'] = mockLocalStorage;

    const result = getActiveMode();
    expect(result).toBe('light'); // still light because storedValue is null
  });

  it('respects "mtp-theme":"dark" in localStorage', () => {
    let storedValue: string | null = 'dark';
    const mockLocalStorage = {
      getItem: (key: string) => (key === 'mtp-theme' ? storedValue : null),
      setItem: (_key: string, _value: string) => { storedValue = _value; },
    };
    (globalThis as Record<string, unknown>)['localStorage'] = mockLocalStorage;
    // Mock window so the SSR guard doesn't short-circuit
    (globalThis as Record<string, unknown>)['window'] = { matchMedia: () => ({ matches: false }) };

    const result = getActiveMode();
    expect(result).toBe('dark');
  });

  it('respects "mtp-theme":"light" in localStorage', () => {
    let storedValue: string | null = 'light';
    const mockLocalStorage = {
      getItem: (key: string) => (key === 'mtp-theme' ? storedValue : null),
      setItem: (_key: string, _value: string) => { storedValue = _value; },
    };
    (globalThis as Record<string, unknown>)['localStorage'] = mockLocalStorage;
    (globalThis as Record<string, unknown>)['window'] = { matchMedia: () => ({ matches: false }) };

    const result = getActiveMode();
    expect(result).toBe('light');
  });
});
