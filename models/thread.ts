import { z } from "zod";
import { ObjectId } from "mongodb";
import { db } from "@/lib/mongo";

export const ThreadSchema = z.object({
  _id: z.instanceof(ObjectId).optional(),
  userId: z.string(),
  title: z.string().default("New chat"),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Thread = z.infer<typeof ThreadSchema>;

export const MessageSchema = z.object({
  _id: z.instanceof(ObjectId).optional(),
  threadId: z.string(),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  toolCalls: z.array(z.object({ name: z.string(), input: z.unknown(), ms: z.number().optional() })).optional(),
  createdAt: z.date(),
});
export type Message = z.infer<typeof MessageSchema>;

export async function threads() {
  return (await db()).collection<Thread>("threads");
}
export async function messages() {
  return (await db()).collection<Message>("messages");
}
