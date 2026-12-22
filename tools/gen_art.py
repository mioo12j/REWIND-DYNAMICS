#!/usr/bin/env python3
"""Generate the schematic illustrations in assets/img/art/.

Small self-contained SVGs (no fonts, no scripts). Motion is CSS inside the
SVG and switches off under prefers-reduced-motion.
"""
import math, os, random
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "img", "art"); os.makedirs(OUT, exist_ok=True)

STYLE = ('<style>.l{stroke:#4d9bff;fill:none;stroke-width:1.2}.d{stroke:#8a94a6;fill:none;stroke-width:1;opacity:.35}'
 '.b{stroke:#7fb4ff;fill:none;stroke-width:2}.n{fill:#0b1220;stroke:#4d9bff;stroke-width:1.5}.f{fill:#7fb4ff}'
 '.p{animation:p 3.2s ease-in-out infinite}.q{animation-delay:-1.1s}.r{animation-delay:-2.2s}'
 '.m{stroke-dasharray:6 10;animation:m 1.6s linear infinite}.s{transform-origin:320px 240px;animation:s 9s linear infinite}'
 '@keyframes p{50%{opacity:.25}}@keyframes m{to{stroke-dashoffset:-32}}@keyframes s{to{transform:rotate(360deg)}}'
 '@media(prefers-reduced-motion:reduce){.p,.m,.s{animation:none}}</style>')

def save(name, body):
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">{STYLE}{body}</svg>\n'
    open(os.path.join(OUT, name + ".svg"), "w").write(s)

def line(x1, y1, x2, y2, c="d", extra=""):
    return f'<line class="{c}" x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}"{extra}/>'
def circ(x, y, r, c="n"): return f'<circle class="{c}" cx="{x:.0f}" cy="{y:.0f}" r="{r}"/>'
def rect(x, y, w, h, c="n", rx=4): return f'<rect class="{c}" x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" rx="{rx}"/>'
def drone(x, y, k=1.0):
    a = 34 * k; r = 15 * k; o = ""
    for sx in (-1, 1):
        for sy in (-1, 1):
            o += line(x, y, x + sx * a, y + sy * a * .7, "b") + circ(x + sx * a, y + sy * a * .7, f"{r:.0f}", "l")
    return o + rect(x - 11 * k, y - 9 * k, 22 * k, 18 * k)
def corners(x, y, w, h, t=16):
    o = ""
    for cx, sx in ((x, 1), (x + w, -1)):
        for cy, sy in ((y, 1), (y + h, -1)):
            o += f'<path class="b" d="M{cx + sx*t} {cy}H{cx}V{cy + sy*t}"/>'
    return o

rnd = random.Random(7)

# neural — layered network
cols = [4, 6, 6, 5, 2]; pts = []
for i, n in enumerate(cols):
    pts.append([(80 + i * 120, 240 + (j - (n - 1) / 2) * 66) for j in range(n)])
b = ""
for a, c in zip(pts, pts[1:]):
    for p in a:
        for q in c:
            hot = rnd.random() < .16
            b += line(*p, *q, "l m" if hot else "d")
for i, col in enumerate(pts):
    for j, p in enumerate(col): b += circ(*p, 11) + circ(*p, 4, "f p " + ("", "q", "r")[(i + j) % 3])
save("neural", b)

# detect — frame with tracked objects
b = "".join(line(40, y, 600, y) for y in range(80, 441, 60)) + "".join(line(x, 40, x, 440) for x in range(80, 601, 80))
b += '<path class="d" style="opacity:.8" d="M40 330 130 250 210 300 320 190 430 290 510 230 600 310"/>'
for x, y, w, h, c in ((120, 100, 120, 84, ""), (300, 90, 170, 120, "q"), (430, 300, 110, 80, "r")):
    b += corners(x, y, w, h) + circ(x + w / 2, y + h / 2, 4, "f p " + c) + rect(x, y - 16, w * .5, 8, "f", 1).replace("/>", ' opacity=".55"/>')
b += '<path class="l m" d="M180 142 385 150 485 340"/>'
save("detect", b)

# swarm — cooperating platforms
P = [(320, 120), (170, 200), (470, 200), (240, 320), (400, 320), (90, 340), (550, 340)]
b = ""
for i, p in enumerate(P):
    for q in P[i + 1:]:
        if math.dist(p, q) < 235: b += line(*p, *q, "l m")
b += "".join(drone(x, y, .72 if i else 1.05) for i, (x, y) in enumerate(P))
save("swarm", b)

# radar — sweep and contacts
b = "".join(circ(320, 240, r, "d" if r < 210 else "l") for r in (55, 105, 155, 210)) + line(110, 240, 530, 240) + line(320, 30, 320, 450)
b += '<path class="s" d="M320 240 320 30A210 210 0 0 1 468 92Z" fill="#2f7bff" opacity=".22"/>'
for i, (x, y) in enumerate(((390, 150), (235, 190), (420, 310), (270, 345))): b += circ(x, y, 5, "f p " + ("", "q", "r")[i % 3]) + circ(x, y, 13, "l")
save("radar", b)

