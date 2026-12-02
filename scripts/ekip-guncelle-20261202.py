"""2 Aralık 2026: Ela Ural ve Elif Naz Köksoy ekipten çıkarıldı, Rümeysa yazımı Rumeysa yapıldı."""
import json
from pathlib import Path

YOL = Path(__file__).resolve().parent.parent / "src/data/ekibimiz.json"
CIKAN = {"Ela Ural", "Elif Naz Köksoy"}

veri = json.loads(YOL.read_text(encoding="utf-8"))
kisiler = veri["people"]

once = len(kisiler)
kisiler[:] = [k for k in kisiler if k["name"] not in CIKAN]
assert once - len(kisiler) == 2, "iki kişi bulunamadı"
for k in kisiler:
    if k["name"] == "Rümeysa Akarsu":
        k["name"] = "Rumeysa Akarsu"
# çıkanların grubunda sıra numarasını boşluksuz yap
sponsor = sorted((k for k in kisiler if k["group"] == "Sponsorluk Ekibi"), key=lambda k: k["order"])
for i, k in enumerate(sponsor, 1):
    k["order"] = i

YOL.write_text(json.dumps(veri, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("kalan", len(kisiler), "sponsorluk", [k["name"] for k in sponsor])
