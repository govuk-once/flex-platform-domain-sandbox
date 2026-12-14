import { z } from "zod";

export const GreetingSchema = z.object({
  message: z.string(),
  version: z.string(),
});

export const NameParamsSchema = z.object({
  name: z.string().min(1),
});

// A topic as UDP keeps it, where neither field may be empty.
const TopicSchema = z.strictObject({
  id: z.string().min(1),
  title: z.string().min(1),
});

export const TopicsSchema = z.object({
  topics: z.array(TopicSchema),
  version: z.string(),
});

// The caller's topics, all at once: they replace those UDP holds.
export const TopicsBodySchema = z.strictObject({
  topics: z.array(TopicSchema),
});

// A notification as the app shows it: UNS's message title and body where it has them, and the
// notification's own otherwise.
const NotificationSchema = z.object({
  id: z.string(),
  status: z.string(),
  title: z.string(),
  body: z.string(),
  sender: z.string(),
  dispatchedAt: z.string(),
});

export const NotificationsSchema = z.object({
  notifications: z.array(NotificationSchema),
  version: z.string(),
});

// UDP holds a push ID only once the caller has given one, so it may be null.
export const NotificationPreferencesSchema = z.object({
  consentStatus: z.string(),
  pushId: z.string().nullable(),
  version: z.string(),
});
