# AI glyph proposals

Kanji can be drafted by an AI agent and reviewed by a person in the app. This
file is the brief for the agent: read it fully before designing anything.

## Rules that do not bend

- An agent only creates **proposals**. Never PATCH or PUT `/api/project` on your own; glyph
  data changes only when the owner adopts a proposal in the app or names it in the
  conversation (then use `adopt`, see "Choosing in the conversation").
- Generate proposals under the standing go-ahead described in "Loop". The elementary kanji
  are finished and reviewed; since 2026-12-27 the kanji beyond them may be drawn without
  waiting for the owner's fixes, bases first (`base`).
- Only propose characters that have no edges yet. `status` lists them per grade.
  `check` warns when a target already has edges; drop those unless told otherwise.
- Batch files and pulled data live in `data/ai/` (ignored by Git). Do not commit
  production glyph data.

## Working mode for now

The owner wants glyphs made in batches that grow while the adoption rate holds
(see "Target"), not in bulk. Draw six to eight variants per character, weed
them yourself (see "Review your own work"), queue the best three or four (one
or two for a simple character) and tell the owner which characters are waiting. They choose in the app. Settle how recurring components
are drawn as they come up and record it under "Decisions so far".
Batch generation, including the two-model comparison below, waits for an
explicit request. In the first trial, characters with four stacked layers
(愛) were judged not good enough to delegate.

## What the decisions add up to

Counted on 2026-12-22 over the 895 finished kanji and the 917 entries in
[ai-glyph-verdicts.json](ai-glyph-verdicts.json). Where a round further down
says something else, this section wins; a count such as 33/42 means 33 of the
42 finished glyphs that could show it.

**Fixes add strokes.** Of 476 adopted proposals, 230 were fixed by hand. The
fixes added 790 edges and removed 475; 156 characters ended with more edges
and 26 with fewer. Leaving out a component or a defining stroke is still the
most likely reason for a fix.

**Rules that hold**

- 冂 has its hook (20/24; without: 南 病 興 冊), 寸 has its hook (18/18).
- The right dot of 忄 is `11-22` (4/4).
- The first stroke of 訁 is the slant `00-11` (24/25; only 講 has a bar).
- 广 keeps its dot (12, against 広 度 底 without).
- 氵 is two short bars and a slant, `01-11; 02-12; 13-04` (33/42). Eight use
  slants because the right side starts at x = 1 (湖 港 酒 液 潔 減 激 源).
- A narrow 艹 beside or over a part is a bar, two ╲ and a bar, as in 漢 満 護
  勤 敬 構 講 (7/7). Where vertical stubs were offered next to it, ╲╲ won
  5 of 5. A full-width 艹 is `01-41; 10-11; 30-31`.
- A 日, 白 or 目 squeezed into one row gets a V: 22, against 7 empty (晴 昼 朝
  者 昭 唱 照), 5 with a divider and 1 with ╲╲ (線).

**Rules that changed**

- **A one-row 貝 takes two ╲, not a V.** The V is in 責 賀 積 資 績 貸, all
  decided by 11-23 (貧 and 賞 of the same day have ╱╱ and ╲╲). All four
  decided since then ended with ╲╲: 貨 慣 遺 were edited to it, and in 貴 it
  was chosen over the V.
- **Stacked parts need not touch.** 77 finished glyphs have an empty row, and
  of 40 adopted variants with one, 34 kept it. The legs of 貝, 心, 示, 八 and
  灬 may float. Close the gap when 木, 土 or the like hangs below, as in 梨 奈
  典 若. The note `check` prints about it is a hint, not an error.
- **Tails on legs that start on row 3** are common, not required: 19 have
  them, 14 do not (果 関 漁 菜 英 栄 束 …). Hand fixes added tails four times
  (欠 失 笑 災) and never took them away, so draw them when there is room.
- **宀 without its dot** is normal when the part below needs four rows: 17
  keep the dot, 12 put the roof on the top row (室 寒 宮 実 害 官 察 富 寄 憲
  宣 宙).
- **The left stroke of 厂 and 广** goes one column in and then sweeps to the
  lower left in 22, runs straight down the left edge in 14. Offer the first.
- **灬** as four slants, `13-04; 13-24; 23-34; 33-44`, is only the most common
  form (8). Copy the finished glyph with the same part above it.

**What separates the chosen draft from the ones beside it**, as worked out by
the three judges that did best (see "Review your own work", 4), strongest first:

- Of two drafts that differ by one line which the real character has, the one
  with the line wins (険 検 妻 延 綿), unless the line only makes a black knot or
  fuses two parts (権 磁 輸).
- Strokes keep their real direction: a top ノ is a slash, not a bar, a corner or
  a vertical (后 留 延 純 従); a dot leans the way it really leans (博 誤).
- し 乚 己 㔾 and 戈 turn up at the right edge; 子 寸 力 have their hook (危 包 我 好).
- What pokes through or overhangs keeps doing so (耕 材 寄 我), and what is open
  stays open (収 就).
- The dot of 戈 and 尤 is a short upright at the top right, and the ノ one long
  slash instead of a tiny x (我 就).
- Boxes stand clear of the bar above and of the neighbour even if they shrink for
  it (就 看 留 功 演), while bars at the same height join into one line (材 検 構 降).

**How many variants.** Share adopted without a fix: 43% with one variant, 62%
with two, 71% with three or four, 71% with five to eight. The median decision
took 10 seconds with two to four variants and 28 with five to eight (64 when
it was then fixed). **Queue three or four.** With two variants the first was
chosen 66 times in 98. Denser or lighter variants were not preferred. A shape
that several models drew alike was chosen 7 times in 20, about chance, so do
not rank it higher for that.

**A rejection is a feeling, not a ban.** The owner picks by feel and only pushes away what
does not click at that moment. For one round on 2026-12-25 this file said that a rejected
shape is never sent again and that a character with settled parts gets a single draft. The
owner said it backfired: there was often only one choice left, and it was worse than before.

- Always queue three or four choices that differ at a glance, also when every part is
  settled. One of them copies the settled parts exactly; the note says from which kanji.
- A shape that was turned down may come back next to others.
- The owner's own drawing is a choice too. The app shows it as いまの形 beside the drafts.
  Of the 18 characters the owner had started, four (鳴 育 橋 童) were finished as they had
  been drawn, although new drafts lay next to them.
- Passing over and rejecting are the same thing to the owner. Record both as rejected.
- Do not queue two characters that share an undecided part. The answer to the second one
  depends on the mood of the moment. Wait for the first.

## Decisions so far

- 流: the left stroke of 川 bends out to the lower left even beside 氵 (chosen
  over three straight verticals).
- 和: 禾 part plus a detached 口 one cell wide on y = 1..3 (`31-41-43-33-31`).
  An earlier version with 口 touching 禾 was replaced.
- 以: short left stroke with its upturn, a dot, and a small low 人
  (`01-04-13; 11-22; 31-33; 33-24; 33-44`).
- 案: 宀, 女 with its bar, 木 with bar and short legs, accepted as the least
  cramped option (`20-21; 01-41; 01-02; 41-42; 21-12-23; 31-13; 02-42; 03-43;
  23-24; 23-14; 23-34`).
- 路: undecided; two variants wait in the review queue.
- 衣: 亠, then ノ from the centre, a vertical with a hook under it, and a long
  right-falling stroke joined to the 亠 by a short stem (`20-22; 01-41; 21-03;
  12-14-24; 22-44; 42-33`).
- 位: narrow 立 is tick, bar, two short verticals that close into a V on the
  base line (`30-31; 21-41; 22-23-34-43-42; 24-44`). The base does not reach
  the 亻.
- 加: 力 on x = 0..2 as `01-21-24-14; 10-13-04`, with a detached 口 one cell
  wide on y = 1..4. The height of a right-hand 口 is chosen per character (tall
  here, y = 1..3 in 和).
- 果: 木 under 田 keeps its bar, stem and two short legs from the bar. The owner
  asked to see a full-width 田 and then chose the narrow one (x = 1..3): try
  what they suggest, but let them judge the rendering.

- 固: the vertical of 十 keeps its stub above the bar even though it then
  touches the frame; the variant that dropped the stub lost. Together with 英
  this gives a priority: **keeping a stroke that defines the character beats
  avoiding a touch.** Avoid contact by moving things, not by deleting strokes.
- 完: 元's left leg starts one column out (`13-04`), so the legs stand apart.
- 功: 工 sits one row down (`01-21; 11-13; 03-23`) and 力's bar is on y = 2, as
  in the real proportions; the version with 工 at the very top lost.
- 好: adopted, then the owner widened 子's top bar to two cells (`20-40`).
- 路: adopted, then the owner redrew the right-falling stroke of 夂 as
  `30-31-42`, a short vertical and a diagonal, so it crosses the left-falling
  stroke at a grid point. A crossing can use a kinked stroke when a straight
  one does not fit.
- 共, 札: adopted as drawn (札 uses the same hook as 礼).

Third round (g4-f, 20 characters reviewed in the app): 16 adopted as drawn, 3
adopted and fixed by hand, 1 rejected. Each fix restored something the
finished glyphs already do, so run `study` and copy hooks and proportions from
the finished glyph that contains the same component.

- 材: the bar of 木 and the bar of 才 joined into one line (`01-41`), as in 村,
  was chosen over a separate 才.
- 官: the owner dropped the dot of 宀 and moved the roof to the top
  (`00-40; 00-01; 40-41`) so both boxes of 㠯 get room (`11-31-32-12`,
  `13-43-44-14`). 室 宮 実 do the same. **When the part under 宀 needs four
  rows, drop the dot instead of squashing boxes into slits.**
- 氏: the last stroke ends with an upward tick `43-44`, as the 氏 in 紙 does.
- 欠: redrawn as bar `11-41` with a hook down to the left from its right end
  (`41-32`), stem `21-23`, and legs `23-14-04` and `23-34-44` that end in short
  horizontals. 次 and 歌 also keep a hook at the right end of the bar.
- 岡: after adoption the owner redrew the inside: 丷 as `10-21; 30-21`, bar
  `11-31`, 山 hanging from the bar (`21-23; 12-13; 32-33; 13-33`), and the hook
  of 冂 (`34-44`). Every 冂 in the finished glyphs (同 円 内 用 司) has that
  hook, and house style rule 7 says so; the proposal missed it.
