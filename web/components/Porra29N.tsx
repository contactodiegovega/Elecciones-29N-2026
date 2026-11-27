"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { PorraEditorial } from "@/lib/porra-editorial";

const PARTIES = [
  { id: "PP", label: "PP", name: "Partido Popular", color: "#1B5FCC" },
  { id: "PSOE", label: "PSOE", name: "Partido Socialista", color: "#E30613" },
  { id: "VOX", label: "Vox", name: "Vox", color: "#5CB531" },
  { id: "FA", label: "Frente Amplio", name: "Frente Amplio", color: "#A21CAF" },
] as const;
type PartyId = (typeof PARTIES)[number]["id"];
type Pair = { min: string; max: string };
type Values = Record<PartyId, Pair>;
const STORAGE_KEY = "elecciones-29n-porra-v1";

function emptyValues(): Values {
  return { PP: { min: "", max: "" }, PSOE: { min: "", max: "" }, VOX: { min: "", max: "" }, FA: { min: "", max: "" } };
}

function parseStored(raw: string): Values {
  const parsed = JSON.parse(raw) as Partial<Record<PartyId, Partial<Pair>>>;
  const next = emptyValues();
  for (const party of PARTIES) {
    const value = parsed[party.id];
    if (value && typeof value.min === "string" && typeof value.max === "string") next[party.id] = { min: value.min, max: value.max };
  }
  return next;
}

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  return () => window.removeEventListener("storage", onStoreChange);
}
function getSnapshot() {
  return window.localStorage.getItem(STORAGE_KEY) ?? "";
}
function getServerSnapshot() {
  return "";
}
function notifyStorage(next: string | null) {
  if (next === null) window.localStorage.removeItem(STORAGE_KEY);
  else window.localStorage.setItem(STORAGE_KEY, next);
  window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY, newValue: next }));
}

function validate(values: Values): string | null {
  let minimums = 0;
  for (const party of PARTIES) {
    const { min, max } = values[party.id];
    if (min === "" || max === "") return `Completa el mínimo y el máximo de ${party.label}.`;
    const low = Number(min), high = Number(max);
    if (!Number.isInteger(low) || !Number.isInteger(high) || low < 0 || high < 0 || low > 350 || high > 350) return `${party.label}: usa enteros entre 0 y 350.`;
    if (high < low) return `${party.label}: el máximo no puede ser menor que el mínimo.`;
    minimums += low;
  }
  if (minimums > 350) return "La suma de los cuatro mínimos no puede superar 350 escaños.";
  return null;
}

