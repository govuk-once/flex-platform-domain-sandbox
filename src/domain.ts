// The domain's routes. The platform forwards a request with the path after `/app/example`, so
// `/app/example/v1/hello` arrives here as `/v1/hello`. `flex build` builds the function from the
// default export.

import { defineDomain } from "@govuk-once/flex-domain-sdk";

import { hello, helloByName } from "./routes/hello.ts";
import { getTopics, updateTopics } from "./routes/topics.ts";
import { createUser } from "./routes/user.ts";
import {
  GreetingSchema,
  NameParamsSchema,
  TopicsBodySchema,
  TopicsSchema,
} from "./schemas.ts";

const domain = defineDomain({
  name: "example",
  description: "The Flex platform team's sandbox domain",
  routes: {
    "GET /v1/hello": {
      handler: hello,
      responses: { 200: GreetingSchema },
    },
    "GET /v1/hello/{name}": {
      handler: helloByName,
      params: NameParamsSchema,
      responses: { 200: GreetingSchema },
    },
    "POST /v1/user": {
      handler: createUser,
      description:
        "Create the caller's record in UDP, which UDP needs before it keeps their topics",
      responses: { 204: null, 404: null },
    },
    "GET /v1/topics": {
      handler: getTopics,
      description: "The topics the caller has selected, read from UDP",
      responses: { 200: TopicsSchema, 404: null },
    },
    "PUT /v1/topics": {
      handler: updateTopics,
      description: "Replace the topics the caller has selected, in UDP",
      body: TopicsBodySchema,
      responses: { 200: TopicsSchema, 404: null },
    },
  },
});

export default domain;

declare module "@govuk-once/flex-domain-sdk" {
  interface Register {
    readonly domain: typeof domain;
  }
}
