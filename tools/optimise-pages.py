#!/usr/bin/env python3
"""Prepare smaller comic derivatives in a disposable Pages staging directory."""
import argparse
import hashlib
import io
import json
import math
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from functools import partial
from urllib.parse import urlsplit
from PIL import Image, ImageChops, ImageStat

LIMIT = 900_000_000
MIN_BYTES = 500_000

def metadata(path):
    with Image.open(path) as im:
        w, h = im.size
    return {"bytes": path.stat().st_size, "width": w, "height": h,
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest()}

def rgb_rms(diff):
    return math.sqrt(sum(v*v for v in ImageStat.Stat(diff).rms)/3)


def encode_candidate(source, image, quality, *, local_guard=False):
    fmt = source.format
    options = {"quality": quality}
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
    with Image.open(io.BytesIO(data)) as decoded:
        decoded.load()
        if decoded.size != image.size or decoded.format != fmt:
            raise RuntimeError(f"Invalid derivative: {source.filename}")
        if "A" in image.getbands() and ImageChops.difference(
                image.getchannel("A"), decoded.convert("RGBA").getchannel("A")).getbbox():
            return None
        diff = ImageChops.difference(image.convert("RGB"), decoded.convert("RGB"))
        # Compare both profiles directly to the original, never to a recompressed copy.
        if rgb_rms(diff) > 10:
            return None
        if local_guard:
            # The existing global threshold can hide a small lettering/detail region.
            # Apply it independently to every 256x256 tile for the compact candidate.
            w, h = image.size
            for y in range(0, h, 256):
                for x in range(0, w, 256):
                    if rgb_rms(diff.crop((x, y, min(x+256, w), min(y+256, h)))) > 10:
                        return None
    return data


def optimize(pair, *, compact=False):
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
        standard = encode_candidate(source, image, 88 if fmt == "WEBP" else 86)
        best = standard if standard is not None and len(standard) < original * 0.95 else None
        if compact:
            candidate = encode_candidate(source, image, 78 if fmt == "WEBP" else 74,
                                         local_guard=True)
            # Retain the standard derivative (or original) on a failed guard or
            # when the additional reduction would be less than five percent.
            if candidate is not None and len(candidate) < (len(best) if best else original) * 0.95:
                best = candidate
        if best is None:
            return original, original
        dst.write_bytes(best)
        return original, len(best)


def staged_path(value, directory, stage):
    # URL query/fragment versions are meaningful to the reader, but are not
    # part of the on-disk filename (notably the bilingual THE LOCK editions).
    parsed = urlsplit(value)
    if parsed.scheme or parsed.netloc:
        raise RuntimeError(f"Expected local manifest asset: {value}")
    path = parsed.path
    result = (stage / path.lstrip("/") if path.startswith("/") else directory / path).resolve()
    if not result.is_relative_to(stage) or not result.is_file():
        raise RuntimeError(f"Missing or unsafe manifest asset: {value}")
    return result

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--stage", type=Path, required=True)
    parser.add_argument("--compact", action="store_true",
                        help="Opt in to additional guarded web compression, same URLs and dimensions.")
    args = parser.parse_args()
    src, stage = args.source.resolve(), args.stage.resolve()
    if src == stage or stage.is_relative_to(src) or src.is_relative_to(stage):
        raise SystemExit("Stage must be a separate directory outside the checkout.")
    roots = ("tone_comics", "tone_sovereign/assets/comics")
    pairs = []
    for root in roots:
        for p in (src / root).rglob("*"):
            if p.is_file() and p.suffix.lower() in (".webp", ".jpg", ".jpeg") and p.stat().st_size >= MIN_BYTES:
                dst = stage / p.relative_to(src)
                if not dst.is_file() or not dst.resolve().is_relative_to(stage) or dst.samefile(p):
                    raise RuntimeError(f"Missing staged asset: {dst}")
                pairs.append((p, dst))
    before = sum(p.stat().st_size for p in stage.rglob("*") if p.is_file())
    with ThreadPoolExecutor(max_workers=4) as pool:
        results = list(pool.map(partial(optimize, compact=args.compact), pairs))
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
        return staged_path(value, directory, stage)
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
        edition["bytes"] = sum(path.stat().st_size for path in images)
        thumbnail = edition.get("thumbnail")
        if thumbnail:
            path = resolve_path(thumbnail, p.parent)
            edition["thumbnailBytes"] = path.stat().st_size
    save(p,data)
    after = sum(p.stat().st_size for p in stage.rglob("*") if p.is_file())
    print(f"Profile: {'compact' if args.compact else 'standard'}")
    print(f"Comic candidates: {len(pairs)}; optimised: {len(changed)}")
    print(f"Staged bytes before: {before:,}; after: {after:,}; saved: {before-after:,}")
    print(f"Headroom: {LIMIT-after:,} bytes")
    summary = Path(__import__("os").environ.get("GITHUB_STEP_SUMMARY", "/dev/null"))
    with summary.open("a", encoding="utf-8") as f:
        f.write(f"## Pages storage optimisation\n\n{len(changed)} images optimised; original dimensions retained.\n\nBefore: {before:,} bytes\n\nAfter: {after:,} bytes\n\nHeadroom: {LIMIT-after:,} bytes\n")
    if after > LIMIT:
        raise SystemExit(f"Staged site exceeds safe 900 MB budget ({after:,} bytes); no deployment performed.")

if __name__ == "__main__":
    main()
