import { useState, useEffect } from 'react';

export interface HealthDataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useHealthData<T>(fetchFn: () => Promise<T>): HealthDataState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        const result = await fetchFn();
        if (mounted) {
          setData(result);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      mounted = false;
    };
  }, [fetchFn]);

  return { data, loading, error };
}
