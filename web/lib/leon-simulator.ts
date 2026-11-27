import type { LabelRow } from "./types";
import { shortCandidacy } from "./last-seat";

export function adjustLeonVotes(rows:LabelRow[],label:string,change:number) {
  if(!Number.isSafeInteger(change)||!rows.some(r=>r.label===label))throw Error("Introduce una cantidad entera y una candidatura válida.");
  return rows.map(r=>{
    const v=r.label===label?r.v+change:r.v;
    if(!Number.isSafeInteger(v)||v<0||v>1e9)throw Error("La operación debe dejar entre 0 y mil millones de votos por candidatura.");
    return {...r,v};
  });
}
export function blank2026Rows(labels:string[]):LabelRow[] {
  return labels.map(label=>({p:"24",label,party:null,v:0,s:0,share:0}));
}
export function allocationDifference(before:Record<string,number>,after:Record<string,number>) {
  return Object.keys(after).filter(label=>after[label]!==before[label]).map(label=>`${shortCandidacy(label)}: ${before[label]??0} → ${after[label]}`).join(" · ");
}
