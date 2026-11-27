# Especial León — informe técnico y de investigación

**Corte:** 27/11/2026. **Ruta:** `/leon`. **Estado:** revisión local; publicación no autorizada.

## 1. Resultado implementado

Reportaje responsive con seis bloques y acceso discreto desde Inicio:

1. Generales y autonómicas en paneles separados, con selector de convocatoria, votos, escaños y tabla completa de candidaturas y porcentajes.
2. Evolución de UPL en dos series independientes, decisión de no concurrir y otras candidaturas leonesistas proclamadas.
3. Población y censo electoral con definiciones distintas, dos líneas demográficas separadas por operación estadística y barra de grandes edades.
4. Reconstrucción del cuarto diputado de 2023 con los cuatro cocientes ganadores y el primero excluido.
5. Metodología de encuestas, diferencias de ámbito y aviso de indisponibilidad de cifras durante la restricción.
6. Laboratorio histórico de sensibilidad con la calculadora avanzada existente integrada en la página, y explicación de hechos, medidas, hipótesis y resultados matemáticos.

Se mantienen las rutas principales, las 52 provincias, datos anteriores, motor D’Hondt, calculadoras, histórico y archivo científico. No se reasigna voto de UPL ni se crea una predicción de 2026. Se conservan las etiquetas de coaliciones. La marca visual heredada del repositorio sigue siendo «El Último Escaño»; el especial y sus metadatos identifican «El Último Diputado» como en el encargo, sin un rediseño global de la marca.

## 2. Correcciones y verificaciones sustantivas

### Autonómicas de 2026: el informe inicial utilizaba cifras provisionales

La página de RTVE está detenida en **99,8 % escrutado**. Sus 48.709 votos de UPL no son el resultado definitivo. Se descargó y extrajo el acta de la Junta Electoral publicada en BOCYL, además de **las dos correcciones** enlazadas por la Junta.

| Formación | Provisional RTVE / informe inicial | Definitivo BOCYL utilizado |
|---|---:|---:|
| PP | 65.180 | **65.991** |
| PSOE | 65.703 | **66.742** |
| Vox | 38.321 | **38.785** |
| UPL | 48.709 | **48.931** |

El reparto sigue siendo PP 4 / PSOE 4 / Vox 2 / UPL 3 procuradores. El anexo I registra **232.830 votos a candidaturas + 2.432 blancos = 235.262 válidos**. La tabla completa de 16 listas del especial cierra exactamente con 232.830. La corrección de 11/06 aclara las cabeceras del anexo III: **Proyecto Alantre 391 y PREPAL 254**.

El reportaje explica la discrepancia en pantalla; no sustituye silenciosamente una cifra por otra. Los históricos autonómicos 2019/2022 se conservan con atribución a RTVE/Junta y sin certificarlos como actas definitivas verificadas en esta ejecución.

### Generales de 2023

Contraste directo del BOE definitivo con la ficha provincial existente: PP **101.605**, PSOE **92.578**, Vox **35.451**, UPL **22.675** y Sumar **18.577**. No se alteró esa ficha ni se sustituyó por el recuento provisional de prensa.

Cocientes elegidos: 101.605; 92.578; 50.802,5; 46.289. Primero excluido: 35.451. Diferencia de cocientes: **10.838**. Adición mínima garantizada solo a Vox, manteniendo el resto constante: **10.839**, para alcanzar 46.290 votos. Con 10.838 adicionales hay igualdad de cociente y el mayor total de votos favorece al PSOE. Los tests comprueban ambos lados del umbral.

### Demografía: series y denominadores

