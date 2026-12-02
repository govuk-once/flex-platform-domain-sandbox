import type { RequestContext } from "@govuk-once/flex-domain-sdk";
import {
  badGateway,
  gatewayTimeout,
  notFound,
} from "@govuk-once/flex-domain-sdk";
import type { ErrorResponse } from "@govuk-once/flex-gateway-udp-client";

import { VERSION } from "../version.ts";

type Topic = { readonly id: string; readonly title: string };

/** The caller's topics as UDP holds them, with the version live. */
export const answer = (selectedTopics: readonly Topic[]) => ({
  status: 200 as const,
  body: { topics: [...selectedTopics], version: VERSION },
});

/**
 * UDP's error envelope, as the caller sees it. Only what the gateway answered for is the caller's
 * to know: the code goes to the log.
 */
export function failure(
  operation: string,
  { error: { code } }: ErrorResponse,
  log: RequestContext["log"],
) {
  log.warn({ code }, `udp refused ${operation}`);

  if (code === "NOT_FOUND") return notFound();
  if (code === "UPSTREAM_TIMEOUT") return gatewayTimeout();
  return badGateway();
}
