"use client";
import { useState } from "react";
import Link from "next/link";
import EChart from "./EChart";
import DhondtLesson from "./DhondtLesson";
import LeonSimulator from "./LeonSimulator";
import LeonMunicipal from "./LeonMunicipal";
import UplScenarioExplorer from "./UplScenarioExplorer";
import UplStudyChart from "./UplStudyChart";
import { LeonElectionHistory, LeonParticipation, LeonUPLHistory } from "./LeonHistoryCharts";
import type { LeonSpecial as SpecialData } from "@/lib/leon";
import type { ProvinceData } from "@/lib/province";
import type { UplScenario, UplStudy } from "@/lib/upl-analysis";
import { analyzeLastSeat, shortCandidacy } from "@/lib/last-seat";
import { fmtInt, fmtDec, fmtPct } from "@/lib/utils";
import { electionLabel } from "@/lib/analysis";

function StoryHeading({ number, title, question, children }: { number: string; title: string; question: string; children?: React.ReactNode }) {
  return <header><p className="eyebrow">{number} · Especial León</p><h2>{title}</h2><p className="leon-question">{question}</p>{children && <p className="leon-intro">{children}</p>}</header>;
}

export default function LeonSpecial({ data, province, study = null }: { data: SpecialData; province: ProvinceData; study?: UplStudy | null }) {
  const result = analyzeLastSeat(province.rows, 4, province.turnout.votos_blancos);
  const first = data.general[0], last = data.general.at(-1)!, regional = data.regional.at(-1)!;
  const annual = data.population.annual.at(-1)!;
  const adults = data.population.ages.slice(1).reduce((n, r) => n + r.value, 0);
  const [municipal, setMunicipal] = useState(false);
  const [uplScenario, setUplScenario] = useState<UplScenario | null>(null);
  const topUPL = data.municipalities.filter(r => r.date === "2026-03-15" && r.upl_share != null).sort((a, b) => b.upl_share! - a.upl_share!).slice(0, 3);
  const censusOption = {
    grid: { left: 55, right: 15, top: 30, bottom: 65, containLabel: true },
    tooltip: { trigger: "axis", valueFormatter: (v: number) => fmtInt(v) },
    legend: { bottom: 0, type: "scroll" },
    xAxis: { type: "category", data: data.general.map(e => electionLabel(e.date)) },
    yAxis: { type: "value", min: 0, name: "electores" },
    series: [
      { name: "Censo total", type: "line", data: data.general.map(e => e.turnout.electores), lineStyle: { width: 3 }, itemStyle: { color: "#14213d" } },
      { name: "Residentes en España · CER", type: "line", data: data.general.map(e => e.turnout.cer), connectNulls: false, itemStyle: { color: "#0f766e" } },
      { name: "Residentes fuera · CERA", type: "line", data: data.general.map(e => e.turnout.cera), connectNulls: false, itemStyle: { color: "#c2410c" } },
    ],
  };

  return <article className="leon-special leon-report-v2">
    <header className="leon-hero">
      <p className="eyebrow">Especial León · Investigación · {data.as_of}</p>
      <h1>León: una provincia, dos maneras de votar</h1>
      <p className="leon-deck">La historia electoral, la participación y el caso UPL explicados con datos.</p>
      <div className="leon-facts leon-four-facts">
        <div><strong>{fmtInt(data.census.total)}</strong><span>electores para el 29N de 2026<br />nota del INE · 9 octubre</span></div>
        <div><strong>4</strong><span>diputados al Congreso<br />asignación de León · 2026</span></div>
        <div><strong>{fmtPct(last.turnout.participacion, 1)}</strong><span>participación en generales<br />23 julio 2023 · total censal</span></div>
        <div><strong>{fmtInt(first.turnout.electores)}</strong><span>electores censados en 1977<br />la referencia del comienzo</span></div>
      </div>
      <p className="mt-5 text-xs">Provincia de León, no solo su capital. {data.general.length} generales y {data.regional.length} autonómicas, cada una con su fecha y su universo. <a className="underline" href="#fuentes">Fuentes y comparabilidad ↓</a></p>
    </header>

    <nav className="leon-index" aria-label="En este reportaje">
      {[
        ["capitulo-1", "1. Una provincia que ha cambiado"],
        ["capitulo-2", "2. Dos urnas, dos comportamientos"],
        ["capitulo-3", "3. El voto UPL, en perspectiva"],
        ["capitulo-4", "4. Cuatro diputados"],
        ["fuentes", "Fuentes"],
      ].map(([id, label]) => <a href={`#${id}`} key={id}>{label}</a>)}
      <a href="#laboratorio">Simulador</a>
    </nav>

    <section id="capitulo-1" className="leon-chapter">
      <StoryHeading number="Capítulo 1" title="León, una provincia que ha cambiado" question="¿Cómo ha cambiado el electorado de León?">Generales y autonómicas son dos series distintas. Cambian las listas, los representantes y el censo; cada fecha conserva su propio universo.</StoryHeading>

      <div id="elecciones" className="leon-story leon-substory">
        <StoryHeading number="01" title="¿Cómo ha votado León desde 1977?" question="¿Qué candidaturas aparecen, crecen o desaparecen?">El Congreso decide leyes para España; las Cortes de Castilla y León, para la comunidad autónoma. Diputados y procuradores no son la misma unidad.</StoryHeading>
        <div className="leon-chart"><LeonElectionHistory data={data} /></div>
        <p className="leon-note">No siempre se repartieron cuatro diputados: en 1977 León eligió {first.seats}. En autonómicas pasó de {data.regional[0].seats} procuradores en 1983 a {regional.seats} en 2026. El selector conserva la asignación exacta de cada convocatoria.</p>
      </div>

      <div id="participacion-leon" className="leon-story leon-substory">
        <StoryHeading number="02" title="¿Cómo ha cambiado la participación electoral en León?" question="¿Cuántas personas votaron y cuántas estaban inscritas?">La participación divide votantes entre electores; la abstención cuenta a quienes estaban inscritos y no votaron. El censo no es la población residente.</StoryHeading>
        <div className="leon-chart"><LeonParticipation data={data} /></div>
        <p className="leon-note">En las generales de {first.date}, participaron {fmtInt(first.turnout.votantes)} personas ({fmtPct(first.turnout.participacion, 1)}). En 2023 fueron {fmtInt(last.turnout.votantes)} ({fmtPct(last.turnout.participacion, 1)}). El censo cambió al mismo tiempo; no se interpreta esa diferencia como una transferencia de votos.</p>
        <button className="leon-touch" aria-expanded={municipal} aria-controls="leon-municipal-study" onClick={() => setMunicipal(v => !v)}>{municipal ? "Cerrar estudio municipal" : "Explorar participación y UPL por municipios"}</button>
        {municipal && <div id="leon-municipal-study"><LeonMunicipal data={data} /></div>}
      </div>

      <div id="censo" className="leon-story leon-substory"><span id="poblacion" />
        <StoryHeading number="03" title="¿Quién puede votar en León?" question="¿A quién incluye cada censo?">El censo electoral es la lista de personas con derecho a votar en una elección concreta. No se obtiene restando menores a la población: importan la nacionalidad, la inscripción, la residencia exterior y la fecha de referencia.</StoryHeading>
        <div className="leon-census-feature">
          <p className="eyebrow">Generales del 29 de noviembre de 2026 · Nota INE de 9 octubre</p>
          <p className="leon-big">{fmtInt(data.census.total)} electores</p>
          <div className="leon-census-bar" aria-hidden="true"><span style={{ width: `${data.census.spain / data.census.total * 100}%` }} /><span style={{ width: `${data.census.abroad / data.census.total * 100}%` }} /></div>
          <div className="leon-two mt-4"><div><strong className="text-2xl">{fmtInt(data.census.spain)}</strong><p>Residentes en España</p></div><div><strong className="text-2xl">{fmtInt(data.census.abroad)}</strong><p>Inscritos en el extranjero · CERA</p></div></div>
          <p className="mt-4 text-sm">Es la cifra publicada antes del periodo de reclamaciones del censo, no participación efectiva. El voto de 2026 todavía no se ha celebrado en la fecha de corte del reportaje. No se inventan votantes ni abstenciones futuras.</p>
        </div>
        <div className="leon-chart mt-6"><h3 className="text-xl font-bold">Cómo ha cambiado el censo de generales</h3><EChart option={censusOption} height={340} ariaLabel="Censo electoral de León: total, residentes en España y CERA" testId="leon-census-chart" /><p className="leon-caption">Series oficiales del mismo proceso; CERA es un subconjunto del total, nunca se suma otra vez. Un hueco exterior antes de 1986 significa desglose ausente, no cero.</p></div>
        <div className="leon-two mt-6"><div className="leon-chart"><h3 className="font-bold">Población residente · contexto</h3><p className="leon-big">{fmtInt(annual.value)}</p><p>Censo anual INE, 1 de enero de {annual.year}. {fmtInt(adults)} personas tenían 18 años o más, pero esa cifra no representa el censo electoral.</p></div><div className="leon-chart"><h3 className="font-bold">Quienes votaron · dato observado</h3><p className="leon-big">{fmtInt(last.turnout.votantes)}</p><p>Generales de 2023: {fmtInt(last.turnout.abstenciones)} electores se abstuvieron, sobre un censo de {fmtInt(last.turnout.electores)}. Son otra fecha y otra definición.</p></div></div>
        <details className="advanced-fold mt-5"><summary>Población, envejecimiento y series complementarias</summary><p className="mt-4 text-sm">El padrón registró 502.155 habitantes en 2000. El censo anual de 2025 registra {fmtInt(annual.value)}; no se traza una única línea entre operaciones distintas. A esa fecha, {fmtPct(data.population.ages.at(-1)!.value / annual.value * 100, 1)} tenía 65 años o más. No se deduce su comportamiento electoral.</p><p className="mt-3 text-sm">La referencia secundaria más reciente es {fmtInt(data.population.recent.value)} residentes a 1/10/2026, atribuida por iLeón/EFE a la ECP del INE. Conserva su revisión y no se mezcla con el censo anual.</p><Link href="/demografia?province=24" className="mt-4 inline-block text-accent underline">Explorar las series demográficas conservadas →</Link></details>
      </div>
    </section>

    <section id="capitulo-2" className="leon-chapter">
      <StoryHeading number="Capítulo 2" title="Dos urnas, dos comportamientos" question="¿Por qué UPL obtiene resultados tan diferentes en generales y autonómicas?">Las dos series son procesos distintos, con fechas, censos y representaciones propias. Se comparan resultados, no personas.</StoryHeading>
      <div id="upl" className="leon-story leon-substory">
        <StoryHeading number="04" title="La evolución de UPL en cada urna" question="¿Cómo se han traducido sus votos en cada convocatoria?">Su fuerza autonómica tiene historia: obtuvo tres procuradores en 1999, pasó por uno en 2011, 2015 y 2019, y volvió a tres en 2022 y 2026. Su evolución no es una línea recta ni equivale a la de una misma cohorte de personas.</StoryHeading>
        <div className="leon-chart"><LeonUPLHistory data={data} /></div>
        <div className="leon-two mt-5">
          <div className="leon-chart"><p className="eyebrow">Generales de 2023</p><p className="leon-big">22.675 votos</p><p>UPL no obtuvo diputado. Participación provincial total: {fmtPct(last.turnout.participacion, 1)}.</p></div>
          <div className="leon-chart"><p className="eyebrow">Autonómicas de marzo de 2026</p><p className="leon-big">48.931 votos</p><p>UPL obtuvo tres procuradores. Participación total: {fmtPct(regional.turnout.participacion, 1)}; entre residentes en España: {fmtPct(regional.resident_turnout!.participacion, 1)}.</p></div>
        </div>
        <p className="leon-note">Usamos los <strong>48.931 votos definitivos</strong> del BOCYL y sus correcciones. Los 48.709 que aparecían en recuentos provisionales no se emplean como base. En generales de 2026, UPL <strong>no se presenta</strong>: su decisión se comunicó el 13 de octubre.</p>
        <h3 className="mt-6 text-xl font-bold">¿Dónde obtiene más respaldo?</h3>
        <p className="mt-3">En porcentaje de voto válido municipal de las autonómicas de 2026, destacan {topUPL.map(r => `${r.name} (${fmtPct(r.upl_share, 1)})`).join(", ")}. Un porcentaje alto en un municipio pequeño no equivale al mayor número de votos de la provincia.</p>
        <p className="mt-3 text-sm text-stone-600">El estudio municipal permite contrastar León capital, Ponferrada, San Andrés del Rabanedo, Villaquilambre, Astorga, La Bañeza y cualquier otro municipio disponible. No se equipara Ponferrada con el Bierzo ni se fabrican resultados comarcales.</p>
        <button className="mt-4 text-sm font-semibold text-accent underline" onClick={() => { setMunicipal(true); setTimeout(() => document.getElementById("municipios")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0); }}>Abrir el comparador municipal ↑</button>
      </div>
    </section>

    <section id="capitulo-3" className="leon-chapter">
      <StoryHeading number="Capítulo 3" title="UPL no se presenta: ¿qué opciones tiene su electorado?" question="Analizamos los resultados anteriores y las encuestas disponibles para estudiar posibles cambios de voto">La ausencia de UPL no reparte sus votos: aquí se separan preferencias declaradas, resultados observados y escenarios explícitos.</StoryHeading>
      <div id="sin-upl" className="leon-story leon-substory">
        <p className="leon-intro">En 2026 UPL no concurre al Congreso por León. El 13 de octubre su Consejo General descartó concurrir «en solitario o en coalición» y el BOE de 3 de noviembre confirma que no aparece entre las listas proclamadas. Las dos bases históricas son <strong>22.675 votos</strong> en generales de 2023 y <strong>48.931 votos definitivos</strong> en autonómicas de 2026: son electorados y convocatorias distintos.</p>
        <h3 className="mt-6 text-xl font-bold">Comportamiento declarado en encuestas</h3>
        <p className="mt-3">El CIS 3550 pregunta por el voto autonómico, el recuerdo de generales y una elección general hipotética. Permite estudiar respuestas de una misma persona, pero su campo terminó el 1 de abril de 2026, antes de que UPL anunciara su retirada: mide preferencias con UPL presente, no una respuesta a una papeleta sin UPL. La ponderación y el tamaño efectivo de cada subgrupo condicionan cualquier lectura.</p>
        {study ? <UplStudyChart study={study} /> : <div className="editorial-panel mt-4 p-4" role="status" data-testid="upl-study-withheld"><p className="font-semibold">Distribución de encuesta no publicada durante la restricción vigente.</p><div className="mt-3 grid gap-3 sm:grid-cols-2"><div className="rounded-lg border border-line bg-white p-3"><p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Resultado oficial · generales</p><p className="mt-1 text-2xl font-extrabold">22.675 votos</p></div><div className="rounded-lg border border-line bg-white p-3"><p className="text-xs font-semibold uppercase tracking-wide text-stone-500">Resultado oficial · autonómicas</p><p className="mt-1 text-2xl font-extrabold">48.931 votos</p></div></div><p className="mt-3 text-sm text-stone-700"><strong>Conclusión:</strong> UPL obtuvo más votos en autonómicas que en generales, pero son elecciones distintas y ese resultado no se traslada automáticamente.</p><p className="mt-2 text-sm text-stone-600">El subgrupo de recuerdo general tiene 14 casos (muestra efectiva 12,06): insuficiente. El de autonómicas tiene 82 casos (muestra efectiva 39,21) y varias categorías con menos de cinco respuestas: no se publican porcentajes puntuales. Cifras, derivados y agregados permanecen fuera de HTML, JSON y paquetes JavaScript.</p></div>}
        <h3 className="mt-6 text-xl font-bold">Tendencias observadas y modelos publicados</h3>
        <p className="mt-3">La serie histórica describe resultados, no personas. Para noviembre, el trabajo de SyM para La Nueva Crónica publicó el 15 de noviembre un cruce por recuerdo de voto, pero no un cruce específico del electorado UPL: incluye a UPL dentro de «Otros». Las proyecciones de RTVE y El País usan medias de encuestas y modelos provinciales con etiquetas como «probable», «en juego» o «en el aire»; no publican transferencias individuales desde UPL y no sustituyen una estimación verificada.</p>
        <details id="encuestas" className="advanced-fold mt-6"><summary>Encuestas: cobertura investigada y restricción de difusión</summary><div className="leon-note" role="status"><strong>Datos de sondeos no disponibles.</strong> Durante la restricción del 24 al 28/11/2026 no se reproducen cifras ni derivados en HTML, JSON o calculadoras. No existe desbloqueo automático por fecha.</div><p className="text-sm">Se verificaron el postelectoral autonómico del CIS, su cuestionario y ficha técnica, la publicación provincial de SyM/La Nueva Crónica, el modelo provincial de DatosRTVE y el modelo electoral de El País. Un sondeo municipal no describe la provincia; una estimación nacional o autonómica no equivale a entrevistas en León.</p><p className="mt-3 text-sm">La investigación no constituye un inventario exhaustivo de todas las hemerotecas. Las fichas, documentos y búsquedas permanecen en el informe interno, fuera de los archivos públicos. No se ha validado una transferencia individual UPL ni una predicción electoral propia.</p><a className="mt-4 inline-block text-sm text-accent underline" href="https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672#a69">LOREG · artículo 69.7 ↗</a></details>
        <h3 className="mt-6 text-xl font-bold">Explora supuestos, no predicciones</h3>
        <UplScenarioExplorer province={province} candidates={data.candidates.rows} onScenario={setUplScenario} />
        <details className="advanced-fold mt-4"><summary>Las candidaturas reales de 2026: Frente Amplio y todas las listas</summary><p className="mt-4 text-sm"><strong>Frente Amplio (FA)</strong> es una coalición electoral proclamada al Congreso en León y la encabeza <strong>Rubén Estévez Miguel</strong>. No es la candidatura jurídica de Sumar en 2023 ni se le asignan automáticamente sus votos. Podemos, Proyecto Alantre y PREPAL son listas propias; UPL no concurre.</p><div className="overflow-auto"><table className="analysis-table"><caption>Congreso · León · BOE de 3 noviembre de 2026 · {data.candidate_details.length} listas proclamadas</caption><thead><tr><th>Candidatura</th><th>Cabeza de lista</th></tr></thead><tbody>{data.candidate_details.map(c => <tr key={c.label}><th>{c.label}</th><td>{c.leader}</td></tr>)}</tbody></table></div><p className="text-xs text-stone-500">La candidatura no proclamada se excluye. Las candidaturas al Senado no se usan para el simulador del Congreso.</p></details>
      </div>
    </section>

    <section id="capitulo-4" className="leon-chapter">
      <StoryHeading number="Capítulo 4" title="Cuatro diputados: así funciona el reparto" question="¿Quién obtuvo el último escaño y cómo se recalcula?">El resultado oficial de 2023 se explica con los cocientes adjudicados. Después puedes probar cambios hipotéticos sin convertirlos en previsiones.</StoryHeading>
      <div id="ultimo" className="leon-story leon-substory">
        <StoryHeading number="05" title="¿Cómo se decidió el cuarto diputado de 2023?" question="¿Qué cocientes entraron en el reparto?">PP y PSOE obtuvieron dos diputados cada uno. Los cuatro cocientes mayores entraron; el siguiente quedó fuera. No hay un número fijo de votos que garantice un escaño en todas las elecciones.</StoryHeading>
        <ol className="leon-quotients">{result.quotients.filter(q => q.awarded).map((q, i) => <li key={q.rank} style={{ borderTopColor: province.colors[q.label] }}><span>{i + 1}.º · {shortCandidacy(q.label)} ÷ {q.divisor}</span><strong>{fmtDec(q.value)}</strong></li>)}</ol>
        <p className="leon-note">Último elegido: PSOE ÷ 2 = <strong>46.289</strong>. Primero excluido: Vox ÷ 1 = <strong>35.451</strong>. La diferencia de cocientes es 10.838. Si solo se sumaran votos a Vox y el resto permaneciera constante, harían falta <strong>10.839 votos adicionales</strong> para superar el corte. Es una condición retrospectiva de 2023, no una previsión de 2026.</p>
        <DhondtLesson data={province} />
      </div>
      <div id="laboratorio" className="leon-story leon-substory">
        <StoryHeading number="06" title="Simula otros repartos" question="¿Qué cambia si modificas una cantidad de votos?">Empieza con 2023, cambia una cantidad y mira qué pasa con los cuatro diputados. O construye desde cero una hipótesis con las listas reales de 2026. No se rellena con encuestas ni con transferencias supuestas.</StoryHeading>
        <LeonSimulator key={uplScenario?.key ?? "base"} province={province} candidates={data.candidates.rows} scenario={uplScenario} />
      </div>
    </section>

    <section id="fuentes" className="leon-story">
      <StoryHeading number="Anexo" title="Fuentes y metodología" question="¿De dónde sale cada cifra y qué límites tiene?">Cada dato conserva fecha, tipo de elección y universo. Los detalles se concentran aquí para que el reportaje se pueda leer sin abrir una sucesión de notas técnicas.</StoryHeading>
      <details className="advanced-fold"><summary>Resultados electorales y correcciones verificadas</summary><ul className="mt-4 list-disc space-y-3 pl-5 text-sm"><li><a className="text-accent underline" href="https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/">Interior: generales desde 1977</a>. Excel oficial ya auditado, total de votos y desglose CERA cuando existe. <a className="text-accent underline" href={last.provenance.source_url}>BOE definitivo de 2023</a>.</li><li><a className="text-accent underline" href="https://www.jcyl.es/web/es/elecciones/resultados.html">Junta de Castilla y León: portal, actas y datos abiertos desde 1983</a>. Se usan campos definitivos del portal, contrastados con actas.</li><li>1995 y 1999: los totales del portal no cerraban con los votos por candidatura. Se transcribieron los cuadros oficiales del BOCYL. En 2019 se sustituyó el resultado del portal por el acta provincial: difieren votos, censo y distribución de escaños.</li><li>2026: {fmtInt(regional.turnout.electores)} electores, {fmtInt(regional.turnout.votantes)} votantes y 48.931 votos UPL en las autonómicas. No confundir su censo y CERA con los de generales de noviembre.</li></ul><div className="mt-4 max-h-80 overflow-auto"><table className="analysis-table"><caption>Documentos de cada autonómica</caption><thead><tr><th>Fecha</th><th>Fuente</th><th>Tipo</th></tr></thead><tbody>{data.regional.map(e => <tr key={e.date}><th>{e.date}</th><td><a href={e.provenance.source_url} className="text-accent underline">Abrir fuente ↗</a></td><td>{e.provenance.source_type}</td></tr>)}</tbody></table></div></details>
      <details className="advanced-fold mt-4"><summary>Censo, participación y comparaciones territoriales</summary><ul className="mt-4 list-disc space-y-2 pl-5 text-sm">{data.coverage_notes.map(n => <li key={n}>{n}</li>)}</ul><p className="mt-4 text-sm">Participación = votantes / electores × 100. Abstenciones = electores − votantes. Se suman personas antes de calcular porcentajes territoriales. Una media histórica simple resume convocatorias, no electores ni decisiones individuales. No se interpreta el cambio de universo como un cambio de movilización.</p><p className="mt-3 text-sm">El catálogo de mesas dice excluir residentes ausentes, pero la entrega de 2026 incluye un registro específico 990. Se separó y contrastó su cierre con el BOCYL. Los códigos municipales 901 y 902 son municipios reales, no CERA.</p></details>
      <details className="advanced-fold mt-4"><summary>Documentos de censo, población y candidaturas</summary><ul className="mt-4 list-disc space-y-3 pl-5 text-sm"><li><a className="text-accent underline" href={data.census.provenance.source_url}>INE · nota del censo electoral del 9/10/2026</a>. 425.983 = 370.903 + 55.080; publicación anterior a reclamaciones.</li><li><a className="text-accent underline" href={data.candidates.provenance.source_url}>BOE · candidaturas proclamadas 2026</a>, Congreso, provincia de León; cabeza de FA: Rubén Estévez Miguel.</li><li><a className="text-accent underline" href="https://ileon.eldiario.es/politica/tres-candidaturas-tres-formas-disputar-voto-progresista-leonesista-leon_1_13681630.html">iLeón · relación política de Frente Amplio con IU y Sumar</a>. Atribución política, sin equivalencia automática de votos.</li><li><a className="text-accent underline" href={data.upl_decision.provenance.source_url}>Europa Press · decisión de UPL, 13/10/2026</a>.</li><li><a className="text-accent underline" href={annual.provenance.source_url}>INE · censo anual y edades</a>; se filtran sexo y nacionalidad Total sin duplicar personas.</li></ul><p className="mt-4 text-sm">{data.identity_policy}</p></details>
      <Link href="/provincias?province=24" className="mt-7 inline-block font-semibold text-accent underline">Continuar explorando la provincia de León →</Link>
    </section>
  </article>;
}
