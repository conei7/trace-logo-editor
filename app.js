"use strict";

const DEFAULT_GRID_COLS = 6;
const DEFAULT_GRID_ROWS = 6;
const MIN_GRID_SIZE = 2;
const MAX_GRID_SIZE = 12;
const DIGIT_CHARS = splitGraphemes("0123456789");
const LATIN_CHARS = splitGraphemes("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz");
const LATIN_UPPER_CHARS = splitGraphemes("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
const HALF_SPACE_CHAR = " ";
const FULL_SPACE_CHAR = "　";
const WAVE_DASH_CHAR = "〜";
const HIRAGANA_CHARS = splitGraphemes(
  "あいうえおかきくけこさしすせそたちつてとなにぬねの" +
  "はひふへほまみむめもやゐゆゑよらりるれろわをん" +
  "ぁぃぅぇぉっゃゅょゎゕゖー゛゜"
);
const KATAKANA_CHARS = splitGraphemes(
  "アイウエオカキクケコサシスセソタチツテトナニヌネノ" +
  "ハヒフヘホマミムメモヤヰユヱヨラリルレロワヲン" +
  "ァィゥェォッャュョヮヵヶー゛゜"
);
const ASCII_SYMBOL_CHARS = splitGraphemes("!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~");
const FULL_WIDTH_SYMBOL_CHARS = splitGraphemes(
  "　、。，．・：；？！゛゜´｀¨＾￣＿ヽヾゝゞ〃仝々〆〇ー―‐／＼～" +
  "∥｜…‥‘’“”（）〔〕［］｛｝〈〉《》「」『』【】＋－±×÷＝≠＜＞≦≧" +
  "∞∴♂♀°′″℃￥＄￠￡％＃＆＊＠§☆★○●◎◇◆□■△▲▽▼※〒→←↑↓"
);
const COMPLETED_CHARS = splitGraphemes(
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
  "あいうえおかきくけこさしすせそたちつてとなにぬねの" +
  "はひふへほまみむめもやゐゆゑよらりるれろわをん" +
  "ぁぃぅぇぉっゃゅょゎゕゖ゛゜"
);
const TEST_CHARS = splitGraphemes("ABCDEあいうえお");
const KANJI_TEST_CHARS = splitGraphemes("日月火水木金土山川田人口本語技術工業東京千葉量車中美咲鬱魔齋");
const KANJI_GRADE_CHAR_SETS = {
  1: splitGraphemes("一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六"),
  2: splitGraphemes("引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話"),
  3: splitGraphemes("悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和"),
  4: splitGraphemes("愛案以衣位茨印英栄媛塩岡億加果貨課芽賀改械害街各覚潟完官管関観願岐希季旗器機議求泣給挙漁共協鏡競極熊訓軍郡群径景芸欠結建健験固功好香候康佐差菜最埼材崎昨札刷察参産散残氏司試児治滋辞鹿失借種周祝順初松笑唱焼照城縄臣信井成省清静席積折節説浅戦選然争倉巣束側続卒孫帯隊達単置仲沖兆低底的典伝徒努灯働特徳栃奈梨熱念敗梅博阪飯飛必票標不夫付府阜富副兵別辺変便包法望牧末満未民無約勇要養浴利陸良料量輪類令冷例連老労録"),
  5: splitGraphemes("圧囲移因永営衛易益液演応往桜可仮価河過快解格確額刊幹慣眼紀基寄規喜技義逆久旧救居許境均禁句型経潔件険検限現減故個護効厚耕航鉱構興講告混査再災妻採際在財罪殺雑酸賛士支史志枝師資飼示似識質舎謝授修述術準序招証象賞条状常情織職制性政勢精製税責績接設絶祖素総造像増則測属率損貸態団断築貯張停提程適統堂銅導得毒独任燃能破犯判版比肥非費備評貧布婦武復複仏粉編弁保墓報豊防貿暴脈務夢迷綿輸余容略留領歴"),
  6: splitGraphemes("胃異遺域宇映延沿恩我灰拡革閣割株干巻看簡危机揮貴疑吸供胸郷勤筋系敬警劇激穴券絹権憲源厳己呼誤后孝皇紅降鋼刻穀骨困砂座済裁策冊蚕至私姿視詞誌磁射捨尺若樹収宗就衆従縦縮熟純処署諸除承将傷障蒸針仁垂推寸盛聖誠舌宣専泉洗染銭善奏窓創装層操蔵臓存尊退宅担探誕段暖値宙忠著庁頂腸潮賃痛敵展討党糖届難乳認納脳派拝背肺俳班晩否批秘俵腹奮並陛閉片補暮宝訪亡忘棒枚幕密盟模訳郵優預幼欲翌乱卵覧裏律臨朗論")
};
const KANJI_ELEMENTARY_CHARS = uniqueChars(Object.values(KANJI_GRADE_CHAR_SETS).flat());
const KANJI_PART_NAME_GROUPS = [
  { id: "left", label: "左偏", names: "亻 冫 氵 扌 忄 彳 犭 礻 衤 訁 阝 女 子 山 土 王 木 禾 米 糹 纟 金 釒 貝 車 馬 魚 虫 弓 口 日 月 火 牜 牛 田 目 石 矢 ⻊ 足 耳 舟 酉 飠 食 歹 片 巾 立 白 角 夕 方 舌 里" },
  { id: "right", label: "右旁", names: "刂 阝 卩 力 寸 攵 欠 頁 見 斤 殳 隹 鳥 又" },
  { id: "top", label: "冠", names: "宀 冖 艹 ⺾ 竹 ⺮ 雨 穴 爫 癶 罒 ⺌ 小 髟 亠 八 十 士 大 羽 羊 老 曰" },
  { id: "bottom", label: "脚", names: "灬 心 皿 貝 儿 廾 土 女 手 寸" },
  { id: "frame", label: "構", names: "門 囗 匚 匸 冂 勹 气 行 弋 戈" },
  { id: "hang", label: "垂", names: "广 疒 厂 尸 戸 麻 虍 鹿" },
  { id: "wrap", label: "繞", names: "辶 ⻌ 廴 走 鬼 尢 兀" }
];
const KANJI_PART_CHARS = uniqueChars(KANJI_PART_NAME_GROUPS.flatMap((group) => group.names.split(/\s+/).filter(Boolean)));
const RADICAL_PART_VARIANTS = {
  9: "亻", 10: "兀", 18: "刂", 42: "⺌", 61: "忄", 63: "戸", 64: "扌",
  66: "攵", 85: "氵", 86: "灬", 87: "爫", 93: "牜", 94: "犭", 96: "王", 113: "礻",
  118: "⺮", 120: "糹 纟", 122: "罒", 130: "月", 140: "艹 ⺾", 145: "衤",
  149: "訁", 157: "⻊", 162: "辶 ⻌", 163: "阝", 167: "釒", 170: "阝", 184: "飠"
};
const KANA_CHARS = uniqueChars([...HIRAGANA_CHARS, ...KATAKANA_CHARS]);
const ALL_TARGET_CHARS = uniqueChars([
  ...DIGIT_CHARS,
  ...LATIN_CHARS,
  ...HIRAGANA_CHARS,
  ...KATAKANA_CHARS,
  HALF_SPACE_CHAR,
  ...ASCII_SYMBOL_CHARS,
  FULL_SPACE_CHAR,
  ...FULL_WIDTH_SYMBOL_CHARS,
  WAVE_DASH_CHAR
]);
const FOLDER_FILTERS = [
  { id: "all", label: "全部" },
  { id: "todo", label: "未完成" },
  { id: "done", label: "完成" },
  { id: "digit", label: "数字" },
  { id: "latin", label: "英字" },
  { id: "hiragana", label: "ひらがな" },
  { id: "katakana", label: "カタカナ" },
  { id: "symbol", label: "記号" },
  { id: "kanji", label: "漢字" },
  { id: "other", label: "その他" }
];
const STATUS = ["未完成", "完成"];
const STORAGE_KEY = "trace-logo-editor:v1";
const SESSION_STORAGE_KEY = "trace-logo-editor:session";
const FONT_EXPORT_STORAGE_KEY = "trace-logo-editor:font-export";
const REMOTE_PROJECT_ENDPOINT = "/api/project";
const REMOTE_PROJECT_PATCH_ENDPOINT = "/api/project/patch";
const REMOTE_PROJECT_REVISION_ENDPOINT = "/api/project/revision";
const REMOTE_SAVE_DEBOUNCE_MS = 900;
const REMOTE_SAVE_RETRY_MS = 5000;
const REMOTE_REFRESH_INTERVAL_MS = 30000;
const UNSENT_STORAGE_KEY = "trace-logo-editor:unsent";
const SYNC_MIGRATION_STORAGE_KEY = "trace-logo-editor:sync-v2";
const SET_ASIDE_STORAGE_KEY = "trace-logo-editor:set-aside";
const REMOTE_PROPOSALS_ENDPOINT = "/api/proposals";
const PROPOSAL_DECISIONS_STORAGE_KEY = "trace-logo-editor:proposal-decisions";
const PROPOSAL_FILTER_ID = "proposals";
const PROPOSAL_NEW_FILTER_ID = "proposals-new";
// Variants the reviewer struck out while weeding, kept on this device only:
// { [char]: { createdAt, indexes: [...] } }. A redrawn proposal starts clean.
const STRUCK_STORAGE_KEY = "trace-logo-struck-variants";
// A second tap this soon after a decision was meant for the character that has just left.
const DECISION_TAP_GAP_MS = 350;
// The reviewer's own drawing, picked in the row of drafts instead of one of them.
const OWN_SHAPE = -1;
const OWN_SHAPE_COMMENT = "いまの形を残した";
// Two finished characters that read as each other because their tops are swapped: changing only one
// makes both look the same, so their drafts are shown on one screen and decided with one tap.
const DECIDE_TOGETHER = [["墓", "基"]];

let GRID_COLS = DEFAULT_GRID_COLS;
let GRID_ROWS = DEFAULT_GRID_ROWS;
let EDGES = createEdges(GRID_COLS, GRID_ROWS);
let EDGE_BY_ID = new Map(EDGES.map((edge) => [edge.id, edge]));
let remoteSaveAvailable = false;
let remoteSaveTimer = 0;
let remoteSaveInFlight = false;
let pendingRemoteSaveJson = "";
// What the running save carries, or a save whose answer never came: the server may hold it already.
let remoteSaveSent = null;
let remoteProjectBaseline = null;
let offlineBaseline = null;
let carriedUnsent = null;
let remoteRefreshInFlight = false;
let partNameGlyphChar = null;
let proposalDecisionQueue = null;
let proposalDecisionFlushInFlight = false;
let listRevealedIndex = null;
let lastDecisionTapAt = -Infinity;

const DEFAULT_TRANSFORM = {
  scale: 0.86,
  offsetX: 0,
  offsetY: 0.04,
  weight: 0
};

const DEFAULT_REFERENCE = {
  font: "system-ui, sans-serif",
  transform: { ...DEFAULT_TRANSFORM }
};

const DEFAULT_AUTO = {
  sensitivity: 56,
  density: 60,
  probe: 24,
  bias: 0,
  connect: 20,
  simplify: 35
};

const DEFAULT_PREVIEW = {
  text: "ABCDE あいうえお",
  size: 56,
  tracking: 0,
  weight: 10,
  spacing: "mono"
};

const DEFAULT_VIEW = {
  showReference: true,
  showGrid: true,
  showConfidence: true,
  showPreview: true,
  showBaseline: true,
  baselineFromBottom: 1,
  referenceOpacity: 0.24
};

const state = {
  gridCols: DEFAULT_GRID_COLS,
  gridRows: DEFAULT_GRID_ROWS,
  glyphs: TEST_CHARS.map(createGlyph),
  preview: { ...DEFAULT_PREVIEW },
  folderFilter: "all",
  glyphSearch: "",
  kanjiMode: false,
  kanjiGradeFilter: "all",
  kanjiListStrokeWidth: 9,
  current: 0,
  mode: "toggle",
  savedAt: null,
  customFonts: [],
  parts: [],
  proposals: new Map(),
  proposalsReachable: false,
  proposalRequest: null,
  aiRequestError: "",
  proposalFilter: false,
  // With proposalFilter on, limits the queue to one batch (the 新着 tab). null means every batch.
  proposalBatch: null,
  proposalChar: null,
  proposalCreatedAt: null,
  proposalVariant: 0,
  // The decisions of this sitting that moved on to the next character, latest last, so taps can take
  // them back one after another. Each entry holds one character, or both of a pair.
  decisionLog: [],
  // For a pair decided together: the shape picked for each character, and the pairs taken apart.
  pairPicks: new Map(),
  splitPairs: new Set(),
  reference: {
    font: DEFAULT_REFERENCE.font,
    transform: { ...DEFAULT_REFERENCE.transform }
  },
  view: { ...DEFAULT_VIEW },
  undoStack: new Map(),
  redoStack: new Map(),
  historyStart: null,
  duplicateExactChars: new Set(),
  drawing: false,
  rightErase: false,
  lastEdgeId: null,
  pendingToggle: null,
  pendingToggleType: null,
  longPressTimer: null,
  longPressHandled: false
};

const els = {
  charList: document.getElementById("charList"),
  folderTabs: document.getElementById("folderTabs"),
  glyphSearch: document.getElementById("glyphSearch"),
  glyphSearchResult: document.getElementById("glyphSearchResult"),
  glyphCount: document.getElementById("glyphCount"),
  charSetInput: document.getElementById("charSetInput"),
  applyCharSet: document.getElementById("applyCharSet"),
  testSet: document.getElementById("testSet"),
  allSet: document.getElementById("allSet"),
  latinSet: document.getElementById("latinSet"),
  kanaSet: document.getElementById("kanaSet"),
  kataSet: document.getElementById("kataSet"),
  symbolSet: document.getElementById("symbolSet"),
  kanjiSet: document.getElementById("kanjiSet"),
  partSet: document.getElementById("partSet"),
  completedSet: document.getElementById("completedSet"),
  markCompleted: document.getElementById("markCompleted"),
  charSetNote: document.getElementById("charSetNote"),
  currentChar: document.getElementById("currentChar"),
  currentWidthBadge: document.getElementById("currentWidthBadge"),
  prevGlyph: document.getElementById("prevGlyph"),
  glyphSelect: document.getElementById("glyphSelect"),
  nextGlyph: document.getElementById("nextGlyph"),
  statusToggle: document.getElementById("statusToggle"),
  proposalJump: document.getElementById("proposalJump"),
  proposalNewJump: document.getElementById("proposalNewJump"),
  proposalWeed: document.getElementById("proposalWeed"),
  proposalStrike: document.getElementById("proposalStrike"),
  proposalUnstrike: document.getElementById("proposalUnstrike"),
  proposalPanel: document.getElementById("proposalPanel"),
  proposalNote: document.getElementById("proposalNote"),
  proposalNext: document.getElementById("proposalNext"),
  proposalVariants: document.getElementById("proposalVariants"),
  proposalComment: document.getElementById("proposalComment"),
  proposalAdoptDone: document.getElementById("proposalAdoptDone"),
  proposalAdopt: document.getElementById("proposalAdopt"),
  proposalReject: document.getElementById("proposalReject"),
  proposalReason: document.getElementById("proposalReason"),
  proposalRefs: document.getElementById("proposalRefs"),
  proposalPick: document.getElementById("proposalPick"),
  proposalActions: document.getElementById("proposalActions"),
  proposalUndoBar: document.getElementById("proposalUndoBar"),
  proposalUndoText: document.getElementById("proposalUndoText"),
  proposalUndo: document.getElementById("proposalUndo"),
  aiRequestPanel: document.getElementById("aiRequestPanel"),
  aiRequestStatus: document.getElementById("aiRequestStatus"),
  aiRequestNote: document.getElementById("aiRequestNote"),
  aiRequestSend: document.getElementById("aiRequestSend"),
  canvas: document.getElementById("editorCanvas"),
  previewCanvas: document.getElementById("previewCanvas"),
  previewText: document.getElementById("previewText"),
  sentencePreview: document.getElementById("sentencePreview"),
  previewSize: document.getElementById("previewSize"),
  previewSizeValue: document.getElementById("previewSizeValue"),
  previewTracking: document.getElementById("previewTracking"),
  previewTrackingValue: document.getElementById("previewTrackingValue"),
  previewWeight: document.getElementById("previewWeight"),
  previewWeightValue: document.getElementById("previewWeightValue"),
  previewSpacingButtons: document.querySelectorAll("[data-preview-spacing]"),
  kanjiMode: document.getElementById("kanjiMode"),
  insertRadical: document.getElementById("insertRadical"),
  currentRadicals: document.getElementById("currentRadicals"),
  currentRadicalsLabel: document.getElementById("currentRadicalsLabel"),
  currentRadicalsValue: document.getElementById("currentRadicalsValue"),
  undoButton: document.getElementById("undoButton"),
  redoButton: document.getElementById("redoButton"),
  showReference: document.getElementById("showReference"),
  showGrid: document.getElementById("showGrid"),
  showPreview: document.getElementById("showPreview"),
  showBaseline: document.getElementById("showBaseline"),
  baselineFromBottom: document.getElementById("baselineFromBottom"),
  baselineFromBottomValue: document.getElementById("baselineFromBottomValue"),
  kanjiListStrokeWidth: document.getElementById("kanjiListStrokeWidth"),
  kanjiListStrokeWidthValue: document.getElementById("kanjiListStrokeWidthValue"),
  referenceOpacity: document.getElementById("referenceOpacity"),
  referenceOpacityValue: document.getElementById("referenceOpacityValue"),
  gridCols: document.getElementById("gridCols"),
  gridColsValue: document.getElementById("gridColsValue"),
  gridRows: document.getElementById("gridRows"),
  gridRowsValue: document.getElementById("gridRowsValue"),
  kanjiGridButtons: document.querySelectorAll("[data-kanji-grid]"),
  partNameSelect: document.getElementById("partNameSelect"),
  partNameInput: document.getElementById("partNameInput"),
  partCustomNameRow: document.getElementById("partCustomNameRow"),
  savePart: document.getElementById("savePart"),
  partCount: document.getElementById("partCount"),
  radicalMatchNote: document.getElementById("radicalMatchNote"),
  partLibrary: document.getElementById("partLibrary"),
  fontSelect: document.getElementById("fontSelect"),
  fontUpload: document.getElementById("fontUpload"),
  refScale: document.getElementById("refScale"),
  refScaleValue: document.getElementById("refScaleValue"),
  refOffsetX: document.getElementById("refOffsetX"),
  refOffsetXValue: document.getElementById("refOffsetXValue"),
  refOffsetY: document.getElementById("refOffsetY"),
  refOffsetYValue: document.getElementById("refOffsetYValue"),
  refWeight: document.getElementById("refWeight"),
  refWeightValue: document.getElementById("refWeightValue"),
  alignLeft: document.getElementById("alignLeft"),
  alignUp: document.getElementById("alignUp"),
  alignDown: document.getElementById("alignDown"),
  alignRight: document.getElementById("alignRight"),
  mirrorX: document.getElementById("mirrorX"),
  mirrorY: document.getElementById("mirrorY"),
  rotateCW: document.getElementById("rotateCW"),
  clearGlyph: document.getElementById("clearGlyph"),
  saveJson: document.getElementById("saveJson"),
  exportSvg: document.getElementById("exportSvg"),
  exportFont: document.getElementById("exportFont"),
  fontExportName: document.getElementById("fontExportName"),
  fontExportWeight: document.getElementById("fontExportWeight"),
  fontExportWeightValue: document.getElementById("fontExportWeightValue"),
  fontExportNote: document.getElementById("fontExportNote"),
  loadJson: document.getElementById("loadJson"),
  duplicateThreshold: document.getElementById("duplicateThreshold"),
  duplicateThresholdValue: document.getElementById("duplicateThresholdValue"),
  checkDuplicates: document.getElementById("checkDuplicates"),
  clearDuplicates: document.getElementById("clearDuplicates"),
  duplicateCompare: document.getElementById("duplicateCompare"),
  duplicateResults: document.getElementById("duplicateResults")
};

const ctx = els.canvas.getContext("2d", { willReadFrequently: false });
const previewCtx = els.previewCanvas.getContext("2d");

init();

async function init() {
  await loadInitialProject();
  loadFontExportSettings();
  bindEvents();
  syncAllControls();
  resizeCanvases();
  renderAll();
  loadProposals();
}

function createEdges(cols, rows) {
  const edges = [];
  for (let y = 0; y <= rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      edges.push({ id: `h-${x}-${y}`, type: "h", x1: x, y1: y, x2: x + 1, y2: y });
    }
  }
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x <= cols; x += 1) {
      edges.push({ id: `v-${x}-${y}`, type: "v", x1: x, y1: y, x2: x, y2: y + 1 });
    }
  }
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      edges.push({ id: `d1-${x}-${y}`, type: "d1", x1: x, y1: y, x2: x + 1, y2: y + 1 });
      edges.push({ id: `d2-${x}-${y}`, type: "d2", x1: x + 1, y1: y, x2: x, y2: y + 1 });
    }
  }
  return edges;
}

function setGridSize(nextCols, nextRows, options = {}) {
  const cols = clampGridSize(nextCols);
  const rows = clampGridSize(nextRows);
  if (cols === GRID_COLS && rows === GRID_ROWS) return;

  const oldCols = GRID_COLS;
  const oldRows = GRID_ROWS;
  const oldEdgeById = EDGE_BY_ID;
  GRID_COLS = cols;
  GRID_ROWS = rows;
  state.gridCols = GRID_COLS;
  state.gridRows = GRID_ROWS;
  EDGES = createEdges(GRID_COLS, GRID_ROWS);
  EDGE_BY_ID = new Map(EDGES.map((edge) => [edge.id, edge]));

  if (options.remap !== false) {
    for (const glyph of state.glyphs) {
      const hadActiveEdges = glyph.activeEdges.size > 0;
      glyph.activeEdges = remapEdgeSet(glyph.activeEdges, oldCols, oldRows, GRID_COLS, GRID_ROWS, oldEdgeById);
      glyph.lockedEdges = remapEdgeSet(glyph.lockedEdges, oldCols, oldRows, GRID_COLS, GRID_ROWS, oldEdgeById);
      glyph.activePoints = remapPointSet(glyph.activePoints || new Set(), oldCols, oldRows, GRID_COLS, GRID_ROWS);
      glyph.candidateScores = {};
      if (hadActiveEdges && glyph.status !== "完成") {
        glyph.status = "未完成";
      }
    }
  }
  clearGlyphHistory();
}