export default function Porra29N({ editorial = null }: { editorial?: PorraEditorial | null }) {
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const storedValues = useMemo(() => {
    if (!stored) return emptyValues();
    try { return parseStored(stored); } catch { return emptyValues(); }
  }, [stored]);
  const [draft, setDraft] = useState<Values | null>(null);
  const [status, setStatus] = useState("");
  const values = draft ?? storedValues;
  const error = validate(values);
  const displayStatus = status || (stored ? "Intervalos recuperados de este navegador." : "");
  const editorialDate = editorial?.as_of.split("-").reverse().join("/") ?? "";

  const update = (id: PartyId, field: keyof Pair, value: string) => {
    const base = draft ?? storedValues;
    setDraft({ ...base, [id]: { ...base[id], [field]: value } });
    setStatus("");
  };

  const save = () => {
    if (error) { setStatus(error); return; }
    notifyStorage(JSON.stringify(values));
    setDraft(null);
    setStatus("Intervalos guardados solo en este navegador.");
  };

  const reset = () => {
    notifyStorage(null);
    setDraft(null);
    setStatus("Intervalos borrados de este navegador.");
  };

  const copy = async () => {
    if (error) { setStatus(error); return; }
    const text = ["Porra 29N", ...PARTIES.map(party => `${party.label}: ${values[party.id].min}–${values[party.id].max}`)].join("\n");
    try { await navigator.clipboard.writeText(text); setStatus("Texto copiado para compartir por WhatsApp."); }
    catch { setStatus("No se pudo copiar automáticamente. Revisa los permisos del navegador."); }
  };

  return <article className="space-y-6">
    <header className="editorial-panel p-5 md:p-7">
      <p className="eyebrow">El Último Diputado · Porra personal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight md:text-5xl">Porra 29N</h1>
      <p className="mt-3 max-w-2xl text-base leading-relaxed text-stone-600 md:text-lg">Introduce un intervalo de escaños para PP, PSOE, Vox y Frente Amplio. Solo se guarda en tu navegador: no se envía, no se publica y no se presenta como encuesta.</p>
      <p className="mt-3 text-xs text-stone-500">Candidaturas según el catálogo definitivo proclamado. Frente Amplio es una coalición electoral, no un partido ni una familia electoral.</p>
    </header>

    <section className="rounded-xl border-2 border-accent/30 bg-stone-50 p-4 md:p-6" aria-labelledby="editorial-porra-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="eyebrow">Referencia editorial · no modelo propio</p><h2 id="editorial-porra-title" className="mt-1 text-2xl font-extrabold tracking-tight">Mi porra para el 29N</h2></div>
        {editorial && <span className="rounded-full border border-line bg-white px-2 py-1 text-xs text-stone-600">Vista de revisión interna</span>}
      </div>
      {editorial ? <>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">Horquillas iniciales recogidas en {editorial.poll_count} sondeos con datos hasta el {editorialDate}. Referencia externa, no un modelo estadístico propio.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {editorial.parties.map(party => <section key={party.id} className="rounded-xl border border-line bg-white p-4" style={{ borderTopColor: party.color, borderTopWidth: 6 }} aria-label={`Horquilla editorial de ${party.label}`}>
            <div className="flex items-center gap-2"><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: party.color }} /><p className="text-lg font-extrabold" style={{ color: party.color }}>{party.label}</p></div>
            <p className="mt-3 text-2xl font-extrabold text-ink">{party.min}–{party.max}</p>
            <p className="mt-1 text-xs text-stone-500">diputados</p>
          </section>)}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-stone-600">{editorial.note} Las horquillas no se suman como si fueran un escenario electoral conjunto.</p>
        <p className="mt-2 text-xs text-stone-500">Fuente: <a className="text-accent underline" href={editorial.source.url} target="_blank" rel="noreferrer">{editorial.source.label}</a> · datos hasta {editorialDate}.</p>
      </> : <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950" role="status"><p className="font-semibold">Horquillas de referencia no publicadas durante la restricción vigente.</p><p className="mt-1">La sección está preparada en un archivo de configuración interno único. No se exponen cifras ni fuentes de sondeos en la web pública.</p></div>}
    </section>

    <section className="editorial-panel p-4 md:p-6" aria-labelledby="porra-title">
      <h2 id="porra-title" className="text-xl font-bold tracking-tight">Tus intervalos</h2>
      <p className="mt-1 text-sm text-stone-600">Mínimo y máximo, entre 0 y 350. Suma de mínimos: 350 como máximo. No hace falta que los máximos sumen 350.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PARTIES.map(party => {
          const low = Number(values[party.id].min), high = Number(values[party.id].max);
          const validPair = Number.isInteger(low) && Number.isInteger(high) && high >= low && low >= 0 && high <= 350;
          return <section key={party.id} className="rounded-xl border border-line bg-white p-4" style={{ borderTopColor: party.color, borderTopWidth: 6 }} aria-label={`Intervalo de ${party.label}`}>
            <div className="flex items-center gap-2"><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: party.color }} /><p className="text-lg font-extrabold" style={{ color: party.color }}>{party.label}</p></div>
            <p className="mt-1 text-sm text-stone-500">{party.name}</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-sm font-semibold text-stone-700">Mínimo<input aria-label={`Mínimo de escaños para ${party.label}`} type="number" min="0" max="350" step="1" inputMode="numeric" className="min-h-[48px] w-full rounded-lg border border-line bg-white px-3 text-base font-bold text-ink focus:border-accent focus:outline-none" value={values[party.id].min} onChange={event => update(party.id, "min", event.target.value)} /></label>
              <label className="flex flex-col gap-1 text-sm font-semibold text-stone-700">Máximo<input aria-label={`Máximo de escaños para ${party.label}`} type="number" min="0" max="350" step="1" inputMode="numeric" className="min-h-[48px] w-full rounded-lg border border-line bg-white px-3 text-base font-bold text-ink focus:border-accent focus:outline-none" value={values[party.id].max} onChange={event => update(party.id, "max", event.target.value)} /></label>
            </div>
            <div className="mt-3 h-2 rounded-full bg-stone-100" aria-hidden="true">
              <div className="h-2 rounded-full" style={{ marginLeft: validPair ? `${low / 350 * 100}%` : 0, width: validPair ? `${(high - low) / 350 * 100}%` : 0, background: party.color }} />
            </div>
            <p className="mt-2 text-sm font-semibold">{validPair ? `${low} – ${high} escaños` : "Intervalo pendiente"}</p>
          </section>;
        })}
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button className="leon-touch leon-touch-primary sm:w-auto" onClick={save}>Guardar en este navegador</button>
        <button className="leon-touch sm:w-auto" onClick={copy}>Copiar mi porra</button>
        <button className="leon-touch sm:w-auto" onClick={reset}>Borrar mis intervalos</button>
      </div>
      {displayStatus && <p role="status" className={`mt-3 rounded-lg p-3 text-sm ${error && displayStatus === error ? "bg-red-50 text-red-900" : "bg-stone-100 text-stone-700"}`}>{displayStatus}</p>}
    </section>

    <section className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950" role="note">
      <p className="font-semibold">Uso personal y local.</p>
      <p className="mt-1">Esta porra no calcula resultados, no puntúa automáticamente, no crea cuentas ni comparte datos. No publiques esta página ni sus datos durante la restricción electoral vigente sin autorización expresa.</p>
    </section>
  </article>;
}
