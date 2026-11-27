# El Último Diputado · web Next.js

Una sola experiencia en Inicio: **León 2023**, reparto oficial, último diputado y calculadora integrada. Otra provincia se abre con `/?province=28`; sin parámetro, o con uno inválido, se utiliza León (24). No se usa geolocalización.

Informe de la reorganización, fuentes y QA: [NAVIGATION_DATA_REPORT.md](../docs/NAVIGATION_DATA_REPORT.md).
Exportación vigente de esta revisión local: `.next-navigation/`.

```powershell
$env:PREVIEW_DIRECTORY = '.next-navigation'
npm run preview
# http://127.0.0.1:4173/
```

## Abrir localmente

Desde `web/`, en PowerShell:

```powershell
npm install
npm run dev
# http://localhost:3000
```

Revisión de la exportación de producción, exclusivamente en localhost:

```powershell
npm run build
npm run preview
# http://127.0.0.1:4173
```

El build solo usa Node.js y valida los artefactos versionados antes de compilar.
La regeneración explícita con `npm run prepare:data` utiliza Python fuera de
Vercel. Véase [despliegue y preparación aislada](../docs/VERCEL.md).

Vercel ejecuta `npm run build:review`: exportación aislada con resultados
históricos, calculadora y mapas, sin archivos de encuestas/derivados. Mantener
Vercel Authentication en All Deployments. [Controles y evidencias pendientes](../docs/PROTECTED_REVIEW.md).

## Navegación vigente

- `/`: buscador de 52 circunscripciones, mapa opcional, historia provincial, calculadora inmediata y D’Hondt en tres pasos. Añadir, transferir y editar votos, antes/después y mínimos enteros. León es el ejemplo inicial.
- `/provincias`: resultados oficiales, último diputado, calculadora integrada y conexiones al atlas histórico. Se mantienen el mapa de asignación y los repartos 2023/2026.
- `/participacion`: serie nacional 1977–2023, comparación de elecciones y provincia/España, mapa de participación/abstención y cifras absolutas de electores/votantes.
- `/historico`: Historia electoral; PP y PSOE principales, porcentajes, votos, escaños y participación. Todas las candidaturas y exportaciones siguen accesibles.
- `/demografia`: población, envejecimiento y cambios territoriales; renta, desempleo y EDA en análisis complementarios.
- `/analisis`: Más análisis; laboratorio, experimentos, metodología, catálogo y especial León.

Los enlaces antiguos `/tu-provincia` y `/ultimo-escano` llevan a Inicio conservando `province`. `/que-pasaria-si` y `/simulador` llevan a la calculadora integrada, también conservando la provincia. `/diputados` lleva a Provincias. `/aprende` conserva la guía educativa. `/territorio` es el atlas conectado con Provincias. `/encuestas`, `/campana` y `/prediccion` siguen retiradas.

## Datos y matemática

`src/electoral/province_data.py` genera 52 fichas pequeñas en `public/data/provinces/` a partir de los artefactos históricos existentes. León se renderiza con su ficha inicial; las demás se cargan al seleccionarlas. El mapa y sus recursos pesados son opcionales.

`lib/last-seat.ts` calcula con candidaturas originales, sin agrupar familias políticas. El umbral incluye el blanco y excluye el nulo. Ceuta y Melilla usan mayoría. Los cocientes se comparan con productos cruzados; prima el total de votos y el empate exacto se marca como pendiente de sorteo.

Los mínimos mantienen constantes los demás votos y el blanco, actualizan el umbral y buscan el primer entero que garantiza un diputado más. Se comprueba el valor hallado y el anterior. Un sorteo no se presenta como una ganancia garantizada. Las transferencias conservan el total y rechazan cantidades superiores al origen.

`lib/contextual-scenarios.ts` y `lib/scenarios.ts` conservan los ejercicios matemáticos anteriores y sus tests. Ya no se montan tarjetas automáticas en rutas públicas. La calculadora del especial León sigue reutilizando sus operaciones manuales.

