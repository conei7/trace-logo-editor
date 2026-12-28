#!/usr/bin/env python3
"""Kit for the agents that draw and judge 4x4 kanji: everything known about a character on one
page (`dossier`), a quick drawing board with automatic checks (`draw`), and sheets of the owner's
past decisions (`taste`). Reads data/ai (run `glyph_proposals.py pull` first) and
never talks to the server. See docs/ai-glyphs.md.
"""
import argparse
import functools
import json
import re
import sys
import time
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
import glyph_proposals as g  # noqa: E402

GOTHIC = "C:/Windows/Fonts/YuGothB.ttc"
TEXTBOOK = "C:/Windows/Fonts/UDDigiKyokashoN-R.ttc"
LABEL = "C:/Windows/Fonts/meiryo.ttc"


# --- drawing ----------------------------------------------------------------

@functools.lru_cache(maxsize=None)
def typeface(path, size):
    """Opening a font file takes longer than drawing with it."""
    return ImageFont.truetype(path, size)


def tile(kind, value, cell, label=""):
    """One square picture: ('real'|'book', char), ('bold'|'grid', edges) or ('blank', None)."""
    k = 3
    pad = round(cell * 0.62)
    side, top = cell * 4 + pad * 2, 22
    image = Image.new("RGB", (side * k, (side + top) * k), "white")
    draw = ImageDraw.Draw(image)
    c, p, t = cell * k, pad * k, top * k
    if label:
        draw.text((6 * k, 2 * k), label, fill=(190, 50, 30), font=typeface(LABEL, 14 * k))
    if kind in ("real", "book"):
        font = typeface(GOTHIC if kind == "real" else TEXTBOOK, round(4 * c * 1.06))
        box = draw.textbbox((0, 0), value, font=font)
        draw.text((p + (4 * c - box[2] - box[0]) / 2, t + p + (4 * c - box[3] - box[1]) / 2), value, fill=(110, 110, 110), font=font)
    if kind == "grid":
        small = typeface(LABEL, 10 * k)
        for i in range(5):
            draw.line([p, t + p + i * c, p + 4 * c, t + p + i * c], fill=(222, 222, 222), width=k)
            draw.line([p + i * c, t + p, p + i * c, t + p + 4 * c], fill=(222, 222, 222), width=k)
            draw.text((p + i * c - 3 * k, t + p - 15 * k), str(i), fill=(120, 120, 200), font=small)
            draw.text((p - 14 * k, t + p + i * c - 7 * k), str(i), fill=(120, 120, 200), font=small)
    if kind in ("bold", "grid"):
        half = c * (0.23 if kind == "bold" else 0.07)
        for edge in value:
            x1, y1, x2, y2 = g.edge_points(edge)
            ax, ay, bx, by = p + x1 * c, t + p + y1 * c, p + x2 * c, t + p + y2 * c
            length = ((bx - ax) ** 2 + (by - ay) ** 2) ** 0.5
            ux, uy = (bx - ax) / length * half, (by - ay) / length * half
            ax, ay, bx, by = ax - ux, ay - uy, bx + ux, by + uy
            draw.polygon([(ax - uy, ay + ux), (bx - uy, by + ux), (bx + uy, by - ux), (ax + uy, ay - ux)], fill=(20, 24, 22))
    return image.resize((side, side + top), Image.LANCZOS)


def board(rows, out, cell):
    """rows: lists of (kind, value, label)."""
    drawn = [[tile(kind, value, cell, label) for kind, value, label in row] for row in rows if row]
    width = max(sum(image.width for image in row) for row in drawn)
    image = Image.new("RGB", (width, sum(row[0].height for row in drawn)), "white")
    y = 0
    for row in drawn:
        x = 0
        for one in row:
            image.paste(one, (x, y))
            x += one.width
        y += row[0].height
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    image.save(out)
    return image.size


# --- what is known ----------------------------------------------------------

