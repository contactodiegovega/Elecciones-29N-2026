"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { PorraEditorial } from "@/lib/porra-editorial";

const PARTIES = [
  { id: "PP", label: "PP", color: "#1B5FCC" },
  { id: "PSOE", label: "PSOE", color: "#E30613" },
  { id: "VOX", label: "Vox", color: "#5CB531" },
  { id: "FA", label: "Frente Amplio", color: "#A21CAF" },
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
  const values = draft ?? storedValues;
  const error = validate(values);

  const update = (id: PartyId, field: keyof Pair, value: string) => {
    const base = draft ?? storedValues;
    const next = { ...base, [id]: { ...base[id], [field]: value } };
    if (validate(next) === null) {
      notifyStorage(JSON.stringify(next));
      setDraft(null);
    } else {
      setDraft(next);
    }
  };

  const reset = () => {
    notifyStorage(null);
    setDraft(null);
  };

  const copy = () => {
    if (error) return;
    const text = ["Mi porra 29N", ...PARTIES.map(party => `${party.label}: ${values[party.id].min}–${values[party.id].max}`)].join("\n");
    void navigator.clipboard.writeText(text).catch(() => {});
  };

  return <article className="mx-auto max-w-6xl space-y-8">
    <header className="px-1 pt-2">
      <p className="eyebrow">El Último Diputado</p>
      <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-6xl">Porra electoral 29N</h1>
    </header>

    <section className="rounded-2xl border border-line bg-stone-50 p-4 md:p-7" aria-labelledby="editorial-porra-title">
      <p className="eyebrow">Mi porra</p>
      <h2 id="editorial-porra-title" className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">Mi porra para el 29N</h2>
      <p className="mt-2 text-base leading-relaxed text-stone-600">Estos son mis intervalos de diputados para las elecciones generales</p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(editorial?.parties ?? PARTIES.map(party => ({ ...party, min: null, max: null }))).map(party => <div key={party.id} className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm" style={{ borderTopColor: party.color, borderTopWidth: 6 }} aria-label={`Horquilla de ${party.label}`}>
          <div className="flex items-center gap-2"><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: party.color }} /><p className="text-xl font-extrabold" style={{ color: party.color }}>{party.label}</p></div>
          <p className="mt-5 text-3xl font-extrabold tracking-tight text-ink" aria-label={party.min == null || party.max == null ? "Pendiente de publicación" : `${party.min} a ${party.max}`}>{party.min == null || party.max == null ? "Pendiente" : `${party.min}–${party.max}`}</p>
          <p className="mt-1 text-sm text-stone-500">{party.min == null || party.max == null ? "de publicación" : "diputados"}</p>
        </div>)}
      </div>
    </section>

    <div className="border-t border-line" aria-hidden="true" />

    <section className="rounded-2xl border border-line bg-white p-4 md:p-7" aria-labelledby="porra-title">
      <p className="eyebrow">Tu porra</p>
      <h2 id="porra-title" className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">Haz tu porra</h2>
      <p className="mt-2 text-base leading-relaxed text-stone-600">¿Cuántos diputados crees que conseguirá cada partido?</p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PARTIES.map(party => {
          const low = Number(values[party.id].min), high = Number(values[party.id].max);
          const validPair = Number.isInteger(low) && Number.isInteger(high) && high >= low && low >= 0 && high <= 350;
          return <div key={party.id} className="min-w-0 rounded-2xl border border-line bg-stone-50 p-4" style={{ borderTopColor: party.color, borderTopWidth: 6 }} aria-label={`Tu horquilla de ${party.label}`}>
            <div className="flex items-center gap-2"><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: party.color }} /><p className="text-lg font-extrabold" style={{ color: party.color }}>{party.label}</p></div>
            <div className="mt-4 grid min-w-0 grid-cols-2 gap-2 sm:gap-3">
              <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-stone-700">Mínimo<input aria-label={`Mínimo de escaños para ${party.label}`} type="number" min="0" max="350" step="1" inputMode="numeric" className="min-h-[48px] min-w-0 w-full rounded-lg border border-line bg-white px-3 text-base font-bold text-ink focus:border-accent focus:outline-none" value={values[party.id].min} onChange={event => update(party.id, "min", event.target.value)} /></label>
              <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-stone-700">Máximo<input aria-label={`Máximo de escaños para ${party.label}`} type="number" min="0" max="350" step="1" inputMode="numeric" className="min-h-[48px] min-w-0 w-full rounded-lg border border-line bg-white px-3 text-base font-bold text-ink focus:border-accent focus:outline-none" value={values[party.id].max} onChange={event => update(party.id, "max", event.target.value)} /></label>
            </div>
            <div className="mt-3 h-2 rounded-full bg-stone-200" aria-hidden="true"><div className="h-2 rounded-full" style={{ marginLeft: validPair ? `${low / 350 * 100}%` : 0, width: validPair ? `${(high - low) / 350 * 100}%` : 0, background: party.color }} /></div>
            <p className="mt-2 text-sm font-semibold">{validPair ? `${low}–${high} diputados` : "Añade tu intervalo"}</p>
          </div>;
        })}
      </div>
      <div className="mt-6 grid gap-3 sm:flex sm:flex-row">
        <button className="leon-touch sm:w-auto" onClick={reset}>Restaurar valores</button>
        <button className="leon-touch leon-touch-primary sm:ml-auto" disabled={error !== null} onClick={copy}>Copiar mi porra</button>
      </div>
    </section>
  </article>;
}
