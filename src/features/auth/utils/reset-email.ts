/**
 * The email typed on the login form, handed to the reset page without
 * putting it in the address bar, where it would stay in the browser's
 * history and in server logs (review, 23 Dec 2026). "Forgot password" opens
 * the reset page without a reload, so this module's memory carries it; one
 * read takes it. A reload simply starts empty, and `?email=` links still work.
 */
let handed = "";

export function rememberResetEmail(email: string) {
  handed = email.trim();
}

export function takeResetEmail(): string {
  const email = handed;
  handed = "";
  return email;
}