`src/electoral/scenario_history.py` genera 52 fichas históricas a partir de los resultados oficiales ya existentes. Solo enlaza etiquetas completas idénticas de partidos registrados, con exclusiones de composición explícitas en `config/scenario_identities.json`. No equipara SUMAR/Unidas Podemos ni coaliciones por `family_id` o por un `party_id` genérico. [Método, fuentes y límites](../docs/CONTEXTUAL_SCENARIOS.md).

León 2023: 4 diputados; PP 101.605 votos y 2 escaños, PSOE 92.578 y 2. Último: PSOE, 92.578/2 = 46.289. Siguiente: VOX, 35.451/1 = 35.451. Las otras candidaturas aparecen con sus votos originales. La asignación de 2026 se etiqueta por separado.

Fuentes: [Interior](https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/), [JEC/BOE 2023](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2023-18907) y [RD 806/2026](https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-20742).

## Encuestas, actualización y difusión

[Documentación del pipeline y las restricciones](../docs/POLL_UPDATES.md). La cobertura primaria inicial es CIS; los bloqueos de otros conectores quedan registrados. No se completa ningún dato ausente ni se confunde fecha de campo con publicación.

`npm run prepare:data` regenera JSON y el reloj editorial como paso explícito,
antes de versionarlos. Los exportadores envían los JSON de sondeos y campaña a
`archive/data/`, fuera de `public/`; conservan las restricciones editoriales originales.
`scripts/withdraw-public.cjs` retira además los archivos antiguos o regenerados por
versiones anteriores antes de dev/build. El simulador nacional completo se conserva
en el archivo; su versión pública solo contiene asignaciones y colores para el mapa.
`npm run build` valida esos artefactos sin ejecutar Python;
rechaza un snapshot de otro periodo editorial. **La publicación pública está
bloqueada**: `build:public` y los builds en Vercel exigen autorización y capacidad
verificada para retirar cachés y URLs anteriores. No hay despliegue automático
en el workflow de encuestas.

## Verificar

```powershell
# Desde la raíz
python -m pytest tests -q

# Desde web/
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Playwright utiliza Edge en Windows y Chromium en otros sistemas. En Linux, instalarlo previamente con `npx playwright install chromium`. El servidor local de pruebas se inicia una sola vez por ejecución y se cierra al terminar. No se reinician procesos ajenos.
Las pruebas usan un puerto exclusivo, `4187`, y rechazan reutilizar servidores existentes.
Para comprobar la revisión protegida: `npm run build:review` y después
`$env:REVIEW_E2E='1'; npm run test:e2e` (PowerShell).

Capturas de revisión:

```powershell
$env:CAPTURE_DOCS='1'
npm run test:e2e
```

Se guardan en [docs/screenshots](../docs/screenshots/). El informe HTML de Playwright queda en `playwright-report/` y las trazas de fallos en `test-results/`, ambos ignorados por Git.

Si OneDrive impide limpiar una caché con `EINVAL readlink`, conservar la carpeta generada con otro nombre antes de compilar. No hace falta tocar los datasets ni arrancar servidores repetidamente.
# Especial León

Ruta editorial ampliada: **`/leon`**, accesible desde Inicio. Incluye 16
generales (1977–2023), 12 autonómicas (1983–2026), censo y CERA, participación
con explorador municipal, historia de UPL, Frente Amplio, cuarto diputado de
2023 y simulador D’Hondt con base 2023 o hipótesis 2026 vacía. Informe de
fuentes, discrepancias, límites de encuestas y guía de revisión:
[docs/ESPECIAL_LEON_REPORT.md](../docs/ESPECIAL_LEON_REPORT.md).

Exportación local vigente: `.next-leon-expanded/`. Desde `web/`, en PowerShell:

```powershell
$env:PREVIEW_DIRECTORY = '.next-leon-expanded'
npm run preview
# http://127.0.0.1:4173/leon
```

Para regenerar: `$env:NEXT_EXPORT_DIR = '.next-leon-expanded'` y `npm run build`.
La publicación continúa bloqueada hasta autorización y revisión de artefactos remotos.
