"use client";
import { useEffect, useState } from "react";
import type { ProvinceData } from "@/lib/province";
import type { LabelRow } from "@/lib/types";
import type { UplScenario } from "@/lib/upl-analysis";
import { adjustLeonVotes, allocationDifference, blank2026Rows } from "@/lib/leon-simulator";
import { analyzeLastSeat, shortCandidacy, transferVotes } from "@/lib/last-seat";
import { fmtDec, fmtInt } from "@/lib/utils";
import SeatStrip from "./SeatStrip";

export default function LeonSimulator({ province, candidates, scenario = null }: {
  province: ProvinceData; candidates: string[]; scenario?: UplScenario | null;
}) {
  const [year, setYear] = useState(scenario ? "scenario" : "2023");
  useEffect(() => { if (scenario) setYear("scenario"); }, [scenario]);
  const activeScenario = year === "scenario" ? scenario : null;
  const labels = activeScenario ? activeScenario.rows : year === "2023" ? province.rows : blank2026Rows(candidates);
  const initialBlank = activeScenario ? activeScenario.initialBlank : year === "2023" ? province.turnout.votos_blancos : 0;
  const colors = {
    ...province.colors,
    ...Object.fromEntries(candidates.map(label => [label, label.includes("(PP)") ? "#1B5FCC" : label.includes("(PSOE)") ? "#E30613" : label.includes("(VOX)") ? "#5CB531" : label.includes("(FA)") ? "#71409a" : "#737373"])),
    ...activeScenario?.colors,
  };
  const description = activeScenario
    ? `Escenario construido desde ${activeScenario.baseLabel}. UPL se elimina del resultado de 2023 antes de redistribuir; el pool son ${fmtInt(activeScenario.baseVotes)} votos y la base electoral queda identificada.`
    : year === "2023"
      ? "Todas las candidaturas y votos definitivos de 2023, incluida UPL. Modifica una cantidad y el reparto se recalcula al instante."
      : "Solo listas proclamadas para 2026, sin UPL. Todas empiezan en cero: no se heredan ni transfieren automáticamente votos de 2023. Tú defines cada supuesto.";
  return <div className="leon-simulator" data-testid="leon-simulator">
    <label className="leon-field">Punto de partida<select aria-label="Modo temporal del simulador" value={year} onChange={e => setYear(e.target.value)}>
      <option value="2023">Resultado oficial de 2023</option>
      <option value="2026">Escenario hipotético 2026 · empezar vacío</option>
      {scenario && <option value="scenario">{scenario.label}</option>}
    </select></label>
    <p className="mt-3 text-sm text-stone-600">{description}</p>
    {activeScenario && <div className="mt-3 rounded-lg border border-line bg-stone-50 p-3 text-xs leading-relaxed text-stone-600" role="status" data-testid="upl-scenario-audit">
      <p><strong>Base electoral:</strong> {activeScenario.baseElection} · {activeScenario.baseLabel}. <strong>UPL eliminada:</strong> {fmtInt(activeScenario.audit.removedUplVotes)} votos del resultado oficial de 2023.</p>
      <p className="mt-1"><strong>Pool redistribuido:</strong> {fmtInt(activeScenario.audit.poolVotes)} · a candidaturas {fmtInt(activeScenario.audit.assignedToCandidacies)} · blancos añadidos {fmtInt(activeScenario.audit.blankVotesAdded)} · abstención e indecisión {fmtInt(activeScenario.audit.abstentionVotes)} · sin lista concreta {fmtInt(activeScenario.audit.unassignedVotes)}.</p>
      <p className="mt-1">Votos válidos del escenario: {fmtInt(activeScenario.audit.validVotes)}. Cociente decisivo y umbral del 3 % se recalculan abajo. No se mezclan encuestas con resultados oficiales.</p>
    </div>}
    <Workbench key={`${year}-${scenario?.key ?? ""}`} initial={labels} initialBlank={initialBlank} colors={colors} year={year} />
  </div>;
}

