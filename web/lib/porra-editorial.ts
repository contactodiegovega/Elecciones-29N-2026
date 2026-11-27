import { z } from "zod";

export const PorraEditorialSchema = z.object({
  kind: z.literal("personal_porra"),
  source_class: z.literal("poll_derived"),
  public_release_authorized: z.boolean(),
  as_of: z.string(),
  parties: z.array(z.object({
    id: z.string(), label: z.string(), color: z.string(),
    min: z.number().int().min(0).max(350), max: z.number().int().min(0).max(350),
  })).length(4),
}).superRefine((data, ctx) => {
  for (const party of data.parties) {
    if (party.max < party.min) ctx.addIssue({ code: "custom", message: `Horquilla inválida: ${party.label}` });
  }
});
export type PorraEditorial = z.infer<typeof PorraEditorialSchema>;
