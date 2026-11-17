import { z } from "@/lib/validators/zod";

export const AuthCredentialsValidator = z.object({
  email: z.string().email({ error: "Please enter a valid Email" }),
  password: z.string().min(8, {
    error: "Password must be at least 8 characters long.",
  }),
});


export const userprofile = z.object({
  email: z.string().email({ error: "Please enter a valid Email" }),
  password: z.string().min(8, {
    error: "Password must be at least 8 characters long.",
  }),
});

export type TAuthCredentialsValidator = z.infer<
  typeof AuthCredentialsValidator
>;
