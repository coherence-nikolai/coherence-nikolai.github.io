#!/usr/bin/env python3
"""Prepare smaller comic derivatives in a disposable Pages staging directory."""
import argparse
import hashlib
import io
import json
import math
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

LIMIT = 900_000_000
MIN_BYTES = 500_000

def metadata(path):
    with Image.open(path) as im:
        w, h = im.size
    return {"bytes": path.stat().st_size, "width": w, "height": h,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}

def optimize(pair):
    src, dst = pair
    original = src.stat().st_size
    with Image.open(src) as source:
        if getattr(source, "is_animated", False):
            return original, original
        fmt = source.format
        if fmt not in ("JPEG", "WEBP"):
            return original, original
        image = source.convert("RGBA" if "A" in source.getbands() else "RGB")
        if fmt == "JPEG":
            image = image.convert("RGB")
        options = {"quality": 88 if fmt == "WEBP" else 86}
        if fmt == "WEBP":
            options.update(method=4, exact=True)
        else:
            options.update(optimize=True, progressive=True, subsampling=0)
        for key in ("icc_profile", "exif"):
            if source.info.get(key):
                options[key] = source.info[key]
        buf = io.BytesIO()
        image.save(buf, format=fmt, **options)
        data = buf.getvalue()
        if len(data) >= original * 0.95:
            return original, original
        with Image.open(io.BytesIO(data)) as decoded:
            decoded.load()
            if decoded.size != image.size or decoded.format != fmt:
                raise RuntimeError(f"Invalid derivative: {src}")
            # Conservative pixel-error guard; this is not a visual lettering review.
            rms = ImageStat.Stat(ImageChops.difference(
                image.convert("RGB"), decoded.convert("RGB"))).rms
            if math.sqrt(sum(v*v for v in rms)/3) > 10:
                return original, original
            if "A" in image.getbands() and ImageChops.difference(
                    image.getchannel("A"), decoded.convert("RGBA").getchannel("A")).getbbox():
                return original, original
        dst.write_bytes(data)
        return original, len(data)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--stage", type=Path, required=True)
    args = parser.parse_args()
    src, stage = args.source.resolve(), args.stage.resolve()
    if src == stage or stage.is_relative_to(src):
        raise SystemExit("Stage must be a separate directory outside the checkout.")
    roots = ("tone_comics", "tone_sovereign/assets/comics")
    pairs = []
    for root in roots:
        for p in (src / root).rglob("*"):
            if p.is_file() and p.suffix.lower() in (".webp", ".jpg", ".jpeg") and p.stat().st_size >= MIN_BYTES:
                dst = stage / p.relative_to(src)
                if not dst.is_file():
                    raise RuntimeError(f"Missing staged asset: {dst}")
                pairs.append((p, dst))
    before = sum(p.stat().st_size for p in stage.rglob("*") if p.is_file())
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(optimize, pairs))
    changed = {dst.resolve() for (_, dst), (a,b) in zip(pairs,results) if b < a}
    cache = {}
    def info(p):
        p = p.resolve()
        if not p.is_relative_to(stage) or not p.is_file():
            raise RuntimeError(f"Missing or unsafe manifest image: {p}")
        if p not in cache:
            cache[p] = metadata(p)
        return cache[p]
    def resolve_path(value, directory):
        return (stage / value.lstrip("/") if value.startswith("/") else directory / value).resolve()
    def load(path):
        p = stage / path
        return p, json.loads(p.read_text(encoding="utf-8"))
    def save(p, data):
        p.write_text(json.dumps(data, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    # Recalculate derivative-only hashes and byte counts in the staged copy.
    for rel in ("tone_comics/ambient/manifest.json",
                "tone_comics/unfabricate/manifest.json",
                "tone_comics/sota-haiku/manifest.json"):
        p, data = load(rel)
        pages = data.get("pages", [])
        if "issues" in data:
            pages = [page for issue in data["issues"] for page in issue.get("pages", [])]
            # Some issues also store cover metadata separately.
            pages += [issue["cover"] for issue in data["issues"]
                      if isinstance(issue.get("cover"), dict)]
        for page in pages:
            if not isinstance(page, dict) or not isinstance(page.get("src"), str):
                continue
            asset = resolve_path(page["src"], p.parent)
            if asset in changed:
                m = info(asset)
                for key in ("width", "height", "bytes", "sha256"):
                    if key in page:
                        page[key] = m[key]
                if "derivativeSha256" in page:
                    page["derivativeSha256"] = m["sha256"]
        save(p,data)
    p, data = load("tone_sovereign/assets/comics/manifest.json")
    for entry in data["entries"]:
        output = entry["output"]
        asset = resolve_path(output["path"], stage / "tone_sovereign")
        if asset in changed:
            output.update(info(asset))
    data["totals"]["bytes"] = sum(entry["output"]["bytes"] for entry in data["entries"])
    data["derivative"]["deploymentOptimization"] = "Additional web compression in published copy; source files untouched."
    save(p,data)
    p, data = load("tone_sovereign/comic-editions.json")
    for edition in data["editions"]:
        images = [resolve_path(path, p.parent) for path in edition["paths"]]
        if any(path in changed for path in images):
            edition["bytes"] = sum(path.stat().st_size for path in images)
        thumbnail = edition.get("thumbnail")
        if thumbnail:
            path = resolve_path(thumbnail, p.parent)
            if path in changed:
                edition["thumbnailBytes"] = path.stat().st_size
    save(p,data)
    after = sum(p.stat().st_size for p in stage.rglob("*") if p.is_file())
    print(f"Comic candidates: {len(pairs)}; optimised: {len(changed)}")
    print(f"Staged bytes before: {before:,}; after: {after:,}; saved: {before-after:,}")
    summary = Path(__import__("os").environ.get("GITHUB_STEP_SUMMARY", "/dev/null"))
    with summary.open("a", encoding="utf-8") as f:
        f.write(f"## Pages storage optimisation\n\n{len(changed)} images optimised; original dimensions retained.\n\nBefore: {before:,} bytes\n\nAfter: {after:,} bytes\n")
    if after > LIMIT:
        raise SystemExit(f"Staged site exceeds safe 900 MB budget ({after:,} bytes); no deployment performed.")

if __name__ == "__main__":
    main()