function setKanjiGrid(size) {
  if (Number(size) !== 4) return;
  setGridSize(4, 4);
  persist();
  syncAllControls();
  renderAll();
}

function setGridSizeWithHistory(cols, rows) {
  setGridSize(cols, rows);
  persist();
  syncAllControls();
  renderAll();
}

function enterKanjiMode(gradeOrChars = "all") {
  const isCustomSet = Array.isArray(gradeOrChars);
  useCharSet(isCustomSet ? gradeOrChars : KANJI_ELEMENTARY_CHARS);
  state.kanjiMode = true;
  state.kanjiGradeFilter = isCustomSet ? "all" : normalizeKanjiGrade(gradeOrChars);
  state.folderFilter = "kanji";
  state.proposalFilter = false;
  state.view.showReference = true;
  if (GRID_COLS !== 4 || GRID_ROWS !== 4) setKanjiGrid(4);
  moveCurrentIntoVisibleKanjiGrade();
  els.charSetNote.textContent = `漢字モード: ${state.kanjiGradeFilter === "all" ? "小学校" : `${state.kanjiGradeFilter}年`} / 4x4固定 / 斜めあり / 点なし`;
  syncAllControls();
  renderAll();
  persist();
}

function normalizeKanjiGrade(grade) {
  return grade === "all" || KANJI_GRADE_CHAR_SETS[grade] ? String(grade) : "all";
}

function setKanjiGradeFilter(grade) {
  clearGlyphSearch();
  const hasElementaryUniverse = KANJI_ELEMENTARY_CHARS.every((char) => state.glyphs.some((glyph) => glyph.char === char));
  if (!state.kanjiMode || !hasElementaryUniverse) {
    enterKanjiMode(grade);
    return;
  }
  state.kanjiMode = true;
  state.kanjiGradeFilter = normalizeKanjiGrade(grade);
  state.folderFilter = "kanji";
  state.proposalFilter = false;
  moveCurrentIntoVisibleKanjiGrade();
  els.charSetNote.textContent = `漢字一覧: ${state.kanjiGradeFilter === "all" ? "小学校" : `${state.kanjiGradeFilter}年`} / ${state.glyphs.length}字を保持`;
  syncAllControls();
  renderAll();
  persist();
}

function moveCurrentIntoVisibleKanjiGrade() {
  const visible = getVisibleGlyphs();
  if (visible.length === 0) return;
  if (!visible.some(({ index }) => index === state.current)) {
    state.current = visible[0].index;
  }
}

function clampGridSize(value) {
  return clamp(Math.round(Number(value) || DEFAULT_GRID_COLS), MIN_GRID_SIZE, MAX_GRID_SIZE);
}

function remapEdgeSet(edgeIds, oldCols, oldRows, newCols, newRows, oldEdgeById) {
  const next = new Set();
  for (const id of edgeIds) {
    const edge = oldEdgeById.get(id);
    if (!edge) continue;
    for (const nextId of remapEdge(edge, oldCols, oldRows, newCols, newRows)) {
      if (EDGE_BY_ID.has(nextId)) next.add(nextId);
    }
  }
  return next;
}

function remapEdge(edge, oldCols, oldRows, newCols, newRows) {
  const scaleX = newCols / oldCols;
  const scaleY = newRows / oldRows;
  if (edge.type === "d1" || edge.type === "d2") {
    const x1 = clamp(Math.round(edge.x1 * scaleX), 0, newCols);
    const y1 = clamp(Math.round(edge.y1 * scaleY), 0, newRows);
    const x2 = clamp(Math.round(edge.x2 * scaleX), 0, newCols);
    const y2 = clamp(Math.round(edge.y2 * scaleY), 0, newRows);
    return diagonalEdgeIdsBetween({ x: x1, y: y1 }, { x: x2, y: y2 });
  }
  if (edge.type === "h") {
    const y = clamp(Math.round(edge.y1 * scaleY), 0, newRows);
    let x1 = clamp(Math.round(edge.x1 * scaleX), 0, newCols);
    let x2 = clamp(Math.round(edge.x2 * scaleX), 0, newCols);
    if (x1 === x2) x2 = clamp(x1 + 1, 1, newCols);
    const from = Math.min(x1, x2);
    const to = Math.max(x1, x2);
    return range(from, to).map((x) => `h-${x}-${y}`);
  }

  const x = clamp(Math.round(edge.x1 * scaleX), 0, newCols);
  let y1 = clamp(Math.round(edge.y1 * scaleY), 0, newRows);
  let y2 = clamp(Math.round(edge.y2 * scaleY), 0, newRows);
  if (y1 === y2) y2 = clamp(y1 + 1, 1, newRows);
  const from = Math.min(y1, y2);
  const to = Math.max(y1, y2);
  return range(from, to).map((y) => `v-${x}-${y}`);
}

function remapPointSet(pointIds, oldCols, oldRows, newCols, newRows) {
  const scaleX = newCols / oldCols;
  const scaleY = newRows / oldRows;
  const remapped = new Set();
  for (const id of pointIds || []) {
    const match = /^p-(\d+)-(\d+)$/.exec(id);
    if (!match) continue;
    const x = clamp(Math.round(Number(match[1]) * scaleX), 0, newCols);
    const y = clamp(Math.round(Number(match[2]) * scaleY), 0, newRows);
    remapped.add(pointId(x, y));
  }
  return remapped;
}

function range(from, to) {
  const values = [];
  for (let value = from; value < to; value += 1) values.push(value);
  return values;
}

function createGlyph(char) {
  return {
    char,
    activeEdges: new Set(),
    lockedEdges: new Set(),
    activePoints: new Set(),
    candidateScores: {},
    referenceFont: "system-ui, sans-serif",
    referenceTransform: { ...DEFAULT_TRANSFORM },
    autoSettings: { ...DEFAULT_AUTO },
    status: "未完成"
  };
}

function bindEvents() {
  suppressButtonDoubleTapZoom();
  window.addEventListener("resize", resizeCanvases);
  window.addEventListener("pagehide", flushRemoteSaveOnPageHide);
  populatePartNameSelect();

  els.charList.addEventListener("click", (event) => {
    const card = event.target.closest("[data-index]");
    if (!card) return;
    state.current = Number(card.dataset.index);
    syncAllControls();
    persist();
    renderAll();
  });

  els.glyphSelect.addEventListener("change", () => {
    state.current = Number(els.glyphSelect.value);
    syncAllControls();
    persist();
    renderAll();
  });
  els.prevGlyph.addEventListener("click", () => goToRelativeGlyph(-1));
  els.nextGlyph.addEventListener("click", () => goToRelativeGlyph(1));

  els.applyCharSet.addEventListener("click", () => applyCharSet(els.charSetInput.value));
  els.testSet.addEventListener("click", () => useCharSet(TEST_CHARS));
  els.allSet.addEventListener("click", () => useCharSet(ALL_TARGET_CHARS));
  els.latinSet.addEventListener("click", () => useCharSet([...DIGIT_CHARS, ...LATIN_CHARS]));
  els.kanaSet.addEventListener("click", () => useCharSet(HIRAGANA_CHARS));
  els.kataSet.addEventListener("click", () => useCharSet(KATAKANA_CHARS));
  els.symbolSet.addEventListener("click", () => useCharSet(uniqueChars([
    HALF_SPACE_CHAR,
    ...ASCII_SYMBOL_CHARS,
    FULL_SPACE_CHAR,
    ...FULL_WIDTH_SYMBOL_CHARS,
    WAVE_DASH_CHAR
  ])));
  document.querySelectorAll("[data-symbol-width]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.symbolWidth === "half") {
        useCharSet([HALF_SPACE_CHAR, ...ASCII_SYMBOL_CHARS]);
        setGridSizeWithHistory(2, 3);
      } else {
        useCharSet(uniqueChars([FULL_SPACE_CHAR, ...FULL_WIDTH_SYMBOL_CHARS, WAVE_DASH_CHAR]));
        setGridSizeWithHistory(3, 4);
      }
    });
  });
  els.kanjiMode.addEventListener("click", enterKanjiMode);
  els.kanjiSet.addEventListener("click", enterKanjiMode);
  document.querySelectorAll("[data-kanji-grade]").forEach((button) => {
    button.addEventListener("click", () => {
      setKanjiGradeFilter(button.dataset.kanjiGrade);
    });
  });
  els.partSet.addEventListener("click", () => {
    enterKanjiMode(KANJI_PART_CHARS);
  });
  els.completedSet.addEventListener("click", () => useCharSet(COMPLETED_CHARS));
  els.markCompleted.addEventListener("click", markCompletedGlyphs);

  els.folderTabs.addEventListener("click", (event) => {
    const button = event.target.closest("[data-folder]");
    if (!button) return;
    clearGlyphSearch();
    if (button.dataset.folder === PROPOSAL_FILTER_ID) {
      showProposalQueue();
      return;
    }
    if (button.dataset.folder === PROPOSAL_NEW_FILTER_ID) {
      showProposalQueue(newestProposalBatch());
      return;
    }
    state.proposalFilter = false;
    state.folderFilter = button.dataset.folder;
    persist();
    renderAll();
  });

  const updateGlyphSearch = () => {
    state.glyphSearch = els.glyphSearch.value.normalize("NFC").trim();
    renderList();
    els.charList.scrollTop = 0;
    els.charList.scrollLeft = 0;
  };
  els.glyphSearch.addEventListener("input", (event) => {
    if (!event.isComposing) updateGlyphSearch();
  });
  els.glyphSearch.addEventListener("compositionend", updateGlyphSearch);
  els.glyphSearch.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;
    if (event.key === "Escape") {
      clearGlyphSearch();
      renderList();
    } else if (event.key === "Enter" && state.glyphSearch) {
      const first = getVisibleGlyphs()[0];
      if (first) {
        focusGlyph(first.index);
        els.glyphSearch.blur();
      }
    }
  });

  els.statusToggle.addEventListener("click", () => {
    withHistory(() => {
      const glyph = currentGlyph();
      glyph.status = glyph.status === "完成" ? "未完成" : "完成";
    });
    syncStatusToggle();
    renderAll();
  });

  els.insertRadical.addEventListener("click", insertCurrentRadical);

  els.proposalJump.addEventListener("click", () => {
    if (!state.proposalFilter || state.proposalBatch) {
      showProposalQueue();
      return;
    }
    state.proposalFilter = false;
    renderAll();
  });
  els.proposalNewJump.addEventListener("click", () => {
    if (state.proposalFilter && state.proposalBatch) {
      state.proposalFilter = false;
      renderAll();
      return;
    }
    showProposalQueue(newestProposalBatch());
  });
  els.proposalNext.addEventListener("click", goToNextProposal);
  els.proposalStrike.addEventListener("click", strikeSelectedVariant);
  els.proposalUnstrike.addEventListener("click", () => {
    const item = pendingProposalFor(currentGlyph());
    if (!item) return;
    setStruckVariants(item, []);
    renderAll();
  });
  els.proposalVariants.addEventListener("click", (event) => {
    const button = event.target.closest("[data-proposal-variant]");
    if (!button) return;
    const variant = Number(button.dataset.proposalVariant);
    if (button.dataset.proposalChar) state.pairPicks.set(button.dataset.proposalChar, variant);
    else state.proposalVariant = variant;
    renderAll();
  });
  els.proposalAdoptDone.addEventListener("click", () => tapDecision("adopted", true));
  els.proposalAdopt.addEventListener("click", () => tapDecision("adopted", false));
  els.proposalReject.addEventListener("click", () => tapDecision("rejected", false));
  els.proposalUndo.addEventListener("click", undoLastDecision);
  els.aiRequestSend.addEventListener("click", sendAiRequest);
  els.aiRequestNote.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) sendAiRequest();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    refreshRemoteProject();
    loadProposals();
  });
  window.addEventListener("hashchange", openReviewLink);
  window.setInterval(refreshRemoteProject, REMOTE_REFRESH_INTERVAL_MS);

  els.undoButton.addEventListener("click", undo);
  els.redoButton.addEventListener("click", redo);

  bindViewCheckbox(els.showReference, "showReference");
  bindViewCheckbox(els.showGrid, "showGrid");
  bindViewCheckbox(els.showPreview, "showPreview");
  bindViewCheckbox(els.showBaseline, "showBaseline");

  els.baselineFromBottom.addEventListener("input", () => {
    state.view.baselineFromBottom = Number(els.baselineFromBottom.value);
    syncBaselineControl();
    persist();
    renderAll();
  });

  els.kanjiListStrokeWidth.addEventListener("input", () => {
    state.kanjiListStrokeWidth = Number(els.kanjiListStrokeWidth.value);
    els.kanjiListStrokeWidthValue.value = String(state.kanjiListStrokeWidth);
    renderList();
    persist();
  });

  els.referenceOpacity.addEventListener("input", () => {
    state.view.referenceOpacity = Number(els.referenceOpacity.value) / 100;
    els.referenceOpacityValue.value = `${els.referenceOpacity.value}%`;
    persist();
    renderAll();
  });

  els.gridCols.addEventListener("input", () => {
    if (state.kanjiMode) {
      syncAllControls();
      return;
    }
    setGridSize(els.gridCols.value, GRID_ROWS);
    persist();
    syncAllControls();
    renderAll();
  });

  els.gridRows.addEventListener("input", () => {
    if (state.kanjiMode) {
      syncAllControls();
      return;
    }
    setGridSize(GRID_COLS, els.gridRows.value);
    persist();
    syncAllControls();
    renderAll();
  });

  els.kanjiGridButtons.forEach((button) => {
    button.addEventListener("click", () => setKanjiGrid(button.dataset.kanjiGrid));
  });

  els.partNameSelect.addEventListener("change", syncPartCustomNameVisibility);
  els.savePart.addEventListener("click", saveCurrentAsPart);

  els.partLibrary.addEventListener("click", (event) => {
    const button = event.target.closest("[data-part-action]");
    if (!button) return;
    if (button.dataset.partAction === "paste") pastePart(button.dataset.partId);
    if (button.dataset.partAction === "delete") deletePart(button.dataset.partId);
  });

  els.previewText.addEventListener("input", () => {
    state.preview.text = els.previewText.value;
    renderSentencePreview();
    persist();
  });

  els.previewSize.addEventListener("input", () => {
    state.preview.size = Number(els.previewSize.value);
    els.previewSizeValue.value = els.previewSize.value;
    renderSentencePreview();
    persist();
  });

  els.previewTracking.addEventListener("input", () => {
    state.preview.tracking = Number(els.previewTracking.value);
    els.previewTrackingValue.value = els.previewTracking.value;
    renderSentencePreview();
    persist();
  });

  els.previewWeight.addEventListener("input", () => {
    state.preview.weight = Number(els.previewWeight.value);
    els.previewWeightValue.value = els.previewWeight.value;
    renderSentencePreview();
    persist();
  });

  els.previewSpacingButtons.forEach((button) => {
    button.addEventListener("click", () => {
      state.preview.spacing = button.dataset.previewSpacing;
      syncPreviewSpacingButtons();
      renderSentencePreview();
      persist();
    });
  });

  els.fontSelect.addEventListener("change", () => {
    state.reference.font = els.fontSelect.value;
    persist();
    document.fonts.ready.then(renderAll);
    renderAll();
  });

  els.fontUpload.addEventListener("change", loadUploadedFont);

  bindTransformRange(els.refScale, els.refScaleValue, "scale", (value) => Number(value) / 100, (value) => `${value}%`);
  bindTransformRange(els.refOffsetX, els.refOffsetXValue, "offsetX", (value) => Number(value) / 100, (value) => value);
  bindTransformRange(els.refOffsetY, els.refOffsetYValue, "offsetY", (value) => Number(value) / 100, (value) => value);
  bindTransformRange(els.refWeight, els.refWeightValue, "weight", (value) => Number(value), (value) => value);

  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mode = button.dataset.mode;
      syncModeControls();
      persist();
    });
  });

  els.alignLeft.addEventListener("click", () => alignCurrentEdges("left"));
  els.alignUp.addEventListener("click", () => alignCurrentEdges("up"));
  els.alignDown.addEventListener("click", () => alignCurrentEdges("down"));
  els.alignRight.addEventListener("click", () => alignCurrentEdges("right"));
  els.mirrorX.addEventListener("click", () => transformCurrentEdges(mirrorXEdge));
  els.mirrorY.addEventListener("click", () => transformCurrentEdges(mirrorYEdge));
  els.rotateCW.addEventListener("click", rotateCurrentClockwise);
  els.clearGlyph.addEventListener("click", () => {
    withHistory(() => {
      const glyph = currentGlyph();
      glyph.activeEdges.clear();
      glyph.lockedEdges.clear();
      glyph.activePoints.clear();
      glyph.candidateScores = {};
      glyph.status = "未完成";
    });
    renderAll();
  });

  els.saveJson.addEventListener("click", saveProjectJson);
  els.exportSvg.addEventListener("click", exportCurrentSvg);
  els.exportFont.addEventListener("click", exportFontOtf);
  els.fontExportWeight.addEventListener("input", () => {
    els.fontExportWeightValue.value = els.fontExportWeight.value;
    saveFontExportSettings();
  });
  els.fontExportName.addEventListener("change", saveFontExportSettings);
  els.loadJson.addEventListener("change", loadProjectJson);
  els.duplicateThreshold.addEventListener("input", () => {
    els.duplicateThresholdValue.value = `${els.duplicateThreshold.value}%`;
    persist();
  });
  els.checkDuplicates.addEventListener("click", renderDuplicateResults);
  els.clearDuplicates.addEventListener("click", () => {
    state.duplicateExactChars.clear();
    els.duplicateCompare.replaceChildren();
    els.duplicateCompare.classList.remove("has-selection");
    els.duplicateResults.replaceChildren();
    renderAll();
  });

  els.canvas.addEventListener("pointerdown", onPointerDown);
  els.canvas.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  els.canvas.addEventListener("contextmenu", (event) => event.preventDefault());
}

function bindViewCheckbox(element, key) {
  element.addEventListener("change", () => {
    state.view[key] = element.checked;
    persist();
    renderAll();
  });
}

function suppressButtonDoubleTapZoom() {
  let lastTouchAt = 0;
  let suppressedButton = null;

  document.addEventListener("touchstart", (event) => {
    const button = event.target.closest("button");
    if (!button || button.disabled) return;

    const now = Date.now();
    if (now - lastTouchAt < 360) {
      event.preventDefault();
      suppressedButton = button;
    }
    lastTouchAt = now;
  }, { passive: false });

  document.addEventListener("touchend", (event) => {
    if (!suppressedButton) return;
    event.preventDefault();
    const button = suppressedButton;
    suppressedButton = null;
    button.click();
  }, { passive: false });

  document.addEventListener("dblclick", (event) => {
    if (event.target.closest("button")) {
      event.preventDefault();
    }
  }, { passive: false });
}

function syncBaselineControl() {
  const maxFromBottom = Math.max(1, GRID_ROWS - 1);
  els.baselineFromBottom.max = String(maxFromBottom);
  state.view.baselineFromBottom = clamp(state.view.baselineFromBottom, 1, maxFromBottom);
  els.baselineFromBottom.value = state.view.baselineFromBottom;
  els.baselineFromBottomValue.value = `${state.view.baselineFromBottom + 1}本目`;
}

function bindTransformRange(input, output, key, parse, format) {
  input.addEventListener("input", () => {
    const raw = input.value;
    output.value = format(raw);
    state.reference.transform[key] = parse(raw);
    renderAll();
    persist();
  });
}

function currentGlyph() {
  return state.glyphs[state.current] || state.glyphs[0];
}

function goToRelativeGlyph(delta) {
  const visible = getVisibleGlyphs();
  if (visible.length <= 1) return;
  const currentVisibleIndex = visible.findIndex(({ index }) => index === state.current);
  const nextVisibleIndex = currentVisibleIndex < 0
    ? (delta < 0 ? visible.length - 1 : 0)
    : (currentVisibleIndex + delta + visible.length) % visible.length;
  focusGlyph(visible[nextVisibleIndex].index);
}

function syncAllControls() {
  const glyph = currentGlyph();
  els.currentChar.textContent = getGlyphDisplayChar(glyph.char);
  syncCurrentWidthBadge(glyph.char);
  renderGlyphSelect();
  syncStatusToggle();
  syncModeControls();
  syncGlyphNavButtons();
  els.charSetInput.value = state.glyphs.map((item) => item.char).join("");
  els.glyphCount.textContent = String(state.glyphs.length);

  setSelectValue(els.fontSelect, state.reference.font);

  els.refScale.value = Math.round(state.reference.transform.scale * 100);
  els.refScaleValue.value = `${els.refScale.value}%`;
  els.refOffsetX.value = Math.round(state.reference.transform.offsetX * 100);
  els.refOffsetXValue.value = els.refOffsetX.value;
  els.refOffsetY.value = Math.round(state.reference.transform.offsetY * 100);
  els.refOffsetYValue.value = els.refOffsetY.value;
  els.refWeight.value = state.reference.transform.weight;
  els.refWeightValue.value = state.reference.transform.weight;

  els.showReference.checked = state.view.showReference;
  els.showGrid.checked = state.view.showGrid;
  els.showPreview.checked = state.view.showPreview;
  els.showBaseline.checked = state.view.showBaseline;
  syncBaselineControl();
  els.referenceOpacity.value = Math.round(state.view.referenceOpacity * 100);
  els.referenceOpacityValue.value = `${els.referenceOpacity.value}%`;
  els.gridCols.value = GRID_COLS;
  els.gridColsValue.value = GRID_COLS;
  els.gridRows.value = GRID_ROWS;
  els.gridRowsValue.value = GRID_ROWS;
  els.kanjiListStrokeWidth.value = state.kanjiListStrokeWidth;
  els.kanjiListStrokeWidthValue.value = String(state.kanjiListStrokeWidth);
  syncGridControls();
  els.previewText.value = state.preview.text;
  els.previewSize.value = state.preview.size;
  els.previewSizeValue.value = state.preview.size;
  els.previewTracking.value = state.preview.tracking;
  els.previewTrackingValue.value = state.preview.tracking;
  els.previewWeight.value = state.preview.weight;
  els.previewWeightValue.value = state.preview.weight;
  syncPreviewSpacingButtons();
  syncGlyphHistoryButtons();
  syncRadicalMatch();
}

