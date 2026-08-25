import { z } from 'zod';

export const addInstallationFormSchema = z.object({
  name: z.string().min(2, 'Installation name is required'),
  city: z.string().min(2, 'City is required'),
  branch: z.string().min(2, 'Branch is required'),
});

export type AddInstallationFormValues = z.infer<typeof addInstallationFormSchema>;