import type { Handler } from "@govuk-once/flex-domain-sdk";

import { failure } from "../utils/responses.ts";
import { VERSION } from "../version.ts";

// The caller's notification preferences, read from UDP, with the push ID UDP holds for them. The
// push ID is the caller's own, so this is the route that answers each caller differently.
export const getNotificationPreferences: Handler<
  "GET /v1/notification-preferences"
> = async ({ gateways, log }) => {
  const response = await gateways.udp.getNotificationPreferences();

  if (!response.ok) {
    return failure("udp", "getNotificationPreferences", response, log);
  }
  const { consentStatus, pushId } = response.data.data;
  return {
    status: 200,
    body: { consentStatus, pushId: pushId ?? null, version: VERSION },
  };
};