function syncGridControls() {
  const fixed = state.kanjiMode;
  els.gridCols.disabled = fixed;
  els.gridRows.disabled = fixed;
  els.kanjiGridButtons.forEach((button) => {
    button.disabled = fixed || button.dataset.kanjiGrid !== "4";
  });
  if (fixed && (GRID_COLS !== 4 || GRID_ROWS !== 4)) {
    els.gridCols.value = "4";
    els.gridColsValue.value = "4";
    els.gridRows.value = "4";
    els.gridRowsValue.value = "4";
  }
}

function syncModeControls() {
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.mode === state.mode);
  });
}

function syncPreviewSpacingButtons() {
  els.previewSpacingButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.previewSpacing === state.preview.spacing);
  });
}

function setSelectValue(select, value) {
  const hasOption = Array.from(select.options).some((option) => option.value === value);
  if (!hasOption) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value.replaceAll("\"", "");
    select.append(option);
  }
  select.value = value;
}

function resizeCanvases() {
  resizeCanvasToElement(els.canvas);
  resizeCanvasToElement(els.previewCanvas);
  renderAll();
}

function resizeCanvasToElement(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

function renderAll() {
  renderList();
  renderProposalPanel();
  renderEditor();
  renderPreview();
  renderSentencePreview();
  renderPartLibrary();
}

function renderSentencePreview() {
  const glyphByChar = new Map(state.glyphs.map((glyph) => [glyph.char, glyph]));
  const text = state.preview.text || "";
  const fragment = document.createDocumentFragment();
  const previewMetrics = getPreviewMetrics();
  els.sentencePreview.style.setProperty("--preview-size", `${state.preview.size}px`);
  els.sentencePreview.style.setProperty("--preview-tracking", `${state.preview.tracking}px`);
  els.sentencePreview.style.setProperty("--preview-em-height", `${state.preview.size * previewMetrics.heightRatio}px`);
  els.sentencePreview.style.setProperty("--preview-space-half", `${state.preview.size * previewMetrics.cellRatio * 2}px`);
  els.sentencePreview.style.setProperty("--preview-space-full", `${state.preview.size * previewMetrics.cellRatio * 3}px`);

  const lines = text.split(/\r?\n/);
  for (const line of lines) {
    const lineEl = document.createElement("div");
    lineEl.className = "preview-line";
    let visualIndex = 0;

    if (line.length === 0) {
      const spacer = document.createElement("span");
      spacer.className = "preview-space";
      lineEl.append(spacer);
    }

    for (const char of expandTextToGlyphTokens(line)) {
      if (char === " " || char === "　") {
        const space = document.createElement("span");
        space.className = `preview-space${char === "　" ? " is-wide" : ""}`;
        applyPreviewSpacing(space, visualIndex);
        lineEl.append(space);
        visualIndex += 1;
        continue;
      }

      const glyph = glyphByChar.get(char);
      if (glyph && hasGlyphMarks(glyph)) {
        const item = document.createElement("span");
        item.className = "preview-glyph";
        applyPreviewAdvance(item, glyph);
        applyPreviewSpacing(item, visualIndex);
        item.innerHTML = buildSvg(glyph, {
          size: 100,
          strokeWidth: state.preview.weight,
          pad: 12,
          yOffsetCells: getPreviewYOffsetCells(glyph.char),
          previewTopPadCells: previewMetrics.topPadCells,
          previewBottomPadCells: previewMetrics.bottomPadCells,
          includeXml: false
        });
        lineEl.append(item);
        visualIndex += 1;
      } else {
        const missing = document.createElement("span");
        missing.className = "preview-missing";
        applyPreviewSpacing(missing, visualIndex);
        missing.textContent = char;
        lineEl.append(missing);
        visualIndex += 1;
      }
    }

    fragment.append(lineEl);
  }

  els.sentencePreview.replaceChildren(fragment);
}

function hasGlyphMarks(glyph) {
  return !!glyph && (glyph.activeEdges.size > 0 || (glyph.activePoints && glyph.activePoints.size > 0));
}

function applyPreviewSpacing(element, visualIndex) {
  if (visualIndex > 0) {
    element.style.marginLeft = `${state.preview.tracking}px`;
  }
}

function applyPreviewAdvance(element, glyph) {
  const metrics = getPreviewAdvanceMetrics(glyph);
  element.style.setProperty("--advance-ratio", String(metrics.advanceRatio));
  element.style.setProperty("--glyph-shift-ratio", String(metrics.shiftRatio));
}

function getPreviewAdvanceMetrics(glyph) {
  if (state.preview.spacing !== "proportional") {
    return { advanceRatio: 1, shiftRatio: 0 };
  }

  const bounds = getGlyphBounds(glyph);
  if (!bounds) return { advanceRatio: 1, shiftRatio: 0 };

  const size = 100;
  const pad = 12;
  const cell = Math.min((size - pad * 2) / GRID_COLS, (size - pad * 2) / GRID_ROWS);
  const gridWidth = cell * GRID_COLS;
  const left = (size - gridWidth) / 2;
  const trimPad = Math.max(cell * 0.18, state.preview.weight * 0.55);
  const minX = Math.max(0, left + bounds.minX * cell - trimPad);
  const maxX = Math.min(size, left + bounds.maxX * cell + trimPad);

  return {
    advanceRatio: clamp((maxX - minX) / size, 0.2, 1),
    shiftRatio: -minX / size
  };
}

function getPreviewMetrics() {
  const topPadCells = 0;
  const bottomPadCells = Math.max(0, GRID_ROWS - getBaselineY());
  const cell = Math.min((100 - 12 * 2) / GRID_COLS, (100 - 12 * 2) / GRID_ROWS);
  return {
    topPadCells,
    bottomPadCells,
    cellRatio: cell / 100,
    heightRatio: (100 + (topPadCells + bottomPadCells) * cell) / 100
  };
}

function getPreviewYOffsetCells(char) {
  if (!shouldDropBelowLatinBaseline(char)) return 0;
  return GRID_ROWS - getBaselineY();
}

function shouldDropBelowLatinBaseline(char) {
  return /^[a-z]$/.test(char);
}

function renderList() {
  renderFolderTabs();
  const fragment = document.createDocumentFragment();
  const filteredGlyphs = getVisibleGlyphs();
  const visibleGlyphs = state.glyphSearch ? filteredGlyphs : withCurrentGlyph(filteredGlyphs, state.current);
  els.glyphSearchResult.hidden = !state.glyphSearch;
  els.glyphSearchResult.textContent = filteredGlyphs.length
    ? `全文字から ${filteredGlyphs.length}字`
    : "一致する文字がありません";
  visibleGlyphs.forEach(({ glyph, index, outside }) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = `char-card ${glyph.status === "完成" ? "is-done" : "is-todo"}${state.duplicateExactChars.has(glyph.char) ? " is-duplicate" : ""}${index === state.current ? " is-active" : ""}${outside ? " is-outside" : ""}`;
    card.dataset.index = String(index);

    const char = document.createElement("span");
    char.className = "char-glyph";
    char.textContent = getGlyphDisplayChar(glyph.char);

    const thumb = document.createElement("span");
    thumb.className = "thumb";
    thumb.innerHTML = buildSvg(glyph, {
      size: 96,
      strokeWidth: state.kanjiListStrokeWidth,
      pad: 12,
      includeXml: false
    });

    const status = document.createElement("span");
    status.className = `status-pill ${glyph.status === "完成" ? "is-done" : "is-todo"}`;
    status.textContent = glyph.status;

    const widthInfo = getSymbolWidthInfo(glyph.char);
    const widthBadge = document.createElement("span");
    widthBadge.className = "symbol-width-badge";
    widthBadge.textContent = widthInfo ? widthInfo.label : "";
    widthBadge.hidden = !widthInfo;
    if (widthInfo) widthBadge.dataset.width = widthInfo.id;

    card.append(char, thumb, status, widthBadge);
    fragment.append(card);
  });

  els.charList.replaceChildren(fragment);
  revealActiveCard();
  els.glyphCount.textContent = filteredGlyphs.length === state.glyphs.length
    ? String(state.glyphs.length)
    : `${filteredGlyphs.length}/${state.glyphs.length}`;
  els.currentChar.textContent = getGlyphDisplayChar(currentGlyph().char);
  syncCurrentWidthBadge(currentGlyph().char);
  renderGlyphSelect();
  syncStatusToggle();
}

function syncStatusToggle() {
  const done = currentGlyph().status === "完成";
  els.statusToggle.textContent = done ? "完成" : "未完成";
  els.statusToggle.classList.toggle("is-done", done);
  els.statusToggle.setAttribute("aria-pressed", done ? "true" : "false");
}

function renderFolderTabs() {
  const counts = getFolderCounts();
  const fragment = document.createDocumentFragment();
  for (const filter of FOLDER_FILTERS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `folder-tab${!state.proposalFilter && state.folderFilter === filter.id ? " is-active" : ""}`;
    button.dataset.folder = filter.id;
    button.textContent = `${filter.label} ${counts[filter.id] || 0}`;
    fragment.append(button);
  }
  const queue = reviewQueueIndexes();
  const pendingCount = queue.length;
  if (pendingCount > 0 || state.proposalFilter) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `folder-tab${state.proposalFilter && !state.proposalBatch ? " is-active" : ""}`;
    button.dataset.folder = PROPOSAL_FILTER_ID;
    button.textContent = reviewCountText("AI案", queue);
    fragment.append(button);
  }
  // 新着: only the batch that arrived last, so a fresh batch can be reviewed without picking it out.
  const newest = newestProposalBatch();
  const newCount = newest ? reviewQueueIndexes(newest).filter((index) => !isLaterGlyph(index)).length : 0;
  if (newCount > 0 && newCount < pendingCount) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `folder-tab${state.proposalFilter && state.proposalBatch ? " is-active" : ""}`;
    button.dataset.folder = PROPOSAL_NEW_FILTER_ID;
    button.textContent = `新着 ${newCount}`;
    fragment.append(button);
  }
  // The AI queue tabs go first so they are in view even when the row scrolls sideways.
  const aiTabs = [...fragment.querySelectorAll(`[data-folder="${PROPOSAL_FILTER_ID}"], [data-folder="${PROPOSAL_NEW_FILTER_ID}"]`)];
  fragment.prepend(...aiTabs);
  els.folderTabs.replaceChildren(fragment);
}

function getVisibleGlyphs() {
  const searchChars = new Set(splitGraphemes(state.glyphSearch));
  if (searchChars.size === 0 && state.proposalFilter) {
    return reviewQueueIndexes(state.proposalBatch).map((index) => ({ glyph: state.glyphs[index], index }));
  }
  return state.glyphs
    .map((glyph, index) => ({ glyph, index }))
    .filter(({ glyph }) => searchChars.size
      ? searchChars.has(glyph.char)
      : matchesFolderFilter(glyph, state.folderFilter) && matchesKanjiGrade(glyph));
}

// The glyph being edited stays in the list even when the filter would hide it (its status
// changed, or it was reached from the AI queue), so its finished look is always one glance away.
function withCurrentGlyph(visible, currentIndex) {
  if (visible.some(({ index }) => index === currentIndex)) return visible;
  const glyph = state.glyphs[currentIndex];
  if (!glyph) return visible;
  const entry = { glyph, index: currentIndex, outside: true };
  const at = visible.findIndex(({ index }) => index > currentIndex);
  return at === -1 ? [...visible, entry] : [...visible.slice(0, at), entry, ...visible.slice(at)];
}

// Scroll the list (not the page) to the glyph being edited, once each time it changes.
function revealActiveCard() {
  if (listRevealedIndex === state.current) return;
  const card = els.charList.querySelector(".char-card.is-active");
  if (!card) return;
  const listBox = els.charList.getBoundingClientRect();
  const cardBox = card.getBoundingClientRect();
  if (!cardBox.width || !listBox.width) return;
  listRevealedIndex = state.current;
  if (cardBox.left < listBox.left || cardBox.right > listBox.right) {
    els.charList.scrollLeft += cardBox.left - listBox.left - (listBox.width - cardBox.width) / 2;
  }
  if (cardBox.top < listBox.top || cardBox.bottom > listBox.bottom) {
    els.charList.scrollTop += cardBox.top - listBox.top - (listBox.height - cardBox.height) / 2;
  }
}

function clearGlyphSearch() {
  state.glyphSearch = "";
  els.glyphSearch.value = "";
}

function matchesKanjiGrade(glyph) {
  if (!state.kanjiMode || state.folderFilter !== "kanji" || state.kanjiGradeFilter === "all") return true;
  return getKanjiGradeChars(state.kanjiGradeFilter).includes(glyph.char);
}

function getFolderCounts() {
  const counts = Object.fromEntries(FOLDER_FILTERS.map((filter) => [filter.id, 0]));
  counts.all = state.glyphs.length;
  for (const glyph of state.glyphs) {
    counts[classifyGlyphFolder(glyph.char)] = (counts[classifyGlyphFolder(glyph.char)] || 0) + 1;
    if (glyph.status === "完成") counts.done += 1;
    if (glyph.status !== "完成") counts.todo += 1;
  }
  return counts;
}

function matchesFolderFilter(glyph, filter) {
  if (filter === "all") return true;
  if (filter === "done") return glyph.status === "完成";
  if (filter === "todo") return glyph.status !== "完成";
  return classifyGlyphFolder(glyph.char) === filter;
}

function renderGlyphSelect() {
  const visible = getVisibleGlyphs();
  if (!visible.some(({ index }) => index === state.current)) {
    visible.unshift({ glyph: currentGlyph(), index: state.current });
  }
  const options = visible.map(({ glyph, index }) => {
    const option = document.createElement("option");
    const widthInfo = getSymbolWidthInfo(glyph.char);
    option.value = String(index);
    const label = getGlyphDisplayChar(glyph.char);
    option.textContent = widthInfo ? `${label}  ${widthInfo.label}  ${glyph.status}` : `${label}  ${glyph.status}`;
    return option;
  });
  els.glyphSelect.replaceChildren(...options);
  els.glyphSelect.value = String(state.current);
  syncGlyphNavButtons();
}

function syncGlyphNavButtons() {
  const disabled = getVisibleGlyphs().length <= 1;
  els.prevGlyph.disabled = disabled;
  els.nextGlyph.disabled = disabled;
}

function syncCurrentWidthBadge(char) {
  const widthInfo = getSymbolWidthInfo(char);
  els.currentWidthBadge.textContent = widthInfo ? widthInfo.label : "";
  els.currentWidthBadge.classList.toggle("is-hidden", !widthInfo);
  if (widthInfo) {
    els.currentWidthBadge.dataset.width = widthInfo.id;
  } else {
    delete els.currentWidthBadge.dataset.width;
  }
}

function getSymbolWidthInfo(char) {
  if (char === HALF_SPACE_CHAR) return { id: "half", label: "半角" };
  if (char === FULL_SPACE_CHAR || char === WAVE_DASH_CHAR) return { id: "full", label: "全角" };
  if (ASCII_SYMBOL_CHARS.includes(char)) return { id: "half", label: "半角" };
  if (FULL_WIDTH_SYMBOL_CHARS.includes(char)) return { id: "full", label: "全角" };
  return null;
}

function getGlyphDisplayChar(char) {
  if (char === HALF_SPACE_CHAR) return "␠";
  if (char === FULL_SPACE_CHAR) return "全空";
  return char;
}

function canUsePoints(glyph) {
  return !!glyph && classifyGlyphFolder(glyph.char) === "symbol";
}

function canUseDiagonalEdges(glyph) {
  return !!glyph && classifyGlyphFolder(glyph.char) === "kanji" && GRID_COLS === 4 && GRID_ROWS === 4;
}

function pointId(x, y) {
  return `p-${x}-${y}`;
}

function pointFromId(id) {
  const match = /^p-(\d+)-(\d+)$/.exec(id);
  if (!match) return null;
  const x = Number(match[1]);
  const y = Number(match[2]);
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
  if (x < 0 || x > GRID_COLS || y < 0 || y > GRID_ROWS) return null;
  return { x, y };
}

function renderEditor() {
  const canvas = els.canvas;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);

  const layout = getLayout(width, height);
  const glyph = currentGlyph();

  if (state.view.showReference) {
    drawReferenceGlyph(ctx, glyph, layout, state.view.referenceOpacity);
  }

  if (state.view.showGrid) {
    drawGrid(ctx, layout);
    drawDiagonalGuides(ctx, glyph, layout);
  }

  if (shouldShowBaseline(glyph)) {
    drawBaselineGuide(ctx, layout);
  }

  drawProposalPreview(ctx, glyph, layout);
  drawActiveEdges(ctx, glyph, layout);
  drawActivePoints(ctx, glyph, layout);
  drawIntersections(ctx, layout);
}

function renderPreview() {
  const canvas = els.previewCanvas;
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  previewCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  previewCtx.clearRect(0, 0, width, height);
  previewCtx.fillStyle = "#ffffff";
  previewCtx.fillRect(0, 0, width, height);

  if (!state.view.showPreview) {
    canvas.style.display = "none";
    return;
  }

  canvas.style.display = "block";
  const layout = getLayout(width, height, 0.12);
  drawActiveEdges(previewCtx, currentGlyph(), layout, { finalOnly: true });
  drawActivePoints(previewCtx, currentGlyph(), layout, { finalOnly: true });
}

function getLayout(width, height, paddingRatio = 0.1) {
  const minSide = Math.min(width, height);
  const pad = Math.max(28, minSide * paddingRatio);
  const maxWidth = width - pad * 2;
  const maxHeight = height - pad * 2;
  const cell = Math.min(maxWidth / GRID_COLS, maxHeight / GRID_ROWS);
  const gridWidth = cell * GRID_COLS;
  const gridHeight = cell * GRID_ROWS;
  const left = (width - gridWidth) / 2;
  const top = (height - gridHeight) / 2;
  return { width, height, left, top, size: Math.max(gridWidth, gridHeight), gridWidth, gridHeight, cell };
}

function pointToCanvas(layout, x, y) {
  return {
    x: layout.left + x * layout.cell,
    y: layout.top + y * layout.cell
  };
}

function drawReferenceGlyph(context, glyph, layout, opacity) {
  const tr = state.reference.transform;
  context.save();
  context.beginPath();
  context.rect(layout.left, layout.top, layout.gridWidth, layout.gridHeight);
  context.clip();
  context.globalAlpha = opacity;
  context.fillStyle = "#111111";
  context.strokeStyle = "#111111";
  context.lineJoin = "round";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.font = `800 ${Math.min(layout.gridWidth, layout.gridHeight) * tr.scale}px ${state.reference.font}`;
  const x = layout.left + layout.gridWidth / 2 + tr.offsetX * layout.cell;
  const y = layout.top + layout.gridHeight / 2 + tr.offsetY * layout.cell;
  if (tr.weight > 0) {
    context.lineWidth = tr.weight;
    context.strokeText(glyph.char, x, y);
  }
  context.fillText(glyph.char, x, y);
  context.restore();
}

function drawGrid(context, layout) {
  context.save();
  context.strokeStyle = "#beb5a8";
  context.lineWidth = 1;
  context.globalAlpha = 0.75;
  for (let y = 0; y <= GRID_ROWS; y += 1) {
    const a = pointToCanvas(layout, 0, y);
    const b = pointToCanvas(layout, GRID_COLS, y);
    context.beginPath();
    context.moveTo(a.x, a.y);
    context.lineTo(b.x, b.y);
    context.stroke();
  }
  for (let x = 0; x <= GRID_COLS; x += 1) {
    const c = pointToCanvas(layout, x, 0);
    const d = pointToCanvas(layout, x, GRID_ROWS);
    context.beginPath();
    context.moveTo(c.x, c.y);
    context.lineTo(d.x, d.y);
    context.stroke();
  }
  context.restore();
}

function drawDiagonalGuides(context, glyph, layout) {
  if (!canUseDiagonalEdges(glyph)) return;
  context.save();
  context.strokeStyle = "#beb5a8";
  context.lineWidth = 1;
  context.globalAlpha = 0.28;
  context.setLineDash([3, 5]);
  for (const edge of EDGES) {
    if (isDiagonalEdge(edge)) strokeEdge(context, edge, layout);
  }
  context.restore();
}

function drawBaselineGuide(context, layout) {
  const baselineY = getBaselineY();
  const line = pointToCanvas(layout, 0, baselineY);
  const left = pointToCanvas(layout, 0, baselineY);
  const right = pointToCanvas(layout, GRID_COLS, baselineY);
  const bottom = pointToCanvas(layout, 0, GRID_ROWS);

  context.save();
  if (baselineY < GRID_ROWS) {
    context.fillStyle = "#285c9f";
    context.globalAlpha = 0.08;
    context.fillRect(layout.left, line.y, layout.gridWidth, bottom.y - line.y);
  }

  context.globalAlpha = 1;
  context.strokeStyle = "#285c9f";
  context.lineWidth = Math.max(2, layout.cell * 0.025);
  context.setLineDash([Math.max(6, layout.cell * 0.12), Math.max(5, layout.cell * 0.08)]);
  context.beginPath();
  context.moveTo(left.x, left.y);
  context.lineTo(right.x, right.y);
  context.stroke();

  context.setLineDash([]);
  context.fillStyle = "#285c9f";
  context.font = `700 ${Math.max(11, layout.cell * 0.13)}px system-ui, sans-serif`;
  context.textAlign = "left";
  context.textBaseline = "bottom";
  context.fillText("baseline", left.x + 4, left.y - 4);
  context.restore();
}

function shouldShowBaseline(glyph) {
  return state.view.showBaseline && isLatinLowercase(glyph.char);
}

function getBaselineY() {
  return clamp(GRID_ROWS - state.view.baselineFromBottom, 1, GRID_ROWS);
}

function drawActiveEdges(context, glyph, layout, options = {}) {
  context.save();
  context.lineCap = "square";
  context.lineJoin = "miter";
  for (const id of drawableEdgeIds(glyph)) {
    const edge = EDGE_BY_ID.get(id);
    if (!edge) continue;
    const locked = glyph.lockedEdges.has(id);
    context.globalAlpha = locked || options.finalOnly ? 1 : 0.72;
    context.strokeStyle = locked || options.finalOnly ? "#171a18" : "#0f766e";
    context.lineWidth = locked || options.finalOnly ? Math.max(9, layout.cell * 0.16) : Math.max(7, layout.cell * 0.13);
    strokeEdge(context, edge, layout);
  }
  context.restore();
}

