
import { z } from "zod";

const isoDateTimeSchema = z.string().datetime({
  offset: true,
});

export const analyticsQuerySchema = z
  .object({
    from: isoDateTimeSchema.optional(),
    to: isoDateTimeSchema.optional(),
  })
  .refine(
    (data) => {
      if (!data.from || !data.to) {
        return true;
      }

      return new Date(data.from) <= new Date(data.to);
    },
    {
      message: "'from' must be earlier than or equal to 'to'.",
      path: ["from"],
    }
  );
