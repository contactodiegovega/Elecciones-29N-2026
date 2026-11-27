# El Último Diputado — Especial León
## Informe de investigación y fuentes para una sección editorial interactiva
**Fecha de corte:** 27 de noviembre de 2026. **Elección próxima:** generales del 29 de noviembre de 2026. **Ámbito:** provincia de León (no confundir con el municipio).

> **AVISO EDITORIAL Y LEGAL:** desde el 24 hasta el 28 de noviembre de 2026, el art. 69.7 LOREG prohíbe publicar, difundir o reproducir sondeos electorales. Este informe de trabajo documenta sondeos anteriormente publicados; **no volcar cifras de sondeos ni derivados en la web pública durante el periodo restringido**. Auditar datos estáticos, archivos JSON, cachés y despliegues anteriores. No presupongas que ocultar una tarjeta de React basta.

## Resumen ejecutivo

León elige **4 diputados** al Congreso. En las **generales de 2023**, el PP consiguió 2 y el PSOE otros 2; Vox obtuvo 0. En las **autonómicas del 15 de marzo de 2026**, la UPL logró **48.709 votos (21,0 %) y 3 procuradores**; sin embargo, UPL **no presenta candidatura a las generales del 29N**, por decisión comunicada el 13 de octubre de 2026. Eso no significa que todos sus votantes tengan el mismo comportamiento en las dos convocatorias ni que sus votos se transfieran mecánicamente a otro partido.

La cuestión central para el especial es explicar, sin sesgos, **por qué UPL tiene más peso en unas elecciones que en otras**, cómo evoluciona la población y cómo cambia matemáticamente el último escaño bajo hipótesis claramente identificadas.

## 1. Población y censo — datos distintos

- **Población provincial:** alrededor de **450.000 residentes** en 2026. La ECP del INE ofrece, según fecha de referencia y revisión, valores próximos a **449.770 a 1/1/2026**; publicaciones de noviembre mencionan **451.799 a 1/10/2026**. No mezclar revisiones, fuentes (Censo anual, ECP, padrón) ni periodos en una misma serie sin armonizarlos. Fuente principal: INE, Censo anual de población y Estadística Continua de Población.
- **En el año 2000**, el padrón contabilizaba **502.155 habitantes**; es útil como contexto de despoblación a largo plazo, pero la comparación con series ECP recientes debe marcar el cambio metodológico.
- **Estructura de edad:** alrededor del **30 % de residentes tienen 65 años o más** (29,85 % a 1/1/2026 en una serie derivada del INE). No inferir el voto de las personas mayores a partir de este dato agregado.
- **Censo electoral generales 2026:** **425.983 electores**, de los cuales **370.903 residentes en España** y **55.080 inscritos en el extranjero (CERA)**. La población residente y el censo no tienen la misma definición; el voto exterior tampoco debe interpretarse como participación efectiva.
- Recomendación visual: dos indicadores separados («Personas residentes» y «Personas con derecho a voto»), una pirámide de edad sencilla y una evolución demográfica con año, fecha de corte y operación estadística.

## 2. Resultados definitivos de las generales al Congreso — León

**Noviembre 2019**, según BOE de resultados corregidos: 

| Partido | Votos | Diputados |
|---|---:|---:|
| PSOE | 87.896 | 2 |
| PP | 74.672 | 1 |
| Vox | 40.884 | 1 |
| UPL | 9.588 | 0 |

**Julio 2023**, según BOE de resultados definitivos:

| Partido | Votos | Diputados |
|---|---:|---:|
| PP | 101.605 | 2 |
| PSOE | 92.578 | 2 |
| Vox | 35.451 | 0 |
| UPL | 22.675 | 0 |
| Sumar | 18.577 | 0 |

**Cuidado de calidad esencial:** distintas páginas periodísticas muestran el recuento provisional de 2023 (ej., PP 100.327; PSOE 91.239; Vox 34.974; UPL 22.499). Para el análisis D'Hondt usar siempre las actas definitivas publicadas en el BOE (PP 101.605, PSOE 92.578, Vox 35.451, UPL 22.675). Nunca mezclar recuentos provisionales y definitivos.

**Cómo se adjudicó el cuarto escaño en 2023:** los cuatro cocientes vencedores fueron PP/1 = 101.605, PSOE/1 = 92.578, PP/2 = 50.802,5 y PSOE/2 = 46.289. El primer cociente no elegido fue Vox/1 = 35.451. Si se añadieran votos nuevos únicamente a Vox y los demás permanecieran constantes, superaría aquel último cociente al alcanzar 46.290 votos, es decir, **10.839 adicionales** respecto a 2023. Esto es un umbral de un escenario retrospectivo, no una estimación de 2026.

## 3. Evolución del voto autonómico en León — NO son generales

