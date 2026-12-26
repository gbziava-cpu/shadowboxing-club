export const validEmail = (e: string) => /^\S+@\S+\.\S+$/.test(e.trim());
export const emailError = (e: string) => (!e.trim() ? 'Enter your email.' : !validEmail(e) ? 'That email doesn’t look right.' : '');
export const passwordError = (p: string) => (!p ? 'Enter your password.' : p.length < 8 ? 'Use at least 8 characters.' : '');
export const nameError = (n: string) => (!n.trim() ? 'Enter your name.' : '');
