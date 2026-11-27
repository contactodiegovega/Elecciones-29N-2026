import type { LabelRow, TurnoutRow } from "./types";

export const turnoutPercent = (r: Pick<TurnoutRow, "electores" | "votantes">) => r.electores > 0 ? r.votantes / r.electores * 100 : null;
export function nationalParticipation(rows: TurnoutRow[]) {
  const grouped = new Map<string, { election_date: string; electores: number; votantes: number }>();
  for (const r of rows) {
    const total = grouped.get(r.election_date) ?? { election_date: r.election_date, electores: 0, votantes: 0 };
    total.electores += r.electores;
    total.votantes += r.votantes;
    grouped.set(r.election_date, total);
  }
  return [...grouped.values()].sort((a,b)=>a.election_date.localeCompare(b.election_date)).map(r=>({ ...r, turnout: turnoutPercent(r), abstention: r.electores ? (r.electores-r.votantes)/r.electores*100 : null }));
}
/** Month is essential: April and November 2019 are distinct elections. */
export const electionLabel = (date: string) => `${date.slice(5,7)}/${date.slice(0,4)}`;

/** Raw national label files contain zero-filled cells for lists absent locally. */
export function provincialResults(rows:LabelRow[],code:string):LabelRow[] {
  const by=new Map<string,LabelRow>();
  for(const row of rows.filter(r=>r.p===code)) {
    const old=by.get(row.label);
    by.set(row.label,old?{...old,v:old.v+row.v,s:old.s+row.s}:{...row});
  }
  const total=[...by.values()].reduce((n,r)=>n+r.v,0);
  return [...by.values()].filter(r=>r.v>0||r.s>0).map(r=>({...r,share:total?r.v/total*100:0})).sort((a,b)=>b.v-a.v);
}
