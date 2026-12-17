"""Build the portable Guibian project archive using only Python's standard library."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

HOME = Path(__file__).resolve().parent
SCENE = HOME.parent
WORK = SCENE.parent
ROOT = WORK.parent
OUT = SCENE / "Guibian.zip"
LIMIT = 100 * 1024**2

MEDIA = "index.html TwinBlades.mp4 TwinBlades.jpg TwinBlades.glb TwinBlades-City.glb Guibian.mp4 Swordswoman.mp4 Qingming.glb Qingming-Whole.glb Qingming.blend Qingming-32K.jpg Qingming-4K.zip".split()
INPUTS = "package.json package-lock.json chars.py brush.ttf head.ttf OFL.txt qing.jpg small.jpg".split()
SCENE_FILES = """
    app.js frame.html build.py watch.html film.woff hero.jpg poster.jpg actor.js Traveller.glb cast.js ensemble.js Figures.glb portrait-details.js cast-poster.py cast.jpg qa/duet.mjs qa/master.py qa/player.mjs portraits.js portraits.py portraits.html figures.html
    v1/model.js assemble.py renderer.py engine.js model.js render.js chars.json t.js oars.json
    controls.js traveller.js xia-head.js legend.js legend-poster.py Xiaobai.glb Xiaoqing.glb QingBai.jpg QingBai-full.jpg hero-poster.py reel.js walkground.js bake-paths.js walkmap.json
    file.js exporter.js whole.py river_surface.py qa/check_whole.py blendscene.py check-native.py tourpath.cjs tourrig.py oarwater.py
    opening.jpg full.jpg details.json thumbnails.cjs ruralRefs.cjs buildRefs.cjs
    test.js print.py stitch.cjs paper.cjs album.py film/shots.py
    demo/score.wav demo/score.py demo/produce.sh demo/extract.cjs demo/shot.js
    qa/seams.cjs qa/waterline.js qa/clearance.py qa/verify.py qa/cross.js qa/controls.js qa/walk.sh release/package.py
""".split()
DEMO_SOURCE = set(".js .cjs .mjs .py .cpp .cc .c .h .hpp .sh .txt .md .json .glsl .ass .srt .svg".split())
PRECOMPRESSED = {".mp4", ".zip", ".jpg", ".blend", ".png"}
IGNORE = b"""node_modules/
__pycache__/
*.py[cod]
.venv/
.env
.env.*
.DS_Store
*.blend[0-9]*
/work/next/tests/
/work/next/tiles/
/work/next/album/
/work/next/bundle.js
/work/next/file.cjs
/work/next/test.bundle.js
/work/next/Guibian.zip
/work/next/demo/cache/
"""


def sources() -> dict[str, Path | bytes]:
    # Keep a single copy of the README at the archive root. A freshly extracted
    # tree can rebuild its own archive without a second release/README.md.
    readme = HOME / "README.md"
    if not readme.is_file():
        readme = ROOT / "README.md"
    entries = {"README.md": readme, ".gitignore": IGNORE,
               ".gitattributes": b"* text=auto eol=lf\n*.blend binary\n*.glb binary\n*.mp4 binary\n*.wav binary\n*.jpg binary\n*.zip binary\n*.ttf binary\n*.woff binary\n"}
    files = {WORK / name for name in INPUTS}
    files.update(SCENE / name for name in MEDIA + SCENE_FILES)
    files.update((SCENE / "parts").glob("*.js"))
    files.add(SCENE / "parts/water.glsl")
    files.update(src for src in (SCENE/"sisters").iterdir()
                 if src.is_file() and src.suffix in {".py",".cpp",".js",".sh",".wav",".md"})
    for folder, pattern in (("lotus","*.mp4"),("lotus","*.py"),("lotus","README.md"),
                            ("lotus/frames","*.png"),("lotus/scouts","*.jpg")):
        files.update((SCENE / folder).glob(pattern))
    for row in json.loads((SCENE / "details.json").read_text()):
        part = row["id"]
        for prefix in ("", "render-"):
            files.add(SCENE / "refs" / (prefix + part + ".jpg"))
    # Follow local scene modules without including unrelated scripts or bundles.
    imports = re.compile(r"""(?:\bfrom|\bimport)\s*['"](\./[\w.-]+\.(?:js|mjs|json|glsl))['"]""")
    todo = [SCENE / "app.js", SCENE / "engine.js", SCENE / "render.js"]
    seen = set()
    while todo:
        src = todo.pop()
        if src in seen or not src.is_file():
            continue
        seen.add(src)
        for name in imports.findall(src.read_text(encoding="utf-8")):
            module = SCENE / name
            files.add(module)
            if module.suffix in {".js", ".mjs"}:
                todo.append(module)
    # Demo sources live at the top level. Never recurse into the render cache.
    for file in (SCENE / "demo").iterdir():
        if (file.is_file() and not file.name.startswith(".")
                and (file.suffix in DEMO_SOURCE or file.name == "Makefile")
                and not re.search(r"(?:secret|token|password|credential|\.bundle\.|\.min\.)",
                                  file.name, re.IGNORECASE)):
            files.add(file)
    for file in files:
        entries[file.relative_to(ROOT).as_posix()] = file
    return dict(sorted(entries.items()))