- 塩: the bottom bar of 皿 sticks out past the box (`14-44`), as in 皿 温 血.
- 緑: the owner joined two diagonals into one long stroke `11-44`.
- 典: both variants rejected. Both lost the separate bar under 曲. Leave it for
  conversation.

Fourth round (g4-g, 32 characters): 20 adopted as drawn, 11 adopted for fixing
(治 and 唱 were then finished unchanged), 1 rejected (軍). Most fixes again
copied a component from a finished glyph.

- 法: the owner rebuilt the 厶 hanging from the bottom bar of 土
  (`32-23; 23-24; 24-44; 43-44`), which is the variant I had removed for
  joining. 会 and 伝 hang 厶 from the bar above in the same way. **Do not drop a
  variant for a contact that a finished glyph already has.**
- 灯: the owner kept both the right stroke of 火 (`13-24`) and the hook of 丁
  (`24-34`), meeting at one point. Same priority as 固 and 英: keep defining
  strokes, accept the touch. Offer that variant next time.
- 連: rebuilt with the 車 of 庫: bar `20-40`, box `21-41-42-22` with a V inside
  (`21-32; 41-32`), bar `23-43`, vertical `30-34` from the top bar down to the
  bottom of ⻌. A blind reader had taken a similar shape for 運; the owner
  still wants the 庫 form. Copy the finished component first and treat the
  blind reading as a warning, not a veto.
- 失: the vertical runs to `23` and the legs are one-cell diagonals with
  horizontal tails (`23-14-04`, `23-34-44`). 欠 got the same legs last round,
  and 見 東 楽 交 園 already use them. **Legs that start on row 3 end in tails
  along the bottom**; long diagonals from row 2 (夫 大 天) are for legs that
  start at a bar on row 2.
- 令: the bar under the roof joins both roof legs (`11-31`); 卩 is `12-32`,
  `32-33`, `23-33` with the vertical `22-24`.
- 底: 氐 got the top stroke `21-31-40` up to the end of the 广 bar, a left
  vertical to the bottom (`21-24`), a bottom bar `14-34` under it and the flick
  `24-33`.
- 的: 勺 is a long ノ `30-12` that touches 白, a bar `21-41` starting from the
  middle of the ノ, the vertical `41-44` with hook `34-44`, and the dot `32-33`.
- 伝: the short top bar of 云 is still two cells (`21-41`).
- 児: 儿 hangs one row below 日 (`23-14`; `33-34-44-43`), not from it.
- 軍: both variants rejected. Retry with the 車 of 庫 under 冖.

Batch g5-a (34 characters) was picked differently: only characters whose
every top-level component already appears, in the same position, in a finished
glyph, and each component was copied from that glyph. The blind reader read 40
of 43. Its three misses are worth remembering: 季 without the legs of 禾 read
as 孝, 支 with the vertical of 十 stopping at the bar read as 文, and 攵 with a
vertical tick above its bar read as 支 (枚 as 枝); drawing the first stroke of
攵 as a diagonal onto the bar fixed it.

Fifth round (g5-a, 34 characters): 26 adopted as drawn, 7 adopted and fixed, 0
rejected; 老 was left half-fixed because of an app bug (erasing every line hid
the fixing panel; fixed with `AI案に戻す`). 軍 passed with the 車 of 庫 under
冖. Copying components from finished glyphs works; keep doing it.

