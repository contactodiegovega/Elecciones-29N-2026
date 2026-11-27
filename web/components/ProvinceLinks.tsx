"use client";
import Link from "next/link";
import { useProvinceUrl } from "@/lib/use-province-url";
import provinces from "@/public/data/provinces/index.json";

export function CurrentProvinceParticipation() {
  const {code}=useProvinceUrl(provinces.map(p=>p.code));
  const name=provinces.find(p=>p.code===code)!.name;
  return <Link className="discovery-card" href={`/participacion?province=${code}`}><strong>¿Cuánto participa {name}?</strong><p className="mt-2 text-sm text-stone-600">Compara elecciones y territorios, consulta el mapa y sigue la abstención.</p></Link>;
}

export default function ProvinceLinks({ code, election="2023-07-23" }: { code:string; election?:string }) {
  return <nav aria-label="Explora esta provincia" className="province-context-links">
    <Link href={`/provincias?province=${code}#calculadora`}>Último diputado y simulador · 2023</Link>
    <Link href={`/territorio?province=${code}&election=${election}`}>Atlas histórico</Link>
    <Link href={`/participacion?province=${code}&election=${election}`}>Participación provincial</Link>
    <Link href={`/demografia?province=${code}`}>Demografía provincial</Link>
  </nav>;
}
