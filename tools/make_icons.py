"""Genera le icone dell'app (PNG per Android/Windows e SVG per il browser).

Uso: python tools/make_icons.py   (richiede Pillow)
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "icons"
BG = (20, 22, 26)
PANEL = (30, 34, 41)
CYAN = (76, 194, 224)
BLUE = (106, 166, 255)


def draw_icon(size: int, maskable: bool) -> Image.Image:
    s = 4  # supersampling per bordi morbidi
    S = size * s
    img = Image.new("RGB" if maskable else "RGBA", (S, S), BG if maskable else (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pad = 0 if maskable else int(S * 0.04)
    if not maskable:
        d.rounded_rectangle([pad, pad, S - pad, S - pad], radius=int(S * 0.22), fill=BG)
    safe = 0.62 if maskable else 0.74  # zona sicura per le icone "maskable"
    box = S * safe
    x0 = (S - box) / 2
    y0 = (S - box) / 2
    # finestra di terminale
    d.rounded_rectangle([x0, y0, x0 + box, y0 + box * 0.86], radius=int(box * 0.12), fill=PANEL)
    w = max(2, int(box * 0.085))
    # simbolo ">"
    cx, cy = x0 + box * 0.30, y0 + box * 0.43
    arm = box * 0.16
    d.line([(cx - arm * 0.6, cy - arm), (cx + arm * 0.6, cy), (cx - arm * 0.6, cy + arm)], fill=CYAN, width=w, joint="curve")
    for px, py in [(cx - arm * 0.6, cy - arm), (cx + arm * 0.6, cy), (cx - arm * 0.6, cy + arm)]:
        d.ellipse([px - w / 2, py - w / 2, px + w / 2, py + w / 2], fill=CYAN)
    # cursore "_"
    ux0, ux1, uy = x0 + box * 0.50, x0 + box * 0.74, y0 + box * 0.60
    d.line([(ux0, uy), (ux1, uy)], fill=BLUE, width=w)
    for px in (ux0, ux1):
        d.ellipse([px - w / 2, uy - w / 2, px + w / 2, uy + w / 2], fill=BLUE)
    return img.resize((size, size), Image.LANCZOS)


SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#14161a"/>
  <rect x="9" y="11" width="46" height="40" rx="6" fill="#1e2229"/>
  <path d="M20 22.5l8 8.5-8 8.5" fill="none" stroke="#4cc2e0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M33 39.5h12" fill="none" stroke="#6aa6ff" stroke-width="5" stroke-linecap="round"/>
</svg>
"""


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    draw_icon(192, False).save(OUT / "icon-192.png")
    draw_icon(512, False).save(OUT / "icon-512.png")
    draw_icon(512, True).save(OUT / "maskable-512.png")
    (OUT / "favicon.svg").write_text(SVG, encoding="utf-8")
    print("Icone create in", OUT)


if __name__ == "__main__":
    main()
