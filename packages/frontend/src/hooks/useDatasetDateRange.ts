import { useEffect, useState } from 'react';
import { format, subDays } from 'date-fns';
import { api } from '@/api/client';
import type { DateRangesResponse } from '@zepp/core';

export type DateRangeDataset = 'activity' | 'heartRate' | 'sleep' | 'body' | 'sport';

export interface DatasetDateRange {
  from: string;
  to: string;
}

/**
 * Returns the last `days` days ending at the dataset's actual last date
 * in the database (e.g. heart rate data may end years before today).
 * Falls back to today-based range if metadata is unavailable.
 * Returns null while the meta request is in flight.
 */
export function useDatasetDateRange(
  dataset: DateRangeDataset,
  days = 90
): DatasetDateRange | null {
  const [range, setRange] = useState<DatasetDateRange | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fallback = (): DatasetDateRange => {
      const to = format(new Date(), 'yyyy-MM-dd');
      return { from: format(subDays(new Date(), days - 1), 'yyyy-MM-dd'), to };
    };

    (async () => {
      try {
        const meta: DateRangesResponse = await api.getDateRange();
        const lastDate = meta?.[dataset]?.lastDate;
        const to = lastDate ? lastDate.slice(0, 10) : format(new Date(), 'yyyy-MM-dd');
        const from = format(subDays(new Date(`${to}T00:00:00`), days - 1), 'yyyy-MM-dd');
        if (!cancelled) setRange({ from, to });
      } catch {
        if (!cancelled) setRange(fallback());
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dataset, days]);

  return range;
}
