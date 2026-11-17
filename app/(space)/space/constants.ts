import { z } from "@/lib/validators/zod";

export const formSchema = z.object({
  name: z.string().min(1, {
    error: "Prompt is required."
  }),
  type: z.string().min(1, {
    error: "type is required."
  }),
});