import { describe,it,expect } from "vitest";
import special from "../public/data/leon_special.json";
import province from "../public/data/provinces/24.json";
import { LeonSchema } from "./leon";
import { adjustLeonVotes,blank2026Rows } from "./leon-simulator";
import { analyzeLastSeat,transferVotes } from "./last-seat";

describe("León: historia completa, censo y universos",()=>{
  const data=LeonSchema.parse(special);
  it("conserva cada convocatoria, sus escaños y el denominador de votos",()=>{
    expect(data.general.map(e=>e.date)).toEqual(["1977-06-15","1979-03-01","1982-10-28","1986-06-22","1989-10-29","1993-06-06","1996-03-03","2000-03-12","2004-03-14","2008-03-09","2011-11-20","2015-12-20","2016-06-26","2019-04-28","2019-11-10","2023-07-23"]);
    expect(data.regional[0].date).toBe("1983-05-08");expect(data.regional.at(-1)!.date).toBe("2026-03-15");
    expect(data.general[0].seats).toBe(6);expect(data.general.at(-1)!.seats).toBe(4);
    expect(data.regional[0].seats).toBe(15);expect(data.regional.at(-1)!.seats).toBe(13);
    for(const e of [...data.general,...data.regional]){
      expect(e.turnout.votantes+e.turnout.abstenciones).toBe(e.turnout.electores);
      expect(e.rows.reduce((n,r)=>n+r.s,0)).toBe(e.seats);
      expect(new Set(e.rows.map(r=>r.label)).size).toBe(e.rows.length);
      expect(e.rows.reduce((n,r)=>n+r.v,0)+e.turnout.blancos).toBe(e.turnout.validos);
      expect(e.turnout.participacion).toBeCloseTo(e.turnout.votantes/e.turnout.electores*100,9);
    }
  });
  it("usa el acta cuando el portal de 1995, 1999 y 2019 no cierra",()=>{
    expect(data.regional.find(e=>e.date==="1995-05-28")!.turnout.votantes).toBe(312248);
    expect(data.regional.find(e=>e.date==="1999-06-13")!.turnout.votantes).toBe(295912);
    const e=data.regional.find(e=>e.date==="2019-05-26")!;
    expect(e.turnout).toMatchObject({electores:433250,votantes:264361});
    expect(e.rows.find(r=>r.label==="Cs")!.s).toBe(1);
    expect(e.rows.find(r=>r.label==="PODEMOS-EQUO")!.s).toBe(1);
    expect(e.rows.find(r=>r.series_id==="UPL")!.v).toBe(26705);
  });
  it("separa CERA, CER y población; conserva null y no crea exteriores antiguos",()=>{
    expect(data.general[0].turnout.cera).toBeNull();
    expect(data.general[0].resident_turnout).toBeNull();
    const g=data.general.at(-1)!;
    expect(g.turnout.cer).toBe(374272);expect(g.turnout.cera).toBe(48645);
    expect(g.resident_turnout!.votantes).toBe(277726-3984);
    const r=data.regional.at(-1)!;
    expect(r.turnout).toMatchObject({electores:424291,cer:370927,cera:53364,votantes_cera:2472});
    expect(r.resident_turnout!.votantes).toBe(r.turnout.votantes-2472);
    expect(data.census).toMatchObject({total:425983,spain:370903,abroad:55080});
    expect(r.comparison.spain).toBeNull();
  });
  it("mantiene municipios 901/902 y no inventa un municipio 990",()=>{
    const rows=data.municipalities.filter(r=>r.date==="2026-03-15");
    expect(rows).toHaveLength(211);
    expect(rows.some(r=>r.code==="24901")).toBe(true);expect(rows.some(r=>r.code==="24902")).toBe(true);
    expect(data.municipalities.some(r=>r.code==="24990")).toBe(false);
    expect(rows.reduce((n,r)=>n+r.turnout.electores,0)).toBe(370927);
    expect(rows.reduce((n,r)=>n+r.turnout.votantes,0)).toBe(235153);
  });
  it("Frente Amplio existe con su cabeza proclamada, sin equivalencia Sumar",()=>{
    expect(data.candidate_details.find(c=>c.label==="Frente Amplio (FA)")!.leader).toBe("Rubén Estévez Miguel");
    const blank=blank2026Rows(data.candidates.rows);
    expect(blank).toHaveLength(12);expect(blank.every(r=>r.v===0&&r.s===0)).toBe(true);
    expect(blank.some(r=>r.label.includes("UPL")||r.label.includes("UNIÓN DEL PUEBLO"))).toBe(false);
    expect(analyzeLastSeat(blank,4,0).allocated).toBe(0);
  });
});
describe("Simulador táctil: operaciones, límites y umbral",()=>{
  const vox="VOX - VOX",pp="PARTIDO POPULAR - PP";
  it("añadir/restar conserva otras listas y rechaza negativos sin modificar la base",()=>{
    const changed=adjustLeonVotes(province.rows,vox,10839);
    expect(analyzeLastSeat(changed,4,1577).allocation[vox]).toBe(1);
    expect(analyzeLastSeat(adjustLeonVotes(changed,vox,-1),4,1577).allocation[vox]).toBe(0);
    expect(()=>adjustLeonVotes(province.rows,vox,-35452)).toThrow();
    expect(()=>adjustLeonVotes(province.rows,vox,.5)).toThrow();
    expect(province.rows.find(r=>r.label===vox)!.v).toBe(35451);
  });
  it("una transferencia conserva votos y valida la cantidad disponible",()=>{
    const rows=transferVotes(province.rows,pp,vox,5000);
    expect(rows.reduce((n,r)=>n+r.v,0)).toBe(273663);
    expect(()=>transferVotes(province.rows,pp,vox,101606)).toThrow();
  });
});
