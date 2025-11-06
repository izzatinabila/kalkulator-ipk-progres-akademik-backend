// src/validators/auth.validator.ts
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(1),
  nim: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
  major: z.string().min(1),
  classYear: z.string().min(1),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
