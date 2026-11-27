import { test, expect } from "@playwright/test";
import path from "node:path";

test("Especial: historia, interacción histórica, fuentes y retirada de encuestas", async ({ page, request }) => {
  const requests:string[]=[];
  page.on("request",r=>requests.push(r.url()));
  await page.goto("/leon");
  await expect(page.getByRole("heading",{level:1})).toHaveText("León: cómo vota una provincia que cambia según las elecciones");
  await expect(page.locator("#upl")).toContainText("48.931 votos definitivos");
  await expect(page.locator("#upl")).toContainText("29N de 2026: no se presenta");
  await page.getByLabel("Convocatoria de generales · congreso").selectOption("2019-11-10");
  await expect(page.locator("#elecciones")).toContainText("87.896");
  await page.getByLabel("Convocatoria de autonómicas · castilla y león").selectOption("2019-05-26");
  await expect(page.locator("#elecciones")).toContainText("26.705");
  await expect(page.locator("#poblacion")).toContainText("448.030");
  await expect(page.locator("#poblacion")).toContainText("370.903");
  await expect(page.locator("#ultimo")).toContainText("10.839 votos adicionales");
  await page.getByText("Abrir la calculadora histórica de León",{exact:true}).click();
  await page.getByLabel("Destino avanzado",{exact:true}).selectOption("VOX - VOX");
  await page.getByLabel("Cantidad avanzada",{exact:true}).fill("10839");
  await expect(page.getByRole("region",{name:"Resultado avanzado"})).toContainText("VOX: 0 → 1");
  for (const route of ["/data/polls_2026.json","/data/latest_polls.json","/data/leon_poll_audit.json","/archive/data/latest_polls.json","/data/campaign.json"]) expect((await request.get(route)).status()).toBe(404);
  for (const route of ["/encuestas","/prediccion","/campana","/simulador"]) {
    const response=await request.get(route);
    expect(await response.text()).not.toMatch(/38[.,]72|25[.,]91|15[.,]53|206538_102/);
  }
  expect(requests.some(url=>/poll|campaign\.json/.test(url))).toBe(false);
  expect(await page.pageErrors()).toEqual([]);
  if(process.env.CAPTURE_DOCS==="1") {
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.screenshot({path:path.resolve(__dirname,"../../docs/screenshots/leon-desktop.png"),fullPage:true});
  }
});

test("Especial desde Inicio y móvil sin desbordamiento",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await page.getByRole("link",{name:/Especial León · Investigación/}).click();
  await expect(page).toHaveURL(/\/leon/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await page.getByRole("link",{name:"Población",exact:true}).click();
  if(process.env.CAPTURE_DOCS==="1") {
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.screenshot({path:path.resolve(__dirname,"../../docs/screenshots/leon-mobile.png"),fullPage:true});
  }
  expect(await page.pageErrors()).toEqual([]);
});
