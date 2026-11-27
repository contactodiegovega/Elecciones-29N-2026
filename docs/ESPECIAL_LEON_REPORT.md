# Especial León — informe técnico y de investigación

**Corte:** 27/11/2026. **Ruta:** `/leon`. **Estado:** revisión local; publicación no autorizada.

## 1. Resultado implementado

Reportaje responsive con ocho bloques y acceso discreto desde Inicio:

1. **León en cuatro cifras:** censo del 29N, escaños asignados, participación de 2023 y censo de 1977.
2. **Historia electoral:** 16 generales (1977–2023) y 12 autonómicas (1983–2026), con selector independiente, votos, escaños, porcentajes y tabla completa de candidaturas.
3. **Participación:** tasas y personas, electores/votantes/abstención y separación explícita entre censo total, CER y CERA.
4. **Caso UPL:** evolución en las dos series, 48.931 votos definitivos de 2026, decisión de no concurrir al 29N, candidaturas leonesistas y explorador municipal.
5. **Quién puede votar:** censo electoral del INE, población residente, series históricas y comparaciones territoriales con denominadores distintos.
6. **El cuarto diputado de 2023:** cuatro cocientes ganadores, primero excluido y umbral entero verificado.
7. **Simulador:** base 2023 editable y escenario 2026 vacío con las 12 listas proclamadas; sin encuestas ni transferencias automáticas.
8. **Fuentes y metodología:** procedencia por convocatoria, discrepancias, cartografía, límites de comparabilidad y documentos internos de encuestas.

Se mantienen las rutas principales, las 52 provincias, los datos anteriores, el motor D’Hondt, las calculadoras, el histórico y el archivo científico. No se reasigna el voto de UPL ni se crea una predicción de 2026. Se conservan las etiquetas originales de coaliciones. La marca visual heredada del repositorio sigue siendo «El Último Escaño»; el especial y sus metadatos identifican «El Último Diputado» como en el encargo.

## 2. Correcciones y verificaciones sustantivas

### Autonómicas de 2026: el informe inicial utilizaba cifras provisionales

La página de RTVE estaba detenida en **99,8 % escrutado**. Sus 48.709 votos de UPL no son el resultado definitivo. Se descargó y extrajo el acta de la Junta Electoral publicada en BOCYL, además de las dos correcciones enlazadas por la Junta.

| Formación | Provisional RTVE / informe inicial | Definitivo BOCYL utilizado |
|---|---:|---:|
| PP | 65.180 | **65.991** |
| PSOE | 65.703 | **66.742** |
| Vox | 38.321 | **38.785** |
| UPL | 48.709 | **48.931** |

El reparto sigue siendo PP 4 / PSOE 4 / Vox 2 / UPL 3 procuradores. El anexo I registra **232.830 votos a candidaturas + 2.432 blancos = 235.262 válidos**. La tabla completa del especial cierra con 232.830. La corrección de 11/06 aclara las cabeceras del anexo III: **Proyecto Alantre 391 y PREPAL 254**. El censo autonómico es **424.291**, distinto del censo electoral de las generales del 29N.

### Generales de 2023

Contraste directo del BOE definitivo con la ficha provincial existente: PP **101.605**, PSOE **92.578**, Vox **35.451**, UPL **22.675** y Sumar **18.577**. No se alteró esa ficha ni se sustituyó por el recuento provisional de prensa.

Cocientes elegidos: 101.605; 92.578; 50.802,5; 46.289. Primero excluido: 35.451. Diferencia de cocientes: **10.838**. Adición mínima garantizada solo a Vox, manteniendo el resto constante: **10.839**, para alcanzar 46.290 votos. Con 10.838 adicionales hay igualdad de cociente y el mayor total de votos favorece al PSOE. Los tests comprueban ambos lados del umbral.

### Serie histórica y cierre de cada convocatoria

