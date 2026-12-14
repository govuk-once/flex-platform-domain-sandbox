import type { Handler } from "@govuk-once/flex-domain-sdk";

import { failure } from "../utils/responses.ts";
import { VERSION } from "../version.ts";

// The caller's notifications, read from UNS. The gateway sets whose they are from the caller
// token's push ID, so the call names no one.
export const getNotifications: Handler<"GET /v1/notifications"> = async ({
  gateways,
  log,
}) => {
  const response = await gateways.uns.getNotifications();

  if (!response.ok) return failure("uns", "getNotifications", response, log);
  return {
    status: 200,
    body: {
      notifications: response.data.map((notification) => ({
        id: notification.NotificationID,
        status: notification.Status,
        title: notification.MessageTitle ?? notification.NotificationTitle,
        body: notification.MessageBody ?? notification.NotificationBody,
        sender: notification.Metadata.Sender.DisplayName,
        dispatchedAt: notification.DispatchedDateTime,
      })),
      version: VERSION,
    },
  };
};
