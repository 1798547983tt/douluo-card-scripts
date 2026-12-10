// 斗罗远程正文 core-quanyuanjiahao.js 3.4.0
// 斗罗核心·全员嘉豪：由 源码/build.py 生成，勿手改。结构见 源码/叙事核心/核心/全员嘉豪.js，主页面代码见 源码/叙事核心/页面/，接线见 源码/叙事核心/入口.js。
import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

const CORE = "全员嘉豪";
/* 斗罗 · 叙事核心的共用规则（纯函数，不碰宿主）
 * 开局、剧情窗口、七个核心脚本都拼进这一段，规则只有一份。术语见 CONTEXT.md“叙事核心”一节，决定见 设计决定.md §22–§23。
 *
 * 世界书里每个核心三条，名字固定、默认关着：
 *   叙事核心·万年黑幕·设定              深度 0、顺序 10
 *   叙事核心·万年黑幕·审查              深度 0、顺序 11
 *   [mvu_update]叙事核心·万年黑幕·变量更新规则   排在原有更新规则之后
 * 当前聊天选了哪个核心，就只开它的那几条，别的核心的条目全关。
 */
const CORES = Object.freeze(['万年黑幕', '全员嘉豪', '神界污染', '做减求空', '诸神围观', '衣冠修罗', '诸天猎场', '前尘回响']);
const NO_CORE = '无核心';
const CORE_ID_RE = /^[^·\s/]{1,12}$/u;
const CORE_INFO = Object.freeze({
  万年黑幕: Object.freeze({ 全名: '万年黑幕·伪神唐王', 题: '伪神唐王', 引: '你所知道的斗罗，是胜利者写下的版本。' }),
  全员嘉豪: Object.freeze({ 全名: '全员嘉豪·排面至上', 题: '排面至上', 引: '这片大陆上，每个人都活在聚光灯下。' }),
  神界污染: Object.freeze({ 全名: '神界污染·飞升骗局', 题: '飞升骗局', 引: '成神的那一刻，祂们才看清自己去了哪里。' }),
  做减求空: Object.freeze({ 全名: '做减求空·斩我见真', 题: '斩我见真', 引: '世人修行皆做加法，唯你一刀一刀斩去自己。' }),
  诸神围观: Object.freeze({ 全名: '诸神围观·神座打赏', 题: '神座打赏', 引: '云端坐满了无聊的神明，你的悲欢是祂们的消遣。' }),
  衣冠修罗: Object.freeze({ 全名: '衣冠修罗·皆为利往', 题: '皆为利往', 引: '情义是筹码不够时的体面，至亲是尚未养熟的魂环。' }),
  诸天猎场: Object.freeze({ 全名: '诸天猎场·夺舍迷局', 题: '夺舍迷局', 引: '熟悉的皮囊底下换了芯子，每个人都在拿这方世界换赏金。' }),
  前尘回响: Object.freeze({ 全名: '前尘回响·唯君忘川', 题: '唯君忘川', 引: '故人携上一世的爱恨归来，唯独你饮尽忘川，不识旧时月。' }),
});
const CORE_ENTRY = /^(?:\[mvu_update\]\s*)?叙事核心·([^·\s/]{1,12})·\s*\S[^\r\n]*$/u;

function coreHostWin(win) {
  if (win && typeof win === 'object') return win;
  try {
    if (typeof window !== 'undefined') {
      if (window.parent && window.parent !== window && window.parent.document) return window.parent;
      return window;
    }
  } catch (_) {
    if (typeof window !== 'undefined') return window;
  }
  return null;
}

const isValidCoreId = (c) => typeof c === 'string' && CORE_ID_RE.test(c) && c !== NO_CORE && c !== '无金手指';

function extCoreMap(win) {
  const W = coreHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.cores;
  return m && typeof m.get === 'function' ? m : null;
}

function extCoreOf(c, win) {
  if (!isValidCoreId(c) || CORES.includes(c)) return null;
  const m = extCoreMap(win);
  const rec = m ? m.get(c) : null;
  if (!rec) return null;
  if (rec.destroyed) return null;
  return rec.def || rec;
}

const isCore = (c, win) => CORES.includes(c) || !!extCoreOf(c, win);

function allCores(win) {
  const m = extCoreMap(win);
  if (!m) return CORES.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidCoreId(k) && !CORES.includes(k)) extra.push(k);
  }
  return CORES.concat(extra);
}

function coreInfoOf(c, win) {
  if (CORE_INFO[c]) return CORE_INFO[c];
  return extCoreOf(c, win);
}

function coreRequiredEntries(c) {
  if (!isValidCoreId(c)) return [];
  return [`叙事核心·${c}·设定`, `叙事核心·${c}·审查`, `[mvu_update]叙事核心·${c}·变量更新规则`];
}

/** 条目名属于哪个叙事核心；不是核心条目返回 null */
function coreOfEntry(name) {
  const m = CORE_ENTRY.exec(String(name || '').trim());
  const id = m && m[1];
  return id && id !== NO_CORE && id !== '无金手指' ? id : null;
}

/** 当前聊天选的核心：开局记录（聊天变量“斗罗开局”）为准，其次是变量里的 叙事核心.核心；无核心返回 null */
function chatCore(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  for (const c of [r && r.叙事核心, r && r.草稿 && r.草稿.叙事核心]) {
    if (c === NO_CORE) return null;
    if (isValidCoreId(c)) return c;
  }
  const s = stat && typeof stat === 'object' && stat.叙事核心;
  return s && isValidCoreId(s.核心) ? s.核心 : null;
}

/** 核心条目该怎么开关：选中的核心的条目开，其余核心的条目关；core 为 null 时全关。只列出要改的 */
function corePlan(entries, core) {
  const 改动 = [];
  let 开着 = 0;
  for (const e of entries || []) {
    const c = coreOfEntry(e && e.name);
    if (!c) continue;
    const on = c === core;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

// ── 前尘回响 · 原著名册与前世契约纯函数（开局与核心脚本共用） ──
const PAST_ECHO_SCALES = Object.freeze(['指定人选', '重要群像', '在册全员']);
const PAST_ECHO_TAGS = Object.freeze(['白月光殉道', '救命恩重', '挚爱背叛', '宿敌血债', '师徒反目', '单向亏欠', '并肩战死', '旧世纠葛']);
const PAST_ECHO_KARMA_MAX = 64;
const PAST_ECHO_ROSTER_MAX = 120;

const cleanCanonName = (s) => String(s == null ? '' : s).replace(/[（(][^）)]*[）)]/gu, '').replace(/\s+/gu, '').trim();

/** 取某一部的原著人物分档名册 [{ 名, 档, 族, 别 }]；未注入名册时返回空数组 */
function pastEchoRosterFor(part) {
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  return (R && part && Array.isArray(R[part])) ? R[part] : [];
}

/** 判断两个角色名是否指向同一位原著人物（兼容雪清河/千仞雪、王冬/王冬儿/唐舞桐、冻千秋/白秀秀等别名） */
function isSameCanonPerson(a, b, part) {
  const ca = cleanCanonName(a), cb = cleanCanonName(b);
  if (!ca || !cb) return false;
  if (ca === cb) return true;
  const R = typeof CANON_ROSTER !== 'undefined' && CANON_ROSTER && CANON_ROSTER.部;
  if (!R) return false;
  const pools = part && Array.isArray(R[part]) ? [R[part]] : Object.values(R);
  for (const list of pools) {
    for (const item of list || []) {
      if (!item || !item.名) continue;
      const names = [cleanCanonName(item.名)].concat(Array.isArray(item.别) ? item.别.map(cleanCanonName) : []);
      if (names.includes(ca) && names.includes(cb)) return true;
    }
  }
  return false;
}

/** 规范化前尘回响的开局契约配置；前世总纲与每条纠葛均不截断字数 */
function normalizePastEcho(raw, opts) {
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const o = opts && typeof opts === 'object' ? opts : {};
  const part = o.part || null;
  const heroName = o.excludeHero ? String(o.heroName || '').trim() : '';
  const isHero = (n) => !!(heroName && isSameCanonPerson(n, heroName, part));

  const scale = PAST_ECHO_SCALES.includes(src.重生规模) ? src.重生规模 : '指定人选';
  const summary = typeof src.前世总纲 === 'string' ? src.前世总纲.trim() : '';
  const blind = src.未知隐情 === true || src.未知隐情 === 'true';

  const roster = [];
  const addRoster = (v) => {
    const nm = typeof v === 'string' ? v.trim().slice(0, 30) : '';
    if (!nm || isHero(nm)) return;
    if (!roster.some((x) => isSameCanonPerson(x, nm, part))) roster.push(nm);
  };
  if (Array.isArray(src.重生名单)) src.重生名单.forEach(addRoster);

  const karmas = [];
  const rawKarmas = Array.isArray(src.前世因果) ? src.前世因果 : [];
  for (const item of rawKarmas) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const who = typeof item.人物 === 'string' ? item.人物.trim().slice(0, 30) : '';
    const tagRaw = typeof item.性质 === 'string' ? item.性质.trim().slice(0, 20) : '';
    const tag = tagRaw || '旧世纠葛';
    const text = typeof item.纠葛 === 'string' ? item.纠葛.trim() : '';
    if (o.keepDraftRows) {
      if (!who && !text && !tagRaw) continue;
      karmas.push({ 人物: who, 性质: tag, 纠葛: text });
    } else {
      if (!who || !text || isHero(who)) continue;
      karmas.push({ 人物: who, 性质: tag, 纠葛: text });
      if (scale === '指定人选') addRoster(who);
    }
    if (karmas.length >= PAST_ECHO_KARMA_MAX) break;
  }

  return {
    重生规模: scale,
    重生名单: roster.slice(0, PAST_ECHO_ROSTER_MAX),
    前世总纲: summary,
    未知隐情: blind,
    前世因果: karmas,
  };
}

