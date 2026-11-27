# PROMPT ÚNICO PARA OPENCODE — «ESPECIAL LEÓN» EN EL ÚLTIMO DIPUTADO

Lee íntegramente `INFORME_ESPECIAL_LEON_2026.md`, verifica sus fuentes y contrástalo con los datasets oficiales existentes del repositorio. Toma ese informe como base de investigación, no como sustituto de descargar/validar datos.

## Objetivo

Implementa en el proyecto existente de Next.js/React y Python **una sección pública propia de la provincia de León** (`/leon` o ruta especial equivalente), titulada **«León: cómo vota una provincia que cambia según las elecciones»**. Público: personas sin conocimientos técnicos. Debe ser más parecida a un reportaje de periodismo de datos con interacciones simples que a un dashboard sobrecargado. Conserva todas las funciones de la web principal, incluido el último diputado y la calculadora D'Hondt.

## 1. Recuperar y auditar

Inspecciona Git, rutas, tipos y datos ya exportados; haz un commit de recuperación si es necesario. Reutiliza el registro de partidos, la paleta corporativa, el motor D'Hondt validado y los pipelines de población. No borres datos. Todas las cifras del especial deben tener `source_url`, `source_type`, `data_as_of`, `published_at` cuando proceda y `geography_level`/`election_type`. Los cálculos de 2023 deben utilizar el **BOE definitivo**, NO el recuento provisional que algunos medios mantienen publicado.

## 2. Historia 1 — León y su población

Integra INE Censo anual, ECP y censo electoral. Mostrar la población (fecha de referencia y vintage), la evolución desde 2000, distribución por grandes edades y censo de generales de 2026 (**425.983** electores = **370.903** residentes en España + **55.080** CERA). No confundir residentes, electores, votantes ni personas con nacionalidad extranjera. No combinar cifras de distintas revisiones/series como si fueran idénticas. Una línea sencilla y una pirámide/stacked bar legibles. Textos breves y fuentes en desplegable.

## 3. Historia 2 — ¿Vota igual León en generales y autonómicas?

Crea dos series históricas **separadas** y claramente etiquetadas:
- Generales del Congreso, resultados definitivos 2019N y 2023 y anteriores si disponibles. Cuatro diputados en 2023; cotejar asignación exacta por año.
- Autonómicas Castilla y León 2019, 2022 y 2026 (13 procuradores en 2026).

Mostrar votos absolutos y porcentaje por partido, y escaños con unidades claras. Incluye todos los partidos en datos pero prioriza PP, PSOE, Vox y UPL en la primera lectura. Las coaliciones y renombrados se explican con trazabilidad; no fusionarlos automáticamente.

## 4. Historia 3 — Especial UPL

UPL: **26.705 votos autonómicos en 2019, 48.144 en 2022, 48.709 en marzo de 2026**; **9.588 votos generales en noviembre de 2019 y 22.675 en 2023**. El 13/10/2026 comunicó que no concurriría a las generales del 29N. El BOE incluye otras candidaturas leonesistas (Proyecto Alantre/PREPAL), que deben figurar por su nombre, no confundidas con UPL.

Crear visual «UPL según la elección», dos series diferenciadas. Explicar que **no sabemos dónde irán los votos de sus anteriores simpatizantes** y no se puede inferir una transferencia a partir de resultados agregados. Si incluyes una calculadora hipotética de redistribución, que permita TODOS los destinos (todas las candidaturas reales, abstención, blanco) sin priorizar ni recomendar ninguno; indicar claramente que son hipótesis, no estimaciones de comportamiento real.

Incorporar desglose municipal o por zonas (León capital, Bierzo, resto) únicamente si existen resultados oficiales homogéneos. No inventar mapas ni porcentajes comarcales. Si se dispone del dato municipal, etiquetar su nivel (municipio versus provincia).

## 5. Historia 4 — El cuarto escaño de 2023

Cargar de BOE: PP **101.605**, PSOE **92.578**, Vox **35.451**, UPL **22.675**, Sumar **18.577**. Reparto PP2 / PSOE2. Cocientes ganadores PP 101.605, PSOE 92.578, PP 50.802,5, PSOE 46.289. Primer cociente sin escaño Vox 35.451. Como cálculo retrospectivo y condicionado, añadir **10.839** votos a Vox con los demás constantes cambiaría su adjudicación. Distinguir diferencia de cocientes y votos enteros necesarios; este ejemplo NO es el resultado esperado del 29N. Integra la calculadora principal sin salir de la página.

