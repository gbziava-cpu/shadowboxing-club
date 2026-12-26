// Screens talk to this interface only, so the backend can change without touching them.
export type AuthResult =
  | { ok: true }                      // signed in; the app navigates on its own
  | { ok: false; error: string }      // show this error
  | { ok: false; notice: string };    // not an error, e.g. "check your email"

export interface AuthService {
  /** 'backend' = real accounts; 'mock' = demo data on this phone. */
  kind: 'backend' | 'mock';
  signIn(email: string, password: string): Promise<AuthResult>;
  signUp(name: string, email: string, password: string): Promise<AuthResult>;
  /** Returns a message to show either way. */
  resetPassword(email: string): Promise<string>;
}