/* 叙事核心 · 外挂变量结构的共用部分（纯函数，不碰宿主；ADR 0008）
 * 每个核心脚本用 mvu_zod 的 registerMvuSchema 登记一份自己的结构，只管 stat_data.叙事核心。斗罗ZOD 一个字不改。
 *
 * mvu_zod 处理一条命令的办法：拿当前变量的副本套上命令 → 过结构 → 结果里的键和当前变量比，有变化才“认领”这条命令并合并（{...当前, ...结果}），
 * 删除类命令则看被删的路径在结果里还在不在。没人认领的命令最后被丢掉。几份结构按注册先后轮流处理同一批命令。
 *
 * 所以这里的结构输出 = 当前变量（命令套上之前那份）＋ 解析过的 叙事核心：
 *   - 主线命令（改主角、删人物……）在输出里看不出变化，被删的路径也还在，不会被认领，留给斗罗ZOD；和谁先注册无关
 *   - 叙事核心.核心 不是本核心时整份原样交回，什么都不认领：别的核心、无核心的聊天都不受影响
 *   - 斗罗ZOD 的结构是 z.object(...).transform(...)，会去掉它不认识的 叙事核心，所以 叙事核心 的命令它也不认领
 * “当前变量”由入口在 mvu_zod 处理器前后紧挨着登记的监听器提供（live()）。拿不到时（变量管理器调用、监听器意外没跑）只输出 叙事核心 那一块：
 *   这时主线的删除命令可能被本结构认领（效果同样是删掉，只是斗罗ZOD 这一条不重算派生字段），但绝不会把主线的改动原样认领走。
 */
const isPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

/** 登记给 registerMvuSchema 的整份结构。coreSchema 是本核心 叙事核心 那一块的 zod 结构 */
function coreRootSchema(z, core, coreSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = isPlainObj(now) ? now : {};
    const c = isPlainObj(input) && isPlainObj(input.叙事核心) ? input.叙事核心 : null;
    if (!c || c.核心 !== core) return { ...base };
    // 这条命令没碰 叙事核心：原样交回，不认领。否则当前的 叙事核心 还没整理过时（旧存档少了后来加的字段、手改过变量），
    // 解析结果和它不一样，会把核心脚本先登记时轮到的主线命令也认领走，主线命令就丢了
    if (isPlainObj(now) && JSON.stringify(c) === JSON.stringify(now.叙事核心)) return { ...base };
    const r = coreSchema.safeParse(c);
    // 解析不了（结构自己有 catch，正常到不了这里）就当这条命令没发生
    return r.success ? { ...base, 叙事核心: r.data } : { ...base };
  });
}

/** 一轮变量更新结束后的把关：核心不能被改走、删掉；结局写下后不能撤；本核心的那一块再整理一遍（补默认值、去掉数组里的空洞）。
 *  返回 null 表示不用动；否则返回 { value: 新的 叙事核心, note: 说明 } */
function guardCore(core, coreSchema, after, before) {
  const was = isPlainObj(before) && isPlainObj(before.叙事核心) && before.叙事核心.核心 === core;
  const cur = isPlainObj(after) && isPlainObj(after.叙事核心) ? after.叙事核心 : null;
  const is = !!cur && cur.核心 === core;
  if (was && !is) return { value: JSON.parse(JSON.stringify(before.叙事核心)), note: cur ? `叙事核心.核心 被改成“${cur.核心}”，已撤回` : '叙事核心 被删掉，已撤回' };
  if (!is) return null;
  let clean = dropHoles(cur);
  const endedBefore = was && isEnded(before.叙事核心.结局);
  if (endedBefore && !isEnded(clean.结局)) clean = { ...clean, 结局: JSON.parse(JSON.stringify(before.叙事核心.结局)) };
  const r = coreSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before.叙事核心)), note: '叙事核心 写坏了，已撤回到这一轮之前' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

const isEnded = (x) => isPlainObj(x) && x.已终结 === true;

// ───────── 核心结构的小零件（zod 4）─────────
// 和斗罗ZOD 同一个原则：AI 写错类型时退回默认值，不让整轮更新失败；派生字段（档位等）AI 写了也会被重算。
const TIER = (table, v) => (table.find(([lo]) => v >= lo) || table[table.length - 1])[1]; // table 按下限从高到低排
/** 外界日期“斗罗历32648年08月01日”→ 326480801；认不出返回 null（斗罗历前的年份为负） */
function coreDateKey(text) {
  const m = String(text || '').replace(/\s/gu, '').replace(/^斗罗历/u, '').match(/^(前)?(\d+)年(\d{1,2})月(\d{1,2})日/u);
  return m ? (m[1] ? -1 : 1) * (Number(m[2]) * 10000 + Number(m[3]) * 100 + Number(m[4])) : null;
}
/** 主角原作身份去掉括号注释和空白，便于对照名单 */
const coreWho = (hero) => String((hero && hero.原作身份) || '').replace(/[（(][^）)]*[）)]/gu, '').replace(/\s/gu, '');
/** 时代先后（斗3 与英雄传同期，算同一代）：跨部折算只在往后走时做，免得来回切换时反复折算 */
const CORE_ERA = Object.freeze({ 斗1: 1, 斗2: 2, 神界: 3, 斗3: 4, 英雄: 4, 斗4: 5 });

function coreKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  /** 整数，越界夹到 [lo, hi]，认不出用默认值 */
  const int = (def, lo = 0, hi = 100) => pre((v) => { const n = toNum(v); return Number.isFinite(n) ? clampN(Math.round(n), lo, hi) : def; }, z.number());
  /** 字符串；max 给出时按字截断；空串退回默认值 */
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    if (!s) return def;
    return max && [...s].length > max ? [...s].slice(0, max).join('') : s;
  }, z.string()).catch(def);
  const pick = (list, def) => pre((v) => (v == null || v === '' ? def : String(v).trim()), z.enum(list)).catch(def);
  /** 定长列表：只留对象项，超出上限保留最新的 max 条；写成 {键: 项} 也认 */
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : isPlainObj(v) ? Object.values(v) : [];
    return a.filter(isPlainObj).slice(-max);
  }, z.array(z.object(shape)));
  /** 派生字段占位：先置空，finish 里重算（占位是为了固定键的先后） */
  const derived = () => pre(() => null, z.any());
  /** 结局：平时 null；写成对象且有死因（或明写 已终结: true）才算数 */
  const ending = () => pre((v) => {
    if (!isPlainObj(v)) return null;
    const said = v.已终结 === true || v.已终结 === 'true';
    return said || (v.死因 != null && String(v.死因).trim()) ? { ...v, 已终结: true } : null;
  }, z.object({ 已终结: z.literal(true), 死因: str(), 下手: str(), 日期: str() }).nullable()).catch(null);
  /** 本核心那一块：核心 固定，其余按 shape；finish 算派生字段 */
  const block = (core, shape, finish) => pre((v) => (isPlainObj(v) ? v : {}), z.object({ 核心: z.literal(core).catch(core), ...shape })).transform(finish);
  return { int, str, pick, list, derived, ending, block };
}

/** 删除命令被别的结构认领时，lodash 的 unset 会在数组里留下空洞；整理前先去掉 */
function dropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(dropHoles);
  if (isPlainObj(x)) { const o = {}; for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = dropHoles(v); return o; }
  return x;
}

/* 全员嘉豪·排面至上 —— 叙事核心变量结构
 * 字段与规则的出处：源码/提示词/叙事核心/全员嘉豪/（定稿，改自 Gemini 交付的 变量设计.md）。
 * CORE_DEF.schema(z)：AI 写 排面、热度、江湖名号、名场面录、社死把柄、结局；档位由数值算。
 * CORE_DEF.onUpdated(after, before)：跨部（时代往后走）时折算 排面 ×0.6（跨部前 ≥40 保底 35、≥90 保底 55），热度 压回 15 以内。
 *   开局初值（成名原作角色的排面、名号）要看开局处境，留给 AI 第一轮校准。
 */
const CORE_DEF = (() => {
  const 排面档 = [[90, '万古独尊'], [70, '逼王临世'], [40, '全场焦点'], [15, '小有风范'], [0, '路人背景']];
  const 热度档 = [[90, '诸天聚焦'], [70, '举世哗然'], [45, '满城瞩目'], [20, '街巷驻足'], [0, '锦衣夜行']];
  const 折算 = (v) => Math.max(Math.round(v * 0.6), v >= 90 ? 55 : v >= 40 ? 35 : 0);

  return {
    schema(z) {
      const k = coreKit(z);
      return k.block('全员嘉豪', {
        排面: k.int(20), 排面档位: k.derived(),
        热度: k.int(10), 热度档位: k.derived(),
        江湖名号: k.str('籍籍无名', 10),
        名场面录: k.list({ 标题: k.str(), 日期: k.str(), 主角: k.str(), 台词: k.str(), 战果: k.str() }, 10),
        社死把柄: k.list({ 事件: k.str(), 打脸者: k.str(), 折损: k.str() }, 6),
        结局: k.ending(),
      }, (c) => ({ ...c, 排面档位: TIER(排面档, c.排面), 热度档位: TIER(热度档, c.热度) }));
    },
    onUpdated(after, before) {
      const c = after.叙事核心;
      const prev = before && before.叙事核心 && before.叙事核心.核心 === '全员嘉豪' ? before.叙事核心 : null;
      const from = before && before.时空 && CORE_ERA[before.时空.当前部];
      const to = after.时空 && CORE_ERA[after.时空.当前部];
      if (prev && from && to && to > from) {
        c.排面 = 折算(c.排面);
        c.热度 = Math.min(c.热度, 15);
      }
    },
  };
})();

