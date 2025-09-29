import { z } from 'zod';

export const EnrollWorkshopValidator = z.object({
  name: z.string().min(1, { message: 'Name is required' }),
  email: z.string().email({ message: 'Invalid email address' }),
  phone: z.string().min(10, { message: 'Phone number must be at least 10 digits' }),
});

export type TEnrollWorkshopValidator = z.infer<typeof EnrollWorkshopValidator>;