| Autonómicas | PSOE | PP | UPL | Vox | Reparto (PSOE / PP / UPL / Vox) |
|---|---:|---:|---:|---:|---|
| 2019 | 92.283 | 71.514 | 26.705 | 11.034 | 6 / 4 / 1 / 0 |
| 2022 | 64.342 | 56.462 | 48.144 | 34.789 | 4 / 4 / 3 / 2 |
| 2026 (15 marzo) | 65.703 | 65.180 | 48.709 | 38.321 | 4 / 4 / 3 / 2 |

*En autonómicas se eligen **13 procuradores** en León (según 2026), frente a **4 diputados nacionales** en generales. Mantener escalas separadas.*

La UPL pasó de **26.705 a 48.144 y 48.709 votos** en esas tres citas autonómicas. En las generales pasó de **9.588 (2019N)** a **22.675 (2023)** y no concurre en noviembre de 2026. Las cifras reflejan contextos electorales diferentes; no equivalen a trayectorias individuales de votantes.

## 4. El caso UPL: explicar sin presuponer adónde van sus votos

- **Hecho:** UPL comunicó el 13/10/2026 que no concurriría a las generales para centrarse en las municipales de 2027.
- **Hecho:** existen candidaturas leonesistas distintas en las generales de 2026, entre ellas Proyecto Alantre y PREPAL; verificar cada una en la relación oficial de candidaturas del BOE. No decir que no hay ninguna opción leonesista.
- **Dato histórico:** UPL alcanzó 22.675 votos en las generales de 2023 y 48.709 en las autonómicas de marzo de 2026. No son un mismo grupo necesariamente.
- **Desconocido:** cómo votará en noviembre cada persona que respaldó a UPL en otro proceso. Sin una encuesta con pregunta de recuerdo de voto y destino declarado, no se puede atribuir un flujo a PP, PSOE, Vox, otras candidaturas, abstención o blanco.
- **Visual recomendado:** gráfico de dos series NO fusionadas, «UPL en generales» y «UPL en autonómicas», con el estado «No se presenta» en generales de 2026. Opcional: un explorador simétrico de distribución hipotética de **22.675 votos históricos**, con deslizador para todos los destinos posibles; marcar que NO mide transferencias observadas ni predice comportamiento. Incluir la opción de participación/abstención y candidatos leonesistas presentes. Nunca destacar un destino como preferible.

## 5. Investigación de sondeos específicamente de León

### Encuesta provincial directa identificada para generales 2026

- **SyM Consulting para La Nueva Crónica**, publicada **15 de noviembre de 2026**.
- Trabajo de campo **6–16 de octubre**; **1.020 entrevistas telefónicas válidas** en la **provincia** de León; muestreo estratificado por sexo, edad y población; error declarado **±3,06 puntos** para el conjunto de la muestra (95,45 %).
- Estimaciones publicadas: **PP 38,72 %**, **PSOE 25,91 %**, **Vox 15,53 %**; **Podemos 10,26 %** y **Otros 8,96 %**, con respuestas de UPL incluidas en «Otros».
- **Cautela muy importante:** el trabajo de campo atraviesa el 13/10, fecha en que UPL anunció que no se presentaría. La categoría «Otros» NO constituye un porcentaje de votos válido a una hipotética candidatura UPL en la papeleta del 29N. Es imprescindible comprobar cuestionario y tratamiento de indecisos, y no atribuir todo «Otros» a UPL.
- La noticia describe escenarios alternativos de reparto del cuarto escaño, pero cualquier ejercicio propio debe explicar sus supuestos, incluir todas las candidaturas reales y reconocer la incertidumbre; no publicar un pronóstico propio sin validación.

### Otra encuesta publicada con enfoque DISTINTO

- El mismo medio publicó un **bloque municipal de León capital**, de SyM Consulting, con **707 entrevistas** sobre intención directa de voto para **elecciones municipales**. No reutilizar como sondeo provincial para generales.

### Otros recursos útiles, pero no equivalentes

- Estimaciones territoriales de medios/agregadores basadas en sondeos nacionales: son **modelos territoriales**, no entrevistas realizadas necesariamente en León. Guardar la metodología, procedencia y fecha. No promediar directamente con la encuesta provincial.
- Estudios autonómicos anteriores (SyM, CIS, etc.): sirven para caracterizar el leonesismo y medir errores históricos, pero **no son encuestas para generales 29N**.
- Hasta la fecha de esta revisión he podido **verificar directamente una encuesta privada provincial de generales 2026**, la de SyM/La Nueva Crónica. No sería riguroso afirmar que no existe ninguna otra: comprobar archivos, hemerotecas y fichas de empresas; indicar la cobertura realmente verificada.

## 6. ¿Se puede estimar el número de votos de 2026?

Se pueden desarrollar ejercicios de traducción de **porcentajes publicados** a **votos hipotéticos**, condicionados a un total explícito de votos válidos y un conjunto de candidaturas reales. También se puede documentar investigación de modelos con pruebas históricas separadas temporalmente. No confundir ninguna de esas operaciones con un pronóstico electoral propio validado.

Una implementación rigurosa debe:

