"use client";
import { useState } from "react";
import type { ProvinceData } from "@/lib/province";
import { fmtInt, fmtPct } from "@/lib/utils";
import {
  UPL_BASES, UPL_DESTINATIONS, buildUplScenario, emptyUplPercentages,
  isPrimaryCandidacy, uplPercentageTotal, uplVotes,
  type UplBaseKey, type UplDestinationKey, type UplScenario,
} from "@/lib/upl-analysis";

export default function UplScenarioExplorer({ province, candidates, onScenario }: {
  province: ProvinceData; candidates: string[]; onScenario: (scenario: UplScenario) => void;
}) {
  const [baseKey, setBaseKey] = useState<UplBaseKey>("general2023");
  const [percentages, setPercentages] = useState(emptyUplPercentages);
  const [otherTarget, setOtherTarget] = useState("");
  const [message, setMessage] = useState("");
  const base = UPL_BASES[baseKey];
  const summary = uplPercentageTotal(percentages);
  const votes = summary.total <= 100 ? uplVotes(base.votes, percentages) : null;
  const otherOptions = [...new Set([...candidates, ...province.rows.map(row => row.label)])]
    .filter(label => !isPrimaryCandidacy(label))
    .sort((a, b) => a.localeCompare(b, "es"));

  const update = (key: UplDestinationKey, raw: number) => {
    const next = Number.isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw))) : 0;
    setPercentages(current => ({ ...current, [key]: next }));
    setMessage("");
  };

  const apply = () => {
    try {
      const scenario = buildUplScenario({ province, candidates, baseKey, percentages, otherTarget });
      onScenario(scenario);
      setMessage(`Escenario aplicado al simulador: ${scenario.baseLabel}. UPL queda fuera del reparto y no se contabiliza dos veces.`);
      document.getElementById("laboratorio")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      setMessage((error as Error).message);
    }
  };

  return <section className="editorial-panel mt-5 p-4 md:p-6" aria-labelledby="upl-scenario-title" data-testid="upl-scenario">
    <p className="eyebrow">¿Qué nos dicen los datos? · Escenarios explícitos</p>
    <h3 id="upl-scenario-title" className="mt-1 text-xl font-bold tracking-tight">Un reparto hipotético del voto UPL</h3>
    <p className="mt-2 text-sm leading-relaxed text-stone-600">No hay una estimación verificada de transferencias por votante UPL al 29N. Aquí defines cada supuesto: ningún reparto aparece precargado y las cifras son solo hipótesis.</p>
    <div className="mt-4 grid gap-3 md:grid-cols-2">
      <label className="leon-field">Base de votos UPL<select aria-label="Base del escenario UPL" value={baseKey} onChange={event => { setBaseKey(event.target.value as UplBaseKey); setMessage(""); }}>
        <option value="general2023">{UPL_BASES.general2023.label} · {fmtInt(UPL_BASES.general2023.votes)}</option>
        <option value="regional2026">{UPL_BASES.regional2026.label} · {fmtInt(UPL_BASES.regional2026.votes)}</option>
      </select></label>
      <div className="rounded-lg border border-line bg-white p-3 text-sm" role="status">
        <p><strong>{fmtInt(base.votes)}</strong> votos UPL que se redistribuyen.</p>
        <p className="mt-1 text-xs text-stone-500">{base.election} · {base.note}</p>
      </div>
    </div>
    <div className="mt-5 space-y-2">
      {UPL_DESTINATIONS.map(destination => <div key={destination.key} className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-line bg-white p-2">
        <label className="flex items-center gap-2 text-sm" htmlFor={`upl-pct-${destination.key}`}>
          <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: destination.color }} />
          {destination.label}
        </label>
        <span className="flex items-center gap-1"><input id={`upl-pct-${destination.key}`} aria-label={`Porcentaje UPL hacia ${destination.label}`} type="number" min="0" max="100" step="1" inputMode="numeric" className="w-20 rounded-md border border-line px-2 py-1.5 text-right text-sm focus:border-accent focus:outline-none" value={percentages[destination.key]} onChange={event => update(destination.key, event.target.valueAsNumber)} /><span className="text-sm text-stone-500">%</span></span>
      </div>)}
    </div>
    {votes && percentages.otras > 0 && <label className="leon-field mt-4">Si «Otras candidaturas» se asigna a una lista concreta<select aria-label="Destino concreto de otras candidaturas" value={otherTarget} onChange={event => setOtherTarget(event.target.value)}>
      <option value="">No asignar a una lista concreta</option>
      {otherOptions.map(label => <option key={label} value={label}>{label}</option>)}
    </select></label>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-stone-50 p-3" role="status">
      <p className="text-sm"><strong className={summary.complete ? "text-emerald-800" : "text-amber-900"}>{summary.total} %</strong> repartido · {summary.complete ? "suma exacta" : `faltan ${summary.remaining} %`}</p>
      {votes && <p className="text-xs text-stone-600">{fmtInt(votes.abstencion + votes.indecision)} no votan · {fmtInt(votes.blanco)} blancos · {fmtInt(votes.otras)} sin lista concreta</p>}
    </div>
    {votes && <div className="mt-3 overflow-auto">
      <table className="analysis-table">
        <caption>Votos hipotéticos derivados de la base elegida</caption>
        <thead><tr><th>Destino</th><th>Porcentaje</th><th>Votos hipotéticos</th></tr></thead>
        <tbody>{UPL_DESTINATIONS.map(destination => <tr key={destination.key}><th>{destination.label}</th><td>{fmtPct(percentages[destination.key], 0)}</td><td>{fmtInt(votes[destination.key])}</td></tr>)}</tbody>
      </table>
    </div>}
    <p className="mt-3 text-xs leading-relaxed text-stone-500">Candidaturas proclamadas en León que pueden recibir el reparto: {candidates.join(" · ")}. La abstención y la indecisión reducen votos válidos; el blanco cuenta para el umbral; no se añaden votos nulos.</p>
    <button className="leon-touch leon-touch-primary mt-4 w-full" disabled={!summary.complete} onClick={apply}>Trasladar escenario al simulador D’Hondt</button>
    {message && <p role="status" className="mt-3 rounded-lg border border-line bg-white p-3 text-sm text-stone-700">{message}</p>}
  </section>;
}