# path — planned route over terrain
b = ""
for k in range(7):
    d = "M20 %d" % (110 + k * 50)
    for x in range(60, 641, 40): d += " L%d %d" % (x, 110 + k * 50 + 26 * math.sin(x / 70 + k * .9) + 12 * math.sin(x / 31 + k))
    b += f'<path class="d" d="{d}"/>'
W = [(70, 390), (190, 290), (310, 330), (420, 190), (560, 110)]
b += '<path class="d" style="opacity:.7" stroke-dasharray="3 7" d="M190 290 270 180 420 190"/>'
b += '<path class="b m" d="M' + " ".join("%d %d" % p for p in W) + '"/>'
b += "".join(circ(*p, 9) + circ(*p, 3, "f") for p in W[:-1]) + circ(560, 110, 26, "l p") + circ(560, 110, 14, "l") + circ(560, 110, 4, "f")
save("path", b)

# loop — sense, decide, act, review
b = circ(320, 240, 150, "d") + '<circle class="b m" cx="320" cy="240" r="150" />' + circ(320, 240, 92, "d")
for i in range(4):
    a = math.radians(-90 + 90 * i); x, y = 320 + 150 * math.cos(a), 240 + 150 * math.sin(a)
    b += circ(x, y, 30) + circ(x, y, 8, "f p " + ("", "q", "r", "")[i]) + line(320 + 40 * math.cos(a), 240 + 40 * math.sin(a), 320 + 116 * math.cos(a), 240 + 116 * math.sin(a))
b += circ(320, 240, 38) + '<path class="b" d="M334 224 318 240 334 256M318 224 302 240 318 256"/>'
save("loop", b)

# drone — platform schematic
b = circ(320, 240, 200, "d") + line(60, 240, 580, 240) + line(320, 30, 320, 450)
for sx in (-1, 1):
    for sy in (-1, 1):
        x, y = 320 + sx * 140, 240 + sy * 105
        b += line(320 + sx * 34, 240 + sy * 26, x, y, "b") + circ(x, y, 54, "l") + circ(x, y, 46, "d") + circ(x, y, 9)
        b += f'<path class="b p" d="M{x-40} {y}H{x+40}"/>'
b += rect(274, 200, 92, 80, "n", 12) + circ(320, 240, 20, "l") + circ(320, 240, 7, "f p") + corners(250, 180, 140, 120)
save("drone", b)

# layers — software stack
b = ""
for i, y in enumerate((330, 260, 190, 120)):
    b += f'<path d="M320 {y-60} 540 {y+15} 320 {y+90} 100 {y+15}Z" fill="#0b1220" fill-opacity=".82" class="{"b" if i == 3 else "l"}" style="fill:#0b1220"/>'
    b += circ(540, y + 15, 4, "f p " + ("", "q", "r", "")[i]) + circ(100, y + 15, 4, "f")
b += '<path class="b m" d="M320 60V120M320 120 420 135M320 120 220 135"/>' + circ(320, 135, 12) + circ(320, 135, 4, "f p")
save("layers", b)

# team — operator and machines
b = circ(150, 175, 42) + '<path class="b" d="M75 330c0-62 34-92 75-92s75 30 75 92Z"/>' + line(75, 330, 225, 330, "b")
for i, y in enumerate((120, 240, 360)):
    b += f'<path class="l m" d="M232 262C320 262 340 {y} 420 {y}"/><path class="d" d="M420 {y+10}C340 {y+10} 320 280 232 280"/>' + drone(490, y, .95)
b += circ(232, 270, 7, "f p")
save("team", b)

# chip — edge compute
b = ""
for i in range(8):
    o = 135 + i * 30
    b += line(320 - 240 + o - 15, 40, 320 - 240 + o - 15, 120, "l m" if i % 3 == 0 else "d") + line(o + 65, 360, o + 65, 440, "l m" if i % 3 == 1 else "d")
    b += line(80, o, 200, o, "l m" if i % 3 == 2 else "d") + line(440, o, 560, o, "l m" if i % 3 == 0 else "d")
b += rect(200, 120, 240, 240, "n", 10) + rect(240, 160, 160, 160, "l", 6)
for r in range(4):
    for c in range(4): b += rect(254 + c * 34, 174 + r * 34, 28, 28, "f p " + ("", "q", "r")[(r * 2 + c) % 3], 3).replace("/>", ' fill-opacity=".45"/>')
save("chip", b)

# scan — simulated scene, synthetic variants
b = ""
for i in range(3):
    x, y = 60 + i * 85, 60 + i * 55
    b += rect(x, y, 350, 240, "n", 6)
    b += f'<path class="{"b" if i == 2 else "d"}" d="M{x+20} {y+190} {x+100} {y+100} {x+160} {y+160} {x+230} {y+80} {x+330} {y+190}Z"/>' + circ(x + 280, y + 55, 17, "l")
b += corners(320, 225, 130, 110) + circ(385, 280, 5, "f p")
save("scene", b)
print("art written:", len(os.listdir(OUT)))
