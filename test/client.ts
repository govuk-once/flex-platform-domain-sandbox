// The test client every `.api.test.ts` file sends through: in process, with each gateway answered
// by its mock from the gateway's fixtures, or, in the pipeline's test step, through the Frontdoor
// to the deployed domain as new test users.

import { createTestClient } from "@govuk-once/flex-domain-sdk/testing";
import { createMockUdpClient } from "@govuk-once/flex-gateway-udp-client/mock";
import { createMockUnsClient } from "@govuk-once/flex-gateway-uns-client/mock";

import domain from "../src/domain.ts";

export const testClient = (callers?: readonly string[]) =>
  createTestClient(domain, {
    gateways: { udp: createMockUdpClient, uns: createMockUnsClient },
    ...(callers === undefined ? {} : { callers }),
  });