- Padrón INE 2852, existente en el pipeline: **502.155 en 2000**; línea completa 2000–2021.
- Censo anual INE 67217, bruto ya disponible: línea 2021–2025; **448.030 residentes a 01/01/2025**. No se presenta como población de 2026.
- Edades a 01/01/2025, de esa misma operación: 54.965 / 45.872 / 72.609 / 142.828 / 131.756 en las bandas 0–17 / 18–29 / 30–44 / 45–64 / 65+. Cierran con 448.030; 65+ representa aproximadamente **29,41 %**.
- El bruto de censo anual contiene nacionalidad. Se filtra **sexo Total y nacionalidad Total antes de agregar edades**. La tabla derivada existente descarta nacionalidad: sumarla sin ese filtro duplicaría personas. Se ha evitado en el nuevo exportador, sin modificar el pipeline anterior.
- ECP reciente: **451.799 a 01/10/2026**, atribuida explícitamente a **iLeón/EFE citando INE**, revisión publicada el 13/11. No se presenta como extracción primaria ni se une a las líneas anteriores.
- No se publica el 29,85 % de 2026 ni el valor 449.770 del informe inicial: no se validaron en una extracción primaria homogénea. La propia noticia usa otra revisión de enero y otra cifra histórica de 2000. El padrón histórico del repositorio y la noticia reciente se mantienen separados.
- Censo electoral INE para generales 2026: **425.983 = 370.903 en España + 55.080 fuera de España**. Inscritos no equivale a votantes; CERA no se suma a población residente ni se contabiliza dos veces.

## 3. Fuentes y evidencia

Se leyeron íntegramente `INFORME_ESPECIAL_LEON_2026.md` y `OPENCODE_ESPECIAL_LEON_INVESTIGACION_UX.md`.

| Fuente | Enlace / referencia | Uso y estado |
|---|---|---|
| JEC / BOE generales 2023 | https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907 | Descargado; publicación 01/09/2023; contraste con tabla provincial definitiva existente. |
| BOE corrección generales 2019N | https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18147 | Descargado; publicación 18/12/2019; reutilización del snapshot histórico provincial validado del repositorio. |
| Junta Electoral CyL | https://juntaelectoral.ccyl.es/resultadoselectorales.html | Consultada; localiza acta y correcciones oficiales. |
| Acta autonómicas 2026 | https://bocyl.jcyl.es/boletines/2026/04/29/pdf/BOCYL-D-29042026-80-13.pdf | PDF descargado y extraído con pypdf; anexos I–III, provincia León. |
| Corrección 08/06 | https://bocyl.jcyl.es/boletines/2026/06/08/pdf/BOCYL-D-08062026-108-27.pdf | Descargada y contrastada con la corrección posterior. |
| Corrección 11/06 | https://bocyl.jcyl.es/boletines/2026/06/11/pdf/BOCYL-D-11062026-111-18.pdf | Descargada; cabeceras correctas del anexo III (3/3). |
| RTVE / Junta | https://resultados-elecciones.rtve.es/autonomicas/2026/castilla-y-leon/leon/ | Descargado; tablas completas 2019/2022, porcentajes redondeados. Recuento 2026 identificado como provisional. |
| Censo electoral INE | https://www.ine.es/dyngs/Prensa/es/EG2026.htm | Descargado; nota 09/10/2026 y fila provincial León contrastada. |
| Padrón INE 2852 | https://www.ine.es/jaxiT3/Tabla.htm?t=2852 | Reutilización del bruto y parquet del pipeline de población existente. |
| Censo anual INE 67217 | https://www.ine.es/jaxiT3/Tabla.htm?t=67217 | Reutilización del bruto existente; se conserva operación y referencia anual, sin inventar publicación del snapshot. |
| iLeón/EFE | https://ileon.eldiario.es/actualidad/poblacion-provincia-leon-vuelve-superar-450-000-habitantes-gracias-aumento-extranjeros_1_13659327.html | Descargado; referencia ECP secundaria, 13/11/2026. |
| Europa Press / decisión UPL | https://www.europapress.es/castilla-y-leon/noticia-upl-descarta-concurrir-elecciones-generales-centrar-esfuerzos-municipales-20261013214723.html | Descargado; decisión 13/10/2026. |
| Candidaturas BOE | https://boe.es/diario_boe/txt.php?id=BOE-A-2026-23103 | Descargado; publicación 03/11/2026. Se extrae Congreso/León, no Senado. 12 listas proclamadas; se excluye MUNDO+JUSTO, «No proclamada». |
| LOREG | https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672 | Descargado; arts. 69.7 y 163. |

