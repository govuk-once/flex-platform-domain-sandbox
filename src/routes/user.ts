import type { Handler } from "@govuk-once/flex-domain-sdk";

import { udp } from "../udp.ts";
import { failure } from "../utils/responses.ts";

// Creates the caller's record in UDP, which UDP needs before it keeps anything for them. The
// caller is the one the caller token names, and the gateway refuses any other. UDP leaves a record
// that exists as it is, so asking again changes nothing.
export const createUser: Handler<"POST /v1/user"> = async ({ caller, log }) => {
  const response = await udp.createUser({
    payload: { appId: caller.pairwiseId },
  });

  if (!response.ok) return failure("createUser", response, log);
  return { status: 204 };
};
