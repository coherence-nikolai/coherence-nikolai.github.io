#!/usr/bin/env python3
"""Remove approved retired payloads from a disposable Pages archive only."""
import argparse
import html
import subprocess
from pathlib import Path

# Keep public entry points, icons referenced by catalogues/PWA manifests, and
# existing redirect/cleanup workers. No original checkout file is removed.
KEEP = {
    "mirrorgate": {
        "index.html", "manifest.webmanifest", "icons/mirrorgate-apple-touch-icon.png",
        "icons/mirrorgate-favicon-32.png", "icons/mirrorgate-icon-192.png",
        "icons/mirrorgate-icon-512.png",
    },
    "harmonic_compass": {"index.html", "manifest.webmanifest", "sw.js"},
    "innerorbit": {"index.html", "favicon.svg", "assets/favicon-BHggJHi1.svg"},
    "hidden_worlds": {"index.html", "app/index.html", "assets/app-icon.png"},
    "northstar": {
        "index.html", "manifest.webmanifest", "sw.js", "icon.svg",
        "brand-mark.svg", "brand-mark-light.svg",
    },
    "pattern": {
        "index.html", "reflection.html", "manifest.webmanifest", "apple-touch-icon.png",
        "icon-192.png", "icon-512.png",
    },
    "spark": {"index.html", "icon.svg", "apple-touch-icon.png", "Font-Licences.txt"},
}

def notice(name, target="/collection/", link="Browse the current apps"):
    name, target, link = map(html.escape, (name, target, link))
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>{name} has retired · Coherence</title>
<style>body{{background:#10241f;color:#f5f3e6;font:1.125rem system-ui;padding:8vw;max-width:42rem;margin:auto}}h1{{font-size:2rem}}a{{color:#e6d2a3}}</style>
</head><body><main><h1>{name} has retired.</h1>
<p>This earlier app is no longer available. Its original source and media have been preserved.</p>
<p><a href="{target}">{link}</a></p><p><a href="/">Coherence home</a></p>
</main></body></html>
""".encode("utf-8")

# Unregister only this obsolete worker and remove only its own legacy caches.
# No localStorage or other app's cache is changed.
COMPASS_WORKER = b"""self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const name of await caches.keys()){
  if(name.startsWith('harmonic-compass-')) await caches.delete(name);
 }
 await self.registration.unregister();
})()));
"""

REPLACE = {
    "harmonic_compass/index.html": notice("Harmonic Compass"),
    "harmonic_compass/sw.js": COMPASS_WORKER,
    "innerorbit/index.html": notice("Inner Orbit", "/toneparadox/", "Explore Tone Paradox"),
    "hidden_worlds/index.html": notice("Hidden Worlds", "/tone_hidden_worlds/", "Explore Tone: Hidden Worlds"),
    "hidden_worlds/app/index.html": notice("Hidden Worlds", "/tone_hidden_worlds/", "Explore Tone: Hidden Worlds"),
}

def tracked_paths(source):
    return {p.decode() for p in subprocess.check_output(
        ["git", "-C", str(source), "ls-files", "-z"]).split(b"\0") if p}

def retirement_plan(tracked):
    keep = {f"{root}/{rel}" for root, paths in KEEP.items() for rel in paths}
    missing = keep - tracked
    if missing or not REPLACE.keys() <= keep:
        raise RuntimeError(f"Retirement keep-list mismatch: {missing}")
    removed = {p for p in tracked if p.partition("/")[0] in KEEP and p not in keep}
    return removed, REPLACE

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, required=True)
    parser.add_argument("--stage", type=Path, required=True)
    args = parser.parse_args()
    source, stage = args.source.resolve(), args.stage.resolve()
    if source == stage or source.is_relative_to(stage) or stage.is_relative_to(source):
        raise SystemExit("Retirement applies only to an independent Pages stage.")
    removed, replacements = retirement_plan(tracked_paths(source))
    for rel in sorted(removed | replacements.keys()):
        p = stage / rel
        if (not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(stage)
                or p.samefile(source / rel)):
            raise RuntimeError(f"Unsafe or missing staged retirement file: {rel}")
    before = sum((stage / p).stat().st_size for p in removed | replacements.keys())
    for rel in sorted(removed):
        (stage / rel).unlink()
    for rel, data in replacements.items():
        (stage / rel).write_bytes(data)
    after = sum(len(data) for data in replacements.values())
    print(f"Retired staged files: {len(removed):,}; replaced entry points/workers: {len(replacements):,}")
    print(f"Retirement savings: {before-after:,} bytes")

if __name__ == "__main__":
    main()