**Trazabilidad:** `data/research/leon_source_manifest.json` contiene URLs, estados, SHA-256 y rutas locales de los documentos descargados. Los originales y su texto extraído quedan en `data/raw/leon_special/`, fuera de `web/public` e ignorados por Git según la política existente de brutos. Se pueden regenerar con `python src/electoral/leon_research.py`.

El nuevo JSON público incorpora `source_url`, `source_type`, `data_as_of`, `published_at` (o `null` cuando no se conoce), `geography_level`, `election_type` y fecha de verificación. En tablas, la procedencia común se hereda del objeto que contiene las filas. Las observaciones demográficas anuales llevan procedencia individual. Los cocientes y porcentajes calculados heredan su base histórica, sin fingir una fuente de encuesta.

## 4. Cobertura de encuestas y límites reales

Se verificaron mediante lectura directa con `webfetch`:

- **Provincial de generales:** SyM Consulting / La Nueva Crónica, 15/11/2026; campo 06–16/10; 1.020 entrevistas telefónicas; error declarado ±3,06 puntos; confianza declarada 95,45 %. Fuente: https://www.lanuevacronica.com/actualidad/pp-se-distancia-psoe-cuarto-diputado-por-leon-quedaria-en-aire_206538_102.html
- **Municipal:** bloque de 707 entrevistas en la ciudad de León, intención directa para el Ayuntamiento; no es un segundo sondeo provincial de generales. Fuente: https://www.lanuevacronica.com/actualidad/solo-diez-contiene-en-municipales-debacle-psoe-en-generales_206541_102.html

La descarga reproducible con `requests` recibió **HTTP 403** en esos dos artículos, aunque la lectura con la herramienta web sí fue posible. Se registra esa diferencia y no se afirma disponer de snapshot HTML local completo.

Se consultaron además la página actual de hemeroteca `https://www.lanuevacronica.com/tag/elecciones-generales-2026` y `https://symconsulting.com/` (sin contenido útil recuperable). **No se recorrieron todas las páginas de hemeroteca ni se completó un censo de empresas y archivos.** Cobertura verificada: una publicación provincial directa; no se afirma que sea la única existente.

La ficha y porcentajes se conservan únicamente en `data/research/leon_poll_audit.json`. No se importan desde componentes, rutas o exportadores públicos. No consta permiso de republicación; no se reutilizan imágenes del medio.

Pendientes: cuestionario íntegro, microdatos, ponderaciones, tratamiento de indecisos y respuestas a UPL durante un campo que cruza el anuncio del 13/10. «Otros» no se interpreta como UPL ni se transforma en votos o escaños. No se generaliza el error del conjunto de muestra a subgrupos. No hay pronóstico propio, probabilidades ni inferencias de transferencias individuales.

## 5. Arquitectura y archivos

- `src/electoral/leon_research.py`: captura de evidencia HTML/PDF y hashes; guarda también los fallos de descarga.
- `src/electoral/export_leon.py`: exportación explícita de historia oficial, tablas secundarias identificadas y demografía. No consume el archivo de sondeos.
- `web/public/data/leon_special.json`: contrato público sin encuestas.
- `web/lib/leon.ts`: validación Zod, cierre de censo, edades y escaños; clasificación visual explícita de PP/PSOE/Vox/UPL.
- `web/app/leon/page.tsx`: ruta estática, metadatos y validación de entrada.
- `web/components/LeonSpecial.tsx`: narrativa, selectores, barras, gráficos SVG, tablas accesibles, fuentes y laboratorio.
- `web/app/page.tsx`: acceso desde Inicio, sin añadir pestañas principales.
- `web/app/globals.css`: estilos editoriales acotados con prefijo `leon-`.
- `web/scripts/audit-leon.cjs`: auditoría de datos públicos y, opcionalmente, HTML/Flight/JS exportados. Incorporada a `check:data`.
- `web/scripts/build-review.cjs`: permite el artefacto histórico de León en la compilación de revisión existente.
- `web/next.config.ts` y `web/scripts/preview.py`: directorio opcional de exportación/previsualización local, para no confundirlo con un `out/` de revisión previo.

