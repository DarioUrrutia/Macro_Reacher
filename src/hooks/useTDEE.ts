import { useMemo } from 'react';
import { calculateTargets } from '../services/tdee';
import type { UserProfile, MacroTargets } from '../types';

export function useTDEE(profile: UserProfile | null): MacroTargets | null {
  return useMemo(() => {
    if (!profile) return null;
    return calculateTargets(profile);
  }, [profile]);
}
