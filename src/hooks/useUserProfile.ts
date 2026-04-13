import { useEffect, useState, useCallback } from 'react';
import { getUserProfile, createUserProfile, updateUserProfile } from '../db/queries/user';
import type { UserProfile } from '../types';

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const p = await getUserProfile();
    setProfile(p);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = useCallback(async (data: Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>) => {
    await createUserProfile(data);
    await load();
  }, [load]);

  const update = useCallback(async (updates: Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>) => {
    await updateUserProfile(updates);
    await load();
  }, [load]);

  return { profile, loading, save, update, reload: load };
}
