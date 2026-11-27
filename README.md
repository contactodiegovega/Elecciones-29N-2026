# El Último Diputado

¿Cómo se decidió el último diputado de tu provincia y qué pasaría si cambiaran los votos?

La portada abre directamente **León, 2023**, con su reparto oficial y la calculadora integrada.
Permite añadir votos, transferirlos conservando el total y consultar el mínimo entero
para otro diputado bajo supuestos explícitos. El buscador y el mapa dan acceso a las **52 circunscripciones**.

El archivo técnico conserva 16 elecciones generales al Congreso (1977–2023, 52
circunscripciones, 1.778 candidaturas), demografía/paro/renta provinciales con vintage,
1.533 sondeos registrados (1.123 primarios) y la evaluación retrospectiva honesta de modelos de
participación (el baseline `mean3`, 3,56 pp macro, sigue ganando). Sin pronósticos del 29N.

## Web local (Next.js estático, desde `web/`)

```powershell
Set-Location web
npm install
npm run dev      # http://localhost:3000
```

Seis secciones principales: **Inicio**, **Provincias**, **Participación**, **Historia electoral**, **Demografía** y **Más análisis**.
La calculadora está directamente en `/`, sin pasos intermedios. Para compartir León:
`http://localhost:3000/?province=24`. La asignación oficial de 2026 (RD 806/2026)
se distingue del reparto histórico de 2023. El nuevo motor provincial reproduce las
52 circunscripciones y los 350 escaños oficiales con candidaturas originales.

La portada incluye D’Hondt en tres pasos, sincronizado con la provincia seleccionada.
`/participacion` reúne la serie 1977–2023, el mapa provincial, la abstención y la
comparación de electores y votantes. `/historico` abre con PP y PSOE; `/demografia`
separa población, envejecimiento y análisis complementarios. `/territorio` conecta
el atlas histórico con la provincia y su calculadora. La ruta antigua
`/que-pasaria-si` lleva a la calculadora, conservando `province`; sus tarjetas
automáticas se han retirado. El motor D’Hondt y sus tests se conservan.

Los modelos, el catálogo y la metodología se organizan en «Más análisis» (`/analisis`).
El registro de experimentos se
encuentra en `/metodologia/modelos`. Los datasets y el pipeline científico se conservan.
Los antiguos JSON de sondeos y el laboratorio nacional se conservan fuera de la
superficie pública, en `web/archive/`. Las rutas de sondeos y predicción están retiradas.
Detalles de las rutas, fuentes y comprobaciones: [web/README.md](web/README.md).
Informe del rediseño, ejemplos y capturas: [docs/REDESIGN_SCENARIOS.md](docs/REDESIGN_SCENARIOS.md).
Método vigente de escenarios, correspondencias históricas y límites:
[docs/CONTEXTUAL_SCENARIOS.md](docs/CONTEXTUAL_SCENARIOS.md).

Reorganización vigente, fuentes, rutas, tests y revisión local:
[docs/NAVIGATION_DATA_REPORT.md](docs/NAVIGATION_DATA_REPORT.md).

Especial León: 16 generales, 12 autonómicas, censo, participación municipal,
UPL y simulador: [docs/ESPECIAL_LEON_REPORT.md](docs/ESPECIAL_LEON_REPORT.md).

Configuración de Vercel, arquitectura, requisitos de compilación y pasos de
GitHub: [docs/VERCEL.md](docs/VERCEL.md).

**Estado: revisión local, publicación bloqueada.** No se ha desplegado ni enviado a remoto.
La actualización de encuestas se prepara con snapshots reales, registro de fallos,
reproducción offline y una acción de GitHub exclusivamente para repositorios privados
y habilitación explícita. Véase [actualización y difusión](docs/POLL_UPDATES.md).

## Pipeline completo (PowerShell, desde la raíz)

```powershell
# 1) Dependencias
python -m pip install -r requirements.txt

# 2) FASE 1: descarga + auditoría
python src/electoral/download.py

# 3) FASE 1: tablas limpias
python src/electoral/build_tables.py

# 4) FASE 2: taxonomía de partidos y cobertura
python src/electoral/taxonomy.py

# 5) FASE 2: colores corporativos (exporta data/processed/party_colors.json)
python src/electoral/colors.py

# 6) FASE 2: ingesta de encuestas (Wikipedia CC BY-SA; valida plantilla manual)
python src/electoral/polls.py
python src/electoral/polls.py --validate data/templates/polls_manual_template.csv

# 7) EDA fase 1 (5 figuras, regeneradas con colores corporativos) + EDA fase 2 (12 figuras)
python src/electoral/eda.py
python src/electoral/eda_phase2.py

# 8) FASE 2: features con corte temporal (sin entrenar)
python src/electoral/features.py

# 9) FASE 3: backtest participación (baselines + Ridge/ElasticNet/HGBR, expanding window)
python src/electoral/ml/backtest.py

# 10) FASE 3: diagnóstico encuestas 2023 (descriptivo; NO se entrena corrector) + piloto PSOE
python src/electoral/ml/poll_diagnostics.py
python src/electoral/ml/party_pilot.py

# 11) FASE 3: figuras (4 PNG en reports/figures/phase3/)
python src/electoral/ml/figures.py

# 12) Tests (60: fase 1, 2, 3, 4 y web de datos)
python -m pytest tests/ -q

# 13) FASE 4: enriquecimiento INE (padrón/EPA/renta/censo) + EDA + revalidación ML
python src/electoral/enrichment.py
python src/electoral/eda_phase4.py
python src/electoral/ml/revalidate.py

# 14) Tests finales (60 en total)
python -m pytest tests/ -q

# 15) FASE 5: simulador con escaños oficiales 2026 + exportar datos web + validar + compilar
python src/electoral/simulator.py
python src/electoral/export_web.py   # también regenera model_registry.json
Set-Location web
npm run lint; npm run typecheck; npm test; npm run build

# 16) CLI de consulta de TODAS las candidaturas (top-N, Todos, búsqueda, filtros, export)
python src/electoral/query.py --election 2023-07-23 --top 6
python src/electoral/query.py --election 2023-07-23 --top 0 --out todas_2023.csv
python src/electoral/query.py --search "BILDU" --top 0
```