function drawableEdgeIds(glyph) {
  const allowDiagonal = canUseDiagonalEdges(glyph);
  return Array.from(glyph.activeEdges || []).filter((id) => {
    const edge = EDGE_BY_ID.get(id);
    return edge && (!isDiagonalEdge(edge) || allowDiagonal);
  });
}

function drawActivePoints(context, glyph, layout, options = {}) {
  if (!glyph.activePoints || glyph.activePoints.size === 0) return;
  context.save();
  context.fillStyle = options.finalOnly ? "#171a18" : "#0f766e";
  for (const id of glyph.activePoints) {
    const point = pointFromId(id);
    if (!point) continue;
    const canvasPoint = pointToCanvas(layout, point.x, point.y);
    context.beginPath();
    context.arc(canvasPoint.x, canvasPoint.y, Math.max(4, layout.cell * 0.075), 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function drawIntersections(context, layout) {
  context.save();
  context.fillStyle = "#1d211f";
  context.globalAlpha = 0.42;
  for (let y = 0; y <= GRID_ROWS; y += 1) {
    for (let x = 0; x <= GRID_COLS; x += 1) {
      const point = pointToCanvas(layout, x, y);
      context.beginPath();
      context.arc(point.x, point.y, Math.max(2, layout.cell * 0.025), 0, Math.PI * 2);
      context.fill();
    }
  }
  context.restore();
}

function strokeEdge(context, edge, layout) {
  const a = pointToCanvas(layout, edge.x1, edge.y1);
  const b = pointToCanvas(layout, edge.x2, edge.y2);
  context.beginPath();
  context.moveTo(a.x, a.y);
  context.lineTo(b.x, b.y);
  context.stroke();
}

function onPointerDown(event) {
  const rightErase = isRightEraseEvent(event);
  if (rightErase) event.preventDefault();
  if (!rightErase && event.button !== 0) return;

  const target = findEditTargetAtEvent(event);
  if (!rightErase && !target) return;

  els.canvas.setPointerCapture(event.pointerId);
  state.drawing = true;
  state.rightErase = rightErase;
  state.lastEdgeId = null;
  state.pendingToggle = null;
  state.pendingToggleType = null;
  state.longPressHandled = false;
  beginHistory();

  if (rightErase) {
    if (target) applyRightErase(target);
    return;
  }

  if (state.mode === "toggle") {
    state.pendingToggle = target.id;
    state.pendingToggleType = target.type;
    state.longPressTimer = window.setTimeout(() => {
      if (target.type === "edge") toggleLock(target.id);
      if (target.type === "point") togglePoint(target.id);
      state.longPressHandled = true;
      state.pendingToggle = null;
      state.pendingToggleType = null;
      finishHistory();
      renderAll();
    }, 520);
    return;
  }

  applyEditMode(target);
}

function onPointerMove(event) {
  if (!state.drawing) return;
  const target = findEditTargetAtEvent(event);

  if (state.rightErase) {
    if (target && target.id !== state.lastEdgeId) applyRightErase(target);
    return;
  }

  if (!target || target.id === state.lastEdgeId) return;

  if (state.mode === "toggle") {
    clearLongPress();
    return;
  }

  applyEditMode(target);
}

function onPointerUp(event) {
  if (!state.drawing) return;
  if (event && els.canvas.hasPointerCapture(event.pointerId)) {
    els.canvas.releasePointerCapture(event.pointerId);
  }
  clearLongPress();

  if (!state.rightErase && state.mode === "toggle" && state.pendingToggle && !state.longPressHandled) {
    if (state.pendingToggleType === "point") {
      togglePoint(state.pendingToggle);
    } else {
      toggleEdge(state.pendingToggle);
    }
  }

  state.drawing = false;
  state.rightErase = false;
  state.pendingToggle = null;
  state.pendingToggleType = null;
  state.longPressHandled = false;
  finishHistory();
  renderAll();
}

function isRightEraseEvent(event) {
  return event.button === 2 || (event.buttons & 2) === 2;
}

function clearLongPress() {
  if (state.longPressTimer) {
    window.clearTimeout(state.longPressTimer);
    state.longPressTimer = null;
  }
}

function findEdgeAtEvent(event) {
  const rect = els.canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const layout = getLayout(rect.width, rect.height);
  let best = null;
  let bestDistance = Infinity;
  const tolerance = Math.max(14, layout.cell * 0.16);
  const allowDiagonal = canUseDiagonalEdges(currentGlyph());

  for (const edge of EDGES) {
    if (isDiagonalEdge(edge) && !allowDiagonal) continue;
    const a = pointToCanvas(layout, edge.x1, edge.y1);
    const b = pointToCanvas(layout, edge.x2, edge.y2);
    const distance = distanceToSegment(x, y, a.x, a.y, b.x, b.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = edge;
    }
  }

  return bestDistance <= tolerance ? best : null;
}

function isDiagonalEdge(edge) {
  return edge && (edge.type === "d1" || edge.type === "d2");
}

function findEditTargetAtEvent(event) {
  const pointId = findPointAtEvent(event);
  if (pointId) return { type: "point", id: pointId };
  const edge = findEdgeAtEvent(event);
  return edge ? { type: "edge", id: edge.id } : null;
}

function findPointAtEvent(event) {
  if (!canUsePoints(currentGlyph())) return null;
  const rect = els.canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const layout = getLayout(rect.width, rect.height);
  let best = null;
  let bestDistance = Infinity;
  const tolerance = Math.max(12, layout.cell * 0.14);

  for (let py = 0; py <= GRID_ROWS; py += 1) {
    for (let px = 0; px <= GRID_COLS; px += 1) {
      const point = pointToCanvas(layout, px, py);
      const distance = Math.hypot(x - point.x, y - point.y);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = pointId(px, py);
      }
    }
  }

  return bestDistance <= tolerance ? best : null;
}

function distanceToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const lengthSq = vx * vx + vy * vy;
  const t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / lengthSq));
  const x = x1 + t * vx;
  const y = y1 + t * vy;
  return Math.hypot(px - x, py - y);
}

function applyEdgeMode(edgeId) {
  state.lastEdgeId = edgeId;
  if (state.mode === "draw") {
    setEdge(edgeId, true, true);
  } else if (state.mode === "erase") {
    setEdge(edgeId, false, false);
  } else if (state.mode === "lock") {
    toggleLock(edgeId);
  }
  renderAll();
}

function applyEditMode(target) {
  if (target.type === "point") {
    applyPointMode(target.id);
    return;
  }
  applyEdgeMode(target.id);
}

function applyRightErase(target) {
  state.lastEdgeId = target.id;
  const glyph = currentGlyph();
  if (target.type === "point") {
    glyph.activePoints.delete(target.id);
  } else {
    glyph.activeEdges.delete(target.id);
    glyph.lockedEdges.delete(target.id);
  }
  markManual(glyph);
  renderAll();
}

function applyPointMode(pointIdValue) {
  state.lastEdgeId = pointIdValue;
  if (state.mode === "draw") {
    setPoint(pointIdValue, true);
  } else if (state.mode === "erase") {
    setPoint(pointIdValue, false);
  } else if (state.mode === "lock") {
    setPoint(pointIdValue, true);
  }
  renderAll();
}

function toggleEdge(edgeId) {
  const glyph = currentGlyph();
  const active = glyph.activeEdges.has(edgeId);
  setEdge(edgeId, !active, !active);
}

function togglePoint(pointIdValue) {
  const glyph = currentGlyph();
  setPoint(pointIdValue, !glyph.activePoints.has(pointIdValue));
}

function setPoint(pointIdValue, active) {
  const glyph = currentGlyph();
  if (!canUsePoints(glyph)) return;
  if (active) {
    glyph.activePoints.add(pointIdValue);
  } else {
    glyph.activePoints.delete(pointIdValue);
  }
  markManual(glyph);
}

function setEdge(edgeId, active, lockWhenOn) {
  const glyph = currentGlyph();
  if (active) {
    glyph.activeEdges.add(edgeId);
    if (lockWhenOn) glyph.lockedEdges.add(edgeId);
  } else {
    if (glyph.lockedEdges.has(edgeId) && state.mode === "erase") return;
    glyph.activeEdges.delete(edgeId);
    glyph.lockedEdges.delete(edgeId);
  }
  markManual(glyph);
}

function toggleLock(edgeId) {
  const glyph = currentGlyph();
  if (glyph.lockedEdges.has(edgeId)) {
    glyph.lockedEdges.delete(edgeId);
  } else {
    glyph.activeEdges.add(edgeId);
    glyph.lockedEdges.add(edgeId);
  }
  markManual(glyph);
}

function markManual(glyph) {
  glyph.status = normalizeStatus(glyph.status);
}

function transformCurrentEdges(mapper) {
  withHistory(() => {
    const glyph = currentGlyph();
    glyph.activeEdges = new Set(Array.from(glyph.activeEdges, mapper).filter(Boolean));
    glyph.lockedEdges = new Set(Array.from(glyph.lockedEdges, mapper).filter(Boolean));
    glyph.activePoints = transformPointSet(glyph.activePoints || new Set(), mapperPointFromEdgeMapper(mapper));
    markManual(glyph);
  });
  renderAll();
}

function rotateCurrentClockwise() {
  const glyph = currentGlyph();
  const oldEdgeById = EDGE_BY_ID;
  const activeIds = Array.from(glyph.activeEdges);
  const lockedIds = Array.from(glyph.lockedEdges);
  const activePointIds = Array.from(glyph.activePoints || []);

  withHistory(() => {
    const rotatedActive = new Set();
    const rotatedLocked = new Set();
    const oldCols = GRID_COLS;
    const oldRows = GRID_ROWS;

    setGridSize(oldRows, oldCols, { remap: false });

    for (const id of activeIds) {
      const nextId = rotateCWEdgeWithSize(id, oldCols, oldRows, oldEdgeById);
      if (nextId && EDGE_BY_ID.has(nextId)) rotatedActive.add(nextId);
    }
    for (const id of lockedIds) {
      const nextId = rotateCWEdgeWithSize(id, oldCols, oldRows, oldEdgeById);
      if (nextId && EDGE_BY_ID.has(nextId)) rotatedLocked.add(nextId);
    }

    glyph.activeEdges = rotatedActive;
    glyph.lockedEdges = rotatedLocked;
    glyph.activePoints = transformPointSet(activePointIds, (point) => ({ x: oldRows - point.y, y: point.x }));
    glyph.candidateScores = {};
    markManual(glyph);
  });

  persist();
  syncAllControls();
  renderAll();
}

function alignCurrentEdges(direction) {
  const glyph = currentGlyph();
  const bounds = getGlyphBounds(glyph);
  if (!bounds) return;

  let dx = 0;
  let dy = 0;
  if (direction === "left") dx = -bounds.minX;
  if (direction === "right") dx = GRID_COLS - bounds.maxX;
  if (direction === "up") dy = -bounds.minY;
  if (direction === "down") dy = GRID_ROWS - bounds.maxY;
  if (dx === 0 && dy === 0) return;

  withHistory(() => {
    glyph.activeEdges = shiftEdgeSet(glyph.activeEdges, dx, dy);
    glyph.lockedEdges = shiftEdgeSet(glyph.lockedEdges, dx, dy);
    glyph.activePoints = shiftPointSet(glyph.activePoints || new Set(), dx, dy);
    glyph.candidateScores = {};
    markManual(glyph);
  });
  renderAll();
}

function populatePartNameSelect() {
  partNameGlyphChar = null;
  els.partNameSelect.replaceChildren();
  for (const group of KANJI_PART_NAME_GROUPS) {
    const optgroup = document.createElement("optgroup");
    optgroup.label = group.label;
    for (const name of group.names.split(/\s+/).filter(Boolean)) {
      const option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      optgroup.append(option);
    }
    els.partNameSelect.append(optgroup);
  }

  const other = document.createElement("option");
  other.value = "other";
  other.textContent = "その他";
  els.partNameSelect.append(other);
  syncPartCustomNameVisibility();
}

function syncPartCustomNameVisibility() {
  const showCustom = els.partNameSelect.value === "other";
  els.partCustomNameRow.hidden = !showCustom;
}

function getSelectedPartName(fallback) {
  if (els.partNameSelect.value === "other") {
    return (els.partNameInput.value || fallback || "部品").trim();
  }
  return els.partNameSelect.value || fallback || "部品";
}

function renderPartLibrary() {
  const fragment = document.createDocumentFragment();
  const scrollTop = els.partLibrary.scrollTop;
  els.partCount.textContent = `(${state.parts.length})`;

  if (state.parts.length === 0) {
    const note = document.createElement("p");
    note.className = "note-line";
    note.textContent = "保存済み部品はありません";
    fragment.append(note);
    els.partLibrary.replaceChildren(fragment);
    els.partLibrary.scrollTop = scrollTop;
    return;
  }

  for (const part of state.parts) {
    const item = document.createElement("div");
    item.className = "part-item";

    const preview = document.createElement("div");
    preview.className = "part-preview";
    preview.innerHTML = buildPartSvg(part, { size: 72, strokeWidth: 8, pad: 8 });

    const meta = document.createElement("div");
    meta.className = "part-meta";

    const name = document.createElement("strong");
    name.textContent = part.name;

    const size = document.createElement("span");
    size.textContent = `${part.gridCols}x${part.gridRows}`;
    meta.append(name, size);

    const actions = document.createElement("div");
    actions.className = "part-actions";
    actions.append(
      createPartActionButton(part.id, "paste", "貼る"),
      createPartActionButton(part.id, "delete", "削除")
    );

    item.append(preview, meta, actions);
    fragment.append(item);
  }

  els.partLibrary.replaceChildren(fragment);
  els.partLibrary.scrollTop = scrollTop;
}

function getRadicalNames(char) {
  const numbers = KANJI_RADICAL_NUMBERS[char] || [];
  return uniqueChars(numbers.flatMap((number) => [
    ...(RADICAL_PART_VARIANTS[number] || "").split(/\s+/).filter(Boolean),
    ...(KANGXI_RADICAL_NAMES[number] || [])
  ]));
}

function findRegisteredRadicalPart(char) {
  for (const name of getRadicalNames(char)) {
    for (let index = state.parts.length - 1; index >= 0; index -= 1) {
      const part = state.parts[index];
      if (part.name === name && part.gridCols === GRID_COLS && part.gridRows === GRID_ROWS && part.activeEdges.length > 0) {
        return part;
      }
    }
  }
  return null;
}

function syncRadicalMatch() {
  const char = currentGlyph().char;
  syncDetectedPartName(char);
  const radicalNames = (KANJI_RADICAL_NUMBERS[char] || []).map((number) => {
    const names = KANGXI_RADICAL_NAMES[number] || [];
    return names.includes(char) ? char : names.find((name) => !/[\u2f00-\u2fd5]/u.test(name));
  }).filter(Boolean);
  els.currentRadicals.hidden = !isHan(char);
  els.currentRadicalsLabel.textContent = radicalNames.length > 1 ? "部首候補" : "部首";
  els.currentRadicalsValue.textContent = radicalNames.length ? radicalNames.join(" / ") : "未収録";
  const names = getRadicalNames(char).filter((name) => !/[\u2f00-\u2fd5]/u.test(name));
  const part = findRegisteredRadicalPart(char);
  els.insertRadical.disabled = !part;
  els.insertRadical.title = part ? `${part.name}をそのまま貼る` : "登録済みの部首がありません";
  els.radicalMatchNote.textContent = !isHan(char) ? "" : part
    ? `部首: ${part.name}（登録済み）`
    : names.length ? `部首候補: ${names.join(" / ")}（未登録）` : "部首情報なし";
}

function syncDetectedPartName(char) {
  if (partNameGlyphChar === char) return;
  partNameGlyphChar = char;
  const names = getRadicalNames(char).filter((name) => !/[\u2f00-\u2fd5]/u.test(name));
  if (names.length === 0) return;
  const selectable = new Set(Array.from(els.partNameSelect.options, (option) => option.value));
  const name = names.find((candidate) => selectable.has(candidate));
  els.partNameSelect.value = name || "other";
  if (!name) els.partNameInput.value = names[0];
  syncPartCustomNameVisibility();
}

function insertCurrentRadical() {
  const part = findRegisteredRadicalPart(currentGlyph().char);
  if (part) pastePart(part.id);
}

function createPartActionButton(partId, action, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = action === "delete" ? "danger-button" : "ghost-button";
  button.dataset.partId = partId;
  button.dataset.partAction = action;
  button.textContent = label;
  return button;
}

