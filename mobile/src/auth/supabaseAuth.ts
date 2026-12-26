import type { SupabaseClient } from '@supabase/supabase-js';
import type { AuthService } from './AuthService';

// Real accounts. The app store listens for the new session and loads the member's data.
export function createSupabaseAuth(sb: SupabaseClient): AuthService {
  return {
    kind: 'backend',
    async signIn(email, password) {
      const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
      if (!error) return { ok: true };
      if (/confirm/i.test(error.message)) return { ok: false, error: 'Confirm your email first. Check your inbox for the link.' };
      if (/invalid/i.test(error.message)) return { ok: false, error: 'Wrong email or password.' };
      return { ok: false, error: error.message };
    },
    async signUp(name, email, password) {
      const { data, error } = await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim() } } });
      if (error) return { ok: false, error: error.message };
      if (!data.session) return { ok: false, notice: 'Account created. Check your email to confirm it, then log in.' };
      return { ok: true };
    },
    async resetPassword(email) {
      const { error } = await sb.auth.resetPasswordForEmail(email.trim());
      return error ? error.message : 'If that email has an account, a reset link is on its way.';
    },
  };
}
