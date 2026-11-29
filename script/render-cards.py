#!/usr/bin/env python3
"""Write the original card faces and a source app icon."""

from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
CARDS = ROOT / "public" / "assets" / "cards"
ICON = ROOT / "script" / "app-icon.png"

RANKS = [
    ("a", "A"),
    ("2", "2"),
    ("3", "3"),
    ("4", "4"),
    ("5", "5"),
    ("6", "6"),
    ("7", "7"),
    ("8", "8"),
    ("9", "9"),
    ("10", "10"),
    ("j", "J"),
    ("q", "Q"),
    ("k", "K"),
]
SUITS = [
    ("clubs", "♣", "#1c1c1c"),
    ("diamonds", "♦", "#b42318"),
    ("hearts", "♥", "#b42318"),
    ("spades", "♠", "#1c1c1c"),
]


def card_svg(rank: str, symbol: str, color: str) -> str:
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 190">
  <rect x="2" y="2" width="136" height="186" rx="12" fill="#fffdf8" stroke="#241c14" stroke-width="3"/>
  <text x="14" y="32" fill="{color}" font-family="Georgia, serif" font-size="26" font-weight="700">{rank}</text>
  <text x="14" y="56" fill="{color}" font-family="Georgia, serif" font-size="24">{symbol}</text>
  <text x="70" y="118" fill="{color}" font-family="Georgia, serif" font-size="72" text-anchor="middle">{symbol}</text>
  <g transform="translate(140 190) rotate(180)">
    <text x="14" y="32" fill="{color}" font-family="Georgia, serif" font-size="26" font-weight="700">{rank}</text>
    <text x="14" y="56" fill="{color}" font-family="Georgia, serif" font-size="24">{symbol}</text>
  </g>
</svg>
"""


def back_svg() -> str:
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 190">
  <rect width="140" height="190" rx="12" fill="#0c6b45"/>
  <rect x="8" y="8" width="124" height="174" rx="8" fill="none" stroke="#e7c56a" stroke-width="4"/>
  <rect x="16" y="16" width="108" height="158" rx="6" fill="none" stroke="#e7c56a" stroke-width="2"/>
  <circle cx="70" cy="95" r="22" fill="none" stroke="#e7c56a" stroke-width="3"/>
</svg>
"""


def write_png(path: Path, size: int) -> None:
    def pixel(x: int, y: int) -> bytes:
        nx = (x - size / 2) / (size * 0.16)
        ny = (size / 2 - y) / (size * 0.16)
        heart = (nx * nx + ny * ny - 1) ** 3 - nx * nx * ny * ny * ny <= 0
        left = size * 0.28
        right = size * 0.72
        top = size * 0.16
        bottom = size * 0.84
        radius = size * 0.06
        inside = left <= x <= right and top <= y <= bottom
        dx = 0 if left + radius <= x <= right - radius else min(abs(x - (left + radius)), abs(x - (right - radius)))
        dy = 0 if top + radius <= y <= bottom - radius else min(abs(y - (top + radius)), abs(y - (bottom - radius)))
        if dx * dx + dy * dy > radius * radius:
            inside = False
        if heart and inside:
            return bytes((180, 35, 24, 255))
        if inside:
            return bytes((255, 253, 248, 255))
        return bytes((12, 107, 69, 255))

    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixel(x, y))
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n"
    png += chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(bytes(raw), 9))
    png += chunk(b"IEND", b"")
    path.write_bytes(png)


def main() -> None:
    CARDS.mkdir(parents=True, exist_ok=True)
    for suit, symbol, color in SUITS:
        for file_rank, label in RANKS:
            (CARDS / f"{suit}_{file_rank}.svg").write_text(
                card_svg(label, symbol, color),
                encoding="utf-8",
            )
    (CARDS / "back.svg").write_text(back_svg(), encoding="utf-8")
    write_png(ICON, 512)
    print(f"Wrote {len(list(CARDS.glob('*.svg')))} cards and {ICON}")


if __name__ == "__main__":
    main()
