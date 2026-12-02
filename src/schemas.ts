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
