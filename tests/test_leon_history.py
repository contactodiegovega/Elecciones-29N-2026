import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]


def load():
    return json.loads((ROOT/"web/public/data/leon_special.json").read_text(encoding="utf8"))


def test_complete_leon_series_and_denominators():
    data=load()
    assert len(data["general"])==16 and len(data["regional"])==12
    for kind in ("general","regional"):
        assert len({e["date"] for e in data[kind]})==len(data[kind])
        for election in data[kind]:
            t=election["turnout"]
            assert t["votantes"]+t["abstenciones"]==t["electores"]
            assert t["validos"]+t["nulos"]==t["votantes"]
            assert abs(t["votantes"]/t["electores"]*100-t["participacion"])<1e-9
            assert sum(r["v"] for r in election["rows"])+t["blancos"]==t["validos"]
            assert sum(r["s"] for r in election["rows"])==election["seats"]


def test_municipal_totals_exclude_cera_but_include_real_900_codes():
    data=load()
    rows=[r for r in data["municipalities"] if r["date"]=="2026-03-15"]
    assert len(rows)==211
    assert {"24901","24902"} <= {r["code"] for r in rows}
    assert "24990" not in {r["code"] for r in rows}
    assert sum(r["turnout"]["electores"] for r in rows)==370927
    assert sum(r["upl_votes"] or 0 for r in rows)<=48931
    geo=json.loads((ROOT/"web/public/maps/leon_municipalities.geojson").read_text(encoding="utf8"))
    assert {r["code"] for r in rows} <= {f["properties"]["code"] for f in geo["features"]}
    # Shared administrative enclosures have polygons but no invented election row.
    assert len(geo["features"])==215


def test_fa_proclamation_and_rounded_historical_archive():
    data=load()
    fa=next(c for c in data["candidate_details"] if c["label"]=="Frente Amplio (FA)")
    assert fa["leader"]=="Rubén Estévez Miguel"
    assert all("UNIÓN DEL PUEBLO" not in c for c in data["candidates"]["rows"])
    import csv
    with (ROOT/"data/research/leon_historical_rounded.csv").open(encoding="utf8") as f:
        rows=list(csv.DictReader(f))
    assert rows and all(int(r["rounded_nearest_100"])%100==0 for r in rows)
    assert all(r["date"]<"2026-11-29" for r in rows)
