import { describe, expect, it } from "vitest";

import { VERSION } from "../src/version.ts";
import { testClient } from "./client.ts";

const client = await testClient();

describe("GET /v1/hello", () => {
  it("greets the caller with the version live", async () => {
    const response = await client.get("/v1/hello");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Hello from the example domain",
      version: VERSION,
    });
  });
});

describe("GET /v1/hello/{name}", () => {
  it("greets the caller by the name in the path", async () => {
    const response = await client.get("/v1/hello/Ada");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      message: "Hello, Ada, from the example domain",
      version: VERSION,
    });
  });
});
