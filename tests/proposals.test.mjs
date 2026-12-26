import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { applyProposalBatch, applyProposalDecision, applyProposalLater, applyProposalRequest, emptyProposalDoc, isValidEdgeId, normalizeProposalDoc } from "../proposals.mjs";

const source = readFileSync(new URL("../app.js", import.meta.url), "utf8");
function contextFor(names, globals) {
  if (globals.state) globals.state = { decisionLog: [], splitPairs: new Set(), pairPicks: new Map(), ...globals.state };
  const context = vm.createContext({ window: { scrollTo() {} }, reviewQueueIndexes: () => [0], OWN_SHAPE: -1, OWN_SHAPE_COMMENT: "いまの形を残した", DECIDE_TOGETHER: [["墓", "基"]], ...globals });
  for (const name of ["isRedo", "proposalPair", "pairPick", "adoptVariant", "settleProposal", "logDecision", ...names]) {
    const start = source.indexOf(`function ${name}(`);
    assert.notEqual(start, -1, name);
    const end = source.indexOf("\n}", start) + 2;
    vm.runInContext(source.slice(start, end), context);
  }
  return context;
}

const batch = (items) => ({ batch: "t", items });
const variant = (...activeEdges) => ({ activeEdges, source: "model-a" });

test("batches are validated and stored as pending proposals", () => {
  const empty = emptyProposalDoc();
  const { doc, chars } = applyProposalBatch(empty, batch([{ char: "路", note: "n", variants: [variant("h-0-0", "d2-3-3", "h-0-0")] }]), "T1");
  assert.deepEqual(chars, ["路"]);
  assert.deepEqual(doc.items["路"].variants[0], { activeEdges: ["h-0-0", "d2-3-3"], note: "", source: "model-a" });
  assert.equal(doc.items["路"].status, "pending");
  assert.deepEqual(doc.items["路"].grid, { cols: 4, rows: 4 });
  assert.equal(doc.revision, 1);
  assert.deepEqual(empty.items, {}, "the stored document is not mutated");

  assert.equal(isValidEdgeId("h-3-4", 4, 4), true);
  for (const bad of ["h-4-0", "v-0-4", "d1-4-0", "d2-0-4", "p-1-1", "h-1", 7]) assert.equal(isValidEdgeId(bad, 4, 4), false, String(bad));
  for (const items of [
    [],
    [{ char: "路", variants: [] }],
    [{ char: "路", variants: [variant("h-9-9")] }],
    [{ char: "路道", variants: [variant("h-0-0")] }],
    [{ char: "路", variants: Array.from({ length: 9 }, () => variant("h-0-0")) }]
  ]) {
    assert.throws(() => applyProposalBatch(empty, batch(items)), (error) => error.status === 400);
  }
});

test("decisions record the choice and a new batch keeps the last verdict", () => {
  let { doc } = applyProposalBatch(emptyProposalDoc(), batch([{ char: "路", variants: [variant("h-0-0"), variant("v-0-0")] }]), "T1");
  assert.throws(() => applyProposalDecision(doc, { char: "道", status: "rejected" }), (error) => error.status === 404);
  assert.throws(() => applyProposalDecision(doc, { char: "路", status: "adopted", variant: 2 }), (error) => error.status === 400);
  assert.throws(() => applyProposalDecision(doc, { char: "路", status: "done" }), (error) => error.status === 400);
  assert.throws(() => applyProposalDecision(doc, { char: "路", status: "rejected", createdAt: "T0" }), (error) => error.status === 409);

  doc = applyProposalDecision(doc, { char: "路", status: "adopted", variant: 1, final: true, comment: " ok ", createdAt: "T1" }, "T2");
  assert.deepEqual(
    { status: doc.items["路"].status, chosen: doc.items["路"].chosen, final: doc.items["路"].final, comment: doc.items["路"].comment, decidedAt: doc.items["路"].decidedAt },
    { status: "adopted", chosen: 1, final: true, comment: "ok", decidedAt: "T2" }
  );

  doc = applyProposalDecision(doc, { char: "路", status: "adopted", variant: 1, replacedEdges: ["v-4-0", "h-9-9", "v-4-0"] }, "T2");
  assert.deepEqual(doc.items["路"].replacedEdges, ["v-4-0"], "the edges the adoption replaced are kept, cleaned");
  doc = applyProposalDecision(doc, { char: "路", status: "rejected", comment: "右が重い" }, "T3");
  assert.equal(doc.items["路"].chosen, null);
  assert.equal(doc.items["路"].triedVariant, 1, "rejecting after adoption remembers the variant that was tried");
  ({ doc } = applyProposalBatch(doc, batch([{ char: "路", variants: [variant("h-1-1")] }]), "T4"));
  assert.equal(doc.items["路"].status, "pending");
  assert.equal(doc.items["路"].previous.comment, "右が重い");
  assert.equal(doc.items["路"].previous.status, "rejected");
});

