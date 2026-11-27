"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import EChart from "./EChart";
import { ErrorBox, Loading } from "./ui";
import ProvincePicker from "./ProvincePicker";
import ProvinceSummary from "./ProvinceSummary";
import leon from "@/public/data/provinces/24.json";
import provinces from "@/public/data/provinces/index.json";
import turnout from "@/public/data/turnout.json";
import { analyzeLastSeat, DEFAULT_PROVINCE } from "@/lib/last-seat";
import { electionLabel, nationalParticipation } from "@/lib/analysis";
import { ProvinceDataSchema, type ProvinceData, type ProvinceIndex } from "@/lib/province";
import { useProvinceUrl } from "@/lib/use-province-url";
import { fmtDate, fmtInt, fmtPct, fmtPp } from "@/lib/utils";

const initial = ProvinceDataSchema.parse(leon);
const cache = new Map<string, ProvinceData>();
const codes = (provinces as ProvinceIndex[]).map(p => p.code);
const series = nationalParticipation(turnout);
const first = series[0];
const last = series.at(-1)!;
const highest = [...series].sort((a, b) => (b.turnout ?? 0) - (a.turnout ?? 0))[0];

const accesses = [
  { href: "/historico", label: "Historia electoral", desc: "PP y PSOE desde 1977, con votos, escaños y otras candidaturas." },
  { href: "/participacion", label: "Participación", desc: "Compare las 16 elecciones y entienda censo, votantes y abstención." },
  { href: `/provincias?province=${DEFAULT_PROVINCE}#calculadora`, label: "Explora los escaños", desc: "Parte del resultado oficial y cambia votos para ver el reparto." },
  { href: "/leon", label: "Especial León", desc: "Una provincia, dos maneras de votar: censo, UPL y cuatro diputados." },
];

export default function HomeEditorial() {
  const { code, requested, select } = useProvinceUrl(codes);
  const [loaded, setLoaded] = useState(initial);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (code === initial.code || cache.has(code)) return;
    const controller = new AbortController();
    fetch(`/data/provinces/${code}.json`, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("No se pudieron cargar los resultados de esta provincia.");
        const data = ProvinceDataSchema.parse(await response.json());
        if (data.code !== code) throw new Error("La ficha no corresponde a la provincia solicitada.");
        if (!controller.signal.aborted) { cache.set(code, data); setLoaded(data); setError(""); setErrorCode(""); }
      })
      .catch(e => { if (!controller.signal.aborted) { setError(String(e)); setErrorCode(code); } });
    return () => controller.abort();
  }, [code, retry]);

  const accessHref = `/provincias?province=${code}#calculadora`;
  const handleSelect = (next: string) => { setError(""); setErrorCode(""); select(next); };
  const visibleError = errorCode === code ? error : "";
  const data = code === initial.code ? initial : cache.get(code) ?? (loaded.code === code ? loaded : null);
  const result = useMemo(() => data ? analyzeLastSeat(data.rows, data.seats2023, data.turnout.votos_blancos) : null, [data]);

  const chartOption = useMemo(() => ({
    grid: { left: 42, right: 18, top: 24, bottom: 52, containLabel: true },
    tooltip: { trigger: "axis", valueFormatter: (value: number) => fmtPct(value, 1) },
    xAxis: { type: "category", data: series.map(r => electionLabel(r.election_date)), axisLabel: { interval: 3, color: "#78716c", fontSize: 10 }, axisLine: { lineStyle: { color: "#d6d3d1" } } },
    yAxis: { type: "value", min: 50, max: 90, name: "% del censo", nameTextStyle: { color: "#78716c", fontSize: 10 }, axisLabel: { formatter: "{value} %", color: "#78716c", fontSize: 10 }, splitLine: { lineStyle: { color: "#e7e5e4" } } },
    series: [{ name: "Participación", type: "line", smooth: 0.12, symbolSize: 6, data: series.map(r => Number((r.turnout ?? 0).toFixed(2))), itemStyle: { color: "#0f766e" }, lineStyle: { width: 3 }, areaStyle: { color: "rgba(15,118,110,0.10)" } }],
  }), []);

  return <div className="space-y-8">
    <header className="hero-editorial editorial-home-hero">
      <p className="eyebrow">El Último Diputado · Observatorio de datos electorales</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-6xl">Entiende cómo vota España</h1>
      <p className="mt-4 max-w-3xl text-lg leading-relaxed text-stone-600 md:text-xl">Explora los resultados, la participación y la historia electoral de cada provincia.</p>
      <p className="mt-3 text-xs text-stone-500">Resultados oficiales de la última elección celebrada: {fmtDate(last.election_date, true)}. Sin estimaciones ni simulaciones en este resumen.</p>
    </header>

    <section className="editorial-panel p-4 md:p-6" aria-label="Elige una circunscripción">
      <ProvincePicker provinces={provinces} selected={code} onSelect={handleSelect} label="Elige tu provincia · 52 circunscripciones" />
      {requested && requested !== code && <p role="status" className="mt-2 text-sm text-stone-500">No reconocemos esa circunscripción. Mostramos León como punto de partida.</p>}
    </section>

    {visibleError ? <div><ErrorBox message={visibleError} /><button type="button" className="button-secondary mt-3" onClick={() => setRetry(n => n + 1)}>Reintentar</button></div>
      : data && result ? <ProvinceSummary data={data} result={result} showCalculationLink />
        : <Loading what="los resultados oficiales de esta provincia" />}

    <nav aria-label="Cuatro formas de entrar" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {accesses.map(access => <Link key={access.label} href={access.href === accesses[2].href ? accessHref : access.href} aria-label={access.label === "Especial León" ? "Especial León · Investigación" : access.label} className="editorial-panel flex min-h-44 flex-col justify-between p-5 transition hover:border-accent">
        <div><p className="eyebrow">{access.label}</p><p className="mt-3 text-sm leading-relaxed text-stone-600">{access.desc}</p></div>
        <strong className="mt-4 text-accent">Entrar →</strong>
      </Link>)}
    </nav>

    <section className="editorial-panel p-4 md:p-6" aria-label="Participación nacional desde 1977">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">¿Qué nos dicen los datos? · Participación nacional</p><h2 className="mt-1 text-2xl font-bold tracking-tight">La participación, de 1977 a 2023</h2></div>
        <Link href="/participacion" className="text-sm font-semibold text-accent underline underline-offset-4">Explorar la participación →</Link>
      </div>
      <EChart option={chartOption} height={250} ariaLabel="Evolución de la participación en España entre 1977 y 2023" testId="home-participation-chart" />
      <p className="mt-2 text-sm leading-relaxed text-stone-600">En {electionLabel(highest.election_date)} participó el {fmtPct(highest.turnout, 1)} del censo, el valor más alto de la serie. En {electionLabel(last.election_date)} fue {fmtPct(last.turnout, 1)}: {fmtPp((last.turnout ?? 0) - (first.turnout ?? 0), 1)} frente a 1977. Son porcentajes sobre el censo de cada elección.</p>
      <p className="mt-3 text-xs text-stone-500">{fmtInt(last.votantes)} votantes de {fmtInt(last.electores)} electores · Fuente: Ministerio del Interior / JEC. La participación no incluye estimaciones de 2026.</p>
    </section>
  </div>;
}
