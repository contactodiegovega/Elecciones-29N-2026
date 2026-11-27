"""Publish already-audited INE series for the editorial demography page.

No downloads, training or changes to existing datasets. Keep population and age
operations in separate blocks; never join observations with different vintages.
"""
import json
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]


def build_history():
    source = ROOT / "data/processed/phase4"
    pop = pd.read_parquet(source / "pop_total_2852.parquet")
    pop = pop[pop.year.ge(2000) & pop["pop"].notna()].sort_values(["year", "province_code"])
    ages = pd.read_parquet(source / "padron_age.parquet")
    ages = ages[ages.nac.eq("Total") & ages.band.isin(["00-17", "18-29", "30-44", "45-64", "65+"]) & ages["pop"].notna()]
    ages = ages.groupby(["year", "province_code", "band"], as_index=False)["pop"].sum()
    total = ages.groupby(["year", "province_code"])["pop"].sum()
    senior = ages[ages.band.eq("65+")].set_index(["year", "province_code"])["pop"]
    age_rows = [dict(year=int(year), code=code, residents=int(value), seniors=int(senior.loc[(year, code)])) for (year, code), value in total.items()]
    for year, group in pop.groupby("year"):
        assert len(group) == 52 and group.province_code.nunique() == 52, year
    for year in ages.year.unique():
        assert len([r for r in age_rows if r["year"] == year]) == 52, year
    return {
        "version": 1,
        "population": {
            "operation": "Padrón municipal: población por provincias (INE 2852)",
            "source_url": "https://www.ine.es/jaxiT3/Tabla.htm?t=2852",
            "reference": "1 de enero de cada año; snapshot del pipeline de fase 4",
            "rows": [dict(year=int(r.year), code=r.province_code, residents=int(r.pop)) for r in pop.itertuples()],
        },
        "ageing": {
            "operation": "Padrón municipal por edad, sexo y nacionalidad (INE 36780)",
            "source_url": "https://www.ine.es/jaxiT3/Tabla.htm?t=36780",
            "reference": "1 de enero de cada año; sexo Total y nacionalidad Total; snapshot de fase 4",
            "rows": age_rows,
        },
        "notes": [
            "Los dos bloques conservan sus propios años y totales. No se prolongan con censo anual, ECP ni proyecciones.",
            "España se calcula sumando las 52 circunscripciones; los porcentajes de 65+ usan suma de mayores / suma de residentes.",
            "Las edades se agregan una sola vez, con nacionalidad Total; no se suman Total, española y extranjera.",
            "Los cambios de población comparan años de INE 2852, sin interpolar observaciones ausentes.",
        ],
    }


def main():
    destination = ROOT / "web/public/data/demographic_history.json"
    destination.write_text(json.dumps(build_history(), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print("[demography] INE 2852 y 36780 exportados por separado; 52 provincias, sin reconstruir fases previas.")


if __name__ == "__main__":
    main()
