"""Historical extension of the León public contract. Only official history inputs."""
import json
import re
from collections import defaultdict
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data/raw/leon_history"
PUB = ROOT / "web/public/data"
DATES = {1983:"1983-05-08",1987:"1987-06-10",1991:"1991-05-26",1995:"1995-05-28",1999:"1999-06-13",2003:"2003-05-25",2007:"2007-05-27",2011:"2011-05-22",2015:"2015-05-24",2019:"2019-05-26",2022:"2022-02-13",2026:"2026-03-15"}
CYL = {"05","09","24","34","37","40","42","47","49"}


def read(name):
    return json.loads((RAW / name).read_text(encoding="utf-8"))


def clean_number(value):
    return None if pd.isna(value) else int(value)


def point(electores, votantes, blancos=0, nulos=0, cer=None, cera=None, votantes_cera=None, coverage="total"):
    assert 0 <= votantes <= electores
    return dict(electores=int(electores), votantes=int(votantes), abstenciones=int(electores-votantes), participacion=votantes/electores*100,
                abstencion_pct=(electores-votantes)/electores*100, blancos=int(blancos), nulos=int(nulos), validos=int(votantes-nulos),
                cer=cer, cera=cera, votantes_cera=votantes_cera, coverage=coverage)


def identity(label):
    token=label.split(" - ")[-1].strip().replace(".", "").upper()
    return token if token in {"PP","PSOE","VOX","UPL"} else "original:"+label


def provenance(name, date, kind="official_final"):
    source=read(name+".source.json")
    return dict(source_url=source["source_url"],source_type=kind,data_as_of=date,published_at=None,geography_level="province",election_type="regional",verified_at="2026-11-27",source_hash=source["sha256"])


