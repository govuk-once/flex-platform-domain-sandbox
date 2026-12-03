import { beforeEach, describe, expect, it, vi } from "vitest";

import { udp } from "../udp.ts";
import { createUser } from "./user.ts";

vi.mock("../udp.ts", () => ({ udp: { createUser: vi.fn() } }));

const udpCreateUser = vi.mocked(udp.createUser);

// The parts of the handler's context it reads.
const context = {
  caller: { pairwiseId: "pairwise-1", pushId: "push-1" },
  log: { warn: vi.fn() },
  signal: new AbortController().signal,
} as unknown as Parameters<typeof createUser>[0];

beforeEach(() => {
  udpCreateUser.mockReset();
});

describe("createUser", () => {
  it("creates the caller in UDP, by the ID the caller token names", async () => {
    udpCreateUser.mockResolvedValue({
      ok: true,
      outcome: "no_content",
      data: null,
    });

    expect(await createUser(context)).toEqual({ status: 204 });
    expect(udpCreateUser).toHaveBeenCalledWith({
      payload: { appId: "pairwise-1" },
    });
  });

  it.each([
    ["UPSTREAM_TIMEOUT", 504],
    ["UPSTREAM_ERROR", 502],
    ["SECURE_VALUE_MISMATCH", 502],
  ] as const)("answers UDP's %s with a %i", async (code, status) => {
    udpCreateUser.mockResolvedValue({ ok: false, error: { code } });

    expect(await createUser(context)).toEqual({ status });
  });
});