Se reutilizan `officialSnapshot`, `analyzeLastSeat` y `ContextualCalculator`. PP azul, PSOE rojo y Vox verde proceden de la paleta provincial existente. **UPL conserva el gris neutro del registro**: no se inventa un color corporativo verificado.

No se reconstruye la papeleta de 2026 en una calculadora con votos históricos. La lista oficial de candidaturas de 2026 es informativa; el laboratorio muestra inequívocamente su base de 2023 e incluye todas sus listas. La distribución hipotética automática de los 22.675 votos UPL era opcional y no se incorpora. El laboratorio permite edición libre, adición, transferencia, redistribución proporcional y blanco, siempre como supuestos explícitos.

## 6. Controles de publicación

- `config/publication_policy.json` conserva los tres permisos en `false`.
- Se actualizó `publication_status.json`: el snapshot anterior estaba fechado el 16/11 y mostraba fase de campaña. El nuevo estado refleja **27/11, moratoria, visibilidad de sondeos y derivados desactivada**.
- El especial no tiene desbloqueo por fecha: el aviso permanece hasta una revisión editorial explícita.
- Los datos restringidos no están en `public/`, HTML, Flight, JS ni CSV del especial. `audit-leon.cjs` revisa los marcadores de evidencia privada y URLs de las publicaciones, además de rechazar rutas/archivos internos o retirados.
- Playwright comprueba respuestas **404** en JSON de sondeos y rutas de archivo; comprueba también que `/encuestas`, `/prediccion`, `/campana` y `/simulador` no sirvan las cifras de León.
- `npm run check:release` termina con **PUBLICACIÓN BLOQUEADA**, como se esperaba.
- No se ha hecho push, PR, despliegue ni publicación. Los cambios quedan locales. No se ha creado un commit de implementación.

**Alcance operativo:** no se inspeccionó ni purgó Vercel/CDN, URLs de despliegues antiguos, cachés de terceros o artefactos remotos. No se puede asegurar su retirada desde esta revisión local. Los directorios históricos locales `out-before-redesign/` y otros builds antiguos no forman parte del servidor de revisión; no deben empaquetarse como raíz pública. La publicación sigue bloqueada precisamente por esas verificaciones pendientes y por falta de autorización.

### Recuperación posterior de sondeos

1. Revisión jurídica/editorial de la fecha y de las condiciones de difusión; no basta con superar el 28/11.
2. Confirmar permiso/licencia y completar ficha/cuestionario/indecisos. Mantener ámbitos municipal, autonómico, provincial y modelos separados.
3. Diseñar y revisar un exportador público específico: el actual no publica sondeos ni los desbloquea.
4. Auditar HTML/Flight/JS/JSON/CSV/imágenes y rutas legadas del nuevo artefacto.
5. Comprobar retirada/protección de despliegues y cachés remotos, registrar evidencias y obtener autorización del usuario antes de cambiar los permisos de publicación.

## 7. Pruebas y comprobación web

| Comprobación | Resultado |
|---|---|
| `python -m pytest tests/ -q` | **88 tests correctos**. |
| `npm test` | **68 tests correctos**, 7 archivos; incluye 4 pruebas nuevas del contrato y del umbral histórico y una de coherencia del reloj versionado. |
| `npm run lint` | Correcto. |
| `npm run typecheck` | Correcto. |
| Build estático con `NEXT_EXPORT_DIR=.next-leon` | Correcto; 26 páginas estáticas, `/leon` incluido. |
| `node scripts/audit-leon.cjs .next-leon` | **360 archivos públicos/exportados auditados**, sin evidencia restringida del especial. |
| Playwright/Chromium (Microsoft Edge), escritorio y móvil | **10 tests correctos**, incluyendo los 8 anteriores y 2 nuevos. Sin errores de página. |
| `npm run check:release` | Fallo esperado: publicación bloqueada por falta de autorizaciones/evidencias. |

La primera compilación sobre el `.next` ya existente falló con `no direct app page entry found for /_not-found`; había un servidor de desarrollo activo y restos de builds previos. La compilación posterior terminó correctamente. La primera ejecución de navegador apuntó por defecto a un `out/` antiguo y detectó que servía la revisión anterior, sin `/leon`. Se corrigió usando explícitamente `PREVIEW_DIRECTORY=.next-leon`; no se relajaron las aserciones para ocultar el problema.

