"""Bengali web fonts (Noto Sans Bengali, five weights) for the web build only.

Why: Inter and Plus Jakarta Sans have no Bengali letters, and each weight is a
separate family name (Inter_700Bold, ...) whose @font-face is weight 400. A
Bangla heading therefore fell back to the system's regular-weight Bengali font:
headings, buttons and tabs all looked the same weight. On the web every font
token is now a family list (src/theme/fonts.web.ts): Inter first, then the
Bengali family of the same weight, declared in app/+html.tsx from these files.

Output: public/fonts/NotoSansBengali-<weight>.woff2 (about 45 KB each).
Licence: SIL Open Font License 1.1 (Noto Project authors); the licence text is
copied next to the fonts.

Run (needs `pip install fonttools brotli`, and the package unpacked anywhere,
e.g. `npm pack @expo-google-fonts/noto-sans-bengali` then untar):
    python scripts/subset-bengali-web-fonts.py <folder with the unpacked package>
"""

import shutil
import sys
from pathlib import Path

from fontTools import subset

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "fonts"

# Same weights the Latin tokens use: regular, medium, semibold, bold, extrabold.
WEIGHTS = {"400": "400Regular", "500": "500Medium", "600": "600SemiBold", "700": "700Bold", "800": "800ExtraBold"}

# Keep this list identical to BENGALI_UNICODE_RANGE in app/+html.tsx.
UNICODES = (
    [0x0951, 0x0952, 0x0964, 0x0965]  # Devanagari stress marks and danda, used in Bengali text
    + list(range(0x0980, 0x09FF))  # Bengali block
    + [0x200C, 0x200D, 0x25CC]  # joiners and the dotted circle that carries stray marks
)


def main(package: Path) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    options = subset.Options()
    options.flavor = "woff2"
    options.hinting = False
    options.layout_features = ["*"]  # Bengali conjuncts and mark placement live in layout features
    options.name_IDs = ["*"]
    for weight, folder in WEIGHTS.items():
        source = package / folder / f"NotoSansBengali_{folder}.ttf"
        font = subset.load_font(str(source), options)
        subsetter = subset.Subsetter(options)
        subsetter.populate(unicodes=UNICODES)
        subsetter.subset(font)
        target = OUT / f"NotoSansBengali-{weight}.woff2"
        subset.save_font(font, str(target), options)
        print(f"{weight}: {source.stat().st_size // 1024} KB -> {target.stat().st_size // 1024} KB")
    licence = package / "LICENSE_FONT"
    if licence.exists():
        shutil.copy(licence, OUT / "NotoSansBengali-LICENSE.txt")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(Path(sys.argv[1]))
