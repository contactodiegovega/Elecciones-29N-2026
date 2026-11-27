"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import EChart from "@/components/EChart";
import ProvincePicker from "@/components/ProvincePicker";
import ProvinceLinks from "@/components/ProvinceLinks";
import { Card, CsvButton, ErrorBox, Loading, Provenance, StatCard, selectClass } from "@/components/ui";
import { demographicSeries, DemographicHistorySchema, type DemographicHistory } from "@/lib/demographic-history";
import { axisX, axisY, gridBase, tooltipBase } from "@/lib/chart";
import { fmtDec, fmtInt, fmtPct } from "@/lib/utils";
import { useProvinceUrl } from "@/lib/use-province-url";
import provinces from "@/public/data/provinces/index.json";

const Technical=dynamic(()=>import("@/components/DemographyTechnical"),{loading:()=> <Loading what="los análisis complementarios"/>});
export default function Demografia() {
  const [data,setData]=useState<DemographicHistory|null>(null);
  const [error,setError]=useState("");
  const [subject,setSubject]=useState("population");
  const [scope,setScope]=useState("ES");
  const [from,setFrom]=useState(2000);
  const [to,setTo]=useState(2021);
  const [technical,setTechnical]=useState(false);
  const {code,select}=useProvinceUrl(provinces.map(p=>p.code));
  useEffect(()=>{let alive=true;fetch("/data/demographic_history.json").then(async r=>{if(!r.ok)throw Error(`Demografía no disponible: HTTP ${r.status}`);return DemographicHistorySchema.parse(await r.json());}).then(d=>{if(alive)setData(d);}).catch(e=>{if(alive)setError(String(e));});return()=>{alive=false;};},[]);
  if(error)return <ErrorBox message={error}/>;
  if(!data)return <Loading what="las series oficiales de población"/>;
  const name=provinces.find(p=>p.code===code)!.name;
  const country=demographicSeries(data,"ES"), province=demographicSeries(data,code);
  const series=scope==="ES"?country:province;
  const years=country.population.map(r=>r.year);
  const rows=provinces.map(p=>{
    const a=data.population.rows.find(r=>r.code===p.code&&r.year===from)!;
    const b=data.population.rows.find(r=>r.code===p.code&&r.year===to)!;
    return {code:p.code,name:p.name,before:a.residents,after:b.residents,change:b.residents-a.residents,percent:(b.residents/a.residents-1)*100};
  }).sort((a,b)=>b.percent-a.percent);
  const latest=country.population.at(-1)!, senior=country.ageing.at(-1)!;
  const selectedChange=rows.find(r=>r.code===code)!;
  const barRows=[...rows.slice(0,5),...rows.slice(-5),...(rows.slice(5,-5).some(r=>r.code===code)?[selectedChange]:[])].sort((a,b)=>a.percent-b.percent);
  const source=subject==="ageing"?data.ageing:data.population;
  const chart=subject==="change"?{grid:{...gridBase,left:100,top:20,bottom:35},tooltip:{...tooltipBase,trigger:"axis",valueFormatter:(v:number)=>fmtPct(v)},xAxis:{...axisY,type:"value",name:"variación %"},yAxis:{...axisX,type:"category",data:barRows.map(r=>r.name)},series:[{type:"bar",data:barRows.map(r=>({value:r.percent,itemStyle:{color:r.percent>=0?"#0f766e":"#c2410c"}})),barMaxWidth:25}]}:{
    grid:{...gridBase,top:35,bottom:45},tooltip:{...tooltipBase,trigger:"axis",valueFormatter:(v:number)=>subject==="ageing"?fmtPct(v):fmtInt(v)},xAxis:{...axisX,type:"category",data:(subject==="ageing"?series.ageing:series.population).map(r=>r.year)},yAxis:{...axisY,type:"value",min:0,max:subject==="ageing"?100:undefined,name:subject==="ageing"?"% de residentes":"personas"},series:[{type:"line",data:subject==="ageing"?series.ageing.map(r=>r.seniorShare):series.population.map(r=>r.residents),itemStyle:{color:"#0f766e"},lineStyle:{width:3},symbolSize:5}]};
  return <div className="space-y-7"><header className="hero-editorial"><p className="eyebrow">Demografía · Series oficiales del INE</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Cómo cambia la población y dónde</h1><p className="mt-3 max-w-3xl text-lg text-stone-600">Habitantes, envejecimiento y diferencias territoriales. Población residente no significa electores: incluye también menores y personas sin derecho a voto en generales.</p><p className="mt-3 text-xs text-stone-500">Archivo histórico: padrón de población 2000–2021; estructura de edad 2003–2022. No son estimaciones de la población actual.</p></header>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label={`Residentes en España · ${latest.year}`} value={fmtInt(latest.residents)} hint="Padrón INE 2852 · 1 de enero"/><StatCard label={`65 años o más · ${senior.year}`} value={fmtPct(senior.seniorShare,1)} hint="Padrón por edad INE 36780 · España"/><StatCard label="Mayor crecimiento relativo" value={rows[0].name} hint={`${from} → ${to}: ${fmtPct(rows[0].percent,1)}`}/><StatCard label="Menor crecimiento relativo" value={rows.at(-1)!.name} hint={`${from} → ${to}: ${fmtPct(rows.at(-1)!.percent,1)}`}/></div>
    <div className="editorial-panel p-4"><ProvincePicker provinces={provinces} selected={code} onSelect={select} label="Explora la población de tu provincia"/></div>
    <div className="analysis-controls"><label>Pregunta<select aria-label="Pregunta demográfica" className={selectClass} value={subject} onChange={e=>setSubject(e.target.value)}><option value="population">¿Cómo cambia la población?</option><option value="ageing">¿Cómo evoluciona el envejecimiento?</option><option value="change">¿Qué provincias ganan o pierden población?</option></select></label>{subject!=="change"?<label>Territorio del gráfico<select aria-label="Territorio demográfico" className={selectClass} value={scope} onChange={e=>setScope(e.target.value)}><option value="ES">España</option><option value="province">{name}</option></select></label>:<><label>Desde<select aria-label="Año demográfico inicial" className={selectClass} value={from} onChange={e=>setFrom(Number(e.target.value))}>{years.map(y=><option key={y}>{y}</option>)}</select></label><label>Hasta<select aria-label="Año demográfico final" className={selectClass} value={to} onChange={e=>setTo(Number(e.target.value))}>{years.map(y=><option key={y}>{y}</option>)}</select></label></>}</div>
    <Card title={subject==="change"?`Ganancias y pérdidas de población · ${from} → ${to}`:subject==="ageing"?`Personas de 65 años o más · ${scope==="ES"?"España":name}`:`La población de ${scope==="ES"?"España":name}, año a año`} subtitle={subject==="change"?"Cinco mayores y cinco menores variaciones relativas, más tu provincia si queda fuera. La tabla incluye las 52.":source.reference}>
      <EChart option={chart} height={subject==="change"?420:360} ariaLabel="Evolución demográfica oficial" testId="demografia-principal"/>
      <p className="mt-3 text-sm text-stone-600"><strong>{name}:</strong> {fmtInt(selectedChange.before)} residentes en {from} y {fmtInt(selectedChange.after)} en {to}. Diferencia: {fmtInt(selectedChange.change)} ({fmtPct(selectedChange.percent,1)}). Su estructura de edad de {province.ageing.at(-1)!.year} registra un {fmtPct(province.ageing.at(-1)!.seniorShare,1)} de personas de 65 años o más.</p>
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Consultar los datos y exportar</summary><div className="mt-4 overflow-auto"><CsvButton filename={`demografia_${subject}_${code}.csv`} rows={subject==="change"?rows:subject==="ageing"?series.ageing:series.population}/><table className="analysis-table"><caption>{subject==="change"?"Variación por provincia":`${scope==="ES"?"España":name} · ${source.operation}`}</caption><thead><tr><th>{subject==="change"?"Provincia":"Año"}</th><th>{subject==="change"?"Antes":"Residentes"}</th><th>{subject==="change"?"Después":subject==="ageing"?"65+ (%)":"Fuente"}</th>{subject==="change"&&<th>Cambio (%)</th>}</tr></thead><tbody>{subject==="change"?rows.map(r=><tr key={r.code}><th><button onClick={()=>select(r.code)} className="text-accent underline">{r.name}</button></th><td>{fmtInt(r.before)}</td><td>{fmtInt(r.after)}</td><td>{fmtPct(r.percent)}</td></tr>):subject==="ageing"?series.ageing.map(r=><tr key={r.year}><th>{r.year}</th><td>{fmtInt(r.residents)}</td><td>{fmtDec(r.seniorShare)}</td></tr>):series.population.map(r=><tr key={r.year}><th>{r.year}</th><td>{fmtInt(r.residents)}</td><td>INE 2852</td></tr>)}</tbody></table></div></details>
      <Provenance items={[source.operation,source.reference,"Cada serie conserva sus propios años, totales y definición"]}/><a href={source.source_url} className="mt-3 inline-block text-xs text-accent underline">Consultar tabla original del INE ↗</a>
    </Card>
    <section className="editorial-panel p-5"><p className="eyebrow">Población y participación</p><h2 className="mt-2 text-2xl font-bold">Dos historias relacionadas, sin una causa automática</h2><p className="mt-3 max-w-3xl text-sm leading-relaxed text-stone-600">Compara el contexto demográfico con la participación de {name}. Una provincia envejecida puede tener una participación distinta, pero esa asociación no demuestra que la edad cause la diferencia ni describe cómo vota cada persona. Los años de población y las fechas electorales no son intercambiables.</p><ProvinceLinks code={code}/><Link href={`/participacion?province=${code}`} className="mt-3 inline-block font-semibold text-accent underline">Ver la participación de {name} →</Link></section>
    <details className="advanced-fold" onToggle={e=>setTechnical(e.currentTarget.open)}><summary>Análisis complementarios: participación, renta, empleo y diferencias territoriales</summary><p className="my-4 text-sm text-stone-600">Archivo EDA: indicadores disponibles antes de cada elección, con su fecha de referencia. Incluye la relación descriptiva con la participación, renta, paro y otros indicadores; no se añaden a las series de población anteriores.</p>{technical&&<Technical/>}</details>
    <details className="advanced-fold"><summary>Fuentes, definiciones y comparabilidad</summary><ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-stone-600">{data.notes.map(n=><li key={n}>{n}</li>)}</ul></details>
  </div>;
}
