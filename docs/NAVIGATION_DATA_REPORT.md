# El Último Diputado — navegación y protagonismo de los datos

**Fecha:** 27/11/2026. **Estado:** implementación y revisión locales; sin publicación.

## Resumen

La web mantiene el reparto provincial como punto de entrada, con León 2023, último diputado, D’Hondt explicado y calculadora integrada. Participación, Historia electoral y Demografía pasan al menú principal. Los recursos técnicos quedan en un índice visible y secundario, «Más análisis».

El menú tiene seis destinos exactos: **Inicio · Provincias · Participación · Historia electoral · Demografía · Más análisis**. En móvil se abre con un botón accesible, informa de su estado, se cierra al navegar y permite cerrar con Escape devolviendo el foco al botón.

Se unifica la identidad visible en **El Último Diputado**, incluido título, cabecera, pie y metadatos. Se conserva el especial de León.

## Protección previa del trabajo pendiente

Antes de editar se inspeccionó `git status`. Había cambios sin commit de la implementación de León, documentación, capturas y documentos del usuario.

Se creó un respaldo Git **incluyendo los archivos no seguidos** y se reaplicó inmediatamente para continuar sobre el mismo trabajo:

```text
stash@{0}
bd3452996e844c5acadc69ff05766c4d383a7340
Recovery before historical-data navigation reorganization
```

El stash sigue conservado. No se hizo commit, push, PR ni despliegue. Para inspeccionar la copia sin alterar el estado actual:

```powershell
git stash show --stat 'stash@{0}'
```

No reaplicar ni hacer `pop` de ese respaldo sobre los cambios actuales sin revisar primero: contiene el estado anterior a esta reorganización.

## Rutas y comportamiento

| Ruta | Resultado |
|---|---|
| `/` | León inicial, selector, último diputado, calculadora y D’Hondt; debajo, introducción histórica y accesos a datos. El acceso provincial de participación sigue la provincia elegida. |
| `/provincias?province=24` | Experiencia provincial completa reutilizando el mismo explorador y calculadora que Inicio. Mapa opcional, asignación de diputados 2023/2026 y hemiciclo conservados. |
| `/participacion?province=24&election=2023-07-23&before=2019-11-10` | Participación nacional y provincial, comparación de elecciones, abstención, electores y votantes. |
| `/historico` | PP y PSOE como series iniciales; porcentaje, votos, escaños y participación. Otras formaciones, todas las candidaturas y CSV disponibles. |
| `/demografia?province=24` | Población, envejecimiento y variación territorial; análisis complementarios con participación, renta y empleo. |
| `/territorio?province=24&election=2023-07-23` | Atlas histórico con ficha, votos por lista, participación, abstención y último escaño de la elección elegida. Enlaces compartidos con calculadora y otras páginas. |
| `/analisis` | Índice «Más análisis»: laboratorio, experimentos, metodología, catálogo, especial León y guía. |
| `/aprende` | Se conserva como guía educativa, fuera del menú principal. |
| `/que-pasaria-si?province=28` | Compatibilidad: lleva a `/?province=28#calculadora`. No monta tarjetas automáticas. |
| `/simulador?province=28` | Mismo comportamiento de compatibilidad, sin pasar por una sección independiente de escenarios. |
| `/tu-provincia`, `/ultimo-escano` | Conservan la provincia al llevar al explorador de Inicio. |
| `/diputados` | Conserva el acceso a Provincias. |
| `/leon` | Reportaje ampliado con historia 1977–2023/1983–2026, censo, municipios, UPL y simulador. |

En una exportación estática, la compatibilidad con parámetros se realiza en el navegador mediante `router.replace`, con enlace de respaldo visible. No se presenta como una redirección HTTP de servidor. Las rutas retiradas de encuestas continúan sin servir esos contenidos.

## Qué cambia en cada página

### Inicio y Provincias

- El especial León sigue accesible; se mantienen los datos definitivos, calculadora, mínimos y explicación de D’Hondt.
- Se retiran la invitación destacada y las tarjetas automáticas de «¿Qué pasaría si…?».
- Una nueva zona histórica ofrece una miniatura de participación, totales oficiales y accesos a participación provincial, historia y demografía. No duplica los gráficos completos de las páginas especializadas.
- Provincias incorpora la calculadora directamente, en vez de obligar a volver a Inicio. El explorador se reutiliza para evitar dos motores o estados incompatibles.
- Se conservan mapa de asignación, lista de 52 asignaciones 2023/2026 y hemiciclo como detalles adicionales.

