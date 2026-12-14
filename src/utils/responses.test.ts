import { describe, expect, it, vi } from "vitest";

import { failure } from "./responses.ts";

// The gateways' fixtures answer no error for these operations, so the mapping is tested here.
const log = { warn: vi.fn() } as unknown as Parameters<typeof failure>[3];

describe("failure", () => {
  it.each([
    ["NOT_FOUND", 404],
    ["UPSTREAM_TIMEOUT", 504],
    ["UPSTREAM_ERROR", 502],
    ["UNAUTHENTICATED", 502],
  ])("answers a gateway's %s with a %i", (code, status) => {
    expect(failure("udp", "getTopics", { error: { code } }, log)).toEqual({
      status,
    });
  });

  it("logs the code, and nothing else of the failure", () => {
    failure(
      "uns",
      "getNotifications",
      { error: { code: "RATE_LIMITED" } },
      log,
    );

    expect(log.warn).toHaveBeenCalledWith(
      { code: "RATE_LIMITED" },
      "uns refused getNotifications",
    );
  });
});
