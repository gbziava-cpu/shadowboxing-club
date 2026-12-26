import { useMemo } from 'react';
import { supabase, backendEnabled } from '../lib/supabase';
import { useStore } from '../store/AppStore';
import { createSupabaseAuth } from './supabaseAuth';
import { createMockAuth } from './mockAuth';
import type { AuthService } from './AuthService';

/** Picks the real backend when its keys are set, otherwise the mock. */
export function useAuth(): AuthService {
  const { demoLogin } = useStore();
  return useMemo(
    () => (backendEnabled && supabase ? createSupabaseAuth(supabase) : createMockAuth((n, e) => demoLogin(n, e, 'member'))),
    [demoLogin],
  );
}
