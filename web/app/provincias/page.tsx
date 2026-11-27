import ProvinceExplorer from "@/components/ProvinceExplorer";
import provinces from "@/public/data/provinces/index.json";
import leon from "@/public/data/provinces/24.json";
import { ProvinceDataSchema } from "@/lib/province";
import Link from "next/link";
import Hemicycle from "@/components/Hemicycle";
import sim from "@/public/data/simulator.json";

export default function Provincias() {
  return <div className="space-y-7"><header className="hero-editorial"><p className="eyebrow">52 circunscripciones · 350 diputados</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Tu provincia, del voto al diputado</h1><p className="mt-3 max-w-3xl text-stone-600">Consulta el reparto definitivo de 2023 y su último diputado. La calculadora permite cambiar los votos; el atlas abre todas las elecciones desde 1977.</p><Link href="/territorio?province=24" className="mt-4 inline-block font-semibold text-accent underline">Abrir el atlas histórico provincial →</Link></header><ProvinceExplorer initial={ProvinceDataSchema.parse(leon)} provinces={provinces}/><details className="advanced-fold"><summary>Asignación de diputados por provincia · 2023 y 2026</summary><p className="mt-3 text-sm text-stone-600">La asignación depende de la población; no es un resultado de votos ni un pronóstico.</p><div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...provinces].sort((a,b)=>a.name.localeCompare(b.name,"es")).map(p=><Link key={p.code} href={`/provincias?province=${p.code}#provincia`} className="flex justify-between border-b border-line py-2 text-sm"><span>{p.name}</span><span>{p.seats2023} → <strong>{p.seats2026}</strong></span></Link>)}</div><a href="https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742" className="mt-4 inline-block text-xs text-accent underline">Fuente de la asignación 2026: RD 806/2026 · BOE ↗</a></details><details className="advanced-fold"><summary>El Congreso de 2023 y la mayoría de 176</summary><div className="mt-5"><Hemicycle parties={sim.parties}/></div><p className="mt-4 text-sm text-stone-600">176 es más de la mitad de los 350 diputados: la mayoría absoluta.</p></details></div>;
}
