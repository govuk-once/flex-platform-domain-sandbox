import { describe, expect, it } from "vitest";

import { VERSION } from "../src/version.ts";
import { testClient } from "./client.ts";

// What UDP's fixtures answer every read and write of a caller's topics with. The mock keeps
// nothing, so a write answers with these too, whatever it sent.
const FIXTURE_TOPICS = [
  { id: "driving-and-transport", title: "Driving and transport" },
  { id: "benefits", title: "Benefits" },
];

const client = await testClient();

describe("GET /v1/topics", () => {
  it("answers with the caller's topics from UDP", async () => {
    const response = await client.get("/v1/topics");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      topics: FIXTURE_TOPICS,
      version: VERSION,
    });
  });
});

describe("PUT /v1/topics", () => {
  it("answers with the topics UDP holds after the write", async () => {
    const response = await client.put("/v1/topics", {
      topics: [{ id: "benefits", title: "Benefits" }],
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      topics: FIXTURE_TOPICS,
      version: VERSION,
    });
  });

  it("refuses topics that aren't UDP's shape", async () => {
    const response = await client.put("/v1/topics", {
      topics: [{ id: "", title: "Benefits" }],
    });

    expect(response.status).toBe(400);
  });
});
