"""Try the edge-font idea on grids bigger than 4x4.

Each kanji is rendered with a Gothic system font. Its horizontal and vertical strokes are
found and fitted onto an N x N lattice the way font hinting does it: every stroke gets its
own lattice line unless there are too few lines, and the whole glyph is warped so those
strokes land exactly on their lines. The strokes that are left (slants, hooks, dots) are
covered with lattice edges: h, v, d1, d2 as in the app, optionally 1:2 slants, or straight
segments between any two lattice points (stored split at the lattice points they pass).

  python tools/grid_experiment.py sheet 量職鬱 --sizes 8 12 --out data/ai/grid/sheet.png
  python tools/grid_experiment.py sheet 人永心 --sizes 6 8 12 --modes unit half any
  python tools/grid_experiment.py scan --sizes 4 6 8 10 12

Nothing here talks to the server. Output goes to data/ai/grid, which git ignores.
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parent.parent
WORK = ROOT / "data" / "ai"
FONT = Path("C:/Windows/Fonts/BIZ-UDGothicR.ttc")
# Dense jouyou kanji outside the six school grades, to stress the grid beyond what the app lists.
DENSE_JOYO = "鬱響驚曇艦鑑襲魔籍繊譲醸騰闘鶏顧懲覇露麗齢壌嬢錠縛繕藩癖簿翻膨謄鍛濯曖嚇顎璽韻鎖襟懇擬犠璧"
TEST_CHARS = "人永必心女書量曜職識謝樹衛機議愛響驚曇艦襲鬱"
SLANTS = {  # id prefix -> (dx, dy) from the edge's anchor point to its far end, and the x offset of the start
    "h": ((1, 0), 0), "v": ((0, 1), 0), "d1": ((1, 1), 0), "d2": ((-1, 1), 1),
    "s1": ((1, 2), 0), "s2": ((-1, 2), 1), "t1": ((2, 1), 0), "t2": ((-2, 1), 2),
}


def render(char, size):
    font = ImageFont.truetype(str(FONT), int(size * 0.86))
    image = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(image)
    box = draw.textbbox((0, 0), char, font=font)
    draw.text(((size - (box[2] - box[0])) / 2 - box[0], (size - (box[3] - box[1])) / 2 - box[1]),
              char, fill=255, font=font)
    return np.array(image) > 127


def thin(ink):
    """Zhang-Suen thinning: one-pixel centre lines."""
    img = np.pad(ink.astype(np.uint8), 1)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            p2, p3, p4 = img[:-2, 1:-1], img[:-2, 2:], img[1:-1, 2:]
            p5, p6, p7 = img[2:, 2:], img[2:, 1:-1], img[2:, :-2]
            p8, p9 = img[1:-1, :-2], img[:-2, :-2]
            ring = [p2, p3, p4, p5, p6, p7, p8, p9, p2]
            count = sum(n.astype(int) for n in ring[:8])
            turns = sum(((ring[i] == 0) & (ring[i + 1] == 1)).astype(int) for i in range(8))
            if step == 0:
                c, d = p2 * p4 * p6, p4 * p6 * p8
            else:
                c, d = p2 * p4 * p8, p2 * p6 * p8
            centre = img[1:-1, 1:-1]
            remove = (centre == 1) & (count >= 2) & (count <= 6) & (turns == 1) & (c == 0) & (d == 0)
            if remove.any():
                centre[remove] = 0
                changed = True
    return img[1:-1, 1:-1].astype(bool)


class Glyph:
    """A rendered kanji with its straight strokes found."""

    def __init__(self, char, size=512, skeleton=True):
        self.char, self.size = char, size
        self.ink = render(char, size)
        self.skeleton = thin(self.ink) if skeleton else None
        dist = ndimage.distance_transform_edt(self.ink)
        core = self.skeleton if skeleton else (dist >= ndimage.maximum_filter(dist, 3)) & self.ink
        self.width = 2 * float(np.median(dist[core])) if core.any() else size / 40
        self.h_mask, self.h = self.straight("h")
        self.v_mask, self.v = self.straight("v")

    def straight(self, axis):
        w = self.width
        length = max(3, int(round(2.2 * w)))
        shape = (1, length) if axis == "h" else (length, 1)
        mask = ndimage.binary_opening(self.ink, structure=np.ones(shape, bool))
        labels, _ = ndimage.label(mask)
        found, keep = [], np.zeros_like(mask)
        for index, box in enumerate(ndimage.find_objects(labels), 1):
            ys, xs = np.nonzero(labels[box] == index)
            ys, xs = ys + box[0].start, xs + box[1].start
            along, across = (xs, ys) if axis == "h" else (ys, xs)
            span = along.max() + 1 - along.min()
            thick = len(xs) / span
            # Junction blobs pass the opening too; real strokes are long and about one stroke thick.
            if span < 2.8 * w or thick > 1.7 * w:
                continue
            # A steep slant (the dots of 心) also survives a vertical opening; a straight stroke does not drift.
            drift = abs(np.polyfit(along, across, 1)[0]) * span if span > 1 else 0
            if drift > 0.45 * w:
                continue
            keep[ys, xs] = True
            found.append({"pos": float(across.mean()), "lo": float(along.min() + w / 2),
                          "hi": float(along.max() + 1 - w / 2)})
        return keep, found


FRAME = {}


def frame(size):
    """Centre-line extent of a full box, so every glyph is fitted to the same square."""
    if size not in FRAME:
        g = Glyph("国", size)
        ys, xs = np.nonzero(g.skeleton)
        FRAME[size] = (float(min(xs.min(), ys.min())), float(max(xs.max(), ys.max())))
    return FRAME[size]


def fit_axis(items, n, lo, hi, penalty=1000.0):
    """Give each stroke a lattice line 0..n. Strokes that overlap along the other axis may not
    share a line unless there are too few lines; among those choices, move strokes the least.
    Returns (line per item, knots for the warp, number of overlapping pairs forced together)."""
    order = sorted(range(len(items)), key=lambda i: items[i]["pos"])
    target = [(items[i]["pos"] - lo) / (hi - lo) * n for i in order]

    def overlap(a, b):
        A, B = items[order[a]], items[order[b]]
        return min(A["hi"], B["hi"]) - max(A["lo"], B["lo"]) > 0

    k = len(order)
    if k == 0:
        return {}, [], 0
    clash = [[0] * k for _ in range(k)]
    for a in range(k):
        for b in range(a + 1, k):
            clash[a][b] = 1 if overlap(a, b) else 0
    # best[i][l]: cost of placing the first i strokes with the last group on line l.
    inf = float("inf")
    best = [[inf] * (n + 1) for _ in range(k + 1)]
    back = [[None] * (n + 1) for _ in range(k + 1)]
    for i in range(1, k + 1):
        for j in range(i):  # group = strokes j..i-1
            clashes = sum(clash[a][b] for a in range(j, i) for b in range(a + 1, i))
            for line in range(n + 1):
                move = sum((line - target[t]) ** 2 for t in range(j, i))
                cost = move + penalty * clashes
                if j == 0:
                    prev, arg = 0.0, None
                else:
                    prev, arg = inf, None
                    for p in range(line):
                        if best[j][p] < prev:
                            prev, arg = best[j][p], p
                if prev + cost < best[i][line]:
                    best[i][line] = prev + cost
                    back[i][line] = (j, arg)
    line = min(range(n + 1), key=lambda l: best[k][l])
    groups, i = [], k
    while i > 0:
        j, prev = back[i][line]
        groups.append((j, i, line))
        i, line = j, prev
    groups.reverse()
    lines, knots, forced = {}, [], 0
    for j, i, line in groups:
        for t in range(j, i):
            lines[order[t]] = line
        knots.append((float(np.mean([items[order[t]]["pos"] for t in range(j, i)])), float(line)))
        forced += sum(clash[a][b] for a in range(j, i) for b in range(a + 1, i))
    return lines, knots, forced


def warp(knots, n, lo, hi):
    scale = n / (hi - lo)
    if not knots:
        return lambda v: np.clip((np.asarray(v, float) - lo) * scale, 0, n)
    xs = np.array([k[0] for k in knots])
    ys = np.array([k[1] for k in knots])

    def f(v):
        v = np.asarray(v, float)
        out = np.interp(v, xs, ys)
        out = np.where(v < xs[0], ys[0] - (xs[0] - v) * scale, out)
        out = np.where(v > xs[-1], ys[-1] + (v - xs[-1]) * scale, out)
        return np.clip(out, 0, n)
    return f


def candidate_edges(n, slants):
    edges = []
    for kind in ["h", "v", "d1", "d2"] + (["s1", "s2", "t1", "t2"] if slants else []):
        (dx, dy), off = SLANTS[kind]
        for y in range(n + 1):
            for x in range(n + 1):
                x0, y0 = x + off, y
                x1, y1 = x0 + dx, y0 + dy
                if min(x0, x1) >= 0 and max(x0, x1) <= n and y1 <= n:
                    edges.append((f"{kind}-{x}-{y}", x0, y0, x1, y1))
    return edges


def edge_line(edge_id):
    if edge_id.startswith("p-"):
        return tuple(int(v) for v in edge_id.split("-")[1:])
    kind, x, y = edge_id.split("-")
    (dx, dy), off = SLANTS[kind]
    x0, y0 = int(x) + off, int(y)
    return x0, y0, x0 + dx, y0 + dy


def skeleton_paths(mask, min_pixels):
    """Split a one-pixel skeleton into simple paths, longest first."""
    pixels = set(zip(*[a.tolist() for a in np.nonzero(mask.T)]))  # (x, y)
    steps = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]

    def bfs(start, allowed):
        prev, queue, last = {start: None}, [start], start
        for node in queue:
            last = node
            for dx, dy in steps:
                nxt = (node[0] + dx, node[1] + dy)
                if nxt in allowed and nxt not in prev:
                    prev[nxt] = node
                    queue.append(nxt)
        return last, prev

    found = []
    while pixels:
        seed = next(iter(pixels))
        far, _ = bfs(seed, pixels)
        other, prev = bfs(far, pixels)
        path, node = [], other
        while node is not None:
            path.append(node)
            node = prev[node]
        component = set(prev)
        if len(path) >= min_pixels:
            found.append(np.array(path, float))
            # Drop the path and the pixels right beside it; branches further out become paths of their own.
            near = cKDTree(np.array(path)).query(np.array(list(component)), distance_upper_bound=2.5)[0]
            rest = {pix for pix, d in zip(component, near) if np.isinf(d)}
            pixels -= component
            pixels |= rest
        else:
            pixels -= component
    found.sort(key=len, reverse=True)
    return found


def move_id(a, b):
    """Edge id for a lattice move from point a to point b."""
    (x0, y0), (x1, y1) = a, b
    dx, dy = x1 - x0, y1 - y0
    x, y = min(x0, x1), min(y0, y1)
    same = dx * dy > 0
    kind = {(1, 0): "h", (0, 1): "v", (1, 1): "d1" if same else "d2",
            (1, 2): "s1" if same else "s2", (2, 1): "t1" if same else "t2"}[(abs(dx), abs(dy))]
    return f"{kind}-{x}-{y}"


def segment_ids(a, b):
    """A straight segment between two lattice points, split at every lattice point it passes,
    so the same line always gets the same pieces. Pieces the app or the 1:2 set can name keep that name."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    g = math.gcd(abs(dx), abs(dy))
    sx, sy = dx // g, dy // g
    ids = []
    for i in range(g):
        p0 = (a[0] + sx * i, a[1] + sy * i)
        p1 = (p0[0] + sx, p0[1] + sy)
        if (abs(sx), abs(sy)) in ((1, 0), (0, 1), (1, 1), (1, 2), (2, 1)):
            ids.append(move_id(p0, p1))
        else:
            (x0, y0), (x1, y1) = sorted((p0, p1))
            ids.append(f"p-{x0}-{y0}-{x1}-{y1}")
    return ids


