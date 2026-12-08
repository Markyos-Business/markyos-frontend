import type { ErrorEvent, init } from "@sentry/nextjs";

type DataCollection = NonNullable<NonNullable<Parameters<typeof init>[0]>["dataCollection"]>;

/**
 * What Sentry may send with an error: the error and its stack, nothing about
 * the person. Sentry 11 replaced `sendDefaultPii: false` with this option
 * and collects user info, cookies, headers, bodies, query strings and local
 * variables by default, so each is switched off here (9 Dec 2026). Shared by
 * the browser (instrumentation-client.ts) and the server (instrumentation.ts).
 */
export const SENTRY_DATA_COLLECTION: DataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  // A brand's text or a typed password could sit in a local variable.
  stackFrameVariables: false,
};

/**
 * The last word on every event before it leaves: no request body, cookies,
 * headers or query string, and no user beyond nothing at all. Sentry 11 still
 * attached a request body with the settings above (checked 9 Dec 2026), and
 * a default that changes in a later version shouldn't decide this.
 */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    delete event.request.headers;
    delete event.request.query_string;
  }
  delete event.user;
  return event;
}
