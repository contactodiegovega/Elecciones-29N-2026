# Investigación interna UPL, encuestas y escenarios — 27/11/2026

Este archivo no se importa desde la web ni se exporta a `public/`.

## Evidencia primaria nueva: CIS 3550

- Estudio: Postelectoral elecciones autonómicas 2026, Castilla y León.
- Autor y encargo: CIS.
- Publicación: 29/04/2026; avance 13/04; fecha de estudio 30/03.
- Campo: **30/03–01/04/2026**.
- Universo: población española residente en Castilla y León de 18 años o más con derecho a voto.
- Entrevistas: **2.023** en la comunidad; **387** en León. No confundir ambas muestras.
- CATI, selección aleatoria de fijos/móviles y cuotas de sexo/edad; estratos provincia/hábitat.
- Ponderación general `PESO`; provincial `PESOPROV`. El margen declarado del total no se aplica al subgrupo UPL.
- Cuestionario verificado: `P12A / RECUVOTOCYL` (voto autonómicas 2026), `C4A / RECUVOTOCYL22` (autonómicas 2022), `C5 / INTENCIONG` (generales hipotéticas mañana), `C6A / RECUVOTOG` (generales 2023). UPL se codifica 801.
- Estos campos permiten diseñar un cruce de respuestas individuales. No se han descargado ni validado microdatos, casos efectivos UPL o ponderaciones del cruce. **No se publican transferencias**.
- La intención hipotética de primavera precede tanto a las candidaturas del 29N como al anuncio de ausencia de UPL: no responde a esa decisión ni representa una previsión validada de noviembre.

Fuente de estudio: https://www.cis.es/es/estudios/postelectoral-elecciones-autonomicas-2026-comunidad-autonoma-de-castilla-y-leon

Cuestionario descargado: https://www.cis.es/documents/20117/13893795/cues3550.pdf/e0be2d66-b5f3-49fd-baf8-6106886b5c0b?version=1.0

Ficha descargada: https://www.cis.es/documents/20117/13893795/FT3550.pdf/5507d5a1-8b75-ffd4-5a53-95f0729c686f?version=1.0

Los PDF y texto extraído están en `data/raw/leon_history/`, ignorados por Git; sus hashes constan en los sidecars del capturador y el manifiesto interno.

## SyM / La Nueva Crónica y hemeroteca

La ficha provincial y municipal verificadas anteriormente se conservan sin alteración en `leon_poll_audit.json`: provincia generales n=1.020 y bloque municipal n=707 son medidas distintas. Campo 6–16 octubre, publicación 15 noviembre. «Otros» no equivale a UPL. No hay una pregunta validada sobre la elección de cada antiguo votante de UPL tras la retirada.

Se intentó recorrer de forma acotada las diez páginas de hemeroteca del 29N: primera página recuperada, nueve páginas rechazadas por HTTP 403. Registro en `leon_archive_search.json`. La ruta genérica de etiquetas de encuestas devolvió 404. No se declaran esos archivos inaccesibles como revisados y no se afirma que la cobertura sea exhaustiva.

Las estimaciones de agregadores o de territorialización nacional no se incorporan como encuestas provinciales. No se ha verificado en esta ampliación otra encuesta privada directa de generales para León con ficha primaria completa.

## Histórico y escenarios explícitos

`leon_historical_rounded.csv` contiene resultados históricos oficiales y redondeo al centenar más próximo, separado del valor exacto. No contiene estimaciones de 2026. Los datos exactos siguen siendo la única base de la reconstrucción D’Hondt.

El simulador público permite cantidades enteras libres y pasos táctiles de 100/500/1.000/5.000, que son controles de interfaz. Para 2026 arranca a cero en todas las listas proclamadas; no traslada Sumar a FA ni reparte automáticamente el voto UPL. Los escenarios no tienen probabilidades asignadas.

La moratoria permanece aplicada a HTML/Flight/JS/JSON/CSV de la web. No se activa ninguna exportación de sondeos al cambiar el calendario. Los experimentos retrospectivos y fuentes originales anteriores se conservan.