def expand_special(base):
    turnout=pd.read_parquet(ROOT/"data/processed/election_turnout.parquet")
    general=[]
    for date in json.loads((PUB/"meta.json").read_text(encoding="utf8"))["elections"]:
        all_rows=json.loads((PUB/f"labels_by_election/{date}.json").read_text(encoding="utf8"))["rows"]
        grouped={}
        for row in all_rows:
            if row["p"]!="24":continue
            if row["label"] not in grouped:grouped[row["label"]]={**row,"v":0,"s":0}
            grouped[row["label"]]["v"]+=row["v"];grouped[row["label"]]["s"]+=row["s"]
        rows=sorted([r for r in grouped.values() if r["v"] or r["s"]],key=lambda r:-r["v"])
        selected=turnout[turnout.election_date.astype(str).eq(date)]
        def aggregate(frame):
            p=point(int(frame.electores.sum()),int(frame.votantes.sum()),int(frame.votos_blancos.sum()),int(frame.votos_nulos.sum()))
            for key,col in [("cer","electores_cer"),("cera","electores_cera"),("votantes_cera","votantes_cera")]:
                p[key]=None if frame[col].isna().any() else int(frame[col].sum())
            return p
        t=aggregate(selected[selected.province_code.eq("24")])
        for r in rows:r.update(share=r["v"]/sum(x["v"] for x in rows)*100,series_id=identity(r["label"]))
        prov=dict(source_url="https://infoelectoral.interior.gob.es/es/elecciones-celebradas/area-de-descargas/",source_type="official_final",data_as_of=date,published_at=None,geography_level="province",election_type="congress",verified_at="2026-11-27",note="Excel oficial de Interior ya auditado; CERA es subconjunto del total. Porcentaje sobre votos a candidaturas.")
        if date=="2023-07-23":prov.update(source_url="https://www.boe.es/buscar/doc.php?id=BOE-A-2023-18907",published_at="2023-09-01")
        general.append(dict(date=date,seats=sum(r["s"] for r in rows),rows=rows,turnout=t,resident_turnout=point(t["cer"],t["votantes"]-t["votantes_cera"],coverage="CER") if t["cer"] is not None and t["votantes_cera"] is not None else None,
                            comparison=dict(cyl=aggregate(selected[selected.province_code.isin(CYL)]),spain=aggregate(selected)),provenance=prov))

    stations=read("stations.json"); community_stations=read("cyL_stations.json")
    municipal_votes=read("municipal_votes.json")
    regional=[]; municipalities=[]; discrepancies=[]
    for year,date in DATES.items():
        data=read(f"regional_{year}.json"); scope=data["scope"]; e=scope["escrutinio"]
        community=read(f"community_{year}.json")["scope"]
        ce=community["escrutinio"]
        rows=[dict(label=p["siglas"],full_name=p["nombre"],v=p["votos"]["def"],s=p["cargos"]["def"],series_id=identity(p["siglas"])) for p in e["partidos"]]
        t=point(e["censoNocheEscrutado"]["def"],e["votosTotales"]["def"],e["votosBlancos"]["def"],e["votosNulos"]["def"],coverage="reported")
        c=point(ce["censoNocheEscrutado"]["def"],ce["votosTotales"]["def"],ce["votosBlancos"]["def"],ce["votosNulos"]["def"],coverage="reported")
        prov=provenance(f"regional_{year}.json",date,"official_portal_def")
        if year in (1995,1999):
            # Visual transcription of the official scanned tables, not an
            # adjustment inferred from party sums: BOCYL 12/07/1995 p.5512;
            # BOCYL 06/08/1999 p.7988. Portal totals fail closure in both years.
            old_voters=t["votantes"]
            if year==1995:
                t=point(430890,309967+2281,4747,2281)
                c=point(2119498,1543068+13911,28284,13911)
            else:
                t=point(450046,293721+2191,5770,2191)
                c=point(2185507,1460067+14044,39036,14044)
            prov=provenance(f"act_{year}.pdf",date)
            prov["published_at"]="1995-07-12" if year==1995 else "1999-08-06"
            discrepancies.append(dict(year=year,portal_voters=old_voters,official_voters=t["votantes"],action="Totales transcritos del cuadro I del BOCYL; no se corrigen por inferencia."))
        if year==2019:
            # BOCYL 20/06/2019, pp.31323–31326. Portal omits CERA and
            # its seat assignment differs: never silently label it definitive.
            vals=[("PSOE",92282,6),("PP",71607,4),("Cs",28755,1),("VOX",11052,0),("PODEMOS-EQUO",14469,1),("UPL",26705,1),
                  ("IU - ANTICAPITALISTAS - PCAS/TC - ALTER",4320,0),("PACMA",1543,0),("C. Bierzo",3725,0),("P.R.B.",1602,0),("PREPAL",549,0),("CONTIGO",149,0),("USE BIERZO",1259,0),("PCTE",291,0),("UNIÓN REGIONALISTA",141,0),("CRA",472,0),("CCD",65,0)]
            names={r["label"]:r.get("full_name",r["label"]) for r in rows}
            rows=[dict(label=p,full_name=names.get(p,p),v=v,s=s,series_id=identity(p)) for p,v,s in vals]
            discrepancies.append(dict(year=year,portal_census=t["electores"],official_census=433250,portal_upl=26647,official_upl=26705,action="Usar acta BOCYL para resultado provincial; conservar mesas CER separadas."))
            t=point(433250,261814+2547,2828,2547)
            c=point(2114811,1377678+13824,14566,13824)
            prov=provenance("act_2019.pdf",date);prov["published_at"]="2019-06-20"
        if year in (2022,2026):
            prov=provenance(f"act_{year}.pdf",date)
            prov["published_at"]="2022-03-09" if year==2022 else "2026-04-29"
            t["coverage"]=c["coverage"]="total"
            if year==2026:
                prov["corrections"]=base["regional"][-1]["provenance"]["corrections"]
        den=t["validos"]
        assert sum(r["v"] for r in rows)+t["blancos"]==den,(year,sum(r["v"] for r in rows),t)
        for r in rows:r["share"]=r["v"]/den*100
        selected=[r for r in stations if str(r["ano"])[:4]==str(year)]
        # 901 Villamanín and 902 Villaornate y Castro ARE municipalities.
        # Only the explicitly separate resident-absent record 990 is exterior.
        local=[r for r in selected if int(r["codigo_municipio"])<990]
        foreign=[r for r in selected if int(r["codigo_municipio"])>=990]
        resident=point(sum(r["electores"] or 0 for r in local),sum(r["votantes"] or 0 for r in local),sum(r["blancos"] or 0 for r in local),sum(r["nulos"] or 0 for r in local),coverage="CER_mesas")
        if foreign:
            fc=sum(r["electores"] or 0 for r in foreign);fv=sum(r["votantes"] or 0 for r in foreign)
            if resident["electores"]+fc==t["electores"] and resident["votantes"]+fv==t["votantes"]:
                t.update(cer=resident["electores"],cera=fc,votantes_cera=fv)
        cr=[r for r in community_stations if str(r["ano"])[:4]==str(year) and "-990-" not in r["codigo_de_mesa"]]
        resident_cyl=point(sum(r["electores"] or 0 for r in cr),sum(r["votantes"] or 0 for r in cr),coverage="CER_mesas")
        regional.append(dict(date=date,seats=sum(r["s"] for r in rows),rows=rows,turnout=t,resident_turnout=resident,
                             comparison=dict(cyl=c,spain=None,resident_cyl=resident_cyl),provenance=prov))
        groups=defaultdict(list)
        for r in local:groups[int(r["codigo_municipio"])].append(r)
        votes=defaultdict(list)
        for r in municipal_votes:
            if str(r["ano"])[:4]==str(year):votes[int(r["codigo_municipio"])].append(r)
        for code,group in groups.items():
            mt=point(sum(r["electores"] or 0 for r in group),sum(r["votantes"] or 0 for r in group),sum(r["blancos"] or 0 for r in group),sum(r["nulos"] or 0 for r in group),coverage="CER_mesas")
            upl=[r for r in votes[code] if identity(r["partido"])=="UPL"]
            uv=sum(r["votos"] for r in upl) if upl else None
            municipalities.append(dict(date=date,code="24"+str(code).zfill(3),name=group[0]["municipio"],turnout=mt,upl_votes=uv,upl_share=uv/mt["validos"]*100 if uv is not None and mt["validos"] else None))

    base.update(version=2,general=general,regional=regional,municipalities=municipalities,
                municipal_provenance=provenance("stations.json","1983–2026","official_open_data"),
                candidate_details=[],identity_policy="Solo se enlazan variantes ortográficas de PP, PSOE, VOX y UPL. El resto conserva la sigla/etiqueta original; no se unen coaliciones.",
                coverage_notes=["Generales: total oficial de Interior/JEC, CERA incluido cuando se desglosa. Antes de 1986 no se interpreta un dato CERA ausente como cero.",
                                "Autonómicas: registros def del portal oficial; 2019 sustituido por acta BOCYL. El histórico del portal tiene cobertura exterior variable, no constituye una serie de universo invariable.",
                                "Comparación CER: mesas de residentes para autonómicas y total menos CERA emitido en generales. No mezclar estos porcentajes con el total censal.",
                                "Municipios: mesas CER agregadas una vez por código de mesa. Residentes ausentes (990) se separan, nunca aparecen como municipio.",
                                "2019: acta provincial 433250 electores y 264361 votantes; portal histórico 386449 y 262846. Se preserva la discrepancia en la auditoría."])
    # Detailed proclamation: independent lists and the actual lead candidate.
    from bs4 import BeautifulSoup
    text=BeautifulSoup((ROOT/"data/raw/leon_special/candidates.html").read_bytes(),"html.parser").get_text("\n",strip=True)
    block=text.split("JUNTA ELECTORAL DE LEÓN",1)[1].split("SENADO",1)[0]
    for label in base["candidates"]["rows"]:
        start=block.index(label);tail=block[start+len(label):]
        leader=re.search(r"\n1\.\s+([^\n]+)",tail)
        base["candidate_details"].append(dict(label=label,leader=leader.group(1).rstrip(".") if leader else "No extraído"))
    base["census"]["provenance"]["note"]="Nota INE de 09/10/2026: censo previsto para 29/11/2026, anterior al periodo de reclamaciones 12–19/10; no es participación observada."
    base["notes"]=[base["identity_policy"],"Porcentajes generales sobre candidaturas; autonómicos sobre válidos, incluido blanco. Se indican los denominadores en cada gráfico.","UPL 2026: 48931 votos definitivos; no se usa el provisional 48709.","UPL: color #9A1961 documentado en el portal oficial autonómico; no implica equivalencia con otras candidaturas leonesistas."]
    research=ROOT/"data/research"
    manifest=[read(p.name) for p in sorted(RAW.glob("*.source.json"))]
    (research/"leon_history_manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding="utf8")
    (research/"leon_history_discrepancies.json").write_text(json.dumps(discrepancies,ensure_ascii=False,indent=2),encoding="utf8")
    # Internal rounded historical votes, not estimates of any future election.
    pd.DataFrame([dict(type=kind,date=e["date"],candidacy=r["label"],official_votes=r["v"],rounded_nearest_100=int((r["v"]+50)//100*100)) for kind,series in [("congress",general),("regional",regional)] for e in series for r in e["rows"]]).to_csv(research/"leon_historical_rounded.csv",index=False)
    geometry=defaultdict(list);names={}
    for rec in read("municipal_geometry.json"):
        code=str(rec["codmun"]).zfill(5);g=rec["geo_shape"]["geometry"]
        geometry[code].extend(g["coordinates"] if g["type"]=="MultiPolygon" else [g["coordinates"]]);names[code]=rec["nombre"]
    feature_collection=dict(type="FeatureCollection",features=[dict(type="Feature",properties=dict(code=code,name=names[code]),geometry=dict(type="MultiPolygon",coordinates=polygons)) for code,polygons in sorted(geometry.items())])
    # Round coordinate precision only; do not invent missing municipality polygons.
    (ROOT/"web/public/maps/leon_municipalities.geojson").write_text(json.dumps(feature_collection,ensure_ascii=False,separators=(",",":")),encoding="utf8")
    return base
