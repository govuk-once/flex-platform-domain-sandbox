import type { Handler } from "@govuk-once/flex-domain-sdk";

import { udp } from "../udp.ts";
import { answer, failure } from "../utils/responses.ts";

// The caller token's `service` claim. The Frontdoor serves only the app, and the gateway refuses a
// call for any other service's user.
const REQUESTING_SERVICE = "app";

export const getTopics: Handler<"GET /v1/topics"> = async ({ caller, log }) => {
  const response = await udp.getTopics({
    requestingService: REQUESTING_SERVICE,
    requestingServiceUserId: caller.pairwiseId,
  });

  if (!response.ok) return failure("getTopics", response, log);
  return answer(response.data.data.topics.selectedTopics);
};

export const updateTopics: Handler<"PUT /v1/topics"> = async ({
  body,
  caller,
  log,
}) => {
  const response = await udp.updateTopics({
    requestingService: REQUESTING_SERVICE,
    requestingServiceUserId: caller.pairwiseId,
    payload: {
      data: {
        topics: {
          selectedTopics: body.topics,
        },
      },
    },
  });

  if (!response.ok) return failure("updateTopics", response, log);
  return answer(response.data.data.topics.selectedTopics);
};
