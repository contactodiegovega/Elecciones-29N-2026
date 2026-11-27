import { z } from "zod";
const ResidentSchema=z.object({year:z.number().int(),code:z.string().regex(/^\d{2}$/),residents:z.number().int().positive()});
const SourceSchema=z.object({operation:z.string(),source_url:z.url(),reference:z.string()});
export const DemographicHistorySchema=z.object({version:z.literal(1),population:SourceSchema.extend({rows:z.array(ResidentSchema)}),ageing:SourceSchema.extend({rows:z.array(ResidentSchema.extend({seniors:z.number().int().nonnegative()}))}),notes:z.array(z.string())});
export type DemographicHistory=z.infer<typeof DemographicHistorySchema>;
export function demographicSeries(data:DemographicHistory,code:string) {
  const populations=data.population.rows.filter(r=>code==="ES"||r.code===code);
  const ages=data.ageing.rows.filter(r=>code==="ES"||r.code===code);
  const group=(rows:{year:number;residents:number;seniors?:number}[])=>{
    const by=new Map<number,{year:number;residents:number;seniors:number}>();
    for(const r of rows){const t=by.get(r.year)??{year:r.year,residents:0,seniors:0};t.residents+=r.residents;t.seniors+=r.seniors??0;by.set(r.year,t);}
    return [...by.values()].sort((a,b)=>a.year-b.year);
  };
  return {population:group(populations),ageing:group(ages).map(r=>({...r,seniorShare:r.seniors/r.residents*100}))};
}