class Known:
    def __init__(self):
        self.project, self.table = g.load("project.json"), g.load_ids()
        self.items = g.load("proposals.json")["items"]
        self.glyphs = {glyph["char"]: glyph for glyph in self.project["glyphs"]}
        self.index = g.component_index(self.project, self.table)
        self.parts = {part["name"]: part for part in self.project.get("parts", [])}
        self.verdicts = json.loads((g.ROOT / "docs" / "ai-glyph-verdicts.json").read_text(encoding="utf-8"))["verdicts"]
        self.fixed = {}
        for entry in self.verdicts:
            if entry["verdict"].startswith("adopted") and entry.get("edited_to"):
                self.fixed[entry["char"]] = (g.stroke_edges(entry["strokes"]), g.stroke_edges(entry["edited_to"]))
        self.notes = decision_notes()

    def pending(self, char):
        item = self.items.get(char)
        return item if item and item["status"] == "pending" else None

    def references(self, target, limit=8):
        """(component, path, [(char, path)], more) with finished glyphs, the same position first."""
        found = []
        for component, path in dict.fromkeys(g.components(g.decompose(target, self.table))):
            if g.is_stroke(component):
                continue
            hits = [(char, at) for char, at, status in self.index.get(component, []) if status == "完成" and char != target]
            if len(path) >= 3 and len(hits) > 25:
                continue  # 口 or 十 deep inside: the larger component around it says more
            hits.sort(key=lambda hit: (hit[1] != path, hit[1][-1:] != path[-1:], hit[1][:1] != path[:1], len(hit[1])))
            found.append((component, path, list(dict.fromkeys(hits))[:limit], max(0, len(hits) - limit)))
        return found


def decision_notes():
    """char -> what docs/ai-glyphs.md recorded about the owner's decision on it."""
    notes, current = {}, None
    for line in (g.ROOT / "docs" / "ai-glyphs.md").read_text(encoding="utf-8").splitlines():
        start = re.match(r"^- ((?:[\u3400-\u9fff](?: |, )?)+)(?: \([^)]*\))?: (.*)", line)
        if start:
            chars = re.findall(r"[\u3400-\u9fff]", start.group(1))
            current = [start.group(2)]
            for char in chars:
                notes.setdefault(char, []).append(current)
        elif current is not None and line.startswith("  ") and line.strip():
            current.append(line.strip())
        else:
            current = None
    return {char: [" ".join(parts) for parts in entries] for char, entries in notes.items()}


