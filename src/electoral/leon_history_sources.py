"""Capture public official evidence for the expanded León report (no polls).

Snapshots are private raw inputs, hashes are versioned separately. API operations
are explicit: one census per polling station, never one per party/station row.
"""
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data/raw/leon_history"
BASE = "https://servicios.jcyl.es"
API = "https://analisis.datosabiertos.jcyl.es/api/explore/v2.1/catalog/datasets/resultados-electorales-1983-actualidad"


def capture(key, url, params=None):
    RAW.mkdir(parents=True, exist_ok=True)
    response = requests.get(url, params=params, timeout=120)
    response.raise_for_status()
    data = response.content
    (RAW / key).write_bytes(data)
    metadata = dict(file=key, source_url=response.url, sha256=hashlib.sha256(data).hexdigest(), retrieved_at="2026-11-27")
    (RAW / (key + ".source.json")).write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    return response


def inspect_portal():
    html = capture("portal.html", BASE + "/elec/").text
    for script in BeautifulSoup(html, "html.parser").select("script[src]"):
        url = urljoin(BASE, script["src"])
        if not any(k in url for k in ("_app-", "...params", "%5B", "/442-", "/196-", "/861-")):
            continue
        response = capture(url.split("/")[-1], url)
        print("SCRIPT", url)
        snippets = re.findall(r'.{0,100}(?:backend-difu|nomenclator|\.json|fetch\(|axios).{0,160}', response.text)
        for text in snippets[:60]:
            print(text)


def download_open_data():
    for key, select, group, where in [
        ("stations.json", "ano,codigo_de_mesa,codigo_municipio,municipio,max(censo) as electores,max(total_votantes) as votantes,max(votos_nulos) as nulos,max(votos_blanco) as blancos", "ano,codigo_de_mesa,codigo_municipio,municipio", "provincia='LEÓN' OR provincia='León'"),
        ("votes.json", "ano,partido,sum(no_votos) as votos", "ano,partido", "provincia='LEÓN' OR provincia='León'"),
        ("cyL_stations.json", "ano,codigo_de_mesa,max(censo) as electores,max(total_votantes) as votantes", "ano,codigo_de_mesa", None),
        ("municipal_votes.json", "ano,codigo_municipio,municipio,partido,sum(no_votos) as votos", "ano,codigo_municipio,municipio,partido", "provincia='LEÓN' OR provincia='León'"),
    ]:
        params = dict(select=select, group_by=group)
        if where:
            params["where"] = where
        result = capture(key, API + "/exports/json", params)
        print(key, len(result.json()), "records", len(result.content), "bytes")


def download_portal():
    from concurrent.futures import ThreadPoolExecutor
    config = capture("config.json", BASE + "/elec/backend-difu/config/web.json").json()
    tasks = [(a["slug"], level) for a in config["announcements"] for level in ["regional", "community"]]
    def download(task):
        slug, level = task
        scope, map_level = ("00000000000000000000097e", 90) if level == "regional" else ("000000000000000000000334", 30)
        url = f"{BASE}/elec/backend-difu/{slug}/scope/{scope}/1/508/1/1/{map_level}.json"
        result = capture(f"{level}_{slug[:4]}.json", url).json()
        assert "scope" in result, url
        return slug, level, result["scope"]["escrutinio"].get("cargos")
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(download, tasks):
            print(result)


def download_acts():
    import io
    from pypdf import PdfReader
    response = capture("official_results.html", "https://www.jcyl.es/web/es/elecciones/resultados.html")
    for a in BeautifulSoup(response.content, "html.parser").select("a[href]"):
        label = a.get_text(" ", strip=True)
        match = re.search(r"Resultados?\s+(?:elecciones\s+)?(?:.*?)(1983|1987|1991|1995|1999|2003|2007|2011|2015|2019|2022|2026)", label, re.I)
        if not match or ".pdf" not in a["href"].lower():
            continue
        year = match.group(1)
        result = capture(f"act_{year}.pdf", urljoin("https://www.jcyl.es", a["href"]))
        reader = PdfReader(io.BytesIO(result.content))
        text = "\n".join(p.extract_text(extraction_mode="layout") or "" for p in reader.pages[:12])
        (RAW / f"act_{year}.txt").write_text(text, encoding="utf-8")
        print(year, len(reader.pages), len(text))


def download_geometry():
    url = "https://analisis.datosabiertos.jcyl.es/api/explore/v2.1/catalog/datasets/limites-municipales-de-castilla-y-leon-recintos/exports/json"
    result = capture("municipal_geometry.json", url, {"where": "c_prov_id='24'"})
    print("Official municipal enclosures:", len(result.json()))


def survey_documents():
    import io
    from pypdf import PdfReader
    # Internal-only evidence; these files are never read by the public exporter.
    urls = {
        "cis3550_questionnaire.pdf": "https://www.cis.es/documents/20117/13893795/cues3550.pdf/e0be2d66-b5f3-49fd-baf8-6106886b5c0b?version=1.0",
        "cis3550_technical.pdf": "https://www.cis.es/documents/20117/13893795/FT3550.pdf/5507d5a1-8b75-ffd4-5a53-95f0729c686f?version=1.0",
        "frente_amplio.html": "https://ileon.eldiario.es/politica/tres-candidaturas-tres-formas-disputar-voto-progresista-leonesista-leon_1_13681630.html",
    }
    for key, url in urls.items():
        response = capture(key, url)
        if key.endswith(".pdf"):
            text = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(response.content)).pages)
            (RAW / key.replace(".pdf", ".txt")).write_text(text, encoding="utf-8")
        print(key, len(response.content))


def search_local_archive():
    records=[]
    for page in range(1,11):
        url="https://www.lanuevacronica.com/tag/elecciones-generales-2026"+(f"?_page={page}" if page>1 else "")
        try:
            response=capture(f"archive_{page}.html",url)
            soup=BeautifulSoup(response.content,"html.parser")
            links=[]
            for a in soup.select("h2 a, h3 a"):
                title=a.get_text(" ",strip=True); href=urljoin(url,a.get("href",""))
                if any(word in (title+" "+href).lower() for word in ["encuesta","sondeo","diputado","sym","consulting"]):links.append(dict(title=title,url=href))
            records.append(dict(url=url,status=response.status_code,candidates=links))
            print(page,"OK",len(links),"candidate publications")
        except requests.RequestException as exc:
            records.append(dict(url=url,status="failed",error=str(exc)));print(page,str(exc))
    (ROOT/"data/research/leon_archive_search.json").write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding="utf8")


if __name__ == "__main__":
    import sys
    if "--inspect" in sys.argv:
        inspect_portal()
    elif "--portal" in sys.argv:
        download_portal()
    elif "--acts" in sys.argv:
        download_acts()
    elif "--geometry" in sys.argv:
        download_geometry()
    elif "--surveys" in sys.argv:
        survey_documents()
    elif "--search" in sys.argv:
        search_local_archive()
    else:
        download_open_data()
