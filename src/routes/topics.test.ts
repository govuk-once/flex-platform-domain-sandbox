import { beforeEach, describe, expect, it, vi } from "vitest";

import { udp } from "../udp.ts";
import { VERSION } from "../version.ts";
import { getTopics, updateTopics } from "./topics.ts";

vi.mock("../udp.ts", () => ({
  udp: { getTopics: vi.fn(), updateTopics: vi.fn() },
}));

const udpGetTopics = vi.mocked(udp.getTopics);
const udpUpdateTopics = vi.mocked(udp.updateTopics);

const TOPICS = [{ id: "t1", title: "Tax" }];
const STORED = {
  ok: true,
  outcome: "ok",
  data: { data: { topics: { selectedTopics: TOPICS } } },
} as const;

// The parts of the handlers' context they read.
const context = {
  caller: { pairwiseId: "pairwise-1", pushId: "push-1" },
  log: { warn: vi.fn() },
  signal: new AbortController().signal,
};
const getContext = context as unknown as Parameters<typeof getTopics>[0];
const updateContext = {
  ...context,
  body: { topics: TOPICS },
} as unknown as Parameters<typeof updateTopics>[0];

beforeEach(() => {
  udpGetTopics.mockReset();
  udpUpdateTopics.mockReset();
});

describe("getTopics", () => {
  it("asks UDP for the caller's topics, as the app's user", async () => {
    udpGetTopics.mockResolvedValue(STORED);

    expect(await getTopics(getContext)).toEqual({
      status: 200,
      body: { topics: TOPICS, version: VERSION },
    });
    expect(udpGetTopics).toHaveBeenCalledWith({
      requestingService: "app",
      requestingServiceUserId: "pairwise-1",
    });
  });
});

describe("updateTopics", () => {
  it("replaces the caller's topics in UDP, as the app's user", async () => {
    udpUpdateTopics.mockResolvedValue(STORED);

    expect(await updateTopics(updateContext)).toEqual({
      status: 200,
      body: { topics: TOPICS, version: VERSION },
    });
    expect(udpUpdateTopics).toHaveBeenCalledWith({
      requestingService: "app",
      requestingServiceUserId: "pairwise-1",
      payload: { data: { topics: { selectedTopics: TOPICS } } },
    });
  });
});

describe.each([
  ["getTopics", () => getTopics(getContext), udpGetTopics],
  ["updateTopics", () => updateTopics(updateContext), udpUpdateTopics],
] as const)("%s", (_, call, operation) => {
  it.each([
    ["NOT_FOUND", 404],
    ["UPSTREAM_TIMEOUT", 504],
    ["UPSTREAM_ERROR", 502],
    ["SECURE_VALUE_MISMATCH", 502],
  ] as const)("answers UDP's %s with a %i", async (code, status) => {
    operation.mockResolvedValue({ ok: false, error: { code } });

    expect(await call()).toEqual({ status });
  });
});
