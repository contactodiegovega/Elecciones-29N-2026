import { test,expect,type Page } from "@playwright/test";
import path from "node:path";
const capture=async(page:Page,name:string)=>{if(process.env.CAPTURE_DOCS==="1"){await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));await page.screenshot({path:path.resolve(__dirname,"../../docs/screenshots",name+".png"),fullPage:true});}};
test.afterEach(async({page})=>{expect(await page.pageErrors()).toEqual([]);});

test("León: 16 generales, 12 autonómicas, resultados definitivos y censo",async({page})=>{
  await page.goto("/leon");
  await expect(page.getByRole("heading",{level:1})).toHaveText("León: una provincia, dos maneras de votar");
  for(const name of ["León, una provincia que ha cambiado","Dos urnas, dos comportamientos","¿Qué ocurre cuando UPL no se presenta?","Cuatro diputados: así funciona el reparto"])await expect(page.getByRole("heading",{name,exact:true})).toBeVisible();
  await expect(page.getByTestId("leon-history-chart").locator("canvas")).toBeVisible();
  await expect(page.getByRole("heading",{name:"¿Cómo ha cambiado la participación electoral en León?",exact:true})).toBeVisible();
  await page.getByText("Resultados completos de cada convocatoria y CSV",{exact:true}).click();
  await expect(page.getByLabel("Convocatoria detallada de León").locator("option")).toHaveCount(16);
  await page.getByLabel("Convocatoria detallada de León").selectOption("2019-11-10");
  await expect(page.locator("#elecciones")).toContainText("87.896");
  await page.getByLabel("Tipo del histórico de León").selectOption("regional");
  await page.getByText("Resultados completos de cada convocatoria y CSV",{exact:true}).click();
  await expect(page.getByLabel("Convocatoria detallada de León").locator("option")).toHaveCount(12);
  await page.getByLabel("Convocatoria detallada de León").selectOption("2019-05-26");
  await expect(page.locator("#elecciones")).toContainText("433.250");
  await expect(page.locator("#elecciones")).toContainText("26.705");
  await page.getByLabel("Convocatoria detallada de León").selectOption("2026-03-15");
  await expect(page.locator("#elecciones")).toContainText("48.931");
  await expect(page.locator("#censo")).toContainText("425.983");
  await expect(page.locator("#censo")).toContainText("370.903");
  await expect(page.locator("#censo")).toContainText("55.080");
  await expect(page.locator("#upl")).toContainText("48.931 votos definitivos");
  await page.getByText("Las candidaturas reales de 2026: Frente Amplio y todas las listas",{exact:true}).click();
  await expect(page.locator("#sin-upl")).toContainText("Rubén Estévez Miguel");
  await capture(page,"leon-desktop");
});

test("León: participación, universos, municipios 901/902 y mapa oficial",async({page})=>{
  await page.goto("/leon");
  await expect(page.getByTestId("leon-participation-chart").locator("canvas")).toBeVisible();
  for(const metric of ["votantes","abstenciones","electores","participacion"])await page.getByLabel("Indicador de participación de León").selectOption(metric);
  await page.getByLabel("Tipo de participación de León").selectOption("regional");
  await expect(page.getByLabel("Universo de participación de León")).toHaveValue("resident");
  await page.getByText("Datos completos de participación y descarga CSV",{exact:true}).click();
  await expect(page.locator("#participacion-leon table").first().locator("tbody tr")).toHaveCount(12);
  await page.getByRole("button",{name:"Explorar participación y UPL por municipios",exact:true}).click();
  const selector=page.getByLabel("Municipio de León",{exact:true});
  await expect(selector.locator("option")).toHaveCount(211);
  await selector.selectOption("24901");
  await expect(page.locator("#municipios")).toContainText("Villamanín");
  await selector.selectOption("24902");
  await expect(page.locator("#municipios")).toContainText("Villaornate y Castro");
  await page.getByLabel("Buscar municipio de León").fill("Ponferrada");
  await selector.selectOption("24115");
  await page.getByRole("button",{name:"Abrir mapa municipal de 2026",exact:true}).click();
  await expect(page.getByTestId("leon-municipal-map").locator("canvas")).toBeVisible();
  await capture(page,"leon-participacion-municipal");
});

