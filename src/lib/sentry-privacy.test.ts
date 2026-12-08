import { describe, expect, it } from "vitest";
import type { ErrorEvent } from "@sentry/nextjs";
import { scrubEvent } from "./sentry-privacy";

describe("scrubEvent", () => {
  it("drops the request body, cookies, headers, query and user", () => {
    const event = {
      type: undefined,
      message: "boom",
      user: { id: "42", email: "nour@example.com", ip_address: "10.0.0.1" },
      request: {
        url: "https://app.markyos.com/w/x",
        data: '{"password":"p"}',
        cookies: { markyos_refresh: "secret" },
        headers: { authorization: "Bearer t" },
        query_string: "token=abc",
      },
    } as unknown as ErrorEvent;
    const out = scrubEvent(event);
    expect(out.message).toBe("boom");
    expect(out.request).toEqual({ url: "https://app.markyos.com/w/x" });
    expect(out.user).toBeUndefined();
  });
});
