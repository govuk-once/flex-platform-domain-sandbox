import type { RequestContext } from "@govuk-once/flex-domain-sdk";
import {
  badGateway,
  gatewayTimeout,
  notFound,
} from "@govuk-once/flex-domain-sdk";

/** A gateway's error envelope: every gateway's client answers a failure with one. */
interface ErrorResponse {
  readonly error: { readonly code: string };
}

/**
 * A gateway's error envelope, as the caller sees it. Only what the gateway answered for is the
 * caller's to know: the code goes to the log.
 */
export function failure(
  gateway: string,
  operation: string,
  { error: { code } }: ErrorResponse,
  log: RequestContext["log"],
) {
  log.warn({ code }, `${gateway} refused ${operation}`);

  if (code === "NOT_FOUND") return notFound();
  if (code === "UPSTREAM_TIMEOUT") return gatewayTimeout();
  return badGateway();
}
