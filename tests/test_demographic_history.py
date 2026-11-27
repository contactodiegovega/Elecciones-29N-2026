import json
from pathlib import Path

from src.electoral.export_demographic_history import build_history

ROOT = Path(__file__).resolve().parents[1]


def test_demographic_export_reproduces_existing_series_without_mutation():
    committed = json.loads((ROOT / "web/public/data/demographic_history.json").read_text(encoding="utf-8"))
    assert committed == build_history()
    for key in ("population", "ageing"):
        rows = committed[key]["rows"]
        for year in {r["year"] for r in rows}:
            group = [r for r in rows if r["year"] == year]
            assert len(group) == 52
            assert len({r["code"] for r in group}) == 52
            assert all(r["residents"] > 0 for r in group)
    assert all(0 <= r["seniors"] <= r["residents"] for r in committed["ageing"]["rows"])
