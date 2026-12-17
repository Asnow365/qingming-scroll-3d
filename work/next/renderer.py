"""Keep the terrain and player shaders in sync in both scene builds."""
from pathlib import Path


def update_renderer():
    code = Path("engine.js").read_text()
    water = Path("parts/water.glsl")
    if water.is_file():
        a = code.index("uniform sampler2D reflection;")
        b = code.index("`})", a)
        code = code[:a] + water.read_text() + code[b:]
    out = Path("render.js")
    if not out.is_file() or out.read_text() != code:
        out.write_text(code)