- Generales: las 16 fechas de 1977-06-15 a 2023-07-23 se toman del pipeline auditado de Interior/JEC. León eligió **6 diputados en 1977** y 4 desde 1996.
- Autonómicas: las 12 fechas van de 1983-05-08 a 2026-03-15. El portal oficial aporta los campos definitivos; se conservan los 15 procuradores iniciales y los 13 de 2026.
- Cada elección cierra con `votos a candidaturas + blancos = válidos`, `válidos + nulos = votantes` y `votantes + abstenciones = electores`. La suma de escaños por filas reproduce la asignación de la convocatoria.
- Los porcentajes generales se calculan sobre votos a candidaturas; los autonómicos, sobre votos válidos incluido el blanco. El denominador se indica en cada gráfico y tabla.

### Discrepancias del portal autonómico

| Año | Problema detectado | Criterio aplicado |
|---|---|---|
| 1995 | Portal: 308.902 votantes; cuadro I BOCYL: 312.248 | Transcripción del acta oficial, sin corregir por inferencia. |
| 1999 | Portal: 292.306 votantes; cuadro I BOCYL: 295.912 | Transcripción del acta oficial, sin corregir por inferencia. |
| 2019 | Portal: 386.449 electores / 262.846 votantes / UPL 26.647; acta: 433.250 / 264.361 / UPL 26.705 | Se usa el acta BOCYL y se corrigen también los escaños de Cs y PODEMOS-EQUO; la discrepancia queda registrada. |

`data/research/leon_history_discrepancies.json` conserva estos casos. La web explica la sustitución en pantalla; no la aplica silenciosamente. Las series antiguas tienen cobertura exterior variable y no se presentan como un universo invariable.

### Censo, CERA y municipios

- Generales 2026: **425.983 electores = 370.903 en España + 55.080 en el extranjero**. Es la nota del INE de 09/10/2026, anterior al periodo de reclamaciones; no es participación observada.
- Generales 2023: **422.917 electores**, **277.726 votantes**, **374.272 CER**, **48.645 CERA** y **3.984 votantes CERA**. CERA es subconjunto del censo total y no se suma dos veces.
- Autonómicas 2026: **424.291 electores**, **237.625 votantes**, **370.927 CER**, **53.364 CERA** y **2.472 votantes CERA**. El censo autonómico no se mezcla con el de generales.
- Antes de 1986 no se interpreta un desglose CERA ausente como cero: el JSON conserva `null`.
- El explorador municipal usa mesas CER agregadas una vez por código. Hay **211 municipios con resultados de 2026**; los códigos `24901` y `24902` son municipios reales y `24990` es el registro separado de residentes ausentes, que no aparece como municipio.
- La geometría oficial contiene **215 polígonos**; seis recintos compartidos tienen forma pero no han generado una fila electoral inventada. El GeoJSON público solo redondea la precisión de coordenadas.

### Demografía: series y denominadores

- Padrón INE 2852, existente en el pipeline: **502.155 en 2000**; línea completa 2000–2021.
- Censo anual INE 67217, bruto ya disponible: línea 2021–2025; **448.030 residentes a 01/01/2025**. No se presenta como población de 2026.
- Edades a 01/01/2025: 54.965 / 45.872 / 72.609 / 142.828 / 131.756 en las bandas 0–17 / 18–29 / 30–44 / 45–64 / 65+. Cierran con 448.030; 65+ representa aproximadamente **29,41 %**.
- El bruto de censo anual contiene nacionalidad. Se filtra **sexo Total y nacionalidad Total antes de agregar edades**; sumar todas las nacionalidades duplicaría personas. No se modificó el pipeline anterior.
- ECP reciente: **451.799 a 01/10/2026**, atribuida explícitamente a **iLeón/EFE citando INE**, revisión publicada el 13/11. No se presenta como extracción primaria ni se une a las líneas anteriores.
- No se publica el 29,85 % de 2026 ni el valor 449.770 del informe inicial: no se validaron en una extracción primaria homogénea.
- La cifra de residentes no determina por sí sola el derecho al voto: influyen nacionalidad, inscripción, residencia exterior y fecha de referencia.

### UPL y Frente Amplio