### Participación

Primero responde qué parte del censo votó y cuántas personas son. Los controles permiten consultar una elección y compararla con otra; abril y noviembre de 2019 tienen etiquetas distintas.

Una sola zona gráfica principal permite alternar:

1. Participación histórica de España y de la provincia elegida.
2. Abstención histórica de ambas.
3. Comparación de dos elecciones, nacional y provincial.
4. Evolución absoluta de electores y votantes en España.

El mapa provincial alterna participación/abstención, comparte una escala fija de 0–100 % y permite seleccionar provincia. Se identifican máximos y mínimos provinciales de la elección consultada. Las tablas completas y CSV están en desplegables; los valores del gráfico tienen alternativa tabular.

Se explican población, censo, votantes, votos blancos/nulos y cambios del voto exterior. No se atribuye automáticamente un cambio de participación a una causa social o política.

### Historia electoral

- PP y PSOE son las únicas series iniciales. Se conservan todas las formaciones del registro para añadirlas al gráfico.
- Métricas: porcentaje sobre votos a candidaturas, votos absolutos expresados en millones, escaños y participación sobre censo.
- PP empieza en 1989; AP no se fusiona. Ausencia de dato no se representa como cero.
- La comparación inicial muestra PP y PSOE; un control incorpora todas las listas y el CSV mantiene la comparación completa. El contenedor limita su altura para no convertir la página en una tabla interminable.
- Blancos, nulos y composición del Congreso pasan a información adicional; todas las candidaturas y el catálogo permanecen accesibles.
- Se evita mostrar una comparación antigua bajo nuevas fechas mientras se cargan otros ficheros.

### Demografía

Se añadió una exportación ligera de **datos ya existentes**, sin descargas nuevas ni reconstrucción de fases:

- **INE 2852, padrón provincial:** 1.144 observaciones, 52 provincias × 22 años, 2000–2021.
- **INE 36780, padrón por edad:** 1.040 observaciones provinciales agregadas, 52 provincias × 20 años, 2003–2022. Sexo Total y nacionalidad Total; no se suman Total + españoles + extranjeros.

Las series conservan sus propias definiciones, años y totales. No se prolongan con censo anual, ECP ni proyecciones. España se obtiene sumando las 52 provincias, también para calcular el peso de mayores de 65 años.

Verificaciones de cierre: **40.499.791 residentes en 2000** y **47.385.107 en 2021** en INE 2852; **47.475.420 residentes en 2022** en el bloque de edad de INE 36780. Son datos del archivo histórico, no cifras actuales de 2026.

La página muestra evolución nacional o provincial, peso de 65+ y comparación territorial de ganancias/pérdidas entre dos años de una misma serie. Un gráfico de variaciones destaca extremos y provincia elegida; la tabla incluye las 52.

El EDA previo se conserva en `DemographyTechnical.tsx`, cargado al abrir «Análisis complementarios». Mantiene renta, paro, actividad, empleo, edad y asociaciones descriptivas con participación y voto, con el vintage original. No se eliminan sus datos ni las evaluaciones de ML.

### Atlas conectado

- Selector reutilizado y enlaces compartidos con Provincias, Participación y Demografía.
- Se agregan etiquetas repetidas de una provincia y se excluyen celdas nacionales a cero: esas celdas no prueban que una lista concurriera localmente.
- Se calcula el último escaño con el motor existente sobre los votos y blancos de la elección elegida.
- Se corrigió una desconexión del histórico: cambiar de provincia ya no reutiliza las filas de la provincia anterior.
- Canarias usa el mismo desplazamiento cartográfico de visualización que el mapa de escaños, manteniendo su escala y sin modificar el GeoJSON original. Las notas explican el recuadro.
- Los parámetros desconocidos de elección/métrica tienen un valor de respaldo válido.

## Fuentes y métodos

Se reutilizaron los artefactos oficiales ya auditados del repositorio:

