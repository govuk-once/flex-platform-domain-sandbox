import type { Handler } from "@govuk-once/flex-domain-sdk";

import { VERSION } from "../version.ts";

export const hello: Handler<"GET /v1/hello"> = () => ({
  status: 200,
  body: { message: "Hello from the example domain", version: VERSION },
});

export const helloByName: Handler<"GET /v1/hello/{name}"> = ({ params }) => ({
  status: 200,
  body: {
    message: `Hello, ${params.name}, from the example domain`,
    version: VERSION,
  },
});