- UPL obtuvo tres procuradores en 1999 y 2022/2026, uno en 2011, 2015 y 2019. La evolución agregada no representa una misma cohorte de personas.
- UPL comunicó el 13/10/2026 que no concurrirá a las generales del 29N. El simulador de 2026 arranca con todas las listas proclamadas y cero votos; no reparte automáticamente los 22.675 votos de 2023.
- **Frente Amplio (FA)** está proclamada al Congreso en León y la encabeza **Rubén Estévez Miguel**. Una fuente política local la relaciona con IU y Sumar; no es la misma candidatura jurídica de Sumar en 2023. No se trasladan sus votos ni se crea una equivalencia de etiquetas.
- El color de UPL (`#9A1961`) procede del portal oficial autonómico; no implica identidad con otras candidaturas leonesistas.

## 3. Fuentes y evidencia

Se leyeron íntegramente `INFORME_ESPECIAL_LEON_2026.md` y `OPENCODE_ESPECIAL_LEON_INVESTIGACION_UX.md`.

| Fuente | Enlace / referencia | Uso y estado |
|---|---|---|
| JEC / BOE generales 2023 | https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907 | Descargado; publicación 01/09/2023; contraste con la tabla definitiva. |
| BOE corrección generales 2019N | https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18147 | Descargado; reutilización del snapshot histórico validado. |
| Interior | https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/ | Series generales auditadas y `labels_by_election/`. |
| Portal JCyL | https://servicios.jcyl.es/elec/ | Configuración y campos definitivos de las 12 autonómicas. |
| Resultados JCyL | https://www.jcyl.es/web/es/elecciones/resultados.html | Localiza actas 1983–2026 y correcciones 2026. |
| Acta autonómica 2026 | https://bocyl.jcyl.es/boletines/2026/04/29/pdf/BOCYL-D-29042026-80-13.pdf | Descargada y extraída; anexos I–III, provincia León. |
| Corrección 08/06 | https://bocyl.jcyl.es/boletines/2026/06/08/pdf/BOCYL-D-08062026-108-27.pdf | Descargada y contrastada. |
| Corrección 11/06 | https://bocyl.jcyl.es/boletines/2026/06/11/pdf/BOCYL-D-11062026-111-18.pdf | Descargada; cabeceras correctas del anexo III. |
| Datos abiertos JCyL | https://analisis.datosabiertos.jcyl.es/api/explore/v2.1/catalog/datasets/resultados-electorales-1983-actualidad | Mesas, municipios y votos por candidatura; una consulta de censo por mesa, nunca una por partido/mesa. |
| Cartografía JCyL | https://analisis.datosabiertos.jcyl.es/api/explore/v2.1/catalog/datasets/limites-municipales-de-castilla-y-leon-recintos/exports/json | Recintos municipales de León. |
| RTVE / Junta | https://resultados-elecciones.rtve.es/autonomicas/2026/castilla-y-leon/leon/ | Tablas 2019/2022 y recuento 2026 identificado como provisional. |
| Censo electoral INE | https://www.ine.es/dyngs/Prensa/es/EG2026.htm | Nota 09/10/2026 y fila provincial León. |
| Padrón INE 2852 | https://www.ine.es/jaxiT3/Tabla.htm?t=2852 | Bruto y parquet del pipeline de población existente. |
| Censo anual INE 67217 | https://www.ine.es/jaxiT3/Tabla.htm?t=67217 | Bruto existente; operación y referencia anual conservadas. |
| iLeón/EFE | https://ileon.eldiario.es/actualidad/poblacion-provincia-leon-vuelve-superar-450-000-habitantes-gracias-aumento-extranjeros_1_13659327.html | Referencia ECP secundaria, 13/11/2026. |
| Europa Press / decisión UPL | https://www.europapress.es/castilla-y-leon/noticia-upl-descarta-concurrir-elecciones-generales-centrar-esfuerzos-municipales-20261013214723.html | Decisión 13/10/2026. |
| Candidaturas BOE | https://boe.es/diario_boe/txt.php?id=BOE-A-2026-23103 | Congreso/León; 12 listas proclamadas, sin MUNDO+JUSTO ni Senado. |
| iLeón / Frente Amplio | https://ileon.eldiario.es/politica/tres-candidaturas-tres-formas-disputar-voto-progresista-leonesista-leon_1_13681630.html | Atribución política de FA a IU/Sumar, sin equivalencia electoral automática. |
| CIS 3550 | https://www.cis.es/es/estudios/postelectoral-elecciones-autonomicas-2026-comunidad-autonoma-de-castilla-y-leon | Cuestionario y ficha técnica; uso interno, sin microdatos validados. |
| LOREG | https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672 | Arts. 69.7 y 163. |