const CORE_PAGE = "/* 叙事核心 · 主页面代码的共用部分\n * 页面文件都只定义工厂函数，样稿页（样稿/叙事核心样稿.html）能直接用 <script> 加载同一份代码：\n *   DLC_SHARED(CORE, INFO) → 共用工具；DLC_PAGE_<核心>(CORE, INFO, U) → { css, blocks, bar, apply? }\n * build.py 把 本文件 + 页面/<核心>.js 拼起来，末尾加一句 return DLC_PAGE_<核心>(CORE, INFO, DLC_SHARED(CORE, INFO))，\n * 整段由核心脚本在主页面里用 new Function('CORE', 'INFO', 代码) 执行：函数都属于主页面，核心脚本的 iframe 关掉以后正文和状态栏照样能调。\n *   blocks 登记进 window.__DL_PROSE_BLOCKS__：{ 标签: { render(段, 工具) } }。段 = { tag, inner, closed }；\n *          工具有 h / sv（建节点）、sub(文字)（把块里的正文照常画成节点）、env（env.stat 是这一层的变量）、playAt()（入场动画已播几秒，不该播为 null）。\n *          块的外层由正文容器带 data-dlp-motion（full / reduced / off）和 data-dlp-surface（浅色聊天背景时为 light）。\n *   bar    登记进 window.__DL_BAR_EXT__：{ tab, when(数据), page(数据, 工具), dock(数据, 工具), iconPath }；工具里 motion 为 full / reduced / off。\n *   apply(最新变量 | null, 主页面 document)：可选，随最新变量改主页面上的全局状态；撤下时传 null。\n */\nfunction DLC_SHARED(CORE, INFO) {\n  const coreOf = (st) => (st && st.叙事核心 && typeof st.叙事核心 === 'object' ? st.叙事核心 : null);\n  const mine = (st) => { const c = coreOf(st); return !!c && c.核心 === CORE; };\n  const num = (v, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const list = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);\n  const tierOf = (table, v) => { for (let i = 0; i < table.length; i += 1) if (v >= table[i][0]) return { i: table.length - 1 - i, name: table[i][1] }; return { i: 0, name: table[table.length - 1][1] }; };\n\n  /** 块里的内容拆成三样：开头的“键｜值”抬头行、行内小标签（<对策>…</对策> 这类，按名字收集）、剩下的正文 */\n  const META = /^[ \\t]*(视角|来源|主角|台词|死因|下手|所斩|类型|代价|所得|神祇|发布者|场面|内容|期限|奖励|惩罚|状态|赏赐|落点|人物|表面|图谋|筹码|利弊|姿态|主谋|目标|面具|对象|标题|本源|违和|判定|代号|职能|前世残影|今生执念|破绽|前世旧账|今生之举|改写)[ \\t]*[｜|][ \\t]*(.*)$/u;\n  function parseBlock(inner, inlineTags) {\n    const meta = {}, tags = {};\n    let text = String(inner == null ? '' : inner);\n    for (const t of inlineTags || []) {\n      tags[t] = [];\n      text = text.replace(new RegExp(`<${t}>([\\\\s\\\\S]*?)(?:</${t}>|$)`, 'gu'), (_, x) => { tags[t].push(x.trim()); return ''; });\n    }\n    const lines = text.replace(/^\\n+/u, '').split('\\n');\n    while (lines.length) {\n      const m = META.exec(lines[0]);\n      if (!m) { if (!lines[0].trim()) { lines.shift(); continue; } break; }\n      if (!(m[1] in meta)) meta[m[1]] = m[2].trim();\n      lines.shift();\n    }\n    return { meta, tags, body: lines.join('\\n').trim() };\n  }\n  /** 入场动画：正文给了“已播几秒”就带 data-play 和负的延迟，重画时接着播，不从头再来 */\n  function play(kit) {\n    const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n    return t == null ? {} : { 'data-play': true, style: { '--dlc-t': `-${t.toFixed(2)}s` } };\n  }\n  const part = (st) => (st && st.时空 && st.时空.当前部) || null;\n  const date = (st) => String((st && st.时空 && st.时空.外界日期) || '').replace(/^斗罗历/u, '');\n  /** 结局块的通用拆法 */\n  const endingOf = (inner) => parseBlock(inner, []);\n  /** 只认结局对象里真写下的 */\n  const ended = (c) => !!(c && c.结局 && c.结局.已终结 === true);\n\n  return { CORE, INFO, coreOf, mine, num, clamp, list, tierOf, parseBlock, play, part, date, endingOf, ended };\n}\n\n/* 全员嘉豪·排面至上 · 主页面代码（外观以 样稿/叙事核心样稿.html 为准）\n * 正文：<名场面>（定格画报：三色聚光束、闪光定格、大字台词、弹幕三轨飞过；按当前部换底——斗1/斗2 金笺、神界/英雄 神识环、斗3/斗4 全息）、\n *       <结局>（社死道消：画报撕裂、满屏哄笑；殉道定格：金身不倒、顶光）。\n * 状态栏：页签“全员嘉豪”（江湖名号金匾、排面聚光柱、热度声浪表、名场面画报墙、社死把柄）；底栏一盏聚光灯和排面。\n */\nfunction DLC_PAGE_全员嘉豪(CORE, INFO, U) {\n  const 排面档 = [[90, '万古独尊'], [70, '逼王临世'], [40, '全场焦点'], [15, '小有风范'], [0, '路人背景']];\n  const 热度档 = [[90, '诸天聚焦'], [70, '举世哗然'], [45, '满城瞩目'], [20, '街巷驻足'], [0, '锦衣夜行']];\n  const RATE = ['×0.5', '×1', '×1.5', '×2', '×2.5'];\n  const eraOf = (part) => (part === '斗3' || part === '斗4' ? 'xing' : part === '神界' || part === '英雄' ? 'shen' : 'gu');\n  const ERA_NAME = { gu: '茶楼传唱', shen: '神识共鸣', xing: '全联邦直播' };\n  const TONES = ['gold', 'pink', 'cyan', 'white', 'gold', 'lime', 'pink', 'cyan'];\n  const hash = (s) => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.codePointAt(0)) >>> 0; return x; };\n\n  function beams(h) {\n    return h('div', { class: 'dlc-jh-beams', 'aria-hidden': 'true' }, h('i', { class: 'dlc-jh-beam b1' }), h('i', { class: 'dlc-jh-beam b2' }), h('i', { class: 'dlc-jh-beam b3' }));\n  }\n  function sparks(h, n, seed) {\n    return h('div', { class: 'dlc-jh-sparks', 'aria-hidden': 'true' }, Array.from({ length: n }, (_, i) => {\n      const r = hash(seed + i);\n      return h('i', { style: { left: `${r % 100}%`, top: `${(r >> 7) % 100}%`, '--d': `${(r >> 3) % 40 / 10}s`, '--s': `${2 + (r % 3)}px` }, 'data-t': TONES[r % TONES.length] });\n    }));\n  }\n  /** 弹幕：完整动效时分三轨从右往左飞；其余档位排成一行行静止的气泡 */\n  function crowd(h, text, seed) {\n    const items = String(text || '').split(/[｜|]/u).map((s) => s.trim()).filter(Boolean);\n    if (!items.length) return null;\n    return h('div', { class: 'dlc-jh-crowd' },\n      h('div', { class: 'dlc-jh-crowd-k', text: '围观' }),\n      h('div', { class: 'dlc-jh-lanes' }, items.map((s, i) => {\n        const r = hash(seed + s), dur = 9 + (r % 6);\n        // 负的延迟：一出现三条轨道上就已经有弹幕在飞，不用干等\n        return h('span', { class: 'dlc-jh-dm', 'data-t': TONES[(i + r) % TONES.length], style: { '--lane': i % 3, '--dur': `${dur}s`, '--dl': `-${(dur * i / items.length + (r % 10) / 10).toFixed(1)}s` }, text: s });\n      })));\n  }\n\n  // ───────── 正文：<名场面> ─────────\n  function scene(p, kit) {\n    const { h } = kit;\n    const b = U.parseBlock(p.inner, ['围观']);\n    const st = kit.env && kit.env.stat, era = eraOf(U.part(st));\n    const who = b.meta.主角 || '', line = (b.meta.台词 || '').replace(/^[「“\"]|[」”\"]$/gu, '');\n    const seed = who + line;\n    return h('section', { class: 'dlc-jh dlc-jh-scene', 'data-era': era, 'data-writing': p.closed ? null : true, ...U.play(kit) },\n      beams(h), sparks(h, 18, seed), h('i', { class: 'dlc-jh-flash', 'aria-hidden': 'true' }),\n      era === 'shen' ? h('i', { class: 'dlc-jh-halo', 'aria-hidden': 'true' }) : null,\n      h('header', { class: 'dlc-jh-head' },\n        h('span', { class: 'dlc-jh-kick', text: '名场面' }),\n        h('span', { class: 'dlc-jh-freeze', text: '定格' }),\n        h('span', { class: 'dlc-jh-era', text: [ERA_NAME[era], U.date(st)].filter(Boolean).join(' · ') })),\n      who ? h('div', { class: 'dlc-jh-who', text: who }) : null,\n      line ? h('blockquote', { class: 'dlc-jh-line' }, h('span', { text: `「${line}」` })) : null,\n      b.body ? h('div', { class: 'dlc-jh-body' }, kit.sub(b.body)) : null,\n      crowd(h, b.tags.围观.join('｜'), seed));\n  }\n\n  // ───────── 正文：<结局> ─────────\n  /** 两种死法（设定第五节）：社死道消、殉道定格（终局排面定格 100）。死因里先认社死的字眼，再认殉道的，都没有就看排面 */\n  function martyrOf(why, body, c) {\n    const w = String(why || '');\n    return !/社死|穿帮|哄笑|嗤笑|道心寸断|羞愤/u.test(w)\n      && (/殉道|死战不退|尸身不倒|立毙|绝唱/u.test(w + String(body || '')) || (!!c && U.num(c.排面) >= 100));\n  }\n  function ending(p, kit) {\n    const { h } = kit;\n    const b = U.endingOf(p.inner);\n    const martyr = martyrOf(b.meta.死因, b.body, U.coreOf(kit.env && kit.env.stat));\n    return h('section', { class: 'dlc-jh dlc-jh-end', 'data-kind': martyr ? 'martyr' : 'shame', 'data-writing': p.closed ? null : true, ...U.play(kit) },\n      martyr ? h('i', { class: 'dlc-jh-topbeam', 'aria-hidden': 'true' }) : null,\n      sparks(h, martyr ? 26 : 10, b.meta.死因 || 'end'),\n      h('div', { class: 'dlc-jh-end-k', text: martyr ? '殉道定格' : '社死道消' }),\n      h('h3', { class: 'dlc-jh-end-t', text: martyr ? '尸身不倒' : '散场' }),\n      martyr ? null : kit.sv('svg', { class: 'dlc-jh-tear', viewBox: '0 0 300 14', preserveAspectRatio: 'none', 'aria-hidden': 'true' },\n        kit.sv('path', { d: 'M0 7L18 4 31 10 47 2 60 11 78 5 92 12 109 3 124 9 141 1 155 12 172 4 188 10 203 2 219 11 236 5 251 12 268 3 284 9 300 6' })),\n      (b.meta.死因 || b.meta.下手) ? h('dl', { class: 'dlc-jh-end-m' },\n        b.meta.死因 ? [h('dt', { text: '死因' }), h('dd', { text: b.meta.死因 })] : null,\n        b.meta.下手 ? [h('dt', { text: '下手' }), h('dd', { text: b.meta.下手 })] : null) : null,\n      h('div', { class: 'dlc-jh-body' }, kit.sub(b.body)),\n      martyr ? null : h('div', { class: 'dlc-jh-laugh', 'aria-hidden': 'true' }, ['哈哈哈', '就这？', '散了散了', '笑死在场诸位', '这排面碎得真干净'].map((s, i) => h('span', { style: { '--i': i }, text: s }))),\n      h('footer', { class: 'dlc-jh-end-f', text: martyr ? '此局已终 · 化作万世丰碑' : '此局已终 · 沦为千古笑谈' }));\n  }\n\n  // ───────── 状态栏 ─────────\n  function crown(sv, n) {\n    const pts = Array.from({ length: 5 }, (_, i) => i);\n    return sv('svg', { class: 'dlc-jhp-crown', viewBox: '0 0 100 56', 'aria-hidden': 'true', 'data-n': n },\n      sv('path', { class: 'dlc-jhp-crown-b', d: 'M8 50h84v4H8ZM10 46 4 14l22 18L38 6l12 22L62 6l12 26 22-18-6 32Z' }),\n      pts.map((i) => sv('circle', { class: i < n + 1 ? 'on' : null, cx: [4, 38, 62, 96, 50][i], cy: [12, 5, 5, 12, 26][i], r: 3.6 })));\n  }\n  function page(st, kit) {\n    const { h, sv } = kit;\n    const c = U.coreOf(st) || {};\n    const 排面 = U.num(c.排面, 20), 热度 = U.num(c.热度, 10);\n    const pt = U.tierOf(排面档, 排面), ht = U.tierOf(热度档, 热度);\n    const scenes = U.list(c.名场面录).slice().reverse(), shames = U.list(c.社死把柄).slice().reverse();\n    const bars = 14, lit = Math.round(热度 / 100 * bars);\n    return h('div', { class: 'dlc-jhp', 'data-m': kit.motion || 'full', 'data-era': eraOf(U.part(st)), 'data-pt': pt.i, 'data-ht': ht.i },\n      U.ended(c) ? h('div', { class: 'dlc-jhp-end', 'data-kind': martyrOf(c.结局.死因, '', c) ? 'martyr' : 'shame' }, h('b', { text: martyrOf(c.结局.死因, '', c) ? '殉道定格' : '社死道消' }), h('span', { text: `${c.结局.死因 || ''}${c.结局.下手 ? ' · ' + c.结局.下手 : ''}` })) : null,\n      beams(h),\n      h('header', { class: 'dlc-jhp-top' },\n        crown(sv, pt.i),\n        h('div', { class: 'dlc-jhp-k', text: '叙事核心 · 全员嘉豪·排面至上' }),\n        h('div', { class: 'dlc-jhp-name' }, h('span', { text: c.江湖名号 || '籍籍无名' })),\n        h('div', { class: 'dlc-jhp-tier', text: pt.name })),\n      h('section', { class: 'dlc-jhp-meters' },\n        h('div', { class: 'dlc-jhp-pillar', style: { '--v': (U.clamp(排面, 0, 100) / 100).toFixed(3) } },\n          h('div', { class: 'dlc-jhp-pillar-col' }, h('i', { class: 'dlc-jhp-pillar-fill' }), [15, 40, 70, 90].map((x) => h('i', { class: 'dlc-jhp-tick', style: { bottom: `${x}%` } }))),\n          h('div', { class: 'dlc-jhp-pillar-v' }, h('b', { text: String(排面) }), h('span', { text: '排面' }))),\n        h('div', { class: 'dlc-jhp-vu' },\n          h('div', { class: 'dlc-jhp-vu-h' }, h('span', { text: '热度' }), h('b', { text: String(热度) }), h('em', { text: `${ht.name} ${RATE[ht.i]}` })),\n          h('div', { class: 'dlc-jhp-vu-bars' }, Array.from({ length: bars }, (_, i) => h('i', { 'data-on': i < lit ? true : null, style: { '--i': i, '--h': `${30 + ((i * 37) % 70)}%` } }))),\n          h('p', { class: 'dlc-jhp-note', text: ht.i === 0 ? '四下无人：排面变动很小，出不了名场面。' : `在这里装成了，排面按 ${RATE[ht.i]} 结算；翻车也一样。` }))),\n      h('section', { class: 'dlc-jhp-sec' },\n        h('h5', null, '名场面录', h('span', { text: `${scenes.length}/10` })),\n        scenes.length ? h('div', { class: 'dlc-jhp-wall' }, scenes.map((x, i) => h('article', { class: 'dlc-jhp-poster', 'data-t': TONES[i % 3] },\n          h('b', { text: x.标题 || '无题' }),\n          x.台词 ? h('q', { text: x.台词.replace(/^[「“\"]|[」”\"]$/gu, '') }) : null,\n          h('small', { text: [x.主角, x.日期 && x.日期.replace(/^斗罗历/u, '')].filter(Boolean).join(' · ') }),\n          x.战果 ? h('p', { text: x.战果 }) : null)))\n          : h('p', { class: 'dlc-jhp-none', text: '还没有一幕被定格下来。' })),\n      h('section', { class: 'dlc-jhp-sec dlc-jhp-shame', 'data-warn': shames.length >= 3 ? true : null },\n        h('h5', null, '社死把柄', h('span', { text: `${shames.length}/6` }), shames.length >= 3 ? h('em', { text: '道心已现裂纹' }) : null),\n        shames.length ? h('ul', null, shames.map((x) => h('li', null,\n          h('b', { text: x.事件 || '' }), h('span', { text: x.打脸者 ? `打脸者 · ${x.打脸者}` : '' }), x.折损 ? h('small', { text: x.折损 }) : null)))\n          : h('p', { class: 'dlc-jhp-none', text: '目前还没人抓到你的把柄。' })));\n  }\n  function dock(st, kit) {\n    const c = U.coreOf(st) || {};\n    const 排面 = U.num(c.排面, 20);\n    return kit.h('span', { class: 'dlc-jhd', 'data-m': kit.motion || 'full', 'data-pt': U.tierOf(排面档, 排面).i, title: `全员嘉豪 · ${c.江湖名号 || '籍籍无名'} · 排面 ${排面} · 热度 ${U.num(c.热度, 10)}` },\n      kit.sv('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, kit.sv('path', { d: 'M9 2h6l-1 5h-4ZM10 8h4l6 14H4Z' })), kit.h('b', { text: String(排面) }));\n  }\n\n  const css = `\n.dlc-jh,.dlc-jhp,.dlc-jhd{--jh-ink:#0E0817;--jh-p1:#170D24;--jh-p2:#22113A;--jh-gold:#FFCF3F;--jh-gold2:#FFE9A3;--jh-pink:#FF4FB0;--jh-cyan:#3FE0FF;--jh-lime:#B6F45A;--jh-white:#FFF8EC;--jh-txt:#F2EAF8;--jh-txt2:#B9A6CB}\n.dlc-jh{position:relative;isolation:isolate;overflow:hidden;margin:1.2em 0;color:var(--jh-txt);font-family:var(--dlp-sans,sans-serif);--dlp-on:var(--jh-txt);--dlp-on2:var(--jh-txt2);--dlp-on-line:rgba(255,207,63,.3)}\n.dlc-jh-scene{container-type:inline-size;padding:14px 16px 0;border-top:3px solid var(--jh-gold);border-bottom:3px solid var(--jh-pink);\n  background:radial-gradient(70% 90% at 50% 0,rgba(255,207,63,.20),transparent 65%),radial-gradient(60% 80% at 0 100%,rgba(255,79,176,.20),transparent 60%),radial-gradient(60% 80% at 100% 100%,rgba(63,224,255,.16),transparent 60%),linear-gradient(180deg,var(--jh-p2),var(--jh-ink))}\n.dlc-jh-scene[data-era=gu]{background:repeating-linear-gradient(90deg,rgba(255,207,63,.045) 0 1px,transparent 1px 9px),radial-gradient(70% 90% at 50% 0,rgba(255,207,63,.26),transparent 65%),radial-gradient(60% 80% at 0 100%,rgba(255,79,176,.16),transparent 60%),linear-gradient(180deg,#2A1A10,#140B16 70%)}\n.dlc-jh-scene[data-era=gu]::before,.dlc-jh-scene[data-era=gu]::after{content:'';position:absolute;top:8px;bottom:8px;width:10px;z-index:0;border:1px solid rgba(255,207,63,.5);border-width:0 1px;background:repeating-linear-gradient(180deg,rgba(255,207,63,.5) 0 2px,transparent 2px 8px) center/2px 100% no-repeat}\n.dlc-jh-scene[data-era=gu]::before{left:6px}.dlc-jh-scene[data-era=gu]::after{right:6px}\n.dlc-jh-scene[data-era=xing]{background:repeating-linear-gradient(0deg,rgba(63,224,255,.06) 0 1px,transparent 1px 4px),linear-gradient(90deg,rgba(63,224,255,.08) 1px,transparent 1px) 0 0/28px 100%,radial-gradient(70% 90% at 50% 0,rgba(63,224,255,.22),transparent 65%),radial-gradient(60% 80% at 100% 100%,rgba(255,79,176,.2),transparent 60%),linear-gradient(180deg,#0A1630,#0A0716)}\n.dlc-jh-halo{position:absolute;left:50%;top:44px;width:260px;height:260px;margin-left:-130px;z-index:-1;pointer-events:none;border-radius:50%;opacity:.55;\n  background:repeating-radial-gradient(circle,transparent 0 22px,rgba(255,233,163,.35) 22px 23px,transparent 23px 34px),conic-gradient(from 0deg,transparent 0 10deg,rgba(255,207,63,.25) 10deg 12deg,transparent 12deg 30deg);mask:radial-gradient(circle,#000 30%,transparent 70%)}\n.dlc-jh-beams{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden}\n.dlc-jh-beam{position:absolute;top:-30%;width:42%;height:170%;transform-origin:50% 0;mix-blend-mode:screen;opacity:.5;filter:blur(2px);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%)}\n.dlc-jh-beam.b1{left:-8%;background:linear-gradient(180deg,rgba(255,207,63,.75),transparent 80%);transform:rotate(-18deg)}\n.dlc-jh-beam.b2{left:29%;background:linear-gradient(180deg,rgba(255,79,176,.6),transparent 80%);transform:rotate(4deg)}\n.dlc-jh-beam.b3{right:-8%;background:linear-gradient(180deg,rgba(63,224,255,.6),transparent 80%);transform:rotate(18deg)}\n.dlc-jh-sparks{position:absolute;inset:0;z-index:-1;pointer-events:none}\n.dlc-jh-sparks i{position:absolute;width:var(--s);height:var(--s);background:var(--jh-gold);transform:rotate(45deg);opacity:.75}\n.dlc-jh-sparks i[data-t=pink]{background:var(--jh-pink)}.dlc-jh-sparks i[data-t=cyan]{background:var(--jh-cyan)}.dlc-jh-sparks i[data-t=white]{background:var(--jh-white)}.dlc-jh-sparks i[data-t=lime]{background:var(--jh-lime)}\n.dlc-jh-flash{position:absolute;inset:0;z-index:5;pointer-events:none;background:#fff;opacity:0}\n.dlc-jh-head{position:relative;display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px;margin-bottom:6px}\n.dlc-jh-kick{font-size:12px;font-weight:900;letter-spacing:.5em;padding:3px 4px 3px 10px;color:var(--jh-ink);background:linear-gradient(90deg,var(--jh-gold),var(--jh-gold2))}\n.dlc-jh-freeze{font-size:11px;font-weight:700;letter-spacing:.3em;padding:2px 3px 2px 7px;color:var(--jh-pink);border:1px solid var(--jh-pink);transform:rotate(-4deg)}\n.dlc-jh-era{margin-left:auto;font-size:11px;letter-spacing:.12em;color:var(--jh-cyan)}\n.dlc-jh-who{position:relative;font-family:var(--dlp-serif,serif);font-size:15px;font-weight:700;letter-spacing:.5em;color:var(--jh-gold2)}\n.dlc-jh-who::before{content:'';display:inline-block;width:22px;height:2px;margin:0 8px 4px 0;vertical-align:middle;background:linear-gradient(90deg,var(--jh-pink),var(--jh-gold))}\n.dlc-jh-line{position:relative;margin:6px 0 10px;padding:0;font-family:var(--dlp-serif,serif);font-weight:900;font-size:clamp(19px,5.4cqw,30px);line-height:1.28;letter-spacing:.04em}\n.dlc-jh-line span{background:linear-gradient(100deg,var(--jh-gold2) 0%,var(--jh-gold) 30%,#FFFFFF 45%,var(--jh-pink) 62%,var(--jh-cyan) 100%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;\n  filter:drop-shadow(0 2px 0 rgba(14,8,23,.9)) drop-shadow(0 0 14px rgba(255,207,63,.35))}\n.dlc-jh-body{position:relative;padding:8px 12px;margin:0 -4px 10px;background:rgba(14,8,23,.55);border-left:2px solid var(--jh-gold)}\n.dlc-jh-body>:first-child{margin-top:0}.dlc-jh-body>:last-child{margin-bottom:0}\n.dlc-jh-crowd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);margin:0 -16px;border-top:1px solid rgba(255,255,255,.1);background:rgba(8,4,14,.6)}\n.dlc-jh-crowd-k{writing-mode:vertical-rl;padding:6px 4px;font-size:10px;letter-spacing:.3em;color:var(--jh-ink);background:var(--jh-cyan);font-weight:900}\n.dlc-jh-lanes{display:flex;flex-wrap:wrap;gap:5px 8px;padding:8px 10px;min-width:0}\n.dlc-jh-dm{font-size:13px;font-weight:700;line-height:1.3;color:var(--jh-gold2);text-shadow:0 1px 0 #000,0 0 6px rgba(0,0,0,.8);white-space:nowrap}\n.dlc-jh-dm[data-t=pink]{color:#FF8BCB}.dlc-jh-dm[data-t=cyan]{color:#8BEEFF}.dlc-jh-dm[data-t=white]{color:var(--jh-white)}.dlc-jh-dm[data-t=lime]{color:var(--jh-lime)}\n.dlc-jh-scene[data-writing] .dlc-jh-freeze{opacity:.4}\n/* 结局 */\n.dlc-jh-end{padding:20px 18px 14px;text-align:center;border:1px solid rgba(255,207,63,.4);background:radial-gradient(60% 90% at 50% 0,rgba(255,207,63,.22),transparent 70%),linear-gradient(180deg,#1C1226,var(--jh-ink))}\n.dlc-jh-end[data-kind=shame]{filter:saturate(.75);border-color:rgba(255,79,176,.45);background:repeating-linear-gradient(-12deg,rgba(255,255,255,.025) 0 2px,transparent 2px 9px),linear-gradient(180deg,#1A1420,#0B0810)}\n.dlc-jh-topbeam{position:absolute;left:50%;top:-10%;width:60%;height:120%;margin-left:-30%;z-index:-1;background:linear-gradient(180deg,rgba(255,233,163,.55),transparent 75%);clip-path:polygon(40% 0,60% 0,100% 100%,0 100%);mix-blend-mode:screen}\n.dlc-jh-tear{display:block;width:min(72%,420px);height:14px;margin:-6px auto 12px;overflow:visible;fill:none;stroke:var(--jh-pink);stroke-width:2;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 4px rgba(255,79,176,.7))}\n.dlc-jh-end-k{font-size:11px;font-weight:900;letter-spacing:.6em;color:var(--jh-pink)}\n.dlc-jh-end[data-kind=martyr] .dlc-jh-end-k{color:var(--jh-gold)}\n.dlc-jh-end-t{margin:4px 0 12px;font-family:var(--dlp-serif,serif);font-size:32px;line-height:1.1;font-weight:900;letter-spacing:.5em;color:var(--jh-gold2);text-shadow:0 0 22px rgba(255,207,63,.45)}\n.dlc-jh-end[data-kind=shame] .dlc-jh-end-t{color:#CFC6D8;text-shadow:3px 0 0 rgba(255,79,176,.5),-3px 0 0 rgba(63,224,255,.4)}\n.dlc-jh-end-m{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;max-width:560px;margin:0 auto 12px;text-align:left;font-size:13.5px}\n.dlc-jh-end-m dt{letter-spacing:.3em;color:var(--jh-gold)}.dlc-jh-end-m dd{margin:0}\n.dlc-jh-end .dlc-jh-body{text-align:left;border-left-color:var(--jh-pink)}\n.dlc-jh-laugh{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 12px;margin:0 0 10px;font-size:13px;font-weight:800;color:#FF8BCB}\n.dlc-jh-end-f{font-size:11.5px;letter-spacing:.2em;color:var(--jh-txt2)}\n/* 动效 */\n[data-dlp-motion=full] .dlc-jh-beam{animation:dlcJhSway 6.5s ease-in-out infinite alternate}\n[data-dlp-motion=full] .dlc-jh-beam.b2{animation-duration:8s;animation-direction:alternate-reverse}\n[data-dlp-motion=full] .dlc-jh-beam.b3{animation-duration:7.2s}\n[data-dlp-motion=full] .dlc-jh-sparks i{animation:dlcJhTwinkle 2.6s ease-in-out var(--d) infinite}\n[data-dlp-motion=full] .dlc-jh-line span{animation:dlcJhShine 4.5s linear infinite}\n[data-dlp-motion=full] .dlc-jh-halo{animation:dlcJhSpin 30s linear infinite}\n[data-dlp-motion=full] .dlc-jh-scene[data-era=xing] .dlc-jh-line{animation:dlcJhGlitch 5s steps(1) infinite}\n[data-dlp-motion=full] .dlc-jh-lanes{position:relative;display:block;height:calc(3 * 22px + 14px);overflow:hidden;padding:0}\n[data-dlp-motion=full] .dlc-jh-dm{position:absolute;left:100%;top:calc(7px + var(--lane) * 22px);animation:dlcJhFly var(--dur) linear var(--dl) infinite;will-change:transform}\n[data-dlp-motion=full] .dlc-jh[data-play] .dlc-jh-flash{animation:dlcJhFlash .9s ease-out both;animation-delay:var(--dlc-t,0s)}\n[data-dlp-motion=full] .dlc-jh-scene[data-play]{animation:dlcJhPop 1.1s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--dlc-t,0s)}\n[data-dlp-motion=full] .dlc-jh-scene[data-play] .dlc-jh-freeze{animation:dlcJhStamp .5s cubic-bezier(.2,.9,.3,1.5) both;animation-delay:calc(var(--dlc-t,0s) + .55s)}\n[data-dlp-motion=full] .dlc-jh-scene[data-play] .dlc-jh-line{animation:dlcJhZoom .8s cubic-bezier(.2,.8,.2,1.2) both;animation-delay:calc(var(--dlc-t,0s) + .3s)}\n[data-dlp-motion=full] .dlc-jh-end[data-play] .dlc-jh-end-t{animation:dlcJhZoom .9s cubic-bezier(.2,.8,.2,1.2) both;animation-delay:calc(var(--dlc-t,0s) + .2s)}\n[data-dlp-motion=full] .dlc-jh-end[data-play] .dlc-jh-tear path{stroke-dasharray:700;animation:dlcJhTear .9s cubic-bezier(.7,0,.3,1) both;animation-delay:calc(var(--dlc-t,0s) + .6s)}\n[data-dlp-motion=full] .dlc-jh-end[data-kind=shame] .dlc-jh-laugh span{animation:dlcJhJitter .5s steps(2) calc(var(--i) * .13s) infinite}\n[data-dlp-motion=full] .dlc-jh-end[data-kind=martyr] .dlc-jh-topbeam{animation:dlcJhBreath 3.6s ease-in-out infinite}\n@keyframes dlcJhSway{from{rotate:-9deg}to{rotate:9deg}}\n@keyframes dlcJhTwinkle{0%,100%{opacity:.15;transform:rotate(45deg) scale(.6)}50%{opacity:1;transform:rotate(45deg) scale(1.3)}}\n@keyframes dlcJhShine{to{background-position:-220% 0}}\n@keyframes dlcJhSpin{to{transform:rotate(360deg)}}\n@keyframes dlcJhGlitch{0%,100%{transform:none;text-shadow:none}92%{transform:translateX(2px);filter:drop-shadow(-3px 0 0 rgba(63,224,255,.8)) drop-shadow(3px 0 0 rgba(255,79,176,.8))}94%{transform:translateX(-1px)}}\n@keyframes dlcJhFly{from{transform:translateX(0)}to{transform:translateX(calc(-100cqw - 100% - 40px))}}\n@keyframes dlcJhFlash{0%{opacity:.95}100%{opacity:0}}\n@keyframes dlcJhPop{0%{filter:grayscale(1) contrast(1.4)}35%{filter:grayscale(1) contrast(1.4)}100%{filter:none}}\n@keyframes dlcJhStamp{from{transform:rotate(-4deg) scale(2.2);opacity:0}to{transform:rotate(-4deg);opacity:1}}\n@keyframes dlcJhZoom{from{transform:scale(.6);opacity:0;letter-spacing:.3em}to{transform:none;opacity:1}}\n@keyframes dlcJhJitter{0%{transform:translate(0,0) rotate(-2deg)}100%{transform:translate(1px,-2px) rotate(2deg)}}\n@keyframes dlcJhTear{from{stroke-dashoffset:700}to{stroke-dashoffset:0}}\n@keyframes dlcJhBreath{0%,100%{opacity:.75}50%{opacity:1}}\n/* 状态栏页 */\n.dlc-jhp{position:relative;isolation:isolate;overflow:hidden;padding:14px 14px 16px;color:var(--jh-txt);font-family:\"Noto Sans SC\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif;border-top:3px solid var(--jh-gold);border-bottom:3px solid var(--jh-pink);\n  background:radial-gradient(80% 60% at 50% 0,rgba(255,207,63,.18),transparent 70%),linear-gradient(180deg,var(--jh-p2),var(--jh-ink) 75%)}\n.dlc-jhp .dlc-jh-beam{opacity:.32}\n.dlc-jhp-end{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;margin:-14px -14px 12px;padding:8px 14px;color:var(--jh-ink);background:repeating-linear-gradient(-45deg,rgba(0,0,0,.12) 0 8px,transparent 8px 16px),var(--jh-pink)}\n.dlc-jhp-end[data-kind=martyr]{background:repeating-linear-gradient(-45deg,rgba(0,0,0,.1) 0 8px,transparent 8px 16px),linear-gradient(90deg,var(--jh-gold),var(--jh-gold2))}\n.dlc-jhp-end b{font-size:15px;letter-spacing:.4em}.dlc-jhp-end span{font-size:12px}\n.dlc-jhp-top{text-align:center;padding:4px 0 10px}\n.dlc-jhp-crown{width:74px;height:42px;display:block;margin:0 auto 2px}\n.dlc-jhp-crown-b{fill:none;stroke:var(--jh-gold);stroke-width:2.2;stroke-linejoin:miter}\n.dlc-jhp-crown circle{fill:rgba(255,255,255,.12)}\n.dlc-jhp-crown circle.on{fill:var(--jh-gold)}\n.dlc-jhp-crown circle.on:nth-of-type(2){fill:var(--jh-pink)}.dlc-jhp-crown circle.on:nth-of-type(3){fill:var(--jh-cyan)}\n.dlc-jhp-k{font-size:10.5px;letter-spacing:.32em;color:var(--jh-txt2)}\n.dlc-jhp-name{margin:6px auto 4px;display:inline-block;padding:4px 18px;border:2px solid var(--jh-gold);outline:1px solid rgba(255,207,63,.4);outline-offset:3px;background:linear-gradient(180deg,rgba(255,207,63,.16),rgba(255,207,63,.04))}\n.dlc-jhp-name span{font-family:\"Noto Serif SC\",\"Songti SC\",serif;font-size:24px;font-weight:900;letter-spacing:.2em;background:linear-gradient(100deg,var(--jh-gold2),var(--jh-gold) 35%,#fff 48%,var(--jh-gold) 60%,var(--jh-gold2)) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent}\n.dlc-jhp-tier{font-size:12px;font-weight:800;letter-spacing:.5em;color:var(--jh-pink)}\n.dlc-jhp[data-pt=\"0\"] .dlc-jhp-name{border-color:#6F6680;outline-color:rgba(111,102,128,.4)}\n.dlc-jhp[data-pt=\"0\"] .dlc-jhp-name span{background:none;color:#A79CB6}\n.dlc-jhp-meters{display:grid;grid-template-columns:86px minmax(0,1fr);gap:14px;align-items:stretch;margin:6px 0 4px}\n.dlc-jhp-pillar{display:grid;grid-template-rows:1fr auto;gap:4px;justify-items:center}\n.dlc-jhp-pillar-col{position:relative;width:34px;height:132px;background:rgba(255,255,255,.05);border:1px solid rgba(255,207,63,.35)}\n.dlc-jhp-pillar-fill{position:absolute;left:0;right:0;bottom:0;height:calc(var(--v) * 100%);background:linear-gradient(0deg,var(--jh-pink),var(--jh-gold) 70%,var(--jh-white));box-shadow:0 0 16px rgba(255,207,63,.55)}\n.dlc-jhp-pillar-fill::before{content:'';position:absolute;left:50%;bottom:100%;width:140%;height:60px;margin-left:-70%;background:linear-gradient(0deg,rgba(255,233,163,.45),transparent);clip-path:polygon(35% 100%,65% 100%,100% 0,0 0)}\n.dlc-jhp-tick{position:absolute;left:-5px;right:-5px;height:1px;background:rgba(255,255,255,.35)}\n.dlc-jhp-pillar-v b{display:block;font-family:\"Cascadia Mono\",Consolas,monospace;font-size:24px;line-height:1;color:var(--jh-gold2);text-align:center}\n.dlc-jhp-pillar-v span{font-size:11px;letter-spacing:.3em;color:var(--jh-txt2)}\n.dlc-jhp-vu{display:flex;flex-direction:column;gap:6px;justify-content:center}\n.dlc-jhp-vu-h{display:flex;align-items:baseline;gap:8px}\n.dlc-jhp-vu-h span{font-size:13px;letter-spacing:.3em;color:var(--jh-cyan)}\n.dlc-jhp-vu-h b{font-family:\"Cascadia Mono\",Consolas,monospace;font-size:22px;color:#fff}\n.dlc-jhp-vu-h em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.1em;color:var(--jh-gold)}\n.dlc-jhp-vu-bars{display:flex;align-items:flex-end;gap:3px;height:56px}\n.dlc-jhp-vu-bars i{flex:1;height:var(--h);background:rgba(255,255,255,.08)}\n.dlc-jhp-vu-bars i[data-on]{background:linear-gradient(0deg,var(--jh-cyan),var(--jh-gold) 60%,var(--jh-pink))}\n.dlc-jhp-note{margin:0;font-size:11.5px;color:var(--jh-txt2)}\n.dlc-jhp-sec{margin-top:14px}\n.dlc-jhp-sec h5{display:flex;align-items:baseline;gap:8px;margin:0 0 8px;font-size:14px;font-weight:900;letter-spacing:.3em;color:var(--jh-gold2)}\n.dlc-jhp-sec h5::before{content:'';width:10px;height:10px;transform:rotate(45deg);background:var(--jh-pink);align-self:center}\n.dlc-jhp-sec h5 span{font-family:\"Cascadia Mono\",Consolas,monospace;font-size:11px;letter-spacing:0;color:var(--jh-txt2);font-weight:400}\n.dlc-jhp-sec h5 em{font-style:normal;font-size:11px;letter-spacing:.1em;color:var(--jh-ink);background:var(--jh-pink);padding:0 6px}\n.dlc-jhp-none{margin:0;font-size:12.5px;color:var(--jh-txt2)}\n.dlc-jhp-wall{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px}\n.dlc-jhp-poster{position:relative;padding:9px 10px 9px 12px;background:linear-gradient(160deg,rgba(255,207,63,.16),rgba(14,8,23,.7) 60%);border-left:3px solid var(--jh-gold)}\n.dlc-jhp-poster[data-t=pink]{background:linear-gradient(160deg,rgba(255,79,176,.18),rgba(14,8,23,.7) 60%);border-left-color:var(--jh-pink)}\n.dlc-jhp-poster[data-t=cyan]{background:linear-gradient(160deg,rgba(63,224,255,.16),rgba(14,8,23,.7) 60%);border-left-color:var(--jh-cyan)}\n.dlc-jhp-poster b{display:block;font-family:\"Noto Serif SC\",serif;font-size:14px;font-weight:900;letter-spacing:.06em;color:#fff}\n.dlc-jhp-poster q{display:block;margin:4px 0;font-family:\"Noto Serif SC\",serif;font-size:13px;color:var(--jh-gold2)}\n.dlc-jhp-poster q::before{content:'「'}.dlc-jhp-poster q::after{content:'」'}\n.dlc-jhp-poster small{display:block;font-size:11px;color:var(--jh-txt2)}\n.dlc-jhp-poster p{margin:4px 0 0;font-size:12px;color:var(--jh-txt)}\n.dlc-jhp-shame ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}\n.dlc-jhp-shame li{position:relative;padding:7px 10px;background:repeating-linear-gradient(-8deg,rgba(255,255,255,.03) 0 2px,transparent 2px 7px),#1A1622;border:1px dashed rgba(207,198,216,.3)}\n.dlc-jhp-shame li::after{content:'';position:absolute;right:10px;top:6px;width:42px;height:22px;background:linear-gradient(115deg,transparent 46%,rgba(255,79,176,.7) 46% 50%,transparent 50%),linear-gradient(60deg,transparent 47%,rgba(255,79,176,.5) 47% 50%,transparent 50%)}\n.dlc-jhp-shame b{display:block;font-size:13px;color:#E2D9EA}\n.dlc-jhp-shame span{font-size:11.5px;color:#FF8BCB}\n.dlc-jhp-shame small{display:block;font-size:11px;color:var(--jh-txt2)}\n.dlc-jhp-shame[data-warn] li{border-color:rgba(255,79,176,.5)}\n.dlc-jhp[data-m=full] .dlc-jh-beam{animation:dlcJhSway 6.5s ease-in-out infinite alternate}\n.dlc-jhp[data-m=full] .dlc-jh-beam.b2{animation-duration:8s;animation-direction:alternate-reverse}\n.dlc-jhp[data-m=full] .dlc-jhp-name span{animation:dlcJhShine 5s linear infinite}\n.dlc-jhp[data-m=full] .dlc-jhp-vu-bars i[data-on]{animation:dlcJhVu .9s ease-in-out calc(var(--i) * -.13s) infinite alternate}\n.dlc-jhp[data-m=full][data-ht=\"0\"] .dlc-jhp-vu-bars i[data-on]{animation:none}\n.dlc-jhp[data-m=full] .dlc-jhp-pillar-fill::before{animation:dlcJhBreath 2.8s ease-in-out infinite}\n@keyframes dlcJhVu{from{transform:scaleY(1);transform-origin:bottom}to{transform:scaleY(.55);transform-origin:bottom}}\n@media (max-width:480px){.dlc-jhp-meters{grid-template-columns:70px minmax(0,1fr)}.dlc-jhp-name span{font-size:20px}.dlc-jh-end-t{font-size:26px;letter-spacing:.35em}}\n/* 底栏 */\n.dlc-jhd{display:inline-flex;align-items:center;gap:3px;height:22px;padding:0 7px 0 4px;color:var(--jh-ink);background:linear-gradient(90deg,var(--jh-gold),var(--jh-gold2));font:800 11px/1 \"Cascadia Mono\",Consolas,monospace}\n.dlc-jhd svg{width:14px;height:14px;fill:var(--jh-ink)}\n.dlc-jhd[data-pt=\"0\"]{background:#5F566E;color:#EDE6F3}.dlc-jhd[data-pt=\"0\"] svg{fill:#EDE6F3}\n.dlc-jhd[data-pt=\"4\"]{background:linear-gradient(90deg,var(--jh-gold),var(--jh-pink),var(--jh-cyan))}\n.dlc-jhd[data-m=full][data-pt=\"4\"]{background-size:200% 100%;animation:dlcJhShine 3s linear infinite}\n@media (prefers-reduced-motion:reduce){.dlc-jh *,.dlc-jh,.dlc-jhp *,.dlc-jhd{animation:none !important}}\n`;\n\n  return {\n    css,\n    tiers: { 排面: 排面档, 热度: 热度档 }, // 只给测试核对：和变量脚本算的档位名一致\n    blocks: { 名场面: { render: scene }, 结局: { render: ending } },\n    bar: { tab: CORE, when: U.mine, page, dock, iconPath: 'M9 2h6l-1 5h-4ZM10 8h4l6 14H4Z' },\n  };\n}\n\nreturn DLC_PAGE_全员嘉豪(CORE, INFO, DLC_SHARED(CORE, INFO));";
/* 结局锁（设计决定 §22、§24.3）：结局写下以后，这个聊天不再推进。
 * 几个脚本各管自己的结局、共用页面上同一把锁：七个叙事核心脚本看 叙事核心.结局，斗罗楼层看气运死劫的 主角.气运.结局。
 * 每个脚本按最新一层变量登记或撤下自己这一份（锁主），还有一份在就锁着，全撤下才解锁。
 * 锁着时：藏起发送、继续、重新生成、代写和最后一层的右滑，输入框只读；
 *   Enter / Ctrl+Enter / Alt+Enter 和这些按钮的点击在捕获阶段拦下（酒馆的“重新生成”会先删掉最后一层再生成，生成开始后才拦就晚了）；
 *   兜底：真有一次主聊天生成漏进来，生成前（GENERATION_AFTER_COMMANDS）用酒馆的 stopGeneration 停掉。
 * 想重来只能删掉结局那一层；删了以后最新一层不再是结局，自动解锁。
 * html 上的 data-dlc-ended 写最早登记、仍在的那一份的名字（核心名，或“气运”）。
 * 用法：const lock = createEndingLock(主页面 window, 锁主名, 提示用的脚本名)；lock.set(结局 | null)；lock.attach(listen) 接上按键、点击、生成兜底；lock.detach()。 */
