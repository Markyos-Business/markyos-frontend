import { clearSignupRef, signupRefBody } from "../utils/signup-ref";
import { ApiError, api, setAccessToken } from "@/lib/api/client";
import type { Account, AccountType, Lang } from "@/types";
import { classifyLoginFailure, LoginFailureError } from "../utils/login-failure";
import type {
  ApiAccount,
  CodePurpose,
  GoogleSignInBody,
  GoogleSignInResponse,
  GoogleSignInResult,
  SignInCodeRequired,
  SignupResponse,
  VerificationRequired,
} from "../types";

const ms = (iso: string | null) => (iso ? Date.parse(iso) : null);

/**
 * The server's account in the store's `Account` shape.
 *
 * `password` is empty on purpose: with a backend, no form of the password —
 * not even a derived key — is kept in the browser.
 */
export function toAccount(a: ApiAccount): Account {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    password: "",
    passwordUpdatedAt: ms(a.passwordUpdatedAt),
    createdAt: ms(a.createdAt) ?? Date.now(),
    lastLoginAt: ms(a.lastLoginAt),
    adminLang: a.adminLang,
    role: a.role,
    accountType: a.accountType,
    isAdmin: a.isAdmin,
    avatarUrl: a.avatarUrl,
    twoFactorEnabled: a.twoFactorEnabled,
    twoFactorRequired: a.twoFactorRequired ?? false,
    pendingEmail: a.pendingEmail,
    hasPassword: a.hasPassword,
    trialEndsAt: ms(a.trialEndsAt ?? null),
  };
}

export async function signup(
  name: string,
  email: string,
  accountType: AccountType,
  language?: Lang
): Promise<SignupResponse> {
  // No password and no session yet: both come from the emailed link.
  const res = await api<SignupResponse>("/auth/signup/", {
    method: "POST",
    // Where the sign-up came from (a Made with Markyos badge), if anywhere.
    // The language they signed up in: the app opens in it (billing epic 2.2).
    body: { name, email, accountType, ...(language ? { language } : {}), ...signupRefBody() },
  });
  clearSignupRef();
  return res;
}

/** Checks an emailed code (a signup's, or a two-step sign-in's) and signs in. */
export async function verifyEmail(email: string, code: string, remember = true, purpose: CodePurpose = "register"): Promise<Account> {
  await pendingLogout;
  const res = await api<{ access: string }>("/auth/otp/verify/", {
    method: "POST",
    body: { email, code, purpose, remember },
  });
  setAccessToken(res.access);
  return fetchMe();
}

/** Emails a fresh code for the same purpose. */
export async function resendVerification(email: string, purpose: CodePurpose = "register"): Promise<void> {
  await api<void>("/auth/otp/resend/", { method: "POST", body: { email, purpose } });
}

export async function login(
  email: string,
  password: string,
  remember = true
): Promise<Account | VerificationRequired | SignInCodeRequired> {
  await pendingLogout;
  const res = await api<{ access?: string; requires_otp?: boolean } | VerificationRequired>("/auth/login/", {
    method: "POST",
    body: { email, password, remember },
  }).catch((error: unknown) => {
    throw new LoginFailureError(classifyLoginFailure(error, true), error);
  });
  // Signed up but never confirmed: the server has emailed a fresh code.
  if ("requiresVerification" in res) return res;
  // Two-step sign-in: the server has emailed a code; no session yet.
  if (res.requires_otp) return { requiresSignInCode: true, email };
  if (!res.access) throw new ApiError("Sign-in didn't go through. Try again.", 500);
  setAccessToken(res.access);
  return fetchMe();
}

/**
 * Continue with Google. Send the popup's `code`, or — for someone new — the
 * `signupToken` the first call returned plus the account type they picked.
 */
export async function googleSignIn(body: GoogleSignInBody): Promise<GoogleSignInResult> {
  await pendingLogout;
  const res = await api<GoogleSignInResponse>("/auth/google/", { method: "POST", body: { ...body, ...signupRefBody() } });
  if (res.needsAccountType) {
    return { kind: "needsAccountType", signupToken: res.signupToken, name: res.name, email: res.email };
  }
  // Signed in: a new account took the attribution, an existing one never needed it.
  clearSignupRef();
  setAccessToken(res.access);
  return { kind: "signedIn", account: await fetchMe() };
}

// Register the transition before flushing edits so every sign-in method waits
// for both the old cookie revocation and access-token cleanup.
let pendingLogout: Promise<void> = Promise.resolve();

export function logout(flush: () => Promise<void> = async () => {}): Promise<void> {
  const flushed = flush();
  pendingLogout = pendingLogout.then(async () => {
    try {
      await flushed;
      await api<void>("/auth/logout/", { method: "POST" });
    } finally {
      setAccessToken(null);
    }
  }).catch(() => undefined);
  return pendingLogout;
}

export async function fetchMe(): Promise<Account> {
  return toAccount(await api<ApiAccount>("/auth/me/"));
}

/** Sends the confirmation for a pending email change again. */
export async function resendEmailChange(): Promise<Account> {
  return toAccount(await api<ApiAccount>("/auth/email-change/", { method: "POST" }));
}

/** Drops a pending email change; the current email stays. */
export async function cancelEmailChange(): Promise<Account> {
  return toAccount(await api<ApiAccount>("/auth/email-change/", { method: "DELETE" }));
}

/** The link from the new inbox. Works signed out; resolves to the email now on the account. */
export async function confirmEmailChange(token: string): Promise<string> {
  const res = await api<{ email: string }>("/auth/email-change/confirm/", { method: "POST", body: { token } });
  return res.email;
}

export async function updateMe(
  patch: Partial<{ name: string; email: string; adminLang: Lang | null }>
): Promise<Account> {
  return toAccount(await api<ApiAccount>("/auth/me/", { method: "PATCH", body: patch }));
}

export async function changePassword(current: string, next: string): Promise<void> {
  // The server ends every session and hands this browser a fresh one.
  const res = await api<{ access?: string }>("/auth/password-change/", {
    method: "POST",
    body: { old_password: current, new_password: next },
  });
  if (res?.access) setAccessToken(res.access);
}

/** Always resolves the same way, whether or not the address has an account. */
export async function requestPasswordReset(email: string): Promise<void> {
  await api<void>("/auth/password-forgot/", { method: "POST", body: { email } });
}

/** Sets the password from an emailed link; the server signs this browser in. */
export async function resetPassword(token: string, password: string): Promise<{ account: Account; firstTime: boolean }> {
  await pendingLogout;
  const res = await api<{ access: string; firstTime: boolean }>("/auth/password-reset/", {
    method: "POST",
    body: { token, password },
  });
  setAccessToken(res.access);
  return { account: await fetchMe(), firstTime: res.firstTime };
}
