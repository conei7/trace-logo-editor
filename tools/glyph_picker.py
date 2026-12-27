#!/usr/bin/env python3
"""Turns drafts into a small picture the owner can tap in the conversation (show_widget).

  python tools/glyph_picker.py choose data/ai/<batch>.json -o out.html
      every character of a batch with its drafts, the first one picked beforehand
  python tools/glyph_picker.py compare before.json after.json 米 皿 … -o out.html
      the old and the new shape of finished characters, to send some of them back

The page is short because each line of the grid is one letter. It checks itself: a copying
mistake shows up as an error line under the picture. See docs/ai-glyphs.md.
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import glyph_proposals as g  # noqa: E402

LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_.!*+=@#%"
EDGES = ([f"h-{x}-{y}" for y in range(5) for x in range(4)] + [f"v-{x}-{y}" for y in range(4) for x in range(5)]
         + [f"d1-{x}-{y}" for y in range(4) for x in range(4)] + [f"d2-{x}-{y}" for y in range(4) for x in range(4)])
CODE = dict(zip(EDGES, LETTERS, strict=True))

STYLE = """<style>
#g{display:grid;grid-template-columns:repeat(auto-fit,minmax(%dpx,1fr));gap:8px;padding:1rem 0}
#g .c{padding:8px;border:0.5px solid var(--border-strong);border-radius:12px;background:var(--surface-2)}
#g .n{display:flex;justify-content:space-between;font-size:14px;margin-bottom:4px}
#g .n span:last-child{font-size:12px;color:var(--text-danger)}
#g .p{display:flex;gap:4px;align-items:center}
#g .p>*{flex:1 1 0;min-width:0;max-width:84px}
#g .p button{height:auto;padding:3px;border:1.5px solid transparent;border-radius:8px;background:transparent;color:var(--text-primary)}
#g .p button[aria-pressed=true]{border-color:var(--border-accent);background:var(--bg-accent)}
#g svg{display:block;width:100%%;height:auto;stroke:currentColor;stroke-width:.46;stroke-linecap:square;fill:none}
#g .r{color:var(--text-muted)}
</style>
"""
DRAW = """const A='%s',S='%s',e=document.getElementById('e'),g=document.getElementById('g');
let sum=0;for(let i=0;i<S.length;i++){const k=A.indexOf(S[i]);if(k>=0)sum+=k*(i%%97+1)}
if(S.length!==%d||sum%%1000003!==%d)e.textContent='絵のデータが正しくありません';
function svg(s,t){let d='';for(const c of s){let i=A.indexOf(c),x,y;if(i<20){x=i%%4;y=i>>2;d+=`M${x} ${y}h1`}else if(i<40){i-=20;x=i%%5;y=(i-x)/5;d+=`M${x} ${y}v1`}else if(i<56){i-=40;x=i%%4;y=i>>2;d+=`M${x} ${y}l1 1`}else{i-=56;x=i%%4;y=i>>2;d+=`M${x+1} ${y}l-1 1`}}return `<svg viewBox="-.5 -.5 5 5" role="img" aria-label="${t}"><path d="${d}"/></svg>`}
"""
CHOOSE = """const pick={};
for(const r of S.split(' ')){const [c,...v]=r.split(':');pick[c]=1;const b=document.createElement('div');b.className='c';
b.innerHTML=`<div class="n"><span>${c}</span><span></span></div><div class="p"><svg class="r" viewBox="-.5 -.5 5 5" aria-hidden="true"><text x="2" y="3.55" font-size="4.3" text-anchor="middle" fill="currentColor" stroke="none">${c}</text></svg>${v.map((s,i)=>`<button aria-pressed="${!i}">${svg(s,c+' 案'+(i+1))}</button>`).join('')}</div>`;
const t=[...b.querySelectorAll('button')];t.forEach((x,i)=>x.onclick=()=>{pick[c]=pick[c]===i+1?0:i+1;t.forEach((y,j)=>y.setAttribute('aria-pressed',pick[c]===j+1));b.querySelector('.n span:last-child').textContent=pick[c]?'':'どれも選ばない'});g.append(b)}
document.getElementById('ok').onclick=()=>{const k=Object.keys(pick),n=k.filter(c=>!pick[c]);sendPrompt('この形で決める：'+k.filter(c=>pick[c]).map(c=>c+pick[c]).join(' ')+(n.length?'　描き直し：'+n.join(''):''))};
"""
COMPARE = """const sel=new Set();
for(const r of S.split(' ')){const [c,o,n]=r.split(':');const b=document.createElement('div');b.className='c';
b.innerHTML=`<div class="n"><span>${c}</span><span></span></div><div class="p"><button aria-pressed="false">${svg(o,c+' 前の形')}</button><button aria-pressed="true">${svg(n,c+' 今の形')}</button></div>`;
const t=[...b.querySelectorAll('button')];t.forEach((x,i)=>x.onclick=()=>{i?sel.delete(c):sel.add(c);t.forEach((y,j)=>y.setAttribute('aria-pressed',j===i));b.querySelector('.n span:last-child').textContent=i?'':'前に戻す'});g.append(b)}
document.getElementById('ok').onclick=()=>sendPrompt(sel.size?[...sel].join('')+' を前の形に戻して。ほかはこれでいい':'全部これでいい');
"""


def page(rows, script, summary, button, width):
    data = " ".join(":".join([char, *("".join(sorted((CODE[edge] for edge in shape), key=LETTERS.index)) for shape in shapes)])
                    for char, shapes in rows)
    check = sum(LETTERS.index(letter) * (i % 97 + 1) for i, letter in enumerate(data) if letter in LETTERS) % 1000003
    return (STYLE % width + f'<h2 class="sr-only">{summary}</h2>\n<div id="g"></div>\n'
            f'<button id="ok">{button} ↗</button>\n'
            '<span id="e" aria-live="polite" style="font-size:13px;color:var(--text-danger)"></span>\n<script>\n'
            + DRAW % (LETTERS, data, len(data), check) + script + "</script>\n")


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    choose = sub.add_parser("choose", help="drafts of a batch, the first one picked beforehand")
    choose.add_argument("batch")
    compare = sub.add_parser("compare", help="old and new shapes from two project files")
    compare.add_argument("before")
    compare.add_argument("after")
    compare.add_argument("chars", nargs="+")
    for command in (choose, compare):
        command.add_argument("-o", "--out", required=True)
    args = parser.parse_args()
    read = lambda path: json.loads(Path(path).read_text(encoding="utf-8"))  # noqa: E731
    if args.command == "choose":
        rows = [(item["char"], [v["edges"] if "edges" in v else g.stroke_edges(v["strokes"]) for v in item["variants"]])
                for item in read(args.batch)["items"]]
        text = page(rows, CHOOSE, f"{len(rows)}字の案の一覧。字ごとに1つ選べる。", "この選び方で決める", 300)
    else:
        old, new = ({glyph["char"]: glyph["activeEdges"] for glyph in read(path)["glyphs"]} for path in (args.before, args.after))
        rows = [(char, [old[char], new[char]]) for char in "".join(args.chars)]
        text = page(rows, COMPARE, f"{len(rows)}字の前の形と今の形の一覧。戻したい字を選べる。", "これで返事する", 170)
    Path(args.out).write_text(text, encoding="utf-8")
    print(f"{len(rows)} characters, {len(text)} letters: {args.out}")


if __name__ == "__main__":
    main()
