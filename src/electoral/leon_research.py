"""Evidence capture for the León special. Originals stay outside the web root.

Run from the repository root: python src/electoral/leon_research.py
No polling evidence is exported by this command.
"""
import hashlib
import io
import json
from pathlib import Path

import requests
from bs4 import BeautifulSoup
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "data/raw/leon_special"
URLS = {
    "boe_2023": "https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907",
    "boe_2019": "https://www.boe.es/buscar/doc.php?id=BOE-A-2019-18147",
    "candidates": "https://boe.es/diario_boe/txt.php?id=BOE-A-2026-23103",
    "census": "https://www.ine.es/dyngs/Prensa/es/EG2026.htm",
    "regional": "https://resultados-elecciones.rtve.es/autonomicas/2026/castilla-y-leon/leon/",
    "regional_act": "https://bocyl.jcyl.es/boletines/2026/04/29/pdf/BOCYL-D-29042026-80-13.pdf",
    "regional_correction1": "https://bocyl.jcyl.es/boletines/2026/06/08/pdf/BOCYL-D-08062026-108-27.pdf",
    "regional_correction2": "https://bocyl.jcyl.es/boletines/2026/06/11/pdf/BOCYL-D-11062026-111-18.pdf",
    "upl": "https://www.europapress.es/castilla-y-leon/noticia-upl-descarta-concurrir-elecciones-generales-centrar-esfuerzos-municipales-20261013214723.html",
    "population_news": "https://ileon.eldiario.es/actualidad/poblacion-provincia-leon-vuelve-superar-450-000-habitantes-gracias-aumento-extranjeros_1_13659327.html",
    "loreg": "https://www.boe.es/buscar/act.php?id=BOE-A-1985-11672",
    "poll_provincial": "https://www.lanuevacronica.com/actualidad/pp-se-distancia-psoe-cuarto-diputado-por-leon-quedaria-en-aire_206538_102.html",
    "poll_municipal": "https://www.lanuevacronica.com/actualidad/solo-diez-contiene-en-municipales-debacle-psoe-en-generales_206541_102.html",
}


def main():
    DEST.mkdir(parents=True, exist_ok=True)
    manifest = []
    for key, url in URLS.items():
        try:
            response = requests.get(url, timeout=60)
            response.raise_for_status()
            content = response.content
            pdf = content.startswith(b"%PDF")
            file = DEST / f"{key}.{'pdf' if pdf else 'html'}"
            file.write_bytes(content)
            text = "\n".join(p.extract_text() or "" for p in PdfReader(io.BytesIO(content)).pages) if pdf else BeautifulSoup(content, "html.parser").get_text(" ", strip=True)
            (DEST / f"{key}.txt").write_text(text, encoding="utf-8")
            manifest.append(dict(id=key, source_url=url, retrieved_at="2026-11-27", sha256=hashlib.sha256(content).hexdigest(), file=str(file.relative_to(ROOT)), status="retrieved"))
            print(key, "OK", len(content))
        except Exception as exc:
            manifest.append(dict(id=key, source_url=url, status="failed", error=str(exc)))
            print(key, "FAILED", str(exc))
    (DEST / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
