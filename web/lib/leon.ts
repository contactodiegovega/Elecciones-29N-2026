import { z } from "zod";

export const ProvenanceSchema = z.object({
  source_url: z.url(), source_type: z.string(), data_as_of: z.string(),
  published_at: z.string().nullable(), geography_level: z.literal("province"),
  election_type: z.enum(["congress", "regional", "not_applicable"]), verified_at: z.string(),
  note: z.string().optional(), corrections: z.array(z.url()).optional(),
}).passthrough();
export type Provenance = z.infer<typeof ProvenanceSchema>;
export const LeonTurnoutSchema = z.object({
  electores:z.number().int().positive(),votantes:z.number().int().nonnegative(),abstenciones:z.number().int().nonnegative(),
  participacion:z.number().min(0).max(100),abstencion_pct:z.number().min(0).max(100),blancos:z.number().int().nonnegative(),nulos:z.number().int().nonnegative(),validos:z.number().int().nonnegative(),
  cer:z.number().int().nonnegative().nullable(),cera:z.number().int().nonnegative().nullable(),votantes_cera:z.number().int().nonnegative().nullable(),coverage:z.string(),
}).superRefine((t,ctx)=>{
  if(t.votantes+t.abstenciones!==t.electores||t.validos+t.nulos!==t.votantes||Math.abs(t.votantes/t.electores*100-t.participacion)>1e-8)ctx.addIssue({code:"custom",message:"Censo y participación no cierran"});
  if(t.cer!=null&&t.cera!=null&&t.cer+t.cera!==t.electores)ctx.addIssue({code:"custom",message:"CER y CERA no cierran"});
});
export type LeonTurnout=z.infer<typeof LeonTurnoutSchema>;
const ElectionSchema = z.object({
  date: z.string(), seats: z.number().int().positive(), provenance: ProvenanceSchema,
  rows: z.array(z.object({ label: z.string(), v: z.number().int().nonnegative(), s: z.number().int().nonnegative(), share: z.number().nonnegative(),series_id:z.string(),full_name:z.string().optional() })),
  turnout:LeonTurnoutSchema,resident_turnout:LeonTurnoutSchema.nullable(),
  comparison:z.object({cyl:LeonTurnoutSchema,spain:LeonTurnoutSchema.nullable(),resident_cyl:LeonTurnoutSchema.optional()}),
});
export type LeonElection = z.infer<typeof ElectionSchema>;
const PopulationPointSchema = z.object({ year: z.number(), value: z.number().int().positive(), provenance: ProvenanceSchema });
export const LeonSchema = z.object({
  version: z.literal(2), as_of: z.string(), geography_level: z.literal("province"), province_code: z.literal("24"),
  general: z.array(ElectionSchema), regional: z.array(ElectionSchema),
  candidates: z.object({ rows: z.array(z.string()), provenance: ProvenanceSchema }),
  population: z.object({ padron: z.array(PopulationPointSchema), annual: z.array(PopulationPointSchema),
    ages: z.array(z.object({ label: z.string(), value: z.number().int().nonnegative() })), age_provenance: ProvenanceSchema,
    recent: z.object({ value: z.number().int().positive(), provenance: ProvenanceSchema }) }),
  census: z.object({ total: z.number(), spain: z.number(), abroad: z.number(), provenance: ProvenanceSchema }),
  upl_decision: z.object({ provenance: ProvenanceSchema }), notes: z.array(z.string()),
  candidate_details:z.array(z.object({label:z.string(),leader:z.string()})),identity_policy:z.string(),coverage_notes:z.array(z.string()),municipal_provenance:ProvenanceSchema,
  municipalities:z.array(z.object({date:z.string(),code:z.string().regex(/^24\d{3}$/),name:z.string(),turnout:LeonTurnoutSchema,upl_votes:z.number().int().nonnegative().nullable(),upl_share:z.number().nonnegative().nullable()})),
}).superRefine((data, ctx) => {
  if (data.census.total !== data.census.spain + data.census.abroad) ctx.addIssue({ code: "custom", message: "Censo incoherente" });
  for (const [type, elections] of [["congress", data.general], ["regional", data.regional]] as const) {
    for (const e of elections) {
      if (e.provenance.election_type !== type || e.rows.reduce((n, r) => n + r.s, 0) !== e.seats) ctx.addIssue({ code: "custom", message: "Tipo de elección o escaños incoherentes" });
      if(e.rows.reduce((n,r)=>n+r.v,0)+e.turnout.blancos!==e.turnout.validos)ctx.addIssue({code:"custom",message:"Votos sin cierre"});
    }
  }
  if(data.general.length!==16||data.regional.length!==12)ctx.addIssue({code:"custom",message:"Serie histórica incompleta"});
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