test("a quiet redraw never loses a decision made on the version the owner had loaded", () => {
  let { doc } = applyProposalBatch(emptyProposalDoc(), batch([{ char: "路", note: "old", variants: [variant("h-0-0"), variant("v-0-0")] }]), "T1");
  ({ doc } = applyProposalBatch(doc, batch([{ char: "路", note: "new", variants: [variant("h-1-1")] }]), "T2"));
  assert.equal(doc.items["路"].status, "pending");
  assert.deepEqual(doc.items["路"].superseded.map((version) => version.createdAt), ["T1"]);
  ({ doc } = applyProposalBatch(doc, batch([{ char: "路", variants: [variant("h-2-2")] }]), "T3"));
  assert.deepEqual(doc.items["路"].superseded.map((version) => version.createdAt), ["T2", "T1"], "older versions are kept too");

  // The phone had T1 on screen and adopts its second variant: that version comes back and is adopted.
  const adopted = applyProposalDecision(doc, { char: "路", status: "adopted", variant: 1, comment: "これで", createdAt: "T1" }, "T4");
  const item = adopted.items["路"];
  assert.deepEqual({ status: item.status, chosen: item.chosen, createdAt: item.createdAt, note: item.note, comment: item.comment },
    { status: "adopted", chosen: 1, createdAt: "T1", note: "old", comment: "これで" });
  assert.deepEqual(item.variants[1].activeEdges, ["v-0-0"]);
  assert.deepEqual(item.droppedRedraw, { batch: "t", createdAt: "T3" }, "the unseen redraw is noted so the agent can resend it");
  assert.equal(item.superseded, undefined);

  const rejected = applyProposalDecision(doc, { char: "路", status: "rejected", comment: "細い", createdAt: "T2" }, "T4").items["路"];
  assert.deepEqual({ status: rejected.status, createdAt: rejected.createdAt, comment: rejected.comment }, { status: "rejected", createdAt: "T2", comment: "細い" });

  assert.throws(() => applyProposalDecision(doc, { char: "路", status: "adopted", variant: 0, createdAt: "T0" }), (error) => error.status === 409);
  const current = applyProposalDecision(doc, { char: "路", status: "adopted", variant: 0, createdAt: "T3" }, "T4").items["路"];
  assert.equal(current.droppedRedraw, undefined);
  assert.equal(current.superseded, undefined);
  assert.throws(() => applyProposalDecision(adopted, { char: "路", status: "rejected", createdAt: "T3" }), (error) => error.status === 409,
    "once decided, a stale decision on another version is refused");
});

test("struck variants leave the row, the selection moves on, and the last one stays", () => {
  const stored = new Map();
  const item = { char: "路", createdAt: "T1", status: "pending", variants: [variant("h-0-0"), variant("v-0-0"), variant("h-0-1")] };
  const ctx = contextFor(["loadStruck", "struckVariants", "setStruckVariants", "strikeSelectedVariant", "selectedProposalIndex"], {
    STRUCK_STORAGE_KEY: "struck",
    localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    pendingProposalFor: (glyph) => (glyph.char === "路" ? item : null),
    currentGlyph: () => ({ char: "路", activeEdges: new Set() }),
    renderAll: () => {},
    els: { proposalComment: { value: "" } },
    state: { proposalChar: "路", proposalCreatedAt: "T1", proposalVariant: 1, proposals: new Map([["路", item]]) }
  });
  ctx.strikeSelectedVariant();
  assert.deepEqual([...ctx.struckVariants(item)], [1]);
  assert.equal(ctx.selectedProposalIndex(item), 2, "moves to the right-hand neighbour");
  ctx.strikeSelectedVariant();
  assert.equal(ctx.selectedProposalIndex(item), 0, "at the end it moves left");
  ctx.strikeSelectedVariant();
  assert.deepEqual([...ctx.struckVariants(item)].sort(), [1, 2], "the last variant cannot be struck");
  assert.equal(ctx.struckVariants({ ...item, createdAt: "T2" }).size, 0, "a redraw starts clean");
});

test("a redraw that arrives while its proposal is on screen starts from its first variant", () => {
  const ctx = contextFor(["selectedProposalIndex"], {
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    struckVariants: () => new Set(),
    els: { proposalComment: { value: "途中のメモ" } },
    state: { proposalChar: null, proposalCreatedAt: null, proposalVariant: 0 }
  });
  const first = { char: "路", createdAt: "T1", variants: [variant("h-0-0"), variant("v-0-0")] };
  assert.equal(ctx.selectedProposalIndex(first), 0);
  ctx.state.proposalVariant = 1;
  ctx.els.proposalComment.value = "途中のメモ";
  assert.equal(ctx.selectedProposalIndex(first), 1);
  assert.equal(ctx.selectedProposalIndex({ ...first, createdAt: "T2" }), 0);
  assert.equal(ctx.els.proposalComment.value, "途中のメモ", "a comment already typed is kept");
});

test("the glyph being edited stays in the list when the filter would hide it", () => {
  const glyphs = ["一", "二", "三", "四"].map((char) => ({ char }));
  const ctx = contextFor(["withCurrentGlyph"], { state: { glyphs } });
  const visible = [{ glyph: glyphs[0], index: 0 }, { glyph: glyphs[3], index: 3 }];
  assert.equal(ctx.withCurrentGlyph(visible, 0), visible, "already listed: unchanged");
  const withTwo = ctx.withCurrentGlyph(visible, 2);
  assert.equal(JSON.stringify(withTwo.map(({ index, outside }) => [index, Boolean(outside)])), "[[0,false],[2,true],[3,false]]");
  assert.equal(ctx.withCurrentGlyph([visible[0]], 3).map(({ index }) => index).join(), "0,3");
  assert.equal(ctx.withCurrentGlyph([], 1).map(({ index }) => index).join(), "1");
});

