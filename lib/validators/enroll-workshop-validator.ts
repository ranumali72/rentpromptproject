import { z } from '@/lib/validators/zod';

export const EnrollWorkshopValidator = z.object({
  name:    z.string().min(1, { error: 'Name is required' }),
  email:   z.string().email({ error: 'Invalid email address' }),
  phone:   z.string().min(1, { error: 'Phone number is required' }),
  country: z.string().optional(),
});

export type TEnrollWorkshopValidator = z.infer<typeof EnrollWorkshopValidator>;
