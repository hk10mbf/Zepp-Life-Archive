import { format } from 'date-fns';

/**
 * Parse the mixed date formats stored in the Zepp Life database:
 *   - 'YYYY-MM-DD'               (activity.date, heartrate_auto.date)
 *   - 'DD-MM-YY'                 (sleep.date)
 *   - 'YYYY-MM-DD HH:mm:ss+0000' (body.time, sport.startTime, sleep.start/stop)
 * Returns null for unparseable values instead of an Invalid Date.
 */
export function parseZeppDate(value?: string | null): Date | null {
  if (!value) return null;

  const dmy = /^(\d{2})-(\d{2})-(\d{2})$/.exec(value);
  if (dmy) {
    const [, dd, mm, yy] = dmy;
    const d = new Date(2000 + Number(yy), Number(mm) - 1, Number(dd));
    return Number.isNaN(d.getTime()) ? null : d;
  }

  const normalized = value
    .trim()
    .replace(' ', 'T')
    .replace(/([+-]\d{2})(\d{2})$/, '$1:$2')
    .replace(/\+00:?00$/, 'Z');
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Format a Zepp date/datetime value (dd/MM/yyyy); returns '' when unparseable. */
export function formatZeppDate(value: string | null | undefined, fmt = 'dd/MM/yyyy'): string {
  const d = parseZeppDate(value);
  return d ? format(d, fmt) : '';
}
