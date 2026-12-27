import { afterEach, expect, it, vi } from "vitest";
import { api, ApiError } from "@/lib/api/client";
import { getDeleteBlocker } from "./deletion.api";

vi.mock("@/lib/api/client", async (original) => ({ ...(await original<object>()), api: vi.fn() }));
afterEach(() => vi.mocked(api).mockReset());

it("passes on the server's reason, and lets a brand already gone be cleared", async () => {
  vi.mocked(api).mockResolvedValueOnce({ blocker: "cancel_plan" });
  expect(await getDeleteBlocker("b 1")).toBe("cancel_plan");
  expect(api).toHaveBeenCalledWith("/brands/b%201/deletion/");
  vi.mocked(api).mockRejectedValueOnce(new ApiError("Not found.", 404));
  expect(await getDeleteBlocker("b1")).toBeNull();
  vi.mocked(api).mockRejectedValueOnce(new ApiError("down", 503));
  await expect(getDeleteBlocker("b1")).rejects.toThrow("down");
});