def lattice_path(pts, n, mode, joints, attached):
    """Cheapest connected lattice path that follows the polyline pts (grid units)."""
    length = float(np.sum(np.linalg.norm(np.diff(pts, axis=0), axis=1)))
    if length < 0.35:
        return []
    # Resample densely so distances to the curve are smooth.
    dense = [pts[0]]
    for a, b in zip(pts[:-1], pts[1:]):
        k = max(1, int(np.linalg.norm(b - a) / 0.05))
        dense += [a + (b - a) * t for t in np.linspace(1 / k, 1, k)]
    dense = np.array(dense)
    tree = cKDTree(dense)
    span = max(1, int(0.4 / 0.05))
    ahead = dense[np.minimum(np.arange(len(dense)) + span, len(dense) - 1)]
    behind = dense[np.maximum(np.arange(len(dense)) - span, 0)]
    tangent = np.degrees(np.arctan2(ahead[:, 1] - behind[:, 1], ahead[:, 0] - behind[:, 0])) % 180

    def endpoint(p, joined):
        # An end that met another stroke snaps to a point already drawn; a free end stays free.
        best, choice = None, None
        for x in range(max(0, int(p[0]) - 1), min(n, int(p[0]) + 2) + 1):
            for y in range(max(0, int(p[1]) - 1), min(n, int(p[1]) + 2) + 1):
                d = math.hypot(x - p[0], y - p[1])
                score = d - (0.6 if joined and (x, y) in joints and d < 1.2 else 0)
                if best is None or score < best:
                    best, choice = score, (x, y)
        return choice

    start, goal = endpoint(pts[0], attached[0]), endpoint(pts[-1], attached[1])
    if start == goal:
        # Shorter than a cell (a dot or a hook): the single edge that sits best on it.
        mid, direction = pts[len(pts) // 2], pts[-1] - pts[0]
        angle = math.degrees(math.atan2(direction[1], direction[0])) % 180
        best, choice = None, None
        for edge_id, x0, y0, x1, y1 in candidate_edges(n, mode != "unit"):
            centre = np.array([(x0 + x1) / 2, (y0 + y1) / 2])
            turn = abs((math.degrees(math.atan2(y1 - y0, x1 - x0)) % 180 - angle + 90) % 180 - 90)
            score = np.linalg.norm(centre - mid) + turn / 60
            if best is None or score < best:
                best, choice = score, edge_id
        return [choice]
    moves = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)]
    if mode == "half":
        moves += [(sx * a, sy * b) for a, b in ((1, 2), (2, 1)) for sx in (1, -1) for sy in (1, -1)]
    if mode == "any":
        reach = max(2, n // 2)
        moves = [(dx, dy) for dx in range(-reach, reach + 1) for dy in range(-reach, reach + 1) if dx or dy]
    # Price every move near the curve in one batch, then run Dijkstra on those prices.
    lo = np.maximum(np.floor(dense.min(axis=0)) - 2, 0).astype(int)
    hi = np.minimum(np.ceil(dense.max(axis=0)) + 2, n).astype(int)
    nodes = [(x, y) for x in range(lo[0], hi[0] + 1) for y in range(lo[1], hi[1] + 1)]
    pairs = [(a, (a[0] + dx, a[1] + dy), dx, dy) for a in nodes for dx, dy in moves
             if lo[0] <= a[0] + dx <= hi[0] and lo[1] <= a[1] + dy <= hi[1]]
    ts = np.linspace(1 / 16, 1, 16) if mode == "any" else np.array([0.25, 0.5, 0.75, 1.0])
    a_xy = np.array([a for a, _, _, _ in pairs], float)
    d_xy = np.array([(dx, dy) for _, _, dx, dy in pairs], float)
    samples = a_xy[:, None, :] + d_xy[:, None, :] * ts[None, :, None]
    off, near = tree.query(samples.reshape(-1, 2))
    off, near = off.reshape(len(pairs), len(ts)), near.reshape(len(pairs), len(ts))
    heading = np.degrees(np.arctan2(d_xy[:, 1], d_xy[:, 0])) % 180
    # Follow the curve's direction too, so a shallow sweep becomes slants, not stairs.
    turn = np.abs((tangent[near] - heading[:, None] + 90) % 180 - 90)
    price = np.hypot(d_xy[:, 0], d_xy[:, 1]) * ((off ** 2).mean(axis=1) * 6 + 0.05 + 0.25 * ((turn / 45) ** 2).mean(axis=1))
    if mode == "any":
        price = price + 0.15  # every corner costs a little, so a sweep becomes a few long segments
    out = {}
    for (a, b, _, _), cost in zip(pairs, price):
        out.setdefault(a, []).append((b, float(cost)))
    import heapq
    dist, prev, heap = {start: 0.0}, {}, [(0.0, start)]
    while heap:
        cost, node = heapq.heappop(heap)
        if node == goal:
            break
        if cost > dist[node]:
            continue
        for nxt, step in out.get(node, []):
            if cost + step < dist.get(nxt, float("inf")):
                dist[nxt], prev[nxt] = cost + step, node
                heapq.heappush(heap, (cost + step, nxt))
    if goal not in prev:
        return []
    route, node = [], goal
    while node != start:
        route += segment_ids(prev[node], node)
        node = prev[node]
    return route


def fit(glyph, n, mode="unit"):
    """Edges for one glyph on an n x n grid, and how many overlapping straight strokes had to merge."""
    lo, hi = frame(glyph.size)
    h_lines, h_knots, h_forced = fit_axis(glyph.h, n, lo, hi)
    v_lines, v_knots, v_forced = fit_axis(glyph.v, n, lo, hi)
    fx, fy = warp(v_knots, n, lo, hi), warp(h_knots, n, lo, hi)
    edges = set()

    def run(a, b):
        a, b = sorted((float(a), float(b)))
        start, end = int(round(a)), int(round(b))
        if end <= start:  # shorter than a cell: one edge around its middle
            start = min(n - 1, max(0, int(math.floor((a + b) / 2))))
            end = start + 1
        return range(start, end)

    for index, stroke in enumerate(glyph.h):
        for x in run(fx(stroke["lo"]), fx(stroke["hi"])):
            edges.add(f"h-{x}-{h_lines[index]}")
    for index, stroke in enumerate(glyph.v):
        for y in run(fy(stroke["lo"]), fy(stroke["hi"])):
            edges.add(f"v-{v_lines[index]}-{y}")

    # Everything that is not a straight stroke (slants, curves, hooks, dots): follow each centre
    # line and draw it as a connected path on the lattice, longest first, so later ones can join it.
    straight = ndimage.binary_dilation(glyph.h_mask | glyph.v_mask, iterations=max(1, int(glyph.width * 0.35)))
    joints = {p for e in edges for p in (edge_line(e)[:2], edge_line(e)[2:])}
    # Where a slant was cut off at a straight stroke, reconnect it to that stroke's centre line.
    core = np.argwhere((glyph.skeleton & (glyph.h_mask | glyph.v_mask)).T)
    core_tree = cKDTree(core) if len(core) else None
    touching = ndimage.binary_dilation(straight, iterations=3)
    for path in skeleton_paths(glyph.skeleton & ~straight, min_pixels=max(3, int(glyph.width * 0.6))):
        attached = []
        if core_tree is not None:
            for end in (0, -1):
                x, y = int(path[end][0]), int(path[end][1])
                attached.append(bool(touching[y, x]))
                if touching[y, x]:
                    q = core[core_tree.query(path[end])[1]].astype(float)
                    path = np.vstack([q[None], path]) if end == 0 else np.vstack([path, q[None]])
        pts = np.stack([fx(path[:, 0]), fy(path[:, 1])], axis=1)
        for edge_id in lattice_path(pts, n, mode, joints, attached or [False, False]):
            edges.add(edge_id)
            x0, y0, x1, y1 = edge_line(edge_id)
            joints |= {(x0, y0), (x1, y1)}
    return sorted(edges), h_forced + v_forced


# --- drawing ------------------------------------------------------------------

def draw_panel(draw, left, top, box, n, edges, label=None, font=None, line=4):
    cell = box / n
    for i in range(n + 1):
        draw.line([left, top + i * cell, left + box, top + i * cell], fill=(232, 232, 232), width=1)
        draw.line([left + i * cell, top, left + i * cell, top + box], fill=(232, 232, 232), width=1)
    for edge_id in edges:
        x0, y0, x1, y1 = edge_line(edge_id)
        draw.line([left + x0 * cell, top + y0 * cell, left + x1 * cell, top + y1 * cell], fill=(20, 20, 20), width=line)
    for edge_id in edges:  # round joints
        x0, y0, x1, y1 = edge_line(edge_id)
        for px, py in ((x0, y0), (x1, y1)):
            r = line / 2
            draw.ellipse([left + px * cell - r, top + py * cell - r, left + px * cell + r, top + py * cell + r], fill=(20, 20, 20))
    if label:
        draw.text((left, top + box + 4), label, fill=(110, 110, 110), font=font)


def label_font(size):
    for name in ("YuGothM.ttc", "meiryo.ttc", "msgothic.ttc"):
        path = Path("C:/Windows/Fonts") / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def cmd_sheet(args):
    project = json.loads((WORK / "project.json").read_text(encoding="utf-8")) if (WORK / "project.json").exists() else {"glyphs": []}
    finished = {g["char"]: g["activeEdges"] for g in project["glyphs"] if g["activeEdges"]}
    chars = "".join(args.chars) or TEST_CHARS
    names = {"unit": "", "half": "＋1:2斜め", "any": " 任意の点"}
    columns = [("4×4（今）", None)] + [(f"{n}×{n}{names[mode]}", (n, mode)) for mode in args.modes for n in args.sizes]
    box, pad, label_h, ref = 150, 22, 26, 150
    per_row = max(1, args.per_row)
    block_w = ref + pad + len(columns) * (box + pad)
    rows = math.ceil(len(chars) / per_row)
    width = per_row * block_w + (per_row - 1) * pad * 2 + pad * 2
    height = rows * (box + label_h + pad) + pad + 30
    sheet = Image.new("RGB", (width, height), "white")
    draw = ImageDraw.Draw(sheet)
    small, big = label_font(16), ImageFont.truetype(str(FONT), int(ref * 0.86))
    header = "元の字（BIZ UDゴシック） / " + " / ".join(name for name, _ in columns) + "   数字は重ねるしかなかった横線・縦線の組の数"
    draw.text((pad, 6), header, fill=(90, 90, 90), font=small)
    report = {}
    for index, char in enumerate(chars):
        row, col = divmod(index, per_row)
        left = pad + col * (block_w + pad * 2)
        top = 30 + pad + row * (box + label_h + pad)
        g = Glyph(char)
        tb = draw.textbbox((0, 0), char, font=big)
        draw.text((left + (ref - (tb[2] - tb[0])) / 2 - tb[0], top + (box - (tb[3] - tb[1])) / 2 - tb[1]), char, fill=(150, 150, 150), font=big)
        x = left + ref + pad
        report[char] = {}
        for name, spec in columns:
            if spec is None:
                edges = finished.get(char)
                if edges:
                    draw_panel(draw, x, top, box, 4, edges, "4×4", small, line=6)
                else:
                    draw.text((x + 40, top + box / 2 - 8), "未完成", fill=(170, 170, 170), font=small)
            else:
                n, mode = spec
                edges, forced = fit(g, n, mode)
                report[char][name] = {"edges": edges, "merged": forced}
                draw_panel(draw, x, top, box, n, edges, f"{name}" + (f"  重なり{forced}" if forced else ""), small,
                           line=max(3, round(box / n * 0.22)))
            x += box + pad
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    out.with_suffix(".json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {out} ({len(chars)} characters)")


def school_kanji():
    source = (ROOT / "app.js").read_text(encoding="utf-8")
    return "".join(chars for _, chars in re.findall(r'^\s+(\d): splitGraphemes\("([^"]+)"\)', source, re.M))


def cmd_scan(args):
    chars = "".join(args.chars) or (school_kanji() + DENSE_JOYO)
    chars = "".join(dict.fromkeys(chars))
    lo, hi = frame(256)
    clean = {n: 0 for n in args.sizes}
    worst = {n: [] for n in args.sizes}
    for count, char in enumerate(chars, 1):
        g = Glyph(char, 256, skeleton=False)
        for n in args.sizes:
            forced = fit_axis(g.h, n, lo, hi)[2] + fit_axis(g.v, n, lo, hi)[2]
            if forced == 0:
                clean[n] += 1
            else:
                worst[n].append((forced, char))
        if count % 200 == 0:
            print(f"  {count}/{len(chars)}", file=sys.stderr, flush=True)
    print(f"{len(chars)} characters (school kanji from app.js + {len(DENSE_JOYO)} dense jouyou)")
    for n in args.sizes:
        hardest = "".join(c for _, c in sorted(worst[n], reverse=True)[:20])
        print(f"{n:>2}x{n:<2} straight strokes all on their own lines: {clean[n]:>4} ({clean[n] / len(chars):.0%})  hardest: {hardest}")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    sheet = sub.add_parser("sheet", help="draw kanji on bigger grids next to the finished 4x4 glyphs")
    sheet.add_argument("chars", nargs="*")
    sheet.add_argument("--sizes", type=int, nargs="+", default=[8, 12])
    sheet.add_argument("--modes", nargs="+", choices=["unit", "half", "any"], default=["unit"],
                       help="unit: the app's edges; half: plus 1:2 slants; any: segments between any two points")
    sheet.add_argument("--per-row", type=int, default=1)
    sheet.add_argument("--out", default=str(WORK / "grid" / "sheet.png"))
    sheet.set_defaults(func=cmd_sheet)
    scan = sub.add_parser("scan", help="count kanji whose straight strokes all fit on separate lines")
    scan.add_argument("chars", nargs="*")
    scan.add_argument("--sizes", type=int, nargs="+", default=[4, 6, 8, 10, 12])
    scan.set_defaults(func=cmd_scan)
    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
