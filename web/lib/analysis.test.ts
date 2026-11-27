import { describe, expect, it } from "vitest";
import turnout from "../public/data/turnout.json";
import national from "../public/data/results_national.json";
import labels from "../public/data/labels_by_election/2023-07-23.json";
import leon from "../public/data/provinces/24.json";
import demo from "../public/data/demographic_history.json";
import { electionLabel, nationalParticipation, provincialResults } from "./analysis";
import { DemographicHistorySchema, demographicSeries } from "./demographic-history";
import { analyzeLastSeat } from "./last-seat";
import { provincialInset } from "./map-geometry";
import { readFileSync } from "node:fs";
import { join } from "node:path";

describe("Agregados editoriales verificables",()=>{
  it("el recuadro cartográfico conserva los 52 códigos y no modifica geometrías originales",()=>{
    const source=JSON.parse(readFileSync(join(__dirname,"../public/maps/spain_provinces.geojson"),"utf8")) as GeoJSON.FeatureCollection;
    const before=JSON.stringify(source);
    const inset=provincialInset(source);
    expect(JSON.stringify(source)).toBe(before);
    expect(inset.features.map(f=>f.properties?.province_code)).toEqual(source.features.map(f=>f.properties?.province_code));
    expect(inset.features.filter(f=>!["35","38"].includes(f.properties?.province_code))).toEqual(source.features.filter(f=>!["35","38"].includes(f.properties?.province_code)));
    expect(JSON.stringify(inset.features.filter(f=>["35","38"].includes(f.properties?.province_code)))).not.toBe(JSON.stringify(source.features.filter(f=>["35","38"].includes(f.properties?.province_code))));
  });
  it("usa sumas de votantes y censo, no una media simple provincial",()=>{
    const example=[{...turnout[0],election_date:"2023-07-23",electores:100,votantes:90},{...turnout[0],election_date:"2023-07-23",electores:900,votantes:450}];
    expect(nationalParticipation(example)[0].turnout).toBe(54);
    expect(nationalParticipation(example)[0].abstention).toBe(46);
  });
  it("las 16 series nacionales cierran con los totales oficiales existentes",()=>{
    const totals=nationalParticipation(turnout);
    expect(totals).toHaveLength(16);
    expect(totals[0].election_date).toBe("1977-06-15");
    for(const row of totals){
      const reference=national.find(r=>r.election===row.election_date)!;
      expect(row.electores).toBe(reference.electores);
      expect(row.votantes).toBe(reference.votantes);
      expect(row.turnout!+row.abstention!).toBeCloseTo(100,10);
    }
    expect(electionLabel("2019-04-28")).not.toBe(electionLabel("2019-11-10"));
  });
  it("el atlas conserva los votos locales y reproduce los 52 repartos definitivos",()=>{
    for(const code of [...new Set(turnout.map(r=>r.province_code))]){
      const rows=provincialResults(labels.rows,code);
      const t=turnout.find(r=>r.election_date==="2023-07-23"&&r.province_code===code)!;
      expect(rows.reduce((n,r)=>n+r.v,0)).toBe(t.votos_candidaturas);
      expect(new Set(rows.map(r=>r.label)).size).toBe(rows.length);
      expect(rows.every(r=>r.v>0)).toBe(true);
      expect(analyzeLastSeat(rows,rows.reduce((n,r)=>n+r.s,0),t.votos_blancos).matchesOfficial).toBe(true);
    }
    expect(provincialResults(labels.rows,"24").map(r=>[r.label,r.v,r.s])).toEqual(leon.rows.map(r=>[r.label,r.v,r.s]));
  });
  it("las operaciones de población y edad mantienen periodos y denominadores separados",()=>{
    const data=DemographicHistorySchema.parse(demo);
    const spain=demographicSeries(data,"ES"),province=demographicSeries(data,"24");
    expect(spain.population[0].residents).toBe(40499791);
    expect(spain.population.at(-1)).toMatchObject({year:2021,residents:47385107});
    expect(spain.ageing.at(-1)).toMatchObject({year:2022,residents:47475420});
    expect(province.population[0].residents).toBe(502155);
    for(const r of spain.ageing){
      expect(r.seniorShare).toBeCloseTo(data.ageing.rows.filter(x=>x.year===r.year).reduce((n,x)=>n+x.seniors,0)/r.residents*100,10);
    }
  });
});