**Trazabilidad:** `data/research/leon_source_manifest.json` documenta la primera fase de investigación; `data/research/leon_history_manifest.json` contiene 56 URLs, hashes SHA-256 y fechas de captura de la ampliación. Los originales y su texto extraído quedan en `data/raw/leon_special/` y `data/raw/leon_history/`, fuera de `web/public` e ignorados por Git según la política de brutos. La captura se regenera con los modos explícitos de `python src/electoral/leon_history_sources.py`: descarga de datos abiertos, portal, actas, geometría, documentos de encuestas y búsqueda en hemeroteca.

El JSON público incorpora `source_url`, `source_type`, `data_as_of`, `published_at` (o `null`), `geography_level`, `election_type`, `verified_at` y, cuando procede, `corrections`. En tablas, la procedencia común se hereda del objeto contenedor. Los cocientes y porcentajes calculados heredan su base histórica; no fingen una fuente de encuesta.

## 4. Cobertura de encuestas y límites reales

- **CIS 3550**, postelectoral autonómico de Castilla y León: campo 30/03–01/04/2026, 2.023 entrevistas en la comunidad y 387 en León, CATI, ponderaciones `PESO` y `PESOPROV`. Variables verificadas: `P12A / RECUVOTOCYL`, `C4A / RECUVOTOCYL22`, `C5 / INTENCIONG` y `C6A / RECUVOTOG`; UPL se codifica 801. Permite diseñar un cruce individual, pero no se han descargado ni validado microdatos, casos efectivos ni ponderaciones del cruce. **No se publican transferencias**. Además, el trabajo de campo es anterior al anuncio del 13/10 y a las candidaturas del 29N.
- **SyM Consulting / La Nueva Crónica**, 15/11/2026: ficha provincial de generales con campo 06–16/10, 1.020 entrevistas telefónicas y error declarado ±3,06 puntos. El bloque municipal de 707 entrevistas mide intención municipal en la ciudad de León; no es un segundo sondeo provincial. Fuente: https://www.lanuevacronica.com/actualidad/pp-se-distancia-psoe-cuarto-diputado-por-leon-quedaria-en-aire_206538_102.html
- La descarga reproducible con `requests` de esos dos artículos recibió **HTTP 403**, aunque la lectura con la herramienta web fue posible. No se afirma snapshot HTML local completo de esas páginas.
- Se recorrió de forma acotada la hemeroteca https://www.lanuevacronica.com/tag/elecciones-generales-2026: la página 1 se recuperó y las páginas 2–10 devolvieron **403 Client Error: Forbidden**. El registro está en `data/research/leon_archive_search.json`. No se declara cobertura exhaustiva.
- «Otros» no se interpreta como UPL; el error global de muestra no se aplica a subgrupos; no se generaliza una territorialización nacional a entrevistas realizadas en León. No hay pronóstico propio, probabilidades ni inferencias individuales.
- La ficha y porcentajes restrictivos se conservan únicamente en `data/research/leon_poll_audit.json` y `data/research/LEON_UPL_EVIDENCE.md`. No se importan desde componentes, rutas ni exportadores públicos.

## 5. Arquitectura y archivos

