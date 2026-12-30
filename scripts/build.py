from pathlib import Path
import argparse
import subprocess
import tempfile

from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
SIZE = (1536, 2288)


def rebuild(output):
    with Image.open(ROOT / "art/before-sharpening.png") as source:
        if source.mode != "RGBA" or source.size != SIZE:
            raise ValueError("Expected a 1536 x 2288 RGBA source atlas")
        pixels = source.tobytes()
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        for script, result in [("sharpen.cjs", "output-0.85.rgba"),
                               ("outline.cjs", "width-1.05.rgba")]:
            (work / "original.rgba").write_bytes(pixels)
            subprocess.run(["node", ROOT / "scripts" / script, work], check=True)
            pixels = (work / result).read_bytes()
        atlas = Image.frombytes("RGBA", SIZE, pixels)
    output.parent.mkdir(parents=True, exist_ok=True)
    atlas.save(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Rebuild the final Lilith sprite sheet.")
    parser.add_argument("output", nargs="?", type=Path, default=ROOT / "build/spritesheet.png")
    rebuild(parser.parse_args().output)