| Fuente | Artefacto / uso |
|---|---|
| [Interior, área de descargas](https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/) | `turnout.json`, `results_national.json`, `labels_by_election/`, 16 elecciones generales 1977–2023. |
| [JEC/BOE 2023](https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907) | Fichas provinciales definitivas, reparto y último diputado de 2023. |
| [INE 2852](https://www.ine.es/jaxiT3/Tabla.htm?t=2852) | `data/processed/phase4/pop_total_2852.parquet`, sin mezclar operaciones. |
| [INE 36780](https://www.ine.es/jaxiT3/Tabla.htm?t=36780) | `data/processed/phase4/padron_age.parquet`; edad agregada a partir de nacionalidad Total. |
| Eurostat GISCO © EuroGeographics | GeoJSON provincial existente, 52 códigos; transformación solo de representación para Canarias. |
| Catálogo de fuentes y vintage de fase 4 | Contexto electoral, renta y empleo del EDA complementario anterior. |

No se inventaron cifras, transferencias, previsiones ni datos provinciales. No se modificaron los datasets de `data/processed`, configuraciones de modelos o scripts ML. El nuevo exportador produce un archivo público adicional; no reemplaza los originales.

**Participación nacional:** `Σ votantes / Σ electores × 100`, no media simple de tasas provinciales. **Abstención:** `100 − participación`. **Cambio:** diferencia en puntos porcentuales. **Envejecimiento nacional:** `Σ residentes 65+ / Σ residentes × 100`, no promedio simple de porcentajes provinciales.

## Archivos principales

- Navegación y marca: `web/components/SiteNav.tsx`, `web/app/layout.tsx`.
- Inicio: `web/components/HomeHistory.tsx` y `web/app/page.tsx`.
- Exploración compartida: `ProvinceExplorer.tsx`, `ProvincePicker.tsx`, `ProvinceLinks.tsx`.
- Páginas editoriales: `app/participacion`, `app/historico`, `app/demografia`, `app/territorio`, `app/analisis`.
- Agregación: `web/lib/analysis.ts`, `demographic-history.ts`, `map-geometry.ts`.
- URL compartida: `web/lib/use-query-choice.ts`, junto al `use-province-url.ts` existente.
- Exportador: `src/electoral/export_demographic_history.py`.
- Artefacto nuevo: `web/public/data/demographic_history.json`, incluido en comprobación de datos y allowlist de la compilación de revisión.

Se mantienen `last-seat.ts`, `scenarios.ts`, `contextual-scenarios.ts`, sus tests y el archivo científico. Los componentes antiguos de tarjetas no se montan en ninguna página pública; se conservan como código histórico, no como sección visible.

## Verificación

| Comprobación | Resultado final |
|---|---|
| Python `python -m pytest tests/ -q` | **89 correctos**. Incluye reproducción exacta del nuevo artefacto desde los parquets existentes. |
| Vitest `npm test` | **73 correctos**, 8 archivos. Se conservan los tests del motor D’Hondt y escenarios. |
| TypeScript `npm run typecheck` | Correcto tras la compilación final. |
| ESLint `npm run lint` | Correcto. |
| `npm run build` con `NEXT_EXPORT_DIR=.next-navigation` | Compilación estática local; 26 páginas, incluidas rutas de compatibilidad. |
| Playwright | **15 tests correctos**, incluidos navegación, rutas antiguas, gráficos, mapas, calculadora, móvil y especial León. |
| Auditoría pública de sondeos | Se mantiene la retirada y el bloqueo de publicación. El nuevo artefacto solo contiene historia demográfica. |

Los tests de datos comprueban ponderación nacional correcta, cierre con los totales oficiales de las 16 elecciones, reproducción D’Hondt de las 52 provincias de 2023, ausencia de candidaturas fantasma por celdas cero y geometría original intacta.

Los tests de navegador comprueban selección de provincia, comparación de elecciones, cambios de métrica, carga real de canvas de gráficos/mapas, acceso al EDA complementario, rutas retiradas, compatibilidad de URLs y móvil de 390 px sin desbordamiento horizontal. Se comprueban también Escape y el foco del menú móvil.

Se verificó un clic real sobre el mapa de participación y el cambio de provincia en la URL. La auditoría final del artefacto revisó **363 archivos públicos/exportados**, sin evidencia restringida del especial León. `npm run check:release` sigue fallando deliberadamente con **PUBLICACIÓN BLOQUEADA**: faltan autorización y verificaciones de retirada remota.

**Incidencias encontradas y resueltas:** una ejecución de TypeScript coincidió con la regeneración de `.next/types` y falló por un archivo temporal ausente; se repitió secuencialmente tras el build. Una compilación posterior detectó que una página heredada reexportaba un componente con una prop `anchor` no permitida por el contrato Page de Next; se sustituyó por una página envoltorio sin esas props. Esos intentos fallidos no se contabilizan como comprobaciones superadas.

## Capturas

Capturas de la versión reorganizada en `docs/screenshots/`:

- `redesign-inicio-desktop.png` y `redesign-inicio-mobile.png`.
- `navegacion-participacion-desktop.png` y `navegacion-participacion-mapa-mobile.png`.
- `navegacion-historia-desktop.png` y `navegacion-historico-series-mobile.png`.
- `navegacion-demografia-desktop.png` y `navegacion-demografia-principal-mobile.png`.
- `navegacion-atlas-desktop.png` y `navegacion-mapa-provincias-mobile.png`.

Las capturas de escritorio incluyen interacciones abiertas; no todas representan el estado inicial. Las capturas iniciales móviles mantienen las tablas avanzadas cerradas. Revisión visual con Chromium/Microsoft Edge disponible en Windows; no se afirma haber probado Safari, Firefox ni realizado una auditoría WCAG completa.

## Revisar en local

Desde la raíz, PowerShell:

```powershell
Set-Location web
$env:PREVIEW_DIRECTORY = '.next-navigation'
npm run preview
```

Abrir **http://127.0.0.1:4173/**. El servidor solo escucha en loopback, sirve la carpeta exportada y usa `Cache-Control: no-store`. Detener con `Ctrl+C`.

Recorrido recomendado:

1. `/`: León, último diputado y calculadora; bajar a «Cómo votamos y cómo hemos cambiado».
2. `/participacion?province=24`: elegir dos elecciones, alternar porcentajes/cifras y mapa de abstención.
3. `/historico`: cambiar porcentaje, votos, escaños y participación; añadir otras formaciones.
4. `/demografia?province=24`: alternar población, 65+ y variación provincial; abrir complementarios si se desea.
5. `/territorio?province=24&election=2023-07-23`: cambiar provincia/elección y volver a la calculadora con la misma provincia.
6. `/analisis`: recursos técnicos organizados.

### Reconstruir y ejecutar checks

Desde `web/`:

```powershell
npm test
$env:NEXT_EXPORT_DIR = '.next-navigation'
npm run build
npm run typecheck
npm run lint
node scripts/audit-leon.cjs .next-navigation
$env:PREVIEW_DIRECTORY = '.next-navigation'
npm run test:e2e
npm run preview
```

Ejecutar build y typecheck en secuencia, porque ambos usan los tipos generados de Next. Para modo desarrollo:

```powershell
npm run dev -- --hostname 127.0.0.1 --port 3002
# http://127.0.0.1:3002/
```

Evitar simultanear compilación y otro proceso Next que utilice el mismo `.next`.

Desde la raíz, para Python y regeneración opcional del nuevo JSON:

```powershell
python -m pytest tests/ -q
python src/electoral/export_demographic_history.py
```

El exportador requiere los parquets ya existentes, no necesita red ni reentrenar modelos. La navegación usa el JSON preparado y no exige ejecutar Python al arrancar.

## Publicación y límites

No se ha publicado ningún cambio ni se modificaron los permisos de publicación. La política existente sigue bloqueando releases públicos. No se inspeccionaron ni purgaron Vercel/CDN o despliegues remotos. Los artefactos locales anteriores de León se conservan; para revisar este trabajo hay que servir **`.next-navigation`**, no un `out/` antiguo.

Los datos históricos terminan en sus fechas reales (elecciones 2023, población 2021, edad 2022). El EDA complementario conserva su propio vintage. No se extrapola a 2026 ni se trata una correlación territorial como una explicación causal o individual.
