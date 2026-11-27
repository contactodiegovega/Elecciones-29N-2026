"""Reproducible, allowlisted historical export for /leon. No polling inputs."""
import json
import re
from pathlib import Path

import pandas as pd
from bs4 import BeautifulSoup

from leon_research import URLS

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data/raw/leon_special"
PUBLIC = ROOT / "web/public/data"


def provenance(url, kind, date, published=None, election="not_applicable", **extra):
    return dict(source_url=url, source_type=kind, data_as_of=date,
                published_at=published, geography_level="province", election_type=election,
                verified_at="2026-11-27", **extra)


def main():
    general = []
    for date, source, published in [("2019-11-10", "boe_2019", "2019-12-18"), ("2023-07-23", "boe_2023", "2023-09-01")]:
        if date == "2023-07-23":
            rows = json.loads((PUBLIC / "provinces/24.json").read_text(encoding="utf-8"))["rows"]
        else:
            rows = json.loads((PUBLIC / "scenario_history/24.json").read_text(encoding="utf-8"))["previous"]["rows"]
        general.append(dict(date=date, seats=sum(r["s"] for r in rows), rows=rows,
                            provenance=provenance(URLS[source], "official_final", date, published, "congress")))

    soup = BeautifulSoup((RAW / "regional.html").read_bytes(), "html.parser")
    regional = []
    for year in [2019, 2022]:
        table = next(t for t in soup.find_all("table") if f"Resultados Electorales {year}" in t.get_text(" ", strip=True))
        rows = []
        for tr in table.select("tbody tr"):
            cells = tr.find_all(["td", "th"])
            if len(cells) != 4:
                continue
            label, seats, votes, share = [c.get_text(" ", strip=True) for c in cells]
            rows.append(dict(label=label, v=int(votes.replace(".", "")), s=int(seats), share=float(share.replace("%", "").replace(",", "."))))
        assert rows and sum(r["s"] for r in rows) == 13
        regional.append(dict(date="2019-05-26" if year == 2019 else "2022-02-13", seats=13, rows=rows,
                             provenance=provenance(URLS["regional"], "secondary_official_feed", str(year), election="regional", note="Histórico de RTVE, fuente Junta; porcentajes publicados redondeados. No se ha certificado aquí su carácter definitivo.")))
    # Manually transcribed from BOCYL annexes I–III, including June 11 correction.
    values = [("PP",65991,4),("PSOE",66742,4),("VOX",38785,2),("UPL",48931,3),
              ("IU-MS-VQ",3057,0),("SALF",2650,0),("PODEMOS – AV",1702,0),("PACMA",805,0),
              ("ESCAÑOS EN BLANCO",520,0),("Cs",319,0),("NUEVECYL",233,0),
              ("PCAS-TC",48,0),("C. Bierzo",1992,0),("PCTE",410,0),("P. ALANTRE",391,0),("PREPAL",254,0)]
    assert sum(v for _, v, _ in values) == 232830
    regional.append(dict(date="2026-03-15", seats=13, rows=[dict(label=p,v=v,s=s,share=v/235262*100) for p,v,s in values],
                         provenance=provenance(URLS["regional_act"], "official_final", "2026-03-15", "2026-04-29", "regional",
                                               corrections=[URLS["regional_correction1"],URLS["regional_correction2"]], denominator="235262 votos válidos, incluido blanco")))

    padron = pd.read_parquet(ROOT / "data/processed/phase4/pop_total_2852.parquet")
    padron = padron[padron.province_code.eq("24") & padron.year.ge(2000)].sort_values("year")
    historical = [dict(year=int(r.year), value=int(r.pop), provenance=provenance("https://www.ine.es/jaxiT3/Tabla.htm?t=2852", "official_padron", f"{int(r.year)}-01-01")) for r in padron.itertuples() if pd.notna(r.pop)]
    # Read the original annual census with nationality=Total. The existing derived
    # age table drops this dimension; summing it would double-count residents.
    chunks = []
    for chunk in pd.read_csv(ROOT / "data/raw/ine_67217_censo_edad.csv", sep=";", dtype=str, chunksize=200000):
        chunk = chunk[chunk.Provincias.fillna("").str.startswith("24 ") & chunk.Sexo.eq("Total") & chunk.Nacionalidad.eq("Total")]
        chunks.append(chunk)
    annual = pd.concat(chunks)
    annual["value"] = annual.Total.str.replace(".", "", regex=False).str.replace(",", ".", regex=False).astype(float)
    totals = annual[annual.Edad.eq("Todas las edades")].sort_values("Periodo")
    annual_points = [dict(year=int(r.Periodo),value=int(r.value),provenance=provenance("https://www.ine.es/jaxiT3/Tabla.htm?t=67217", "official_annual_census", f"{r.Periodo}-01-01", note="Snapshot del pipeline existente; fecha original de descarga en el catálogo de fase 4.")) for r in totals.itertuples()]
    latest = max(p["year"] for p in annual_points)
    ages = annual[annual.Periodo.eq(str(latest)) & ~annual.Edad.eq("Todas las edades")].copy()
    ages["age"] = ages.Edad.str.extract(r"^(\d+)").astype(int)
    bands = [("0–17 años",0,17),("18–29 años",18,29),("30–44 años",30,44),("45–64 años",45,64),("65 años o más",65,200)]
    age_rows = [dict(label=label, value=int(ages.loc[ages.age.between(lo,hi),"value"].sum())) for label,lo,hi in bands]
    assert sum(r["value"] for r in age_rows) == annual_points[-1]["value"]
    candidate_text = BeautifulSoup((RAW / "candidates.html").read_bytes(), "html.parser").get_text("\n", strip=True)
    block = candidate_text.split("JUNTA ELECTORAL DE LEÓN",1)[1].split("SENADO",1)[0]
    candidates = re.findall(r"^\d+\.\s+([^\n]+)\n(?!No proclamada)", block, re.M)
    candidates = [c for c in candidates if "(" in c and not c.endswith(".")]
    assert len(candidates) == 12 and not any("UNIÓN DEL PUEBLO" in c for c in candidates)
    result = dict(version=1, as_of="2026-11-27", geography_level="province", province_code="24",
                  general=general, regional=regional, candidates=dict(rows=candidates,provenance=provenance(URLS["candidates"],"official_candidates","2026-11-29","2026-11-03","congress")),
                  population=dict(padron=historical,annual=annual_points,ages=age_rows,age_provenance=annual_points[-1]["provenance"],
                                  recent=dict(value=451799,provenance=provenance(URLS["population_news"],"secondary_ecp","2026-10-01","2026-11-13",note="ECP atribuida al INE por iLeón/EFE; no extracción primaria. Serie separada, revisión de noviembre."))),
                  census=dict(total=425983,spain=370903,abroad=55080,provenance=provenance(URLS["census"],"official_electoral_census","2026-11-29","2026-10-09","congress")),
                  upl_decision=dict(provenance=provenance(URLS["upl"],"news_agency","2026-10-13","2026-10-13","congress")),
                  notes=["No se fusionan coaliciones ni elecciones de distinto tipo.","Generales: porcentajes sobre candidaturas, como el dataset existente; autonómicas 2026: sobre válidos; históricos RTVE: porcentaje publicado.","UPL 2026 definitiva: 48931. RTVE provisional al 99,8 %: 48709. No se mezclan ambos recuentos.","UPL: gris neutro heredado del registro, sin atribución de color corporativo verificado."])
    from leon_history_export import expand_special
    result = expand_special(result)
    (PUBLIC / "leon_special.json").write_text(json.dumps(result,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
    research = ROOT / "data/research"
    research.mkdir(parents=True, exist_ok=True)
    manifest = json.loads((RAW / "manifest.json").read_text(encoding="utf-8"))
    (research / "leon_source_manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("León: exportación histórica validada; sin encuestas.")


if __name__ == "__main__":
    main()
