// src/validators/student.validator.ts
import { z } from "zod";

export const userDataSchema = z.object({
  name: z.string().min(1),
  nim: z.string().min(1),
  email: z.string().email(),
  major: z.string().optional(),
  classYear: z.string().optional(),
  semesters: z
    .array(
      z.object({
        name: z.string(),
        courses: z.array(
          z.object({
            name: z.string(),
            credits: z.number(),
            score: z.number().optional(),
          })
        ),
      })
    )
    .optional(),
});
