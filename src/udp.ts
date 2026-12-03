// The UDP gateway's client, created as the module loads. It reads `FLEX_ENVIRONMENT` on its first
// call, which a release sets on the function.

import { createUdpClient } from "@govuk-once/flex-gateway-udp-client";

export const udp = createUdpClient();
