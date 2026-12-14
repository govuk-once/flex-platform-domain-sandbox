import type { Handler } from "@govuk-once/flex-domain-sdk";

import { failure } from "../utils/responses.ts";
import { VERSION } from "../version.ts";

type Topic = { readonly id: string; readonly title: string };

// The caller's topics as UDP holds them, with the version live.
const answer = (selectedTopics: readonly Topic[]) => ({
  status: 200 as const,
  body: { topics: [...selectedTopics], version: VERSION },
});

// The gateway sets whose topics a call is for from the caller token, so a call names no one.
export const getTopics: Handler<"GET /v1/topics"> = async ({
  gateways,
  log,
}) => {
  const response = await gateways.udp.getTopics();

  if (!response.ok) return failure("udp", "getTopics", response, log);
  return answer(response.data.data.topics.selectedTopics);
};

export const updateTopics: Handler<"PUT /v1/topics"> = async ({
  body,
  gateways,
  log,
}) => {
  const response = await gateways.udp.updateTopics({
    payload: { data: { topics: { selectedTopics: body.topics } } },
  });

  if (!response.ok) return failure("udp", "updateTopics", response, log);
  return answer(response.data.data.topics.selectedTopics);
};
