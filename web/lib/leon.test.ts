import { describe, expect, it } from "vitest";
import { LeonSchema, leonParty } from "./leon";
import special from "../public/data/leon_special.json";
import province from "../public/data/provinces/24.json";
import { ProvinceDataSchema } from "./province";
import { officialSnapshot, validatedOfficial } from "./contextual-scenarios";
import { addVotes, analyzeLastSeat } from "./last-seat";

describe("Especial León: fuentes, universos y datos definitivos", () => {
  const data = LeonSchema.parse(special);
  it("mantiene todas las listas y reproduce el escrutinio definitivo de 2023", () => {
    const rows=data.general.at(-1)!.rows;
    expect(rows).toHaveLength(province.rows.length);
    expect(rows.find(r=>leonParty(r.label)==="PP")?.v).toBe(101605);
    expect(rows.find(r=>leonParty(r.label)==="UPL")?.v).toBe(22675);
    expect(validatedOfficial(officialSnapshot(ProvinceDataSchema.parse(province)),"24")).toBe(true);
    const vox=rows.find(r=>leonParty(r.label)==="VOX")!.label;
    for (const [amount,seats] of [[10838,0],[10839,1]]) expect(analyzeLastSeat(addVotes(province.rows,vox,amount),4,province.turnout.votos_blancos).allocation[vox]).toBe(seats);
  });
  it("distingue tipos electorales y corrige el dato autonómico provisional", () => {
    expect(data.general).toHaveLength(16);
    expect(data.regional).toHaveLength(12);
    expect(data.general.every(e=>e.provenance.election_type==="congress")).toBe(true);
    expect(data.regional.every(e=>e.provenance.election_type==="regional")).toBe(true);
    expect(data.regional.at(-1)!.rows.reduce((n,r)=>n+r.v,0)).toBe(232830);
    expect(data.regional.at(-1)!.rows.find(r=>r.series_id==="UPL")?.v).toBe(48931);
    expect(data.regional.at(-1)!.provenance.corrections).toHaveLength(2);
    const corrupted=structuredClone(special);
    corrupted.regional[0].provenance.election_type="congress";
    expect(LeonSchema.safeParse(corrupted).success).toBe(false);
  });
  it("cierra censo y edades sin duplicar nacionalidad o CERA", () => {
    expect(data.census.total).toBe(425983);
    expect(data.census.spain+data.census.abroad).toBe(data.census.total);
    expect(data.population.ages.reduce((n,r)=>n+r.value,0)).toBe(448030);
    expect(data.population.annual.at(-1)!.year).toBe(2025);
    expect(data.population.padron[0].value).toBe(502155);
    expect(data.population.recent.provenance.source_type).toBe("secondary_ecp");
  });
  it("proclamación: Alantre y PREPAL son propios; UPL y no proclamadas no figuran", () => {
    expect(data.candidates.rows).toHaveLength(12);
    expect(data.candidates.rows.some(c=>c.includes("PROYECTO ALANTRE"))).toBe(true);
    expect(data.candidates.rows.some(c=>c.includes("PREPAL"))).toBe(true);
    expect(data.candidates.rows.some(c=>c.includes("MUNDO MAS JUSTO") || c.includes("UNIÓN DEL PUEBLO"))).toBe(false);
  });
});