## 6. Historia 5 — Encuestas con atribución y seguridad electoral

He verificado una encuesta directa específicamente provincial de generales: **SyM Consulting para La Nueva Crónica, publicada 15/11/2026, campo 6–16/10, n=1.020, error declarado ±3,06 puntos**. Sus porcentajes se guardan en capa interna auditada. Advierte que el campo atraviesa el 13/10, anuncio de UPL de que no concurre; el grupo «Otros» incluye respuestas sobre UPL y NO representa automáticamente votos a una candidatura ausente en la papeleta.

Diferencia este sondeo del estudio municipal de la ciudad de León (mismo medio, n=707), de los sondeos autonómicos y de modelos de terceros basados en muestras nacionales. Busca en hemerotecas otras encuestas específicamente provinciales reales, con licencia y ficha; si no verificas otras, informa de la cobertura sin inventarlas. No mezclar tipos de medición.

**Bloqueo obligatorio:** hoy es 27/11/2026; del **24 al 28/11** rige el art. 69.7 LOREG sobre publicación, reproducción y difusión de sondeos. Ningún número de la encuesta ni derivados debe quedar accesible en la web pública durante la restricción, tampoco en JSON, HTML prerenderizado, CSV, imágenes, URLs legadas o cachés. No basta con esconder tarjetas. Si no puedes asegurar la retirada/privacidad de artefactos en Vercel, bloquear la publicación del especial o proteger el despliegue. Mantén en público, si es legalmente procedente, solo historia oficial y explicaciones del sistema, sin reconstrucción de encuestas restringidas. Documenta el procedimiento de recuperación posterior con revisión legal.

## 7. Historia 6 — ¿Qué sabemos y qué no?

Ofrece un laboratorio de **sensibilidad matemática** (votos de 2023, hipotéticos cambios de participación, repartos libres) que traduzca supuestos definidos explícitamente a resultados D'Hondt. NO construyas una predicción electoral propia ni afirmes probabilidades de victoria sin validación retrospectiva independiente suficiente. Si incorporas un cálculo de votos derivados de porcentajes publicados de terceros, expón el denominador, la encuesta, la fecha y el carácter condicionado, y respeta la restricción temporal. Evita intervalos falsamente precisos.

## 8. Diseño y UX

Mantén el nombre general «El Último Diputado». Haz una **narrativa editorial de 5–6 bloques**: hero León con 4 diputados, pregunta «¿Por qué UPL vota distinto en autonómicas?», comparación de dos elecciones, demografía, último diputado 2023, metodología. Pocas visualizaciones grandes y comprensibles, texto corto, jerarquía clara, sin jerga («CERA» se explica como «residentes fuera de España»), datos técnicos en «Ver metodología» y fuentes por bloque. Colores PP azul / PSOE rojo / Vox verde / UPL tono documentado; accesibilidad, contrastes, responsive y estados vacíos. Incluir un acceso visible pero no invasivo desde Inicio («Especial León»). No añadir diez pestañas nuevas.

## 9. Calidad y entrega

- Verifica tablas oficiales y variantes de resultados provisionales vs definitivos (prueba de no-regresión de PP 101.605 y UPL 22.675 en 2023).
- Comprueba que las elecciones autonómicas y generales nunca se unen en una sola serie sin etiqueta.
- Valida población/censo por fecha de referencia, evitando doble conteo de CERA.
- Prueba la ausencia pública de datos de encuestas durante la veda y que las rutas heredadas tampoco los sirven.
- Tests Python, TS, Vitest, lint, build; navegador si está disponible, sin bucles interminables. Guarda capturas si puedes.
- Trabaja autónomamente, un solo prompt, haz commits recuperables, no despliegues ni hagas público sin autorización.
- Entrega `docs/ESPECIAL_LEON_REPORT.md`: enlaces y fichas de fuentes, líneas de investigación realmente terminadas, cobertura de sondeos provinciales, capturas, controles de publicación, tests, límites y URL local exacta para revisar. Si no pudiste probar algo, indícalo expresamente.

**Éxito:** cualquier visitante comprende en menos de dos minutos por qué los resultados de UPL son distintos en autonómicas y generales, cuántos diputados reparte León y cómo se decidió el último en 2023, sin presentar encuestas antiguas ni simulaciones como hechos futuros.