function Workbench({ initial, initialBlank, colors, year }: { initial: LabelRow[]; initialBlank: number; colors: Record<string, string>; year: string }) {
  const [rows, setRows] = useState(initial);
  const [blank, setBlank] = useState(initialBlank);
  const [selected, setSelected] = useState(initial[0].label);
  const [from, setFrom] = useState(initial[1].label);
  const [operation, setOperation] = useState("adjust");
  const [amount, setAmount] = useState("1000");
  const [error, setError] = useState("");
  const baseline = analyzeLastSeat(initial, 4, initialBlank);
  const result = analyzeLastSeat(rows, 4, blank);
  const difference = allocationDifference(baseline.allocation, result.allocation);
  const options = [...rows].sort((a, b) => shortCandidacy(a.label).localeCompare(shortCandidacy(b.label), "es")).map(r => <option key={r.label} value={r.label}>{shortCandidacy(r.label)}</option>);
  const current = rows.find(r => r.label === selected)!;
  const apply = (delta: number) => { try { setRows(adjustLeonVotes(rows, selected, delta)); setError(""); } catch (e) { setError((e as Error).message); } };
  const transfer = () => { try { setRows(transferVotes(rows, from, selected, Number(amount))); setError(""); } catch (e) { setError((e as Error).message); } };
  const beforeLabel = year === "2023" ? "Antes · 2023 oficial" : year === "scenario" ? "Antes · escenario UPL" : "Antes · hipótesis vacía";
  const headingLabel = year === "2023" ? "Oficial → Tu hipótesis" : year === "scenario" ? "Escenario UPL → Tu hipótesis" : "Inicio vacío → Tu hipótesis";
  const restoreLabel = year === "2023" ? "resultado original" : year === "scenario" ? "escenario UPL" : "escenario vacío";
  return <div className="mt-5 space-y-5">
    <div className="leon-sim-result" role="region" aria-label="Reparto del simulador de León" aria-live="polite">
      <div className="flex flex-wrap justify-between gap-3"><strong>{headingLabel}</strong><span className="text-xs">{result.allocated}/4 diputados adjudicados</span></div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2"><SeatStrip allocation={baseline.allocation} colors={colors} label={beforeLabel} /><SeatStrip allocation={result.allocation} colors={colors} label="Ahora · hipótesis" /></div>
      <p className="mt-3 text-sm font-semibold">{result.allocated < 4 ? "Faltan votos elegibles para repartir los cuatro diputados." : difference || "No cambia el reparto: los mismos cuatro cocientes siguen dentro."}</p>
      <p className="mt-2 text-sm">{result.last ? <>Último: <strong>{shortCandidacy(result.last.label)}</strong> · {fmtInt(result.last.votes)} ÷ {result.last.divisor} = <strong>{fmtDec(result.last.value)}</strong>.</> : "Añade votos a las candidaturas para comenzar."} {result.next && `Siguiente fuera: ${shortCandidacy(result.next.label)} · ${fmtDec(result.next.value)}.`}</p>
      {result.drawRequired && <p className="mt-2 text-sm text-amber-900">Empate exacto: el corte requiere sorteo; este orden es provisional.</p>}
    </div>
    <div className="leon-control-tabs" role="group" aria-label="Operación de votos">{[["adjust", "Añadir o restar"], ["transfer", "Transferir"], ["manual", "Editar cantidades"]].map(([v, label]) => <button key={v} aria-pressed={operation === v} onClick={() => setOperation(v)}>{label}</button>)}</div>
    <label className="leon-field">{operation === "transfer" ? "Candidatura que recibe" : "Candidatura"}<select aria-label="Candidatura del simulador" value={selected} onChange={e => setSelected(e.target.value)}>{options}</select></label>
    {operation === "manual" ? <label className="leon-field">Votos asignados a {shortCandidacy(selected)}<input aria-label="Votos manuales del simulador" type="number" min="0" max="1000000000" step="1" value={current.v} onChange={e => { const n = e.target.valueAsNumber; if (Number.isSafeInteger(n)) apply(n - current.v); else setError("Introduce votos enteros."); }} /></label> : <>
      <p className="text-sm text-stone-600">Votos actuales de {shortCandidacy(selected)}: <strong>{fmtInt(current.v)}</strong>.</p>
      {operation === "transfer" && <label className="leon-field">Candidatura que aporta<select aria-label="Origen de la transferencia de León" value={from} onChange={e => setFrom(e.target.value)}>{options}</select></label>}
      <label className="leon-field">Cantidad de votos hipotéticos<input aria-label="Cantidad del simulador de León" type="number" min="0" max="1000000000" step="1" value={amount} onChange={e => setAmount(e.target.value)} /></label>
      {operation === "adjust" ? <>
        <div className="grid grid-cols-2 gap-3"><button className="leon-touch" onClick={() => apply(-Number(amount))}>− Restar votos</button><button className="leon-touch leon-touch-primary" onClick={() => apply(Number(amount))}>+ Añadir votos</button></div>
        <fieldset className="mt-4"><legend className="text-xs font-semibold text-stone-600">Ajustes rápidos · controles de interfaz, no previsiones</legend><div className="leon-quick-votes">{[100, 500, 1000, 5000].map(n => <div key={n}><button aria-label={`Restar ${n} votos`} onClick={() => apply(-n)}>−{fmtInt(n)}</button><button aria-label={`Añadir ${n} votos`} onClick={() => apply(n)}>+{fmtInt(n)}</button></div>)}</div></fieldset>
      </> : <button className="leon-touch leon-touch-primary w-full" onClick={transfer}>Transferir la cantidad indicada</button>}
    </>}
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">{error} El reparto anterior se conserva.</p>}
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"><p className="text-xs text-stone-600">Votos válidos: {fmtInt(result.validVotes)}. Umbral del 3 %: {fmtInt(Math.ceil(result.validVotes * .03))}.</p><button className="leon-touch" onClick={() => { setRows(initial); setBlank(initialBlank); setError(""); }}>Restaurar {restoreLabel}</button></div>
    <p className="text-xs text-stone-500">El blanco cuenta para el umbral; el nulo no. Las transferencias conservan el total; añadir o restar lo modifica. El resultado es matemático, no una previsión electoral.</p>
    <details className="advanced-fold"><summary>Blanco y tabla D’Hondt completa</summary><label className="leon-field mt-4">Votos en blanco<input aria-label="Blancos del simulador de León" type="number" min="0" max="1000000000" value={blank} onChange={e => { const n = e.target.valueAsNumber; if (Number.isSafeInteger(n) && n >= 0 && n <= 1e9) setBlank(n); }} /></label><div className="mt-4 overflow-auto"><table className="analysis-table"><caption>Cocientes del escenario · ✓ diputado adjudicado</caption><thead><tr><th>Candidatura</th><th>Votos</th>{[1, 2, 3, 4, 5].map(n => <th key={n}>÷ {n}</th>)}<th>Diputados</th></tr></thead><tbody>{rows.map(r => <tr key={r.label}><th>{shortCandidacy(r.label)}{!result.eligible.includes(r.label) ? " · fuera del umbral" : ""}</th><td>{fmtInt(r.v)}</td>{[1, 2, 3, 4, 5].map(n => <td key={n}>{fmtDec(r.v / n)}{result.quotients.find(q => q.label === r.label && q.divisor === n)?.awarded ? " ✓" : ""}</td>)}<td>{result.allocation[r.label]}</td></tr>)}</tbody></table></div></details>
  </div>;
}