- `src/electoral/leon_research.py`: captura de evidencia HTML/PDF de la primera fase y hashes.
- `src/electoral/leon_history_sources.py`: captura de portal JCyL, actas, datos abiertos, geometría, CIS, iLeón y búsqueda en hemeroteca.
- `src/electoral/leon_history_export.py`: construye las series ampliadas, municipios, discrepancias, manifiesto, histórico redondeado interno y GeoJSON.
- `src/electoral/export_leon.py`: exportación explícita; tras validar el contrato base invoca la expansión histórica. No consume archivos de sondeos.
- `web/public/data/leon_special.json`: contrato público `version: 2`, con 16 generales, 12 autonómicas y 211 municipios de 2026.
- `web/public/maps/leon_municipalities.geojson`: 215 recintos municipales oficiales.
- `web/lib/leon.ts`: validación Zod, cierre censal, edades, escaños y completitud 16/12.
- `web/lib/leon-simulator.ts` y `web/components/LeonSimulator.tsx`: ajustes táctiles, transferencias, edición manual y resultados antes/después.
- `web/components/LeonHistoryCharts.tsx`: gráficos de historia electoral, participación y UPL.
- `web/components/LeonMunicipal.tsx`: buscador, tarjetas y mapa municipal.
- `web/components/LeonSpecial.tsx`: narrativa completa y fuentes.
- `web/app/leon/page.tsx`: ruta estática, metadatos y validación de entrada.
- `web/app/globals.css`: estilos editoriales acotados con prefijo `leon-`.
- `web/scripts/audit-leon.cjs`: auditoría de datos públicos y HTML/Flight/JS exportados.
- `web/scripts/build-review.cjs`: allowlist de revisión; incluye el GeoJSON municipal.
- `data/research/LEON_UPL_EVIDENCE.md`: investigación interna de CIS, UPL, FA y encuestas.
- `data/research/leon_historical_rounded.csv`: histórico oficial con redondeo al centenar, separado del valor exacto y sin estimaciones de 2026.

Se reutilizan `officialSnapshot`, `analyzeLastSeat` y `ContextualCalculator`. PP azul, PSOE rojo y Vox verde proceden de la paleta provincial existente. UPL mantiene el color documentado en el portal oficial autonómico. El laboratorio permite cantidades enteras libres y pasos de 100/500/1.000/5.000 como controles de interfaz, no como escenarios probabilísticos.

## 6. Controles de publicación

- `config/publication_policy.json` conserva los tres permisos en `false`.
- `publication_status.json` refleja **27/11, moratoria y visibilidad de sondeos y derivados desactivada**; el especial no tiene desbloqueo automático por fecha.
- Los datos restringidos no están en `public/`, HTML, Flight, JS, CSV ni GeoJSON del especial. La auditoría revisa marcadores de evidencia privada, URLs de publicaciones y rutas internas retiradas.
- Playwright comprueba respuestas **404** en JSON de sondeos y rutas de archivo, y que `/encuestas`, `/prediccion`, `/campana` y `/simulador` no sirvan las cifras de León.
- `npm run check:release` termina con **PUBLICACIÓN BLOQUEADA**, como se esperaba.
- No hay push, PR ni despliegue. Los cambios se entregan en commits locales recuperables; no se modifica la política de publicación.
- No se inspeccionaron ni purgaron Vercel/CDN, URLs de despliegues antiguos, cachés de terceros ni artefactos remotos. Esa verificación sigue pendiente antes de cualquier autorización.

### Recuperación posterior de sondeos

1. Revisión jurídica/editorial de la fecha y de las condiciones de difusión; no basta con superar el 28/11.
2. Confirmar permiso/licencia y completar ficha, cuestionario, indecisos y ponderaciones. Mantener ámbitos municipal, autonómico, provincial y modelos separados.
3. Validar microdatos del CIS y comprobar el tamaño real del subgrupo UPL antes de publicar cualquier cruce.
4. Diseñar y revisar un exportador público específico: el actual no publica sondeos ni los desbloquea.
5. Auditar HTML/Flight/JS/JSON/CSV/imágenes y rutas legadas del nuevo artefacto; comprobar la retirada remota y obtener autorización explícita.

## 7. Pruebas y comprobación web

| Comprobación | Resultado |
|---|---|
| `python -X utf8 src/electoral/export_leon.py` | **Correcto**; exportación validada sin encuestas. |
| `python -m pytest tests/ -q` | **92 tests correctos**. |
| `npm test` | **80 tests correctos**, 9 archivos. |
| `npm run lint` | Correcto. |
| `npm run typecheck` | Correcto. |
| Build con `NEXT_EXPORT_DIR=.next-leon-expanded` | Correcto; 26 páginas estáticas, `/leon` incluido. |
| `node scripts/audit-leon.cjs .next-leon-expanded` | **363 archivos públicos/exportados auditados**, sin evidencia restringida. |
| Playwright/Chromium (Microsoft Edge), escritorio y móvil | **17 tests correctos**, sin errores de página. |
| `npm run check:release` | Fallo esperado: publicación bloqueada por falta de autorizaciones y evidencias. |