const LOCK_ATTR = 'data-dlc-ended';
const LOCK_BTNS = ['#send_but', '#mes_continue', '#mes_impersonate', '#option_regenerate', '#option_continue', '#option_impersonate', '#chat .last_mes .swipe_right'];
const LOCK_TIP = '此局已终。要重来，先删掉结局那一层。';
const LOCK_STYLE = 'dl-end-lock';

function createEndingLock(W, owner, label) {
  const D = W.document;
  let mine = null; // 锁着时是 { 死因 }
  const table = () => {
    const m = W.__DL_END_LOCK__;
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    return (W.__DL_END_LOCK__ = new W.Map());
  };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };

  // 页面跟着锁主表走：有锁主就锁（属性写最早那一份），一个都没有就复原
  function paint() {
    const m = table(), root = D.documentElement, ta = D.getElementById('send_textarea');
    const first = m.size ? m.keys().next().value : null;
    if (first) {
      if (root.getAttribute(LOCK_ATTR) !== first) root.setAttribute(LOCK_ATTR, first);
      let st = D.getElementById(LOCK_STYLE);
      if (!st) { st = D.createElement('style'); st.id = LOCK_STYLE; D.head.appendChild(st); }
      const css = `html[${LOCK_ATTR}] :is(${LOCK_BTNS.join(',')}){display:none !important}`;
      if (st.textContent !== css) st.textContent = css;
      if (ta && !('dlcPlaceholder' in ta.dataset)) { ta.dataset.dlcPlaceholder = ta.placeholder || ''; ta.placeholder = LOCK_TIP; ta.readOnly = true; }
      return;
    }
    root.removeAttribute(LOCK_ATTR);
    const st = D.getElementById(LOCK_STYLE);
    if (st) st.remove();
    if (ta && 'dlcPlaceholder' in ta.dataset) { ta.placeholder = ta.dataset.dlcPlaceholder; delete ta.dataset.dlcPlaceholder; ta.readOnly = false; }
  }
  function set(ending) {
    const m = table();
    if (ending) { mine = { 死因: ending.死因 || '' }; m.set(owner, mine); }
    else { mine = null; m.delete(owner); }
    paint();
  }
  function note() {
    try {
      const why = mine && mine.死因 ? `（${String(mine.死因).slice(0, 40)}）` : '';
      if (W.toastr && W.toastr.warning) W.toastr.warning(`这一局已经结束${why}，聊天不再往下推进。要重来，先删掉结局那一层。`, label, { preventDuplicates: true, timeOut: 6000 });
    } catch (_) { /* 没有 toastr */ }
  }
  function blockKeys(e) {
    if (!mine || e.key !== 'Enter' || e.isComposing) return;
    const ta = D.getElementById('send_textarea');
    if (e.ctrlKey && D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done')) {
      const btn = D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done');
      if (btn && btn.offsetParent) return; // 正在改某一层：Ctrl+Enter 是确认修改，放行
    }
    if (e.ctrlKey || e.altKey || (D.activeElement === ta && !e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  function blockClicks(e) {
    if (!mine || !e.target || !e.target.closest) return;
    if (e.target.closest(LOCK_BTNS.join(','))) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  // 生成前兜底：isEnded() 现查最新一层（锁表可能还没跟上刚发生的变化）
  const stopper = (isEnded) => (type, _opt, dry) => {
    if (dry || type === 'quiet' || !isEnded()) return;
    try { const c = ctx(); if (c && typeof c.stopGeneration === 'function') c.stopGeneration(); } catch (e) { console.warn(`[${label}] 停不下这次生成`, e); }
    note();
  };
  let attached = false;
  // listen(事件名, 处理函数)：调用方自己的监听（随脚本收走）；isEnded 给生成兜底用
  function attach(listen, isEnded) {
    listen((window.tavern_events || W.tavern_events || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', stopper(isEnded));
    W.addEventListener('keydown', blockKeys, true);
    D.addEventListener('click', blockClicks, true);
    attached = true;
  }
  function detach() {
    if (attached) { W.removeEventListener('keydown', blockKeys, true); D.removeEventListener('click', blockClicks, true); attached = false; }
    try { set(null); } catch (_) { /* 主页面已关 */ }
  }
  return { set, attach, detach, locked: () => !!mine };
}

/* 斗罗核心·<核心>（酒馆助手脚本，模块方式加载）
 * build.py 在本段之前注入：import registerMvuSchema、CORE（本核心名）、共用/叙事核心.js、叙事核心/结构.js、
 *   叙事核心/核心/<核心>.js（CORE_DEF）、CORE_PAGE（主页面代码，字符串）。
 * 三个核心脚本一直开着，但只有“自己的”聊天才有动作（设计决定 §22、ADR 0008）：
 *   变量：结构一直登记着，只认 叙事核心.核心 等于本核心的数据（见 结构.js），所以开局落笔写进去的那一刻就能接住；
 *         每轮更新结束再把关一次（核心不能被改走或删掉，本核心那一块补默认值），再交给 CORE_DEF.onUpdated。
 *   显示：当前聊天的核心（开局记录为准，其次最新一层变量）是本核心时，把块标签和状态栏页签登记到主页面，否则撤掉。
 *   世界书：核心条目的开关由斗罗剧情窗口统一写（和幕条目同一次写入），这里不碰世界书。
 */
const NAME = `斗罗核心·${CORE}`;
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
const D = W.document;
const GLOBAL = '__DL_CORE_' + CORE + '__';
const EVENTS = { CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', GENERATION_ENDED: 'generation_ended' };
const OPENING_KEY = '斗罗开局';

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try { const r = eventOn(name, fn); stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {}); }
  catch (e) { console.warn(`[${NAME}] 监听 ${name} 失败`, e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

// ───────── 变量结构 ─────────
const coreSchema = CORE_DEF.schema(z);
let liveVars = null; // mvu_zod 处理这一批命令时的“当前变量”（见 结构.js）
const rootSchema = coreRootSchema(z, CORE, coreSchema, () => (liveVars && liveVars.stat_data) || null);
function registerSchema() {
  // 变量管理器与故事神谕的统一校验结构留给斗罗ZOD（ADR 0019）：本 iframe 彻底屏蔽 registerVariableSchema，并把子结构登记到主窗口供斗罗ZOD合并
  try {
    const reg = W.__DL_EXT_SCHEMAS__ || (W.__DL_EXT_SCHEMAS__ = { core: {}, gf: {} });
    if (reg && reg.core) reg.core[CORE] = coreSchema;
  } catch (_) { /* ignore */ }
  try { window.registerVariableSchema = undefined; } catch (_) {
    try { Object.defineProperty(window, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* 改不了就算了 */ }
  }
  if (typeof registerVariableSchema === 'function') console.info(`[${NAME}] 关不掉 registerVariableSchema，变量管理器可能显示本核心的结构`);
  // 紧挨着 mvu_zod 的处理器前后登记：同一事件按登记顺序调用，前一个记下当前变量，后一个清掉。
  // 这四个监听器不进 stops：它们必须和 mvu_zod 的处理器同生共死（都随本 iframe 由酒馆助手收走），不能先被撤掉
  eventOn('mag_variable_initialized', (vars) => { liveVars = vars; });
  eventOn('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  eventOn('mag_variable_initialized', () => { liveVars = null; });
  eventOn('mag_command_parsed_for_zod', () => { liveVars = null; });
}
function guard(vars, before) {
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const r = guardCore(CORE, coreSchema, after, before && before.stat_data);
  if (r) {
    after.叙事核心 = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  if (typeof CORE_DEF.onUpdated === 'function' && after.叙事核心 && after.叙事核心.核心 === CORE) {
    const keep = JSON.parse(JSON.stringify(after.叙事核心));
    try {
      CORE_DEF.onUpdated(after, before && before.stat_data);
      // onUpdated 改了数值（开局校准、冻结、跨部折算）后再过一遍结构，档位跟着重算
      const r2 = coreSchema.safeParse(after.叙事核心);
      after.叙事核心 = r2.success ? r2.data : keep;
    } catch (e) { after.叙事核心 = keep; console.error(`[${NAME}] 核心更新处理出错，变量保持原样`, e); }
  }
}

// ───────── 当前聊天是不是本核心 ─────────
const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
function openingRecord() {
  try { const v = getVariables({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
}
function latestStat() {
  const c = ctx(), n = c && Array.isArray(c.chat) ? c.chat.length : 0;
  for (let i = n - 1; i >= 0; i -= 1) {
    try { const v = getVariables({ type: 'message', message_id: i }); if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) return v.stat_data; } catch (_) { /* 这一层没有变量 */ }
  }
  return null;
}
const active = () => chatCore(openingRecord(), latestStat()) === CORE;

// ───────── 主页面：块标签、状态栏页签 ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) { /* 主页面已关 */ } };
function mount() {
  const spec = new W.Function('CORE', 'INFO', CORE_PAGE)(CORE, CORE_INFO[CORE]) || {};
  const style = D.createElement('style');
  style.id = 'dl-core-style-' + CORE;
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__'), bar = registry('__DL_BAR_EXT__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  if (spec.bar) bar.set('core:' + CORE, spec.bar);
  mounted = { spec, tags, style };
  changed();
}
// 页面代码可带 apply(最新变量, 主页面 document)：随最新变量改主页面上的全局状态（比如神界污染的低理智干扰）；撤下时传 null
function apply(stat, spec) {
  const sp = spec || (mounted && mounted.spec);
  if (!sp || typeof sp.apply !== 'function') return;
  try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] 页面状态没更新`, e); }
}
function unmount() {
  if (!mounted) return;
  const { spec, tags, style } = mounted;
  mounted = null;
  apply(null, spec);
  try {
    const blocks = W.__DL_PROSE_BLOCKS__, bar = W.__DL_BAR_EXT__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    if (bar && bar.get('core:' + CORE) === spec.bar) bar.delete('core:' + CORE);
    style.remove();
  } catch (_) { /* 主页面已关 */ }
  changed();
}
// ───────── 结局以后这个聊天不再推进（设计决定 §22；锁的做法见 共用/结局锁.js） ─────────
const endingOf = (stat) => {
  const c = stat && stat.叙事核心;
  return c && c.核心 === CORE && c.结局 && typeof c.结局 === 'object' && c.结局.已终结 === true ? c.结局 : null;
};
const lock = createEndingLock(W, CORE, NAME);

let timer = 0;
function refresh() {
  W.clearTimeout(timer);
  timer = W.setTimeout(() => {
    const want = active();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
    const stat = mounted ? latestStat() : null;
    apply(stat);
    try { lock.set(mounted ? endingOf(stat) : null); } catch (e) { console.warn(`[${NAME}] 结局锁没更新`, e); }
  }, 120);
}

// ───────── 启动与收尾 ─────────
let destroyed = false;
function destroy() {
  if (destroyed) return;
  destroyed = true;
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
  try { lock.detach(); } catch (_) { /* 主页面已关 */ }
  unmount();
  try { if (W.__DL_EXT_SCHEMAS__ && W.__DL_EXT_SCHEMAS__.core && W.__DL_EXT_SCHEMAS__.core[CORE] === coreSchema) delete W.__DL_EXT_SCHEMAS__.core[CORE]; } catch (_) { /* ignore */ }
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
  W[GLOBAL] = { destroy, refresh, status: () => ({ 核心: CORE, 当前聊天: chatCore(openingRecord(), latestStat()), 显示中: !!mounted }) };
  registerSchema();
  for (const k of Object.keys(EVENTS)) on(k, refresh);
  // 结局锁的接线单独兜住：这里出错不能连累变量结构和显示
  try {
    lock.attach(listen, () => !!mounted && !!endingOf(latestStat()));
  } catch (e) { console.warn(`[${NAME}] 结局锁没接上，结局后不会拦发送`, e); }
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(); });
  }, () => {});
  refresh();
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] 启动失败`, e); }
});

// 斗罗远程正文结束
