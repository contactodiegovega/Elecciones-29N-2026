"use client";
import { useMemo, useState } from "react";
import type { EChartsCoreOption } from "echarts/core";
import EChart from "./EChart";
import { fmtDec, fmtInt, fmtPct } from "@/lib/utils";
import type { UplStudy } from "@/lib/upl-analysis";

type GroupKey = "general2023" | "regional2026";

export default function UplStudyChart({ study }: { study: UplStudy }) {
  const [groupKey, setGroupKey] = useState<GroupKey>("general2023");
  const group = study.groups[groupKey];
  const qualifies = group.n >= study.threshold.min_n && group.ess >= study.threshold.min_ess;
  const rows = useMemo(() => study.categories.map(category => ({
    key: category.key,
    label: category.label,
    n: groupKey === "general2023" ? category.n2023 : category.n2026,
    pct: groupKey === "general2023" ? category.pct2023 : category.pct2026,
    low: groupKey === "general2023" ? category.low2023 : category.low2026,
    high: groupKey === "general2023" ? category.high2023 : category.high2026,
  })), [study, groupKey]);
  const shown = useMemo(() => qualifies
    ? rows.filter(row => row.n >= 5 && row.pct != null).sort((a, b) => (b.pct ?? 0) - (a.pct ?? 0))
    : [], [qualifies, rows]);
  const hidden = useMemo(() => rows.filter(row => row.n > 0 && !shown.some(visible => visible.key === row.key)), [rows, shown]);
  const option = useMemo<EChartsCoreOption>(() => {
    const ordered = [...shown].reverse();
    return {
      grid: { left: 132, right: 64, top: 12, bottom: 34, containLabel: true },
      tooltip: { trigger: "axis", axisPointer: { type: "shadow" }, valueFormatter: (value: unknown) => fmtPct(Number(value), 2) },
      xAxis: { type: "value", min: 0, max: 45, axisLabel: { formatter: "{value} %", color: "#78716c", fontSize: 11 }, splitLine: { lineStyle: { color: "#e7e5e4" } } },
      yAxis: { type: "category", data: ordered.map(row => row.label), axisLabel: { color: "#44403c", fontSize: 11 }, axisTick: { show: false } },
      series: [{
        type: "bar",
        data: ordered.map(row => row.pct),
        barMaxWidth: 18,
        itemStyle: { color: "#0f766e", borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: "right", formatter: (value: unknown) => fmtPct(Number((value as { value?: unknown }).value), 2), color: "#44403c", fontSize: 11 },
      }],
    };
  }, [shown]);

  return <section className="editorial-panel mt-5 p-4 md:p-6" aria-labelledby="upl-evidence-title" data-testid="upl-evidence">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="eyebrow">¿Qué nos dicen los datos? · Vista de revisión interna</p>
        <h3 id="upl-evidence-title" className="mt-1 text-xl font-bold tracking-tight">¿Qué opción aparece entre quienes votaron UPL?</h3>
      </div>
      <label className="leon-field">Recuerdo de voto<select aria-label="Subgrupo UPL del CIS" value={groupKey} onChange={event => setGroupKey(event.target.value as GroupKey)}>
        <option value="general2023">Generales 2023 · 22.675 votos UPL</option>
        <option value="regional2026">Autonómicas 2026 · 48.931 votos UPL</option>
      </select></label>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <div className="rounded-lg border border-line bg-white p-3"><p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Resultado oficial · generales</p><p className="mt-1 text-2xl font-extrabold text-ink">22.675 votos</p><p className="mt-1 text-xs text-stone-500">UPL · 23 julio 2023 · Congreso</p></div>
      <div className="rounded-lg border border-line bg-white p-3"><p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Resultado oficial · autonómicas</p><p className="mt-1 text-2xl font-extrabold text-ink">48.931 votos</p><p className="mt-1 text-xs text-stone-500">UPL · 15 marzo 2026 · Cortes de Castilla y León</p></div>
    </div>
    <p className="mt-3 rounded-lg border border-line bg-stone-50 p-3 text-sm leading-relaxed text-stone-700"><strong>Conclusión:</strong> los resultados oficiales muestran 48.931 votos UPL en autonómicas frente a 22.675 en generales. Son convocatorias distintas: esa diferencia no permite trasladar automáticamente votos de una urna a otra.</p>
    <p className="mt-2 text-sm leading-relaxed text-stone-600">{group.label}. <strong>{fmtInt(group.n)}</strong> casos · peso sumado <strong>{fmtDec(group.sum_weights, 3)}</strong> · muestra efectiva <strong>{fmtDec(group.ess, 2)}</strong>.</p>
    <p className="mt-1 text-xs text-stone-500">Encuesta CIS {study.source.study_number} · campo {study.source.fieldwork_start} a {study.source.fieldwork_end} · publicada el {study.source.published_at}. No es una transferencia observada al 29N.</p>
    <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" role="status">
      {qualifies
        ? "Subgrupo ampliable con cautela: se muestran solo categorías con al menos 5 casos y su intervalo aproximado."
        : `Sin distribución publicable: el subgrupo no alcanza el umbral de ${study.threshold.min_n} casos y ${study.threshold.min_ess} de muestra efectiva.`}
    </div>
    {qualifies ? <>
      <EChart option={option} height={260} ariaLabel={`Distribución hipotética declarada por quienes recuerdan votar UPL en ${group.label}`} testId="upl-study-chart" />
      <div className="mt-3 overflow-auto">
        <table className="analysis-table">
          <caption>Opciones declaradas con al menos 5 casos</caption>
          <thead><tr><th>Opción</th><th>Casos</th><th>Porcentaje ponderado</th><th>Intervalo aproximado</th></tr></thead>
          <tbody>{shown.map(row => <tr key={row.key}><th>{row.label}</th><td>{fmtInt(row.n)}</td><td>{fmtPct(row.pct, 2)}</td><td>{row.low != null && row.high != null ? `${fmtPct(row.low, 1)} – ${fmtPct(row.high, 1)}` : "No calculable"}</td></tr>)}</tbody>
        </table>
      </div>
      {hidden.length > 0 && <p className="mt-3 text-xs leading-relaxed text-stone-500">Categorías con menos de 5 casos, no estimables de forma individual: {hidden.map(row => `${row.label} (${fmtInt(row.n)})`).join(" · ")}.</p>}
    </> : <p className="mt-3 text-sm leading-relaxed text-stone-600">El recuerdo general de 2023 solo permite contar respuestas, no estimar porcentajes estables: 11 personas vuelven a elegir UPL en el escenario hipotético, 1 PSOE, 1 abstención y 1 «no sabe». Cualquier porcentaje sería frágil.</p>}
    <div className="mt-4 border-t border-line pt-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">Tres lecturas prudentes</p>
      <ul className="mt-2 space-y-2 text-sm leading-relaxed text-stone-600">
        <li><strong>Comportamiento declarado en encuestas:</strong> la preferencia se formula con UPL todavía presente; el anuncio de retirada llegó después del trabajo de campo.</li>
        <li><strong>Tendencias de resultados:</strong> las autonómicas de 2026 no son trasladables a generales sin supuestos explícitos sobre censo, participación y candidaturas.</li>
        <li><strong>Expertos y modelos:</strong> las estimaciones nacionales y provinciales publicadas en noviembre no informan de transferencias por votante UPL.</li>
      </ul>
      {study.not_measured.map(item => <p key={item} className="mt-2 text-xs text-stone-500">{item}</p>)}
    </div>
  </section>;
}
