import type { TestClient } from "@govuk-once/flex-domain-sdk/testing";
import { describe, expect, it } from "vitest";

import { VERSION } from "../src/version.ts";
import { testClient } from "./client.ts";

// A second caller beside the default one. UDP's fixture answers with the push ID of whoever asks,
// so the two callers' answers differ only if each request carries its own caller's token.
const client = await testClient(["second"]);

async function pushIdOf(caller: TestClient): Promise<unknown> {
  const response = await caller.get("/v1/notification-preferences");
  const { pushId } = (await response.json()) as { pushId: unknown };
  return pushId;
}

describe("GET /v1/notification-preferences", () => {
  it("answers with the caller's preferences from UDP", async () => {
    const response = await client.get("/v1/notification-preferences");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      consentStatus: "accepted",
      pushId: expect.any(String) as unknown,
      version: VERSION,
    });
  });

  // The platform sets the callers' IDs, so the test compares them rather than naming them.
  it("answers each caller with their own push ID", async () => {
    const first = await pushIdOf(client);
    const second = await pushIdOf(client.as("second"));

    expect(first).toEqual(expect.any(String));
    expect(second).toEqual(expect.any(String));
    expect(second).not.toEqual(first);
  });
});