test("weak proposals go behind the rest without losing or renumbering anything", () => {
  const three = [variant("h-0-0"), variant("v-0-0"), variant("h-0-1")];
  let doc = applyProposalBatch(emptyProposalDoc(), batch([
    { char: "賛", variants: three }, { char: "師", variants: three }, { char: "殺", variants: three }, { char: "幼", variants: three }
  ]), "T1").doc;
  doc = applyProposalDecision(doc, { char: "幼", status: "rejected", createdAt: "T1" }, "T2");
  const later = (...items) => applyProposalLater(doc, { items }, "T3");
  assert.throws(() => later({ char: "殺", createdAt: "T1", variants: [0, 1, 2] }), (error) => error.status === 400);
  assert.throws(() => later({ char: "殺", createdAt: "T1", variants: [3] }), (error) => error.status === 400);
  const result = later(
    { char: "賛", createdAt: "T1", later: true }, { char: "殺", createdAt: "T1", variants: [2, 0] },
    { char: "幼", createdAt: "T1", later: true }, { char: "師", createdAt: "T0", later: true });
  assert.deepEqual(result.chars, ["賛", "殺"], "decided and redrawn proposals are left alone");
  assert.equal(result.doc.items["賛"].later, true);
  assert.deepEqual([result.doc.items["殺"].laterVariants, result.doc.items["殺"].variants.length], [[0, 2], 3]);
  assert.equal(applyProposalDecision(result.doc, { char: "殺", status: "adopted", variant: 2, createdAt: "T1" }).items["殺"].chosen, 2);
  assert.equal(applyProposalBatch(result.doc, batch([{ char: "賛", variants: three }]), "T4").doc.items["賛"].later, undefined, "a redraw comes back to the front");

  const visited = [];
  const stored = new Map();
  const glyphs = ["賛", "師", "殺"].map((char) => ({ char, status: "未完成", activeEdges: new Set() }));
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "reviewQueueIndexes", "isLaterGlyph", "reviewCountText", "reviewFirst", "goToNextProposal", "loadStruck", "struckVariants", "setStruckVariants"], {
    GRID_COLS: 4, GRID_ROWS: 4, STRUCK_STORAGE_KEY: "struck",
    localStorage: { getItem: (key) => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) },
    syncAllControls() {}, renderAll() {},
    state: { glyphs, current: 2, proposalFilter: true, proposalBatch: null, proposals: new Map(Object.entries(result.doc.items)) }
  });
  ctx.focusGlyph = (index) => { ctx.state.current = index; visited.push(glyphs[index].char); };
  assert.equal(ctx.reviewCountText("AI案", ctx.reviewQueueIndexes()), "AI案 2");
  ctx.goToNextProposal();
  ctx.goToNextProposal();
  ctx.state.proposals.get("師").status = ctx.state.proposals.get("殺").status = "rejected";
  assert.equal(ctx.reviewCountText("AI案", ctx.reviewQueueIndexes()), "後回し 1");
  ctx.goToNextProposal();
  assert.deepEqual(visited, ["師", "殺", "賛"], "the weak one comes only after the others");
  ctx.state.proposals.get("師").status = "adopted";
  ctx.state.current = 1;
  ctx.goToNextProposal();
  assert.equal(visited.at(-1), "賛", "a glyph still being fixed does not hold back the weak ones");

  const item = { ...result.doc.items["殺"], status: "pending" };
  ctx.state.proposals.set("殺", item);
  assert.deepEqual([...ctx.struckVariants(item)], [0, 2]);
  ctx.setStruckVariants(item, []);
  assert.equal(ctx.struckVariants(item).size, 0, "opened once, the folded variants stay open");
});

test("a double tap decides one character only", () => {
  const decided = [];
  const ctx = contextFor(["tapDecision"], { DECISION_TAP_GAP_MS: 350, lastDecisionTapAt: -Infinity, decideProposal: (status) => decided.push(status) });
  ctx.tapDecision("rejected", false, 1000);
  ctx.tapDecision("rejected", false, 1120);
  ctx.tapDecision("adopted", true, 1500);
  assert.deepEqual(decided, ["rejected", "adopted"]);
});

test("a request from the app waits until the next batch arrives", () => {
  let doc = applyProposalRequest(emptyProposalDoc(), { note: "  次は50字で  " }, "T1");
  assert.deepEqual(doc.request, { requestedAt: "T1", note: "次は50字で", handledAt: null });
  assert.equal(doc.revision, 1);
  assert.deepEqual(normalizeProposalDoc(JSON.parse(JSON.stringify(doc))).request, doc.request, "the request survives a reload");
  doc = applyProposalRequest(doc, {}, "T2");
  assert.deepEqual(doc.request, { requestedAt: "T2", note: "", handledAt: null }, "a newer request replaces the older one");
  ({ doc } = applyProposalBatch(doc, batch([{ char: "路", variants: [variant("h-0-0")] }]), "T3"));
  assert.equal(doc.request.handledAt, "T3", "pushing a batch handles the request");
  ({ doc } = applyProposalBatch(doc, batch([{ char: "道", variants: [variant("h-0-0")] }]), "T4"));
  assert.equal(doc.request.handledAt, "T3", "a handled request keeps its time");
  assert.equal(normalizeProposalDoc({ items: {} }).request, undefined);
});

test("the review queue lists pending proposals for the current grid only", () => {
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "reviewQueueIndexes", "isLaterGlyph", "getVisibleGlyphs", "applyProposalDecisionLocally"], {
    GRID_COLS: 4, GRID_ROWS: 4,
    splitGraphemes: (text) => [...text],
    matchesFolderFilter: () => true, matchesKanjiGrade: () => true,
    state: {
      glyphSearch: "", proposalFilter: true, folderFilter: "all",
      glyphs: [
        { char: "一", status: "未完成", activeEdges: new Set() },
        { char: "路", status: "未完成", activeEdges: new Set() },
        { char: "和", status: "完成", activeEdges: new Set(["h-0-0"]) },
        { char: "A", status: "未完成", activeEdges: new Set() }
      ],
      proposals: new Map([
        ["路", { char: "路", status: "pending", createdAt: "T1", variants: [variant("h-0-0")] }],
        ["和", { char: "和", status: "adopted", variants: [variant("h-0-0")] }],
        ["A", { char: "A", status: "pending", grid: { cols: 6, rows: 6 }, variants: [variant("h-0-0")] }]
      ])
    }
  });
  assert.deepEqual(Array.from(ctx.getVisibleGlyphs(), ({ index }) => index), [1]);
  ctx.state.glyphSearch = "一";
  assert.deepEqual(Array.from(ctx.getVisibleGlyphs(), ({ index }) => index), [0], "search still reaches every glyph");
  ctx.state.glyphSearch = "";

  ctx.applyProposalDecisionLocally(ctx.state.proposals, { char: "路", createdAt: "T0", status: "rejected" });
  assert.equal(ctx.reviewQueueIndexes().length, 1, "a decision for a replaced proposal is ignored");
  ctx.applyProposalDecisionLocally(ctx.state.proposals, { char: "路", createdAt: "T1", status: "rejected", variant: null, comment: "" });
  assert.equal(ctx.reviewQueueIndexes().length, 0);

  // Adopted for hand-fixing: the glyph stays in the queue until it is marked finished.
  ctx.state.glyphs[2].status = "未完成";
  assert.deepEqual(Array.from(ctx.getVisibleGlyphs(), ({ index }) => index), [2]);
  ctx.state.glyphs[2].activeEdges = new Set();
  assert.deepEqual(Array.from(ctx.getVisibleGlyphs(), ({ index }) => index), [2], "erasing every line keeps it in the queue");
  ctx.state.glyphs[2].status = "完成";
  assert.equal(ctx.reviewQueueIndexes().length, 0);
});