Al actualizar el reloj a la moratoria, un test de despliegue que usaba el JSON vivo como fixture de campaña dejó de ser válido. Se separó el fixture fijo del 16/11 del snapshot público y se añadió una comprobación de coherencia de este último para su propia fecha. Se mantienen los casos de bloqueo de publicación y de cambio de periodo.

Capturas nuevas, revisadas visualmente:

- [Escritorio](screenshots/leon-desktop.png)
- [Móvil](screenshots/leon-mobile.png)

Los tests verifican acceso desde Inicio, selectores de ambas elecciones, cifras definitivas, ausencia de desbordamiento móvil, calculadora integrada con el umbral 10.839 y rutas retiradas. Se vuelven a comprobar las funcionalidades anteriores: 52 provincias, mínimos, transferencia, edición, escenarios y recuperación ante errores. La captura de escritorio muestra selecciones históricas y una hipótesis modificada; no es la pantalla inicial por defecto.

No se ejecutó un auditor automático integral WCAG, ni se probaron Safari/Firefox, ni se realizó una prueba de comprensión con usuarios. La revisión de accesibilidad incluye encabezados jerárquicos, etiquetas de controles, tablas con caption, texto alternativo de SVG, navegación por anclas y cifras legibles sin depender del color.

## 8. Revisión local exacta

Desde la raíz del repositorio, en PowerShell:

```powershell
Set-Location web
$env:PREVIEW_DIRECTORY = '.next-leon'
npm run preview
```

Abrir **http://127.0.0.1:4173/leon**. La exportación ya generada está en `web/.next-leon/`. Inicio: **http://127.0.0.1:4173/**. El servidor escucha únicamente en loopback y responde con `Cache-Control: no-store`. Detener con `Ctrl+C`.

Para reconstruir antes de revisar, desde `web/`:

```powershell
$env:NEXT_EXPORT_DIR = '.next-leon'
npm run build
node scripts/audit-leon.cjs .next-leon
$env:PREVIEW_DIRECTORY = '.next-leon'
npm run preview
```

Para desarrollo interactivo, desde `web/`:

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3002
```

Ruta: **http://127.0.0.1:3002/leon**. Conviene detener otros procesos Next que utilicen el mismo `.next` antes de compilar o desarrollar. El puerto 3001 tenía un servidor ya activo durante esta ejecución; no se detuvo.

Repetir las pruebas de navegador contra la exportación correcta, desde `web/`:

```powershell
$env:PREVIEW_DIRECTORY = '.next-leon'
npm run test:e2e
```

No usar `python -m http.server` desde la raíz del repositorio: la revisión prevista solo sirve la carpeta exportada, no los documentos de investigación internos.

### Regeneración de investigación y datos, desde la raíz

```powershell
python src/electoral/leon_research.py
python src/electoral/export_leon.py
```

La primera orden requiere red y puede registrar fallos 403; la segunda requiere los brutos y snapshots existentes. En instalaciones nuevas faltarán los brutos ignorados por Git hasta recuperarlos con el pipeline de población y la captura de fuentes. No es necesario regenerarlos para navegar la sección: el JSON histórico validado queda en el árbol de trabajo.

## 9. Límites y siguientes verificaciones editoriales

- Extender la hemeroteca de encuestas y verificar cuestionario/ponderaciones/licencia si se reabre ese bloque.
- Extraer ECP primaria y fijar su vintage antes de sustituir la referencia secundaria reciente.
- Recuperar las actas definitivas autonómicas de 2019/2022 para elevar la condición de su histórico de RTVE; hoy están etiquetadas como fuente secundaria.
- No hay desglose municipal/comarcal oficial homogéneo auditado en esta ejecución, ni desagregación CERA emitida para el especial. No se inventan mapas ni flujos.
- Sin evaluación predictiva independiente suficiente, el producto sigue siendo historia y sensibilidad matemática, no pronóstico.