function saveCurrentAsPart() {
  const glyph = currentGlyph();
  if (!glyph || glyph.activeEdges.size === 0) {
    els.charSetNote.textContent = "部品化する辺がありません";
    return;
  }

  const name = getSelectedPartName(glyph.char);
  const bounds = getEdgeBounds(glyph.activeEdges);
  const part = {
    id: `part-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    gridCols: GRID_COLS,
    gridRows: GRID_ROWS,
    bounds,
    activeEdges: Array.from(glyph.activeEdges),
    lockedEdges: Array.from(glyph.lockedEdges)
  };

  state.parts.push(part);
  els.partNameInput.value = "";
  persist();
  renderPartLibrary();
  syncRadicalMatch();
}

function pastePart(partId) {
  const part = state.parts.find((item) => item.id === partId);
  if (!part) return;
  const activeEdges = remapPartEdgesExact(part.activeEdges, part);
  const lockedEdges = remapPartEdgesExact(part.lockedEdges || [], part);
  if (activeEdges.size === 0) return;

  withHistory(() => {
    const glyph = currentGlyph();
    for (const id of activeEdges) glyph.activeEdges.add(id);
    for (const id of lockedEdges) glyph.lockedEdges.add(id);
    glyph.candidateScores = {};
    markManual(glyph);
  });
  renderAll();
}

function deletePart(partId) {
  state.parts = state.parts.filter((part) => part.id !== partId);
  persist();
  renderPartLibrary();
  syncRadicalMatch();
}

function remapPartEdgesExact(edgeIds, part) {
  const sourceEdgeById = new Map(createEdges(part.gridCols, part.gridRows).map((edge) => [edge.id, edge]));
  if (part.gridCols === GRID_COLS && part.gridRows === GRID_ROWS) {
    return new Set(edgeIds.filter((id) => sourceEdgeById.has(id) && EDGE_BY_ID.has(id)));
  }

  return remapEdgeSet(
    new Set(edgeIds),
    part.gridCols,
    part.gridRows,
    GRID_COLS,
    GRID_ROWS,
    sourceEdgeById
  );
}

function getEdgeBounds(edgeIds) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const id of edgeIds) {
    const edge = EDGE_BY_ID.get(id);
    if (!edge) continue;
    minX = Math.min(minX, edge.x1, edge.x2);
    minY = Math.min(minY, edge.y1, edge.y2);
    maxX = Math.max(maxX, edge.x1, edge.x2);
    maxY = Math.max(maxY, edge.y1, edge.y2);
  }

  return minX === Infinity ? null : { minX, minY, maxX, maxY };
}

function getGlyphBounds(glyph) {
  const edgeBounds = getEdgeBounds(glyph.activeEdges || new Set());
  let minX = edgeBounds ? edgeBounds.minX : Infinity;
  let minY = edgeBounds ? edgeBounds.minY : Infinity;
  let maxX = edgeBounds ? edgeBounds.maxX : -Infinity;
  let maxY = edgeBounds ? edgeBounds.maxY : -Infinity;

  for (const id of glyph.activePoints || []) {
    const point = pointFromId(id);
    if (!point) continue;
    minX = Math.min(minX, point.x);
    minY = Math.min(minY, point.y);
    maxX = Math.max(maxX, point.x);
    maxY = Math.max(maxY, point.y);
  }

  return minX === Infinity ? null : { minX, minY, maxX, maxY };
}

function shiftEdgeSet(edgeIds, dx, dy) {
  const shifted = new Set();
  for (const id of edgeIds) {
    const edge = EDGE_BY_ID.get(id);
    if (!edge) continue;
    const nextId = edgeIdFromPoints(
      { x: edge.x1 + dx, y: edge.y1 + dy },
      { x: edge.x2 + dx, y: edge.y2 + dy }
    );
    if (nextId && EDGE_BY_ID.has(nextId)) shifted.add(nextId);
  }
  return shifted;
}

function shiftPointSet(pointIds, dx, dy) {
  const shifted = new Set();
  for (const id of pointIds || []) {
    const point = pointFromId(id);
    if (!point) continue;
    const x = point.x + dx;
    const y = point.y + dy;
    if (x >= 0 && x <= GRID_COLS && y >= 0 && y <= GRID_ROWS) {
      shifted.add(pointId(x, y));
    }
  }
  return shifted;
}

function transformPointSet(pointIds, mapper) {
  const transformed = new Set();
  for (const id of pointIds || []) {
    const point = pointFromId(id);
    if (!point) continue;
    const next = mapper(point);
    if (!next) continue;
    const x = Math.round(next.x);
    const y = Math.round(next.y);
    if (x >= 0 && x <= GRID_COLS && y >= 0 && y <= GRID_ROWS) {
      transformed.add(pointId(x, y));
    }
  }
  return transformed;
}

function mapperPointFromEdgeMapper(mapper) {
  if (mapper === mirrorXEdge) return (point) => ({ x: GRID_COLS - point.x, y: point.y });
  if (mapper === mirrorYEdge) return (point) => ({ x: point.x, y: GRID_ROWS - point.y });
  return (point) => point;
}

function mirrorXEdge(id) {
  const edge = EDGE_BY_ID.get(id);
  if (!edge) return null;
  return edgeIdFromPoints(
    { x: GRID_COLS - edge.x1, y: edge.y1 },
    { x: GRID_COLS - edge.x2, y: edge.y2 }
  );
}

function mirrorYEdge(id) {
  const edge = EDGE_BY_ID.get(id);
  if (!edge) return null;
  return edgeIdFromPoints(
    { x: edge.x1, y: GRID_ROWS - edge.y1 },
    { x: edge.x2, y: GRID_ROWS - edge.y2 }
  );
}

function rotateCWEdge(id) {
  const edge = EDGE_BY_ID.get(id);
  if (!edge) return null;
  const a = rotatePoint(edge.x1, edge.y1);
  const b = rotatePoint(edge.x2, edge.y2);
  return edgeIdFromPoints(a, b);
}

function rotatePoint(x, y) {
  return { x: GRID_ROWS - y, y: x };
}

function rotateCWEdgeWithSize(id, cols, rows, edgeById) {
  const edge = edgeById.get(id);
  if (!edge) return null;
  const a = { x: rows - edge.y1, y: edge.x1 };
  const b = { x: rows - edge.y2, y: edge.x2 };
  return edgeIdFromPoints(a, b);
}

function edgeIdFromPoints(a, b) {
  if (a.y === b.y) {
    return `h-${Math.min(a.x, b.x)}-${a.y}`;
  }
  if (a.x === b.x) {
    return `v-${a.x}-${Math.min(a.y, b.y)}`;
  }
  if (Math.abs(a.x - b.x) === 1 && Math.abs(a.y - b.y) === 1) {
    if ((b.x - a.x) === (b.y - a.y)) {
      return `d1-${Math.min(a.x, b.x)}-${Math.min(a.y, b.y)}`;
    }
    return `d2-${Math.min(a.x, b.x)}-${Math.min(a.y, b.y)}`;
  }
  return null;
}

function diagonalEdgeIdsBetween(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  if (steps === 0 || Math.abs(dx) !== Math.abs(dy)) return [];
  const stepX = dx / steps;
  const stepY = dy / steps;
  const ids = [];
  for (let i = 0; i < steps; i += 1) {
    const id = edgeIdFromPoints(
      { x: a.x + stepX * i, y: a.y + stepY * i },
      { x: a.x + stepX * (i + 1), y: a.y + stepY * (i + 1) }
    );
    if (id) ids.push(id);
  }
  return ids;
}

async function loadUploadedFont() {
  const file = els.fontUpload.files && els.fontUpload.files[0];
  if (!file) return;
  const family = `UploadedFont${Date.now()}`;
  const source = await readFileAsDataUrl(file);
  const name = file.name.replace(/\.(ttf|otf|woff2?)$/i, "");
  try {
    await registerCustomFont({ family, name, source });
    els.fontSelect.value = family;
    state.customFonts = state.customFonts.filter((font) => font.family !== family);
    state.customFonts.push({ family, name, source });
    state.reference.font = family;
    persist();
    renderAll();
  } catch (error) {
    els.charSetNote.textContent = `フォント読込エラー: ${error.message}`;
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolveRead, rejectRead) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolveRead(reader.result));
    reader.addEventListener("error", () => rejectRead(reader.error || new Error("Font file could not be read")));
    reader.readAsDataURL(file);
  });
}

async function registerCustomFont(fontMeta) {
  if (!fontMeta || !fontMeta.family || !fontMeta.source) return;
  const font = new FontFace(fontMeta.family, `url(${fontMeta.source})`);
  await font.load();
  document.fonts.add(font);
  ensureFontOption(fontMeta.family, fontMeta.name || fontMeta.family);
}

function ensureFontOption(value, label) {
  const exists = Array.from(els.fontSelect.options).some((option) => option.value === value);
  if (exists) return;
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  els.fontSelect.append(option);
}

function applyCharSet(text) {
  const parsed = parseCharSet(text);
  if (parsed.chars.length === 0) {
    els.charSetNote.textContent = "文字がありません";
    return;
  }

  clearGlyphSearch();

  state.kanjiMode = parsed.chars.length > 0 && parsed.chars.every(isHan);
  if (!state.kanjiMode) state.kanjiGradeFilter = "all";

  const existing = new Map(state.glyphs.map((glyph) => [glyph.char, glyph]));
  const remoteExisting = new Map((remoteProjectBaseline?.glyphs || []).map((glyph) => [glyph.char, glyph]));
  state.glyphs = parsed.chars.map((char) => {
    const localGlyph = existing.get(char);
    if (localGlyph) return localGlyph;
    const remoteGlyph = remoteExisting.get(char);
    return remoteGlyph ? normalizeGlyph(remoteGlyph) : createGlyph(char);
  });
  state.current = Math.min(state.current, state.glyphs.length - 1);
  for (const char of [...state.undoStack.keys()]) {
    if (!existing.has(char) || !parsed.chars.includes(char)) state.undoStack.delete(char);
  }
  for (const char of [...state.redoStack.keys()]) {
    if (!existing.has(char) || !parsed.chars.includes(char)) state.redoStack.delete(char);
  }
  persist();

  els.charSetInput.value = state.glyphs.map((glyph) => glyph.char).join("");
  const rejected = parsed.rejected.length > 0 ? ` / 除外: ${parsed.rejected.join("")}` : "";
  els.charSetNote.textContent = `${state.glyphs.length}文字${rejected}`;
  syncAllControls();
  renderAll();
}

function useCharSet(chars) {
  const text = chars.join("");
  els.charSetInput.value = text;
  applyCharSet(text);
}

function getKanjiGradeChars(grade) {
  if (grade === "all") return KANJI_ELEMENTARY_CHARS;
  return KANJI_GRADE_CHAR_SETS[grade] || [];
}

function markCompletedGlyphs() {
  const completed = new Set(COMPLETED_CHARS);
  let marked = 0;

  for (const glyph of state.glyphs) {
    if (completed.has(glyph.char)) {
      glyph.status = "完成";
      marked += 1;
    }
  }
  clearGlyphHistory();
  persist();

  els.charSetNote.textContent = `${marked}文字を完成にしました`;
  syncStatusToggle();
  renderAll();
}

function parseCharSet(text) {
  const chars = [];
  const rejected = [];
  const seen = new Set();
  for (const char of expandTextToGlyphTokens(text)) {
    if (/\s/.test(char)) continue;
    if (!seen.has(char)) {
      seen.add(char);
      chars.push(char);
    }
  }
  return { chars, rejected };
}

function classifyGlyphFolder(char) {
  if (DIGIT_CHARS.includes(char)) return "digit";
  if (LATIN_CHARS.includes(char)) return "latin";
  if (HIRAGANA_CHARS.includes(char)) return "hiragana";
  if (KATAKANA_CHARS.includes(char)) return "katakana";
  if (
    char === HALF_SPACE_CHAR ||
    char === FULL_SPACE_CHAR ||
    char === WAVE_DASH_CHAR ||
    ASCII_SYMBOL_CHARS.includes(char) ||
    FULL_WIDTH_SYMBOL_CHARS.includes(char)
  ) return "symbol";
  if (isHan(char)) return "kanji";
  return "other";
}

function isLatinLowercase(char) {
  return /^[a-z]$/.test(char);
}

function isHan(char) {
  try {
    return /\p{Script=Han}/u.test(char);
  } catch {
    return /[\u3400-\u9fff\uf900-\ufaff]/.test(char);
  }
}

function splitGraphemes(text) {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (segment) => segment.segment.normalize("NFC"));
  }

  const chars = [];
  for (const char of Array.from(text)) {
    if (/[\u0300-\u036f\u3099\u309a]/.test(char) && chars.length > 0) {
      chars[chars.length - 1] += char;
    } else {
      chars.push(char);
    }
  }
  return chars.map((char) => char.normalize("NFC"));
}

function expandTextToGlyphTokens(text) {
  return splitGraphemes(text).flatMap(expandKanaMarks);
}

function expandKanaMarks(grapheme) {
  if (grapheme === "゛" || grapheme === "ﾞ") return ["゛"];
  if (grapheme === "゜" || grapheme === "ﾟ") return ["゜"];

  const decomposed = grapheme.normalize("NFD");
  const tokens = [];
  for (const char of Array.from(decomposed)) {
    if (char === "\u3099") {
      tokens.push("゛");
    } else if (char === "\u309a") {
      tokens.push("゜");
    } else if (char === "ﾞ") {
      tokens.push("゛");
    } else if (char === "ﾟ") {
      tokens.push("゜");
    } else {
      tokens.push(char.normalize("NFC"));
    }
  }
  return tokens.length > 0 ? tokens : [grapheme];
}

function uniqueChars(chars) {
  const unique = [];
  const seen = new Set();
  for (const char of chars) {
    if (seen.has(char)) continue;
    seen.add(char);
    unique.push(char);
  }
  return unique;
}

function saveProjectJson() {
  const json = JSON.stringify(serializeProject(), null, 2);
  downloadText("trace-logo-project.json", json, "application/json");
}

function loadProjectJson() {
  const file = els.loadJson.files && els.loadJson.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const project = JSON.parse(String(reader.result));
      restoreProject(project);
      clearGlyphHistory();
      syncAllControls();
      renderAll();
      persist();
      els.charSetNote.textContent = `${state.glyphs.length}文字を読み込みました`;
    } catch (error) {
      els.charSetNote.textContent = `JSON読込エラー: ${error.message}`;
    }
  };
  reader.readAsText(file);
}

function exportCurrentSvg() {
  const glyph = currentGlyph();
  const svg = buildSvg(glyph, { size: 600, strokeWidth: 22, pad: 60, includeXml: true });
  const safeName = glyph.char.codePointAt(0).toString(16).toUpperCase();
  downloadText(`glyph-${safeName}.svg`, svg, "image/svg+xml");
}

async function exportFontOtf() {
  const familyName = els.fontExportName.value.trim() || "Trace Logo";
  const strokeWidth = Number(els.fontExportWeight.value);
  els.exportFont.disabled = true;
  els.fontExportNote.textContent = "共有データを保存してフォントを生成中...";

  try {
    await flushRemoteSaveAndWait();
    const response = await fetch("/api/font", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ familyName, strokeWidth })
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    const blob = await response.blob();
    const disposition = response.headers.get("content-disposition") || "";
    const filename = /filename="([^"]+)"/.exec(disposition)?.[1] || "trace-logo.otf";
    const glyphCount = response.headers.get("x-trace-font-glyphs") || "";
    downloadBlob(filename, blob);
    els.fontExportNote.textContent = `${glyphCount || "完成済み"}字形を収録した ${filename} を保存しました`;
    saveFontExportSettings();
  } catch (error) {
    els.fontExportNote.textContent = `OTF生成エラー: ${error.message}`;
  } finally {
    els.exportFont.disabled = false;
  }
}

async function flushRemoteSaveAndWait() {
  persist();
  window.clearTimeout(remoteSaveTimer);
  const deadline = Date.now() + 6000;
  while ((pendingRemoteSaveJson || remoteSaveInFlight) && Date.now() < deadline) {
    if (!remoteSaveInFlight) await flushRemoteSave();
    if (remoteSaveInFlight) await new Promise((resolve) => window.setTimeout(resolve, 60));
  }
}

function loadFontExportSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(FONT_EXPORT_STORAGE_KEY) || "null");
    if (saved && typeof saved.familyName === "string") els.fontExportName.value = saved.familyName;
    if (saved && Number.isFinite(Number(saved.strokeWidth))) {
      els.fontExportWeight.value = clamp(Number(saved.strokeWidth), 30, 180);
    }
  } catch {
    // Keep defaults when local settings are unavailable.
  }
  els.fontExportWeightValue.value = els.fontExportWeight.value;
}

function saveFontExportSettings() {
  try {
    localStorage.setItem(FONT_EXPORT_STORAGE_KEY, JSON.stringify({
      familyName: els.fontExportName.value.trim() || "Trace Logo",
      strokeWidth: Number(els.fontExportWeight.value)
    }));
  } catch {
    // Export still works when local settings are unavailable.
  }
}

function renderDuplicateResults() {
  const threshold = Number(els.duplicateThreshold.value) / 100;
  const matches = findSimilarGlyphs(threshold);
  state.duplicateExactChars = new Set(
    matches
      .filter((match) => match.exact)
      .flatMap((match) => [match.a.char, match.b.char])
  );
  const fragment = document.createDocumentFragment();

  if (matches.length === 0) {
    const note = document.createElement("p");
    note.className = "note-line";
    note.textContent = "重複候補はありません";
    fragment.append(note);
  }

  for (const match of matches.slice(0, 80)) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "duplicate-item";
    item.addEventListener("click", () => renderDuplicateCompare(match));

    const main = document.createElement("span");
    main.className = "duplicate-row-main";

    const pair = document.createElement("span");
    pair.className = "duplicate-list-pair";
    pair.textContent = `${match.a.char} / ${match.b.char}`;

    const meta = document.createElement("div");
    meta.className = "duplicate-meta";

    const kind = document.createElement("span");
    kind.className = "duplicate-kind";
    kind.textContent = match.exact ? "完全一致" : "ほぼ同じ";

    const score = document.createElement("span");
    score.className = "duplicate-score";
    score.textContent = `${Math.round(match.score * 100)}%`;

    meta.append(kind, score);
    main.append(pair, meta);

    const actions = document.createElement("span");
    actions.className = "duplicate-row-actions";
    actions.append(
      createDuplicateRowEditButton(match.a.char, match.aIndex),
      createDuplicateRowEditButton(match.b.char, match.bIndex)
    );

    item.append(main, actions);
    fragment.append(item);
  }

  if (matches.length > 80) {
    const note = document.createElement("p");
    note.className = "note-line";
    note.textContent = `他 ${matches.length - 80} 件あります`;
    fragment.append(note);
  }

  els.duplicateResults.replaceChildren(fragment);
  renderList();
  if (matches.length > 0) {
    renderDuplicateCompare(matches[0]);
  } else {
    els.duplicateCompare.replaceChildren();
    els.duplicateCompare.classList.remove("has-selection");
  }
}

function createDuplicateRowEditButton(char, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = `${char}編集`;
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    focusGlyph(index);
  });
  return button;
}

function renderDuplicateCompare(match) {
  const title = document.createElement("div");
  title.className = "duplicate-compare-title";

  const pair = document.createElement("span");
  pair.textContent = `${match.a.char} / ${match.b.char}`;

  const score = document.createElement("span");
  score.textContent = `${match.exact ? "完全一致" : "類似"} ${Math.round(match.score * 100)}%`;

  title.append(pair, score);

  const previews = document.createElement("div");
  previews.className = "duplicate-compare-previews";
  previews.append(
    createDuplicateCompareCard(match.a, match.aIndex, match),
    createDuplicateCompareCard(match.b, match.bIndex, match)
  );

  els.duplicateCompare.replaceChildren(title, previews);
  els.duplicateCompare.classList.add("has-selection");
}

function createDuplicateCompareCard(glyph, index, match) {
  const card = document.createElement("div");
  card.className = "duplicate-compare-card";

  const svg = document.createElement("div");
  svg.innerHTML = buildSvg(glyph, { size: 160, strokeWidth: 14, pad: 18, includeXml: false });

  const button = document.createElement("button");
  button.type = "button";
  button.className = "duplicate-edit-button";
  button.textContent = `${glyph.char} を編集`;
  button.addEventListener("click", () => focusGlyph(index));

  const nudge = document.createElement("div");
  nudge.className = "duplicate-nudge-grid";
  for (const [label, dx, dy] of [
    ["←", -1, 0],
    ["↑", 0, -1],
    ["↓", 0, 1],
    ["→", 1, 0]
  ]) {
    const nudgeButton = document.createElement("button");
    nudgeButton.type = "button";
    nudgeButton.textContent = label;
    nudgeButton.title = `${glyph.char} を1マス移動`;
    nudgeButton.addEventListener("click", () => {
      nudgeGlyphByIndex(index, dx, dy);
      renderDuplicateCompare(refreshDuplicateMatch(match));
    });
    nudge.append(nudgeButton);
  }

  card.append(svg, button, nudge);
  return card;
}

function focusGlyph(index) {
  state.current = index;
  syncAllControls();
  persist();
  renderAll();
}

function nudgeGlyphByIndex(index, dx, dy) {
  const glyph = state.glyphs[index];
  if (!glyph || !hasGlyphMarks(glyph)) return;
  const bounds = getGlyphBounds(glyph);
  if (!bounds) return;
  if (bounds.minX + dx < 0 || bounds.maxX + dx > GRID_COLS) return;
  if (bounds.minY + dy < 0 || bounds.maxY + dy > GRID_ROWS) return;

  withHistory(() => {
    glyph.activeEdges = shiftEdgeSet(glyph.activeEdges, dx, dy);
    glyph.lockedEdges = shiftEdgeSet(glyph.lockedEdges, dx, dy);
    glyph.activePoints = shiftPointSet(glyph.activePoints || new Set(), dx, dy);
    glyph.candidateScores = {};
  }, glyph);

  state.current = index;
  syncAllControls();
  renderAll();
}

function refreshDuplicateMatch(match) {
  const a = state.glyphs[match.aIndex];
  const b = state.glyphs[match.bIndex];
  const aSignature = getGlyphSignature(a.activeEdges);
  const bSignature = getGlyphSignature(b.activeEdges);
  const exact = setEquals(aSignature, bSignature);
  const score = exact ? 1 : getGlyphSimilarity(a, b);
  return {
    ...match,
    a,
    b,
    exact,
    score
  };
}

function findSimilarGlyphs(threshold) {
  const comparable = state.glyphs
    .map((glyph, index) => ({
      glyph,
      index,
      signature: getGlyphSignature(glyph.activeEdges),
      normalized: getNormalizedSignature(glyph.activeEdges)
    }))
    .filter((item) => item.signature.size > 0);

  const matches = [];
  for (let i = 0; i < comparable.length; i += 1) {
    for (let j = i + 1; j < comparable.length; j += 1) {
      const a = comparable[i];
      const b = comparable[j];
      const exact = setEquals(a.signature, b.signature);
      const score = exact ? 1 : getGlyphSimilarity(a.glyph, b.glyph);
      if (exact || score >= threshold) {
        matches.push({
          a: a.glyph,
          b: b.glyph,
          aIndex: a.index,
          bIndex: b.index,
          exact,
          score
        });
      }
    }
  }

  return matches.sort((a, b) => {
    if (a.exact !== b.exact) return a.exact ? -1 : 1;
    return b.score - a.score;
  });
}

function getGlyphSignature(edgeIds) {
  return new Set(Array.from(edgeIds).filter((id) => EDGE_BY_ID.has(id)).sort());
}

function getNormalizedSignature(edgeIds) {
  const bounds = getEdgeBounds(edgeIds);
  if (!bounds) return new Set();
  const normalized = new Set();
  for (const id of edgeIds) {
    const edge = EDGE_BY_ID.get(id);
    if (!edge) continue;
    const nextId = edgeIdFromPoints(
      { x: edge.x1 - bounds.minX, y: edge.y1 - bounds.minY },
      { x: edge.x2 - bounds.minX, y: edge.y2 - bounds.minY }
    );
    if (nextId) normalized.add(nextId);
  }
  return normalized;
}

function getGlyphSimilarity(aGlyph, bGlyph) {
  const shapeScore = jaccardSimilarity(
    getNormalizedSignature(aGlyph.activeEdges),
    getNormalizedSignature(bGlyph.activeEdges)
  );
  const aBounds = getEdgeBounds(aGlyph.activeEdges);
  const bBounds = getEdgeBounds(bGlyph.activeEdges);
  if (!aBounds || !bBounds) return shapeScore;

  const aWidth = aBounds.maxX - aBounds.minX;
  const bWidth = bBounds.maxX - bBounds.minX;
  const aHeight = aBounds.maxY - aBounds.minY;
  const bHeight = bBounds.maxY - bBounds.minY;
  const sizeDiff = Math.abs(aWidth - bWidth) + Math.abs(aHeight - bHeight);
  const positionDiff = Math.abs(aBounds.minX - bBounds.minX) + Math.abs(aBounds.minY - bBounds.minY);
  const penalty = Math.min(0.35, sizeDiff * 0.08 + positionDiff * 0.035);
  return clamp(shapeScore - penalty, 0, 1);
}

function jaccardSimilarity(a, b) {
  if (a.size === 0 && b.size === 0) return 1;
  let intersection = 0;
  for (const value of a) {
    if (b.has(value)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union > 0 ? intersection / union : 0;
}

function setEquals(a, b) {
  if (a.size !== b.size) return false;
  for (const value of a) {
    if (!b.has(value)) return false;
  }
  return true;
}

function buildSvg(glyph, options) {
  const { size, strokeWidth, pad, includeXml } = options;
  const yOffsetCells = options.yOffsetCells || 0;
  const cell = Math.min((size - pad * 2) / GRID_COLS, (size - pad * 2) / GRID_ROWS);
  const gridWidth = cell * GRID_COLS;
  const gridHeight = cell * GRID_ROWS;
  const left = (size - gridWidth) / 2;
  const top = (size - gridHeight) / 2;
  const viewBox = getSvgViewBox(glyph, options);
  const lines = drawableEdgeIds(glyph)
    .map((id) => EDGE_BY_ID.get(id))
    .filter(Boolean)
    .map((edge) => {
      const x1 = left + edge.x1 * cell;
      const y1 = top + (edge.y1 + yOffsetCells) * cell;
      const x2 = left + edge.x2 * cell;
      const y2 = top + (edge.y2 + yOffsetCells) * cell;
      const color = glyph.lockedEdges.has(edge.id) ? "#171a18" : "#0f766e";
      return `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="square"/>`;
    })
    .join("");
  const points = Array.from(glyph.activePoints || [])
    .map(pointFromId)
    .filter(Boolean)
    .map((point) => {
      const cx = left + point.x * cell;
      const cy = top + (point.y + yOffsetCells) * cell;
      return `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(strokeWidth * 0.42)}" fill="#171a18"/>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.map(round).join(" ")}" role="img" aria-label="${escapeAttr(glyph.char)}" preserveAspectRatio="xMidYMid meet">${lines}${points}</svg>`;
  return includeXml ? `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n` : svg;
}