test("a glyph finished by hand stops being offered drafts, unless a redraw was asked for", () => {
  const glyph = { char: "鳴", status: "未完成", activeEdges: new Set(["h-0-0"]) };
  const item = { char: "鳴", status: "pending", batch: "opus-1", variants: [variant("h-1-1")] };
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "reviewQueueIndexes", "isLaterGlyph"], {
    GRID_COLS: 4, GRID_ROWS: 4, state: { glyphs: [glyph], proposals: new Map([["鳴", item]]) }
  });
  assert.equal(ctx.reviewQueueIndexes().length, 1);
  glyph.status = "完成";
  assert.equal(ctx.reviewQueueIndexes().length, 0, "the reviewer's own shape won");
  item.batch = "redo-1";
  assert.equal(ctx.reviewQueueIndexes().length, 1, "a redraw of a finished glyph is shown");
  item.batch = "opus-1";
  glyph.status = "未完成";
  assert.equal(ctx.reviewQueueIndexes().length, 1, "unfinishing it brings the drafts back");
});

test("a redraw of a finished glyph starts from the finished shape and never loses it", () => {
  const glyph = { char: "責", status: "完成", activeEdges: new Set(["h-3-3"]), lockedEdges: new Set(["h-3-3"]), activePoints: new Set(), candidateScores: {} };
  const queue = [];
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "adoptedVariantEdges", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "restoreAdoptedProposal", "giveUpAdoptedProposal", "glyphHistorySnapshot", "glyphShapeKey", "decideProposal"], {
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    struckVariants: () => new Set(), currentGlyph: () => glyph, isAllowedEdgeIdForGlyph: () => true, withHistory: (fn) => fn(),
    queuedProposalDecisions: () => queue, saveQueuedProposalDecisions: () => {}, flushProposalDecisions: () => {},
    goToNextProposal: () => {}, syncAllControls: () => {}, renderAll: () => {}, window: { confirm: () => true },
    els: { proposalComment: { value: "" } },
    state: { proposalChar: null, proposalVariant: 0, proposals: new Map([["責", { char: "責", status: "pending", batch: "redo-1", createdAt: "T1", variants: [variant("h-0-0")] }]]) }
  });
  assert.equal(ctx.selectedProposalIndex(ctx.pendingProposalFor(glyph)), -1, "the finished shape is picked at first");
  ctx.state.proposalVariant = 0;
  ctx.decideProposal("adopted", false);
  assert.deepEqual([glyph.status, [...glyph.activeEdges]], ["未完成", ["h-0-0"]]);
  assert.ok(ctx.adoptedUnfinishedProposalFor(glyph), "it stays in the queue while it is being fixed");
  ctx.decideProposal("rejected", false);
  assert.deepEqual([glyph.status, [...glyph.activeEdges]], ["完成", ["h-3-3"]], "giving up brings the finished glyph back");
});

test("the reviewer's own shape can win over the drafts, and one tap takes that back", () => {
  const glyph = { char: "育", status: "未完成", activeEdges: new Set(["h-3-3"]), lockedEdges: new Set(["h-3-3"]), activePoints: new Set(), candidateScores: {} };
  const queue = [];
  let server = applyProposalBatch(emptyProposalDoc(), batch([{ char: "育", variants: [variant("h-0-0")] }]), "T1").doc;
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "normalizeStatus", "glyphHistorySnapshot", "applyGlyphHistorySnapshot", "glyphShapeKey", "undoableDecision", "renderDecisionUndo", "undoLastDecision", "decideProposal"], {
    struckVariants: () => new Set(),
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    isAllowedEdgeIdForGlyph: () => true,
    pointFromId: () => true,
    withHistory: (fn) => fn(),
    currentGlyph: () => glyph,
    queuedProposalDecisions: () => queue,
    saveQueuedProposalDecisions: () => {},
    flushProposalDecisions: () => { while (queue.length) server = applyProposalDecision(server, queue.shift(), "T2"); },
    clearGlyphSearch: () => {}, syncAllControls: () => {}, renderAll: () => {}, goToNextProposal: () => {}, focusGlyph: () => {},
    els: { proposalComment: { value: "" }, proposalUndoBar: {}, proposalUndoText: {} },
    state: { glyphs: [glyph], proposalFilter: true, proposalBatch: "t", proposalChar: "育", proposalCreatedAt: "T1", proposalVariant: -1,
      proposals: new Map(Object.entries(JSON.parse(JSON.stringify(server.items)))) }
  });

  ctx.decideProposal("adopted", false);
  assert.equal(server.items["育"].status, "pending", "there is nothing to put in place of the own shape");
  ctx.els.proposalComment.value = "このまま";
  ctx.decideProposal("adopted", true);
  assert.equal(glyph.status, "完成");
  assert.deepEqual([...glyph.activeEdges], ["h-3-3"], "not a line changes");
  assert.deepEqual([server.items["育"].status, server.items["育"].comment], ["rejected", "いまの形を残した / このまま"]);
  ctx.renderDecisionUndo();
  assert.equal(ctx.els.proposalUndoText.textContent, "「育」はいまの形のままにしました");

  ctx.undoLastDecision();
  assert.equal(glyph.status, "未完成");
  assert.equal(server.items["育"].status, "pending");
  assert.deepEqual([ctx.state.proposalVariant, ctx.els.proposalComment.value], [-1, "このまま"]);
  glyph.activeEdges = new Set();
  assert.equal(ctx.selectedProposalIndex(ctx.state.proposals.get("育")), 0, "an empty glyph has no own shape to pick");
});