1. Conservar como base los votos definitivos de 2023, diferenciando censo, participación, voto válido, blanco, nulo y CERA.
2. Mostrar los porcentajes de la encuesta SyM con fecha, muestras, ámbito y condiciones legales de publicación.
3. Dejar al usuario escoger un escenario explícito de votos válidos para convertir porcentajes a votos hipotéticos, y explicar cómo se tratan los indecisos, blancos y las candidaturas no presentadas.
4. Permitir varios escenarios simétricos con distintos repartos hipotéticos del voto UPL, abstención y participación, sin atribuirles probabilidades propias.
5. Aplicar D'Hondt provincial a las candidaturas realmente proclamadas (no a UPL si no concurre).
6. Calcular sensibilidad del último escaño y límites de error del ejercicio; evitar aparente precisión a un voto cuando las encuestas tienen incertidumbre de puntos porcentuales.
7. Conservar un panel de metodología accesible que diferencie **hechos / medidas publicadas / hipótesis / resultados matemáticos**.

## 7. Guion editorial propuesto para la web (público general)

**Título:** «León, una provincia que vota distinto según las elecciones».

**Pantalla inicial, sin abrumar:** mapa pequeño de León, 4 diputados, población aproximada, electores 2026 y resultado final 2023 (PP 2 / PSOE 2). Una tarjeta editorial: «UPL logró 3 procuradores autonómicos en 2026; no se presenta a las generales».

**Historia 1 — ¿Cuántas personas viven y pueden votar?** Población y electores, dos definiciones sencillas; evolución temporal y peso de mayores de 65 años.

**Historia 2 — ¿Se vota igual en generales y autonómicas?** Dos gráficos en paralelo, con años correctos y diferencias entre Congreso y Cortes de Castilla y León. Destacar UPL sin eliminar al resto de partidos.

**Historia 3 — ¿Por qué importa UPL?** Los 22.675 votos generales de 2023 frente a los 48.709 autonómicos de 2026; aclarar que no se puede inferir destino futuro individual.

**Historia 4 — ¿Cómo se decidió el cuarto escaño de 2023?** Los cuatro cocientes elegidos, primer cociente excluido, la calculadora existente integrada en contexto.

**Historia 5 — ¿Qué dicen los sondeos publicados?** Si las normas permiten su difusión y la fuente es verificable: una ficha clara de SyM, con ámbito, fechas y muestra. Si no es posible publicarlos (24–28/11/2026), reemplazar por un aviso de indisponibilidad legal, sin exponer JSON o datos derivados. No reproducir números en imágenes estáticas ni endpoints.

**Historia 6 — Explora hipótesis, no pronósticos.** Calculadora de votos y D'Hondt, con selectores neutrales, avisos claros y control de escenarios; documentar la incertidumbre.

## 8. Fuentes originales y verificaciones prioritarias

**Oficiales**

- BOE, resultados definitivos generales 2023: https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907
- BOE, resultados definitivos generales 2019 y corrección: https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18147
- JEC / Junta de Castilla y León, autonómicas 2026: https://juntaelectoral.ccyl.es/resultadoselectorales.html
- RTVE con fuente Junta de Castilla y León y series históricas: https://resultados-elecciones.rtve.es/autonomicas/2026/castilla-y-leon/leon/
- INE, nota del censo electoral 2026: https://www.ine.es/dyngs/Prensa/es/EG2026.htm
- INE, censo anual y series de población: https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176992&idp=1254735572981&menu=resultados
- BOE, candidaturas oficiales 2026: https://boe.es/diario_boe/txt.php?id=BOE-A-2026-23103
- Ley Electoral, art. 69.7 y 163: https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672

**Encuesta primaria y periodismo local**

- SyM Consulting / La Nueva Crónica, generales León, 15/11/2026: https://www.lanuevacronica.com/actualidad/pp-se-distancia-psoe-cuarto-diputado-por-leon-quedaria-en-aire_206538_102.html
- SyM Consulting / La Nueva Crónica, bloque municipal: https://www.lanuevacronica.com/actualidad/solo-diez-contiene-en-municipales-debacle-psoe-en-generales_206541_102.html
- Europa Press, decisión de UPL: https://www.europapress.es/castilla-y-leon/noticia-upl-descarta-concurrir-elecciones-generales-centrar-esfuerzos-municipales-20261013214723.html
- iLeón, población revisada en noviembre 2026: https://ileon.eldiario.es/actualidad/poblacion-provincia-leon-vuelve-superar-450-000-habitantes-gracias-aumento-extranjeros_1_13659327.html

**Limitaciones:** No se han analizado microdatos individuales que permitan estimar transferencias desde UPL a otras candidaturas en las generales. No se puede equiparar un sondeo municipal al provincial. La difusión pública de encuestas durante 24–28 de noviembre está restringida legalmente. No todos los indicadores demográficos fueron extraídos del mismo vintage; las series deben armonizarse antes de publicarse juntas.
