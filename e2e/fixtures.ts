/* eslint-disable @typescript-eslint/no-explicit-any -- API responses in tests are read loosely; the backend has its own typed tests. */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test as base, expect, type Page } from "@playwright/test";

export const API = process.env.E2E_API ?? "http://localhost:8010/api/v1";
export const PASSWORD = "a long enough passphrase";

type CallOptions = { method?: string; body?: unknown; token?: string };

/** The backend API, straight: for setting up what a test isn't about. */
export async function call<T = any>(path: string, { method = "GET", body, token }: CallOptions = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(data)}`);
  return data as T;
}

const backendDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  process.env.E2E_BACKEND_DIR ?? "../markyos-backend"
);

/** Runs a line of Python in the backend's Django shell and returns what it prints. */
export function djangoShell(code: string): string {
  const out = execFileSync(process.env.E2E_PYTHON ?? "python3", ["manage.py", "shell", "-c", code], { cwd: backendDir });
  return out.toString().trim().split("\n").pop() ?? "";
}

/**
 * The "set your password" link emailed to `email`, read where the inbox would
 * be: the backend's database (dev email only prints to its console).
 */
export function setupLink(email: string): string {
  const token = djangoShell(
    `from apps.authentication.models import PasswordResetToken; print(PasswordResetToken.objects.filter(user__email=${JSON.stringify(email)}).latest("created_at").token)`
  );
  return `/reset?token=${token}&setup=1`;
}

/** Follows the emailed link and sets the password, as a new account does. */
export async function setPasswordFromEmail(page: Page, email: string, password = PASSWORD) {
  await expect(page.getByText("Check your email")).toBeVisible();
  await page.goto(setupLink(email));
  await expect(page.getByText("Set your password")).toBeVisible();
  await page.getByLabel("New password", { exact: true }).fill(password);
  await page.getByLabel("Confirm new password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Set password and continue" }).click();
}

const stamp = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

export type Studio = { email: string; token: string; name: string };

/**
 * `trial`: keep the 14-day trial a new account starts with; by default it is over, so the Free rules apply.
 * `type`: the account type (pricing v5.2: Freelancer and Studio plans cover the account, Company's each brand).
 */
export async function newStudio(name = "Layla Haddad", { trial = false, type = "studio" as "studio" | "freelancer" | "company" } = {}): Promise<Studio> {
  const email = `e2e-${stamp()}@example.com`;
  await call("/auth/signup/", { method: "POST", body: { name, email, accountType: type } });
  // Usable once the password is set from the emailed link, which signs in.
  const token = new URLSearchParams(setupLink(email).split("?")[1]).get("token");
  const { access } = await call("/auth/password-reset/", { method: "POST", body: { token, password: PASSWORD } });
  if (!trial) djangoShell(`from django.utils import timezone; from apps.accounts.models import User; User.objects.filter(email=${JSON.stringify(email)}).update(trial_ends_at=timezone.now(), trial_started_at=None, trial_notices=2)`);
  return { email, token: access, name };
}

export type Brand = { id: string; slug: string; clientEmail: string };

/** A brand with Omar Aziz on its team as the client. */
/**
 * `publishable` adds what the server requires before it publishes (an attached
 * logo and one colour); without it the brand is as bare as a new one.
 */
export async function newBrand(studio: Studio, name = "Wadi Rum Coffee", { publishable = false, client = true } = {}): Promise<Brand> {
  const s = stamp();
  const brand = { id: `b-${s}`, slug: `wadi-rum-${s}`, clientEmail: `omar-${s}@example.org` };
  await call("/brands/", {
    method: "POST",
    token: studio.token,
    body: {
      data: {
        id: brand.id,
        slug: brand.slug,
        name,
        stage: "discovery",
        primaryLocale: "en",
        colors: publishable ? [{ id: "c1", name: "Sand", hex: "#C2A878" }] : [],
        ...(publishable ? { logo: { symbol: { phase: "attached", url: "/media/e2e-mark.svg" } } } : {}),
        // A Company brand has no client role, so its brands are made with `client: false`.
        team: client ? [{ id: "omar", name: "Omar Aziz", email: brand.clientEmail, role: "client" }] : [],
      },
    },
  });
  return brand;
}

/**
 * Subscribes a brand as a PayPal webhook would: an active monthly plan, paid
 * now. A brand without a plan has no editors and can't go live (billing epic).
 */
export function payBrand(brandId: string) {
  djangoShell(
    `from datetime import timedelta; from django.utils import timezone; from apps.brands.models import Checkout, Workspace; w=Workspace.objects.get(pk=${JSON.stringify(brandId)}); now=timezone.now(); Checkout.objects.create(workspace=w, buyer=w.owner, provider="paypal", plan="subscription", account_type=w.owner.account_type or "studio", plan_key="paypal_plan", amount=2900, status="active", paid_at=now, current_period_end=now+timedelta(days=30), session_id=${JSON.stringify(`pp_${brandId}`)}, subscription_id=${JSON.stringify(`I-${brandId}`)})`,
  );
}

/** A Studio or Freelancer plan as pricing v5.2 sells it: it covers the account's brands and is carried by this one. */
export function payAccount(brandId: string, interval: "month" | "year" = "month") {
  payBrand(brandId);
  djangoShell(
    `from apps.brands.models import Checkout; c=Checkout.objects.select_related("workspace").get(subscription_id=${JSON.stringify(`I-${brandId}`)}); c.scope="account"; c.account_id=c.workspace.owner_id; c.interval=${JSON.stringify(interval)}; c.amount=${interval === "year" ? 29000 : 2900}; c.save()`,
  );
}

/** A Rebrand form left as a draft (never sent). */
export async function draftForm(studio: Studio, brand: Brand, name = "Wadi Rum Coffee kickoff", primaryLanguage: "ar" | "en" = "ar") {
  return call("/discovery/forms/", {
    method: "POST",
    token: studio.token,
    body: { brandId: brand.id, name, templateKey: "rebrand", languages: ["ar", "en"], primaryLanguage },
  });
}

/** A Rebrand form, sent; only its first text question is required. */
export async function sentForm(studio: Studio, brand: Brand, name = "Wadi Rum Coffee rebrand") {
  const form = await call("/discovery/forms/", {
    method: "POST",
    token: studio.token,
    body: { brandId: brand.id, name, templateKey: "rebrand", languages: ["ar", "en"], primaryLanguage: "ar" },
  });
  const questions = form.sections.flatMap((s: any) => s.questions);
  const first = questions.find((q: any) => q.type === "text");
  for (const q of questions) {
    const required = q.id === first.id;
    if (q.required !== required) {
      await call(`/discovery/forms/${form.id}/questions/${q.id}/`, { method: "PATCH", token: studio.token, body: { required } });
    }
  }
  return call(`/discovery/forms/${form.id}/send/`, { method: "POST", token: studio.token, body: { recipientName: "Omar Aziz" } });
}

/** The client answers the form's first text question in Arabic and submits. */
export async function submitAsClient(form: any, answer = "نحمّص القهوة في وادي رم ونبيعها في عمّان.") {
  const first = form.sections.flatMap((s: any) => s.questions).find((q: any) => q.type === "text");
  const saved = await call(`/public/forms/${form.publicToken}/answers/`, { method: "POST", body: { answers: { [first.id]: answer }, language: "ar" } });
  await call(`/public/forms/${form.publicToken}/submit/`, { method: "POST", body: { resumeToken: saved.resumeToken } });
  return first.id as string;
}

/**
 * Signs in an account that always gets the emailed code (admins and content
 * managers, audit SEC-2): the password, then the newest sign-in code, read
 * from the backend's database where the inbox would be.
 */
export async function signInWithCode(page: Page, studio: Studio, landing: RegExp = /\/(admin|brands)/) {
  await page.goto("/login?lang=en");
  await page.getByLabel("Email").fill(studio.email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.getByRole("heading", { name: "Enter your sign-in code" }).waitFor();
  const code = djangoShell(
    `from apps.authentication.models import OTPCode; print(OTPCode.objects.filter(user__email=${JSON.stringify(studio.email)}, purpose="login").latest("created_at").code)`
  );
  await page.getByLabel("Sign-in code (6 digits)").click();
  await page.keyboard.type(code);
  const submit = page.getByRole("button", { name: /^(Sign in|Log in|Confirm)/ });
  if (await submit.isEnabled().catch(() => false)) await submit.click().catch(() => {});
  await page.waitForURL(landing);
}

export async function signIn(page: Page, studio: Studio) {
  await page.goto("/login?lang=en");
  await page.getByLabel("Email").fill(studio.email);
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/\/brands/);
}

/**
 * Every test fails on an uncaught page error or a console error. 401s are the
 * anonymous session check every page makes; 404/410 are links a test expects
 * to be dead.
 */
export const test = base.extend<{ consoleErrors: string[]; expectedErrors: RegExp[] }>({
  /** Console errors a test causes on purpose, e.g. a refused sign-up's 400. */
  expectedErrors: [[], { option: true }],
  consoleErrors: [
    async ({ page, expectedErrors }, use) => {
      // These journeys assert English labels; the product defaults to Arabic.
      await page.addInitScript(() => {
        if (!localStorage.getItem("markyos.lang")) localStorage.setItem("markyos.lang", "en");
      });
      const errors: string[] = [];
      // Resizing the window in the middle of a page change skips the animation; the browser says so.
      const RESIZED = /Transition was aborted.*Viewport size changed/;
      const allowed = [/status of (401|404|410)/, ...expectedErrors];
      page.on("pageerror", (e) => {
        if (!RESIZED.test(e.message)) errors.push(e.message);
      });
      page.on("console", (m) => {
        if (m.type() === "error" && !allowed.some((r) => r.test(m.text()))) errors.push(m.text());
      });
      await use(errors);
      expect(errors, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/**
 * Draws the pages opened after this in one theme. The app is light until
 * someone picks dark, whatever the device says, so `emulateMedia` alone leaves
 * it light. Call it once signed in, then `expectTheme` after the page opens.
 */
export async function setTheme(page: Page, theme: "light" | "dark") {
  await page.emulateMedia({ colorScheme: theme });
  await page.evaluate((t) => localStorage.setItem("markyos:theme", t), theme);
}

export async function expectTheme(page: Page, theme: "light" | "dark") {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
}
