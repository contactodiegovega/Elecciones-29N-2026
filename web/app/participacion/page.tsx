"use client";
import { useEffect, useState } from "react";
import * as echarts from "echarts/core";
import EChart from "@/components/EChart";
import ProvincePicker from "@/components/ProvincePicker";
import ProvinceLinks from "@/components/ProvinceLinks";
import { Card, CsvButton, ErrorBox, Loading, Provenance, StatCard, selectClass } from "@/components/ui";
import provinces from "@/public/data/provinces/index.json";
import turnout from "@/public/data/turnout.json";
import { electionLabel, nationalParticipation, turnoutPercent } from "@/lib/analysis";
import { useProvinceUrl } from "@/lib/use-province-url";
import { useQueryChoice } from "@/lib/use-query-choice";
import { axisX, axisY, gridBase, legendBase, tooltipBase } from "@/lib/chart";
import { fmtDate, fmtInt, fmtPct, fmtPp } from "@/lib/utils";
import { provincialInset } from "@/lib/map-geometry";

const MAP="participation-editorial";
const rows=turnout;
export default function Participacion() {
  const [mapReady,setMapReady]=useState(false);
  const [mapError,setMapError]=useState("");
  const [view,setView]=useState("rate");
  const [mapMetric,setMapMetric]=useState("turnout");
  const {code,select}=useProvinceUrl(provinces.map(p=>p.code));
  const national=nationalParticipation(rows);
  const dates=national.map(r=>r.election_date);
  const [election,setElection]=useQueryChoice("election",dates,"2023-07-23");
  const [before,setBefore]=useQueryChoice("before",dates,"2019-11-10");
  useEffect(()=>{
    let alive=true;
    fetch("/maps/spain_provinces.geojson").then(async r=>{
      if(!r.ok) throw new Error("Cartografía provincial no disponible.");
      return r.json() as Promise<GeoJSON.FeatureCollection>;
    }).then(g=>{
      if(!alive) return;
      echarts.registerMap(MAP,provincialInset(g) as unknown as Parameters<typeof echarts.registerMap>[1]);
      setMapReady(true);
    }).catch(e=>{if(alive) setMapError(String(e));});
    return ()=>{alive=false;};
  },[]);
  const ranked=[...national].sort((a,b)=>(b.turnout??0)-(a.turnout??0));
  const biggestChange=national.slice(1).map((r,i)=>({date:r.election_date,delta:(r.turnout??0)-(national[i].turnout??0)})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta))[0];
  const current=national.find(r=>r.election_date===election)!;
  const previous=national.find(r=>r.election_date===before)!;
  const province=provinces.find(p=>p.code===code)!;
  const provincial=dates.map(date=>rows.find(r=>r.election_date===date&&r.province_code===code)!);
  const selected=provincial.find(r=>r.election_date===election)!;
  const previousProvince=provincial.find(r=>r.election_date===before)!;
  const table=rows.filter(r=>r.election_date===election).map(r=>{
    const a=rows.find(a=>a.province_code===r.province_code&&a.election_date===before)!;
    return {...r,name:provinces.find(p=>p.code===r.province_code)!.name,rate:turnoutPercent(r)!,abstention:100-turnoutPercent(r)!,delta:turnoutPercent(r)!-turnoutPercent(a)!};
  }).sort((a,b)=>b.rate-a.rate);
  const series=view==="counts" ? [
    {name:"Electores censados · España",data:national.map(r=>r.electores),color:"#14213d"},
    {name:"Votantes · España",data:national.map(r=>r.votantes),color:"#0f766e"},
  ] : [
    {name:"España",data:national.map(r=>view==="abstention"?r.abstention:r.turnout),color:"#0f766e"},
    {name:province.name,data:provincial.map(r=>view==="abstention"?100-turnoutPercent(r)!:turnoutPercent(r)),color:"#c2410c"},
  ];
  const lineOption={grid:{...gridBase,top:35,bottom:65},tooltip:{...tooltipBase,trigger:"axis",valueFormatter:(v:number)=>view==="counts"?fmtInt(v):fmtPct(v)},legend:{...legendBase,bottom:0},
    xAxis:{...axisX,type:"category",data:dates.map(electionLabel)},yAxis:{...axisY,type:"value",min:0,max:view==="counts"?undefined:100,name:view==="counts"?"personas":"% del censo"},
    series:series.map(s=>({name:s.name,type:"line",data:s.data,symbolSize:5,itemStyle:{color:s.color},lineStyle:{width:3},connectNulls:false}))};
  const compareOption={grid:{...gridBase,top:25,bottom:65},tooltip:{...tooltipBase,trigger:"axis",valueFormatter:(v:number)=>fmtPct(v)},legend:legendBase,
    xAxis:{...axisX,type:"category",data:["España",province.name]},yAxis:{...axisY,type:"value",min:0,max:100,name:"% del censo"},
    series:[{name:electionLabel(before),type:"bar",data:[previous.turnout,turnoutPercent(previousProvince)],itemStyle:{color:"#a8a29e"},barMaxWidth:60},{name:electionLabel(election),type:"bar",data:[current.turnout,turnoutPercent(selected)],itemStyle:{color:"#0f766e"},barMaxWidth:60}]};
  const mapOption={tooltip:{...tooltipBase,trigger:"item",formatter:(p:{name?:string})=>{const r=table.find(r=>r.province_code===p.name);return r?`${r.name}<br/>${mapMetric==="turnout"?"Participación":"Abstención"}: ${fmtPct(mapMetric==="turnout"?r.rate:r.abstention)}<br/>${fmtInt(r.votantes)} votantes / ${fmtInt(r.electores)} electores`:"Sin dato";}},
    visualMap:{min:0,max:100,orient:"horizontal",left:"center",bottom:0,text:["100 %","0 %"],inRange:{color:["#f5f5f4","#99c7c1","#0f766e","#134e4a"]}},
    series:[{type:"map",map:MAP,nameProperty:"province_code",layoutCenter:["50%","44%"],layoutSize:"94%",roam:false,selectedMode:"single",data:table.map(r=>({name:r.province_code,value:mapMetric==="turnout"?r.rate:r.abstention,selected:r.province_code===code})),itemStyle:{borderColor:"#fff",borderWidth:.7},emphasis:{label:{show:true,formatter:(p:{name:string})=>provinces.find(t=>t.code===p.name)?.name??p.name}},select:{itemStyle:{areaColor:"#fbbf24"},label:{show:false}}}]};
  return <div className="space-y-7"><header className="hero-editorial"><p className="eyebrow">Participación · Generales 1977–2023</p><h1 className="mt-2 text-4xl font-bold tracking-tight">¿Cómo ha cambiado la participación electoral en España?</h1><p className="mt-3 max-w-3xl text-lg text-stone-600">Participación es la parte del censo que emite un voto. Mira la serie completa, compara dos elecciones y consulta el mapa provincial.</p><p className="mt-4 max-w-4xl border-l-[3px] border-accent bg-teal-50 p-4 text-sm leading-relaxed text-stone-700"><strong>Qué nos dicen los datos:</strong> la participación más alta de la serie fue {fmtPct(ranked[0].turnout,1)} en {fmtDate(ranked[0].election_date)} y la más baja, {fmtPct(ranked.at(-1)!.turnout,1)} en {fmtDate(ranked.at(-1)!.election_date)}. El mayor cambio entre convocatorias consecutivas fue {fmtPp(biggestChange.delta,1)} en {fmtDate(biggestChange.date)}. Son diferencias observadas, no causas demostradas.</p><p className="mt-3 text-xs text-stone-500">Fuente: Interior / JEC · resultados definitivos · última elección disponible: 23/07/2023. No se estima 2026.</p></header>
    <div className="analysis-controls"><label>Elección que consultas<select aria-label="Elección de participación" className={selectClass} value={election} onChange={e=>setElection(e.target.value)}>{dates.map(d=><option key={d} value={d}>{fmtDate(d)}</option>)}</select></label><label>Comparar con<select aria-label="Elección de comparación" className={selectClass} value={before} onChange={e=>setBefore(e.target.value)}>{dates.map(d=><option key={d} value={d}>{fmtDate(d)}</option>)}</select></label></div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Participación en España" value={fmtPct(current.turnout,1)} hint={`${fmtDate(election)} · ${fmtPp(current.turnout!-previous.turnout!,1)} frente a ${electionLabel(before)}`}/><StatCard label="Abstención" value={fmtPct(current.abstention,1)} hint={`${fmtInt(current.electores-current.votantes)} electores no votaron`}/><StatCard label="Votantes" value={fmtInt(current.votantes)} hint="Incluye votos a listas, blancos y nulos"/><StatCard label="Electores censados" value={fmtInt(current.electores)} hint="Personas con derecho a voto; no población total"/></div>
    <div className="editorial-panel p-4"><ProvincePicker provinces={provinces} selected={code} onSelect={select} label="Compara una provincia con España"/></div>
    <Card title={view==="counts"?"El censo y los votantes, en números":view==="compare"?"Dos elecciones, cara a cara":view==="abstention"?"La evolución de la abstención":"Cómo ha evolucionado la participación"} subtitle={view==="counts"?"Personas, no porcentajes. Ambas series corresponden a España.":"Cada fecha identifica una elección distinta; abril y noviembre de 2019 se mantienen separados."} actions={<label className="text-sm">Qué quieres ver<select aria-label="Vista de participación" className={`${selectClass} ml-2`} value={view} onChange={e=>setView(e.target.value)}><option value="rate">Participación histórica (%)</option><option value="abstention">Abstención histórica (%)</option><option value="compare">Comparar dos elecciones</option><option value="counts">Censo y votantes (personas)</option></select></label>}>
      <EChart option={view==="compare"?compareOption:lineOption} height={360} ariaLabel="Historia de participación y comparación provincial" testId="participacion-serie"/>
      <p className="mt-3 text-sm text-stone-600">{province.name}: <strong>{fmtPct(turnoutPercent(selected),1)}</strong> en {electionLabel(election)}, {fmtPp(turnoutPercent(selected)!-current.turnout!,1)} respecto a España. {fmtInt(selected.votantes)} votantes de {fmtInt(selected.electores)} electores.</p>
      <details className="mt-4 text-sm"><summary className="cursor-pointer font-semibold">Ver los datos del gráfico</summary><div className="overflow-x-auto"><table className="analysis-table"><caption>España y {province.name} · cada fila es una elección</caption><thead><tr><th>Elección</th><th>España %</th><th>{province.name} %</th><th>Censo España</th><th>Votantes España</th><th>Censo provincial</th><th>Votantes provinciales</th></tr></thead><tbody>{national.map((r,i)=><tr key={r.election_date}><th>{electionLabel(r.election_date)}</th><td>{fmtPct(r.turnout)}</td><td>{fmtPct(turnoutPercent(provincial[i]))}</td><td>{fmtInt(r.electores)}</td><td>{fmtInt(r.votantes)}</td><td>{fmtInt(provincial[i].electores)}</td><td>{fmtInt(provincial[i].votantes)}</td></tr>)}</tbody></table></div></details>
      <Provenance items={["Interior / JEC", "España: suma de votantes / suma del censo, no media simple de provincias", "Abstención = 100 − participación; cambios expresados en puntos porcentuales"]}/>
    </Card>
    <Card title="¿Dónde se vota más y menos?" subtitle={`${fmtDate(election)} · selecciona en el mapa o usa el buscador de provincia.`} actions={<label className="text-sm">Mapa<select className={`${selectClass} ml-2`} aria-label="Métrica del mapa de participación" value={mapMetric} onChange={e=>setMapMetric(e.target.value)}><option value="turnout">Participación</option><option value="abstention">Abstención</option></select></label>}>
      {mapError ? <ErrorBox message={mapError}/> : !mapReady ? <Loading what="el mapa de participación"/> : <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]"><EChart option={mapOption} height={430} ariaLabel="Mapa provincial de participación y abstención" testId="participacion-mapa" onEvents={{click:p=>{const v=p as {name?:string};if(provinces.some(t=>t.code===v.name))select(v.name!);}}}/><div className="space-y-3 self-center"><StatCard label="Mayor participación" value={table[0].name} hint={fmtPct(table[0].rate,1)}/><StatCard label="Menor participación" value={table.at(-1)!.name} hint={fmtPct(table.at(-1)!.rate,1)}/><p className="text-sm text-stone-600">El color muestra porcentajes sobre censo, no cuántas personas votaron. La escala 0–100 % es la misma en todas las elecciones.</p></div></div>}
      <ProvinceLinks code={code} election={election}/><Provenance items={["Interior, 52 circunscripciones", "Geometría: Eurostat GISCO © EuroGeographics; Canarias desplazada a la misma escala", "Datos descriptivos: no explican por sí solos las causas de la abstención"]}/>
    </Card>
    <details className="advanced-fold"><summary>Todas las provincias: cifras y cambios entre elecciones</summary><div className="mt-4"><CsvButton filename={`participacion_${before}_${election}.csv`} rows={table.map(r=>({provincia:r.name,fecha:election,participacion:r.rate,abstencion:r.abstention,delta_pp:r.delta,electores:r.electores,votantes:r.votantes}))}/><div className="max-h-[500px] overflow-auto"><table className="analysis-table"><caption>{electionLabel(election)} frente a {electionLabel(before)}</caption><thead><tr><th>Provincia</th><th>Participación</th><th>Abstención</th><th>Cambio pp</th><th>Censo</th><th>Votantes</th></tr></thead><tbody>{table.map(r=><tr key={r.province_code}><th><button className="text-accent underline" onClick={()=>select(r.province_code)}>{r.name}</button></th><td>{fmtPct(r.rate)}</td><td>{fmtPct(r.abstention)}</td><td>{fmtPp(r.delta)}</td><td>{fmtInt(r.electores)}</td><td>{fmtInt(r.votantes)}</td></tr>)}</tbody></table></div></div></details>
    <details className="advanced-fold"><summary>Qué significa cada cifra y qué límites tiene</summary><div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-600"><p><strong>Censo electoral:</strong> personas inscritas con derecho a voto. <strong>Votantes:</strong> quienes emitieron un voto, también blanco o nulo. <strong>Población:</strong> todas las personas residentes, incluidas las menores de edad y las que no tienen derecho a votar en generales.</p><p>Los totales de censo incluyen electores residentes en el extranjero conforme a cada escrutinio. Las reglas del voto exterior han cambiado; las diferencias entre elecciones no se atribuyen automáticamente a movilización o desinterés.</p><p>La subida del número de votantes puede coincidir con una bajada del porcentaje si el censo crece más. Una diferencia territorial es descriptiva, no una causa demostrada.</p><a className="underline text-accent" href="https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/">Resultados oficiales y ficheros del Ministerio del Interior ↗</a></div></details>
  </div>;
}
