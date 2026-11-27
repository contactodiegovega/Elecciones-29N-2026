import type { PorraEditorial } from "@/lib/porra-editorial";

export default function MiPorra({ editorial }: { editorial: PorraEditorial | null }) {
  if (!editorial) return null;
  return <article className="mx-auto max-w-6xl"><section className="rounded-2xl border border-line bg-stone-50 p-4 md:p-7" aria-labelledby="editorial-porra-title">
    <p className="eyebrow">Mi porra</p>
    <h2 id="editorial-porra-title" className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">Mi porra para el 29N</h2>
    <p className="mt-2 text-base leading-relaxed text-stone-600">Estos son mis intervalos de diputados para las elecciones generales</p>
    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {editorial.parties.map(party => <div key={party.id} className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-sm" style={{ borderTopColor: party.color, borderTopWidth: 6 }} aria-label={`Horquilla de ${party.label}`}>
        <div className="flex items-center gap-2"><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: party.color }} /><p className="text-xl font-extrabold" style={{ color: party.color }}>{party.label}</p></div>
        <p className="mt-5 text-3xl font-extrabold tracking-tight text-ink" aria-label={`${party.min} a ${party.max}`}>{party.min}–{party.max}</p>
        <p className="mt-1 text-sm text-stone-500">diputados</p>
      </div>)}
    </div>
  </section></article>;
}