def inspect(entries: dict[str, Path | bytes], dry: bool) -> None:
    missing, total = [], 0
    for name, src in entries.items():
        if isinstance(src, Path):
            if src.resolve() != src:
                raise SystemExit(f"Unsupported symlink: {name}")
            if not src.is_file():
                missing.append(name)
                continue
            size = src.stat().st_size
        else:
            size = len(src)
        if not 0 < size < LIMIT:
            raise SystemExit(f"Empty or over the 100 MiB file limit: {name} ({size:,} bytes)")
        total += size
        if dry:
            print(f"{size:>11,}  {name}")
    print(f"{len(entries) - len(missing)} files + SHA256SUMS, {total / 1024**2:.1f} MiB unpacked")
    if missing:
        message = "Missing: " + ", ".join(missing)
        if dry:
            print(message)
        else:
            raise SystemExit(message)
    if not dry:
        with ZipFile(SCENE / "Qingming-4K.zip") as album:
            if len([n for n in album.namelist() if n.lower().endswith(".jpg")]) != 20:
                raise SystemExit("Expected 20 album plates")
        for name in ("TwinBlades.mp4", "Guibian.mp4", "Swordswoman.mp4"):
            with (SCENE / name).open("rb") as film:
                if film.read(8)[4:] != b"ftyp":
                    raise SystemExit(f"Invalid MP4 header for {name}")


def add(archive: ZipFile, name: str, src: Path | bytes) -> str:
    info = ZipInfo(name)  # Stable timestamps and permissions on every build.
    info.create_system = 3
    info.external_attr = (0o100755 if name.endswith(".sh") else 0o100644) << 16
    info.compress_type = ZIP_STORED if Path(name).suffix in PRECOMPRESSED else ZIP_DEFLATED
    digest = hashlib.sha256()
    with archive.open(info, "w") as dest:
        if isinstance(src, bytes):
            dest.write(src)
            digest.update(src)
        else:
            before = src.stat()
            with src.open("rb") as stream:
                while block := stream.read(1024 * 1024):
                    digest.update(block)
                    dest.write(block)
            after = src.stat()
            if (before.st_mtime_ns, before.st_size) != (after.st_mtime_ns, after.st_size):
                raise SystemExit(f"Changed during packaging: {name}")
    return f"{digest.hexdigest()}  {name}\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="list inputs and sizes without writing a file")
    args = parser.parse_args()
    entries = sources()
    inspect(entries, args.dry_run)
    if args.dry_run:
        return
    with tempfile.TemporaryDirectory(dir=SCENE) as folder:
        staged = Path(folder) / OUT.name
        with ZipFile(staged, "w") as archive:
            sums = "".join(add(archive, name, src) for name, src in entries.items())
            add(archive, "SHA256SUMS", sums.encode("utf-8"))
        with ZipFile(staged) as archive:
            bad = archive.testzip()
            if bad or len(archive.namelist()) != len(entries) + 1:
                raise SystemExit(f"Archive verification failed: {bad!r}")
        os.replace(staged, OUT)
    print(f"Verified {OUT.name} ({OUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
