import type { Handler } from "@govuk-once/flex-domain-sdk";

import { failure } from "../utils/responses.ts";

// Creates the caller's record in UDP, which UDP needs before it keeps anything for them. The
// gateway sets the record's ID from the caller token, so the record is always the caller's own. UDP
// leaves a record that exists as it is, so asking again changes nothing.
export const createUser: Handler<"POST /v1/user"> = async ({
  gateways,
  log,
}) => {
  const response = await gateways.udp.createUser();

  if (!response.ok) return failure("udp", "createUser", response, log);
  return { status: 204 };
};
