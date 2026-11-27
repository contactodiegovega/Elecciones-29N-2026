import Link from "next/link";
import type { ProvinceData } from "@/lib/province";
import { analyzeLastSeat, shortCandidacy } from "@/lib/last-seat";
import { fmtDec, fmtInt, fmtPct } from "@/lib/utils";
import SeatStrip from "./SeatStrip";

type Result = ReturnType<typeof analyzeLastSeat>;

export default function ProvinceSummary({ data, result, showCalculationLink = false }: {
  data: ProvinceData; result: Result; showCalculationLink?: boolean;
}) {
  const { turnout, colors } = data;
  const last = result.last;
  const next = result.next;
  const winner = last ? shortCandidacy(last.label) : "sin dato";
  const sentence = result.matchesOfficial
    ? `${winner} obtuvo el último de los ${data.seats2023} diputados. Los cocientes más altos, calculados sobre los votos oficiales, ocuparon los escaños.`
    : `El reparto histórico de ${data.name} no ha podido verificarse con los votos publicados.`;
  return <section id="provincia" className="province-story" aria-label={`Resultados oficiales de ${data.name} en 2023`} data-testid="province-summary" data-province={data.code}>
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3">
      <div>
        <p className="eyebrow">¿Qué estamos viendo? · Elecciones generales · 23 julio 2023</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">{data.name}<span className="ml-3 text-lg font-normal text-stone-500"> {data.seats2023} {data.seats2023 === 1 ? "diputado" : "diputados"}</span></h2>
      </div>
      <a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2023-18907" target="_blank" rel="noreferrer" className="text-xs text-accent underline underline-offset-4">Resultado oficial: Interior / JEC ↗</a>
    </div>
    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-stone-500">
      <div><dt className="inline">Participación </dt><dd className="inline font-semibold text-ink">{fmtPct(turnout.turnout_rate, 1)}</dd></div>
      <div><dt className="inline">Votos válidos </dt><dd className="inline font-semibold text-ink">{fmtInt(turnout.votos_validos)}</dd></div>
      <div><dt className="inline">Censo </dt><dd className="inline font-semibold text-ink">{fmtInt(turnout.electores)}</dd></div>
    </dl>
    <div className="mt-5 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
      <div>
        <h3 className="mb-3 text-sm font-semibold">Así quedaron los diputados</h3>
        <SeatStrip allocation={result.allocation} colors={colors} label="Reparto oficial 2023" />
        <p className="mt-4 text-sm leading-relaxed text-stone-600">{sentence}</p>
      </div>
      <div>
        {last && next && <div className="grid grid-cols-2 gap-3">
          {[last, next].map((quotient, index) => <div key={quotient.rank} className={`cutoff-cell ${index === 0 ? "cutoff-winner" : ""}`}>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-600">{index === 0 ? "Último diputado" : "El siguiente, fuera"}</p>
            <p className="mt-2 text-xl font-bold">{shortCandidacy(quotient.label)}</p>
            <p className="mt-1 text-sm tabular">{fmtInt(quotient.votes)} ÷ {quotient.divisor}</p>
            <p className="mt-1 text-xl font-semibold tabular">{fmtDec(quotient.value)}</p>
            <div className="mt-3 h-1.5 rounded-full bg-white"><div className="h-full rounded-full" style={{ backgroundColor: colors[quotient.label], width: `${quotient.value / last.value * 100}%` }} /></div>
          </div>)}
        </div>}
        <p className="mt-3 text-sm leading-relaxed text-stone-600">¿Qué nos dicen los datos? La diferencia entre ambos cocientes es <strong className="text-ink">{fmtDec(result.gap ?? 0)}</strong>. Es una comparación entre divisiones, no el número de votos que faltaban.</p>
        {showCalculationLink && <Link href={`/provincias?province=${data.code}#calculo`} className="mt-3 inline-block text-sm font-semibold text-accent underline underline-offset-4">Ver cálculo completo →</Link>}
      </div>
    </div>
  </section>;
}