function buildPartSvg(part, options) {
  const { size, strokeWidth, pad } = options;
  const cols = part.gridCols || GRID_COLS;
  const rows = part.gridRows || GRID_ROWS;
  const cell = Math.min((size - pad * 2) / cols, (size - pad * 2) / rows);
  const gridWidth = cell * cols;
  const gridHeight = cell * rows;
  const left = (size - gridWidth) / 2;
  const top = (size - gridHeight) / 2;
  const edgeById = new Map(createEdges(cols, rows).map((edge) => [edge.id, edge]));
  const locked = new Set(part.lockedEdges || []);
  const lines = Array.from(part.activeEdges || [])
    .map((id) => edgeById.get(id))
    .filter(Boolean)
    .map((edge) => {
      const x1 = left + edge.x1 * cell;
      const y1 = top + edge.y1 * cell;
      const x2 = left + edge.x2 * cell;
      const y2 = top + edge.y2 * cell;
      const color = locked.has(edge.id) ? "#171a18" : "#0f766e";
      return `<line x1="${round(x1)}" y1="${round(y1)}" x2="${round(x2)}" y2="${round(y2)}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="square"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="${escapeAttr(part.name)}">${lines}</svg>`;
}

function getSvgViewBox(glyph, options) {
  const { size, strokeWidth, pad } = options;
  const previewTopPadCells = options.previewTopPadCells || 0;
  const previewBottomPadCells = options.previewBottomPadCells || 0;
  const bounds = options.trim || options.trimX ? getGlyphBounds(glyph) : null;
  const cell = Math.min((size - pad * 2) / GRID_COLS, (size - pad * 2) / GRID_ROWS);
  if (!bounds) {
    if (previewTopPadCells || previewBottomPadCells) {
      const extraTop = previewTopPadCells * cell;
      const extraBottom = previewBottomPadCells * cell;
      return [0, -extraTop, size, size + extraTop + extraBottom];
    }
    return [0, 0, size, size];
  }

  const gridWidth = cell * GRID_COLS;
  const gridHeight = cell * GRID_ROWS;
  const left = (size - gridWidth) / 2;
  const top = (size - gridHeight) / 2;
  const trimPad = strokeWidth * 0.62;
  const minX = Math.max(0, left + bounds.minX * cell - trimPad);
  const maxX = Math.min(size, left + bounds.maxX * cell + trimPad);

  if (options.trimX) {
    return [minX, 0, Math.max(1, maxX - minX), size];
  }

  const minY = Math.max(0, top + bounds.minY * cell - trimPad);
  const maxY = Math.min(size, top + bounds.maxY * cell + trimPad);
  return [minX, minY, Math.max(1, maxX - minX), Math.max(1, maxY - minY)];
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  downloadBlob(filename, blob);
}

function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function serializeProject() {
  const settings = serializeProjectSettings();
  return {
    version: 2,
    savedAt: state.savedAt,
    grid: { cols: GRID_COLS, rows: GRID_ROWS },
    gridSize: GRID_COLS === GRID_ROWS ? GRID_COLS : undefined,
    gridCols: GRID_COLS,
    gridRows: GRID_ROWS,
    customFonts: state.customFonts.map((font) => ({ ...font })),
    parts: state.parts.map((part) => ({
      ...part,
      activeEdges: [...part.activeEdges],
      lockedEdges: [...(part.lockedEdges || [])]
    })),
    composition: {
      kanaMarks: "separate-glyphs",
      dakuten: "゛",
      handakuten: "゜"
    },
    settings,
    view: settings.view,
    folderFilter: settings.folderFilter,
    preview: settings.preview,
    currentChar: settings.currentChar,
    mode: settings.mode,
    duplicateThreshold: settings.duplicateThreshold,
    glyphs: state.glyphs.map((glyph) => ({
      char: glyph.char,
      folder: classifyGlyphFolder(glyph.char),
      activeEdges: Array.from(glyph.activeEdges),
      lockedEdges: Array.from(glyph.lockedEdges),
      activePoints: Array.from(glyph.activePoints || []),
      candidateScores: { ...glyph.candidateScores },
      autoSettings: { ...glyph.autoSettings },
      status: glyph.status
    }))
  };
}

function serializeProjectSettings() {
  return {
    view: { ...state.view },
    reference: {
      font: state.reference.font,
      transform: { ...state.reference.transform }
    },
    preview: { ...state.preview },
    folderFilter: state.folderFilter,
    kanjiMode: state.kanjiMode,
    kanjiGradeFilter: state.kanjiGradeFilter,
    kanjiListStrokeWidth: state.kanjiListStrokeWidth,
    currentChar: currentGlyph().char,
    currentIndex: state.current,
    mode: state.mode,
    duplicateThreshold: Number(els.duplicateThreshold.value)
  };
}

function restoreProject(project, options = {}) {
  if (!project || !Array.isArray(project.glyphs)) {
    throw new Error("glyphs が見つかりません");
  }
  if (project.glyphs.length === 0) {
    throw new Error("glyphs が空です");
  }
  clearGlyphHistory();
  const incomingCols = project.grid && project.grid.cols ? project.grid.cols : project.gridCols || project.gridSize;
  const incomingRows = project.grid && project.grid.rows ? project.grid.rows : project.gridRows || project.gridSize;
  setGridSize(incomingCols || DEFAULT_GRID_COLS, incomingRows || DEFAULT_GRID_ROWS, { remap: false });
  state.savedAt = typeof project.savedAt === "string" ? project.savedAt : null;
  state.customFonts = Array.isArray(project.customFonts)
    ? project.customFonts.filter((font) => font && font.family && font.source)
    : [];
  state.parts = Array.isArray(project.parts) ? project.parts.map(normalizePart).filter(Boolean) : [];
  restoreCustomFonts();
  const settings = { ...(project.settings || project), ...(options.session || {}) };
  state.view = { ...DEFAULT_VIEW, ...(settings.view || {}) };
  const fallbackReferenceGlyph = project.glyphs.find((glyph) => glyph.referenceFont || glyph.referenceTransform) || {};
  state.reference = {
    font: (settings.reference && settings.reference.font) || project.referenceFont || fallbackReferenceGlyph.referenceFont || DEFAULT_REFERENCE.font,
    transform: {
      ...DEFAULT_REFERENCE.transform,
      ...((settings.reference && settings.reference.transform) || project.referenceTransform || fallbackReferenceGlyph.referenceTransform || {})
    }
  };
  state.preview = { ...DEFAULT_PREVIEW, ...(settings.preview || {}) };
  if (!["mono", "proportional"].includes(state.preview.spacing)) {
    state.preview.spacing = "mono";
  }
  state.folderFilter = FOLDER_FILTERS.some((filter) => filter.id === settings.folderFilter)
    ? settings.folderFilter
    : "all";
  state.mode = ["toggle", "draw", "erase", "lock"].includes(settings.mode) ? settings.mode : "toggle";
  state.glyphs = project.glyphs.map((item) => normalizeGlyph(item));
  state.kanjiMode = settings.kanjiMode === true || (state.folderFilter === "kanji" && state.glyphs.length > 0 && state.glyphs.every((glyph) => isHan(glyph.char)));
  state.kanjiGradeFilter = normalizeKanjiGrade(settings.kanjiGradeFilter || "all");
  state.kanjiListStrokeWidth = clamp(Number(settings.kanjiListStrokeWidth) || 9, 3, 18);
  if (state.kanjiMode) {
    state.folderFilter = "kanji";
    if (GRID_COLS !== 4 || GRID_ROWS !== 4) setGridSize(4, 4);
  }
  const targetChar = options.currentChar || settings.currentChar;
  if (targetChar) {
    const sameCharIndex = state.glyphs.findIndex((glyph) => glyph.char === targetChar);
    state.current = sameCharIndex >= 0 ? sameCharIndex : Math.min(state.current, state.glyphs.length - 1);
  } else {
    const index = Number.isInteger(settings.currentIndex) ? settings.currentIndex : 0;
    state.current = clamp(index, 0, state.glyphs.length - 1);
  }
  if (!options.session || currentGlyph().char !== options.session.currentChar) {
    moveCurrentIntoVisibleKanjiGrade();
  }
  if (Number.isFinite(Number(settings.duplicateThreshold))) {
    els.duplicateThreshold.value = clamp(Number(settings.duplicateThreshold), 70, 100);
    els.duplicateThresholdValue.value = `${els.duplicateThreshold.value}%`;
  }
  syncModeControls();
}

function normalizeGlyph(item) {
  const glyph = createGlyph(item.char || "?");
  glyph.activeEdges = new Set((item.activeEdges || []).filter((id) => isAllowedEdgeIdForGlyph(id, glyph)));
  glyph.lockedEdges = new Set((item.lockedEdges || []).filter((id) => isAllowedEdgeIdForGlyph(id, glyph)));
  glyph.activePoints = new Set((item.activePoints || []).filter((id) => pointFromId(id)));
  glyph.candidateScores = item.candidateScores || {};
  glyph.referenceFont = item.referenceFont || glyph.referenceFont;
  glyph.referenceTransform = { ...DEFAULT_TRANSFORM, ...(item.referenceTransform || {}) };
  glyph.autoSettings = { ...DEFAULT_AUTO, ...(item.autoSettings || {}) };
  glyph.status = normalizeStatus(item.status);
  return glyph;
}

function isAllowedEdgeIdForGlyph(id, glyph) {
  const edge = EDGE_BY_ID.get(id);
  if (!edge) return false;
  return !isDiagonalEdge(edge) || canUseDiagonalEdges(glyph);
}

function normalizePart(item) {
  if (!item || !item.name || !Array.isArray(item.activeEdges)) return null;
  const gridCols = clampGridSize(item.gridCols || GRID_COLS);
  const gridRows = clampGridSize(item.gridRows || GRID_ROWS);
  const edgeIds = new Set(createEdges(gridCols, gridRows).map((edge) => edge.id));
  return {
    id: item.id || `part-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name: item.name,
      placement: item.placement || "asis",
      gridCols,
      gridRows,
      bounds: item.bounds || null,
      activeEdges: item.activeEdges.filter((id) => edgeIds.has(id)),
      lockedEdges: Array.isArray(item.lockedEdges) ? item.lockedEdges.filter((id) => edgeIds.has(id)) : []
  };
}

function restoreCustomFonts() {
  for (const font of state.customFonts) {
    registerCustomFont(font)
      .then(renderAll)
      .catch((error) => {
        els.charSetNote.textContent = `Font restore error: ${error.message}`;
      });
  }
}

function normalizeStatus(status) {
  if (status === "完成" || status === "手動調整済み") return "完成";
  return "未完成";
}

function glyphHistorySnapshot(glyph) {
  return JSON.stringify({
    activeEdges: [...glyph.activeEdges],
    lockedEdges: [...glyph.lockedEdges],
    activePoints: [...(glyph.activePoints || [])],
    candidateScores: glyph.candidateScores,
    status: glyph.status
  });
}

function applyGlyphHistorySnapshot(glyph, snapshot) {
  const saved = JSON.parse(snapshot);
  glyph.activeEdges = new Set(saved.activeEdges.filter((id) => isAllowedEdgeIdForGlyph(id, glyph)));
  glyph.lockedEdges = new Set(saved.lockedEdges.filter((id) => glyph.activeEdges.has(id)));
  glyph.activePoints = new Set(saved.activePoints.filter((id) => pointFromId(id)));
  glyph.candidateScores = saved.candidateScores || {};
  glyph.status = normalizeStatus(saved.status);
}

function clearGlyphHistory() {
  state.undoStack.clear();
  state.redoStack.clear();
  state.historyStart = null;
  syncGlyphHistoryButtons();
}

function syncGlyphHistoryButtons() {
  const char = currentGlyph()?.char;
  els.undoButton.disabled = !(state.undoStack.get(char)?.length);
  els.redoButton.disabled = !(state.redoStack.get(char)?.length);
}

function beginHistory(glyph = currentGlyph()) {
  if (state.historyStart === null && glyph) {
    state.historyStart = { char: glyph.char, before: glyphHistorySnapshot(glyph) };
  }
}

function finishHistory() {
  const started = state.historyStart;
  if (!started) return;
  state.historyStart = null;
  const glyph = state.glyphs.find((item) => item.char === started.char);
  if (!glyph || glyphHistorySnapshot(glyph) === started.before) return;
  const history = state.undoStack.get(started.char) || [];
  history.push(started.before);
  if (history.length > 80) history.shift();
  state.undoStack.set(started.char, history);
  state.redoStack.delete(started.char);
  syncGlyphHistoryButtons();
  persist();
}

function withHistory(fn, glyph = currentGlyph()) {
  beginHistory(glyph);
  fn();
  finishHistory();
}

function undo() {
  const glyph = currentGlyph();
  const history = state.undoStack.get(glyph.char);
  if (!history?.length) return;
  const previous = history.pop();
  const redoHistory = state.redoStack.get(glyph.char) || [];
  redoHistory.push(glyphHistorySnapshot(glyph));
  state.redoStack.set(glyph.char, redoHistory);
  applyGlyphHistorySnapshot(glyph, previous);
  syncStatusToggle();
  syncGlyphHistoryButtons();
  renderAll();
  persist();
}

function redo() {
  const glyph = currentGlyph();
  const history = state.redoStack.get(glyph.char);
  if (!history?.length) return;
  const next = history.pop();
  const undoHistory = state.undoStack.get(glyph.char) || [];
  undoHistory.push(glyphHistorySnapshot(glyph));
  state.undoStack.set(glyph.char, undoHistory);
  applyGlyphHistorySnapshot(glyph, next);
  syncStatusToggle();
  syncGlyphHistoryButtons();
  renderAll();
  persist();
}

function persist() {
  state.savedAt = new Date().toISOString();
  cacheSessionLocally();
  const project = serializeProject();
  const json = JSON.stringify(project);
  try {
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // Storage can be unavailable in privacy-restricted contexts.
  }
  cacheUnsentChanges(project);
  scheduleRemoteSave(json);
}

async function loadInitialProject() {
  const localProject = readProjectFromStorage();
  const session = readLocalSession(localProject);
  const remoteProject = await loadRemoteProject();
  const unsent = readUnsentChanges();
  remoteProjectBaseline = remoteProject;
  // The shared copy is the starting point; only edits this device never got to send are laid on top.
  const merged = remoteProject
    ? mergeLocalIntoRemote(remoteProject, localProject, unsent, hasSyncMigrated())
    : null;
  const project = merged ? merged.project : localProject;
  if (!project) return;

  try {
    restoreProject(project, { session });
    cacheProjectLocally();
  } catch {
    state.glyphs = TEST_CHARS.map(createGlyph);
    state.current = 0;
    return;
  }

  if (!merged) {
    offlineBaseline = localProject;
    carriedUnsent = unsent;
    return;
  }
  markSyncMigrated();
  if (merged.setAside.length > 0) keepSetAsideGlyphs(merged.setAside);
  if (merged.setAside.length > 0 && !merged.legacy) {
    for (const glyph of merged.setAside) {
      state.undoStack.set(glyph.char, [glyphHistorySnapshot(normalizeGlyph(glyph))]);
    }
    els.charSetNote.textContent = `ほかの端末の変更を優先しました: ${merged.setAside.map((glyph) => glyph.char).join("")}（その文字で↶を押すとこの端末の版に戻せます）`;
  }
  const current = serializeProject();
  cacheUnsentChanges(current);
  if (merged.hasUnsent) scheduleRemoteSave(JSON.stringify(current));
}

function mergeLocalIntoRemote(remoteProject, localProject, unsent, migrated) {
  const project = { ...remoteProject, glyphs: [...(remoteProject.glyphs || [])] };
  const indexByChar = new Map(project.glyphs.map((glyph, index) => [glyph.char, index]));
  const setAside = [];
  let hasUnsent = false;
  const hasMarks = (glyph) => !!glyph && ((glyph.activeEdges || []).length > 0 || (glyph.activePoints || []).length > 0);
  const keepLocal = (glyph) => {
    const index = indexByChar.get(glyph.char);
    if (index === undefined) {
      indexByChar.set(glyph.char, project.glyphs.length);
      project.glyphs.push(glyph);
    } else {
      project.glyphs[index] = glyph;
    }
    hasUnsent = true;
  };

  if (unsent) {
    const bases = unsent.bases || {};
    for (const glyph of unsent.patch.glyphs || []) {
      const index = indexByChar.get(glyph.char);
      const remoteSnapshot = index === undefined ? null : glyphSnapshot(project.glyphs[index]);
      if (remoteSnapshot === glyphSnapshot(glyph)) continue;
      // Keep the unsent edit unless someone else changed the same glyph in the meantime.
      if (remoteSnapshot === null || !Object.hasOwn(bases, glyph.char) || bases[glyph.char] === remoteSnapshot
        || (unsent.sent && unsent.sent[glyph.char] === remoteSnapshot)) {
        keepLocal(glyph);
      } else {
        setAside.push(glyph);
      }
    }
    if (unsent.patch.settings && Object.keys(unsent.patch.settings).length > 0) {
      project.settings = mergePlainObject(project.settings, unsent.patch.settings);
      hasUnsent = true;
    }
    if (Array.isArray(unsent.patch.parts)) {
      project.parts = mergePartsById(remoteProject.parts, unsent.patch.parts, unsent.patch.partsBaseIds);
      hasUnsent = true;
    }
    for (const key of ["grid", "gridSize", "gridCols", "gridRows", "customFonts", "composition"]) {
      if (Object.hasOwn(unsent.patch, key)) {
        project[key] = unsent.patch[key];
        hasUnsent = true;
      }
    }
  } else if (!migrated && localProject && Array.isArray(localProject.glyphs)
    && Date.parse(localProject.savedAt || "") > Date.parse(remoteProject.savedAt || "")) {
    // First run of this sync: the device has no record of what it sent, so it only
    // contributes glyphs the shared copy lacks and never replaces drawn ones.
    for (const glyph of localProject.glyphs) {
      if (!glyph || typeof glyph.char !== "string" || !hasMarks(glyph)) continue;
      const index = indexByChar.get(glyph.char);
      const remoteGlyph = index === undefined ? null : project.glyphs[index];
      if (!hasMarks(remoteGlyph)) {
        keepLocal(glyph);
      } else if (glyphSnapshot(remoteGlyph) !== glyphSnapshot(glyph)) {
        setAside.push(glyph);
      }
    }
    setAside.length = Math.min(setAside.length, 200);
    return { project, setAside, hasUnsent, legacy: true };
  }
  return { project, setAside, hasUnsent };
}

function mergePlainObject(target, patch) {
  const result = target && typeof target === "object" && !Array.isArray(target) ? { ...target } : {};
  for (const [key, value] of Object.entries(patch || {})) {
    result[key] = value && typeof value === "object" && !Array.isArray(value) ? mergePlainObject(result[key], value) : value;
  }
  return result;
}

function mergePartsById(remoteParts, localParts, baseIds) {
  const remote = Array.isArray(remoteParts) ? remoteParts : [];
  const local = Array.isArray(localParts) ? localParts : [];
  const base = new Set(baseIds || []);
  const localIds = new Set(local.map((part) => part.id));
  const merged = remote.filter((part) => !base.has(part.id) || localIds.has(part.id));
  const mergedIds = new Set(merged.map((part) => part.id));
  for (const part of local) {
    if (!base.has(part.id) && !mergedIds.has(part.id)) merged.push(part);
  }
  return merged;
}

function readUnsentChanges() {
  try {
    const saved = JSON.parse(localStorage.getItem(UNSENT_STORAGE_KEY) || "null");
    return saved && saved.patch && Array.isArray(saved.patch.glyphs) ? saved : null;
  } catch {
    return null;
  }
}

function cacheUnsentChanges(project) {
  try {
    const baseline = remoteProjectBaseline || offlineBaseline;
    if (!baseline) return;
    const patch = buildRemoteProjectPatch(project, baseline, remoteSaveSent);
    const baselineGlyphs = new Map((baseline.glyphs || []).map((glyph) => [glyph.char, glyph]));
    const sentGlyphs = new Map(((remoteSaveSent && remoteSaveSent.glyphs) || []).map((glyph) => [glyph.char, glyph]));
    const carried = remoteProjectBaseline ? null : carriedUnsent;
    const bases = {};
    const sent = {};
    for (const glyph of patch.glyphs) {
      if (sentGlyphs.has(glyph.char)) sent[glyph.char] = glyphSnapshot(sentGlyphs.get(glyph.char));
      if (carried && carried.bases && Object.hasOwn(carried.bases, glyph.char)) {
        bases[glyph.char] = carried.bases[glyph.char];
      } else {
        bases[glyph.char] = baselineGlyphs.has(glyph.char) ? glyphSnapshot(baselineGlyphs.get(glyph.char)) : null;
      }
    }
    if (carried) {
      // Started without the server: earlier unsent edits stay queued alongside this session's.
      const touched = new Set(patch.glyphs.map((glyph) => glyph.char));
      for (const glyph of carried.patch.glyphs || []) {
        if (touched.has(glyph.char)) continue;
        patch.glyphs.push(glyph);
        if (carried.bases && Object.hasOwn(carried.bases, glyph.char)) bases[glyph.char] = carried.bases[glyph.char];
      }
      for (const [key, value] of Object.entries(carried.patch)) {
        if (key !== "glyphs" && key !== "savedAt" && key !== "settings" && !Object.hasOwn(patch, key)) patch[key] = value;
      }
      patch.settings = mergePlainObject(carried.patch.settings, patch.settings);
    }
    if (hasRemotePatchChanges(patch)) {
      localStorage.setItem(UNSENT_STORAGE_KEY, JSON.stringify({ patch, bases, sent }));
    } else {
      localStorage.removeItem(UNSENT_STORAGE_KEY);
    }
  } catch {
    // Without storage the edits still reach the server while the page stays open.
  }
}

function hasSyncMigrated() {
  try {
    return localStorage.getItem(SYNC_MIGRATION_STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

function markSyncMigrated() {
  try {
    localStorage.setItem(SYNC_MIGRATION_STORAGE_KEY, "1");
  } catch {
    // Storage can be unavailable in privacy-restricted contexts.
  }
}

function keepSetAsideGlyphs(glyphs) {
  try {
    const kept = JSON.parse(localStorage.getItem(SET_ASIDE_STORAGE_KEY) || "[]");
    const entry = { at: new Date().toISOString(), glyphs };
    localStorage.setItem(SET_ASIDE_STORAGE_KEY, JSON.stringify([...(Array.isArray(kept) ? kept : []), entry].slice(-5)));
  } catch {
    // The versions stay reachable through undo for this session.
  }
}

async function refreshRemoteProject() {
  if (!remoteSaveAvailable || !remoteProjectBaseline || remoteRefreshInFlight || remoteSaveInFlight
    || pendingRemoteSaveJson || state.drawing || document.visibilityState !== "visible") return;
  const baseline = remoteProjectBaseline;
  remoteRefreshInFlight = true;
  try {
    const meta = await fetch(REMOTE_PROJECT_REVISION_ENDPOINT, { cache: "no-store" });
    if (!meta.ok || meta.headers.get("x-trace-logo-api") !== "1") return;
    const { revision } = await meta.json();
    if (revision === null || revision === undefined || revision === baseline.revision) return;
    const response = await fetch(REMOTE_PROJECT_ENDPOINT, { cache: "no-store" });
    if (!response.ok || response.headers.get("x-trace-logo-api") !== "1") return;
    const remoteProject = await response.json();
    // A save that finished meanwhile already brought a newer copy.
    if (remoteProjectBaseline !== baseline || remoteSaveInFlight || state.drawing) return;
    mergeRemoteProject(remoteProject, baseline);
    remoteProjectBaseline = remoteProject;
    cacheUnsentChanges(serializeProject());
  } catch {
    // The next tick tries again.
  } finally {
    remoteRefreshInFlight = false;
  }
}

function readProjectFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function cacheProjectLocally() {
  cacheSessionLocally();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializeProject()));
  } catch {
    // Storage can be unavailable in privacy-restricted contexts.
  }
}

function cacheSessionLocally() {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify({
      currentChar: currentGlyph().char,
      folderFilter: state.folderFilter,
      kanjiMode: state.kanjiMode,
      kanjiGradeFilter: state.kanjiGradeFilter
    }));
  } catch {
    // The session is device-local and never included in shared project patches.
  }
}

function readLocalSession(localProject) {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "null");
    if (saved && typeof saved.currentChar === "string" && saved.currentChar) return saved;
  } catch {
    // Older versions stored the resume location in the local project instead.
  }
  const settings = localProject && (localProject.settings || localProject);
  if (!settings || typeof settings.currentChar !== "string" || !settings.currentChar) return null;
  return {
    currentChar: settings.currentChar,
    folderFilter: settings.folderFilter,
    kanjiMode: settings.kanjiMode,
    kanjiGradeFilter: settings.kanjiGradeFilter
  };
}

async function loadRemoteProject() {
  if (location.protocol === "file:") return null;
  try {
    const response = await fetch(REMOTE_PROJECT_ENDPOINT, { cache: "no-store" });
    const apiAvailable = response.headers.get("x-trace-logo-api") === "1";
    remoteSaveAvailable = apiAvailable;
    if (!response.ok) return null;
    return await response.json();
  } catch {
    remoteSaveAvailable = false;
    return null;
  }
}

function scheduleRemoteSave(json) {
  if (!remoteSaveAvailable || location.protocol === "file:") return;
  pendingRemoteSaveJson = json;
  window.clearTimeout(remoteSaveTimer);
  remoteSaveTimer = window.setTimeout(flushRemoteSave, REMOTE_SAVE_DEBOUNCE_MS);
}

async function flushRemoteSave() {
  if (remoteSaveInFlight || !pendingRemoteSaveJson) return;
  const json = pendingRemoteSaveJson;
  pendingRemoteSaveJson = "";
  remoteSaveInFlight = true;
  let retry = false;

  try {
    const project = JSON.parse(json);
    const previousBaseline = remoteProjectBaseline;
    const patch = previousBaseline ? buildRemoteProjectPatch(project, previousBaseline, remoteSaveSent) : null;
    if (patch && !hasRemotePatchChanges(patch)) return;
    remoteSaveSent = project;
    const response = await fetch(patch ? REMOTE_PROJECT_PATCH_ENDPOINT : REMOTE_PROJECT_ENDPOINT, {
      method: patch ? "PATCH" : "PUT",
      headers: { "content-type": "application/json" },
      body: patch ? JSON.stringify(patch) : json
    });
    // A tunnel hiccup answers without the API header; keep the edit queued and try again.
    const reached = response.headers.get("x-trace-logo-api") === "1";
    if (!reached || !response.ok) {
      retry = !reached || response.status >= 500;
      console.warn("Remote autosave failed", response.status);
    } else {
      const result = await response.json();
      if (result.project) {
        // Compared with what was sent, not with the copy before it: a change taken back while the
        // save was on its way looks untouched against the old copy and would come back.
        mergeRemoteProject(result.project, previousBaseline && project);
        remoteProjectBaseline = result.project;
        remoteSaveSent = null;
        cacheUnsentChanges(serializeProject());
      }
    }
  } catch (error) {
    retry = true;
    console.warn("Remote autosave failed", error);
  } finally {
    remoteSaveInFlight = false;
    if (!retry) remoteSaveSent = null;
    if (retry && !pendingRemoteSaveJson) pendingRemoteSaveJson = json;
    if (pendingRemoteSaveJson) {
      window.clearTimeout(remoteSaveTimer);
      remoteSaveTimer = window.setTimeout(flushRemoteSave, retry ? REMOTE_SAVE_RETRY_MS : REMOTE_SAVE_DEBOUNCE_MS);
    }
  }
}

function flushRemoteSaveOnPageHide() {
  if (!remoteSaveAvailable || !pendingRemoteSaveJson || !navigator.sendBeacon) return;
  const project = JSON.parse(pendingRemoteSaveJson);
  const patch = remoteProjectBaseline ? buildRemoteProjectPatch(project, remoteProjectBaseline, remoteSaveSent) : null;
  if (patch && !hasRemotePatchChanges(patch)) {
    pendingRemoteSaveJson = "";
    return;
  }
  const blob = new Blob([patch ? JSON.stringify(patch) : pendingRemoteSaveJson], { type: "application/json" });
  navigator.sendBeacon(patch ? REMOTE_PROJECT_PATCH_ENDPOINT : REMOTE_PROJECT_ENDPOINT, blob);
  pendingRemoteSaveJson = "";
}

function buildRemoteProjectPatch(project, baseline, sent = null) {
  const baselineGlyphs = new Map((baseline.glyphs || []).map((glyph) => [glyph.char, glyph]));
  const sentGlyphs = new Map(((sent && sent.glyphs) || []).map((glyph) => [glyph.char, glyph]));
  const changedGlyphs = project.glyphs.filter((glyph) => {
    const previous = baselineGlyphs.get(glyph.char);
    const underway = sentGlyphs.get(glyph.char);
    const snapshot = glyphSnapshot(glyph);
    return !previous || snapshot !== glyphSnapshot(previous) || Boolean(underway && snapshot !== glyphSnapshot(underway));
  });
  const sharedSettings = pickSharedSettings(project.settings || {});
  const baselineSettings = pickSharedSettings(baseline.settings || baseline);
  const patch = {
    savedAt: project.savedAt,
    glyphs: changedGlyphs,
    settings: diffRemoteValue(sharedSettings, baselineSettings) || {}
  };

  for (const key of ["grid", "gridSize", "gridCols", "gridRows", "customFonts", "parts", "composition"]) {
    if (JSON.stringify(project[key]) !== JSON.stringify(baseline[key])) {
      patch[key] = project[key];
    }
  }
  if (Object.hasOwn(patch, "parts")) {
    patch.partsBaseIds = (Array.isArray(baseline.parts) ? baseline.parts : []).map((part) => part.id);
  }
  return patch;
}

function pickSharedSettings(settings) {
  return {
    view: settings.view,
    reference: settings.reference,
    preview: settings.preview,
    duplicateThreshold: settings.duplicateThreshold
  };
}

function hasRemotePatchChanges(patch) {
  if (patch.glyphs.length > 0 || Object.keys(patch.settings || {}).length > 0) return true;
  return ["grid", "gridSize", "gridCols", "gridRows", "customFonts", "parts", "composition"]
    .some((key) => Object.hasOwn(patch, key));
}

function diffRemoteValue(value, baseline) {
  if (JSON.stringify(value) === JSON.stringify(baseline)) return undefined;
  if (!value || typeof value !== "object" || Array.isArray(value)) return value;
  const diff = {};
  for (const [key, child] of Object.entries(value)) {
    const childDiff = diffRemoteValue(child, baseline && baseline[key]);
    if (childDiff !== undefined) diff[key] = childDiff;
  }
  return Object.keys(diff).length > 0 ? diff : undefined;
}

function glyphSnapshot(glyph) {
  return JSON.stringify({
    char: glyph.char,
    activeEdges: glyph.activeEdges || [],
    lockedEdges: glyph.lockedEdges || [],
    activePoints: glyph.activePoints || [],
    candidateScores: glyph.candidateScores || {},
    autoSettings: glyph.autoSettings || {},
    status: glyph.status
  });
}

function mergeRemoteProject(remoteProject, previousBaseline) {
  if (!previousBaseline || !Array.isArray(remoteProject.glyphs)) return;
  const currentChar = currentGlyph().char;
  const localProject = serializeProject();
  const localGlyphs = new Map(localProject.glyphs.map((glyph) => [glyph.char, glyph]));
  const baselineGlyphs = new Map((previousBaseline.glyphs || []).map((glyph) => [glyph.char, glyph]));
  let changed = false;

  for (const remoteGlyph of remoteProject.glyphs) {
    const localGlyph = localGlyphs.get(remoteGlyph.char);
    const baselineGlyph = baselineGlyphs.get(remoteGlyph.char);
    const locallyChanged = localGlyph && (!baselineGlyph || glyphSnapshot(localGlyph) !== glyphSnapshot(baselineGlyph));
    if (locallyChanged) continue;

    const index = state.glyphs.findIndex((glyph) => glyph.char === remoteGlyph.char);
    if (index < 0) {
      state.glyphs.push(normalizeGlyph(remoteGlyph));
      changed = true;
    } else if (glyphSnapshot(localGlyph) !== glyphSnapshot(remoteGlyph)) {
      state.glyphs[index] = normalizeGlyph(remoteGlyph);
      state.undoStack.delete(remoteGlyph.char);
      state.redoStack.delete(remoteGlyph.char);
      changed = true;
    }
  }

  const settingsChanged = mergeRemoteSharedSettings(remoteProject, previousBaseline, localProject);
  const baseParts = Array.isArray(previousBaseline.parts) ? previousBaseline.parts : [];
  const mergedParts = mergePartsById(remoteProject.parts, localProject.parts, baseParts.map((part) => part.id));
  if (JSON.stringify(mergedParts.map((part) => part.id)) !== JSON.stringify((localProject.parts || []).map((part) => part.id))) {
    state.parts = mergedParts.map(normalizePart).filter(Boolean);
    changed = true;
  }
  const nextIndex = state.glyphs.findIndex((glyph) => glyph.char === currentChar);
  if (nextIndex >= 0) state.current = nextIndex;
  if (changed || settingsChanged) {
    cacheProjectLocally();
    syncAllControls();
    renderAll();
  }
}

function mergeRemoteSharedSettings(remoteProject, previousBaseline, localProject) {
  const remote = pickSharedSettings(remoteProject.settings || remoteProject);
  const baseline = pickSharedSettings(previousBaseline.settings || previousBaseline);
  const local = pickSharedSettings(localProject.settings || localProject);
  let changed = false;

  if (JSON.stringify(local.view) === JSON.stringify(baseline.view) && JSON.stringify(remote.view) !== JSON.stringify(baseline.view)) {
    state.view = { ...DEFAULT_VIEW, ...(remote.view || {}) };
    changed = true;
  }
  if (JSON.stringify(local.reference) === JSON.stringify(baseline.reference) && JSON.stringify(remote.reference) !== JSON.stringify(baseline.reference)) {
    state.reference = {
      font: (remote.reference && remote.reference.font) || DEFAULT_REFERENCE.font,
      transform: { ...DEFAULT_REFERENCE.transform, ...((remote.reference && remote.reference.transform) || {}) }
    };
    changed = true;
  }
  if (JSON.stringify(local.preview) === JSON.stringify(baseline.preview) && JSON.stringify(remote.preview) !== JSON.stringify(baseline.preview)) {
    state.preview = { ...DEFAULT_PREVIEW, ...(remote.preview || {}) };
    changed = true;
  }
  if (local.duplicateThreshold === baseline.duplicateThreshold && remote.duplicateThreshold !== baseline.duplicateThreshold) {
    els.duplicateThreshold.value = clamp(Number(remote.duplicateThreshold) || 92, 70, 100);
    els.duplicateThresholdValue.value = `${els.duplicateThreshold.value}%`;
    changed = true;
  }
  return changed;
}

// Drafts for a glyph that was already finished: the finished shape stays unless one of them is picked.
function isRedo(item) {
  return String(item.batch || "").startsWith("redo");
}

function pendingProposalFor(glyph) {
  const item = state.proposals.get(glyph.char);
  if (!item || item.status !== "pending" || !Array.isArray(item.variants) || item.variants.length === 0) return null;
  // Finished by hand while the drafts waited: the reviewer's own shape won, so stop offering them.
  // Only a redraw the reviewer asked for (a "redo" batch) is shown over a finished glyph.
  if (glyph.status === "完成" && !isRedo(item)) return null;
  const grid = item.grid || {};
  return (grid.cols || 4) === GRID_COLS && (grid.rows || 4) === GRID_ROWS ? item : null;
}

// Both characters of a pair while neither is decided, in a fixed order; otherwise null.
function proposalPair(glyph) {
  const pair = DECIDE_TOGETHER.find((chars) => chars.includes(glyph.char));
  if (!pair || state.splitPairs.has(pair[0])) return null;
  const members = pair.map((char) => {
    const member = state.glyphs.find((candidate) => candidate.char === char);
    const item = member && member.activeEdges.size > 0 ? pendingProposalFor(member) : null;
    return item && isRedo(item) ? { glyph: member, item } : null;
  });
  return members.every(Boolean) ? members : null;
}

function pairPick(item) {
  const pick = state.pairPicks.get(item.char);
  return Number.isInteger(pick) && pick < item.variants.length ? pick : OWN_SHAPE;
}

function adoptedUnfinishedProposalFor(glyph) {
  // Adopted for hand-fixing: stays in the queue until the glyph is marked finished or given up,
  // even when every line has been erased, so the reviewer can still bring the AI shape back.
  const item = state.proposals.get(glyph.char);
  return item && item.status === "adopted" && glyph.status !== "完成" ? item : null;
}

function adoptedVariantEdges(item, glyph) {
  const variant = Number.isInteger(item.chosen) && Array.isArray(item.variants) ? item.variants[item.chosen] : null;
  return variant ? variant.activeEdges.filter((id) => isAllowedEdgeIdForGlyph(id, glyph)) : null;
}

function reviewQueueIndexes(batch = null) {
  const indexes = [];
  if (state.proposals.size === 0) return indexes;
  state.glyphs.forEach((glyph, index) => {
    const item = pendingProposalFor(glyph) || adoptedUnfinishedProposalFor(glyph);
    if (item && (!batch || item.batch === batch)) indexes.push(index);
  });
  // Characters the agent put behind the rest come last, in the same order among themselves.
  return [...indexes.filter((index) => !isLaterGlyph(index)), ...indexes.filter(isLaterGlyph)];
}

function isLaterGlyph(index) {
  return Boolean(pendingProposalFor(state.glyphs[index])?.later);
}

// What the chips and tabs count: the characters to look at first, then the ones put behind them.
function reviewCountText(label, indexes) {
  const later = indexes.filter(isLaterGlyph).length;
  if (later > 0 && later === indexes.length) return `後回し ${later}`;
  return `${label} ${reviewFirst(indexes).length}`;
}

// The characters to go through now. A glyph still being fixed by hand does not hold back the ones
// put behind: once nothing else is undecided, they join in.
function reviewFirst(indexes) {
  const first = indexes.filter((index) => !isLaterGlyph(index));
  return first.some((index) => pendingProposalFor(state.glyphs[index])) ? first : indexes;
}

// The batch of the proposal that arrived last among those still waiting for review.
function newestProposalBatch() {
  let newest = null;
  for (const index of reviewQueueIndexes()) {
    if (isLaterGlyph(index)) continue;
    const glyph = state.glyphs[index];
    const item = pendingProposalFor(glyph) || adoptedUnfinishedProposalFor(glyph);
    if (item?.batch && (!newest || String(item.createdAt || "") > String(newest.createdAt || ""))) newest = item;
  }
  return newest ? newest.batch : null;
}

function loadStruck() {
  try {
    return JSON.parse(localStorage.getItem(STRUCK_STORAGE_KEY) || "{}") || {};
  } catch {
    return {};
  }
}

function struckVariants(item) {
  const entry = loadStruck()[item.char];
  const own = entry && entry.createdAt === item.createdAt && Array.isArray(entry.indexes);
  // Until the reviewer strikes or opens something here, the agent's weak variants are folded away.
  const indexes = own ? entry.indexes : Array.isArray(item.laterVariants) ? item.laterVariants : [];
  return new Set(indexes.filter((index) => index >= 0 && index < item.variants.length));
}

function setStruckVariants(item, indexes) {
  const all = loadStruck();
  // Drop entries for proposals that are no longer waiting, so the store does not grow.
  for (const char of Object.keys(all)) {
    if (state.proposals.get(char)?.status !== "pending") delete all[char];
  }
  // An empty list is kept when it means "show the variants the agent folded".
  if (indexes.length || item.laterVariants?.length) all[item.char] = { createdAt: item.createdAt, indexes: [...indexes] };
  else delete all[item.char];
  try {
    localStorage.setItem(STRUCK_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Storage full or blocked: weeding still works until the page reloads.
  }
}

// Strike the selected variant out of the row and move to its nearest neighbour on the right,
// or on the left at the end. The last one standing cannot be struck: reject it instead.
function strikeSelectedVariant() {
  const item = pendingProposalFor(currentGlyph());
  if (!item) return;
  const selected = selectedProposalIndex(item);
  if (selected === OWN_SHAPE) return;
  const struck = struckVariants(item);
  struck.add(selected);
  const left = item.variants.map((_, index) => index).filter((index) => !struck.has(index));
  if (left.length === 0) return;
  setStruckVariants(item, [...struck]);
  state.proposalVariant = left.find((index) => index > selected) ?? left[left.length - 1];
  renderAll();
}

function selectedProposalIndex(item) {
  if (state.proposalChar !== item.char) {
    state.proposalChar = item.char;
    state.proposalCreatedAt = item.createdAt;
    state.proposalVariant = isRedo(item) ? OWN_SHAPE : 0;
    els.proposalComment.value = "";
  } else if (state.proposalCreatedAt !== item.createdAt) {
    // The agent redrew this proposal while it was on screen: start from its first variant,
    // keeping any comment already typed.
    if (state.proposalCreatedAt) state.proposalVariant = isRedo(item) ? OWN_SHAPE : 0;
    state.proposalCreatedAt = item.createdAt;
  }
  if (state.proposalVariant === OWN_SHAPE && currentGlyph().activeEdges.size > 0) return OWN_SHAPE;
  let index = clamp(Number(state.proposalVariant) || 0, 0, item.variants.length - 1);
  const struck = struckVariants(item);
  if (struck.has(index)) {
    const left = item.variants.map((_, i) => i).filter((i) => !struck.has(i));
    if (left.length) index = left.find((i) => i > index) ?? left[left.length - 1];
  }
  return index;
}

function proposalPreviewGlyph(char, variant) {
  const edges = new Set(variant.activeEdges);
  return { char, activeEdges: edges, lockedEdges: edges, activePoints: new Set() };
}

function renderAiRequest() {
  els.aiRequestPanel.hidden = !state.proposalsReachable;
  if (!state.proposalsReachable) return;
  const request = state.proposalRequest;
  const when = (iso) => new Date(iso).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
  let text = "レビューが全部終わると、頼まなくても次の組が作られます。";
  if (request && !request.handledAt) {
    text = `${when(request.requestedAt)}に依頼済み。AIが1分以内に気づき、作り終えると「AI案」に入ります。`;
  } else if (request) {
    text = `${when(request.requestedAt)}の依頼は${when(request.handledAt)}に対応済み。`;
  }
  els.aiRequestStatus.textContent = state.aiRequestError || text;
  els.aiRequestSend.textContent = request && !request.handledAt ? "依頼を送り直す" : "次の組を頼む";
}

async function sendAiRequest() {
  if (els.aiRequestSend.disabled) return;
  els.aiRequestSend.disabled = true;
  try {
    const response = await fetch(`${REMOTE_PROPOSALS_ENDPOINT}/request`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ note: els.aiRequestNote.value.trim() })
    });
    if (!response.ok || response.headers.get("x-trace-logo-api") !== "1") throw new Error(`HTTP ${response.status}`);
    const result = await response.json();
    state.proposalRequest = (result.proposals && result.proposals.request) || null;
    state.aiRequestError = "";
    els.aiRequestNote.value = "";
  } catch (error) {
    console.warn("AI request was not sent", error);
    state.aiRequestError = "送れませんでした。通信を確かめてもう一度押してください。";
  } finally {
    els.aiRequestSend.disabled = false;
    renderAiRequest();
  }
}

function renderProposalPanel() {
  renderAiRequest();
  renderDecisionUndo();
  const queue = reviewQueueIndexes();
  const pendingCount = queue.length;
  els.proposalJump.hidden = pendingCount === 0 && !state.proposalFilter;
  els.proposalJump.textContent = reviewCountText("AI案", queue);
  const allActive = state.proposalFilter && !state.proposalBatch;
  els.proposalJump.classList.toggle("is-active", allActive);
  els.proposalJump.setAttribute("aria-pressed", allActive ? "true" : "false");
  const newest = newestProposalBatch();
  const newCount = newest ? reviewQueueIndexes(newest).filter((index) => !isLaterGlyph(index)).length : 0;
  const newActive = Boolean(state.proposalFilter && state.proposalBatch);
  els.proposalNewJump.hidden = !(newCount > 0 && newCount < pendingCount);
  els.proposalNewJump.textContent = `新着 ${newCount}`;
  els.proposalNewJump.classList.toggle("is-active", newActive);
  els.proposalNewJump.setAttribute("aria-pressed", newActive ? "true" : "false");

  const glyph = currentGlyph();
  const item = pendingProposalFor(glyph);
  const fixing = !item && adoptedUnfinishedProposalFor(glyph);
  els.proposalPanel.hidden = !item && !fixing;
  els.proposalAdopt.hidden = !item && !(fixing && adoptedVariantEdges(fixing, glyph));
  els.proposalAdoptDone.disabled = Boolean(fixing) && glyph.activeEdges.size === 0;
  els.proposalReject.hidden = !item && !fixing;
  els.proposalComment.hidden = !item && !fixing;
  els.proposalWeed.hidden = !item || item.variants.length < 2;
  els.proposalPanel.classList.toggle("is-fixing", Boolean(fixing));
  // On a phone, working through the queue swaps the editor's header and canvas-first order for a
  // layout where the shapes and the buttons share one screen (see styles.css).
  document.body.classList.toggle("is-reviewing", Boolean(state.proposalFilter && (item || fixing)));
  document.body.classList.toggle("is-choosing", Boolean(state.proposalFilter && item));
  els.proposalReason.hidden = !item;
  els.proposalRefs.replaceChildren();
  els.proposalPick.hidden = true;
  const redo = Boolean(item && isRedo(item) && glyph.activeEdges.size > 0);
  const pair = item ? proposalPair(glyph) : null;
  els.proposalActions.classList.toggle("is-redo", redo);
  els.proposalVariants.classList.toggle("is-pair", Boolean(pair));
  if (fixing) {
    els.proposalNote.textContent = "採用済み・手直し中";
    els.proposalNext.disabled = pendingCount <= 1;
    els.proposalAdoptDone.textContent = "完成にする";
    els.proposalAdopt.textContent = "AI案に戻す";
    els.proposalReject.textContent = isRedo(fixing) ? "もとの形に戻す" : "やめて却下";
    // The finished look stays in view while fixing: the shape as it stands, next to the AI's.
    const adopted = adoptedVariantEdges(fixing, glyph);
    els.proposalVariants.hidden = false;
    els.proposalVariants.replaceChildren(
      proposalThumb(glyph, "いまの形", true),
      ...(adopted ? [proposalThumb(proposalPreviewGlyph(glyph.char, { activeEdges: adopted }), "AI案", false)] : [])
    );
    return;
  }
  els.proposalReject.textContent = "却下";
  if (!item) return;
  els.proposalNext.disabled = pendingCount <= 1;
  if (pair) {
    renderProposalPair(pair);
    return;
  }

  const selected = selectedProposalIndex(item);
  const keeping = selected === OWN_SHAPE;
  const replacing = glyph.activeEdges.size > 0;
  els.proposalNote.textContent = `${item.later ? "後回しの字・" : ""}${keeping ? "いまの形" : `案${selected + 1}`}を選択中（全${item.variants.length}案）`;
  els.proposalReason.textContent = item.note || "";
  els.proposalReason.hidden = !item.note;
  if (redo) els.proposalRefs.replaceChildren(...comparedGlyphs(item).map((other) => proposalThumb(other, other.char, false)));
  els.proposalPick.textContent = keeping ? "" : item.variants[selected].note || "";
  els.proposalPick.hidden = !redo && !els.proposalPick.textContent;
  if (redo) {
    // One meaning per place: the left button takes the picked draft, the right one always leaves
    // the finished shape alone, whatever is picked.
    els.proposalAdoptDone.textContent = keeping ? "案を選ぶ" : `案${selected + 1}に替える`;
    els.proposalAdoptDone.disabled = keeping;
    els.proposalAdopt.textContent = "替えて直す";
    els.proposalReject.textContent = "いまの形のまま";
  } else {
    els.proposalAdoptDone.textContent = keeping ? "いまの形で完成" : replacing ? "置き換えて完成" : "採用して完成";
    els.proposalAdopt.textContent = replacing ? "置き換えて直す" : "採用して直す";
  }
  els.proposalAdopt.disabled = keeping;
  // Shown even for a single variant: the thumbnail is the only view of it at the font's real weight.
  els.proposalVariants.hidden = false;
  const struck = struckVariants(item);
  els.proposalStrike.disabled = keeping || item.variants.length - struck.size <= 1;
  els.proposalUnstrike.hidden = struck.size === 0;
  const folded = struck.size === (item.laterVariants || []).length && [...struck].every((index) => item.laterVariants.includes(index));
  els.proposalUnstrike.textContent = `${folded ? "ほかの案も見る" : "消した案を戻す"}（${struck.size}）`;
  els.proposalVariants.classList.toggle("is-many", item.variants.length - struck.size + (replacing ? 1 : 0) > 5);
  els.proposalVariants.replaceChildren(
    realGlyphTile(glyph.char),
    // What the reviewer drew is a choice like any draft, so it can win.
    ...(replacing ? [proposalChoice(glyph, OWN_SHAPE, "いまの形", keeping)] : []),
    ...item.variants.flatMap((variant, index) => (struck.has(index)
      ? []
      : [proposalChoice(proposalPreviewGlyph(glyph.char, variant), index, `案${index + 1}`, index === selected)]))
  );
}

// The finished characters the note names in 「」, so the reviewer does not have to recall their shapes.
function comparedGlyphs(item) {
  const chars = [...String(item.note || "").matchAll(/「(.)」/gu)].map((match) => match[1]);
  return [...new Set(chars)].slice(0, 3)
    .map((char) => state.glyphs.find((glyph) => glyph.char === char && glyph.char !== item.char && glyph.activeEdges.size > 0))
    .filter(Boolean);
}

// Two characters that only make sense side by side: the shapes as picked on top, the choices below.
function renderProposalPair(pair) {
  const picks = pair.map(({ item }) => pairPick(item));
  const changed = pair.filter((_, index) => picks[index] !== OWN_SHAPE);
  const names = pair.map(({ glyph }) => `「${glyph.char}」`).join("と");
  els.proposalNote.textContent = `${names}を一緒に決める`;
  els.proposalReason.textContent = pair[0].item.note || "";
  els.proposalReason.hidden = !pair[0].item.note;
  els.proposalPick.hidden = false;
  els.proposalPick.textContent = changed.length === 1 ? "片方だけ替えると、2字が同じ字に見えます" : "";
  els.proposalAdoptDone.textContent = changed.length === 0 ? "案を選ぶ" : changed.length === 2 ? "2字とも替える" : `${changed[0].glyph.char}だけ替える`;
  els.proposalAdoptDone.disabled = changed.length === 0;
  els.proposalAdopt.textContent = "1字ずつ見る";
  els.proposalAdopt.disabled = false;
  els.proposalReject.textContent = "2字ともいまの形";
  els.proposalWeed.hidden = true;
  els.proposalVariants.hidden = false;
  els.proposalVariants.classList.remove("is-many");
  const preview = document.createElement("div");
  preview.className = "pair-preview";
  const rows = pair.map(({ glyph, item }, position) => {
    const pick = picks[position];
    const struck = struckVariants(item);
    const shape = pick === OWN_SHAPE ? glyph : proposalPreviewGlyph(glyph.char, item.variants[pick]);
    preview.append(realGlyphTile(glyph.char), proposalThumb(shape, pick === OWN_SHAPE ? "いまの形" : `案${pick + 1}`, pick !== OWN_SHAPE));
    const row = document.createElement("div");
    row.className = "pair-row";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", `「${glyph.char}」の案`);
    row.append(
      proposalChoice(glyph, OWN_SHAPE, "いまの形", pick === OWN_SHAPE, glyph.char),
      ...item.variants.flatMap((variant, index) => (struck.has(index)
        ? []
        : [proposalChoice(proposalPreviewGlyph(glyph.char, variant), index, `案${index + 1}`, index === pick, glyph.char)]))
    );
    return row;
  });
  els.proposalVariants.replaceChildren(preview, ...rows);
}

function proposalChoice(glyph, index, labelText, active, pairChar = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `proposal-variant${active ? " is-active" : ""}`;
  button.dataset.proposalVariant = String(index);
  if (pairChar) button.dataset.proposalChar = pairChar;
  button.setAttribute("aria-pressed", active ? "true" : "false");
  button.innerHTML = buildSvg(glyph, {
    size: 96,
    strokeWidth: state.kanjiListStrokeWidth,
    pad: 12,
    includeXml: false
  });
  const label = document.createElement("span");
  label.textContent = labelText;
  button.append(label);
  return button;
}

// The real character at the size of the variants, so shapes are compared side by side.
function realGlyphTile(char) {
  const figure = document.createElement("span");
  figure.className = "proposal-variant proposal-real";
  const real = document.createElement("b");
  real.textContent = char;
  real.style.fontFamily = state.reference.font;
  const label = document.createElement("span");
  label.textContent = "実物";
  figure.append(real, label);
  return figure;
}

function proposalThumb(glyph, labelText, active) {
  const figure = document.createElement("span");
  figure.className = `proposal-variant${active ? " is-active" : ""}`;
  figure.innerHTML = buildSvg(glyph, {
    size: 96,
    strokeWidth: state.kanjiListStrokeWidth,
    pad: 12,
    includeXml: false
  });
  const label = document.createElement("span");
  label.textContent = labelText;
  figure.append(label);
  return figure;
}

function drawProposalPreview(context, glyph, layout) {
  const item = pendingProposalFor(glyph);
  if (!item) return;
  const selected = proposalPair(glyph) ? pairPick(item) : selectedProposalIndex(item);
  if (selected === OWN_SHAPE) return;
  context.save();
  context.lineCap = "square";
  context.lineJoin = "miter";
  context.globalAlpha = 0.85;
  context.strokeStyle = "#c77816";
  context.lineWidth = Math.max(9, layout.cell * 0.16);
  for (const id of item.variants[selected].activeEdges) {
    const edge = EDGE_BY_ID.get(id);
    if (edge && isAllowedEdgeIdForGlyph(id, glyph)) strokeEdge(context, edge, layout);
  }
  context.restore();
}

// A link ending in #ai opens straight on the first character waiting for a decision.
function openReviewLink() {
  if (location.hash !== "#ai" || !state.proposalsReachable) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (reviewQueueIndexes().length > 0) showProposalQueue();
}

function showProposalQueue(batch = null) {
  clearGlyphSearch();
  state.proposalFilter = true;
  state.proposalBatch = batch;
  if (reviewQueueIndexes(batch).includes(state.current)) {
    syncAllControls();
    renderAll();
    return;
  }
  goToNextProposal();
}

function goToNextProposal() {
  state.splitPairs.clear(); // Taking a pair apart holds only until the reviewer moves on.
  // When the 新着 batch is used up, or only its weak ones are left, carry on through the rest.
  if (!state.proposalFilter || reviewQueueIndexes(state.proposalBatch).every(isLaterGlyph)) state.proposalBatch = null;
  const pending = reviewFirst(reviewQueueIndexes(state.proposalBatch)).sort((a, b) => a - b);
  if (pending.length === 0) {
    state.proposalFilter = false;
    syncAllControls();
    renderAll();
    return;
  }
  // A pair is one stop, at its first character.
  const stops = pending.filter((index) => !(proposalPair(state.glyphs[index])?.[1].glyph === state.glyphs[index]));
  const next = stops.find((index) => index > state.current);
  focusGlyph(next === undefined ? stops[0] : next);
  window.scrollTo(0, 0);
}

// The buttons stay in one place while the characters change under them, so a double tap would
// also decide the next character, which nobody has seen yet.
function tapDecision(status, markDone, now = performance.now()) {
  if (now - lastDecisionTapAt < DECISION_TAP_GAP_MS) return;
  lastDecisionTapAt = now;
  decideProposal(status, markDone);
}

function decideProposal(status, markDone) {
  const glyph = currentGlyph();
  const item = pendingProposalFor(glyph);
  if (!item && status === "adopted" && !markDone && adoptedUnfinishedProposalFor(glyph)) {
    restoreAdoptedProposal(glyph);
    return;
  }
  if (!item && status === "adopted" && markDone && adoptedUnfinishedProposalFor(glyph)) {
    if (glyph.activeEdges.size === 0) return;
    withHistory(() => {
      glyph.status = "完成";
    }, glyph);
    goToNextProposal();
    return;
  }
  if (!item && status === "rejected" && adoptedUnfinishedProposalFor(glyph)) {
    giveUpAdoptedProposal(glyph);
    return;
  }
  if (!item) return;
  const comment = els.proposalComment.value.trim();
  const pair = proposalPair(glyph);
  if (pair) {
    if (status === "adopted" && !markDone) {
      state.splitPairs.add(pair[0].glyph.char);
      renderAll();
      return;
    }
    const picks = pair.map((member) => (status === "adopted" ? pairPick(member.item) : OWN_SHAPE));
    if (status === "adopted" && picks.every((pick) => pick === OWN_SHAPE)) return;
    logDecision(pair.map((member, index) => settleProposal(member.glyph, member.item, picks[index], comment)));
    return;
  }

  const variant = selectedProposalIndex(item);
  if (status === "rejected") {
    // Turning down the drafts of a finished glyph and keeping its shape are the same thing.
    logDecision([settleProposal(glyph, item, isRedo(item) && glyph.activeEdges.size > 0 ? OWN_SHAPE : null, comment, variant)]);
    return;
  }
  if (markDone) {
    logDecision([settleProposal(glyph, item, variant, comment)]);
    return;
  }
  if (variant === OWN_SHAPE) return;
  sendProposalDecision(adoptVariant(glyph, item, variant, false, comment));
  state.decisionLog = []; // Still on this character: AI案に戻す and やめて却下 take it back.
  syncAllControls();
  renderAll();
}

// Puts a draft into the glyph and returns the decision to send.
function adoptVariant(glyph, item, variant, markDone, comment) {
  const replacedEdges = [...glyph.activeEdges];
  const edges = item.variants[variant].activeEdges.filter((id) => isAllowedEdgeIdForGlyph(id, glyph));
  withHistory(() => {
    glyph.activeEdges = new Set(edges);
    glyph.lockedEdges = new Set(edges);
    glyph.activePoints = new Set();
    glyph.candidateScores = {};
    glyph.status = markDone ? "完成" : "未完成";
  }, glyph);
  const decision = {
    char: item.char, createdAt: item.createdAt || null, status: "adopted", variant, final: markDone, comment,
    decidedAt: new Date().toISOString()
  };
  if (replacedEdges.length > 0) decision.replacedEdges = replacedEdges;
  return decision;
}

// Settles one character for good: a draft number adopts it, OWN_SHAPE keeps the lines as they are and
// finishes the glyph, null only turns the drafts down. Returns what undo needs.
function settleProposal(glyph, item, choice, comment, selected = choice) {
  const before = glyphHistorySnapshot(glyph);
  const kept = choice === OWN_SHAPE;
  if (kept || choice === null) {
    if (kept) {
      withHistory(() => {
        glyph.status = "完成";
      }, glyph);
    }
    sendProposalDecision({
      char: item.char, createdAt: item.createdAt || null, status: "rejected", variant: null, final: false,
      comment: kept ? [OWN_SHAPE_COMMENT, comment].filter(Boolean).join(" / ") : comment,
      decidedAt: new Date().toISOString()
    });
  } else {
    sendProposalDecision(adoptVariant(glyph, item, choice, true, comment));
  }
  return {
    char: item.char, createdAt: item.createdAt || null, status: kept || choice === null ? "rejected" : "adopted",
    variant: selected, kept, comment, before, after: glyphShapeKey(glyph)
  };
}

function logDecision(entries) {
  state.decisionLog.push(entries);
  goToNextProposal();
}

function glyphShapeKey(glyph) {
  return `${glyph.status}:${[...glyph.activeEdges].sort().join(" ")}`;
}

// Only while nothing has happened to the characters since: a later edit or redraw must not be lost.
function undoableDecision() {
  const last = state.decisionLog[state.decisionLog.length - 1];
  if (!last) return null;
  const entries = last.map((entry) => ({ ...entry, index: state.glyphs.findIndex((glyph) => glyph.char === entry.char) }));
  const untouched = entries.every((entry) => {
    const item = state.proposals.get(entry.char);
    return item && item.status === entry.status && (item.createdAt || null) === entry.createdAt
      && entry.index >= 0 && glyphShapeKey(state.glyphs[entry.index]) === entry.after;
  });
  return untouched ? entries : null;
}

function renderDecisionUndo() {
  const last = undoableDecision();
  els.proposalUndoBar.hidden = !last;
  if (!last) return;
  const names = (entries) => entries.map((entry) => `「${entry.char}」`).join("");
  const adopted = last.filter((entry) => entry.status === "adopted");
  const kept = last.filter((entry) => entry.kept);
  const turnedDown = last.filter((entry) => entry.status !== "adopted" && !entry.kept);
  els.proposalUndoText.textContent = [
    adopted.length ? `${adopted.map((entry) => `「${entry.char}」を案${entry.variant + 1}`).join("、")}で完成に` : "",
    kept.length ? `${names(kept)}はいまの形のままに` : "",
    turnedDown.length ? `${names(turnedDown)}を却下` : ""
  ].filter(Boolean).join("、") + "しました" + (reviewQueueIndexes().length === 0 ? "。これで全部です" : "");
}

function undoLastDecision() {
  const last = undoableDecision();
  if (!last) {
    state.decisionLog = [];
    renderAll();
    return;
  }
  state.decisionLog.pop();
  for (const entry of last) {
    const glyph = state.glyphs[entry.index];
    if (entry.status === "adopted" || entry.kept) withHistory(() => applyGlyphHistorySnapshot(glyph, entry.before), glyph);
    sendProposalDecision({
      char: entry.char, createdAt: entry.createdAt, status: "pending",
      variant: null, final: false, comment: "", decidedAt: new Date().toISOString()
    });
    if (last.length > 1) state.pairPicks.set(entry.char, entry.variant);
  }
  // Back on the character as it was left: same variant picked, same comment typed.
  clearGlyphSearch();
  state.proposalFilter = true;
  if (state.proposals.get(last[0].char).batch !== state.proposalBatch) state.proposalBatch = null;
  state.proposalChar = last[0].char;
  state.proposalCreatedAt = last[0].createdAt;
  state.proposalVariant = last[0].variant;
  els.proposalComment.value = last[0].comment;
  focusGlyph(last[0].index);
}

function restoreAdoptedProposal(glyph) {
  // The hand fix went astray: start over from the adopted AI shape. Undo brings the fix back.
  const item = adoptedUnfinishedProposalFor(glyph);
  const edges = item && adoptedVariantEdges(item, glyph);
  if (!edges) return;
  if (glyph.activeEdges.size > 0 && !window.confirm(`「${glyph.char}」の手直しを消して、採用したAI案の形に戻しますか？`)) return;
  withHistory(() => {
    glyph.activeEdges = new Set(edges);
    glyph.lockedEdges = new Set(edges);
    glyph.activePoints = new Set();
    glyph.candidateScores = {};
    glyph.status = "未完成";
  }, glyph);
  syncAllControls();
  renderAll();
}

function giveUpAdoptedProposal(glyph) {
  // The hand fix did not work out: put back what the glyph held before adoption and reject.
  const item = adoptedUnfinishedProposalFor(glyph);
  if (!item) return;
  const question = isRedo(item)
    ? `「${glyph.char}」の手直しをやめて、もとの完成した形に戻しますか？`
    : `「${glyph.char}」の手直し中の形を消して、AI案を却下しますか？`;
  if (!window.confirm(question)) return;
  const restored = (Array.isArray(item.replacedEdges) ? item.replacedEdges : [])
    .filter((id) => isAllowedEdgeIdForGlyph(id, glyph));
  withHistory(() => {
    glyph.activeEdges = new Set(restored);
    glyph.lockedEdges = new Set(restored);
    glyph.activePoints = new Set();
    glyph.candidateScores = {};
    glyph.status = isRedo(item) && restored.length > 0 ? "完成" : "未完成";
  }, glyph);
  sendProposalDecision({
    char: item.char,
    createdAt: item.createdAt || null,
    status: "rejected",
    variant: null,
    final: false,
    comment: els.proposalComment.value.trim(),
    decidedAt: new Date().toISOString()
  });
  goToNextProposal();
}

function sendProposalDecision(decision) {
  applyProposalDecisionLocally(state.proposals, decision);
  queuedProposalDecisions().push(decision);
  saveQueuedProposalDecisions();
  flushProposalDecisions();
  els.proposalComment.value = "";
}

function applyProposalDecisionLocally(items, decision) {
  const item = items.get(decision.char);
  if (!item || (item.createdAt || null) !== (decision.createdAt || null)) return;
  const givingUp = item.status === "adopted" && decision.status === "rejected";
  const reopening = item.status !== "pending" && decision.status === "pending";
  if (item.status !== "pending" && !givingUp && !reopening) return;
  const next = {
    ...item,
    status: decision.status,
    chosen: decision.variant,
    comment: decision.comment,
    decidedAt: reopening ? null : decision.decidedAt
  };
  if (reopening) delete next.replacedEdges;
  if (Array.isArray(decision.replacedEdges)) next.replacedEdges = decision.replacedEdges;
  if (givingUp && Number.isInteger(item.chosen)) next.triedVariant = item.chosen;
  items.set(decision.char, next);
}

function queuedProposalDecisions() {
  if (proposalDecisionQueue) return proposalDecisionQueue;
  proposalDecisionQueue = [];
  try {
    const saved = JSON.parse(localStorage.getItem(PROPOSAL_DECISIONS_STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) {
      proposalDecisionQueue = saved.filter((decision) => decision && typeof decision.char === "string");
    }
  } catch {
    // Decisions made in this session are still kept in memory.
  }
  return proposalDecisionQueue;
}

function saveQueuedProposalDecisions() {
  try {
    localStorage.setItem(PROPOSAL_DECISIONS_STORAGE_KEY, JSON.stringify(queuedProposalDecisions()));
  } catch {
    // Storage can be unavailable in privacy-restricted contexts.
  }
}

async function flushProposalDecisions() {
  if (proposalDecisionFlushInFlight || location.protocol === "file:") return;
  proposalDecisionFlushInFlight = true;
  try {
    const queue = queuedProposalDecisions();
    while (queue.length > 0) {
      const decision = queue[0];
      const response = await fetch(`${REMOTE_PROPOSALS_ENDPOINT}/decide`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(decision)
      });
      // Keep the decision when the server was not reached; drop it once the API answered.
      if (response.headers.get("x-trace-logo-api") !== "1" || response.status >= 500) break;
      queue.splice(queue.indexOf(decision), 1);
      saveQueuedProposalDecisions();
    }
  } catch (error) {
    console.warn("Proposal decision is waiting to be sent", error);
  } finally {
    proposalDecisionFlushInFlight = false;
  }
}

async function loadProposals() {
  if (location.protocol === "file:") return;
  try {
    await flushProposalDecisions();
    const response = await fetch(REMOTE_PROPOSALS_ENDPOINT, { cache: "no-store" });
    if (!response.ok || response.headers.get("x-trace-logo-api") !== "1") return;
    const data = await response.json();
    const items = new Map();
    for (const item of Object.values((data && data.items) || {})) {
      if (item && typeof item.char === "string" && Array.isArray(item.variants)) items.set(item.char, item);
    }
    for (const decision of queuedProposalDecisions()) applyProposalDecisionLocally(items, decision);
    state.proposals = items;
    state.proposalsReachable = true;
    state.proposalRequest = (data && data.request) || null;
    renderAll();
    openReviewLink();
  } catch {
    // Reviewing proposals needs the shared server; editing keeps working without it.
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function escapeAttr(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("\"", "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