test("adopting writes the chosen variant through glyph history and queues the decision", () => {
  const glyph = { char: "路", status: "未完成", activeEdges: new Set(["v-4-0"]), lockedEdges: new Set(), activePoints: new Set(["p-1-1"]), candidateScores: { x: 1 } };
  const calls = [];
  const queue = [];
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "adoptedVariantEdges", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "restoreAdoptedProposal", "giveUpAdoptedProposal", "glyphHistorySnapshot", "glyphShapeKey", "decideProposal"], {
    struckVariants: () => new Set(),
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    currentGlyph: () => glyph,
    isAllowedEdgeIdForGlyph: (id) => id !== "h-9-9",
    withHistory: (fn, target) => { calls.push(["history", target.char]); fn(); },
    queuedProposalDecisions: () => queue,
    saveQueuedProposalDecisions: () => calls.push(["saved"]),
    flushProposalDecisions: () => calls.push(["flush"]),
    goToNextProposal: () => calls.push(["next"]),
    syncAllControls: () => calls.push(["sync"]),
    renderAll: () => calls.push(["render"]),
    els: { proposalComment: { value: " 左を細く " } },
    state: {
      proposalChar: "路", proposalVariant: 1,
      proposals: new Map([["路", { char: "路", status: "pending", createdAt: "T1", variants: [variant("h-0-0"), variant("h-1-1", "h-9-9", "d1-0-0")] }]])
    }
  });

  ctx.decideProposal("adopted", false);
  assert.deepEqual([...glyph.activeEdges], ["h-1-1", "d1-0-0"]);
  assert.deepEqual([...glyph.lockedEdges], ["h-1-1", "d1-0-0"]);
  assert.equal(glyph.activePoints.size, 0);
  assert.equal(glyph.status, "未完成", "adopt-and-edit leaves the status to the reviewer");
  assert.equal(queue.length, 1);
  assert.deepEqual(
    { char: queue[0].char, createdAt: queue[0].createdAt, status: queue[0].status, variant: queue[0].variant, final: queue[0].final, comment: queue[0].comment },
    { char: "路", createdAt: "T1", status: "adopted", variant: 1, final: false, comment: "左を細く" }
  );
  assert.deepEqual(calls.map(([name]) => name), ["history", "saved", "flush", "sync", "render"]);
  assert.equal(ctx.pendingProposalFor(glyph), null, "a decided proposal leaves the queue at once");
  assert.deepEqual(Array.from(queue[0].replacedEdges), ["v-4-0"], "the decision carries what the glyph held before");
  ctx.decideProposal("adopted", true);
  assert.equal(queue.length, 1, "finishing an adopted glyph sends no second decision");
  assert.equal(glyph.status, "完成", "the finish button marks the hand-fixed glyph finished");
  assert.equal(calls.at(-1)[0], "next");
});

test("giving up on a hand fix puts the glyph back and rejects the proposal", () => {
  const glyph = { char: "路", status: "未完成", activeEdges: new Set(["v-4-0"]), lockedEdges: new Set(), activePoints: new Set(), candidateScores: {} };
  const queue = [];
  const history = [];
  let answer = false;
  const els = { proposalComment: { value: "" } };
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "adoptedVariantEdges", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "restoreAdoptedProposal", "giveUpAdoptedProposal", "glyphHistorySnapshot", "glyphShapeKey", "decideProposal"], {
    struckVariants: () => new Set(),
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    currentGlyph: () => glyph,
    isAllowedEdgeIdForGlyph: () => true,
    withHistory: (fn, target) => { history.push(target.char); fn(); },
    queuedProposalDecisions: () => queue,
    saveQueuedProposalDecisions: () => {},
    flushProposalDecisions: () => {},
    goToNextProposal: () => {},
    syncAllControls: () => {},
    renderAll: () => {},
    window: { confirm: () => answer },
    els,
    state: {
      proposalChar: "路", proposalVariant: 0,
      proposals: new Map([["路", { char: "路", status: "pending", createdAt: "T1", variants: [variant("h-0-0")] }]])
    }
  });

  ctx.decideProposal("adopted", false);
  glyph.activeEdges.add("h-2-2");
  ctx.decideProposal("rejected", false);
  assert.equal(queue.length, 1, "nothing changes when the reviewer cancels the confirmation");
  assert.equal(glyph.activeEdges.has("h-2-2"), true);

  answer = true;
  els.proposalComment.value = " 直せない ";
  ctx.decideProposal("rejected", false);
  assert.deepEqual([...glyph.activeEdges], ["v-4-0"], "the edges from before adoption come back");
  assert.equal(glyph.status, "未完成");
  assert.deepEqual(history, ["路", "路"], "both changes go through undo history");
  assert.equal(queue.length, 2);
  assert.deepEqual(
    { status: queue[1].status, variant: queue[1].variant, comment: queue[1].comment, createdAt: queue[1].createdAt },
    { status: "rejected", variant: null, comment: "直せない", createdAt: "T1" }
  );
  const item = ctx.state.proposals.get("路");
  assert.equal(item.status, "rejected");
  assert.equal(item.triedVariant, 0);
  assert.equal(ctx.adoptedUnfinishedProposalFor(glyph), null, "the glyph leaves the review queue");
});

