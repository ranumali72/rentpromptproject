import { z } from "@/lib/validators/zod";

export const formSchema = z.object({
  prompt: z.string().min(1, {
    error: "Prompt is required."
  }),
});