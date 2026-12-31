import { describe, it, expect } from 'vitest';
import { parseZeppDate, formatZeppDate } from './dates';

describe('parseZeppDate', () => {
  it('parses ISO date (activity/heartrate)', () => {
    const d = parseZeppDate('2026-12-31');
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2026);
    expect(d!.getMonth()).toBe(11);
    expect(d!.getDate()).toBe(31);
  });

  it('parses DD-MM-YY (sleep table)', () => {
    const d = parseZeppDate('31-12-26');
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2026);
    expect(d!.getMonth()).toBe(11);
    expect(d!.getDate()).toBe(31);
  });

  it('parses Zepp datetime with +0000 offset (body/sport)', () => {
    const d = parseZeppDate('2023-05-07 12:17:24+0000');
    expect(d).not.toBeNull();
    expect(d!.getFullYear()).toBe(2023);
    expect(d!.getMonth()).toBe(4);
    expect(d!.getDate()).toBe(7);
  });

  it('returns null for empty/invalid input', () => {
    expect(parseZeppDate('')).toBeNull();
    expect(parseZeppDate(null)).toBeNull();
    expect(parseZeppDate(undefined)).toBeNull();
    expect(parseZeppDate('not-a-date')).toBeNull();
  });
});

describe('formatZeppDate', () => {
  it('formats as dd/MM/yyyy by default', () => {
    expect(formatZeppDate('2026-12-31')).toBe('31/12/2026');
    expect(formatZeppDate('31-12-26')).toBe('31/12/2026');
    // +0000 timestamps render in local time; assert the date portion only
    expect(formatZeppDate('2023-05-07 12:17:24+0000')).toBe('07/05/2023');
  });

  it('returns empty string for invalid input', () => {
    expect(formatZeppDate('garbage')).toBe('');
    expect(formatZeppDate(null)).toBe('');
  });
});