test("a hand fix can start over from the adopted AI shape, even after erasing every line", () => {
  const glyph = { char: "老", status: "未完成", activeEdges: new Set(), lockedEdges: new Set(), activePoints: new Set(), candidateScores: {} };
  const queue = [];
  const history = [];
  let answer = false;
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "adoptedVariantEdges", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "restoreAdoptedProposal", "giveUpAdoptedProposal", "glyphHistorySnapshot", "glyphShapeKey", "decideProposal"], {
    struckVariants: () => new Set(),
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    currentGlyph: () => glyph,
    isAllowedEdgeIdForGlyph: (id) => id !== "h-9-9",
    withHistory: (fn, target) => { history.push(target.char); fn(); },
    queuedProposalDecisions: () => queue,
    saveQueuedProposalDecisions: () => {},
    flushProposalDecisions: () => {},
    goToNextProposal: () => {},
    syncAllControls: () => {},
    renderAll: () => {},
    window: { confirm: () => answer },
    els: { proposalComment: { value: "" } },
    state: {
      proposalChar: "老", proposalVariant: 0,
      proposals: new Map([["老", { char: "老", status: "adopted", chosen: 1, createdAt: "T1", variants: [variant("h-0-0"), variant("h-1-1", "h-9-9", "v-2-0")] }]])
    }
  });

  ctx.decideProposal("adopted", true);
  assert.equal(glyph.status, "未完成", "an empty glyph cannot be marked finished");
  ctx.decideProposal("adopted", false);
  assert.deepEqual([...glyph.activeEdges], ["h-1-1", "v-2-0"], "the adopted variant comes back without asking");
  assert.deepEqual([...glyph.lockedEdges], ["h-1-1", "v-2-0"]);
  glyph.activeEdges.add("h-3-3");
  ctx.decideProposal("adopted", false);
  assert.equal(glyph.activeEdges.has("h-3-3"), true, "a hand fix is kept when the reviewer cancels");
  answer = true;
  ctx.decideProposal("adopted", false);
  assert.deepEqual([...glyph.activeEdges], ["h-1-1", "v-2-0"]);
  assert.deepEqual(history, ["老", "老"], "each restore goes through undo history");
  assert.equal(queue.length, 0, "restoring sends no decision");
  assert.equal(ctx.state.proposals.get("老").status, "adopted");
});

test("one tap takes back the latest decision, on the device and on the server", () => {
  const makeGlyph = (char, ...edges) => ({ char, status: "未完成", activeEdges: new Set(edges), lockedEdges: new Set(edges), activePoints: new Set(), candidateScores: {} });
  const glyphs = [makeGlyph("段", "h-3-3"), makeGlyph("著")];
  const queue = [];
  let server = applyProposalBatch(emptyProposalDoc(), batch([
    { char: "段", variants: [variant("h-0-0"), variant("v-0-0")] },
    { char: "著", variants: [variant("h-1-1")] }
  ]), "T1").doc;
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "normalizeStatus", "glyphHistorySnapshot", "applyGlyphHistorySnapshot", "glyphShapeKey", "undoableDecision", "renderDecisionUndo", "undoLastDecision", "decideProposal"], {
    struckVariants: () => new Set(),
    GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    isAllowedEdgeIdForGlyph: () => true,
    pointFromId: () => true,
    withHistory: (fn) => fn(),
    queuedProposalDecisions: () => queue,
    saveQueuedProposalDecisions: () => {},
    flushProposalDecisions: () => { while (queue.length) server = applyProposalDecision(server, queue.shift(), "T2"); },
    clearGlyphSearch: () => {},
    syncAllControls: () => {},
    renderAll: () => {},
    els: { proposalComment: { value: "" }, proposalUndoBar: {}, proposalUndoText: {} },
    state: { glyphs, current: 0, proposalFilter: true, proposalBatch: "t", proposalChar: "段", proposalCreatedAt: "T1", proposalVariant: 1,
      proposals: new Map(Object.entries(JSON.parse(JSON.stringify(server.items)))) }
  });
  ctx.currentGlyph = () => glyphs[ctx.state.current];
  ctx.goToNextProposal = () => { ctx.state.current = 1; ctx.state.proposalFilter = false; };
  ctx.focusGlyph = (index) => { ctx.state.current = index; };

  ctx.els.proposalComment.value = "左を短く";
  ctx.decideProposal("adopted", true);
  assert.equal(server.items["段"].status, "adopted");
  assert.equal(glyphs[0].status, "完成");
  ctx.renderDecisionUndo();
  assert.equal(ctx.els.proposalUndoBar.hidden, false);
  assert.equal(ctx.els.proposalUndoText.textContent, "「段」を案2で完成にしました");

  ctx.undoLastDecision();
  assert.deepEqual([server.items["段"].status, server.items["段"].chosen, server.items["段"].decidedAt], ["pending", null, null]);
  assert.equal(ctx.state.proposals.get("段").status, "pending");
  assert.equal(Object.hasOwn(ctx.state.proposals.get("段"), "replacedEdges"), false);
  assert.deepEqual([...glyphs[0].activeEdges], ["h-3-3"], "the glyph holds what it held before");
  assert.equal(glyphs[0].status, "未完成");
  assert.deepEqual([ctx.state.current, ctx.state.proposalFilter, ctx.state.proposalVariant, ctx.els.proposalComment.value], [0, true, 1, "左を短く"]);
  ctx.renderDecisionUndo();
  assert.equal(ctx.els.proposalUndoBar.hidden, true, "one decision is taken back once");

  ctx.decideProposal("rejected", false);
  assert.equal(server.items["段"].status, "rejected");
  ctx.undoLastDecision();
  assert.equal(server.items["段"].status, "pending");
  assert.deepEqual([...glyphs[0].activeEdges], ["h-3-3"]);

  ctx.decideProposal("adopted", true);
  glyphs[0].activeEdges.add("d1-1-1");
  ctx.renderDecisionUndo();
  assert.equal(ctx.els.proposalUndoBar.hidden, true, "a later edit is never thrown away");
  ctx.undoLastDecision();
  assert.equal(server.items["段"].status, "adopted");
  assert.equal(glyphs[0].activeEdges.has("d1-1-1"), true);
});

