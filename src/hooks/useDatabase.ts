import { useEffect, useState } from 'react';
import { getDatabase } from '../db/database';

export function useDatabase() {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDatabase()
      .then(() => setIsReady(true))
      .catch((e) => setError(e.message));
  }, []);

  return { isReady, error };
}
