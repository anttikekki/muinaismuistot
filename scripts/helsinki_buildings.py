"""Regenerate local map data from Helsinki City Museum's HRI archive (CC BY 4.0).
https://hri.fi/data/fi/dataset/helsinkilaisten-rakennusten-historiatietoja
Run with uv run --with pyproj scripts/helsinki_buildings.py [downloaded.zip].
"""
import io
import json
from pathlib import Path
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from zipfile import ZipFile

from pyproj import Transformer

URL = "https://www.hel.fi/hel2/tietokeskus/data/helsinki/kulttuuri/20140226_HKM_rakennusinventoinnit.zip"
OUT = Path(__file__).resolve().parents[1] / "src/public/helsinki"
SHEETS = ["Lauttasaari", "Munkkiniemi", "PohjoisHaaga", "Laajasalo"]
FIELDS = {
    "C": "address", "J": "designYear", "K": "firstUse", "L": "designer",
    "N": "otherDesigners", "O": "developer", "P": "contractor",
    "R": "originalUse", "S": "surveyUse", "T": "history", "U": "assessment",
    "V": "protection", "Q": "ensemble", "X": "surroundings", "Y": "foundation",
    "Z": "frame", "AA": "floors", "AB": "facades", "AC": "features", "W": "references"
}
transform = Transformer.from_crs(3879, 3067, always_xy=True)


def feature(row, layer):
    x, y = transform.transform(float(row["AE"]), float(row["AD"]))
    if not (370000 < x < 405000 and 6660000 < y < 6690000):
        raise ValueError(f"Unexpected position for {row['A']}")
    building = {}
    for column, key in FIELDS.items():
        value = row.get(column, "")
        if not value or value in ("0", "9999", "-"):
            continue
        if key == "designer" and row.get("M"):
            value = f"{row['M']} {value}"
        if value == row["B"] and key == "address":
            continue
        if re.search(r"@|\+358|\bpuh\.", value, re.I):
            raise ValueError(f"Check contact information in {row['A']}")
        building[key] = value
    return {
        "type": "Feature", "id": layer + "." + row["A"],
        "geometry": {"type": "Point", "coordinates": [round(x, 2), round(y, 2)]},
        "properties": {"name": row["B"], "municipality": "Helsinki",
                       "inventoryLayer": layer, "building": building}
    }


def convert(book):
    strings = ["".join(item.itertext()) for item in ET.fromstring(book.read("xl/sharedStrings.xml"))]
    OUT.mkdir(parents=True, exist_ok=True)
    for i, district in enumerate(SHEETS, 1):
        layer = "helsinki" + district
        rows = ET.fromstring(book.read(f"xl/worksheets/sheet{i}.xml")).findall(".//{*}row")
        features = []
        for record in rows[1:]:
            row = {}
            for cell in record:
                value = cell.findtext("{*}v")
                if not value:
                    continue
                if cell.get("t") == "s":
                    value = strings[int(value)]
                row[cell.get("r").rstrip("0123456789")] = " ".join(value.replace("_x000D_", " ").split())
            if row["E"] != ("Haaga" if district == "PohjoisHaaga" else district):
                raise ValueError("Unexpected worksheet order")
            features.append(feature(row, layer))
        lines = [json.dumps(f, ensure_ascii=False, separators=(",", ":")) for f in features]
        (OUT / (layer + ".json")).write_text(
            '{"type":"FeatureCollection","features":[\n' + ",\n".join(lines) + "\n]}\n", encoding="utf-8"
        )
        print(layer, len(features))


if __name__ == "__main__":
    source = sys.argv[1] if len(sys.argv) > 1 else io.BytesIO(urllib.request.urlopen(URL).read())
    with ZipFile(source) as archive:
        with ZipFile(io.BytesIO(archive.read("20140226_HKM_rakennusinventoinnit.xlsx"))) as book:
            convert(book)
