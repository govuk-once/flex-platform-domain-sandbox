import { describe, expect, it } from "vitest";

import { testClient } from "./client.ts";

const client = await testClient();

describe("POST /v1/user", () => {
  it("creates the caller's record in UDP", async () => {
    const response = await client.post("/v1/user");

    expect(response.status).toBe(204);
  });
});
