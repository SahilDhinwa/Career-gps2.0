"""Render the published PDFs for the page-turn reader. Requires Poppler and Pillow."""

import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
PDF_DIRECTORY = ROOT / "public" / "e-books" / "pdfs"
READER_DIRECTORY = ROOT / "public" / "e-books" / "reader"
BOOKS = {
    "unspoken-aura": "The Unspoken Aura.pdf",
    "invisible-art": "The Invisible Art of Speaking.pdf",
    "neetu-bhaiya": "Nitu Bhaiya Ke Pohe.pdf",
}

manifest = {}
for slug, filename in BOOKS.items():
    pdf = PDF_DIRECTORY / filename
    text = subprocess.check_output(["pdftotext", str(pdf), "-"], text=True).split("\f")
    output = READER_DIRECTORY / slug
    output.mkdir(parents=True, exist_ok=True)
    pages = []

    with TemporaryDirectory(prefix="atreya-reader-") as scratch:
        prefix = Path(scratch) / "page"
        subprocess.run(["pdftoppm", "-png", "-scale-to", "1680", str(pdf), str(prefix)], check=True)
        images = sorted(Path(scratch).glob("page-*.png"), key=lambda path: int(path.stem.split("-")[-1]))
        if len(text) != len(images) + 1:
            raise ValueError(f"Mismatched image and text page counts for {filename}")

        for index, path in enumerate(images, 1):
            with Image.open(path) as image:
                image.save(output / f"{index}.webp", quality=87, method=6)
                pages.append({"width": image.width, "height": image.height, "text": text[index - 1].strip()})

    manifest[slug] = pages

manifest_file = ROOT / "app" / "e-books" / "reader-pages.json"
manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
