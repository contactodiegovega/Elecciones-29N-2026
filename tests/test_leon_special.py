"""Cross-artifact regression and no-public-poll boundary for the special."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_leon_official_electoral_and_demographic_closure():
    data = json.loads((ROOT / "web/public/data/leon_special.json").read_text(encoding="utf-8"))
    for election in data["general"] + data["regional"]:
        assert sum(r["s"] for r in election["rows"]) == election["seats"]
        assert len({r["label"] for r in election["rows"]}) == len(election["rows"])
    assert sum(r["v"] for r in data["general"][-1]["rows"]) == 273663
    assert sum(r["v"] for r in data["regional"][-1]["rows"]) == 232830
    assert sum(r["value"] for r in data["population"]["ages"]) == data["population"]["annual"][-1]["value"]
    assert data["census"]["total"] == data["census"]["spain"] + data["census"]["abroad"]


def test_poll_research_is_outside_web_and_not_imported():
    internal = json.loads((ROOT / "data/research/leon_poll_audit.json").read_text(encoding="utf-8"))
    assert internal["public_export_enabled"] is False
    assert internal["automatic_date_unlock"] is False
    forbidden = ["leon_poll_audit", internal["provincial"]["source_url"], "estimates_pct"]
    for folder in ["web/app", "web/components", "web/public"]:
        for file in (ROOT / folder).rglob("*"):
            if file.is_file():
                text = file.read_text(encoding="utf-8", errors="ignore")
                assert not any(marker in text for marker in forbidden), str(file)