- 径 経: the 又 of 圣 starts with its top bar `20-40`; without it the right side
  lost its roof (owner's note: 経 also lacks the top line).
- 現 視 続: the right leg of 儿 (in 見 and 売) is a vertical with a tail,
  `33-34-44`, not the diagonal `33-44`. In 続 the right vertical of the box
  above stops at `32` so the leg starts on its own.
- 香: the wings of 禾 are two-cell diagonals `21-03` and `21-43` that reach past
  the 日 below, not one-cell stubs.
- 胃: a 田 squeezed into one row gets the V `10-21-30` inside, so it does not
  read as 皿 or 罒.

Batch g5-b (49 characters, 61 variants) grew the batch as planned. Only eight
untouched characters had every component finished in the same position, so
most of the rest copy one side from a finished glyph and squeeze the other
into two columns; a few simple standalone characters (己 寸 示 干 尺 亡 史 非)
fill it out. The blind reader read 61 of 66. Dropped before sending: 閉 (both
variants read as 附 or 防; the 門 with a narrow 才 inside splits into 阝 and
寸), 紅 with 工 on rows 1..3 (read as 結) and 責 with stub legs (read as 建).
Kept with a warning: 納 read as 約, because 内 has one column inside.
句 went out by mistake although it was already 完成; it was withdrawn at once
by rejecting it with a note, and `push` now refuses characters that already
have edges unless `--replace` is given for a redraw the owner asked for.
Always take candidates from `feasible`-style lists of untouched glyphs, never
from memory.

Sixth round (g5-b, 49 characters): all adopted, 31 as drawn, 18 fixed, 0
rejected. 老 from g5-a was finished unchanged after `AI案に戻す`. The fixes:

- 関: the owner put back the diagonals of 門 (`00-11; 40-31`), so 丷 became the
  long lines `00-22; 40-22`. **Keep 門 as in 間 開 even when its diagonals line
  up with what hangs below.**
- 責: a 貝 squeezed into one row is a box with a V inside (`12-23; 32-23`) and
  the stub legs of 貝 itself (`04-14; 34-44`), not diagonal legs.
- 腸: the bottom of 日 joins the middle bar of 月 (`02-42`) and 勿 keeps all
  three diagonals (`32-14; 33-24; 43-34`), as in 場.
- 紅: 工 beside 糸 stands on the base line (`21-41; 31-34; 24-44`).
- 納: 人 inside a narrow 内 hangs from a vertical `30-32` with legs
  `32-23; 32-43` to the walls.
- 除: 余 on the right is roof `30-21; 30-41`, bars `21-41; 22-42`, vertical
  `31-34` and the two dots as short verticals `23-24; 43-44`.
- 判: 丷 of 半 is two short verticals (`00-01; 20-21`) beside a vertical from
  the top.
- 若: the ノ of 右 starts with a stub from the bar above (`21-22-04`).
- 念: 今 keeps its own bar `11-31` under the roof as well as `12-32`.
- 因: 大 inside 囗 keeps the stub up to the frame (`20-22`).
- 圧: 厂 here is `10-40; 10-13; 13-04`, starting one column in, like 广.
- 史: 口 on rows 1..2 (`11-31; 12-32; 11-12; 31-32`) with the vertical `20-23`
  through it, ノ `23-14`, and the right-falling stroke `12-34-44`.
- 在: 土 sits low (`23-43; 32-34; 24-44`).
- 宅: 乇 is ノ `31-22`, short bar `12-22`, long bar `03-43`, vertical `22-24`
  and `24-44`.
- 忘 別: shorter bars (`12-32` under 亡, `12-22` for 力).
- 易: the first stroke of 勿 runs from the left edge (`03-43; 03-04`).
- 特: 牜 is `10-01-02` with its bar `12-42` joining the second bar of 寺.

Batch g5-c (21 characters, 24 variants) is smaller on purpose: few
untouched characters are left whose parts can be copied, and the rest have
three or more stacked parts. It leans on the fixes of g5-b (則's 貝, 特's 牜,
在's 𠂇, 枚's 攵). The blind reader read 23 of 25. Dropped: 異 (田 with its
sides run down into 共 read as 典 or 具). Kept with a warning: 牧 read as 救.

Fixes from g5-c decided before the owner asked for the next batch (the rest
was still under review):

- 牧: 牜 has no lower bar of its own: `10-01-02`, bar `01-21` joined to 攵,
  vertical `10-14` and the rising stroke `22-04`.
- 祝: 兄 is 口 on rows 0..2 with 儿 hanging from it: right leg `32-34-44-43`,
  left leg `33-24`.
- 乱: 千 is `20-11`, short bar `01-11`, bar `02-22`, vertical `11-13`; 口 sits
  on rows 3..4.
- 再: 冂 is narrowed to x = 1..3 (`11-31; 11-14; 31-34`, hook `24-34`) so the
  long bar `03-43` sticks out on both sides.
- 任: 壬 keeps the tail of its ノ (`40-31; 21-31`), like 千.
- 布: 巾 sits centred under ナ: `12-32; 12-13; 32-33` with the vertical `20-24`
  from the top.
- 単: the top is three strokes (`00-11; 10-21; 40-31`), and 田 keeps two rows.
- 仏: both variants rejected (厶 drawn as an L with a diagonal into the corner).
  The finished 公 会 雲 draw 厶 as ノ, bar and a short vertical at the right
  end (`22-13; 13-14; 14-34; 33-34`); use that.

Batch g5-d (15 characters, 18 variants) answered a request from the app
sent while g5-c was still being reviewed. The blind reader read all 18. 仏 is
retried with the 厶 of 公; a large 厶 (an L with a tick) read as 化, so it stays
small in the lower right.

Rounds g5-c and g5-d finished: of 36 characters, 16 were adopted as drawn,
17 fixed and 3 rejected (仏 in g5-c, then 周 and 異). The fixes:

- 背: 北 is `00-10; 10-11; 01-11` on the left and `30-31; 31-41; 40-31` on the
  right; 月 below starts at `12-32`.
- 宝: the bottom bar of 玉 is the full width `04-44`.
- 弁: 厶 is drawn with the house 厶 laid flat on top (`10-01; 01-41; 40-41`) and
  廾 has its verticals cross the bar (`11-13-04; 31-34`).
- 株: the legs of 朱 start at the second bar (`32-23; 32-43`).
- 久: the first ノ runs to the edge (`20-02`).
- 永: a flat dot `10-20`, a short bar `11-21` into the top of the vertical,
  `02-22` then `22-04` on the left, and 水's crossing pair on the right.
- 仏 私: 厶 starts with a vertical `30-32` above its ノ
  (`30-32-23-24-44; 43-44`).
- 冊: four verticals under a bar `00-30`, the long bar `02-42` and a hook
  `23-34`.
- 料: 米 on the left is a V into the vertical (`00-11; 20-11`), bar `02-22`
  and legs from its crossing (`12-03; 12-23`); 斗 is 科's with the vertical at
  x = 3.
- 周: rejected, "looks like 固 or 同". A 同 with one more stroke is too close.
- 異: rejected, "probably impossible". Leave it.

Batch g5-e (6 characters, 8 variants): 精 (料's 米 with 晴's 青), 奈, 閉,
改, 囲 and 系. The blind reader read all 8, 閉 included this time. The pool of
elementary kanji whose parts can be copied is nearly used up; most of the
roughly 380 untouched ones have three or more stacked parts.

g5-e: all 6 adopted; 精 改 囲 as drawn. The fixes:

- 奈: the legs of 大 run long (`21-03; 21-43`) through the ends of 示's first
  bar, and 示 gets its hook `14-24`.
- 閉: 才 inside 門 is a bar `13-33`, a vertical `22-24` and a ノ `23-14`.
- 系: a shorter top `10-30`, 幺 as `20-11; 11-22; 21-12; 31-42`, and no
  `34-44`.

Batch g6-a (20 characters) starts on the dense ones, as the owner asked:
茨 害 覚 管 器 求 漁 郡 営 舎 往 保 灰 皇 宣 並 佐 借 松 省, one variant each,
built from finished parts (the top of 学 労, 都's 阝, 球's 求, 念's 今, 圧's 厂)
with bold omissions. The blind reader read 19 of 20; 覚 with 目 cut down to
口 read as 党, so 目 got its middle bar back before sending.

g6-a (first dense batch): all 20 adopted, 8 as drawn (覚 管 器 営 往 保 灰 並),
12 fixed, 0 rejected. Dense characters work. The fixes:

- **A 日 or 目 squeezed into one row gets a V inside** (`11-22; 31-22` style),
  as in 胃 (貝 now takes ╲╲ instead): the owner added it to 皇, 宣 and 借. Do it from the start.
- 害: 丰 is `11-31; 12-32` plus the long bar `03-43` that is also the top of
  口, with the vertical `20-23` from the roof down.
- 舎: the vertical of 干 runs from the roof's apex (`20-22`) to a long bar
  `02-42`; 口 below is separate.
- 皇: 白 is ノ `20-11` and a one-row box with a V; its bottom runs out as the
  first bar of 王 (`02-42`).
- 借: 龷 is two bars `11-41; 12-42` crossed by `20-22; 30-32`; 日 is one row
  with a V.
- 求: like 水 under a bar: `01-12` and `13-04` on the left, `41-32` and
  `22-44` on the right, dot `30-41`.
- 漁: 𠂊 on top of 魚 is `30-40; 30-21; 40-31`, and 灬 keeps four dots.
- 郡: 君's middle bar joins 阝 (`01-31`) and 阝 closes its lower bulge
  (`32-43-34`).
- 茨: the left stroke of 欠 runs down to `23`.
- 佐: the ノ of ナ is two cells (`31-13`) and crosses the top of 工.
- 松: the right stroke of 八 is a short vertical `41-42`.
- 省: 少 keeps its long ノ `30-03` across the top; 目 sits on rows 2..4.

Batch g6-b (14 dense characters): 芽 賀 希 景 菜 笑 置 票 厚 査 災 述 堂 党,
drawn with the g6-a lessons from the start (one-row 日 with a V, legs of 木
running through the part below as in 奈). The blind reader read all 14.

g6-b: all 14 adopted, 7 as drawn (賀 景 置 票 厚 査 党), 7 fixed:

- 笑 災: **the old rule again: legs that start on row 3 end in tails along the
  bottom** (`23-14-04; 23-34-44`). I forgot it for 夭 and 火; check every
  pair of legs against it before sending.
- 災: 巛 is three く (`10-01-12; 20-11-22; 30-21-32`); 火 below has its dots
  `02-13; 42-33` and the vertical `22-23`.
- 希: 㐅 is a big X `10-32; 30-12`, then ナ (`02-42; 22-04`) and 巾 on rows
  3..4 with the vertical `22-24`.
- 芽: 牙 is three bars (`01-41; 02-42; 03-43`), the short left stroke `12-13`,
  the vertical `32-34` with hook `24-34`, and ノ `23-14`.
- 述: 朮 in two columns has its dot `30-41` and short verticals for legs
  (`22-23; 42-43`).
- 堂: 口 hangs from the bar of 冖 (`11-12; 31-32; 12-32`), then 土 with its
  vertical from the bottom of 口.
- 菜: 爫 as `02-32; 02-13; 41-32; 42-33`.

Batch g6-c (9 dense characters): 阪 設 吸 要 仮 洗 律 争 無, copying parts the
owner finished meanwhile (坂's 反, 役's 殳, 級's 及, 安's 女). The blind reader
read all 9.

g6-c: all 9 adopted, 4 as drawn (阪 設 吸 律), 5 fixed:

- 要: 覀 keeps two rows (`00-40`; box `01-41-42-02` with `10-12; 30-32`);
  女 below is `22-13-24`, bar `03-43`, ノ `32-14` and ticks `04-14; 24-44`.
- 仮: 反 keeps its sweep `23-14` even where it meets the bottom of 亻.
- 洗: 先's right leg is 乚 from the top (`30-34-44-43`), the left leg `33-24`.
- 争: 彐 is narrow (`11-31; 13-33; 31-33`) with only the middle bar long.
- 無: the ノ runs to the edge (`20-02`), the bar starts at x = 1 (`11-41`), and
  灬 keeps four dots.

Batch g6-d (7 characters): 飯 賞 常 割 机 捨 泉. The blind reader read 5 of
7: 賞 without the 口 of 尚 read as 覚, and 捨 read as 拾 because the vertical
of 干 merged into the roof. Both were fixed before sending (口 put back; the
vertical runs from below the roof through the bar to 口).

g6-d: 6 of 7 adopted (常 泉 as drawn), 賞 rejected without a comment. Fixes:

- 飯: 反's left side runs to the bottom (`20-24`) and loses its sweep; 飠 and
  反 share that line.
- 割: the vertical of 害 stops at the bar (`10-12`) instead of entering 口.
- 机: 几 is `20-30` on top, a left leg `20-23-14` and a right leg
  `30-34-44-43`.
- 捨: 舎 keeps the bar under its roof (`01-41`, joined to 扌) and the vertical
  `30-32` from the apex.
- 賞: rejected; 尚 over a squeezed 貝 is too much for four rows. Leave it.

Batch g6-e (8 characters): 飼 械 差 刷 試 初 張 状. Bold omissions, said in
the notes: 廾 of 戒, 工 of 式, the extra dot of 衤. The blind reader read all
8 (械 with low confidence).

g6-e: all 8 adopted (飼 状 as drawn). **Every component I left out came back
in the fix**: 械 got 廾 (`12-32; 21-23`), 試 got 工 (`12-32; 22-23`) and the
ノ of 戈 (`32-14`), 初 got the extra dot of 衤 (`22-13`). So do not drop a
component to make room; squeeze it in, even as a single stroke. Also:

- 差: 工 is `13-33`, `23-24` and a full-width bottom `04-44`.
- 刷: the right side of 巾 stops at `23`.
- 張: 長's long bar joins 弓 (`03-43`), with `24-34`, `43-34` and `33-44`
  below.

Batch g6-f (6 characters): 側 浴 浅 銭 誌 授. The blind reader read all 6.
Only one stroke is left out (the short stroke of 刂 in 側, which has no
column left).

Batch g7 (32 characters, 35 variants) was drawn by four subagents with the
brief in this file, 8 characters each, and pushed without a blind reading at
the owner's request. Roughest: 潔 夢 費 減 健 順.

First g7 decisions (健 岐 種 賃 順; g6-f was all adopted meanwhile):

- 順: the third stroke of 川 is the left side of 頁 run full height (`20-24`),
  with `00-04` and a short `11-13`. Shared lines solve "three strokes in two
  columns".
- 健: 聿's bars reach left to the 亻 (`11-41; 12-42`) with the vertical
  `30-34`; 廴 is `21-12`, `13-24` and `23-14` along the bottom.
- 岐: 又 keeps its full bar `22-42`, and its right-falling stroke starts at
  the bar's left end (`22-44`).
- 種: 重 starts with a ノ off a short top bar (`30-40; 30-21`).
- 賃: rejected without a comment (任 over a squeezed 貝).

Batches g8-e to g8-m (72 characters, about 80 variants) were drawn overnight
by nine subagents, eight characters each, each pushing its own file as soon
as it passed `check` (no blind reading). This covers the rest of grade 4,
including 愛 億 熊 鹿 and a third try at 典 with the separate bar under 曲.
The subagents' reports list what they left out or joined; expect fixes on
熱 栃 飛 街 潟 願 挙 輪 類 養 and the shared lines in 協 競 群.

g7 and g8, first decisions (11 of them): 積 説 巣 adopted as drawn; 孫 帯 節
戦 選 然 倉 adopted with fixes; 隊 still being fixed.

- 孫: when the left part's top bar and the right part's top sit on the
  same row, they become one line across (`00-40`). 系's right side ends in a
  short vertical (`41-42`), not a slant.
- 帯: the top part uses the top row too: `00-40` and `11-31`, with the three
  short verticals crossing `11-31`.
- 節: 卩 on the right is `31-41; 41-43; 31-34` with a slant inside
  (`32-43`), not a short bar.
- 戦: 単 squeezed into three columns keeps its ツ as two ╲ and one ╱
  (`00-11; 10-21; 20-11`), its 十 runs from row 1 (`11-14`), and it gets a
  base (`04-24`). 戈's dot stays (`40-41`).
- 選: each 己 of 巳巳 is a top bar, a slant down-left and the inner bar
  (`10-20; 20-11`, `30-40; 40-31`); 共 is `02-42`, the verticals `21-23`
  and `31-33`, and `13-43`.
- 然: the 夕 with its dot on the upper left is two crossed pairs of slants
  (`00-11; 10-01` and `01-12; 20-02`) under a short top bar `10-20`.
- 倉: 戸 inside 人 gets its left side full height (`11-14`) and a V
  (`11-22; 31-22`); 口 sits on the bottom row (`14-34`).
- Dots that tell a component apart stay (衤 in 初, 戈 in 戦). Redraw pending
  proposals whose notes say such a dot was left out (戈 in 議 and 夕 in 夢
  went to batch g9-r).

Next decisions: 達 adopted as drawn; 兆 典 努 働 徳 栃 梨 adopted with fixes;
熱 still being fixed.

- 典 (third try): 「なんで上と下が離れてんの?」. Parts stacked in one
  character touch; no empty row between them (true here, too strong as a
  general rule; see "Rules that changed"). 曲 is `01-31; 02-32`, the
  verticals `10-13; 20-23`, the sides `01-03; 31-33`, and its bottom is the
  long bar `03-43`, with the legs `13-04; 23-34`.
- 梨: 木 at the bottom pokes up one row to touch what is above (`22-23`, as
  集 楽 業 薬). The owner added exactly that line, plus 禾's top ノ `10-01`.
  Before pushing, check that no row band is crossed by nothing when the
  parts are meant to touch (賀, with 貝 hanging under 加, is the exception).
- 兆: the dot at the top left is a slant (`00-11`), not a vertical stub.
- 努: 力 at the bottom starts its ノ as a short vertical above the bar and
  slants below it (`22-23; 23-14`), as in 男 and 労.
- 徳: 十 over 罒 keeps its own bar (`20-40`); it does not share 罒's top.
- 栃: 木's bar and the top bar of 万 become one line (`01-41`), as in 孫.
- 働: 重 starts with a slant from the top (`20-11`) onto a bar that runs to
  the left edge (`01-41`), and sits on a base `04-24`.

Then: 必 標 飛 adopted with fixes, 府 being fixed, and 熱 博 adopted, worked
on, then given up (`やめて却下`, no comment).

- 必: 心's dots are short verticals (`11-13`, `31-32`), the ノ runs
  `32-14` through it, and the hook sits on `04-14`.
- 標: 示 at the lower right spreads 小 from the bar like 木's legs
  (`33-24; 33-44` with `33-34`), as in 票 and 宗. 祭 and 察 keep the stubs on
  the bottom row.
- 飛: redrawn by the owner as two columns of short verticals (`10-13`,
  `20-24`, `30-34`) between `00-30` and `02-42`, with slants on the right
  (`31-42; 42-33`, `40-31`) and `10-01`, `13-04` on the left.
- 熱: before giving up, the owner had moved 丸's cross down to `22-44;
  32-23` and given 坴 a top bar `00-20` over `10-13`. Retry from there.

Then: 副 adopted as drawn; 府 阜 富 変 便 adopted with fixes; 望 being fixed.

- 府: 广 keeps its dot. The owner redrew the 庫 form (roof on row 0, no dot)
  into the 店 form: roof `01-41` across row 1, the dot `20-21` above it,
  the left side `01-04` full height. Without the dot 广 reads as 厂. 付
  inside is `21-03; 12-14` and 寸 `22-42; 31-34; 24-34` with the dot
  `22-33`. 康 and 鹿, which had dropped the dot, went to a redraw.
- 富: a 田 on the bottom row that spans the full width is a wide box with
  one divider (`03-43; 04-44; 03-04; 43-44; 23-24`), no V; the 口 above
  shares its bottom with the 田's top.
- 変: 亦's outer strokes are slants (`11-02`, `31-42`), not short verticals.
- 便: 更's vertical runs through the 日 from the top bar (`30-33`).
- 阜: the inner box's right side stops at the middle bar (`31-32`).

Then: 勇 量 輪 類 adopted as drawn; 満 陸 養 例 adopted with small fixes; 液
being redrawn by the owner.

- 陸: the upper 土 of 坴 keeps its top bar (`20-40`); shrinking 土 to a 十
  is dropping a stroke.
- 満: 両 keeps its 人人 as an X inside the box (`21-32; 31-22`).
- 養: 食's bar runs the full width (`01-41`) and 艮's legs cross at the
  lower right.

Then: 価 快 基 adopted with fixes (価 redrawn); 潔 being fixed; 液 隊 府 望
finished after long fixes.

- 価: 亻 takes a single column (`10-01; 01-04`) so 西 gets three: its top
  bar `11-41`, the box `12-42; 14-44; 12-14; 42-44`, and the two inner
  verticals running from the top bar to the bottom (`21-24; 31-34`).
- 快: 忄's right dot slants down to the right from the vertical (`11-22`);
  情 and 性 got the same fix, so 忄 is `10-14; 01-02; 11-22`.
- 基: 其 is a two-row box under a bar on the top row (`00-40`), with a V in
  each row (`10-21; 30-21`, `11-22; 31-22`), as in 期; 土's vertical rises
  to touch it (`22-24`).

Then: 個 効 鉱 adopted as drawn; 減 潔 adopted with fixes; 混 being fixed.

- 減: 咸 is 厂 (`11-41; 11-14`) holding 一 and 口 against its left side
  (`12-22`, `13-23; 14-24; 23-24`), with 戈 on the right: `30-33`, the
  slant `33-44`, the ノ `42-24`, the dot `30-41` and the hook `43-44`.
- 潔: the owner redrew 糸 under 丰刀 (`31-22; 32-23` with `31-42; 32-43;
  33-44` and the bar `23-43`); copy the finished glyph for 糸 squeezed into
  the lower right.

Then: 似 adopted as drawn; 混 際 資 序 adopted with fixes; 賞 (fourth try,
the 堂 top over a two-row 目) adopted and being fixed.

- 資: 欠 in 次 keeps the hook as a short vertical (`30-31`) and 人 starts
  from it (`31-22; 31-42`), as in the finished 次. 姿, still pending, was
  redrawn that way (g10-r).
- 序: 予's マ is a single slant under the bar (`31-22`), and its top bar
  runs to the left edge (`02-42`) to meet 广's side.
- 混: 氵 squeezed beside 日 and 比 became two short bars `01-11; 02-12`
  over the slant `13-04`.
- 際: 祭's top right is three short verticals under `20-40` with the slants
  `20-42; 21-32; 31-22; 41-32`.

Then: 税 績 絶 adopted as drawn; 情 性 制 賞 adopted with fixes; 素 being
fixed.

- 情 性: 忄's right dot fixed to `11-22`, as in 快.
- 制: the top of 制 gets its short left bar (`01-11`) beside the ノ.
- 賞: 貝 under 尚 is a one-row box (`12-32; 13-33`) with two ╲ inside
  (`12-23; 22-33`) instead of a V, and its legs are stubs on the bottom row
  (`04-14; 34-44`), as in 賀.

Then: 貸 銅 導 破 adopted as drawn (導 with the empty one-row 自); 素 測 団
燃 adopted with fixes; 費 being fixed.

- 素: 小 under 糸 on the bottom row is the centre stub `23-24` with the
  side strokes as stubs `04-14; 34-44`, like 貝's legs.
- 測: 貝's legs spread outward from its bottom corners (`23-14; 33-44`).
- 団: 寸's bar reaches the right side of 囗 (`11-41`).
- 燃: 灬 under the narrow 然 is three short verticals (`23-24; 33-34;
  43-44`), as in 馬; full-width 灬 stays the four slants of 然 and 点.

Then: 評 粉 報 adopted as drawn; 貧 墓 夢 adopted with fixes; 容 being fixed;
費 and 豊 rejected without a comment.

- 容: the owner moved 宀's roof down to row 1 to give it its dot (`20-21`).
  Most finished 宀 keep the dot (字 家 安 客 実 守 宿 定 害 完 宇 宗 宅 宝 空
  究 案); only the tightest drop it (官 富 宮 室 察). 額, which had
  dropped it, has a redraw with the dot first ready (g10-r2).
- 墓: 大's legs run from its bar through 土 to the bottom corners
  (`22-13-04; 22-33-44`), as 木's legs run through 奈 and 査.
- 貧: 分's 刀 bends as `21-32` with the ノ `22-13`.
- 夢: the owner chose the narrower 罒 under 艹 (as 草), and gave 夕 a base
  `14-24`.
- 豊: the 曲 without its middle bar, sitting straight on 豆's 口, was
  rejected; retry with the 曲 of 典.

Then: 拡 簡 adopted as drawn; 異 映 領 閣 揮 adopted with fixes.

- 異: 八 under a bar on row 3 is two stubs on the bottom row (`04-14;
  34-44`), like 貝's legs. With a free row under the bar it stays the
  detached slants of 共 (`13-04; 33-44` under a bar on row 2), as in 供.
- 映: 央's 冂 is one row tall and stands on 大's bar, which runs past both
  sides, as in 英. Beside 日 the bar joins 日's middle bar (`02-42`), and the
  vertical starts on the top row (`30-33`).
- 領: 令 on the left is the roof `10-01; 10-21`, a bar joined to 頁's top
  (`01-41`), and 卩 as `02-22` with the vertical `12-14` and the slant
  `13-24`.
- 閣: the owner joined 夂's short ノ to the crossing of its slants
  (`21-22`).
- 揮: 軍 beside 扌 gets a one-row 冖 (`20-40; 20-21; 40-41`). The V goes in
  車's box on the next row (`22-42; 23-43; 22-33; 42-33`), not under 冖.
  車's top bar joins 扌's (`01-41`), and its bottom bar is on the bottom row
  (`24-44`) beside 扌's hook `04-14`.

Then: 供 射 推 縮 諸 骨 adopted as drawn; 券 創 呼 奏 姿 源 砂 署 鋼 adopted
with fixes; 愛 being fixed.

- 券: 龹 gets a short vertical from the top to where the two long slants
  cross (`20-21`).
- 奏: the owner joined the long bar to 天 below it (`22-23`); stacked parts
  touch.
- 呼: 乎 gets a short bar under its top ノ (`21-31`).
- 創: 倉 left of 刂 is one column wide under its roof (`10-01; 10-21`): 戸's
  box with a ╲ inside (`11-22`), 口 below it, and 戸's ノ leaving at the
  bottom left (`13-04`).
- 姿: 欠's ノ starts at the top right corner and stops at `22`
  (`40-31-22`), short of 女. 女 is the stub `12-13` over its X (`13-24;
  23-14`).
- 源: 白's tick slants to the top left corner of its box (`30-21`), as in
  泉. 原 keeps a vertical tick.
- 砂: both dots of 少 start on the top row (`20-21; 40-41`).
- 署: 者's ノ runs past 日's corner to the bottom left (`31-04`), as in 都.
  著, still pending, has a redraw that way ready (g11-r).
- 鋼: 山 inside 岡 beside 金 is its vertical with a V (`32-33; 22-33;
  42-33`), without a bottom bar.

Then: 億 媛 潟 街 観 願 貨 adopted with fixes; 愛 finished after a longer
fix; 旗 being fixed.

- 億: the one-row 日 of 音 gets its V (`21-32; 41-32`). 心 under it is the
  slant `23-34` with the bars `33-43; 34-44`.
- 媛: 爰's ノ drops from the bar first (`31-32`) and then slants to the
  bottom left (`32-14`).
- 潟: 臼 at the top of 舄 is closed on the right (`40-42`), with its bars
  crossing it (`21-41; 22-42`) under the short top bar `20-30`.
- 街: 圭's top bar runs on into 亍's (`11-41`), and 亍's hook is the slant
  `33-44`.
- 観: 隹 on the left takes its bars to the left edge (`02-42; 03-43; 04-24`
  with the side `02-04`).
- 願: 原's 白 fills 厂 from its side, and its bars run on into 頁's (`01-41;
  02-42; 03-43`). 白's tick is the slant `30-21`, as in 源. 小 is `13-14`
  with the legs `13-04; 13-24`.
- 貨: the one-row 貝 takes two ╲ inside (`12-23; 22-33`), as in 賞; 貧 has
  two ╱. (Later 貝 all took ╲╲; see "Rules that changed".)
- 愛: copy the finished glyph for 心 and 夂 squeezed under 冖.

Then: 挙 鏡 adopted as drawn; 協 機 議 旗 adopted with fixes; 競 being fixed.

- 協: 劦 is one 力 on top (the bar `21-41`, the hook `41-42; 42-32`, the ノ
  `30-31; 31-22`) over two small 力 sharing the bar `13-43`. Each small
  力 keeps its hook (`33-34`, `43-44`), and its ノ starts above the bar
  (`22-23; 23-14`, `32-33; 33-24`).
- 機: each 幺 of 幾 squeezed into one column is two stacked X (`20-31;
  30-21; 21-32; 31-22`, and the same one column to the right), with the
  vertical `30-33` between them.
- 議: 我's left ノ is `22-13`, and 戈's ノ is the short `43-34` crossing its
  slant in the last cell, as in 義.
- 旗: 其 keeps to its own column; its bottom bar is `33-43` and does not run
  into 方's hook.

Then: 候 建 最 極 熊 群 験 競 adopted with fixes; 康 rejected a third time
(a fourth try is ready as g11-r2); 埼 being fixed.

- 候: the short vertical beside 亻 starts at 矦's first bar (`21-23`).
- 建: 廴 is two zigzags, `00-10; 10-11; 11-02; 02-12; 12-13`, then an X
  (`13-04; 03-14`) leading into the sweep `14-44`. 聿 gets its own top bar
  (`20-40`), and its first bar runs left into 廴 (`11-41`).
- 最: the owner took the V out of the one-row 日 on top (`10-30; 11-31`
  left empty), as in 者. The V is the default, not a must. 又 is `33-43`
  with an X in the last cell (`33-44; 43-34`).
- 極: 亟's 了 is the slant `30-21` with the bar `21-31`, and its vertical
  runs down through 口 to the bottom bar (`31-34`).
- 熊: 能's two ヒ stay apart (`30-31; 40-31; 31-41` and `32-33; 42-33;
  33-43`); 月 is `01-03; 20-23` with the bars `01-21; 02-22; 13-23`, and
  ム is the slant `10-01` into its corner.
- 群: 羊's top is a V (`20-31; 40-31`).
- 験: 僉's middle vertical starts at the bar under the roof (`31-33`).
- 競: both 儿 reach the bottom row (`14-24`; `42-44` with `34-44`).

Then: 周 残 辞 鹿 adopted as drawn; 参 察 崎 散 滋 産 埼 adopted with fixes; 焼
being fixed.

- 察: the owner kept the roof without its dot (`00-40` with `00-01;
  40-41`) and redrew 祭's top: 夕 as `11-21` with `11-02; 01-12; 11-22`,
  又 as `31-41; 41-32` with `21-43`, and the long ╱ `21-03`.
- 参: 大's legs start at 厶's bar and cross the long bar (`21-03; 21-43`);
  彡 is three ╱ under it (`22-13; 32-14; 33-24`).
- 散: 龷 and 月 share the two left columns: full-height sides `00-04;
  10-14`, the bars `01-21; 02-22` and two ╲ inside (`02-13; 03-14`). 攵
  keeps its own bar (`31-41`) apart from 龷's.
- 滋: 兹 leaves the top row empty. Its 丷 is a V (`21-32; 41-32`) over the
  bar `22-42`, and each 幺 is a ╱ over an X (`32-23` with `23-34; 33-24`,
  `42-33` with `33-44; 43-34`) on the base `24-44`.
- 産: 生 under 厂 has its vertical in the middle (`22-24`) with the short
  bar `13-33`, and its base runs the full width under 厂's side (`04-44`).
- 崎 埼: 可's hook (`42-44`) stands apart; the base or 口 beside it stops
  one column short (`04-34`, `24-34`). In 埼 the hook ends in a ╲
  (`33-44`), and 奇's ノ runs long to the left (`31-13`).

Then: 博 照 益 移 静 adopted as drawn; 城 席 成 熱 縄 衛 焼 adopted with
fixes; 演 being fixed.

- 成: the inner 𠃌 runs down to the bottom row (`22-24`), and the ノ under
  厂 meets it (`13-24`). 城 squeezes the same (`21-23` with `23-14`), with
  戈's dot as `30-41`.
- 席: 广's dot is `30-31`. 廿 is the bar `12-42` with the stubs `21-22;
  41-42`, and 巾 is `23-43` with `23-24; 43-44` and its vertical `32-34`.
- 熱: the bar `01-41` runs across 坴 and 丸. 丸 is the long ╲ `21-43`
  with the ノ `32-23`, beside 坴's ╲ `11-22`.
- 縄: 黽 is two one-row boxes (`20-40; 21-41` and `22-42; 23-43`), each
  with a V, on the vertical `30-34` and the base `34-44`.
- 衛: 彳's top ノ starts from a short bar (`10-20; 20-02`).
- 焼: 尭 is the bars `21-41; 22-42; 23-43` on the vertical `30-32`, with two
  ╲ under the second bar (`22-33; 32-43`). 儿 is `33-24` and `33-34;
  43-44` on `34-44`.

Then, up to 12-20, including the two model comparisons (cmp-a 19 characters,
17 as drawn; cmp-b 27 decided, 16 as drawn, 熟 rejected). Of the 70 characters
decided in December, 23 were fixed; 12 gained edges and 1 lost some.
The fixes, together with the last ones from November:

- 演: 寅 has long legs that cross in the box (`22-44; 42-24`), and the 八
  below disappears into them. Still being fixed.
- 応: 心 is `22-24-34-33` with the dots `21-32` and `43-44`, and a full-height
  `11-14` on the left.
- 額: 客's 夂 keeps its bar (`02-12`).
- 慣: 貝 has ╲╲, and the bar of 毌 reaches the 忄 (`11-41`).
- 義: 我 keeps both the ノ `13-04` and the slant `32-43`.
- 逆: 屰 ends in a ノ into ⻌ (`31-33; 33-24`), not a vertical.
- 救: 求's dot joins its ノ into one long stroke (`30-03`).
- 境: 儿's left leg is the long ノ `42-24`.
- 護: 又 is `23-34-44` with the ノ `33-24`, and 隹 gets its tick `21-12`.
- 航: 亢's bar runs into 舟 (`02-32`).
- 興: both side walls are double (`01-03; 10-13`, `30-33; 40-43`), and 同 is a
  diamond with its tails (`21-32; 12-23; 21-12; 32-23`).
- 採: 木 sits low, with its bar on row 3 (`23-43; 32-34; 33-24; 33-44`), and
  爫 is `21-32; 31-42; 41-32` over it.
- 務: 矛 gets the ╲ `01-12`.
- 遺: 貝's V became ╲╲.
- 敬: 句's inner stroke is a vertical in the middle (`21-24`), and the bar
  stops short of it (`02-12`).
- 劇: the last stroke of 豕 is the ノ `23-14`, not a ╲.
- 厳: 攵 is crossed low (`32-14; 43-34; 33-44`) under the bar `31-41`.
- 誤: 訁 starts with the slant `00-11`, not a bar.
- 穀: 几 has a vertical left leg (`30-31`), 殳's bar joins 禾 (`12-42`), and
  禾 has its left leg `12-03`.
- 座: each 人 sits one row lower with a stub on top (`11-12; 12-03; 12-23` and
  `31-32; 32-23; 32-43`), so the two touch.
- 裁: 衣 is complete (`03-23; 10-14; 13-04; 13-24`), and 戈's ノ is long
  (`42-24; 23-14`).
- 蚕: the second bar of 天 is full width (`01-41`).
- 樹: 寸 gets its hook (`24-34`).
- 衆: the lower left stroke is a ノ from the stem (`23-14`), not a stub.
- 衛: the ノ of 彳 is long (`20-02`) from a short bar (`10-20`).

When a hand fix fails, the owner can now press `やめて却下` in the app: the
glyph goes back to what it held before adoption and the proposal becomes
rejected with `triedVariant` set. `harvest` records it as a rejection.

## Target

The owner's goal is 常用漢字 (2,136) plus 人名用漢字 and the rest of JIS level
1, roughly 3,300 to 3,500 characters; JIS level 2 is undecided. Order:
elementary school, the rest of 常用, 人名用, the rest of level 1. Batches grow
as the adoption rate holds: 20 to 30 characters for now, then 50, then 100.
Characters with too many stacked layers for the grid (愛, 億) are left out of
batches and done in conversation at the end.

**Bases first.** Decided on 2026-12-25: beyond the elementary kanji the order is not grade
or dictionary order. Draw the kanji first whose parts the most later kanji are built from,
have them decided, then build the others from the decided shape. `base` prints that order,
counted over the rest of JIS level 1. A part in a new place (鳥 on the right instead of
alone) counts as a new shape. Run it again after each round of decisions, and put the
waiting characters it names first in front of the queue.

- On 2026-12-25, 505 of 1,939 kanji need only settled parts, 577 once everything that
  waits or is being fixed is settled. Of the waiting ones 独 matters most (犭 for 19).
- The next bases are 鮫 (魚 on the left, 20) and 虹 (虫 on the left, 19).
- The count says nothing about whether a kanji fits the 4x4 grid.

**One kanji per new component.** When a component has no finished glyph yet
(冓 before 構 and 講 were decided), put only one kanji that contains it in a
batch, and none while a pending proposal already contains it. The others wait
until that one is decided and then copy its form. Drawing them side by side
gives forms that drift apart and doubles the review for nothing.

## Quick rejections

Decided on 2026-12-24: the owner rejects at once whatever looks doubtful, without
giving a reason. Read it as "not this set", and answer with a different set of choices.

- `offered` prints what was shown before for a character and was not picked. It is
  background for drawing something different, not a list of forbidden shapes.
- `check` warns when a character has fewer than three choices.
- Weak work goes behind the rest instead of taking the owner's time: `later <plan>` prints
  what would move, and `--send` writes it after a backup. Show the owner the plan first.
  Characters that share an undecided component wait there too (識 織 for 職, 像 for 象,
  複 for 復, 態 for 能). A redraw brings a character back to the front.
- Variants folded by `later` are harvested as `unseen` when they were not chosen: the
  owner may never have opened them, so they say nothing about the shape.

## What the owner rejects outright

From the first conversational round. These outrank the house style below.

- **Joining what is separate.** Components that do not touch in the real
  character must not touch or share a line (a 口 using 力's vertical as its own
  side; a base line running into the radical).
- **Crossing what does not cross.** Two strokes that only meet in the real
  character must not be drawn through each other.
- **Breaking a key component.** 木 has to stay a 木, 女 a 女, 立 a 立. If a
  component cannot keep its shape in the space, change the layout rather than
  squash it. Saying "this one is simply hard" is better than a crushed shape.
- **Bad spacing.** Components pushed far apart, or one component sitting low
  or off to a side for no reason.

When all candidates are weak the owner says so and names the least bad one;
treat that as a direction, not as approval.

Two more lessons from the second round:

- **Look at the real character before drawing.** `check --sheet` puts the real
  glyph next to the variants. Do not rely on memory for which strokes touch,
  cross or stick out: 岡's 山 does join the bar above it, the right-falling
  stroke of 夂 does cross the left-falling one and both run long, and the
  vertical of 央 does stick out above its frame. Leaving out a real join or
  crossing is as wrong as adding a false one.
- **Offer many variants.** Three is too few. Work out the independent choices
  (how long the left side is, where the right side starts, which line a bar
  sits on) and offer the combinations, six to eight when the character allows.
  The owner picked "left of 2, right of 3" for 印; that combination should
  have been on the table already.

## Review your own work before showing it

The owner should only have to say yes or no. Before showing anything, run the
variants through these checks and drop or redraw what fails. What each check
is worth was measured against the hand-made glyphs and the owner's verdicts in
[ai-glyph-verdicts.json](ai-glyph-verdicts.json).

1. **Real character, real weight.** `check --sheet` puts the real glyph beside
   the variants and draws them as the app's preview does: strokes about 0.46
   of a cell wide and no grid, which is how the font is actually read. The
   owner asked for this; thin lines on a grid hide how close strokes sit and
   how small a one-row box becomes. Judge, and let critics judge, on these
   sheets. Add `--grid` only when you need to read exact edges. Compare joins,
   crossings and proportions stroke by stroke.
2. **Shape rank.** `score <batch>` ranks each variant against every elementary
   kanji in a system font. Hand-made glyphs come first 60% of the time and in
   the top ten 90%, so a rank beyond ten, or a look-alike listed first (同 for
   a 岡), means the variant reads as something else. It says nothing about
   joins or crossings. Characters with 氵 rank badly even when the owner drew
   them (温 226, 汽 160, 泳 139, 漢 107), so for those lean on the blind
   reading instead. `--ocr` adds Windows OCR, which read only 15% of the
   hand-made glyphs: ignore a miss. `score` also counts how many lines a scan
   crosses and prints `MORE lines than the real one` when the variant has more
   than the real character. That caught a 臣 with an invented middle bar, which
   had passed two visual checks and a critic. About one hand-made glyph in six
   trips it because of diagonals, so treat it as "count the strokes again in
   the real glyph", and never queue a flagged variant without doing so.
3. **Blind reading.** `blind <batch> -o sheet.png` renders the variants
   shuffled and unlabelled. Give only the PNG to a fresh agent and ask which
   kanji each tile is. A vision model read 29 of 30 hand-made glyphs this way,
   so a miss is a real legibility problem. It also read 7 of 8 variants the
   owner had rejected, so passing proves little. In batch g4-g it read 50 of
   52; both misses were 連 read as 運, because the top bar of 車 sat on the top
   row and looked like the roof of 冖. Letting the vertical of 車 stick out
   above its top bar (as 庫 does) fixed it. Large batches go in two sheets of
   about 26 tiles at `cell` 34.
4. **Critic.** Give a fresh agent the `check --sheet` image, the five rejection
   rules and the verdict file as examples, and ask for the rules each variant
   breaks and a ranking. In the first test its top choice matched the owner's
   for 3 of 7 characters, and the owner's choice was in its top three for all
   7; it put every joined or uncrossed variant near the bottom. Use it to
   remove bad variants, not to pick the winner. Render its sheet large
   (`check --sheet … --cell 44 --cols 5`): at the default size it misreads
   single-cell details, and every concrete claim it makes has to be checked
   against the strokes before acting on it.
   Split a batch of twenty into two sheets of ten. When the critic and you
   disagree about the real character, render that character alone and large
   and look again: for 臣 the critic was right and the first drafts were wrong
   (the inner box hangs from the left vertical and short verticals tie it to
   the top and bottom bars), while for 氏 and 民 it misread the drafts. Even
   then the redrawn 臣 gained a bar that does not exist, from miscounting the
   enlarged image; the owner caught it. Count bars against the `MORE` check,
   not by eye alone.
   How a judge is told to look decides whether it is worth asking. On 2026-12-24
   six judges ranked the drafts of 37 characters the owner had decided, without
   knowing the outcome; picking at random gets 8.7 right:

   | Told to | Owner's choice first | in the first two |
   | --- | --- | --- |
   | list the corrections each draft needs, fewest wins | 19 | 26 |
   | run a tournament, two drafts at a time, from both ends | 18 | 30 |
   | derive explicit rules from past decisions, then apply them | 18 | 26 |
   | look for what the chosen drafts have in common | 15 | 21 |
   | compare with the real character only | 12 | 22 |
   | judge at a glance, small | 10 | 19 |

   The first four had studied sheets of other past decisions with the answers;
   `python tools/glyph_kit.py taste --out DIR` makes them. Adding the last two to
   the first three made the ranking worse. Judges agree with each other far more
   than with the owner: three of them put the same draft first for 8 of 8
   characters, so two are enough. Let one count corrections and the other go
   through the real character stroke by stroke and report only facts: is it
   there, which way does it lean, what does it touch.
   After the judges, a critic who has seen neither the drawing nor the ranking,
   and gets the drafts shuffled, still finds what they pass over: above all a
   line that turns one part into another (士 for the 土 of 陛, and 里 for the 早 of
   障, which two readers then took for 陸).
5. **Queue three or four.** Put the survivors in the review queue, best first.
   The owner weeds in the app: adopt and finish, adopt and fix by hand, or
   reject all with a remark. Showing a single pick and asking yes or no was
   considered and dropped, because the owner's choice is reliably among the
   top three but is the first pick only about half the time.
6. **Harvest.** Before the next batch run `pull` and then `harvest`. It copies
   each decision into the verdict file: the adopted variant, what it was edited
   to afterwards (`edited_to`), and the variants that lost. Read the new
   entries, above all the hand edits, before drawing again.

## Loop

```bash
python tools/glyph_proposals.py pull                 # project + proposals -> data/ai, prints status
python tools/glyph_proposals.py fetch-ids            # once: kanji decomposition table for study/find
python tools/glyph_proposals.py study 愛 路 --sheet data/ai/study.png  # components, and finished glyphs that share them
python tools/glyph_proposals.py find 心 夂             # every kanji with a component, by position and progress
python tools/glyph_proposals.py base                 # which kanji to settle first, by how many later ones build on them
python tools/glyph_proposals.py sheet --done -o data/ai/done.png --cols 12
python tools/glyph_proposals.py ascii 族 方 長          # related glyphs as text grids
python tools/glyph_proposals.py strokes 族 方 長        # the same glyphs in the stroke shorthand, ready to copy
python tools/glyph_proposals.py strokes --parts       # registered parts in the shorthand
# write data/ai/<batch>.json
python tools/glyph_proposals.py check data/ai/<batch>.json --sheet data/ai/<batch>.png
# look at the PNG, fix, repeat until every variant reads as its character
python tools/glyph_proposals.py push data/ai/<batch>.json   # only after the owner's go-ahead
python tools/glyph_proposals.py wait                 # blocks until the owner has reviewed everything
```

The owner reviews on the phone and cannot message the session from there, so
the standing go-ahead is: after pushing a batch, start `wait` in the
background (it checks the server every minute and survives network errors).
It exits when the queue is empty, or when the owner presses 次の組を頼む in the
app's AIへの依頼 box; then it prints the owner's note, which is an instruction
for this round (batch size, characters to do, anything else). Pull, harvest,
record what the decisions teach, draw the next batch, review it, push it (that
marks the request handled), and start `wait` again. A character left
undecided in the app keeps `wait` waiting unless the owner sends a request;
that is the owner's way to pause the loop.

**Stream, do not batch.** The owner finds the waiting too long: push each
group as soon as it is drawn (a few characters at a time is fine), skip the
blind reading when it would hold things up, and come back to the unsure ones
when the owner's fixes and rejections say what was wrong. Drawing can be
split among subagents; push each one's file as it arrives.

**All 1026 elementary kanji are finished** since the evening of 2026-12-25 and reviewed since
2026-12-27. What comes next is below under "Beyond the elementary kanji".

**Finished glyphs are left alone.** When the owner marks a glyph 完成 while drafts for it
wait, the app stops showing them: the owner's shape won, and `harvest` records it. To
redraw a finished glyph the owner has named, start the batch name with `redo`; `push`
refuses it otherwise.

**Keep about 100 waiting, and redraw them as the lessons arrive.** The owner
reviews on the train and rarely gets through more than 100 in one sitting, so
keep the pending queue near 100 and no further. Run `wait --after 5`; each
time it fires:

1. `pull`, `harvest`, read the fixes and rejections, and record what they
   teach under "Decisions so far".
2. Redraw the pending proposals a new lesson applies to (`find` lists the
   kanji with a component; keep the pending ones drawn before the lesson).
   Pushing a character that is still pending replaces it quietly: the server
   keeps the older version, so a decision the owner makes on it from a phone
   that loaded it earlier still counts (`harvest` names those, and the redraw
   can be sent again). Do not announce redraws; the note describes the new
   shape like any other. `push` refuses adopted proposals, which are the
   owner's hand fixes in progress.
3. Retry rejected characters once the comments or later fixes say what was
   wrong.
4. Top the queue back up to about 100 with new characters, then start
   `wait --after 5` again.

Nothing comes out right in one go anyway; the fixes teach as they arrive.

**The elementary kanji came first.** The owner wanted all 1026 drawn, decided and reviewed
before anything beyond them. That was done on 2026-12-27.

**Do not ask the owner anything in the conversation.** The point of the loop
is that the owner works only in the app; a question in the chat stalls it.
When a choice comes up, make it, and say what was chosen in the variant
`note` the owner sees in the app (offer both sides as variants when it is a
real trade-off). Hard characters are not optional either: every kanji in the
project has to be drawn sooner or later, so when the easy ones run out, move
on to the dense ones with bold omissions rather than stopping to ask.

The full `--done` sheet is too large to study closely; use it for the overall
feel, then render named subsets (`sheet 立 倍 暗 新 -o …`) of glyphs that share a
component with your target. `check --sheet` accepts `--cols` too.
`study` and `find` print a position after each character: a chain read from the
outside in, using 左右 上下 中 外内 重 (so 下上 is the upper half of the lower
half). The decomposition table is CJKVI-IDS (based on CHISE, GPL); it stays in
`data/ai/ids/` for local lookups and is not committed.
`sheet` needs Pillow; everything else is standard library. Pass
`--url http://127.0.0.1:8787` to `pull` and `push` to work against a local server.

After the review, the next `pull` prints the feedback: rejected proposals with
the reviewer's comment, and adopted proposals whose edges the reviewer changed
afterwards (`-removed +added`). Read it before the next batch and adjust.

## The round of 2026-12-24

Opus 5.6 redrew the 65 waiting characters and drew the 47 untouched ones. 30 groups of
two to four kanji that share a part; two designers per group, two or three judges, a
finisher, then blind readers and a fresh critic. All agents ran at the highest effort.

- Blind readers read 641 of 668 new shapes right (96%), and 128 of 138 finished kanji mixed
  in between them (93%).
- 330 new variants went into the queue. 94 characters wait in front with 192 variants in
  view; 18 wait behind. Nothing that waited before was dropped.
- For 36 characters the redraw after the critic was cut short. Each has at least one
  variant the critic would keep, but their second choices are weaker.

**It took six and a half hours, which was too long.** The owner said so. What cost the time,
so that it is not repeated:

- Finished work was held back. The first 8 characters were done after two hours and 37 more
  after four, and all of them waited for the last group. This breaks "Stream, do not batch"
  above: push each group when its finisher is done, and check it while it is in the queue.
- 14 redraws waited for one slow critic, 64 minutes. Let every group go on by itself.
- Polishing is not worth an hour. Three or four quick choices that differ are better than one
  polished shape; the owner's pick says more than another critic.
- Highest effort made single agents run up to 100 minutes for four characters.

**Decided on 2026-12-25**, in one sitting of an hour, median 10 seconds each: 100 of 112
adopted, 79 of them as drawn and 21 fixed by hand; 12 rejected. Of the
adopted ones 67 took the first draft, 20 the second one in view and 13 a folded one, so
folded drafts do get opened. The fixes added 48 lines and removed 16:

- 職: the slash of 戈 runs all the way to the lower left (`42-24`), through the corner of
  日, and the bars on rows 2 and 3 run on into 耳 (`02-42; 03-33`).
- 暮 幕: the legs of 大 run from the bar on row 1 to the bottom corners (`11-44; 31-04`)
  straight through 日, not as short legs from row 2.
- 難 雑: the top bar of 隹 runs on to the left and meets its neighbour (`21-31`).
- 潮: the 日 of 朝 gets a V, with a bar along the top (`10-30`).
- 敵: the box gets its V-shaped inside back (`03-14; 23-14`). 欲: the roof of 谷 meets 欠.
- 傷 優 修 密 断 承 謝: a missing line was put back each time. 停: two lines too many went.
- 棒: the top bar of the right side went, and its stem runs through (`32-33`).
- 預 暖: a stroke changed direction: the ノ of 予 is a slash (`30-21`), and the ノ of 暖
  comes straight down (`21-23`) before it bends.

The 12 were redrawn at once by one hand in about ten minutes, 20 drafts, and a blind
reader read all 20. That is the pace to keep for small groups: no judges, no critics.

**The last 30**, decided the same evening, had one or two drafts each, which was too few: 17
adopted (7 as drawn, 10 fixed by hand), 4 finished in the owner's own shape, 9 rejected.
The fixes added 26 lines and removed 13:

- 織 識: the left side was joined to the right with one bar (`11-21`, `12-22`).
- 駅: two slashes meet at the foot of the stem of 馬 (`13-24; 33-24`). 裏: the box got its
  upright in the middle (`21-22`).
- 率: the top bar moved down to row 1 with a short stem above it (`01-41; 20-21`).
- 覧: the box of 見 got a V (`22-13; 32-23`), and its last leg starts from the middle (`23-24-34`).
- 臨: the left side lost its top and its inner upright, and got a bar in the middle (`02-12`).

The 9 were drawn again with four choices each, and all were adopted within the hour, 尊 as
drawn and 8 fixed by hand (+27 lines, -10). The pick was the first choice twice, the second
twice, the third once and the fourth four times: the order says little, the choice matters.

- 障 鼻: a V went into the box (`21-32; 41-32`, `21-12; 31-22`), as in 章 and 泉.
- 康 暴: the feet got a second short slash on the right (`43-34`).
- 将: both dots of 丬 sit one row lower than in 状 (`01-12; 13-04`).

## The review of the finished 1026 (2026-12-25)

All 1026 elementary kanji were finished, so the whole font was looked at once before going on.
Nobody but the owner changes a finished glyph: the review only names characters, gives the
reason, and puts drafts beside いまの形 (batches `redo-1226` and `redo-1226b`, 42 characters, 137 drafts;
since 2026-12-27 `redo-1227`, see the end of this section).

How it went, in eight short rounds of one to three minutes each:

1. Four readers read all 1026 without the answers: 997, 1012, 1015 and 1009 right (97-99%).
   Others looked at sheets by real shape, by look-alike pair, by grade and by shared part.
   171 characters came up at least once.
2. Three judges saw all 171, each with one question: does it read, is there a reason to keep
   it, does it look right in the row. 37 got two or three votes, 37 one vote, 97 none.
3. The list is the 37 with two votes or more, without 育 (the owner had just kept that shape
   over the drafts), plus 血 (same fault as 皿), 沿 and 輸 (misread by two of four). 連, 統
   and 庫 joined later: as decoys 連 and 統 were taken for 運 and 続 again and again, and nobody
   was sure of 庫.
4. Two designers per group of four or five, one for the smallest repair and one for the shape
   of the family. Then blind readers, with look-alikes mixed in. Drafts that most readers got
   wrong were dropped and drawn again; every character has three or four left.

What the 42 have in common, most frequent first:

- **A part differs from the same part elsewhere**: the bottom of 辶 (遠 運), the foot of 見
  and 貝 (親 買), 心 (悪 態), 寸 (持), 又 and 攵 (投 放), 皿 (温 皿 血), the last dot of 氵 (海),
  訁 (講), 衤 (複), 子 (学), 采 (菜).
- **It reads as another character**: 墓 and 基 as each other (their tops are swapped, change
  both or neither), 仏 as 化, 草 as 井, 悪 as 農, 態 as 熊, 聞 as 閉, 洗 as 浅, 沿 as 治, 演 as 漢
  or 湯, 覚 as 党, 輸 as 輪, 域 as 城, 連 as 運, 統 as 続.
- **A line too many**: 米 糸 服 埼 流. **A clot**: 滋 遠 連 庫 (the V inside 車). **Off centre**: 元 央 皿.

Reading tests of the drafts showed: 仏 needs a closed ム (`23-43; 32-43`), any ム with a long
slash and an open foot stays 化. 聞 becomes 間 as soon as the box is free on all sides. 草 with
the 艹 of 暮 (`00-40; 10-21; 30-21`) becomes 章, and with `00-40` straight above it 耳.

Left alone on purpose: 33 other characters with one vote (農 予 八 短 物 州 冬 城 鳴 助 頭 …) and
shapes the owner fixed by hand, such as 遊: nearly every reader got it right, but none was sure.

**Second look at the drafts (2026-12-27).** Before the owner had decided any of the 42, three
critics judged every draft, and 30 were named weak: by two critics, or by one who was sure.
28 new drafts took their place. Batch `redo-1227` replaces both batches with all 42 characters:
the 135 good drafts first, three or four per character, best on the left, the 30 weak ones last.

- 43 new drafts were read blind among look-alikes. Dropped because most readers saw another
  character: 演 without the sides of its box (深), 聞 with the 耳 reduced to bars between free
  posts (間), 講 with two full verticals (調), 連 without the bar under 車 (速), 複 with the right
  side of 腹 (復). 聞 reads right without the slants in the gate as long as 耳 keeps its slant.
- One batch, not two: a second waiting batch brings up the 新着 chip and splits the queue.
- The note names the character it is compared with in 「」, and the app puts that shape beside it.

**Settled (2026-12-27).** The owner asked which of the 42 were worth changing instead of picking one
by one. Three judges scored the present shape and the good drafts, shuffled and unmarked. For 41
characters the best draft beat the present shape on average, usually with all three judges; 沿 was a
tie. The owner was sent all 41 pairs in one picture and said to swap them together, done with
`glyph_proposals.py adopt … --replace --done`. 沿 keeps its shape, and its drafts still wait in the app.

- Shown old and new side by side, the owner then sent 14 of the 41 back: 滋聞持揮投汽演元遠運複域埼菜.
  27 stayed. The judges had been sure of nearly all 14, most with three votes of three.
- What the 14 have in common: the new shape was tidier. It opened a joined line (聞 埼), took
  the V out of a box (揮 演), untied a clot (滋 遠), pulled a compact right side apart (投 元 域) or
  brought a part in line with its neighbours in other kanji (持 汽 運 複 菜). The owner prefers
  the own shape to such tidying. "The same part looks different elsewhere" is no fault by itself.
- What the 27 have in common: the old shape read as another character (墓 基 悪 態 仏), had a
  stray line (米 糸 服 流), or was small or off centre (皿 血 央).
- Do not count the drafts marked 選ばれず in `redo-1227` as the owner's taste.

## Choosing in the conversation

The owner had not found the file with the picture. Drawn into the conversation itself, with
the shapes to tap and a button that writes the answer, it was settled in one message, and the
owner called the form handy. Use it for every round:

```bash
python tools/glyph_picker.py choose data/ai/<batch>.json -o out.html    # drafts; the first is picked beforehand
python tools/glyph_picker.py compare before.json after.json 米 皿 -o out.html  # old against new
```

Pass the contents of `out.html` to `show_widget`. It reports a copying mistake by itself; look for
`絵のデータが正しくありません`. The answer comes back as `この形で決める：鮫1 虹2 …　描き直し：虎`. Then
`pull`, back up, `adopt 鮫1 虹2 … --replace --done`, and check that nothing else changed.

## Beyond the elementary kanji

- `push --add` puts characters the shared project does not have yet into it, empty, and then
  sends their drafts.
- Order: `base`, the kanji whose parts the most later ones are built from, mixed with kanji
  that need only settled parts. Not by grade. One kanji per new part and round.
- Rounds of about 50, six designers with eight characters each, two drawing rounds, no judges. With only
  settled parts fifteen characters per designer work as well.
- When the computer is busy, let one process draw for all designers: `python tools/glyph_kit.py serve DIR`.
  A designer writes `DIR/NAME.txt`, one line per character (`障: 00-10; 01-41 | 00-10; ...`), and finds
  `DIR/NAME.png` and the hints in `DIR/NAME.log`. `rows FILE -o OUT.png` does the same once.
- First round `2026-12-28-a`, 48 characters, 167 drafts: ten minutes of drawing, one minute of
  blind reading (324 of 338 right, all 40 finished ones right), then a few repairs by one hand.
  Misread: 壌 with an open 井 (恭) and with ╲╲ under a top bar (援), 抗 whose 扌 has no slant (坑),
  嫌 with two stems (禅).
- Second round `2026-12-28-b`, 48 characters, 158 drafts, built only from parts the choices in the
  first round cannot change (so without 較, 辛 and 震, which wait for 鮫, 竜 and 雷). Blind reading:
  303 of 318 right, all 40 finished ones right. Misread ones were redrawn, read by three new readers
  and replaced: 渋 with 止 as a flat hook (没), 載 with slants inside the box of 車 (戯) or a taller box
  (戦), 嘆 with the slanted 艹 of 漢 (喚), 鉛 with 八 closed like the roof of 船 (鈴, 銘).
- 壌 is hard: of all shapes tried only variant 1 of the first round (two ╲ side by side, a dot on top) is
  read right. A V, three stems, a grid or long slants in the middle all read as 壊. Decide 壌 before
  drawing 壊, 嬢, 譲 and 醸.
- Every draft that is added or changed after the blind reading has to be read as well.
- Rounds `2026-12-28-c` to `-g` (2026-12-28), 240 characters, 520 drafts: every everyday kanji whose parts
  are all settled and do not hang on a waiting choice. They lie ready in `data/ai/` and are **not in the
  app yet**, because the queue there stays near 100: `push --add` the next one when the owner has decided
  a round. Two choices where the finished kanji leave no doubt, three where there is a real one, never one.
  Blind reading: 999 of 1042 right (96%), 83 of 84 finished ones right. Drafts that both readers missed
  were redrawn or dropped, the redrawn ones read by three new readers.
- Left for later, because a waiting choice could change them: 旺(狂) 穫(獲) 飢(肌) 儀(犠) 坑(抗) 孔(孤)
  江(虹) 絞較(鮫) 項(攻) 唆(俊) 紳(伸) 憎(贈僧) 衷(衰) 塚(豪) 貞(占) 蛮(蛍恋) 匹(虎) 辛(竜) 震(雷).
- Misread in those rounds, so avoid: 采 with a zigzag or pointed top (柔), 臭 with a single bar in a plain
  box (兵), 況 with a flat 口 one row high and long legs (沈), 痕 whose 艮 hangs on the bar of 疒 (狼; set
  apart from it, it is read right), 棟 whose 東 starts with a bar the stem does not cross (梗), 賓 without
  the long ノ of 少 (寡), 拳 with short legs beside two bars (挙), 軸 whose bars run through both parts (動).
- 溝 is hard: eight shapes, one is read right by two of three. The right side of the finished 構 and 満 is
  misread by the same readers (桶, 滴), so this is the font's own shape, not a slip of the draft.
- Waiting rounds: `AI案` in the app shows the older round first, `新着` only the newest one. Show the
  owner one round at a time in the conversation.

## Grid and batch format

The kanji grid is 4x4 cells. A point is written as two digits `xy`, x from 0
(left) to 4 (right), y from 0 (top) to 4 (bottom). Strokes are polylines of
points joined by `-`, separated by `;`. Each segment must be horizontal,
vertical or exactly 45 degrees, so `00-40-44` is the top edge and the right edge
and `40-04` is the full diagonal. There are no dots and no curves.

```json
{
  "batch": "2026-11-grade4-a",
  "source": "fable-5.2",
  "items": [
    {
      "char": "旅",
      "note": "方 as in 族, right side ノ・レ・ノ・乀",
      "variants": [
        { "strokes": "10-13-04; 01-41; 30-21; 12-22-24-14; 31-22-44; 42-33" },
        { "parts": ["氵"], "glyphs": [], "strokes": "30-31; 21-41", "remove": "", "note": "why this differs" }
      ]
    }
  ]
}
```

- `parts`: names of registered parts, pasted exactly as registered. Parts are
  locked to their position; to use one elsewhere, retype it with `strokes`.
- `glyphs`: copy every edge of an existing glyph as a starting point.
- `strokes`: added edges. `remove`: edges taken away again after everything else.
- `edges`: raw edge ids (`h-x-y`, `v-x-y`, `d1-x-y`, `d2-x-y`) if you need them.
- `source`: who drew it. The app hides it so the review stays blind.
- `note`: one short line in Japanese; the reviewer reads it in the app next to
  the variant. Say what the variant gave up or how it differs from the others.
- Up to eight variants per character. Offer the combinations of the real
  choices; leave out only what is plainly broken.

## House style

These come from the finished glyphs. Always confirm against the real data
(`sheet --done`, `ascii`) rather than trusting this list alone.

1. **Reuse before inventing.** Run `study` on the target, look at the finished
   glyphs that share its components and start from how they built them (旅
   follows 族, 練 follows 東 and 線). The finished glyphs are not uniform: the
   same component is drawn differently from one kanji to the next, sometimes on
   purpose (two strokes of 氵 were slanted in one glyph because the right side
   got in the way) and sometimes not. So treat an existing form as a starting
   point, bend it when it collides with its neighbour, and do not chase exact
   consistency. Rough and readable beats uniform at this stage.
2. **Left radicals are registered parts**, used as they are: 氵 礻 禾 糹 亻 彳
   訁 and others (`ascii --parts`). The right component then usually sits on
   x = 2..4. Keep a gap to the radical unless the real character joins them;
   some finished glyphs share a line (糹 with its right side), but do not add
   new contact. A left component that is not a registered part (力 in 加) is
   squeezed into x = 0..2 the way finished glyphs squeeze theirs. Where a
   registered part and a finished glyph draw the same component differently,
   follow the finished glyph in the same position (心 under 急 思 is the model
   for a bottom 心).
3. **Only five horizontal levels exist.** Merge neighbouring horizontals, drop
   dots and small ticks, and keep what makes the character recognisable and
   different from its look-alikes. Bold omission is normal here. When a
   component cannot fit its usual form (立 in two columns, four stacked layers
   in 愛), there is no fixed priority: offer the competing trade-offs as
   variants and say in `note` what each one gave up.
4. 亠 is a one-cell tick from the top plus a horizontal on y = 1.
5. 口 is a closed box, 日 a box with a middle line. Narrow columns give 1-wide
   boxes; that is accepted.
6. Left- and right-falling strokes are 45 degree diagonals. Legs of 木 大 人
   run from a centre point to the bottom corners.
7. A hook is one cell: `44-34` at the bottom of a right vertical (刂 月 円, and
   every 冂), or a one-cell upturn for 乚 and the end of 氏 (`43-44`).
8. Density is fine, but strokes touch or cross only where the real character
   does. Avoid two parallel
   diagonals one cell apart when one belongs to the radical and one to the right
   component: they read as a single doubled stroke. Likewise avoid diagonals
   of two components lining up into one long stroke.
9. A glyph must not be identical to any other glyph (`check` warns).
10. Judge the rendered PNG, not the stroke list. If it does not read as the
    character at a glance next to its neighbours, redesign it.

## Comparing models

To compare authors on equal terms, give each one a fresh agent that has only
this brief, never another author's drafts:

1. Pick the characters and a batch name.
2. Start one fresh agent per model with the same prompt: read this file, design
   the listed characters with two or three variants each, the author's pick first, write
   `data/ai/<batch>-<model>.json` with `"source": "<model>"`, run `check` with
   `--sheet`, look at the sheet and fix, do not push.
3. Merge and inspect, then push after the go-ahead:

```bash
python tools/glyph_proposals.py merge data/ai/<batch>.json data/ai/<batch>-opus.json data/ai/<batch>-fable.json
python tools/glyph_proposals.py check data/ai/<batch>.json --sheet data/ai/<batch>.png
python tools/glyph_proposals.py sheet --batch data/ai/<batch>.json --sources -o data/ai/<batch>-sources.png
```

`merge` shuffles the variants in a stable order and `check` folds identical
shapes into one variant credited to both authors. Reviewers see 案1, 案2, …
without the author. `status` later reports how often each source was adopted.

After merging, order each character's variants by recommendation, best on the
left (rank with `score` and the sheet, not by author). Many variants are fine:
the owner weeds them in the app with この案を消す, which hides a variant on that
device until 消した案を戻す.

## Review in the app

Pending proposals show as an `AI案 n` chip and list tab. The current
character's proposal is drawn on the canvas in amber over the reference glyph.
The reviewer picks a variant and chooses 採用して完成 (adopt and mark finished),
採用して直す (adopt, then edit) or 却下 (reject, optionally with a comment).
A character that already has lines shows them as いまの形 in the same row; いまの形で完成
finishes it as it is and turns the drafts down in one tap.
Decisions and comments are stored in `data/proposals.json` on the server, next
to the shared project but separate from it.