test("León: simulador 2023, ajustes, transferencia, edición y 2026 vacío",async({page})=>{
  await page.goto("/leon#laboratorio");
  const simulator=page.getByTestId("leon-simulator");
  const result=page.getByRole("region",{name:"Reparto del simulador de León"});
  await simulator.getByLabel("Candidatura del simulador",{exact:true}).selectOption("VOX - VOX");
  await simulator.getByLabel("Cantidad del simulador de León").fill("10839");
  await simulator.getByRole("button",{name:"+ Añadir votos",exact:true}).click();
  await expect(result).toContainText("VOX: 0 → 1");
  await simulator.getByRole("button",{name:"Restar 100 votos",exact:true}).click();
  await expect(result).toContainText("No cambia el reparto");
  await simulator.getByRole("button",{name:"Editar cantidades",exact:true}).click();
  await simulator.getByLabel("Votos manuales del simulador").fill("46290");
  await expect(result).toContainText("VOX: 0 → 1");
  await simulator.getByRole("button",{name:"Restaurar resultado original",exact:true}).click();
  await simulator.getByRole("button",{name:"Transferir",exact:true}).click();
  await simulator.getByLabel("Origen de la transferencia de León").selectOption("PARTIDO POPULAR - PP");
  await simulator.getByLabel("Cantidad del simulador de León").fill("1000");
  await simulator.getByRole("button",{name:"Transferir la cantidad indicada"}).click();
  await expect(simulator).toContainText("275.240");
  await simulator.getByLabel("Modo temporal del simulador").selectOption("2026");
  await expect(result).toContainText("0/4 diputados adjudicados");
  await expect(simulator.getByLabel("Candidatura del simulador")).not.toContainText(/UPL|UNIÓN DEL PUEBLO/);
  await simulator.getByLabel("Candidatura del simulador").selectOption("Frente Amplio (FA)");
  await simulator.getByRole("button",{name:"Restar 100 votos",exact:true}).click();
  await expect(simulator.getByRole("alert")).toContainText("entre 0 y mil millones");
  await simulator.getByRole("button",{name:"Añadir 1000 votos",exact:true}).click();
  await expect(result).toContainText("4/4 diputados adjudicados");
  await simulator.getByRole("button",{name:"Restaurar escenario vacío"}).click();
  await expect(result).toContainText("0/4 diputados adjudicados");
});

test("León móvil: controles táctiles, reparto visible y ausencia de encuestas",async({page,request})=>{
  const requests:string[]=[];page.on("request",r=>requests.push(r.url()));
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");await page.getByRole("link",{name:/Especial León · Investigación/}).click();
  await expect(page).toHaveURL(/\/leon/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await capture(page,"leon-mobile");
  await page.getByRole("link",{name:"Simulador",exact:true}).click();
  const sim=page.getByTestId("leon-simulator");
  await sim.getByRole("button",{name:"Añadir 5000 votos",exact:true}).click();
  await expect(page.getByRole("region",{name:"Reparto del simulador de León"})).toBeInViewport({ratio:.5});
  for(const n of [100,500,1000,5000]){
    const box=await sim.getByRole("button",{name:`Añadir ${n} votos`,exact:true}).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  if(process.env.CAPTURE_DOCS==="1")await sim.screenshot({path:path.resolve(__dirname,"../../docs/screenshots/leon-simulador-mobile.png")});
  for(const route of ["/data/polls_2026.json","/data/latest_polls.json","/data/leon_poll_audit.json","/data/LEON_UPL_EVIDENCE.md","/archive/data/latest_polls.json","/data/campaign.json"])expect((await request.get(route)).status()).toBe(404);
  expect(requests.some(url=>/poll|campaign\.json|cis\.es/.test(url))).toBe(false);
});
