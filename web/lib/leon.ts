import { z } from "zod";

export const ProvenanceSchema = z.object({
  source_url: z.url(), source_type: z.string(), data_as_of: z.string(),
  published_at: z.string().nullable(), geography_level: z.literal("province"),
  election_type: z.enum(["congress", "regional", "not_applicable"]), verified_at: z.string(),
  note: z.string().optional(), corrections: z.array(z.url()).optional(),
}).passthrough();
export type Provenance = z.infer<typeof ProvenanceSchema>;
const ElectionSchema = z.object({
  date: z.string(), seats: z.number().int().positive(), provenance: ProvenanceSchema,
  rows: z.array(z.object({ label: z.string(), v: z.number().int().nonnegative(), s: z.number().int().nonnegative(), share: z.number().nonnegative() })),
});
export type LeonElection = z.infer<typeof ElectionSchema>;
const PopulationPointSchema = z.object({ year: z.number(), value: z.number().int().positive(), provenance: ProvenanceSchema });
export const LeonSchema = z.object({
  version: z.literal(1), as_of: z.string(), geography_level: z.literal("province"), province_code: z.literal("24"),
  general: z.array(ElectionSchema), regional: z.array(ElectionSchema),
  candidates: z.object({ rows: z.array(z.string()), provenance: ProvenanceSchema }),
  population: z.object({ padron: z.array(PopulationPointSchema), annual: z.array(PopulationPointSchema),
    ages: z.array(z.object({ label: z.string(), value: z.number().int().nonnegative() })), age_provenance: ProvenanceSchema,
    recent: z.object({ value: z.number().int().positive(), provenance: ProvenanceSchema }) }),
  census: z.object({ total: z.number(), spain: z.number(), abroad: z.number(), provenance: ProvenanceSchema }),
  upl_decision: z.object({ provenance: ProvenanceSchema }), notes: z.array(z.string()),
}).superRefine((data, ctx) => {
  if (data.census.total !== data.census.spain + data.census.abroad) ctx.addIssue({ code: "custom", message: "Censo incoherente" });
  for (const [type, elections] of [["congress", data.general], ["regional", data.regional]] as const) {
    for (const e of elections) if (e.provenance.election_type !== type || e.rows.reduce((n, r) => n + r.s, 0) !== e.seats) ctx.addIssue({ code: "custom", message: "Tipo de elección o escaños incoherentes" });
  }
  if (data.population.ages.reduce((n, r) => n + r.value, 0) !== data.population.annual.at(-1)?.value) ctx.addIssue({ code: "custom", message: "Edades sin cierre poblacional" });
});
export type LeonSpecial = z.infer<typeof LeonSchema>;
export function leonParty(label: string) {
  if (/U\.?P\.?L\.?|UNIÓN DEL PUEBLO LEONÉS/.test(label)) return "UPL";
  if (/P\.?S\.?O\.?E\.?/.test(label)) return "PSOE";
  if (/^(PP|P\.P\.)$|PARTIDO POPULAR/.test(label)) return "PP";
  if (/VOX/.test(label)) return "VOX";
  return label.includes(" - ") ? label.split(" - ").at(-1)! : label;
}