// Three finished glyphs with drafts, two of them a pair, on a pretend server.
function redoReview() {
  const makeGlyph = (char) => ({ char, status: "完成", activeEdges: new Set(["h-3-3"]), lockedEdges: new Set(["h-3-3"]), activePoints: new Set(), candidateScores: {} });
  const glyphs = [makeGlyph("草"), makeGlyph("基"), makeGlyph("墓")];
  const queue = [];
  const drafts = [variant("h-0-0"), variant("v-0-0")];
  const doc = applyProposalBatch(emptyProposalDoc(), { batch: "redo-1", items: glyphs.map(({ char }) => ({ char, variants: drafts })) }, "T1").doc;
  const server = { doc };
  const ctx = contextFor(["pendingProposalFor", "adoptedUnfinishedProposalFor", "reviewQueueIndexes", "isLaterGlyph", "reviewFirst", "selectedProposalIndex", "applyProposalDecisionLocally", "sendProposalDecision", "normalizeStatus", "glyphHistorySnapshot", "applyGlyphHistorySnapshot", "glyphShapeKey", "undoableDecision", "renderDecisionUndo", "undoLastDecision", "goToNextProposal", "decideProposal"], {
    struckVariants: () => new Set(), GRID_COLS: 4, GRID_ROWS: 4,
    clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    isAllowedEdgeIdForGlyph: () => true, pointFromId: () => true, withHistory: (fn) => fn(),
    queuedProposalDecisions: () => queue, saveQueuedProposalDecisions: () => {},
    flushProposalDecisions: () => { while (queue.length) server.doc = applyProposalDecision(server.doc, queue.shift(), "T2"); },
    clearGlyphSearch: () => {}, syncAllControls: () => {}, renderAll: () => {},
    els: { proposalComment: { value: "" }, proposalUndoBar: {}, proposalUndoText: {} },
    state: { glyphs, current: 0, proposalFilter: true, proposalBatch: null, proposalChar: null, proposalCreatedAt: null, proposalVariant: 0,
      proposals: new Map(Object.entries(JSON.parse(JSON.stringify(doc.items)))) }
  });
  ctx.currentGlyph = () => glyphs[ctx.state.current];
  ctx.focusGlyph = (index) => { ctx.state.current = index; };
  const status = () => Object.fromEntries(glyphs.map(({ char }) => [char, server.doc.items[char].status]));
  const undoText = () => { ctx.renderDecisionUndo(); return ctx.els.proposalUndoBar.hidden ? "" : ctx.els.proposalUndoText.textContent; };
  return { ctx, glyphs, server, status, undoText };
}

test("a pair is one stop in the queue, decided and taken back with one tap", () => {
  const { ctx, glyphs, server, status, undoText } = redoReview();
  const [, base, grave] = glyphs;
  ctx.goToNextProposal();
  assert.equal(ctx.currentGlyph(), grave, "the pair opens at its first character, whatever the list order");
  ctx.goToNextProposal();
  assert.equal(ctx.currentGlyph().char, "草", "the second one is no stop of its own");
  ctx.goToNextProposal();

  ctx.decideProposal("adopted", true);
  assert.deepEqual(status(), { 草: "pending", 基: "pending", 墓: "pending" }, "nothing picked, nothing decided");
  ctx.state.pairPicks.set("墓", 1).set("基", 0);
  ctx.decideProposal("adopted", true);
  assert.deepEqual([[...grave.activeEdges], [...base.activeEdges]], [["v-0-0"], ["h-0-0"]]);
  assert.deepEqual(status(), { 草: "pending", 基: "adopted", 墓: "adopted" });
  assert.deepEqual([grave.status, base.status], ["完成", "完成"]);
  assert.equal(undoText(), "「墓」を案2、「基」を案1で完成にしました");
  assert.equal(ctx.currentGlyph().char, "草");

  ctx.undoLastDecision();
  assert.deepEqual([[...grave.activeEdges], [...base.activeEdges]], [["h-3-3"], ["h-3-3"]]);
  assert.deepEqual(status(), { 草: "pending", 基: "pending", 墓: "pending" });
  assert.deepEqual([ctx.currentGlyph(), ctx.state.pairPicks.get("墓"), ctx.state.pairPicks.get("基")], [grave, 1, 0]);

  ctx.decideProposal("rejected", false);
  assert.deepEqual([server.doc.items["墓"].comment, server.doc.items["基"].comment], ["いまの形を残した", "いまの形を残した"]);
  assert.deepEqual([[...grave.activeEdges], grave.status, base.status], [["h-3-3"], "完成", "完成"], "the finished pair stays as it was");
  assert.equal(undoText(), "「墓」「基」はいまの形のままにしました");
  ctx.undoLastDecision();

  ctx.decideProposal("adopted", false);
  assert.equal(ctx.proposalPair(grave), null, "taken apart, each character is looked at alone");
  ctx.state.proposalVariant = 0;
  ctx.decideProposal("adopted", true);
  assert.deepEqual(status(), { 草: "pending", 基: "pending", 墓: "adopted" });
  assert.equal(ctx.proposalPair(base), null, "one half left is no pair");
});

test("quick decisions can be taken back one after another, and a finished glyph never loses its shape", () => {
  const { ctx, glyphs, server, status, undoText } = redoReview();
  const [grass, , grave] = glyphs;
  ctx.selectedProposalIndex(ctx.pendingProposalFor(grass));
  ctx.state.proposalVariant = 1;
  ctx.decideProposal("rejected", false);
  assert.deepEqual([[...grass.activeEdges], grass.status, server.doc.items["草"].comment], [["h-3-3"], "完成", "いまの形を残した"], "keeping wins over a draft that was only picked");
  ctx.decideProposal("rejected", false);
  assert.deepEqual(status(), { 草: "rejected", 基: "rejected", 墓: "rejected" });
  assert.equal(ctx.state.proposalFilter, false, "the queue closes when nothing is left");
  assert.match(undoText(), /これで全部です$/);
  ctx.undoLastDecision();
  assert.equal(ctx.currentGlyph(), grave);
  assert.equal(undoText(), "「草」はいまの形のままにしました");
  ctx.undoLastDecision();
  assert.deepEqual([ctx.currentGlyph(), ctx.state.proposalFilter, undoText()], [grass, true, ""]);
  assert.deepEqual(status(), { 草: "pending", 基: "pending", 墓: "pending" });
});

test("a draft for a finished glyph shows the characters its reason names", () => {
  const glyph = (char, ...edges) => ({ char, activeEdges: new Set(edges) });
  const ctx = contextFor(["comparedGlyphs"], { state: { glyphs: [glyph("温", "h-0-0"), glyph("塩", "h-1-1"), glyph("益", "h-2-2"), glyph("血")] } });
  const names = (note) => ctx.comparedGlyphs({ char: "温", note }).map((other) => other.char).join("");
  assert.equal(names("皿の中が「塩」「益」の皿と違う。「血」とも「塩」とも"), "塩益", "drawn ones only, each once");
  assert.equal(names("「温」だけ右に寄っている"), "");
  assert.equal(names(undefined), "");
});