## Árbol del proyecto

```
src/electoral/        # download, build_tables, taxonomy, colors, polls, eda,
                      # eda_phase2, features, query (+ __init__.py)
                      # ml/: backtest, poll_diagnostics, party_pilot, figures, leakage
config/               # party_colors.json, ml_phase3/4.json, official_seats_2026.json (RD 806/2026)
data/raw/             # brutos sin modificar (Excel Interior, CSV INE, HTML encuestas)
data/processed/       # 20 parquet + audits, coverage, CSV resumen
data/reference/       # party_registry.csv
data/templates/       # polls_manual_template.csv (cargas manuales futuras)
notebooks/            # 01_exploracion_fase1.ipynb (opcional; los scripts bastan)
reports/figures/      # 5 PNG fase 1 (con colores corporativos)
reports/figures/phase2/  # 12 PNG fase 2
reports/figures/phase3/  # 4 PNG fase 3 (backtest y diagnóstico)
reports/figures/phase4/  # 12 PNG fase 4 (10 EDA + 2 revalidación)
reports/tables/phase2/   # 8 CSV íntegros (todas las candidaturas)
reports/tables/phase3/   # OOS + diagnósticos (ver § ML)
reports/tables/phase4/   # cobertura, diccionario, EDA, métricas revalidación
docs/                 # SOURCES, DATA_QUALITY, EDA, ML_FEASIBILITY (fase 1) +
                      # PHASE2_BASELINE_AUDIT, PARTY_TAXONOMY, PARTY_COLORS,
                      # POLL_SOURCES_PENDING, EDA_PHASE2, ML_DATASET_DESIGN +
                      # PHASE3_DATA_AUDIT, PHASE3_FEASIBILITY, PHASE3_BACKTEST_REPORT,
                      # PHASE3_MODEL_CARD +
                      # PHASE4_BASELINE_AUDIT, PHASE4_SOURCE_CATALOG,
                      # PHASE4_TEMPORAL_INTEGRITY, EDA_PHASE4, PHASE4_ML_REVALIDATION,
                      # PHASE4_SUMMARY
tests/                # test_quality.py, test_phase2/3/4, test_campaign_refocus = 60
```

## Resultados ML — FASE 3 (retrospectivo; detalle en `docs/PHASE3_BACKTEST_REPORT.md`)

| Modelo | Macro MAE (pp) | Ponderado censo |
|---|---|---|
| mean3 (baseline) | **3,56** | **3,38** |
| elasticnet | 3,64 | 3,34 |
| last_election | 4,00 | 3,95 |
| hgbr | 4,11 | 3,97 |
| ridge | 4,31 | 4,12 |
| trend1 | 6,89 | 6,77 |

6 elecciones retenidas (2011→2023), 1 872 predicciones OOS. **El ML no demuestra valor
sobre baselines simples.** Piloto PSOE: prev_share 3,48 < ridge 4,88. Encuestas 2023:
solo diagnóstico (1 elección etiquetada → NO GO a corrector).

Revalidación FASE 4 (mismos folds, +15 features INE con vintage): ridge 4,31→**3,80**,
hgbr 4,11→**3,68** (mejoran en 4–5/6 elecciones vs ML fase 3) pero `mean3` (3,56) sigue
ganando. Detalle en `docs/PHASE4_ML_REVALIDATION.md`.

## Tablas nuevas FASE 2 (`data/processed/*.parquet`)

| Tabla | Filas | Contenido |
|---|---|---|
| `party_registry` | 36 | catálogo curado de partidos/coaliciones |
| `candidacy_party_mapping` | 1 778 | (elección, etiqueta) → partido/familia opcional + confianza |
| `party_coverage` | 848 | candidaturas/votos/% cubierto por elección y provincia |
| `polls` | 1 533 | 37 casas, campo 2019→2026, con licencia y flags |
| `poll_estimates` | 16 743 | % por partido + indecisos/abstención; huecos sin fila |
| `turnout_features` / `turnout_targets` | 780 | features solo pasado + targets separados |
| `party_evolution_features` / `party_targets` | 10 764 | idem por (provincia, partido) |
| `poll_features` / `poll_targets` | 10 316 / 1 346 | idem por sondeo (targets solo pre-2023) |

## Supuestos registrados

- Etiquetas repetidas intra-elección se **suman** (Σ escaños = 350 × 16 lo valida);
  `Votos CERA` ⊂ `Votos` en tabla separada; tasas recalculadas, nunca promediadas.
- Mapeo a partido por reglas explícitas sobre etiqueta completa (nunca solo sigla);
  confluencias IU/Podemos/Sumar y UCD/AP/PP **no fusionadas**; `family_id` opcional solo
  PP/PSOE.
- Encuestas: compilación Wikipedia CC BY-SA con atribución; `published_at` desconocido →
  cortes por fin de campo; escaños/victory/hipotéticos/subnacionales excluidos y listados.
- Descarga de Interior con fallback TLS sin verificación (SHA/tamaño registrados).
