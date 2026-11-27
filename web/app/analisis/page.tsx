import Link from "next/link";
import { LinkCard } from "@/components/ui";

export default function Analisis() {
  return <div className="mx-auto max-w-5xl space-y-8"><header className="hero-editorial"><p className="eyebrow">Para seguir investigando</p><h1 className="mt-2 text-4xl font-bold">Más análisis</h1><p className="mt-3 max-w-3xl text-lg text-stone-600">Las fuentes y las herramientas que hay detrás de los gráficos. Puedes profundizar a tu ritmo: no necesitas conocimientos estadísticos para explorar la web.</p></header><div className="grid gap-4 sm:grid-cols-2">
    <LinkCard href="/laboratorio-ml" title="Laboratorio estadístico" desc="Comprueba qué errores tuvieron los modelos al intentar explicar elecciones pasadas y cómo se comparan con métodos sencillos." meta="Evaluación retrospectiva"/>
    <LinkCard href="/metodologia/modelos" title="Registro de experimentos" desc="Consulta las versiones de cada modelo, sus resultados y los límites de lo que pueden decir." meta="Archivo de investigación"/>
    <LinkCard href="/metodologia" title="Metodología y fuentes" desc="De dónde salen los datos, cómo se calculan las cifras y qué significan los huecos y las distintas definiciones." meta="Trazabilidad"/>
    <LinkCard href="/partidos" title="Catálogo de candidaturas" desc="Busca todos los partidos y coaliciones: sus nombres originales, correspondencias históricas y colores." meta="Todas las candidaturas"/>
    <LinkCard href="/leon" title="Especial León" desc="Una provincia, dos urnas: UPL, población y el cuarto diputado de 2023, con fuentes por bloque." meta="Reportaje de investigación"/>
    <LinkCard href="/aprende" title="Guía del reparto de diputados" desc="Respuestas breves sobre D’Hondt, el último escaño, el voto en blanco y los cambios de votos." meta="Conceptos básicos"/>
  </div><p className="text-sm text-stone-600">¿Buscas datos territoriales? <Link className="text-accent underline" href="/territorio">Abre el atlas histórico</Link> o vuelve a <Link className="text-accent underline" href="/provincias">Provincias</Link>.</p></div>;
}