test("a taken-back decision still waiting to be sent survives a reload of the proposals", () => {
  const ctx = contextFor(["applyProposalDecisionLocally"], {});
  const items = new Map([["段", { char: "段", status: "pending", createdAt: "T1", chosen: null, variants: [variant("h-0-0")] }]]);
  for (const decision of [
    { char: "段", createdAt: "T1", status: "adopted", variant: 0, comment: "", decidedAt: "T2", replacedEdges: ["h-1-1"] },
    { char: "段", createdAt: "T1", status: "pending", variant: null, comment: "", decidedAt: "T3" }
  ]) ctx.applyProposalDecisionLocally(items, decision);
  assert.deepEqual([items.get("段").status, items.get("段").chosen, items.get("段").decidedAt], ["pending", null, null]);
});

test("the review row shows the real character beside every variant and says why each was drawn", () => {
  const element = (tag) => ({ tag, children: [], style: {}, dataset: {}, attributes: {}, hidden: false, textContent: "",
    classList: { set: new Set(), toggle(name, on) { on ? this.set.add(name) : this.set.delete(name); } },
    append(...nodes) { this.children.push(...nodes); }, replaceChildren(...nodes) { this.children = nodes; }, setAttribute(name, value) { this.attributes[name] = value; } });
  const cache = {};
  const els = new Proxy(cache, { get: (target, name) => (target[name] ??= element(name)) });
  const body = element("body");
  const glyph = { char: "処", status: "未完成", activeEdges: new Set() };
  const item = { char: "処", status: "pending", createdAt: "T1", batch: "t", note: "全体の話", variants: Array.from({ length: 6 }, (_, i) => ({ ...variant(`h-0-${i % 5}`), note: `理由${i + 1}` })) };
  const ctx = contextFor(["realGlyphTile", "proposalChoice", "selectedProposalIndex", "isLaterGlyph", "reviewCountText", "reviewFirst", "renderProposalPanel"], {
    els, document: { body, createElement: element },
    renderAiRequest() {}, renderDecisionUndo() {}, reviewQueueIndexes: () => [0], newestProposalBatch: () => "t",
    currentGlyph: () => glyph, pendingProposalFor: () => item, adoptedUnfinishedProposalFor: () => null,
    struckVariants: () => new Set(), clamp: (value, min, max) => Math.min(max, Math.max(min, value)),
    proposalPreviewGlyph: () => ({}), buildSvg: () => "<svg/>",
    state: { proposalFilter: true, proposalBatch: null, proposalChar: "処", proposalCreatedAt: "T1", proposalVariant: 1, reference: { font: "serif" }, glyphs: [glyph] }
  });
  ctx.renderProposalPanel();
  const tiles = els.proposalVariants.children;
  assert.equal(tiles.length, 7);
  assert.equal(tiles[0].children[0].textContent, "処");
  assert.deepEqual([els.proposalReason.textContent, els.proposalPick.textContent], ["全体の話", "理由2"]);
  assert.equal(els.proposalNote.textContent, "案2を選択中（全6案）");
  assert.deepEqual([...body.classList.set], ["is-reviewing", "is-choosing"]);

  glyph.activeEdges.add("h-3-3");
  ctx.state.proposalVariant = -1;
  ctx.renderProposalPanel();
  assert.deepEqual(els.proposalVariants.children.map((tile) => tile.children.at(-1).textContent), ["実物", "いまの形", "案1", "案2", "案3", "案4", "案5", "案6"]);
  assert.equal(els.proposalAdoptDone.textContent, "いまの形で完成");
  assert.equal(els.proposalNote.textContent, "いまの形を選択中（全6案）");
  assert.deepEqual([els.proposalAdopt.disabled, els.proposalStrike.disabled], [true, true]);

  ctx.state.proposalFilter = false;
  ctx.renderProposalPanel();
  assert.deepEqual([...body.classList.set], [], "outside the queue the full editor header stays");
});

test("the proposals API never touches the shared project file", async () => {
  const dataDir = mkdtempSync(join(tmpdir(), "trace-logo-proposals-"));
  const project = JSON.stringify({ version: 2, revision: 7, glyphs: [{ char: "路", activeEdges: [] }] });
  writeFileSync(join(dataDir, "shared-project.json"), project);
  const port = 20000 + Math.floor(Math.random() * 20000);
  const server = spawn(process.execPath, [fileURLToPath(new URL("../local-server.mjs", import.meta.url)), String(port), dataDir], { stdio: ["ignore", "pipe", "inherit"] });
  try {
    await new Promise((resolve, reject) => {
      server.stdout.once("data", resolve);
      server.once("exit", () => reject(new Error("server exited")));
    });
    const base = `http://127.0.0.1:${port}/api/proposals`;
    const post = (url, body) => fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

    let response = await fetch(base);
    assert.equal(response.headers.get("x-trace-logo-api"), "1");
    assert.deepEqual((await response.json()).items, {});

    response = await post(base, batch([{ char: "路", variants: [variant("h-0-0"), variant("v-0-0")] }]));
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).chars, ["路"]);
    assert.equal((await post(base, batch([{ char: "路", variants: [variant("h-9-9")] }]))).status, 400);
    assert.equal((await post(base, "not a batch")).status, 400);
    assert.equal((await post(`${base}/decide`, { char: "道", status: "rejected" })).status, 404);

    response = await post(`${base}/decide`, { char: "路", status: "adopted", variant: 1, comment: "ok" });
    assert.equal((await response.json()).proposals.items["路"].chosen, 1);
    const stored = JSON.parse(readFileSync(join(dataDir, "proposals.json"), "utf8"));
    assert.equal(stored.items["路"].status, "adopted");
    assert.equal(stored.revision, 2);
    assert.equal(readFileSync(join(dataDir, "shared-project.json"), "utf8"), project);
  } finally {
    server.kill();
    await new Promise((resolve) => server.once("exit", resolve));
    rmSync(dataDir, { recursive: true, force: true });
  }
});
