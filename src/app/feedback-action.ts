"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const report = z.object({
  category: z.enum(["Problem", "Suggestion", "Other"]),
  message: z.string().trim().min(1).max(2000),
  page: z.string().regex(/^\/[a-z0-9/_-]*$/i).max(256),
});

export async function submitFeedback(data: FormData) {
  const parsed = report.safeParse(Object.fromEntries(data));
  if (!parsed.success) return false;
  await db.siteFeedback.create({ data: parsed.data });
  return true;
}
