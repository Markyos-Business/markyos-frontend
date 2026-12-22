import { EMAIL_RE } from "../constants";

export type LoginValidation = { email?: "required" | "invalid"; password?: boolean };

/** What's missing or wrong before the login form is sent; empty when nothing is. */
export function validateLogin(email: string, password: string): LoginValidation {
  const out: LoginValidation = {};
  if (!email.trim()) out.email = "required";
  else if (!EMAIL_RE.test(email.trim())) out.email = "invalid";
  if (!password) out.password = true;
  return out;
}
