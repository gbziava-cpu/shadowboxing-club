import type { AuthService } from './AuthService';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Demo mode: no server. Any email and 8+ character password works.
export function createMockAuth(demoLogin: (name: string, email: string) => void): AuthService {
  return {
    kind: 'mock',
    async signIn(email) {
      await wait(500);
      demoLogin(email.split('@')[0], email.trim());
      return { ok: true };
    },
    async signUp(name, email) {
      await wait(500);
      demoLogin(name.trim(), email.trim());
      return { ok: true };
    },
    async resetPassword() {
      await wait(300);
      return 'Demo mode: there is no real account, so no email is sent.';
    },
  };
}
