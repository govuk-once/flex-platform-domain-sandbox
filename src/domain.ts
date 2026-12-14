// The domain's routes. The platform forwards a request with the path after `/app/example`, so
// `/app/example/v1/hello` arrives here as `/v1/hello`. `flex build` builds the function from the
// default export.

import { defineDomain } from "@govuk-once/flex-domain-sdk";
import { createUdpClient } from "@govuk-once/flex-gateway-udp-client";
import { createUnsClient } from "@govuk-once/flex-gateway-uns-client";

import { hello, helloByName } from "./routes/hello.ts";
import { getNotifications } from "./routes/notifications.ts";
import { getNotificationPreferences } from "./routes/preferences.ts";
import { getTopics, updateTopics } from "./routes/topics.ts";
import { createUser } from "./routes/user.ts";
import {
  GreetingSchema,
  NameParamsSchema,
  NotificationPreferencesSchema,
  NotificationsSchema,
  TopicsBodySchema,
  TopicsSchema,
} from "./schemas.ts";

const domain = defineDomain({
  name: "example",
  description: "The Flex platform team's sandbox domain",
  // The SDK makes each client as the function starts, and gives it to each handler as
  // `gateways.<name>`. A test gives each its mock in place.
  gateways: { udp: createUdpClient, uns: createUnsClient },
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
    "GET /v1/notifications": {
      handler: getNotifications,
      description: "The caller's notifications, read from UNS",
      responses: { 200: NotificationsSchema, 404: null },
    },
    "GET /v1/notification-preferences": {
      handler: getNotificationPreferences,
      description:
        "The caller's notification preferences, with the push ID UDP holds for them",
      responses: { 200: NotificationPreferencesSchema, 404: null },
    },
  },
});

export default domain;

declare module "@govuk-once/flex-domain-sdk" {
  interface Register {
    readonly domain: typeof domain;
  }
}