def cmd_dossier(args):
    known = Known()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    for char in "".join(args.chars):
        lines = [f"# {char} = {g.tree_text(g.decompose(char, known.table))}", ""]
        rows = [[("real", char, f"{char} 実物"), ("book", char, "教科書体")]]
        item = known.pending(char)
        if item:
            folded = set(item.get("laterVariants", []))
            lines.append(f"Now waiting for the owner ({'put behind the rest' if item.get('later') else 'in front'}): {item['note']}")
            for number, variant in enumerate(item["variants"], 1):
                lines.append(f"- 案{number}{' (folded as weak)' if number - 1 in folded else ''}: `{g.edges_to_strokes(variant['activeEdges'])}` {variant['note']}")
                rows[0].append(("bold", variant["activeEdges"], f"案{number}"))
            lines.append("")
        rejected = g.rejected_shapes(known.verdicts).get(char, [])
        for edges, reason in rejected:
            lines.append(f"- offered before, not picked: `{g.edges_to_strokes(edges)}` {reason}")
        if rejected:
            rows.append([("bold", edges, "前に出した形") for edges, _ in rejected[:8]])
            lines.append("")
        for target, component, path, bad, decided, edges in g.rejection_streaks([char], known.verdicts, known.project, known.table):
            lines.append(f"- not picked: {component} [{path}] in {''.join(bad)} ({len(bad)} of {decided})"
                         + (f"; lines they share: `{g.edges_to_strokes(edges)}`" if edges else ""))
        shown = []
        for component, path, hits, more in known.references(char, args.limit):
            own = known.glyphs.get(component)
            lines.append(f"## {component} [{path}]")
            row = []
            if component in known.parts:
                lines.append(f"- registered part: `{g.edges_to_strokes(known.parts[component]['activeEdges'])}`")
                row.append(("bold", known.parts[component]["activeEdges"], f"{component} 登録"))
            if own and own["activeEdges"] and own.get("status") == "完成":
                lines.append(f"- as a character of its own: `{g.edges_to_strokes(own['activeEdges'])}`")
                row.append(("bold", own["activeEdges"], f"{component} 単独"))
            for ref, at in hits:
                mark = " (the owner fixed this one by hand)" if ref in known.fixed else ""
                lines.append(f"- {ref} [{at}]{mark}: `{g.edges_to_strokes(known.glyphs[ref]['activeEdges'])}`")
                row.append(("bold", known.glyphs[ref]["activeEdges"], f"{ref} {at}"))
                shown.append(ref)
            waiting = [f"{c}({'pending' if known.pending(c) else 'untouched'})" for c, _, status in known.index.get(component, [])
                       if status == "未着手" and c != char]
            if not hits:
                lines.append("- no finished kanji has it")
            if waiting:
                lines.append(f"- also needed by: {' '.join(dict.fromkeys(waiting))}")
            if more:
                lines.append(f"- and {more} more finished kanji")
            if row:
                rows.append([("blank", None, f"{component} [{path}]")] + row[:args.limit + 1])
        shown = list(dict.fromkeys(shown))
        fixes = [ref for ref in shown if ref in known.fixed][:5]
        if fixes:
            lines += ["", "## Hand fixes on these references (what was sent -> what the owner made of it)"]
            row = [("blank", None, "手直し")]
            for ref in fixes:
                before, after = known.fixed[ref]
                gone, came = set(before) - set(after), set(after) - set(before)
                lines.append(f"- {ref}: took away `{g.edges_to_strokes(gone) or 'nothing'}`, added `{g.edges_to_strokes(came) or 'nothing'}`")
                row += [("bold", before, f"{ref} 前"), ("bold", after, f"{ref} 後")]
            rows.append(row)
        told = [(ref, note) for ref in shown for note in known.notes.get(ref, [])][:16]
        if told:
            lines += ["", "## What was learned from the owner on these references"]
            lines += [f"- {ref}: {note}" for ref, note in told]
        (out / f"{char}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
        size = board(rows, out / f"{char}.png", args.cell)
        print(f"{char}: {out / (char + '.md')} and .png {size[0]}x{size[1]}")


def inspect(char, edges, known, chars):
    """Automatic checks; hints, not verdicts."""
    import glyph_score
    now, notes = set(edges), []
    near = sorted((len(now ^ set(glyph["activeEdges"])), other) for other, glyph in known.glyphs.items()
                  if other != char and glyph["activeEdges"] and glyph.get("folder") == "kanji")
    if near[0][0] == 0:
        notes.append(f"IDENTICAL to {near[0][1]}")
    elif near[0][0] <= 3:
        notes.append(f"only {near[0][0]} lines from the finished {near[0][1]}")
    bands = g.unjoined_bands(edges)
    if bands:
        notes.append("empty band " + ", ".join(f"row {band}-{band + 1}" for band in bands) + " (fine under a bar for legs of 貝 心 示 八 灬)")
    rank, similarity, closest = glyph_score.shape_rank(edges, char, chars)
    more_h, more_v = glyph_score.extra_strokes(edges, char)
    text = f"{len(now)} lines, shape rank {rank} ({similarity:.2f}, looks like {closest})"
    if more_h > 0 or more_v > 0:
        text += f", MORE strokes than the real one (横 {more_h:+d}, 縦 {more_v:+d}): count again"
    return text + ("; " + "; ".join(notes) if notes else "")


def cmd_draw(args):
    known = Known()
    chars = list(dict.fromkeys([glyph["char"] for glyph in known.project["glyphs"] if glyph.get("folder") == "kanji"] + [args.char]))
    bold, grid = [("real", args.char, f"{args.char} 実物")], [("book", args.char, "教科書体")]
    for number, spec in enumerate(args.strokes, 1):
        try:
            edges = list(dict.fromkeys(g.stroke_edges(spec)))
        except ValueError as error:
            print(f"{number}: {error}")
            continue
        print(f"{number}: {inspect(args.char, edges, known, chars)}")
        bold.append(("bold", edges, str(number)))
        grid.append(("grid", edges, str(number)))
    per = args.cols + 1
    rows = []
    for start in range(1, len(bold), args.cols):
        rows += [bold[:1] + bold[start:start + args.cols], grid[:1] + grid[start:start + args.cols]]
    print("wrote", args.out, board(rows, args.out, args.cell), f"({per} tiles a row; bold is how it is read, thin is for reading grid points)")


def draw_rows(source, out, cell, known):
    """One line per character in the file: 障: 00-10; 01-41 | 00-10; ... Returns the hints as text."""
    rows, log = [], []
    for line in Path(source).read_text(encoding="utf-8").splitlines():
        char, _, specs = line.strip().partition(":")
        if not specs:
            continue
        row = [("real", char, char)]
        for number, spec in enumerate(specs.split("|"), 1):
            try:
                edges = list(dict.fromkeys(g.stroke_edges(spec.strip())))
            except ValueError as error:
                log.append(f"{char}{number}: ERROR {error}")
                continue
            near = sorted((len(set(edges) ^ set(glyph["activeEdges"])), other) for other, glyph in known.glyphs.items()
                          if other != char and glyph["activeEdges"] and glyph.get("folder") == "kanji")[:1]
            hint = f"{char}{number}: {len(edges)} lines"
            if near and near[0][0] <= 3:
                hint += f"; CLOSE to the finished {near[0][1]} ({near[0][0]} lines apart)"
            bands = g.unjoined_bands(edges)
            if bands:
                hint += "; nothing joins rows " + ", ".join(f"{band}-{band + 1}" for band in bands)
            log.append(hint)
            row.append(("bold", edges, f"{char}{number}"))
        rows.append(row)
    log.append(f"picture {out} {board(rows, out, cell)}")
    return "\n".join(log)


def cmd_rows(args):
    """Many characters in one go, without the slow comparison with real type that `draw` makes."""
    print(draw_rows(args.file, args.out, args.cell, Known()))


def cmd_serve(args):
    """Draws for several designers in one light process: starting Python for every picture costs far more
    than drawing it. DIR/NAME.txt (see `rows`) is answered with DIR/NAME.png and DIR/NAME.log.
    Ends when DIR/stop exists or nothing came for --idle minutes."""
    folder, known, last = Path(args.dir), Known(), time.time()
    folder.mkdir(parents=True, exist_ok=True)
    print("ready", flush=True)
    while not (folder / "stop").exists() and time.time() - last < args.idle * 60:
        for source in sorted(folder.glob("*.txt"), key=lambda path: path.stat().st_mtime):
            answer = source.with_suffix(".log")
            if answer.exists() and answer.stat().st_mtime >= source.stat().st_mtime:
                continue
            try:
                text = draw_rows(source, source.with_suffix(".png"), args.cell, known)
            except Exception as error:  # a broken request must not stop the others
                text = f"ERROR {type(error).__name__} {error}"
            part = source.with_suffix(".part")
            part.write_text(text, encoding="utf-8")
            part.replace(answer)
            last = time.time()
        time.sleep(1)


def cmd_taste(args):
    """The owner's decisions, newest first. chosenN.png: the real character, the chosen draft, what the
    owner turned it into by hand, the drafts passed over. refusedN.png: drafts turned down as a whole,
    and the shape finished later. A judge that studied these named the owner's choice twice as often as
    chance; one that only compared with the real character hardly did."""
    known = Known()
    rounds = {}
    for entry in known.verdicts:
        if entry.get("proposal"):
            rounds.setdefault((entry["char"], entry["proposal"]), []).append(entry)
    chosen, refused = [], {}
    for (char, _), entries in reversed(rounds.items()):
        shapes = [("bold", g.stroke_edges(entry["strokes"])) for entry in entries]
        winner = [index for index, entry in enumerate(entries) if entry["verdict"].startswith("adopted")]
        if winner and len(entries) >= 2:
            fixed = entries[winner[0]].get("edited_to")
            after = ("bold", g.stroke_edges(fixed), "→手直し後") if fixed else ("blank", None, "")
            losers = [(*shape, "選ばず") for index, shape in enumerate(shapes) if index != winner[0]]
            chosen.append([("real", char, f"{char} 実物"), (*shapes[winner[0]], "◎選んだ"), after] + losers[:5])
        elif not winner and char not in refused and all(entry["verdict"].startswith("rejected") for entry in entries):
            glyph = known.glyphs.get(char, {})
            later = ("bold", glyph["activeEdges"], "後で完成") if glyph.get("status") == "完成" else ("blank", None, "")
            refused[char] = [("real", char, f"{char} 実物"), later] + [(*shape, "却下") for shape in shapes[:6]]
    for name, rows in (("chosen", chosen), ("refused", list(refused.values()))):
        for page in range(min(args.pages, (len(rows) + args.rows - 1) // args.rows)):
            out = Path(args.out) / f"{name}{page + 1}.png"
            chunk = rows[page * args.rows:(page + 1) * args.rows]
            print("wrote", out, board(chunk, out, args.cell), "".join(row[0][1] for row in chunk))


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    dossier = sub.add_parser("dossier", help="everything known about each character: CHAR.md and CHAR.png")
    dossier.add_argument("chars", nargs="+")
    dossier.add_argument("--out", required=True)
    dossier.add_argument("--limit", type=int, default=7)
    dossier.add_argument("--cell", type=int, default=24)
    dossier.set_defaults(handler=cmd_dossier)
    draw = sub.add_parser("draw", help='draw shapes for one character and check them: draw 障 "00-10; ..." "..." -o out.png')
    draw.add_argument("char")
    draw.add_argument("strokes", nargs="+")
    draw.add_argument("-o", "--out", required=True)
    draw.add_argument("--cols", type=int, default=5)
    draw.add_argument("--cell", type=int, default=32)
    draw.set_defaults(handler=cmd_draw)
    rows = sub.add_parser("rows", help="draw and check the drafts of many characters from a text file, one row each")
    rows.add_argument("file")
    rows.add_argument("-o", "--out", required=True)
    rows.add_argument("--cell", type=int, default=24)
    rows.set_defaults(handler=cmd_rows)
    serve = sub.add_parser("serve", help="one light process that draws the text files several designers put into a folder")
    serve.add_argument("dir")
    serve.add_argument("--cell", type=int, default=24)
    serve.add_argument("--idle", type=int, default=60, help="minutes without work after which it ends")
    serve.set_defaults(handler=cmd_serve)
    taste = sub.add_parser("taste", help="sheets of the owner's own decisions, with the answers")
    taste.add_argument("--out", required=True)
    taste.add_argument("--rows", type=int, default=13)
    taste.add_argument("--pages", type=int, default=4, help="sheets of each kind, newest decisions first")
    taste.add_argument("--cell", type=int, default=20)
    taste.set_defaults(handler=cmd_taste)
    args = parser.parse_args()
    args.handler(args)


if __name__ == "__main__":
    main()
