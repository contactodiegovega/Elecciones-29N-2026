import { test, expect, type Page } from "@playwright/test";
import path from "node:path";

const capture=async(page:Page,name:string)=>{
  if(process.env.CAPTURE_DOCS==="1"){
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.screenshot({path:path.resolve(__dirname,"../../docs/screenshots",name+".png"),fullPage:true});
  }
};
test.afterEach(async({page})=>{expect(await page.pageErrors()).toEqual([]);});

test("participación: series, dos elecciones, mapa y comparador provincial",async({page})=>{
  await page.goto("/participacion?province=24");
  await expect(page.getByRole("heading",{level:1})).toHaveText("¿Cómo ha cambiado la participación electoral en España?");
  await expect(page.getByTestId("participacion-serie").locator("canvas")).toBeVisible();
  await expect(page.getByTestId("participacion-mapa").locator("canvas")).toBeVisible();
  const map=page.getByTestId("participacion-mapa");
  const bounds=await map.boundingBox();
  await map.click({position:{x:bounds!.width*.5,y:bounds!.height*.4}});
  await expect(page).not.toHaveURL(/province=24(?:&|$)/);
  await page.getByLabel("Elección de participación",{exact:true}).selectOption("1982-10-28");
  await expect(page.getByRole("main")).toContainText("28 oct 1982");
  await page.getByLabel("Vista de participación").selectOption("compare");
  await expect(page.getByRole("heading",{name:"Dos elecciones, cara a cara"})).toBeVisible();
  await page.getByLabel("Vista de participación").selectOption("counts");
  await expect(page.getByRole("heading",{name:"El censo y los votantes, en números"})).toBeVisible();
  const picker=page.getByRole("combobox",{name:"Compara una provincia con España"});
  await picker.fill("Madrid");await picker.press("Enter");
  await expect(page).toHaveURL(/province=28/);
  await page.getByLabel("Vista de participación").selectOption("abstention");
  await page.getByLabel("Métrica del mapa de participación").selectOption("abstention");
  await page.getByText("Ver los datos del gráfico",{exact:true}).click();
  await expect(page.getByRole("table").first().locator("tbody tr")).toHaveCount(16);
  await capture(page,"navegacion-participacion-desktop");
});

test("historia: PP y PSOE principales, métricas y candidaturas completas",async({page})=>{
  await page.goto("/historico");
  await expect(page.getByTestId("historico-series").locator("canvas")).toBeVisible();
  await page.getByText("Añadir otras formaciones al gráfico",{exact:true}).click();
  const buttons=page.getByRole("group",{name:"Partidos visibles"});
  await expect(buttons.getByRole("button",{name:"PP",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(buttons.getByRole("button",{name:"PSOE",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(buttons.getByRole("button",{name:"VOX",exact:true})).toHaveAttribute("aria-pressed","false");
  for(const value of ["votos","escanos","participacion","cuota"])await page.getByLabel("Métrica",{exact:true}).selectOption(value);
  await page.getByText("Información avanzada: todas las candidaturas y exportación",{exact:true}).click();
  await expect(page.getByRole("link",{name:/Abrir el catálogo/})).toBeVisible();
  await capture(page,"navegacion-historia-desktop");
});

test("demografía: series separadas, cambio provincial y análisis complementario",async({page})=>{
  await page.goto("/demografia?province=24");
  await expect(page.getByTestId("demografia-principal").locator("canvas")).toBeVisible();
  await expect(page.getByRole("main")).toContainText("47.385.107");
  await page.getByLabel("Territorio demográfico").selectOption("province");
  await expect(page.getByRole("heading",{name:"La población de León, año a año"})).toBeVisible();
  await page.getByLabel("Pregunta demográfica").selectOption("ageing");
  await expect(page.getByRole("heading",{name:"Personas de 65 años o más · León"})).toBeVisible();
  await page.getByLabel("Pregunta demográfica").selectOption("change");
  await page.getByText("Consultar los datos y exportar",{exact:true}).click();
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(52);
  await capture(page,"navegacion-demografia-desktop");
  await page.getByText("Análisis complementarios: participación, renta, empleo y diferencias territoriales",{exact:true}).click();
  await expect(page.getByTestId("demografia-dispersion").locator("canvas")).toBeVisible();
});

test("atlas conectado: selección, abstención, último escaño y calculadora",async({page})=>{
  await page.goto("/territorio?province=24&election=2023-07-23");
  await expect(page.getByTestId("mapa-provincias").locator("canvas")).toBeVisible();
  await expect(page.getByRole("heading",{name:"Último diputado adjudicado · 07/2023"})).toBeVisible();
  const picker=page.getByRole("combobox",{name:"Provincia del atlas histórico"});
  await picker.fill("Madrid");await picker.press("Enter");
  await expect(page.getByRole("region",{name:"Ficha de Madrid"})).toBeVisible();
  await page.getByLabel("Métrica del mapa",{exact:true}).selectOption("abstention");
  await page.getByLabel("Elección",{exact:true}).selectOption("2019-11-10");
  await expect(page.getByRole("heading",{name:"Último diputado adjudicado · 11/2019"})).toBeVisible();
  await capture(page,"navegacion-atlas-desktop");
  await page.getByRole("link",{name:"Último diputado y simulador · 2023",exact:true}).first().click();
  await expect(page.getByTestId("province-analysis")).toHaveAttribute("data-province","28");
});

test("móvil: cinco destinos, menú accesible y gráficos sin desbordamiento",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  await expect(page.getByRole("main").getByRole("link",{name:/Qué pasaría/})).toHaveCount(0);
  await page.getByRole("button",{name:"Menú",exact:true}).click();
  await expect(page.locator("#nav-principal a")).toHaveCount(5);
  await page.locator("#nav-principal").getByRole("link",{name:"Participación",exact:true}).focus();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button",{name:"Menú",exact:true})).toBeFocused();
  await page.getByRole("button",{name:"Menú",exact:true}).click();
  await page.locator("#nav-principal").getByRole("link",{name:"Participación",exact:true}).click();
  await expect(page.getByRole("button",{name:"Menú",exact:true})).toHaveAttribute("aria-expanded","false");
  for(const [route,id] of [["/participacion","participacion-mapa"],["/historico","historico-series"],["/demografia","demografia-principal"],["/territorio?province=24","mapa-provincias"]]){
    await page.goto(route);
    await expect(page.getByTestId(id).locator("canvas")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await capture(page,`navegacion-${id}-mobile`);
  }
  await page.goto("/analisis");
  for(const href of ["/laboratorio-ml","/metodologia/modelos","/metodologia","/partidos"])await expect(page.getByRole("main").locator(`a[href="${href}"]`)).toBeVisible();
});
