import { describe, expect, it } from "vitest";

import { VERSION } from "../src/version.ts";
import { testClient } from "./client.ts";

const client = await testClient();

describe("GET /v1/notifications", () => {
  it("answers with the caller's notifications from UNS", async () => {
    const response = await client.get("/v1/notifications");

    expect(response.status).toBe(200);
    // What UNS's fixture answers: the message's title and body where it has them, the
    // notification's otherwise.
    expect(await response.json()).toEqual({
      notifications: [
        {
          id: "mock-notification-0001",
          status: "RECEIVED",
          title: "Vehicle tax reminder",
          body: "The vehicle tax for your car runs out on 1 January. You can tax it online.",
          sender: "DVLA",
          dispatchedAt: "2026-12-01T09:00:00.000Z",
        },
        {
          id: "mock-notification-0002",
          status: "READ",
          title: "Welcome to the GOV.UK app",
          body: "Find out what you can do in the app.",
          sender: "GOV.UK",
          dispatchedAt: "2026-11-20T14:30:00.000Z",
        },
      ],
      version: VERSION,
    });
  });
});