La primera ejecución de Vitest falló porque un test esperaba 5 escaños en 1977; el dato oficial es **6** y la prueba se corrigió sin relajar las comprobaciones de cierre. Las comprobaciones de Python y navegador confirman fechas, escaños, denominadores, `null` exterior antiguo, códigos municipales 901/902, ausencia de 24990, geometría, FA y base vacía de 2026.

Capturas revisadas:

- [Escritorio](screenshots/leon-desktop.png)
- [Móvil](screenshots/leon-mobile.png)
- [Participación municipal](screenshots/leon-participacion-municipal.png)
- [Simulador en móvil](screenshots/leon-simulador-mobile.png)

Las capturas incluyen interacciones abiertas; no todas representan el estado inicial. No se ejecutó un auditor WCAG integral, ni se probaron Safari/Firefox, ni se realizó una prueba de comprensión con usuarios. La revisión de accesibilidad cubre encabezados, etiquetas de controles, tablas con caption, texto alternativo de SVG, navegación por anclas y cifras legibles sin depender del color.

## 8. Revisión local exacta

Desde la raíz del repositorio, en PowerShell:

```powershell
Set-Location web
$env:PREVIEW_DIRECTORY = '.next-leon-expanded'
npm run preview
```

Abrir **http://127.0.0.1:4173/leon**. La exportación generada está en `web/.next-leon-expanded/`. Inicio: **http://127.0.0.1:4173/**. El servidor escucha únicamente en loopback y responde con `Cache-Control: no-store`. Detener con `Ctrl+C`.

Para reconstruir antes de revisar, desde `web/`:

```powershell
$env:NEXT_EXPORT_DIR = '.next-leon-expanded'
npm run build
node scripts/audit-leon.cjs .next-leon-expanded
$env:PREVIEW_DIRECTORY = '.next-leon-expanded'
npm run preview
```

Repetir las pruebas de navegador contra la exportación correcta:

```powershell
$env:PREVIEW_DIRECTORY = '.next-leon-expanded'
npm run test:e2e
```

Para desarrollo interactivo: `npm run dev -- --hostname 127.0.0.1 --port 3002` y abrir **http://127.0.0.1:3002/leon**. Conviene detener otros procesos Next que utilicen el mismo `.next` antes de compilar o desarrollar.

### Regeneración de investigación y datos, desde la raíz

```powershell
python src/electoral/leon_research.py
python src/electoral/leon_history_sources.py
python src/electoral/export_leon.py
```

`leon_history_sources.py` admite modos explícitos (`--portal`, `--acts`, `--geometry`, `--surveys`, `--search`); sin argumentos descarga los datos abiertos. La captura requiere red y puede registrar fallos 403. `export_leon.py` requiere los brutos y snapshots existentes. No es necesario regenerarlos para navegar la sección: el JSON histórico validado y el GeoJSON están versionados.

## 9. Límites y siguientes verificaciones editoriales

- No se publican transferencias UPL: faltan microdatos validados, casos efectivos y ponderaciones del cruce del CIS.
- La hemeroteca consultada no es exhaustiva; nueve páginas estaban protegidas con HTTP 403.
- No hay flujos individuales ni desagregación CERA por municipio; el censo exterior se cuenta por mesa y se mantiene separado.
- El Censo anual y la ECP reciente son operaciones distintas; no se sustituye una por otra sin fijar un vintage homogéneo.
- No se extraen consecuencias causales de la participación, la geografía o la composición del censo.
- La simulación es aritmética D’Hondt bajo supuestos explícitos, no una previsión ni una recomendación de voto.
- Quedan pendientes la verificación editorial de artefactos remotos y la autorización antes de cualquier cambio de permisos o publicación.
