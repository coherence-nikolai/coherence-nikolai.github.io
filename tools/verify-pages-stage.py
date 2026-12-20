#!/usr/bin/env python3
"""Verify the disposable Pages copy before upload. No mutations or network."""
import argparse
import hashlib
import json
import runpy
import subprocess
from pathlib import Path
from PIL import Image, ImageChops

parser = argparse.ArgumentParser()
parser.add_argument("--source", type=Path, required=True)
parser.add_argument("--stage", type=Path, required=True)
parser.add_argument("--retired", action="store_true", help="Allow only the approved retirement plan")
args = parser.parse_args()
source, stage = args.source.resolve(), args.stage.resolve()
helpers = runpy.run_path(str(source / "tools/optimise-pages.py"))
metadata, staged_path, rgb_rms = (helpers[k] for k in ("metadata", "staged_path", "rgb_rms"))

MANIFESTS = {
    "tone_comics/ambient/manifest.json",
    "tone_comics/unfabricate/manifest.json",
    "tone_comics/sota-haiku/manifest.json",
    "tone_sovereign/assets/comics/manifest.json",
    "tone_sovereign/comic-editions.json",
}
def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def digest(p):
    with p.open("rb") as f:
        return hashlib.file_digest(f, "sha256").digest()

def read(rel):
    return json.loads((stage / rel).read_text(encoding="utf-8"))

tracked = {p.decode() for p in subprocess.check_output(
    ["git", "-C", str(source), "ls-files", "-z"]).split(b"\0") if p}
published = {p.relative_to(stage).as_posix() for p in stage.rglob("*") if p.is_file()}
removed, replacements = set(), {}
if args.retired:
    retire = runpy.run_path(str(source / "tools/retire-pages-apps.py"))
    removed, replacements = retire["retirement_plan"](tracked)
expected = tracked - removed
require(expected == published, f"Staged URL set changed: missing={expected-published}, extra={published-expected}")
count = 0
for rel in sorted(expected):
    a, b = source / rel, stage / rel
    require(not b.is_symlink(), f"Unexpected symlink: {rel}")
    if rel in replacements:
        require(b.read_bytes() == replacements[rel], f"Unexpected retirement replacement: {rel}")
        continue
    if digest(a) == digest(b):
        continue
    if rel in MANIFESTS:
        continue
    require(rel.startswith(("tone_comics/", "tone_sovereign/assets/comics/"))
            and a.suffix.lower() in (".webp", ".jpg", ".jpeg")
            and a.stat().st_size >= helpers["MIN_BYTES"], f"Unexpected asset change: {rel}")
    require(b.stat().st_size < a.stat().st_size, f"Non-reducing derivative: {rel}")
    with Image.open(a) as original, Image.open(b) as derivative:
        require(original.size == derivative.size and original.format == derivative.format
                and not getattr(original, "is_animated", False)
                and not getattr(derivative, "is_animated", False), f"Image contract changed: {rel}")
        for key in ("icc_profile", "exif"):
            require(original.info.get(key) == derivative.info.get(key), f"Colour/orientation metadata changed: {rel} {key}")
        require(rgb_rms(ImageChops.difference(original.convert("RGB"), derivative.convert("RGB"))) <= 10,
                f"Image difference too large: {rel}")
        if "A" in original.getbands():
            require(not ImageChops.difference(original.getchannel("A"), derivative.convert("RGBA").getchannel("A")).getbbox(),
                    f"Alpha changed: {rel}")
    count += 1

def check_image(path, page):
    actual = metadata(path)
    for k in ("bytes", "width", "height", "sha256"):
        if k in page:
            require(page[k] == actual[k], f"Stale {k} in {path}")
    if "derivativeSha256" in page:
        require(page["derivativeSha256"] == actual["sha256"], f"Stale derivative hash in {path}")

# All old archive URLs and current catalogue pages must still resolve.
for rel in ("tone_comics/manifest.json", "tone_comics/manifest-20260810b.json"):
    for collection in read(rel)["collections"]:
        for comic in collection["comics"]:
            for path in [comic.get("cover"), comic.get("href"), *[p["src"] for p in comic.get("pages", [])]]:
                if path:
                    staged_path(path, (stage / rel).parent, stage)

for rel in sorted(MANIFESTS - {"tone_sovereign/assets/comics/manifest.json", "tone_sovereign/comic-editions.json"}):
    data = read(rel)
    pages = data.get("pages", [])
    if "issues" in data:
        pages = [page for issue in data["issues"] for page in issue.get("pages", [])]
        pages += [issue["cover"] for issue in data["issues"] if isinstance(issue.get("cover"), dict)]
    for page in pages:
        if isinstance(page, dict) and isinstance(page.get("src"), str):
            check_image(staged_path(page["src"], (stage / rel).parent, stage), page)

data = read("tone_sovereign/assets/comics/manifest.json")
for entry in data["entries"]:
    out = entry["output"]
    check_image(staged_path(out["path"], stage / "tone_sovereign", stage), out)
require(sum(entry["output"]["bytes"] for entry in data["entries"]) == data["totals"]["bytes"], "Stale comic total")
for edition in read("tone_sovereign/comic-editions.json")["editions"]:
    paths = [staged_path(p, stage / "tone_sovereign", stage) for p in edition["paths"]]
    require(edition["bytes"] == sum(p.stat().st_size for p in paths), f"Stale edition byte count: {edition['id']}")
    if edition.get("thumbnail"):
        thumb = staged_path(edition["thumbnail"], stage / "tone_sovereign", stage)
        require(edition["thumbnailBytes"] == thumb.stat().st_size, f"Stale thumbnail size: {edition['id']}")
    if edition.get("transcript"):
        staged_path(edition["transcript"], stage / "tone_sovereign", stage)
for pack in read("tone_sovereign/offline-packs.json")["packs"]:
    for file in pack["files"]:
        require(file["bytes"] == staged_path(file["path"], stage / "tone_sovereign", stage).stat().st_size,
                f"Stale offline audio size: {file['path']}")
    require(pack["bytes"] == sum(f["bytes"] for f in pack["files"]), f"Stale offline pack: {pack['id']}")
size = sum((stage / rel).stat().st_size for rel in published)
require(size <= helpers["LIMIT"], f"Staged budget exceeded: {size:,}")
print(f"Verified {len(published):,} staged paths; {count:,} guarded derivatives; {len(removed):,} approved removals; {len(replacements):,} approved replacements; all other assets byte-identical.")
print(f"Manifest references, hashes, byte totals, versioned edition URLs, and offline audio sizes verified.")
print(f"Staged size: {size:,}; headroom: {helpers['LIMIT']-size:,} bytes.")
