// 斗罗远程正文 story-window.js 3.5.1
// 斗罗剧情窗口：由 源码/build.py 生成，勿手改。规则见 源码/开局/窗口.js，接线见 源码/开局/剧情窗口.js。
/* 斗罗变量 · 共用规则（纯函数，不碰 z、不碰宿主）
 * 构建时原样拼进 ZOD 脚本；测试时用 vm 载入。
 * 数值依据：设计决定.md §4、§5、§9；考据 A、B、C。改规则先改设计决定，再改这里。
 */

// ───────── 小工具 ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '零一二三四五六七八九';
// 0–9999 的中文数字（够年限、点数显示用）
function cnSmall(n) {
  n = Math.floor(n);
  if (n === 0) return '零';
  const units = [['千', 1000], ['百', 100], ['十', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += '零'; out += (d === 1 && u === '十' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? '零' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + '亿' + (wan % 10000 ? cnSmall(wan % 10000) + '万' : '');
  return cnSmall(wan) + '万' + (rest ? (rest < 1000 ? '零' : '') + cnSmall(rest) : '');
}

// “3.2万”“十万年”“32000”“二十万” → 数字；认不出返回 null
const CN_VAL = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function parseCnInt(s) {
  let total = 0, section = 0, num = 0, seen = false;
  for (const ch of s) {
    if (ch in CN_VAL) { num = CN_VAL[ch]; seen = true; }
    else if (ch === '十' || ch === '百' || ch === '千') {
      const m = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      section += (num || (ch === '十' ? 1 : 0)) * m; num = 0; seen = true;
    } else if (ch === '万' || ch === '亿') {
      const m = ch === '万' ? 1e4 : 1e8;
      total += (section + num) * m; section = 0; num = 0; seen = true;
    } else return null;
  }
  return seen ? total + section + num : null;
}
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  const s = v.replace(/[\s,，]/g, '').replace(/(?:字斗铠|年|级|点|字|%|％)$/u, '').replace(/^约/u, '');
  if (!s) return null;
  let m = s.match(/^(-?\d+(?:\.\d+)?)(万|亿)?$/u);
  if (m) return Number(m[1]) * (m[2] === '万' ? 1e4 : m[2] === '亿' ? 1e8 : 1);
  m = s.match(/^(-?\d+(?:\.\d+)?)万(\d+)$/u);
  if (m) return Number(m[1]) * 1e4 + Number(m[2]);
  return parseCnInt(s);
}

// ───────── 斗罗历日期 ─────────
// 日期键 = 年×10000 + 月×100 + 日；“前N年”为负年。只用来比先后。
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const s = text.replace(/\s/g, '').replace(/^斗罗历/u, '');
  const m = s.match(/^(前)?(\d{1,9})年(?:(\d{1,2})月(?:(\d{1,2})日)?)?/u);
  if (!m) return null;
  const y = (m[1] ? -1 : 1) * Number(m[2]), mo = m[3] ? Number(m[3]) : 1, d = m[4] ? Number(m[4]) : 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return (y < 0 ? '前' + -y : String(y)) + '年' + pad2(m) + '月' + pad2(d) + '日';
}
const fmtDate = (k) => '斗罗历' + fmtKey(k);
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + '至' + fmtKey(b));
// 日期键 ↔ 日序（按公历大小月、闰年算，只用来数天数：气运死劫倒计时、开局后 N 天的期限）
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['斗1', '斗2', '神界', '英雄', '斗3', '斗4']);
const PART_START = Object.freeze({ 斗1: 26310101, 斗2: 126310101, 神界: 224450101, 英雄: 226461001, 斗3: 226310101, 斗4: 326310101 });
const NEXT_PART = Object.freeze({ 斗1: '斗2', 斗2: '神界', 神界: '斗3', 英雄: '斗4', 斗3: '斗4', 斗4: null });
// 日历默认部（凡间主线）：斗1 部起点之前也算斗1（前史）；与斗3同期的神界支线《唐门英雄传》由 wantsHeroTrack 粘性识别
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START.斗4) return '斗4';
  if (key >= PART_START.斗3) return '斗3';
  if (key >= PART_START.神界) return '神界';
  if (key >= PART_START.斗2) return '斗2';
  return '斗1';
}
const partNo = (p) => PARTS.indexOf(p);

/** 一部正篇的最后结束日（幕索引里没有这一部时为 null） */
function partEnd(index, part) {
  const b = ((index && index.部) || []).find((x) => x.名 === part);
  return b && b.正篇.length ? Math.max(...b.正篇.map((a) => a[2])) : null;
}
function explicitHeroTrack(index, hint) {
  if (!hint) return false;
  if (hint === '英雄') return true;
  if (!isObj(hint)) return false;
  if (hint.当前部 === '英雄') return true;
  if (typeof hint.幕 === 'string' && hint.幕) {
    const hb = ((index && index.部) || []).find((b) => b.名 === '英雄');
    if (hb) {
      if (hb.前史篇 && hint.幕.startsWith(hb.前史篇)) return true;
      if (hb.前史.some((a) => a[0] === hint.幕) || hb.正篇.some((a) => a[0] === hint.幕)) return true;
    }
  }
  return false;
}
function wantsHeroTrack(index, hint) {
  if (explicitHeroTrack(index, hint)) return true;
  return isObj(hint) && hint.当前部 === '神界' && hint.时层 === '神界';
}
function inHeroSpan(index, key, explicit) {
  const yxEnd = partEnd(index, '英雄');
  if (yxEnd == null) return false;
  if (explicit) return key <= yxEnd;
  const sjEnd = partEnd(index, '神界');
  const lo = sjEnd != null ? sjEnd : PART_START.神界;
  return key > lo && key <= yxEnd;
}
// 斗3《龙王传说前史篇》第 4–14 幕（16346–22625 年凡间历史）与《神界传说》时间重叠：
// 当玩家开局选斗3 或当前已在斗3 凡间线（未显式切入神界时层）且未越过斗3 正篇终局时，粘性保持归属“斗3”
function explicitDou3Track(index, hint) {
  if (!hint) return false;
  if (hint === '斗3') return true;
  if (!isObj(hint)) return false;
  if (hint.时层 === '神界') return false;
  if (hint.当前部 === '斗3') return true;
  if (typeof hint.幕 === 'string' && hint.幕) {
    const d3 = ((index && index.部) || []).find((b) => b.名 === '斗3');
    if (d3) {
      if (d3.前史篇 && hint.幕.startsWith(d3.前史篇)) return true;
      if (d3.前史.some((a) => a[0] === hint.幕) || d3.正篇.some((a) => a[0] === hint.幕)) return true;
    }
  }
  return false;
}
function inDou3MortalSpan(index, key) {
  const d3End = partEnd(index, '斗3');
  if (d3End == null) return false;
  const d2End = partEnd(index, '斗2');
  const lo = d2End != null ? d2End : PART_START.斗2;
  return key > lo && key <= d3End;
}
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”；
 *  若明确在《龙王传说》凡间线（含 16346–22625 年与神界传说重叠的凡间前史）且未入神界时层，在斗3 终局前保持为“斗3”。 */
function contentPart(index, key, hint) {
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return '英雄';
  if (explicitDou3Track(index, hint) && inDou3MortalSpan(index, key)) return '斗3';
  const p = partOf(key);
  if (!p) return null;
  const end = partEnd(index, p);
  const next = NEXT_PART[p];
  return end != null && key > end && next ? next : p;
}

// ───────── 原作指导：按外界日期定位当前幕 ─────────
// 索引格式（build.py 生成）：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
// 事 = [[事件号, 起, 止, 标题]]
const EMPTY_LOC = Object.freeze({ 来源: '无', 篇: null, 幕: null, 下一幕: null, 指导名: null, 事件: [] });
const actPian = (name) => (name ? String(name).split('·')[0] : null);

function pickPrehistory(book, key) {
  const all = [];
  book.前史.forEach((act, i) => act[3].forEach(([no, a, b, title]) => all.push({ id: `第${i + 1}幕事件${no}`, a, b, title })));
  all.sort((x, y) => x.a - y.a || x.b - y.b);
  const ongoing = all.filter((e) => e.a <= key && key <= e.b);
  const past = all.filter((e) => e.b < key).sort((x, y) => x.b - y.b).slice(-2);
  const next = all.filter((e) => e.a > key).slice(0, Math.max(3, 6 - ongoing.length));
  const picked = [...past, ...ongoing.slice(-4), ...next];
  const seen = new Set();
  return picked.filter((e) => !seen.has(e.id) && seen.add(e.id)).sort((x, y) => x.a - y.a).map((e) => [e.id, e.a, e.b, e.title]);
}
function prehistoryLoc(book, key) {
  const first = book.正篇[0];
  return {
    来源: '前史篇', 篇: book.前史篇, 幕: null, 下一幕: first ? first[0] : null,
    指导名: book.前史篇 + '（按日期取）', 事件: pickPrehistory(book, key),
  };
}

/**
 * @param index  幕索引
 * @param key    外界日期键
 * @param prev   { 幕: 上一次的指导名, 事件: {id: {状态}} }，用于同一天开始的几幕依次推进
 * @param hint   可选：当前部名或 { 当前部, 幕, 时层 }，用于识别与斗3同期的《唐门英雄传》支线
 */
function locateAct(index, key, prev, hint, opts) {
  if (!index || !isNum(key)) return { ...EMPTY_LOC };
  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const hintBlocksDou3 = hint === '神界' || hint === '英雄' || (isObj(hint) && (hint.时层 === '神界' || (hint.当前部 && hint.当前部 !== '斗3')));
  const useDou3 = !useHero && !hintBlocksDou3 && (explicitDou3Track(index, hint) || explicitDou3Track(index, prev)) && inDou3MortalSpan(index, key);
  const part = useHero && inHeroSpan(index, key, explicitHero) ? '英雄' : useDou3 ? '斗3' : partOf(key);
  const books = index.部 || [];
  const book = books.find((b) => b.名 === part);
  const heroBook = books.find((b) => b.名 === '英雄');
  const nextName = part === '神界' && useHero && heroBook && heroBook.正篇.length ? '英雄' : NEXT_PART[part];
  const nextBook = nextName ? books.find((b) => b.名 === nextName) : null;
  if (!book || !book.正篇.length) return { ...EMPTY_LOC };
  const acts = book.正篇;
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // 幕的时间跨度彼此重叠（长事件把“本幕时间”拉长）。推进规则：
  // 从上一轮所在的幕出发（没有就从“开始日 ≤ 外界日期的最后一幕”所在的同日组第一幕出发），
  // 这一幕已经整段过去，或它到期的事件都有了结果，才推进到下一幕；最远推进到开始日 ≤ 外界日期的最后一幕。
  // 批处理中（opts.lockAct）：整轮 <JSONPatch> 尚未执行完毕前锁在当前幕，防止第 1 条补丁提前跳幕导致后续同编号事件串台写入下一幕。
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.幕 ? acts.findIndex((a) => a[0] === prev.幕) : -1;
  const lockAct = !!(opts && opts.lockAct && pi >= 0);
  let cur = lockAct ? pi : (pi >= 0 && pi <= last ? pi : g0);
  if (!lockAct) {
    while (cur < last) {
      const [, , end, evs] = acts[cur];
      if (key > end) { cur += 1; continue; }
      const st = cur === pi ? (prev && prev.事件) || {} : {};
      const due = evs.filter((e) => e[1] <= key);
      if (due.every(([no]) => st['事件' + no] && st['事件' + no].状态 && st['事件' + no].状态 !== '未发生')) cur += 1;
      else break;
    }
  }
  if (!lockAct && cur === last) {
    const lastEnd = Math.max(...acts.map((a) => a[2]));
    if (last === acts.length - 1 && key > lastEnd) {
      // 两部之间：用下一部的前史篇
      return nextBook && nextBook.正篇.length ? prehistoryLoc(nextBook, key) : { ...EMPTY_LOC };
    }
    if (key > acts[last][2] && last + 1 < acts.length && key < acts[last + 1][1]) {
      return { 来源: '幕间', 篇: actPian(acts[last + 1][0]), 幕: null, 下一幕: acts[last + 1][0], 指导名: null, 事件: [] };
    }
  }
  const act = acts[cur];
  return {
    来源: '当前幕', 篇: actPian(act[0]), 幕: act[0], 下一幕: acts[cur + 1] ? acts[cur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
    指导名: act[0], 事件: act[3].map(([no, a, b, title]) => ['事件' + no, a, b, title]),
  };
}

// 篇级时间表（外界日期未设定时给 AI 定日期用）
function pianTable(index) {
  const rows = [];
  for (const book of (index && index.部) || []) {
    const by = new Map();
    for (const [name, a] of book.正篇) {
      const p = actPian(name);
      if (!by.has(p)) by.set(p, { 篇: p, 起: a, 幕数: 0 });
      by.get(p).幕数 += 1;
    }
    rows.push(...[...by.values()].map((r) => ({ 部: book.名, ...r })));
  }
  return rows;
}

// ───────── 力量辅助（3.0.0 综合战力与对抗骰详见 共用/战力.js，ADR 0016）─────────
const GOD_LEVEL = Object.freeze({ 神官: 99, 三级神: 100, 二级神: 110, 一级神: 120, 准神王: 135, 神王: 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力/u;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p.姓名, p.种族, p.身份, p.说明].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function linInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
// 魂兽修为年限 → 魂力池容量参考阶（供 maxSoulPower 派生蓝条上限用）
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 !== '血脉');
  const on = list.find(([, w]) => w.使用中);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p.神途 && p.神途.神位);
const isTrueGod = (p) => hasSeat(p) || !!(p && p.神阶 && GOD_LEVEL[p.神阶] >= 100);
const PEAK_TIERS = Object.freeze(['准半神', '半神', '准神']);
// 极限阶位的显示：斗3（及神界、英雄）用原名；斗4 准神叫半步神级、另两层不另标；斗1、斗2 不出现这三个词
function peakLabel(tier, part) {
  if (!PEAK_TIERS.includes(tier)) return null;
  if (part === '斗1' || part === '斗2') return null;
  if (part === '斗4') return tier === '准神' ? '半步神级' : null;
  return tier;
}

// ───────── 称号、下一道坎、精神力境界 ─────────
const TITLES = ['魂士', '魂师', '大魂师', '魂尊', '魂宗', '魂王', '魂帝', '魂圣', '魂斗罗', '封号斗罗'];
function beastTitle(years, fierce) {
  if (!isNum(years)) return '魂兽';
  if (years >= 1e6) return '百万年魂兽';
  if (fierce) return '凶兽';
  if (years >= 1e5) return '十万年魂兽';
  if (years >= 1e4) return '万年魂兽';
  if (years >= 1e3) return '千年魂兽';
  if (years >= 100) return '百年魂兽';
  return '十年魂兽';
}
function titleOf(p, part) {
  const seat = p.神途 && p.神途.神位;
  if (seat && seat.神阶) return seat.神阶;
  if (p.神阶 && GOD_LEVEL[p.神阶]) return p.神阶;
  const L = p.魂力等级;
  if (!isNum(L)) return p.出身 === '魂兽' || isNum(p.修为年限) ? beastTitle(p.修为年限, p.凶兽) : '';
  if (L >= 100 && part === '斗4') return L >= 120 ? '超神' : L >= 110 ? '真神' : '神级';
  if (L >= 99) return part === '斗1' ? '绝世斗罗' : '极限斗罗';
  if (L >= 95) return part === '斗1' ? '巅峰斗罗' : '超级斗罗';
  // 卡在整十级时，已经拿到下一个魂环就算进了下一档（30 级三环＝魂尊）
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p.武魂)) {
    if (!w || w.形态 === '血脉') continue;
    n = Math.max(n, (w.魂环 || []).filter((r) => r && !r.神级).length);
  }
  return n;
}
// 魂核（§27.5）：第一颗斗1、斗2、神界、英雄 90 级，斗3、斗4 70 级；99 级要第二颗。凝成、开裂、受损、封印都算有；只提醒，不拦升级
const CORE_HELD = Object.freeze(['凝成', '开裂', '受损', '封印']);
const coreGate = (part) => (part === '斗3' || part === '斗4' ? 70 : 90);
const coresHeld = (p) => (Array.isArray(p && p.魂核) ? p.魂核.filter((c) => c && CORE_HELD.includes(c.阶段)).length : 0);
const coresNeeded = (level, part) => (!isNum(level) ? 0 : level >= 99 ? 2 : level >= coreGate(part) ? 1 : 0);
function nextHurdle(p, part, isHero) {
  const res = ringHurdle(p, part, isHero);
  const L = p.魂力等级;
  if (!res || !isNum(L) || (p.神途 && p.神途.神位) || (p.神阶 && GOD_LEVEL[p.神阶]) || L > 99) return res;
  // NPC 没记过魂核时当资料不全，不提醒（同魂环）
  if (!isHero && !(Array.isArray(p.魂核) && p.魂核.length)) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => RING_ORD[n] || n;
  // 魂核的话插在“；再往上需……”前面
  const put = (txt) => ({ ...res, 说明: res.说明.includes('；再往上') ? res.说明.replace('；再往上', txt + '；再往上') : res.说明 + txt });
  if (nowNeed > held) {
    const why = held === 0 ? `${coreGate(part)} 级起要有魂核` : '99 级要第二魂核';
    return put(`；缺第${ord(held + 1)}魂核（${why}，现有 ${held} 颗；不拦升级）`);
  }
  const T = res.等级;
  if (isNum(T) && T <= 99 && coresNeeded(T, part) > held) return put(`，并凝第${ord(held + 1)}魂核`);
  return res;
}
function ringHurdle(p, part, isHero) {
  const L = p.魂力等级;
  const peak = part === '斗1' ? '绝世斗罗' : '极限斗罗';
  const seat = p.神途 && p.神途.神位;
  if (!isNum(L)) {
    const y = p.修为年限;
    if (!isNum(y)) return null;
    if (y < 1e5) return { 等级: null, 说明: `十万年天劫 · 尚余${cnNumber(1e5 - y)}年` };
    if (y < 1e6) return { 等级: null, 说明: p.凶兽 ? '下一次天劫 · 迈向百万年' : '十万年天劫已至 · 渡过即为凶兽' };
    return { 等级: null, 说明: '百万年 · 近神' };
  }
  if (seat && part !== '斗4') return { 等级: null, 说明: '已成神 · 神阶晋升随剧情' };
  if (part === '斗4') {
    if (L >= 120) return { 等级: 150, 说明: '神王（推定 150 级以上）' };
    if (L >= 110) return { 等级: 120, 说明: '120 级 · 超神' };
    if (L >= 100) return { 等级: 110, 说明: '110 级 · 真神' };
    if (L >= 99) return { 等级: 100, 说明: '100 级 · 神级（第十阶）' };
  } else if (L >= 99) return { 等级: null, 说明: `99 级 · ${peak}；再往上需继承神位` };
  if (L >= 90) return { 等级: 99, 说明: part === '斗4' ? `99 级 · ${peak}` : `99 级 · ${peak}；再往上需神位` };
  const rings = ringCount(p);
  // 等级已经越过了魂环数撑得住的瓶颈（不硬压，只提醒）。NPC 一个魂环都没记时当资料不全，不提醒。
  const owed = Math.min(9, Math.ceil(L / 10) - 1);
  if (rings < owed && (isHero || rings > 0)) {
    return { 等级: (rings + 1) * 10, 说明: `${L} 级应有 ${owed} 个魂环，现记 ${rings} 个 · 缺第${RING_ORD[rings + 1] || rings + 1}魂环` };
  }
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = T / 10;
  return { 等级: T, 说明: `${T} 级瓶颈 · 需第${RING_ORD[need] || need}魂环` };
}
const SPIRIT_REALMS = ['灵元境', '灵通境', '灵海境', '灵渊境', '灵域境', '神元境'];
function spiritRealm(points, part) {
  if (!isNum(points)) return null;
  const cut = part === '斗4' ? [50, 500, 5000, 20000, 50000] : [100, 500, 5000, 20000, 50000];
  let i = 0;
  while (i < cut.length && points >= cut[i]) i += 1;
  return SPIRIT_REALMS[i];
}

// ───────── 魂环颜色 ─────────
function ringColor(r) {
  if (r.神级) return '神金';
  if (r.凶兽) return '橙金';
  const y = r.年限;
  if (!isNum(y)) return '特殊'; // 血脉魂环等不按年限计的，显示看特殊色
  if (y >= 1e6) return '金';
  if (y >= 1e5) return '红';
  if (y >= 1e4) return '黑';
  if (y >= 1e3) return '紫';
  if (y >= 100) return '黄';
  return '白';
}
const goldLines = (r, color) => (color === '红' && isNum(r.年限) ? Math.floor(r.年限 / 1e5) : 0);

// ───────── 好感 ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, '不共戴天'], [-101, '仇视'], [-51, '敌意'], [-21, '戒备'], [20, '陌路'],
  [50, '友善'], [100, '信任'], [150, '亲近'], [Infinity, '生死之交'],
]);
function affectionStage(v) {
  if (!isNum(v)) return '陌路';
  if (v <= -151) return '不共戴天';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return '生死之交';
}

// ───────── 时层 ─────────
const LAYERS = Object.freeze(['实际历史', '神界', '小世界', '幻境', '虚拟世界']);
const DAMAGE_MODE = Object.freeze({ 实际历史: '真实', 神界: '真实', 小世界: '真实', 幻境: '只扣精神', 虚拟世界: '投影气血' });

// ───────── 真实魂力容量池（ADR 0007）─────────
const SOUL_POOL_PTS = Object.freeze([
  [0, 20], [10, 100], [20, 240], [30, 500], [40, 1000], [50, 2000], [60, 4000],
  [70, 8000], [80, 15000], [90, 30000], [95, 50000], [99, 80000],
  [100, 150000], [108, 280000], [110, 350000], [120, 800000], [135, 1500000], [150, 2500000], [160, 3500000],
]);
function nicePool(n) {
  const v = Math.max(20, n);
  const step = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : v < 200000 ? 1000 : 5000;
  return Math.round(v / step) * step;
}
function maxSoulPower(p, part) {
  let lv = 0;
  if (p && isNum(p.魂力等级)) lv = p.魂力等级;
  else if (p && isNum(p.修为年限)) lv = isNonCombatBeast(p) && p.修为年限 >= 1e5 ? 100 : beastLevel(p.修为年限, p.凶兽);
  const seat = p && p.神途 && p.神途.神位;
  if (seat && part !== '斗4' && GOD_LEVEL[seat.神阶]) lv = Math.max(lv, GOD_LEVEL[seat.神阶]);
  if (!seat && p && part !== '斗4' && GOD_LEVEL[p.神阶]) lv = Math.max(lv, GOD_LEVEL[p.神阶]);
  return nicePool(linInterp(SOUL_POOL_PTS, Math.max(0, lv)));
}

// ───────── 明文三币钱包与币种校验（ADR 0007）─────────
const SOUL_COIN_UNIT = Object.freeze({
  金魂币: 100, 金币: 100, 金: 100,
  银魂币: 10, 银币: 10, 银: 10,
  铜魂币: 1, 铜币: 1, 铜: 1, 魂币: 1, 铜魂币总计: 1,
});
const PART_CURRENCIES = Object.freeze({
  斗3: new Set(['联邦币', '星罗币', '斗灵币']),
  斗4: new Set(['联邦币', '斗罗币', '龙马币']),
  神界: new Set(),
  英雄: new Set(),
});
function parseSoulCoinValue(val, defaultCopper = 100) {
  if (isNum(val)) return val * defaultCopper;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^约/u, '');
  if (!s) return null;
  const segRe = /(-?\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)(?:枚|个)?(金魂币|银魂币|铜魂币|金币|银币|铜币|金|银|铜)/gu;
  let sum = 0, matched = '', m;
  while ((m = segRe.exec(s)) !== null) {
    const n = parseAmount(m[1]);
    if (n == null) return null;
    const u = m[2].startsWith('金') ? 100 : m[2].startsWith('银') ? 10 : 1;
    sum += n * u;
    matched += m[0];
  }
  if (matched && s.replace(segRe, '') === '') return sum;
  const plain = s.replace(/(?:枚|个)?(?:魂币|币)$/u, '');
  const n = parseAmount(plain);
  return n == null ? null : n * defaultCopper;
}
function splitCopper(totalCopper) {
  const c = Math.max(0, Math.round(totalCopper || 0));
  return { 金魂币: Math.floor(c / 100), 银魂币: Math.floor((c % 100) / 10), 铜魂币: c % 10 };
}
function parseModernCoinValue(val) {
  if (isNum(val)) return val;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^约/u, '').replace(/(?:联邦币|星罗币|斗灵币|斗罗币|龙马币|币|元)$/u, '');
  return parseAmount(s);
}
function normalizeWallet(raw, part) {
  if (!isObj(raw)) return {};
  const keys = Object.keys(raw);
  if (!keys.length) return {};
  const hasSoulCoin = keys.some((k) => Object.prototype.hasOwnProperty.call(SOUL_COIN_UNIT, k));
  if (part === '斗1' || part === '斗2' || (!part && hasSoulCoin)) {
    let copper = 0, seen = false;
    for (const [k, v] of Object.entries(raw)) {
      const unit = SOUL_COIN_UNIT[String(k).trim()];
      if (!unit) continue;
      const c = parseSoulCoinValue(v, unit);
      if (c != null) { copper += c; seen = true; }
    }
    return seen ? splitCopper(copper) : { 金魂币: 0, 银魂币: 0, 铜魂币: 0 };
  }
  if (part && Object.prototype.hasOwnProperty.call(PART_CURRENCIES, part)) {
    const allow = PART_CURRENCIES[part];
    if (!allow.size) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k).trim();
      if (!allow.has(key)) continue;
      const n = parseModernCoinValue(v);
      if (n != null) out[key] = Math.max(0, Math.round(n));
    }
    return out;
  }
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = parseModernCoinValue(v);
    if (n != null) out[String(k).trim()] = Math.max(0, Math.round(n));
  }
  return out;
}
/** 从玩家开场想法/背景文字中识别显式初始钱数（如“一开始只有1000铜魂币”“身无分文”“500联邦币”）；未提及时返回 null */
function parseWalletHint(text, part) {
  const s = String(text || '');
  if (!s.trim()) return null;
  if (/身无分文|分文皆无|一文不名|分文未带|兜比脸干净/u.test(s)) {
    if (part === '斗1' || part === '斗2') return { 金魂币: 0, 银魂币: 0, 铜魂币: 0 };
    if (part === '斗3' || part === '斗4') return { 联邦币: 0 };
    return {};
  }
  if (part === '斗1' || part === '斗2') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(?:枚|个)?\s*(金魂币|银魂币|铜魂币|金币|银币|铜币)/gu;
    let copper = 0, hit = false, m;
    while ((m = re.exec(s)) !== null) {
      const n = parseAmount(m[1]);
      if (n == null) continue;
      const u = m[2].startsWith('金') ? 100 : m[2].startsWith('银') ? 10 : 1;
      copper += n * u;
      hit = true;
    }
    return hit ? splitCopper(copper) : null;
  }
  if (part === '斗3' || part === '斗4') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(联邦币|星罗币|斗灵币|斗罗币|龙马币)/gu;
    const out = {};
    let hit = false, m;
    const allow = PART_CURRENCIES[part];
    while ((m = re.exec(s)) !== null) {
      if (!allow.has(m[2])) continue;
      const n = parseAmount(m[1]);
      if (n == null) continue;
      out[m[2]] = (out[m[2]] || 0) + Math.max(0, Math.round(n));
      hit = true;
    }
    return hit ? out : null;
  }
  return null;
}

/* 斗罗变量 · 3.1.0 全维度综合战力与真战斗 2d10 对抗骰引擎（纯函数，不碰 DOM / z / 宿主）
 * 依赖（同一作用域）：共用/规则.js；宗门血脉加载后可读 bloodTier / bloodLine / BLOOD_TIERS。
 * 设计依据：ADR 0016、ADR 0018（全维度乘算战力、五槽同源统合血脉、凡神平滑收敛与纯交战 2d10 对抗骰参考）。
 */

// ───────── 1. 基准修为战力标尺与双向折算 ─────────
// 裸装 + 同级标准最佳配环下的修为基准锚点（对数线性插值，严格单调递增）
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// 99 级极限斗罗三阶基准（准半神 9,000万 / 半神 1.5亿 / 准神 2.6亿；神元境再拔高 18%）
const PEAK_BASE_POWER = Object.freeze({ 准半神: 90000000, 半神: 150000000, 准神: 260000000 });

// 神位神阶基准（斗1–斗3 及神界/英雄；斗4 100+ 级与神阶取高）
const GOD_BASE_POWER = Object.freeze({
  神官: 90000000,
  三级神: 800000000,
  二级神: 3000000000,
  一级神: 12000000000,
  准神王: 50000000000,
  神王: 200000000000,
});

// 魂兽与凶兽修为年限基准（已内含该年限魂兽常规体魄与本族基础血脉；帝天 80 万年常态约 3.8 亿）
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

// 对数空间的线性插值（y 取对数，保证指数曲线平滑）
function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

// x 与 y 均取对数插值（用于魂兽年限）
function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** 任意修为参考等级（0–160）对应的标准基准战力 */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** 由战力数值反推连续参考阶数（0–160，保留 1 位小数；供折算境界、宗门实力与旧成就条件无损映射） */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      // 99 级（9000万）与 100 级神级（8亿）之间是准神/高阶凶兽战力带（映射为 99.0–99.9，满 8 亿才算破百入神级）
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** 战力大数字可读化：850 / 3,200 / 12.5万 / 1,850万 / 3.80亿 / 2,000亿 */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('en-US');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('en-US') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + '万';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('en-US') : wy.toFixed(1).replace(/\.0$/, '')) + '万亿';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('en-US') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + '亿';
}

/** 战力数值 → 直观折算境界评语（只读辅助显示，不参与判定） */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return '凡俗未入流';
  const p1 = part === '斗1';
  if (power >= 150000000000) return '神王境战力';
  if (power >= 40000000000) return part === '斗4' ? '约当准神王（135级+）' : '半步神王战力';
  if (power >= 9500000000) return part === '斗4' ? '约当超神级（120级+）' : '约当一级神祇';
  if (power >= 2400000000) return part === '斗4' ? '约当真神级（110级+）' : '约当二级神祇';
  if (power >= 720000000) return part === '斗4' ? '约当神级（100级+）' : '约当三级神祇';
  if (power >= 450000000) return '半步真神极境';
  if (power >= 230000000) return part === '斗4' ? '约当半步神级' : '约当99级准神';
  if (power >= 135000000) return p1 ? '约当99级绝世斗罗高段' : '约当99级半神';
  if (power >= 80000000) return p1 ? '约当99级绝世斗罗' : '约当99级极限斗罗';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `约当 ${lv} 级${p1 ? '巅峰斗罗' : '超级斗罗'}`;
  if (lv >= 91) return `约当 ${lv} 级封号斗罗`;
  if (lv === 90) return '约当 90 级准封号';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['魂士', '魂师', '大魂师', '魂尊', '魂宗', '魂王', '魂帝', '魂圣', '魂斗罗'];
  return `约当 ${lv} 级${titles[idx]}`;
}

/** 魂兽修为年限 → 基准战力 */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. 三大乘区全维度战力拆解与凡神平滑收敛 ─────────
// 温和递减压缩：防止极端叠加失控，同时保留高配神脉断层优势
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// 凡神平滑收敛：凡间中低阶（≤75级）神脉与越限魂环全额释放跨大阶潜力；高阶凡俗至百级神阶后基准已内含神躯与神环质变，超额配置增幅平滑收窄防破神王线
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  废: -0.30, 普通: 0, 优秀: 0.12, 顶级: 0.30, 神级: 0.80, 超神级: 1.65,
});
// 双生/三生次强非血脉武魂品质阶梯（ADR 0020）：消除“顶级+超神”与“废+超神”同分断层
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  废: 0, 普通: 0, 优秀: 0.04, 顶级: 0.08, 神级: 0.15, 超神级: 0.22,
});
// 极致属性本源乘区（ADR 0020）：非战斗生活类折半、多极致强递减封顶、按最高武魂品质本源重叠折算
const NON_COMBAT_ULT_ATTR_RE = /^(?:食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/u;
const ULT_QUALITY_FACTOR = Object.freeze({
  废: 1.0, 普通: 1.0, 优秀: 1.0, 顶级: 1.0, 神级: 0.60, 超神级: 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^极致(?:之)?/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p.武魂)) {
    for (const a of (w && w.属性) || []) {
      if (!a || !a.极致 || !a.名称) continue;
      const name = normalizeAttrName(a.名称);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  凡血: 0.06, 灵血: 0.14, 真灵: 0.35, 帝皇: 1.05, 至尊: 3.10, 太初: 5.20,
});
// 血脉气血魂环阶梯威能（如金龙王十八封每两封一环：前4环各+12%，5-7环各+20%，8-9环各+28%）
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
// 魂兽本体基准已含自身年限对应的常规血脉，仅超出年限预期的上位血脉计额外本源增幅
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /战力|交战|对敌|杀伐|破防|攻伐|强攻|暴击|锋芒|霸体|不败|越阶|越级|死战|血战|神威|剑意|枪意|拳意|锤意|无敌|护体|减伤|压制对手/u;
const LUCK_COMBAT_TIER = Object.freeze({ 白: 0.03, 黄: 0.06, 紫: 0.10, 红: 0.16, 金: 0.25, 彩: 0.38, 厄: -0.08, 绝: -0.12 });

// 标准最佳配环各环参考年限（两黄两紫五黑）
const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ 躯干: 1.5, 外附: 1.35, 头: 1.3, 右臂: 1.1, 左臂: 1.0, 左腿: 0.9, 右腿: 0.9 });
const CORE_FORM_GAIN = Object.freeze({ 魂核: 0.12, 精神魂核: 0.14, 同位共振: 0.18, 阴阳互补: 0.24, 龙核: 0.26, 三魂核: 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ 初成: 0.04, 小成: 0.08, 大成: 0.14, 圆满: 0.22 });

// 斗铠 1–6 字穿戴乘数（在宿主修为阶数上平滑衰减：低阶跨大阶，高阶稳步增幅且不虚胖）
const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ 白: 300, 黄: 3500, 紫: 25000, 黑: 250000, 红: 2500000 });
const ARTIFACT_SUPER_RE = /龙神枪|龙神战甲|升龙柱|海神三叉戟|三叉戟|修罗剑|修罗魔剑|修罗血剑|黄金龙枪|白银龙枪|银龙枪|天圣裂渊戟|龙神核心|龙神之心|永恒之眼|三界审判之剑|混沌之剑|恨地无环|审判天平|超神器/u;
const ARTIFACT_HALF_RE = /半神器|伪神器|神器雏形|残片|仿品/u;
const ARTIFACT_GAIN = Object.freeze({ 半神器: 0.25, 神器: 0.75, 超神器: 1.85 });

const FUSION_SUPER_RE = /龙神变|九彩神龙|双神龙变|神王融合/u;
const FUSION_GOD_RE = /双神共存|复活之光|璀璨中的凋零|黄金之路|极冻中的炽烈|天帝之锤|紫金蝶龙变|冰霜中的独舞|女神蝶/u;
const FUSION_TOP_RE = /幽冥白虎|妖魅|冰雪飘零|黄金圣龙|天罗地网/u;
const FUSION_TIER_MUL = Object.freeze({ 普通: 1.8, 顶级: 2.8, 神级: 4.5, 超神级: 8.0 });

// 一次性杀器：定装魂导炮弹（1–12级）单发威能峰值 & 绝世唐门暗器表
const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { 名: '观音有泪', 匹配: /观音有泪/u, 峰值: 450000000, 法则破防: true, 耗空魂力: true, 需四绝: true, 说明: '无视防御一点穿透，命中可跨阶重创真神（受神躯不死性约束不秒满血真神），用后魂力归零' },
  { 名: '佛怒唐莲', 匹配: /佛怒唐莲/u, 峰值: 35000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '唐门绝顶机括范围轰炸，足以重创或轰杀寻常封号斗罗' },
  { 名: '菩提血', 匹配: /菩提血/u, 峰值: 22000000, 法则破防: true, 耗空魂力: false, 需四绝: true, 说明: '凝血化晶破防奇袭' },
  { 名: '阎王帖', 匹配: /阎王帖/u, 峰值: 12000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '极致剧毒附骨针，无护体神光或极致净化者中则重创' },
  { 名: '暴雨梨花针', 匹配: /暴雨梨花针/u, 峰值: 9000000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '二十七枚连珠攒射破护体罡气' },
  { 名: '孔雀翎', 匹配: /孔雀翎/u, 峰值: 1800000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '三百六十五枚扇面暗器覆盖中低阶强者' },
  { 名: '子母追魂夺命胆', 匹配: /追魂夺命胆/u, 峰值: 450000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '毒雾双球奇袭' },
  { 名: '诸葛神弩', 匹配: /诸葛神弩/u, 峰值: 35000, 法则破防: false, 耗空魂力: false, 需四绝: false, 说明: '机括劲弩齐射威胁魂宗以下' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === '半神器' || rawTier === '神器' || rawTier === '超神器') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return '超神器';
  if (ARTIFACT_HALF_RE.test(text)) return '半神器';
  return '神器';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === '普通' || rawTier === '顶级' || rawTier === '神级' || rawTier === '超神级') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return '超神级';
  if (FUSION_GOD_RE.test(text)) return '神级';
  if (FUSION_TOP_RE.test(text)) return '顶级';
  return '普通';
}

/** 生命大层次编号：斗4 以前 0=凡俗, 1=持神位真神, 2=神王；斗4 0=非神, 1=神级, 2=真神, 3=超神, 4=神王 */
function lifeTierOf(p, part) {
  const seat = p && p.神途 && p.神途.神位;
  const rank = (seat && seat.神阶) || (p && p.神阶) || '';
  const L = p && isNum(p.魂力等级) ? p.魂力等级 : 0;
  if (part === '斗4') {
    if (rank === '神王' || L >= 150) return 4;
    if (rank === '准神王' || rank === '一级神' || L >= 120) return 3;
    if (rank === '二级神' || L >= 110) return 2;
    if (rank === '三级神' || L >= 100) return 1;
    return 0;
  }
  if (rank === '神王') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** 计算人物修为基准战力（尚未乘三大配置乘区） */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p.魂力等级) && isNum(p.修为年限);
  if (isNum(p.魂力等级)) {
    base = basePowerAtLv(p.魂力等级);
    if (p.魂力等级 === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p.极限阶位]) base = Math.max(base, PEAK_BASE_POWER[p.极限阶位]);
      const sp = p.精神力 || {};
      if (!sp.神识 && spiritRealm(sp.点数, part) === '神元境') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p.修为年限, p.凶兽);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p.神途 && p.神途.神位;
  if (seat && GOD_BASE_POWER[seat.神阶]) base = Math.max(base, GOD_BASE_POWER[seat.神阶]);
  if (!seat && p.神阶 && GOD_BASE_POWER[p.神阶]) base = Math.max(base, GOD_BASE_POWER[p.神阶]);
  // 斗4 无神位野神同阶底蕴弱于持神位正神约 25%
  if (part === '斗4' && p.神途 && p.神途.野神 && !seat && isNum(p.魂力等级) && p.魂力等级 >= 100) {
    base = Math.round(base * 0.75);
  }
  return Math.max(8, Math.round(base));
}

/** 计算乘区一：天赋本源区（武魂子乘区 × 血脉气运子乘区；支持血脉形态超神武魂、幼年期渐进释放、五槽跨系血脉与凡神收敛） */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const souls = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 !== '血脉');
  const bloodRings = entriesOf(p && p.武魂).filter(([, w]) => w && w.形态 === '血脉');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    // 遍历全部武魂（含非血脉多武魂与血脉形态武魂），恒取最高品质（ADR 0020）
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw.品质;
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`${bestQuality}武魂 ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1].品质] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1].品质] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1].品质 : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`${souls.length >= 3 ? '三生' : '双生'}武魂底蕴 +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`武魂气血双修 +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join('、') + (ult.names.length > 3 ? `等${ult.names.length}项` : '');
      details.push(`极致属性（${label}） +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p.先天魂力) && p.先天魂力 >= 10) {
    const inn = p.先天魂力 >= 20 ? 0.12 : 0.05;
    soulSum += inn;
  }

  // 五槽血脉（主血脉全额，其余跨系次脉按 48% 叠加；同源龙神统合已在 finishBloods 去重；觉醒层渐进释放防幼年爆表）
  let sealRings = 0;
  const bList = entriesOf(p && p.血脉).map(([bn, b]) => {
    const pur = clampN(isNum(b && b.浓度) ? b.浓度 : 60, 0, 100);
    const tier = (b && b.品阶) || (typeof bloodTier === 'function' && b ? bloodTier(b.源位, pur) : '凡血');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b.觉醒上限) && b.觉醒上限 > 0 ? b.觉醒上限 : 9);
    const wake = clampN(isNum(b && b.觉醒层) ? b.觉醒层 : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p.修为年限, p.凶兽));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn}（${bList[0].tier}${subCnt > 0 ? `＋${subCnt}次脉` : ''}）+${Math.round(bg * 100)}%`);
    }
  }

  // 金龙王/血脉气血魂环威能（显式气血魂环数与十八封破封环数取高，不重算也不漏算）
  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw.魂环) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`气血魂环×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  // 战斗相关气运词条（仅主角有，受控上限）
  if (p && p.气运 && isObj(p.气运.词条)) {
    let lg = 0;
    for (const [, e] of entriesOf(p.气运.词条)) {
      if (!e || e.状态 !== '生效') continue;
      if (e.品阶 === '厄' || e.品阶 === '绝') {
        if (/虚弱|重伤|反噬|体弱|折损/u.test(e.代价 || e.效果 || '')) lg += LUCK_COMBAT_TIER[e.品阶] || -0.08;
      } else if (e.类别 === '体质' || e.类别 === '血脉' || LUCK_COMBAT_RE.test(e.效果 || '')) {
        lg += LUCK_COMBAT_TIER[e.品阶] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`气运命格 ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r.神级) { rg += 0.24; return; }
    const y = isNum(r.年限) ? r.年限 : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r.凶兽 || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) {
        rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      } else {
        rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
      }
    }
  });
  return rg;
}

/** 计算乘区二：修为构筑区（主武魂与双生副武魂魂环年限偏离［未填环NPC按标准配环兜底］、六部位+外附魂骨、魂核形态、有意识魂灵、精神力越阶、功法与自创魂技） */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.魂力等级) && isNum(p && p.修为年限);
  const souls = entriesOf(p && p.武魂).filter(([, sw]) => sw && sw.形态 !== '血脉');

  // 2.1 魂环配置偏离（常态战力脱离“使用中”切换：取有环武魂中配置分最高者全额 + 其余副武魂正向魂环按 50% 协同；ADR 0020）
  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw.魂环) && sw.魂环.length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw.魂环), q: SOUL_QUALITY_GAIN[sw.品质] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw.魂环.length - a.sw.魂环.length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`魂环配置${subRg >= 0.05 ? '（含副武魂环）' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  // 2.2 魂骨总成（躯干 > 外附 > 头 > 右臂 > 左臂 > 双腿 + 六件套共鸣）
  const bones = entriesOf(p && p.魂骨);
  if (bones.length) {
    let bg = 0, mainSlots = 0;
    for (const [slot, b] of bones) {
      if (!b) continue;
      const wt = BONE_SLOT_WEIGHT[slot] || 1.0;
      if (slot !== '外附' && BONE_SLOT_WEIGHT[slot]) mainSlots += 1;
      const y = isNum(b.年限) ? b.年限 : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    if (mainSlots >= 6) bg += 0.30; // 全身六魂骨共鸣
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`魂骨×${bones.length}${mainSlots >= 6 ? '（满套共鸣）' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  // 2.3 魂核形态（开裂/受损/封印反扣；高阶凶兽基准已含 1 颗本命兽核）
  const cores = Array.isArray(p && p.魂核) ? p.魂核 : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      if (c.阶段 === '凝成') cg += CORE_FORM_GAIN[c.形态] || 0.12;
      else if (c.阶段 === '雏形') cg += 0.04;
      else if (c.阶段 === '开裂') cg -= 0.16;
      else if (c.阶段 === '受损') cg -= 0.10;
      else if (c.阶段 === '封印') cg -= 0.06;
    }
    if (isBeastOnly && p.修为年限 >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`魂核×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  // 2.4 有意识高阶魂灵助战
  let spg = 0;
  for (const [, sw] of entriesOf(p && p.武魂)) {
    for (const [, sp] of entriesOf(sw && sw.魂灵)) {
      if (!sp || sp.状态 !== '正常' || sp.有意识 === false) continue;
      const y = isNum(sp.年限) ? sp.年限 : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp.凶兽 || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`魂灵协同 +${Math.round(spg * 100)}%`);
  }

  // 2.5 精神力境界越阶与提前修出神识
  const sp = (p && p.精神力) || {};
  const L = isNum(p && p.魂力等级) ? p.魂力等级 : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p.修为年限, p.凶兽))) : 0;
  if (sp.神识 && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('凡身修出神识 +45%');
  } else if (isNum(sp.点数) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp.点数, part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`精神越阶（${SPIRIT_REALMS[curRealm]}）+${Math.round(sg * 100)}%`);
    }
  }

  // 2.6 功法与自创魂技（取最高前 3 招熟练度 + 运转功法）
  let artG = 0;
  for (const [, a] of entriesOf(p && p.功法)) {
    if (!a || (a.功法标签 && a.功法标签.运转中 === false)) continue;
    const txt = `${a.熟练度 || ''} ${a.层数 || ''}`;
    if (/圆满|浩瀚|大成|入微|第九|第八|第七|极境/u.test(txt)) artG += 0.08;
    else if (/精通|小成|第六|第五|第四|芥子/u.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p.自创魂技).map(([, m]) => {
    const prof = String((m && m.熟练度) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`功法与自创绝学 +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** 穿戴斗铠独立乘数（含字数衰减、核心部件与契合度） */
function calcArmorMul(armor, refLv) {
  if (!armor || armor.状态 !== '穿戴中') return 1;
  const w = clampN(Math.round(Number(armor.字数) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /核心/u.test(armor.形态 || '') ? 0.6 : 1;
  const fitK = isNum(armor.契合度) ? clampN(0.5 + 0.5 * (clampN(armor.契合度, 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

/** 整理枚举化与自动生效状态（封死 AI 手写 +999 超模加成） */
const MANUAL_BUFF_MAP = Object.freeze({
  小幅增幅: 0.15, 辅助增幅: 0.30, 秘法爆发: 0.35, 炸环死战: 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  小幅受制: 0.15, 重创受制: 0.35, 法则封禁: 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e.自动) return 0;
  const label = `${name || ''} ${e.档位 || ''} ${e.来源 || ''}`;
  if (e.类型 === '限制') {
    if (e.档位 && MANUAL_DEBUFF_MAP[e.档位]) return -MANUAL_DEBUFF_MAP[e.档位];
    if (/封禁|封印|禁锢/u.test(label)) return -0.55;
    if (/重伤|重创|反噬/u.test(label)) return -0.35;
    const raw = Math.abs(Number(e.数值) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (e.类型 === '加成') {
    if (/炸环/u.test(label)) return 0.75;
    if (e.档位 && MANUAL_BUFF_MAP[e.档位]) return Math.min(0.35, MANUAL_BUFF_MAP[e.档位]);
    const raw = Number(e.数值) || 0;
    // 旧式写 +5/+10 转为温和比例，严禁超过 +35%
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** 计算单人完整战力面板（常态战力、实战战力、折算境界、乘区拆解与超神器凡人负荷；双人融合技在 finishRoot 二次合算） */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p.魂力等级) ? p.魂力等级 : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  // 乘区三：临场武装与状态折损
  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p.装备) || {};

  // 武魂真身展开
  for (const [wn, w] of entriesOf(p && p.武魂)) {
    if (w && w.武魂真身 === '展开中') {
      const avatarG = w.品质 === '超神级' ? 0.48 : w.品质 === '神级' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`${wn}真身展开 +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  // 领域展开
  for (const [dn, d] of entriesOf(p && p.领域)) {
    if (!d || d.状态 !== '展开中') continue;
    const pct = clampN(Number(d.加成百分比) || 0, 0, 200);
    const dg = (d.层次 === '神级' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn}展开 +${Math.round(dg * 100)}%`);
  }

  // 斗铠与机甲（支持双甲流协同）
  if (g.斗铠 && g.斗铠.状态 === '穿戴中') {
    armorMul = calcArmorMul(g.斗铠, refLv);
    if (armorMul > 1.01) details.push(`穿戴${cnSmall(g.斗铠.字数)}字斗铠 ×${armorMul.toFixed(2)}`);
  }
  if (g.机甲 && /驾驶|出战|启动|启用|作战/u.test(g.机甲.状态 || '')) {
    mechFloor = MECH_POWER_FLOOR[g.机甲.颜色] || 0;
  }

  // 神器与超神器（主武器全额 + 其余已装备神器/超神器最多 2 件各按 32% 计协同威能；龙神枪统合黄金/白银双枪不重算）
  const rawArts = entriesOf(p && p.神途 && p.神途.神器).filter(([, art]) => art && art.装备中 !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /龙神枪/u.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /黄金龙枪|白银龙枪|银龙枪/u.test(an) && !/龙神枪/u.test(an)) continue;
    const tier = inferArtifactTier(an, art.品级, art.说明);
    const aff = clampN(isNum(art.亲和度) ? art.亲和度 : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /龙神枪|三界审判之剑/u.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === '超神器' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? `（协同${extraArts.map((x) => x.an).join('、')}）` : '';
    details.push(`手持${bestArt.tier}「${bestArt.an}」${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === '超神器' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = { 神器: bestArt.an, 亲和度: bestArt.aff, 每轮扣气血: hpCost, 说明: `凡身低亲和（${bestArt.aff}%）强催超神器，每回合反噬气血约 ${hpCost}%` };
    }
  }

  // 手写临场生效状态（严格受控）
  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p.生效状态)) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18; // 双甲流协同
    else combat = Math.max(combat, mechFloor);
  }

  // 伤势、气血、魂力枯竭与受限折损
  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p.资源) || {};
  const hp = isNum(res.投影气血) ? res.投影气血 : isNum(res.气血) ? res.气血 : 100;
  const wounds = Array.isArray(p && p.伤势) ? p.伤势.join(' ') : '';
  if (hp <= 0 || /濒死/u.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /重伤|经脉寸断|本源重创/u.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res.魂力) && res.魂力 <= 0) {
    penaltyMul *= 0.24; // 魂力枯竭无法动用魂技与领域
    details.push('魂力枯竭 ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    常态: normal,
    实战: combat,
    常态文本: fmtPower(normal),
    实战文本: fmtPower(combat),
    折算阶数: realmLvOfPower(combat),
    折算境界: realmTextOfPower(combat, part),
    乘区: {
      基准: base,
      本源: mOrigin,
      构筑: mBuild,
      状态: Math.round((combat / Math.max(1, normal)) * 100) / 100,
      明细: details.slice(0, 8),
    },
    超神器负荷: superBacklash,
  };
}

/** 武魂融合技施展合算：双人（或自体双神王血脉）合并实战战力 × 融合倍率（如九彩神龙变直入百亿级） */
function applyActiveFusions(root, part) {
  if (!root || !root.主角) return;
  const allPeople = { [root.主角.姓名 || '主角']: root.主角, ...(root.人物 || {}) };
  const applyOne = (who) => {
    if (!who || !who.战力) return;
    for (const [fn, fu] of entriesOf(who.融合技)) {
      if (!fu || fu.状态 !== '施展中') continue;
      const tier = inferFusionTier(fn, fu.品级, fu.效果);
      const fit = clampN(isNum(fu.契合度) ? fu.契合度 : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu.搭档) ? fu.搭档 : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && partner.战力) partnerSum += partner.战力.实战;
      }
      const fused = partnerSum > 0
        ? Math.round((who.战力.实战 + partnerSum) * mul)
        : Math.round(who.战力.实战 * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > who.战力.实战) {
        who.战力.实战 = fused;
        who.战力.实战文本 = fmtPower(fused);
        who.战力.折算阶数 = realmLvOfPower(fused);
        who.战力.折算境界 = realmTextOfPower(fused, part);
        who.战力.乘区.状态 = Math.round((fused / Math.max(1, who.战力.常态)) * 100) / 100;
        who.战力.乘区.明细 = [`${partnerSum > 0 ? '武魂融合技' : '自体武魂融合'}「${fn}」（${tier}·×${shownMul.toFixed(1)}）`, ...who.战力.乘区.明细].slice(0, 8);
      }
      break;
    }
  };
  applyOne(root.主角);
  for (const [, npc] of entriesOf(root.人物)) applyOne(npc);
}

// ───────── 3. 战力比值对比与 2d10 对抗骰检定引擎 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let 局面;
  if (ratio >= 30) 局面 = '绝对碾压';
  else if (ratio >= 10) 局面 = '碾压';
  else if (ratio >= 3.2) 局面 = '稳压';
  else if (ratio >= 1.5) 局面 = '占优';
  else if (ratio > 0.66) 局面 = '旗鼓相当';
  else if (ratio > 0.31) 局面 = '略处下风';
  else if (ratio > 0.10) 局面 = '遭敌压制';
  else if (ratio > 0.033) 局面 = '遭敌碾压';
  else 局面 = '绝境天堑';

  const 强方 = ratio > 1.25 ? '主角' : ratio < 0.8 ? '对方' : '相当';
  const 脱身模式 = deltaP <= -12;
  const invText = ratio >= 1 ? `主角实战约为对方的 ${fmtRatio}` : `对方实战约为主角的 ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} 倍`;
  return {
    倍率: Math.round(ratio * 100) / 100,
    倍率文本: fmtRatio,
    局面,
    强方,
    骰点修正: deltaP,
    脱身模式,
    说明: `${invText}（对抗骰战力修正 ${deltaP >= 0 ? '+' + deltaP : deltaP}）`,
  };
}

// 属性克制与极致属性压制（纯代码核查，不靠 AI 自报）
const COUNTER_PAIRS = Object.freeze([
  [/光明|神圣|太阳|圣光/u, /黑暗|邪恶|死灵|怨灵|深渊|鬼/u],
  [/冰|寒|雪/u, /火|炎|炽/u],
  [/至阳|纯阳|烈阳/u, /至阴|极阴|幽冥/u],
  [/生命|创生/u, /死亡|寂灭|毁灭/u],
  [/雷|雷霆|天雷/u, /邪|阴魂|死灵/u],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p.武魂)) {
    for (const a of (w && w.属性) || []) {
      if (!a || !a.名称) continue;
      const name = normalizeAttrName(a.名称);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a.极致 && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  // 极致属性对同属性非极致压制 (+2 / -2)
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`极致之${u}压制同属性 +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`受敌极致之${u}压制 -2`); break; }
  }
  // 属性相克（极致克普通得 +2，普通互克不白赚除非单向高纯度）
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('极致属性克制 +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('遭敌极致属性克制 -2'); break; }
  }
  // 基础极致压制（ADR 0020）：未命中同名/克制对时，战斗/元素/法则类极致面对无任何极致对手获 +1 / -1
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`极致之${haCombat[0]}压制常规对手 +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`受敌极致之${faCombat[0]}压制 -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

/** 检查主角是否满足唐门四绝（观音有泪满威能前置） */
function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero.功法) || {}).join(' ');
  let hit = 0;
  for (const re of [/玄天功/u, /紫极魔瞳/u, /鬼影迷踪/u, /玄玉手|控鹤擒龙/u]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

/** 识别主角本轮是否可用并动用了定装炮弹或绝世暗器（必须核验库存真实存在！） */
function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat.主角) || {};
  const shells = (h.装备 && h.装备.定装炮弹) || {};
  const bag = (stat && stat.行囊) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  // 1. 先核对定装魂导炮弹库存
  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh.数量 > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh.等级) || 1), 1, 12);
      return {
        类别: '定装炮弹', 名称: sn, 等级: lv, 峰值: SHELL_PEAK_POWER[lv] || 1000,
        法则破防: lv >= 12, 耗空魂力: false, 库存路径: '定装炮弹', 说明: `${lv}级定装魂导炮弹单发峰值 ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  // 2. 再核对行囊里的唐门绝世暗器/一次性重宝
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw.匹配.test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it.数量 > 0 && hw.匹配.test(bn));
    if (!bagHit) continue;
    let peak = hw.峰值;
    let canPierce = hw.法则破防;
    if (hw.需四绝 && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      类别: '绝世暗器', 名称: bagHit[0], 峰值: peak, 法则破防: canPierce, 耗空魂力: hw.耗空魂力,
      库存路径: '行囊', 说明: hw.说明 + (hw.需四绝 && !canPierce ? '（未修成唐门四绝，未能触发无视防御极境）' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ 主场大优: 2, 小有地利: 1, 中立: 0, 地形不利: -1, 绝地受制: -2 });
const INIT_MOD = Object.freeze({ 偷袭得手: 2, 抢占先机: 1, 正常交锋: 0, 仓促遇袭: -2, 中伏受制: -3 });
const FOE_STATE_MOD = Object.freeze({ 正常: 0, 轻敌大意: 2, 分心受制: 2, 死战狂暴: -1 });
const TACTIC_META = Object.freeze({
  常规交锋: { mod: 0, atkScale: 1, defScale: 1, label: '常规交锋' },
  全力强攻: { mod: 1, atkScale: 1.25, defScale: 1.25, label: '全力强攻（敌我伤损放大，魂力消耗加倍）' },
  游斗蓄势: { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: '游斗蓄势（本回合伤损减半，下回合蓄势 +2）' },
  死守硬抗: { mod: 1, atkScale: 0.2, defScale: 0.45, label: '死守硬抗（放弃强攻，大幅压低自身伤损）' },
  底牌杀器: { mod: 1, atkScale: 1.35, defScale: 1.1, label: '底牌杀器（倾力一击）' },
  强行突围: { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: '强行突围（专掷脱离战场检定）' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** 真随机生成《本轮对抗骰检定》（仅在交战中或主动下达战术时提供 2d10 交锋档位与伤损参考，无防口胡硬回滚） */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat.时空 && stat.时空.当前部) || '斗1';
  const H = (stat && stat.主角) || {};
  const B = (stat && stat.战斗) || {};
  const heroP = (H.战力 && H.战力.实战) || calcPersonPower(H, part).实战;

  // 确定主目标对手（仅从 战斗.对手 或明确指定的 战斗.战术.目标 取，绝不扫聊天关键词猜敌）
  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B.对手);
  if (oppEntries.length) {
    const picked = (B.战术 && B.战术.目标 && B.对手[B.战术.目标]) ? [B.战术.目标, B.对手[B.战术.目标]]
      : oppEntries.slice().sort((a, b) => ((b[1].战力 && b[1].战力.实战) || 0) - ((a[1].战力 && a[1].战力.实战) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj.档案 && stat.人物 ? stat.人物[oppObj.档案] : null;
  } else if (B.战术 && B.战术.目标 && stat && stat.人物 && stat.人物[B.战术.目标]) {
    oppName = B.战术.目标;
    linkedNpc = stat.人物[oppName];
  } else if (opts.ambushNpc && stat && stat.人物 && stat.人物[opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat.人物[oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj.战力 && oppObj.战力.实战)
    || (linkedNpc && linkedNpc.战力 && linkedNpc.战力.实战)
    || calcPersonPower(foeProfile, part).实战;
  const manualKiller = !!(B.战术 && B.战术.指令 === '底牌杀器');

  // 碾压低两阶以上的对手（>= 50 倍且非神级对手）：免掷骰直接给出摧枯拉朽参考
  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      模式: '碾压清场',
      回合: (Number(B.回合) || 0) + 1,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: heroP,
      敌方战力: foeP,
      倍率文本: comparePower(heroP, foeP).倍率文本,
      战术: '碾压出手',
      我方骰: null,
      敌方骰: null,
      修正明细: [`实战战力碾压超 50 倍（${fmtPower(heroP)} vs ${fmtPower(foeP)}），免检定一合制敌`],
      净胜点: 20,
      档位: '摧枯拉朽',
      敌方扣血: [50, 100],
      我方扣血: [0, 0],
      使用杀器: null,
      主动杀器: false,
    };
  }

  const tacKey = (B.战术 && TACTIC_META[B.战术.指令]) ? B.战术.指令 : (opts.forceEscape ? '强行突围' : '常规交锋');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B.战术 && B.战术.杀器, userText);
  const effHeroP = weapon ? Math.max(heroP, weapon.峰值) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  // 1. 战力对数修正 ΔP
  mods.push(`战力比 ${cmp.倍率文本}（ΔP ${cmp.骰点修正 >= 0 ? '+' + cmp.骰点修正 : cmp.骰点修正}）`);
  if (weapon) mods.push(`动用${weapon.类别}「${weapon.名称}」（峰值 ${fmtPower(weapon.峰值)}）`);

  // 2. 脚本确定性态势：血脉压制/威压、属性/极致克制、参战人数围攻、做减求空空度、游斗蓄势、战术修正
  const press = oppObj && oppObj.血脉压制;
  if (press && press.方向) {
    const pm = press.威压 ? 1 : Math.min(3, Math.max(1, press.阶差 || 1));
    if (press.方向 === '我压彼') { myMod += pm; mods.push(`血脉${press.威压 ? '威压' : '压制'} +${pm}`); }
    else { myMod -= pm; mods.push(`受敌血脉${press.威压 ? '威压' : '压制'} -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B.我方) ? B.我方.filter((n) => n && n !== H.姓名).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`我方${allyCnt}打${foeCnt}合击 +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`以${allyCnt}敌${foeCnt}受围 -${m}`); }

  if (stat && stat.叙事核心 && stat.叙事核心.核心 === '做减求空' && isNum(stat.叙事核心.空度) && stat.叙事核心.空度 >= 25) {
    const km = Math.min(3, Math.floor(stat.叙事核心.空度 / 30));
    if (km > 0) { myMod += km; mods.push(`做减求空·澄明破绽 +${km}`); }
  }
  if (isNum(B.蓄势) && B.蓄势 > 0) {
    const poise = clampN(B.蓄势, 0, 4);
    myMod += poise;
    mods.push(`上回合游斗蓄势 +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  // 3. 受控剧情态势枚举（先手仅第 1 回合有效）
  const sit = B.态势 || {};
  const roundNo = (Number(B.回合) || 0) + 1;
  const terM = TERRAIN_MOD[sit.地利] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`地利·${sit.地利} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit.先手] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`首合先手·${sit.先手} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit.敌方状态] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`敌方${sit.敌方状态} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  // 分支 A：法则破防绝世暗器（如观音有泪奇袭一级神千仞雪）
  if (weapon && weapon.法则破防 && cmp.骰点修正 <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H.精神力 && H.精神力.境界) || '');
    const eyeMod = (H.精神力 && H.精神力.神识 ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit.敌方状态] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`法则破防穿透检定（精神瞳术修正 +${eyeMod} vs 敌护体警觉 +${foeGuard}）`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      模式: '法则破防',
      回合: roundNo,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: heroP,
      敌方战力: foeP,
      倍率文本: cmp.倍率文本,
      战术: `${tacKey}·${weapon.名称}`,
      我方骰: myRoll,
      敌方骰: foeRoll,
      修正明细: mods,
      净胜点: pierceNet,
      档位: hit ? '破防重创' : '破防偏斜',
      敌方扣血: hit ? [15, 32] : [0, 5],
      敌方最低气血: foeIsGod ? 50 : 1,
      我方扣血: hit ? [0, 20] : [15, 45],
      使用杀器: weapon,
      主动杀器: manualKiller,
      下轮蓄势: 0,
    };
  }

  // 分支 B：强行突围 或 战力悬殊超 30 倍（净差距 <= -12）→ 转为「生机/脱身检定」
  const totalAdv = cmp.骰点修正 + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /敏攻|空间|飞行/u.test(`${activeW.系别 || ''} ${(activeW.属性 || []).map((a) => a.名称).join(' ')}`)) {
      escMod += 2;
      mods.push('敏攻/空间机动突围 +2');
    }
    if (/鬼影迷踪|瞬移|空间传送|瀚海乾坤罩|隐身/u.test(Object.keys(H.功法 || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('身法秘宝掩护 +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = '脱身成功'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = '苦撑周旋'; myLoss = [12, 35]; }
    else { tier = '突围受创'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('实力悬殊超 30 倍：自动转为生机脱身检定');
    return {
      模式: '脱身检定',
      回合: roundNo,
      我方名: H.姓名 || '主角',
      敌方名: oppName,
      我方战力: effHeroP,
      敌方战力: foeP,
      倍率文本: cmp.倍率文本,
      战术: tac.escape ? '强行突围' : '绝境周旋',
      我方骰: myRoll,
      敌方骰: foeRoll,
      修正明细: mods,
      净胜点: escNet,
      档位: tier,
      敌方扣血: [0, 3],
      我方扣血: myLoss,
      使用杀器: weapon,
      主动杀器: manualKiller,
      下轮蓄势: 0,
    };
  }

  // 分支 C：常规 2d10 正面对抗检定
  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp.骰点修正 <= -6) net = Math.min(net, 3);
  else if (cmp.骰点修正 <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = '摧枯拉朽'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = '占优破防'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = '均势互换'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = '受挫挂彩'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = '溃败重创'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    模式: '正面对抗',
    回合: roundNo,
    我方名: H.姓名 || '主角',
    敌方名: oppName,
    我方战力: effHeroP,
    敌方战力: foeP,
    倍率文本: cmp.倍率文本,
    战术: tacKey,
    我方骰: myRoll,
    敌方骰: foeRoll,
    修正明细: mods,
    净胜点: net,
    档位: tier,
    敌方扣血: foeLoss,
    我方扣血: myLoss,
    使用杀器: weapon,
    主动杀器: manualKiller,
    下轮蓄势: tac.poiseNext ? clampN((Number(B.蓄势) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

/** 构造注入发前系统提示词的《本轮对抗骰检定》叙事参考文本（无锁血、无禁杀、无禁收战、无战斗审查） */
function formatVerdictPrompt(v) {
  if (!v) return '';
  const diceLine = v.我方骰 && v.敌方骰
    ? `我方 2d10 [${v.我方骰.d1}+${v.我方骰.d2}${v.我方骰.crit ? (v.我方骰.crit > 0 ? ' 双十大运+2' : ' 双一失手-2') : ''}] vs 敌方 2d10 [${v.敌方骰.d1}+${v.敌方骰.d2}${v.敌方骰.crit ? (v.敌方骰.crit > 0 ? ' +2' : ' -2') : ''}]｜净胜点 ${v.净胜点 >= 0 ? '+' + v.净胜点 : v.净胜点}`
    : '战力悬殊免检定';
  const lines = [
    '<本轮对抗骰检定>',
    `【2d10 交锋对抗骰 · 第 ${v.回合} 回合 · ${v.模式}】`,
    `- 对阵：${v.我方名}（实战战力 ${fmtPower(v.我方战力)}） vs ${v.敌方名}（实战战力 ${fmtPower(v.敌方战力)}，战力比 ${v.倍率文本}）｜战术：${v.战术}`,
    `- 掷骰：${diceLine}`,
    `- 修正：${(v.修正明细 || []).join('；')}`,
    `- 本合交锋档位：【${v.档位}】（参考伤损幅度：敌方气血约 −${v.敌方扣血[0]}%～${v.敌方扣血[1]}%${v.敌方最低气血 ? `［真神神躯建议保底 ${v.敌方最低气血}%］` : ''}，我方气血约 −${v.我方扣血[0]}%～${v.我方扣血[1]}%）。`,
    '- 叙事与收战说明：若本轮剧情双方确实继续交手，请参考上述对抗骰档位与战力比描写攻防起伏及资源伤势变化；若本轮剧情双方已分出胜负、突围脱身、停手罢战、议和或转入日常赶路，直接将 /战斗/交战中 设为 false 并清空 /战斗/对手 即可，非交手场景无需扣减气血。',
  ];
  if (v.使用杀器) {
    lines.push(`- 底牌消耗提醒：若本轮实际激发了「${v.使用杀器.名称}」，请同步扣减其库存数量${v.使用杀器.耗空魂力 ? '并将主角魂力清零' : ''}。`);
  }
  lines.push('</本轮对抗骰检定>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice：对抗骰纯记账（推进回合/蓄势、主动杀器弹药核销；零气血回滚、零禁杀、零禁收战） ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next.主角) || !isObj(next.战斗)) return null;
  const H = next.主角;
  const prevH = (prev && prev.主角) || {};
  const B = next.战斗;
  const prevB = (prev && prev.战斗) || {};
  if (!verdict) {
    B.裁决 = null;
    return null;
  }

  const hpField = (next.时空 && next.时空.时层 === '虚拟世界') ? '投影气血' : '气血';
  const getHp = (p) => {
    const r = (p && p.资源) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r.气血) ? r.气血 : 100;
  };

  // 判断本轮是否实际发生了交手（仍处于交战中，或收战当轮有人受损/被击败离场）；若是日常赶路/和平停手收战则不挂骰点卡、不扣弹药
  let fought = !!B.交战中;
  if (!fought) {
    const oppName = verdict.敌方名;
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB.对手 && prevB.对手[oppName]) || (prev && prev.人物 && prev.人物[oppName]) || null;
    const curOpp = (B.对手 && B.对手[oppName]) || (next.人物 && next.人物[oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev.人物 && (oppName in prev.人物) && !(oppName in (next.人物 || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B.战术 = null;
  if (!fought) {
    B.回合 = 0;
    B.蓄势 = 0;
    B.裁决 = null;
    return null;
  }

  // 玩家主动在战术面板选定「底牌杀器」且本轮确实开打时，若 AI 漏扣库存则顺手核销 1 枚
  const wp = verdict.主动杀器 ? verdict.使用杀器 : null;
  if (wp) {
    if (wp.库存路径 === '定装炮弹') {
      const prevCnt = (prevH.装备 && prevH.装备.定装炮弹 && prevH.装备.定装炮弹[wp.名称] && prevH.装备.定装炮弹[wp.名称].数量) || 0;
      const curSh = H.装备 && H.装备.定装炮弹 && H.装备.定装炮弹[wp.名称];
      if (curSh && curSh.数量 >= prevCnt && prevCnt > 0) {
        curSh.数量 = prevCnt - 1;
        if (curSh.数量 <= 0) delete H.装备.定装炮弹[wp.名称];
      }
    } else if (wp.库存路径 === '行囊') {
      const prevCnt = (prev && prev.行囊 && prev.行囊[wp.名称] && prev.行囊[wp.名称].数量) || 0;
      const curIt = next.行囊 && next.行囊[wp.名称];
      if (curIt && curIt.数量 >= prevCnt && prevCnt > 0) {
        curIt.数量 = prevCnt - 1;
        if (curIt.数量 <= 0) delete next.行囊[wp.名称];
      }
    }
    if (wp.耗空魂力 && H.资源 && H.资源.魂力 > 0) {
      H.资源.魂力 = 0;
    }
  }

  if (B.交战中) {
    B.回合 = verdict.回合;
    B.蓄势 = verdict.下轮蓄势 || 0;
  } else {
    B.回合 = 0;
    B.蓄势 = 0;
  }
  B.裁决 = JSON.parse(JSON.stringify(verdict));
  return null;
}

const ACT_INDEX = {"部":[{"名":"斗1","前史篇":"斗罗大陆前史篇","前史":[["斗罗大陆前史篇·第一幕 海陆远古与旧仇",-973459393,26550606,[[1,-973459393,26550606,"魔鲸十万年困神关"],[2,-183509689,-173499690,"千年统海信仰成神"],[3,-173499689,-173499689,"深海魔鲸受创失左眼"],[4,-73508998,-73508998,"救下青蛇结姐弟缘"],[5,24870115,24880114,"外戚铸匠创立力族"],[6,25210207,25210207,"罗刹留邪侵蚀杀界"],[7,25500307,26000306,"八考受赐登临绝顶"],[8,25540622,25540622,"鲸王杀弟结下血仇"],[9,25540622,26540621,"试闯鲸海百年息战"],[10,25550601,25560531,"兵蚁叛后吞噬成长"],[11,25570603,25570603,"觊觎王湖反被逐"],[12,25750409,25750409,"死而返魂觉醒鬼武魂"]]],["斗罗大陆前史篇·第二幕 双星成长与前世绝艺",25820101,26270127,[[1,25820101,25820101,"百弩齐发守住唐门"],[2,25830817,25830817,"初遇赌约牵来情缘"],[3,25870115,26170114,"双星成长受骨出宗"],[4,25870128,26270127,"剑父攀峰败后含笑逝"],[5,25920101,25920101,"无功之人针杀高手"],[6,25920115,25920115,"白氏早逝留下幼子"],[7,25920330,25920330,"波赛西旧闯二百二十八"],[8,26010115,26020114,"御族承建昊天宗门"],[9,26010207,26010207,"两千魂师征岛惨败"],[10,26010207,26010207,"唐晨胜半线换封山约"],[11,26010307,26010309,"两岳赴海岛双双败北"],[12,26010310,26010310,"百级情约错别数十年"]]],["斗罗大陆前史篇·第三幕 两世少年各求道路",26020101,26301231,[[1,26020101,26301231,"外门少年求绝学"],[2,26020307,26020307,"兄弟送信遭海魂师擒"],[3,26020310,26120309,"变异受轻未成年离族"],[4,26040115,26040115,"隔代择定昊天传人"],[5,26050115,26060114,"教昊铸造举族效忠"],[6,26070115,26070714,"半载水压练成连锤"],[7,26070115,26120114,"五年修炼越过六十"],[8,26070415,26070415,"探险分得储物带"],[9,26100310,26110309,"幼年苦修欲护母亲"],[10,26120310,26120310,"小刚被逐离开家族"]]],["斗罗大陆前史篇·第四幕 圣女情断昊天情定",26150115,26250113,[[1,26150115,26150115,"二十八岁闯出地狱"],[2,26150720,26150720,"前教皇猎得智慧骨"],[3,26170114,26250113,"三人结伴兄退情定"],[4,26170310,26190309,"圣女相恋终断情"],[5,26190210,26190210,"教皇暴力拆散初恋"],[6,26190310,26191209,"囚禁生产恨误女儿"],[7,26190922,26190922,"泰诺挑战强敌求偶"],[8,26200310,26210309,"三人同行结成铁三角"],[9,26200910,26200910,"游历途中母亲病逝"],[10,26200910,26200910,"圣龙本相仅成一半"]]],["斗罗大陆前史篇·第五幕 离宗求神铁三角离散",26210207,26550408,[[1,26210207,26210207,"唐晨离宗追寻百级"],[2,26210208,26550408,"修罗受考沦为杀王"],[3,26240307,26240309,"表白抉择守住兄妹情"],[4,26240310,26240310,"新婚认亲惊破姻缘"],[5,26240310,26440309,"离别避情寄心研究"],[6,26240311,26240313,"二龙离族寻觅小刚"],[7,26240410,26240410,"情伤后血洗森林"],[8,26240510,26240512,"伤及族弟引来追杀"]]],["斗罗大陆前史篇·第六幕 隐居待子与宗门危局",26250114,26310115,[[1,26250114,26250213,"截归途宗门受诏逼迫"],[2,26250213,26310115,"避世成婚待得幼子"],[3,26250214,26250214,"力服长老继宗位"],[4,26290311,26290311,"试服奇草险被毒死"]]]],"正篇":[["圣魂村篇·第一幕 绝崖转生风雨入世",26310101,26361214,[[1,26310101,26310101,"留莲跳下绝崖"],[2,26310115,26361214,"铁匠家中再长大"],[3,26310115,26310115,"力族随唐昊离宗"],[4,26310115,26310117,"阿银献祭昊天血战"],[5,26310118,26310217,"草籽留谷封宗避祸"]]],["圣魂村篇·第二幕 教皇易位四族流离",26310215,26500922,[[1,26310215,26310215,"比比东吞噬前教皇"],[2,26310216,26310216,"初登位猎魂被压回"],[3,26310216,26500922,"闭门苦修积蓄宗力"],[4,26310216,26310315,"丧子追昊终失踪"],[5,26310316,26310316,"采购遇袭痛失长子"],[6,26310331,26410330,"祭司护持七柱过考"],[7,26320115,26320115,"破族遭袭失半族人"],[8,26320115,26330114,"改造城府立足龙兴"],[9,26320115,26330114,"御族助建天斗力府"],[10,26320115,26320115,"破族遇袭兄弟失散"]]],["圣魂村篇·第三幕 封号旧怨与皇室暗毒",26330310,26350327,[[1,26330310,26340309,"旧友开解收敛杀性"],[2,26330811,26330811,"十六主教围而未擒"],[3,26330821,26330821,"护法掳走宗门直系"],[4,26330821,26330821,"牛首出湖惊退封号"],[5,26340310,26340310,"金鳄主持毒封册礼"],[6,26340311,26340311,"六头明蜥入谷爆体"],[7,26350327,26350327,"母亲赠梳祝女儿"]]],["圣魂村篇·第四幕 幼子试炼双魂初醒",26351013,26370414,[[1,26351013,26351015,"议储之后幼皇子夭折"],[2,26361015,26361114,"再失皇子查毒授伪装"],[3,26361230,26370110,"万锤换来试炼"],[4,26370113,26370113,"草叶照亮水晶球"],[5,26370113,26370113,"第二武魂唤醒父爱"],[6,26370113,26370412,"父亲传下连锤法"],[7,26370413,26370414,"带着袖箭离村"]]],["诺丁篇·第一幕 拜师结伴同入魂途",26370414,26380429,[[1,26370414,26370414,"从证明认出双魂"],[2,26370414,26370414,"七舍两度换老大"],[3,26370414,26370414,"为蓝银草选道路"],[4,26370414,26370414,"柔技遇上飞石"],[5,26370415,26370416,"玉带随行入森林"],[6,26370416,26370416,"暗器反击追命蛇"],[7,26370416,26370420,"草得魂环师得救"],[8,26370428,26370430,"缠绕制服学院霸王"],[9,26370430,26370430,"注册照出十三级"],[10,26370430,26380429,"连锤换来第一份工"]]],["诺丁篇·第二幕 父亲托孤兄妹相认",26380428,26501101,[[1,26380428,26380429,"留书后把儿子托孤"],[2,26380430,26380430,"空屋前重新认亲"],[3,26390416,26390416,"初见火舞倾心追求"],[4,26390715,26390715,"院长助取鬼藤环"],[5,26390810,26430809,"毕业择路到索托"],[6,26400721,26410720,"一年猎蛛成不死之身"],[7,26401013,26401013,"亲王救命结下旧恩"],[8,26401102,26501101,"暗中资助保住族尊"]]],["诺丁篇·第三幕 六年学业与各方伏流",26401103,26510102,[[1,26401103,26501102,"偶获血参深藏不售"],[2,26410103,26510102,"十年融材造出软甲"],[3,26410331,26410331,"欧亚闯鲨群完成黑四"],[4,26410809,26410809,"猎虎得来千年环"],[5,26410823,26410823,"成年誓将一生奉殿"],[6,26420811,26420811,"王室资助被拒绝"],[7,26420811,26420811,"村中发现邪火少年"],[8,26420811,26420811,"小舞诱敌施展重摔"]]],["怪物学院篇·第一幕 索托交锋闯关入学",26430809,26430812,[[1,26430809,26430809,"蓝银草逼出白虎变"],[2,26430810,26430810,"烂水晶开出龙须针"],[3,26430811,26430811,"村口怪物关开门"],[4,26430811,26430811,"四人合击难越魂圣"],[5,26430811,26430811,"满身暗器逼过考关"],[6,26430811,26430812,"新舍醒后收暗器"],[7,26430811,26430811,"黑夜里替小的讨还"]]],["怪物学院篇·第二幕 骄傲碰壁首战斗魂",26430812,26430812,[[1,26430812,26430812,"寻早饭碰上邪火"],[2,26430812,26430812,"收信院长开第一课"],[3,26430812,26430812,"宗主拒接女儿回家"],[4,26430812,26430812,"骄傲在同伴前碰壁"],[5,26430812,26430812,"三五组合走上斗台"],[6,26430812,26430812,"腰弓首胜铁角牛"],[7,26430812,26430812,"藤网截住幽冥突刺"],[8,26430812,26430812,"追踪双锤险破组合"],[9,26430812,26430812,"金钱买不来同伴"]]],["星斗森林篇·第一幕 香肠晋阶争取蛇环",26430813,26430817,[[1,26430813,26430813,"香肠课接来三十级"],[2,26430814,26430814,"镇上联手战玄龟"],[3,26430815,26430815,"千年蛇引来归属争"],[4,26430815,26430815,"追伤蛇却让它逃脱"],[5,26430815,26430815,"赢蛇环又见飞翔"],[6,26430816,26430817,"两日寻环谈滥杀"],[7,26430816,26430816,"追伤魔蛛又失目标"]]],["星斗森林篇·第二幕 追妹猎蛛外骨初生",26430817,26430822,[[1,26430817,26430817,"森林王者抓走小舞"],[2,26430817,26430817,"追妹途中弩杀魔蛛"],[3,26430817,26430817,"二明守着自行凝环"],[4,26430817,26430817,"再遇龙蛇飞刀解争"],[5,26430817,26430818,"血雾里长出八蛛腿"],[6,26430818,26430821,"示弩约装再回学院"],[7,26430821,26430821,"荣荣替宗门问暗器"],[8,26430821,26430821,"师长听险情再谈旧结"],[9,26430822,26430822,"蛛腿确认为外附魂骨"],[10,26430822,26430822,"图纸换来铁铺议价"],[11,26430822,26430822,"三环取信铁氏父子"]]],["索托斗魂篇·第一幕 负重同担共历苦训",26430823,26431130,[[1,26430823,26430823,"切磋暴露各人破绽"],[2,26430823,26430823,"互担负重不弃同伴"],[3,26430823,26430823,"药浴醒来共进晚餐"],[4,26430824,26431123,"三月苦练筑牢身体"],[5,26431124,26431124,"胖子负伤求援同伴"],[6,26431124,26431124,"八段摔重创不乐"],[7,26431124,26431124,"同党救人种下仇恨"],[8,26431130,26431130,"经费耗尽仍续特训"]]],["索托斗魂篇·第二幕 面具七怪迎战皇斗",26431201,26431229,[[1,26431201,26431201,"戴上面具进军斗魂"],[2,26431201,26431201,"三五速胜猫鼠组合"],[3,26431201,26431201,"升空拖尽狂热逆转"],[4,26431201,26431202,"首胜获赞荣荣致歉"],[5,26431203,26431228,"连战连胜逼近银章"],[6,26431229,26431229,"接下皇斗强敌挑战"],[7,26431229,26431229,"秦明告诫莫轻蓝草"],[8,26431229,26431229,"白虎蛛矛力克皇斗"],[9,26431229,26431229,"败后认错接受挫折"]]],["索托斗魂篇·第三幕 师门重逢筹谋远行",26431229,26440216,[[1,26431229,26431229,"学长拜师牵出玉姓"],[2,26431229,26431229,"一月跃升金斗魂"],[3,26431229,26431229,"叔侄重逢劝弃骄傲"],[4,26431229,26431229,"借皇家资源续育七怪"],[5,26431230,26431230,"返校安排离院前事"],[6,26431230,26431230,"宗门规矩横在情前"],[7,26431230,26431230,"暗器合作等待宗主"],[8,26431230,26440216,"闭门锻造十八铁球"],[9,26440216,26440216,"飞天神爪分赠同伴"]]],["天斗学院篇·第一幕 别院远行皇城受逐",26440228,26440310,[[1,26440228,26440228,"告别旧院奔赴皇城"],[2,26440301,26440301,"神弩齐发初历杀戮"],[3,26440302,26440309,"皇家山门冲突后入院"],[4,26440310,26440310,"魂力试压贯通冲脉"],[5,26440310,26440310,"毒斗罗威逼师生离院"],[6,26440310,26440310,"蓝霸接纳重聚铁三角"],[7,26440310,26440310,"林中诉苦直面旧爱"],[8,26440310,26440310,"毒斗罗夜掳唐三"]]],["天斗学院篇·第二幕 毒谷求生师长来援",26440310,26440911,[[1,26440310,26440310,"以解毒换来一线生机"],[2,26440310,26440311,"铁三角寻徒迎战蛇皇"],[3,26440311,26440311,"双草入腹冰火炼身"],[4,26440311,26440311,"巧设台阶救回师长"],[5,26440311,26440311,"教委申诉未获重视"],[6,26440312,26440312,"连过三毒证成疗法"],[7,26440312,26440312,"丹珠入腹立下疗约"],[8,26440312,26440911,"半年疗毒化敌为友"],[9,26440312,26440911,"留校潜修全员晋魂尊"]]],["天斗学院篇·第三幕 半年疗毒携草归来",26440721,26440921,[[1,26440721,26440721,"圆月击师获推魁首"],[2,26440911,26440912,"阎王贴成归还丹珠"],[3,26440912,26440912,"赠囊试胆相约作顾问"],[4,26440912,26440915,"采尽药圃携友返校"],[5,26440915,26440915,"半年重逢许诺相守"],[6,26440915,26440915,"仙草分赠试摘相思"],[7,26440915,26440915,"相思认主九宝初现"],[8,26440915,26440921,"守屋潜修巩固药力"]]],["天斗学院篇·第四幕 九宝惊宗力王败阵",26440918,26440923,[[1,26440918,26440919,"交付雁药送别老友"],[2,26440921,26440921,"归宗显九宝震惊亲长"],[3,26440921,26440921,"连环暗器逼出剑魂"],[4,26440922,26440922,"首日上课两败泰隆"],[5,26440922,26440922,"街头盒饭解开心结"],[6,26440922,26440922,"拍卖暗器结识宁宗主"],[7,26440922,26440922,"力王轻敌中毒落败"],[8,26440922,26440923,"疗伤夜过清晨话前途"]]],["天斗学院篇·第五幕 黑锤认主暗器订约",26440923,26450327,[[1,26440923,26440923,"泰坦设赌力压唐三"],[2,26440923,26440923,"黑锤现身赌斗止"],[3,26440923,26440923,"力族愿奉唐三为主"],[4,26440923,26440923,"五百套暗器订约"],[5,26440923,26440923,"荣荣暂缓门规坦白"],[6,26440928,26440928,"大师解说昊天身世"],[7,26440928,26450327,"半年苦练冲魂宗"],[8,26440928,26450327,"暗器交付难以仿制"]]],["天斗学院篇·第六幕 月夜寄情猎魂启程",26450327,26450331,[[1,26450327,26450327,"月下以木梳寄心"],[2,26450327,26450327,"人鱼天才送任守柱"],[3,26450328,26450328,"猎魂兼作毕业考"],[4,26450328,26450328,"旧情将合又被惊断"],[5,26450328,26450329,"赤龙压蝎胖子得环"],[6,26450329,26450329,"幽香护众破粉雾"],[7,26450329,26450329,"啸天击擒粉红娘娘"],[8,26450331,26450331,"借毒阵以幽香诱兽"]]],["天斗学院篇·第七幕 毒阵诱兽万年入环",26450331,26450404,[[1,26450331,26450331,"鬼虎突阵沐白护人"],[2,26450331,26450331,"合击鬼虎退守毒阵"],[3,26450331,26450331,"神爪捕兽荣荣得环"],[4,26450331,26450331,"坚持万年魂环选择"],[5,26450331,26450331,"相思花替小舞挡劫"],[6,26450331,26450331,"蛛矛进化小舞认母"],[7,26450331,26450331,"冰火泉中炼万年环"],[8,26450331,26450331,"弗兰德解开旧情结"],[9,26450401,26450401,"群体囚笼惊众人"],[10,26450402,26450404,"替补入队雪藏底牌"]]],["精英大赛篇·第一幕 开幕扬威结识太子",26450405,26450406,[[1,26450405,26450405,"怪校服引来旧敌"],[2,26450405,26450405,"开幕抽中皇家二队"],[3,26450405,26450405,"一分钟击溃皇家队"],[4,26450405,26450405,"宁风致赛后识群英"],[5,26450405,26450405,"茶楼结识太子清河"],[6,26450405,26450405,"获准共练分心控制"],[7,26450406,26450406,"草木同感初开三窍"]]],["精英大赛篇·第二幕 团控破甲残梦设伏",26450407,26450412,[[1,26450407,26450407,"折中换阵迎象甲"],[2,26450407,26450407,"空中团控逼出头骨"],[3,26450407,26450407,"幽冥白虎撕开防阵"],[4,26450408,26450411,"六连胜中勤练草控"],[5,26450412,26450412,"对手弃赛转看强队"],[6,26450412,26450412,"残梦把归途引出城"],[7,26450412,26450412,"忍过梦魇阎帖反杀"],[8,26450412,26450412,"花现异光小舞寻兄"],[9,26450412,26450412,"忍住融骨归校昏睡"]]],["精英大赛篇·第三幕 魂骨守密再胜炽火",26450413,26450417,[[1,26450413,26450413,"大师鉴骨叮嘱守密"],[2,26450413,26450415,"十连胜稳入第一阵"],[3,26450416,26450416,"炽火分工反设包围"],[4,26450416,26450416,"鬼影绕敌逼再火环"],[5,26450416,26450416,"火免破耀阳取胜"],[6,26450416,26450417,"火舞以交往换败唐三"],[7,26450416,26450416,"继续参赛增添护卫"]]],["精英大赛篇·第四幕 识破幻阵预赛出线",26450417,26450504,[[1,26450417,26450417,"七宝石现形布幻阵"],[2,26450417,26450417,"破幻重创后伪装伤势"],[3,26450417,26450417,"教皇令压住调查"],[4,26450418,26450501,"弃两场后稳住出线"],[5,26450429,26450429,"子母胆扳回旧敌局"],[6,26450502,26450502,"瞬发冰封压住控场"],[7,26450502,26450502,"冰凤凰逼出八蛛矛"],[8,26450502,26450502,"预赛封爵后再起争执"],[9,26450502,26450504,"独孤点醒武魂疑云"],[10,26450502,26450502,"查年龄密报教皇"]]],["精英大赛篇·第五幕 柔技启悟晋级初战",26450504,26450605,[[1,26450504,26450504,"送饭后发辫困身"],[2,26450504,26450504,"柔技锁身点破新路"],[3,26450505,26450530,"十日潜修返队受压"],[4,26450531,26450531,"连环打断算倒二龙"],[5,26450531,26450531,"入营再接宗门邀约"],[6,26450601,26450601,"小舞五胜首日扬威"],[7,26450601,26450601,"泰坦取蚁王八环"],[8,26450602,26450602,"唐门身法连破六人"],[9,26450602,26450602,"融环失控唐三护人"],[10,26450602,26450605,"伤中谢客伙伴续胜"]]],["精英大赛篇·第六幕 凤凰扬威雷霆鏖战",26450606,26450612,[[1,26450606,26450606,"凤凰连破植物全队"],[2,26450606,26450606,"亲吻误会后坦白心意"],[3,26450607,26450611,"接连取胜再败天水"],[4,26450612,26450612,"替补拖垮雷霆前阵"],[5,26450612,26450612,"闪避耗散空中雷鹰"],[6,26450612,26450612,"穿雷网后锁环落败"],[7,26450612,26450612,"白虎破环再迎雷龙"],[8,26450612,26450612,"虎胜雷龙再接风战"]]],["精英大赛篇·第七幕 黑锤破风赴城遇袭",26450612,26450629,[[1,26450612,26450612,"伤房承认婚约"],[2,26450613,26450613,"昊天锤破连斩"],[3,26450614,26450627,"全胜出线赴武魂城"],[4,26450628,26450628,"山道伏击暗器破围"],[5,26450628,26450628,"仙草暂缓封号杀机"],[6,26450628,26450628,"剑毒联手退菊鬼"],[7,26450628,26450628,"拒绝退赛避入宗门"],[8,26450629,26450629,"求法重逢反成决裂"]]],["武魂城决赛篇·第一幕 星罗死局七怪共破",26450629,26450719,[[1,26450629,26450707,"增援护送入圣城"],[2,26450630,26450630,"长老定杀赛场除患"],[3,26450709,26450709,"师徒归齐重排决赛"],[4,26450710,26450710,"风火秘密合队"],[5,26450710,26450712,"连获轮空风火现阵"],[6,26450714,26450714,"兄姐当前说破死局"],[7,26450714,26450714,"七怪暴动破星罗"],[8,26450714,26450714,"妖魅压倒皇斗"],[9,26450714,26450714,"皇子邀弟共返星罗"],[10,26450716,26450719,"三强晋升静候终局"]]],["武魂城决赛篇·第二幕 三强争先真身破局",26450720,26450720,[[1,26450720,26450720,"教皇临场展示三骨"],[2,26450720,26450720,"识破轮流弃权退赛"],[3,26450720,26450720,"七怪聚力震退风火"],[4,26450720,26450720,"禁用真身另破妖魅"],[5,26450720,26450720,"教皇破阵仍护旧人"]]],["武魂城决赛篇·第三幕 逆转夺冠身份惊变",26450721,26500720,[[1,26450721,26450721,"院长送行决战入雾"],[2,26450721,26450721,"蛛矛尽断挡下圆月"],[3,26450721,26450721,"蝠翼回旋逆转夺冠"],[4,26450721,26450721,"领骨拒招再分旧骨"],[5,26450721,26450721,"魂兽现形同伴护身"],[6,26450721,26450721,"昊天砸殿负伤救子"],[7,26450721,26450721,"毕业分路约五年再会"],[8,26450721,26450721,"夜别小舞父子相认"],[9,26450721,26500720,"帝国礼聘扩建学院"]]],["杀戮之都篇·第一幕 离别入谷封魂锤炼",26450722,26500806,[[1,26450722,26450805,"半月疾行入瀑谷"],[2,26450722,26450722,"门规说破十年离约"],[3,26450805,26450807,"智慧入骨蓝瞳碎石"],[4,26450807,26450807,"神光初成封魂入瀑"],[5,26450807,26451106,"铁锤三月反卷水幕"],[6,26450807,26500806,"借瞬移接续乱披风"],[7,26451106,26460805,"木锤九月炼尽巧力"],[8,26460327,26460327,"镇海一曲惊退鲸群"],[9,26460721,26460721,"娜娜求险再受头骨"]]],["杀戮之都篇·第二幕 瀑断皇醒踏入杀都",26460805,26480831,[[1,26460805,26460811,"解封七日贯脉达五十"],[2,26460811,26470803,"再练一年锤断瀑布"],[3,26470803,26470808,"杀气示威转赴古林"],[4,26470808,26470817,"蓝银皇醒凝第五环"],[5,26470817,26470817,"旧伤倒地父子争生"],[6,26470818,26470901,"酒馆杀局破地入城"],[7,26470901,26470901,"编号入都重逢旧敌"],[8,26470901,26480831,"一年死斗成修罗王"]]],["杀戮之都篇·第三幕 百胜结盟再闯血路",26480826,26501126,[[1,26480826,26480826,"荒野救命结成兄弟"],[2,26480901,26480901,"杀神背景阻断暗算"],[3,26480901,26490820,"九十九胜结盟排毒"],[4,26481127,26501126,"风谷两年苦练升阶"],[5,26490823,26490823,"双百胜拒封踏血路"],[6,26490823,26490823,"窄路同绳蓝域拒蝠"],[7,26490823,26490823,"断路救援合击蝠王"],[8,26490823,26490823,"九九归一夺蛇内丹"]]],["杀戮之都篇·第四幕 血湖归来月轩洗心",26490823,26500901,[[1,26490823,26490823,"背负伙伴越血湖"],[2,26490823,26490823,"双得杀域各归旧路"],[3,26490823,26490823,"长老接回失意杀神"],[4,26490902,26490902,"月轩遇姑收敛杀气"],[5,26490902,26500901,"琴音洗尽杀戮浮气"],[6,26490912,26490912,"舍去两骨清偿宗债"],[7,26500302,26500302,"月轩暂离向师报安"],[8,26500325,26500325,"零魂少年离岛行医"]]],["杀戮之都篇·第五幕 猎魂再启返谷知亲",26500713,26500925,[[1,26500713,26500715,"混毒诊出暗保皇帝"],[2,26500823,26500823,"毒血反噬杀都崩毁"],[3,26500826,26500925,"冰林追兽获得第六环"],[4,26500827,26500827,"立圣女再启猎魂令"],[5,26500901,26500903,"辞姑返谷惊见断肢"],[6,26500903,26500903,"洞中蓝银回应母爱"],[7,26500903,26500905,"母骨入体八脉全通"],[8,26500906,26500919,"迁母两仪炼药安父"]]],["昊天归来篇·第一幕 还骨归宗铁索立约",26500922,26500925,[[1,26500922,26500922,"归宗越索飞救同门"],[2,26500922,26500922,"还骨入宗见大伯"],[3,26500922,26500923,"夜听分歧晨赴会"],[4,26500923,26500923,"受辱母名请战同门"],[5,26500923,26500923,"金枪收势胜唐虎"],[6,26500923,26500923,"铁索定赌公开宗骨"],[7,26500923,26500923,"越限判负换得归宗"],[8,26500925,26500925,"镜像突袭杀队取骨"]]],["昊天归来篇·第二幕 五年重聚宗门惊变",26500926,26500928,[[1,26500926,26500926,"五年门前四怪重聚"],[2,26500926,26500926,"蓝银困友证回唐三"],[3,26500926,26500926,"师友叙旧约定演赛"],[4,26500927,26500927,"绿面归场迎双院长"],[5,26500927,26500927,"五怪联手逼和院长"],[6,26500927,26500928,"各定去留再许五年"],[7,26500927,26500927,"巡哨殒命示警保宗"],[8,26500927,26500927,"蓝电宗破族长战死"]]],["昊天归来篇·第三幕 埋骨立誓孤身寻舞",26500928,26501029,[[1,26500928,26500928,"宗破求援惊散重聚"],[2,26500928,26501001,"返宗埋骨坟前立誓"],[3,26500929,26500929,"清点血战转谋渗透"],[4,26500930,26500930,"星湖思人警惕追踪"],[5,26500930,26501029,"借兵甲盘剥过关人"],[6,26501001,26501001,"忍下血仇共议联合"],[7,26501001,26501001,"独入星斗草屋遇警"],[8,26501001,26501001,"借旧情潜入猎兽队"]]],["昊天归来篇·第四幕 双王受困血祭救爱",26501002,26501008,[[1,26501002,26501002,"探兽反噬瞒过敌意"],[2,26501002,26501002,"双王压敌反遭静止"],[3,26501002,26501002,"突袭救舞旧貌相认"],[4,26501002,26501002,"三五合击连毙追兵"],[5,26501002,26501002,"魔蛛拦路重陷合围"],[6,26501002,26501002,"舍命取骨只求舞生"],[7,26501002,26501002,"灵魂献祭救回爱人"],[8,26501002,26501002,"血脉骤警感知重演"],[9,26501002,26501008,"仙花续命七日待醒"],[10,26501003,26501005,"强宗招并逼出联合"]]],["昊天归来篇·第五幕 复生有望归校见师",26501004,26501015,[[1,26501004,26501006,"装病劝歇分担苦训"],[2,26501008,26501010,"三项复生条件重燃希望"],[3,26501010,26501010,"追杀魔蛛吞骨凝甲"],[4,26501013,26501013,"拦骑伤马重认毒友"],[5,26501013,26501013,"茶楼听警转赴师门"],[6,26501013,26501013,"负重代师练服众人"],[7,26501013,26501013,"师徒共悲救护昏师"],[8,26501013,26501015,"稳固修为察看魂甲"],[9,26501013,26501015,"返来寻荣暗候院门"],[10,26501014,26501014,"捕兽败归圣女面壁"]]],["异界唐门篇·第一幕 重认恋人唐门立志",26501015,26501031,[[1,26501015,26501015,"密议立唐门招首伴"],[2,26501015,26501015,"误战认友劝珍眼前"],[3,26501015,26501015,"摘笠重逢认回恋人"],[4,26501015,26501015,"隔音密谈获七宝资助"],[5,26501015,26501015,"镜像试战赢得认可"],[6,26501016,26501016,"力族归唐捐府献匠"],[7,26501016,26501017,"约同行暂缓唐门开张"],[8,26501017,26501031,"车中论器约守唐门"]]],["异界唐门篇·第二幕 远赴四族御族入唐",26501027,26501126,[[1,26501027,26501126,"拒并院受挤四院合迁"],[2,26501027,26501126,"新宗驻地暗留退路"],[3,26501031,26501031,"关口退敌留命过境"],[4,26501101,26501101,"三拳破防消解父子怨"],[5,26501101,26501101,"显环验弩赢取信心"],[6,26501101,26501101,"拒象甲吞并举族入唐"],[7,26501102,26501102,"弩价引赌步法胜沉香"],[8,26501102,26501102,"全族赌约迎纯敏追击"]]],["异界唐门篇·第三幕 舅爷认亲破枪合流",26501102,26501127,[[1,26501102,26501102,"虚无见舞主动止赌"],[2,26501102,26501102,"坦白父名约同进退"],[3,26501103,26501103,"舅爷赠参兔身再变"],[4,26501103,26501103,"破族逼离激将立赌"],[5,26501103,26501103,"舍身破枪舞影决胜"],[6,26501103,26501103,"双仙药成人形归来"],[7,26501103,26501103,"赠绮罗四族终合流"],[8,26501104,26501127,"御族迁城照护同行"]]],["异界唐门篇·第四幕 旧友争院整备采购",26501127,26510102,[[1,26501127,26501127,"三断连斩独胜旧敌"],[2,26501127,26501127,"拒让校权等院长定夺"],[3,26501127,26501203,"拨款护院整备远采"],[4,26501127,26501127,"双封号坐镇四院归并"],[5,26501127,26501127,"温玉双瓶携走神泉"],[6,26501202,26501202,"协会被闹器师受伤"],[7,26501203,26510102,"抵金属城揭破假铠"],[8,26501221,26510101,"购来神弩拆坏难复"]]],["异界唐门篇·第五幕 神匠入唐带宝返城",26501228,26510128,[[1,26501228,26510127,"混毒六变逼近死限"],[2,26510102,26510102,"残弩牵线神匠入唐"],[3,26510102,26510102,"定采购借令退主教"],[4,26510103,26510103,"鉴宝连得顶级材料"],[5,26510103,26510103,"拍卖受压约夺回神器"],[6,26510103,26510104,"街夜灭殿携材返程"],[7,26510104,26510128,"分配软甲续约高器"],[8,26510128,26510128,"五堂定职唐门运转"]]],["异界唐门篇·第六幕 病帝垂危识破太子",26510128,26510128,[[1,26510128,26510128,"返校问计忽报帝危"],[2,26510128,26510128,"请药堂主同赴皇宫"],[3,26510128,26510128,"三处破绽揭开逼宫"],[4,26510128,26510128,"破魂枪联手挫双敌"],[5,26510128,26510128,"假意提条件探出真身"],[6,26510128,26510128,"天使净化困住唐三"],[7,26510128,26510128,"八十一锤击碎天使域"],[8,26510128,26510128,"小舞暂醒抱护爱人"]]],["异界唐门篇·第七幕 护帝破围乱军覆灭",26510128,26510128,[[1,26510128,26510128,"黄金圣龙救下残阵"],[2,26510128,26510128,"辨出七毒挟帝突围"],[3,26510128,26510128,"失去病帝改令毁宗"],[4,26510128,26510128,"唐门七宝合歼监院军"],[5,26510128,26510128,"静候解毒议天使神装"],[6,26510128,26510128,"独臂剑斗罗揭峰顶差距"],[7,26510128,26510128,"帝醒反攻只见遍地尸"],[8,26510128,26510128,"撤离天斗再谋天使骨"]]],["异界唐门篇·第八幕 同赴海岛托付宗门",26510202,26510524,[[1,26510202,26510202,"平乱后师徒议海神岛"],[2,26510202,26510202,"七怪同赴海岛定议"],[3,26510202,26510202,"沉香拒婚唐三护意愿"],[4,26510202,26510202,"四堂受托守唐门"],[5,26510202,26510202,"七彩毒源牵出亲情"],[6,26510204,26510303,"融百器练成千一夜"],[7,26510205,26510205,"母女决裂祖父拒分权"],[8,26510206,26510524,"百八日静心得天使九考"],[9,26510207,26510216,"返宗托神匠再授锤法"]]],["异界唐门篇·第九幕 母前订婚拜师受宝",26510216,26510222,[[1,26510216,26510216,"阿银见证儿女订婚"],[2,26510216,26510216,"宁风致放女儿出海"],[3,26510217,26510219,"皇储请行携竹清赴约"],[4,26510219,26510219,"伙伴重逢再聚共仇"],[5,26510219,26510219,"七杀剑压碎六怪合阵"],[6,26510219,26510221,"三日静修凤凰再进阶"],[7,26510221,26510221,"雪崩拜师蓝昊王受宝"],[8,26510221,26510222,"瀚海认血夜授四法"]]],["异界唐门篇·第十幕 西行遇狼抵达海城",26510222,26510308,[[1,26510222,26510223,"西行初夜胖香解误会"],[2,26510222,26510222,"隐罩飞行三息耗半力"],[3,26510304,26510304,"村外惨案引出狼盗围杀"],[4,26510304,26510304,"千一暗器破狼盗围杀"],[5,26510304,26510304,"狼首遗骨交白虎"],[6,26510304,26510304,"沉香忍烫缝合重伤"],[7,26510304,26510308,"热骨复原抵达瀚海"]]],["海神岛篇·第一幕 试水备航海盗引鲸",26510308,26510311,[[1,26510308,26510308,"备航问水先试海魂师"],[2,26510308,26510308,"凤香合战险破水龙卷"],[3,26510308,26510308,"买龙渊艇复盘海战"],[4,26510309,26510310,"海魔启航众人初晕船"],[5,26510310,26510310,"海夜重申复生之约"],[6,26510311,26510311,"识破迷药留下三名海盗"],[7,26510311,26510311,"丧子船长引爆魔鲸域"],[8,26510311,26510311,"金身护阵白虎仍溃散"],[9,26510311,26510311,"蛛矛吞鲸换伙伴生路"]]],["海神岛篇·第二幕 失散获救海岛重聚",26510311,26510327,[[1,26510311,26510318,"瀚海虚影退鲸送孤客"],[2,26510311,26510321,"十日漂海合杀蛇中毒"],[3,26510318,26510321,"八蛛储鲸力吉祥救命"],[4,26510322,26510325,"神医照护唐三化异能"],[5,26510325,26510326,"吉祥拜师零魂得筑基"],[6,26510326,26510326,"见伙伴被缚怒擒团长"],[7,26510326,26510326,"烈阳蛇丹解寒毒"],[8,26510326,26510327,"千盗阵中赢主从赌约"]]],["海神岛篇·第三幕 辞别吉祥登岛受考",26510327,26550613,[[1,26510327,26510327,"吉祥劝止海神考验"],[2,26510327,26510329,"养伤三日传绝学别师徒"],[3,26510330,26510331,"紫帆送至鲨海再别"],[4,26510330,26550613,"留岛勤修飞刀成圆"],[5,26510331,26510331,"避水断桨改走海底"],[6,26510331,26510331,"隐渡鲨群踏上海神岛"],[7,26510331,26510331,"各展所长渡浪登圣台"],[8,26510331,26510331,"白虎获黑级六考"]]],["海神岛篇·第四幕 九考降临初探神阶",26510331,26510331,[[1,26510331,26510331,"荣荣红七惊动神殿"],[2,26510331,26510331,"黄级一吻牵动凤香"],[3,26510331,26510331,"三叉戟显海神九考"],[4,26510331,26510331,"问清阶数赴禁地救香"],[5,26510331,26510331,"五十五阶探出反弹压"],[6,26510331,26510331,"小舞登阶责独留死地"],[7,26510331,26510331,"镜像败后悟缓过首考"],[8,26510331,26510331,"凤凰得赐六环再测限"],[9,26510331,26510331,"一级阶内验证修炼法"]]],["海神岛篇·第五幕 苦修神环冲阶将至",26510331,26520330,[[1,26510331,26510331,"教皇密修誓毁天使根基"],[2,26510331,26510629,"三月苦修蓝皇破七十"],[3,26510629,26511006,"血染神环百日成红"],[4,26511006,26511006,"蓝银真身显森罗万象"],[5,26511006,26511006,"越百阶仍忧三百三十三"],[6,26511006,26520330,"末日冲阶沉香升紫权"],[7,26520105,26520105,"新七宗共推武魂统御"],[8,26520228,26520228,"白虎神赐成就七环"]]],["海神岛篇·第六幕 合力登顶再迎环海",26520330,26550404,[[1,26520330,26520330,"四人合助越过百八阶"],[2,26520330,26520330,"背塔越阶荣荣得增环"],[3,26520330,26520330,"借满山生力冲三百阶"],[4,26520330,26520330,"八段摔与修罗阵同越关"],[5,26520330,26520331,"二女成圣环海封技"],[6,26520331,26520706,"三月蓄力香肠魂师成圣"],[7,26520405,26550404,"比比东立国整军扩土"],[8,26520721,26520721,"金苍蝇亮出补给飞跃"]]],["海神岛篇·第七幕 鲨海练战凤凰七首",26520721,26530322,[[1,26520721,26520721,"锤震群鱼探出白鲨王"],[2,26520721,26520721,"鲨王误袭金戟止杀"],[3,26520721,26521020,"三月鲨海练出水中默契"],[4,26520721,26520721,"小白指明复魂之光"],[5,26521020,26521020,"烈阳丹入凤凰众人护脉"],[6,26521020,26521022,"七首凤凰破丹成形"],[7,26521023,26530322,"五个月合练定奇袭"]]],["海神岛篇·第八幕 破海通关怒浪锻体",26530322,26540622,[[1,26530322,26530322,"双凤烧海逼出化晶"],[2,26530322,26530322,"白虎恫吓叠锤破海"],[3,26530322,26530323,"沉银柱初受怒潮"],[4,26530322,26540221,"浪锤一年磨出卸力"],[5,26540221,26540221,"浩瀚觉醒提前过考"],[6,26540321,26540323,"炼体终结暂别怒浪"],[7,26540323,26540622,"三月休整凝魂待战"],[8,26540531,26540531,"双王合力逐邪虎"]]],["海神岛篇·第九幕 鲨鲸血战海光初成",26540622,26540624,[[1,26540622,26540622,"召鲨议战承诺同生"],[2,26540622,26540622,"隐身双骑潜入鲸域"],[3,26540622,26540622,"泉箭疲鲸追猎开局"],[4,26540622,26540622,"修罗压鲸联军夺势"],[5,26540622,26540622,"两仪止爆海光初明"],[6,26540622,26540624,"海光镇环双人晋阶"],[7,26540624,26540624,"邪魔融骨再迎五考"],[8,26540624,26540624,"天使五考后再受重击"]]],["海神岛篇·第十幕 蓄力备战七柱开局",26540627,26550408,[[1,26540627,26550326,"虎鲸新技练退小白"],[2,26541113,26541113,"教皇异变隐入深殿"],[3,26550205,26550205,"神匠终铸以身殉炉"],[4,26550213,26550402,"七周备好救命肠"],[5,26550325,26550408,"毒蛛半月追断兽王"],[6,26550326,26550326,"五怪合攻遭逐个拆散"],[7,26550326,26550326,"互助次序定下七战"]]],["海神岛篇·第十一幕 七柱连战人鱼设局",26550327,26550327,[[1,26550327,26550327,"金丝破盾首胜海马"],[2,26550327,26550327,"镜像凤凰接战得半奖"],[3,26550327,26550327,"幻雾移威白虎断矛"],[4,26550327,26550327,"海光慑矛二柱速过"],[5,26550327,26550327,"献祭幻伤几令杀戒"],[6,26550327,26550327,"凤凰破鬼四柱连过"],[7,26550327,26550327,"八矛近吞压倒海星"],[8,26550327,26550327,"人鱼读心诱出险招"]]],["海神岛篇·第十二幕 锤龙定约祭司杀局",26550327,26550329,[[1,26550327,26550327,"凤凰反诱竹清终考"],[2,26550327,26550327,"镇海神曲催红五环"],[3,26550327,26550327,"破魔面前改约锤龙"],[4,26550327,26550327,"飞锤暗器逼龙犯约"],[5,26550327,26550327,"六考改由大祭司出手"],[6,26550327,26550329,"戴沐白为生存求环"],[7,26550329,26550329,"雨燕分逃精神硬撼"],[8,26550329,26550329,"金身入海隐走神山"]]],["海神岛篇·第十三幕 借力脱身神戟认主",26550329,26550405,[[1,26550329,26550329,"引七柱入局借掌出界"],[2,26550329,26550329,"杀意说破危局暂解"],[3,26550329,26550330,"醒后兄弟追问独险"],[4,26550402,26550402,"神殿揭开传承道路"],[5,26550402,26550402,"七考握戟熔热不松"],[6,26550402,26550402,"海神之心归戟认主"],[7,26550402,26550402,"小舞输血守住生机"],[8,26550402,26550402,"九宝神赐首得红环"],[9,26550403,26550403,"五年八考不弃复舞"],[10,26550403,26550405,"骑鲨返陆分路惜别"]]],["复生归来篇·第一幕 帝国变局杀王认亲",26550405,26550409,[[1,26550405,26550405,"西鲁问出武魂帝国"],[2,26550405,26550405,"西鲁夜袭初试神戟"],[3,26550406,26550408,"圣女出查六城告急"],[4,26550406,26550408,"六城扰敌后收杀心"],[5,26550408,26550408,"断杀域暗门救旧侣"],[6,26550408,26550408,"神光破邪反逢重剑"],[7,26550408,26550408,"杀王认亲授首席信物"],[8,26550408,26550408,"画界断情惊闻猎兽"],[9,26550408,26550409,"蓝银探林急援双王"]]],["复生归来篇·第二幕 双王献祭小舞归魂",26550409,26550410,[[1,26550409,26550409,"神光刺鬼断两极融合"],[2,26550409,26550409,"三域救兽飞戟阻追"],[3,26550409,26550409,"海神烙印亲示三戟"],[4,26550409,26550409,"双王献祭送唐三九环"],[5,26550409,26550409,"神光炼体拜别双王"],[6,26550409,26550409,"双魂吸环暴露唐三"],[7,26550409,26550410,"落日归家释尽悲怀"],[8,26550410,26550410,"返环归魂小舞复生"]]],["复生归来篇·第三幕 两地诀别父母复生",26550410,26550601,[[1,26550410,26550531,"王逝邪虎潜返林"],[2,26550410,26550601,"趁王逝霸湖索贡"],[3,26550411,26550413,"神光修心再定婚约"],[4,26550411,26550413,"三日重逢剑留遗愿"],[5,26550413,26550413,"祖锤信物解父心结"],[6,26550413,26550426,"海纳百川催母结茧"],[7,26550413,26550419,"七日守尸容颜骤老"],[8,26550426,26550426,"复生漫步遇地穴蛛袭"],[9,26550426,26550426,"借戟杀敌补回囚笼"]]],["复生归来篇·第四幕 重归宗门为父正名",26550427,26550507,[[1,26550427,26550429,"三日补环伪装成形"],[2,26550429,26550502,"银皇重生一家相拥"],[3,26550503,26550503,"返宗父被挡在山外"],[4,26550503,26550503,"讨父公道三退七长老"],[5,26550503,26550503,"连续神控折服五老"],[6,26550503,26550503,"昊天令下为父正名"],[7,26550503,26550505,"兄弟迎归墓前三日"],[8,26550505,26550505,"遗器哀匠议定出山"],[9,26550505,26550505,"神光接骨再通八脉"],[10,26550505,26550507,"昊天重归九十六级"]]],["嘉陵关圣战篇·第一幕 帝师归军筹守粮道",26550506,26550516,[[1,26550506,26550506,"唐门急报大军出征"],[2,26550506,26550508,"长啸破级重聚帝师"],[3,26550508,26550508,"女皇返都召宗迎战"],[4,26550508,26550508,"军前授予帝师权"],[5,26550508,26550508,"两宗释怨议传位"],[6,26550508,26550508,"检阅唐门暗器军"],[7,26550508,26550508,"军议转向守粮道"],[8,26550509,26550509,"护粮前分赠魂骨"],[9,26550509,26550516,"放过斥候候截粮"]]],["嘉陵关圣战篇·第二幕 截粮破敌大军初胜",26550516,26550530,[[1,26550516,26550516,"青龙双技诛月关"],[2,26550516,26550516,"十路截粮尽受挫"],[3,26550516,26550530,"万人铸锤力堂运阵"],[4,26550517,26550517,"游骑引出圣龙军"],[5,26550517,26550517,"神戟连斩两宗主"],[6,26550517,26550517,"宝塔自守援八人"],[7,26550517,26550517,"剑开防线弩齐发"],[8,26550517,26550517,"群控抢出换伤机"]]],["嘉陵关圣战篇·第三幕 负伤退敌再谋攻关",26550517,26550526,[[1,26550517,26550517,"携熊挡斩救唐三"],[2,26550517,26550517,"修罗魔光夺回戟"],[3,26550517,26550519,"大胜之后困坚关"],[4,26550519,26550519,"定下飞军破墙策"],[5,26550526,26550526,"胡列娜临危守关"]]],["嘉陵关圣战篇·第四幕 破门遇援父锤救军",26550526,26550526,[[1,26550526,26550526,"飞戟破门引水攻关"],[2,26550526,26550526,"师徒相对问灭族"],[3,26550526,26550526,"唐莲横空灭群圣"],[4,26550526,26550526,"援声逼出绝杀局"],[5,26550526,26550526,"两道军令误撤机"],[6,26550526,26550526,"双骨反击盘龙棍"],[7,26550526,26550526,"昊天兄弟救危军"],[8,26550526,26550526,"三锤震鳄护子还"]]],["嘉陵关圣战篇·第五幕 休兵求神天使传承",26550526,26550613,[[1,26550526,26550526,"战后认错议休兵"],[2,26550526,26550526,"密议离营求海神"],[3,26550526,26550526,"父授大须弥锤法"],[4,26550526,26550526,"六供奉逼退女皇"],[5,26550526,26550528,"三日修整分路赴海"],[6,26550526,26550613,"两军休整固守相持"]]],["嘉陵关圣战篇·第六幕 祖祭成神林中猎环",26550528,26550531,[[1,26550528,26550528,"祖孙进入天使殿"],[2,26550528,26550528,"祖父献祭启神传"],[3,26550528,26550528,"三重执念守神劫"],[4,26550531,26550531,"破开执念成天使"],[5,26550531,26550531,"遥感神威入星斗"],[6,26550531,26550531,"邪虎设局吞双敌"],[7,26550531,26550531,"幼身弩杀邪神虎"],[8,26550531,26550531,"失珠吸环醒骄心"]]],["嘉陵关圣战篇·第七幕 吞蛛猎蚁天使截途",26550531,26550601,[[1,26550531,26550531,"连技破杀蛛皇"],[2,26550531,26550601,"八蛛矛先登神级"],[3,26550601,26550601,"重力叠戟胜拔河"],[4,26550601,26550601,"神矛克蚁尽吞能"],[5,26550601,26550601,"三环同入锤心醒"],[6,26550601,26550601,"天使招降唐三拒"],[7,26550601,26550601,"震神负伤失神戟"],[8,26550601,26550601,"草身误导困林缘"]]],["嘉陵关圣战篇·第八幕 炸环赌战观音破神",26550602,26550605,[[1,26550602,26550602,"赌一炷香换三日"],[2,26550602,26550602,"蓝银炸环撑半程"],[3,26550602,26550602,"食肠复体亮红锤"],[4,26550602,26550602,"须弥连锤逼神盾"],[5,26550602,26550602,"叠锤八一破神域"],[6,26550602,26550602,"观音泪穿神赢约"],[7,26550602,26550602,"隐返取戟断追手"],[8,26550602,26550605,"修经破级急奔海"]]],["嘉陵关圣战篇·第九幕 日剑追杀海边重聚",26550605,26550607,[[1,26550605,26550605,"太阳剑落人遁地"],[2,26550605,26550605,"借剑折矛换蚁遁"],[3,26550605,26550605,"穿地引日逼八环"],[4,26550605,26550605,"海神留念尽力救"],[5,26550605,26550605,"海边重聚随鲨遁"],[6,26550605,26550605,"天使留岸待海神"],[7,26550605,26550605,"细说三战重聚信"],[8,26550605,26550605,"慎议猎鲸盼白鲨"],[9,26550605,26550607,"三日备战临鲸域"]]],["嘉陵关圣战篇·第十幕 鏖战魔鲸完成八考",26550607,26550613,[[1,26550607,26550607,"识百万鲸附尾吞"],[2,26550607,26550607,"吞蚀逼鲸凝人甲"],[3,26550607,26550607,"破雷连锤转脱网"],[4,26550607,26550607,"护援传火六环决"],[5,26550607,26550607,"神光定鲸菩提灭"],[6,26550607,26550607,"鲸能分众舞破八十"],[7,26550607,26550613,"七日争骨八考成"],[8,26550613,26550613,"鲸头取珠留待补戟"]]],["嘉陵关圣战篇·第十一幕 悼祖辞祭跨入神殿",26550613,26550613,[[1,26550613,26550613,"返岛迎来含悲七柱"],[2,26550613,26550613,"祖逝消息殿内揭开"],[3,26550613,26550613,"压下修罗坚选海神"],[4,26550613,26550613,"六怪登台七柱送别"],[5,26550613,26550613,"献祭开门赴最后考"],[6,26550613,26550613,"烙印穿罩抵真正殿"],[7,26550613,26550613,"为祭者问神得指引"],[8,26550613,26550613,"双神争选追论先后"]]],["嘉陵关圣战篇·第十二幕 七情历尽海神再现",26550613,26550613,[[1,26550613,26550613,"八翼唤醒狂喜陷阱"],[2,26550613,26550613,"大明护念压下惊怒"],[3,26550613,26550613,"识破哀惧连过双关"],[4,26550613,26550613,"爱关梳头心声救赎"],[5,26550613,26550613,"不随恶念粉碎鲸魂"],[6,26550613,26550613,"认定爱人拒绝欲关"],[7,26550613,26550613,"鲸珠补心海神再现"],[8,26550613,26550613,"海神归来六怪受奖"]]],["嘉陵关圣战篇·第十三幕 海岸神战双辅蒙选",26550613,26550613,[[1,26550613,26550613,"托岛海龙携舞赴约"],[2,26550613,26550613,"双神临海正面邀战"],[3,26550613,26550613,"真水破开太阳火牢"],[4,26550613,26550613,"无尽蔚蓝反卷万阳"],[5,26550613,26550613,"佯泪退敌反留死约"],[6,26550613,26550613,"神血护奥突破食封"],[7,26550613,26550613,"食神选奥幽冥晋阶"],[8,26550613,26550613,"九彩临塔爱解旧隙"]]],["嘉陵关圣战篇·第十四幕 九环归齐天使守关",26550613,26550613,[[1,26550613,26550613,"凤虎九环齐定封号"],[2,26550613,26550613,"柔骨双环暗流入脉"],[3,26550613,26550613,"小舞自选魔剑入体"],[4,26550613,26550613,"过岛赠环再认弟子"],[5,26550613,26550613,"天使抵关接掌战令"],[6,26550613,26550613,"雪崩虚讯定军死守"],[7,26550613,26550613,"海神助制六根钻肠"],[8,26550613,26550613,"执法借规引双辅神"]]],["嘉陵关圣战篇·第十五幕 海神临军七怪破关",26550614,26550614,[[1,26550614,26550614,"百万出阵海神归军"],[2,26550614,26550614,"领域压军双神升空"],[3,26550614,26550614,"九重叠浪震退天使"],[4,26550614,26550614,"凤虎夹击重创金鳄"],[5,26550614,26550614,"双器开路柔骨杀供"],[6,26550614,26550614,"沙袋铺路巨锤撞门"],[7,26550614,26550614,"一秒神光再续白虎"],[8,26550614,26550614,"蛇毒漫城破门停军"]]],["嘉陵关圣战篇·第十六幕 神战破敌海雨纳降",26550614,26550616,[[1,26550614,26550614,"斗转星移卸太阳天使"],[2,26550614,26550614,"三位供奉舍命护主"],[3,26550614,26550614,"海雨洗城焚毒纳降"],[4,26550614,26550614,"神念失踪追敌无果"],[5,26550614,26550614,"胜后拜父再认恩师"],[6,26550614,26550614,"神血续脉救回新父"],[7,26550614,26550615,"分兵星罗合围余敌"],[8,26550614,26550616,"罗刹成神遮雪疗伤"]]],["嘉陵关圣战篇·第十七幕 罗刹反扑海神殒身",26550617,26550619,[[1,26550617,26550617,"溃军重来罗刹现身"],[2,26550617,26550617,"双神夹击海神重创"],[3,26550617,26550617,"剑骨殒身海神心碎"],[4,26550617,26550617,"哀兵赴死忽见生机"],[5,26550617,26550617,"母女反目罗刹藏伤"],[6,26550617,26550617,"复活神光竭尽双辅"],[7,26550617,26550619,"七柱呼海聚信复魂"],[8,26550617,26550619,"百万祈愿神魂归位"]]],["嘉陵关圣战篇·第十八幕 神魂闭修双神共存",26550619,26550620,[[1,26550619,26550619,"父识死志神魂闭修"],[2,26550620,26550620,"晨别梳发再临双神"],[3,26550620,26550620,"女救母身破双泪局"],[4,26550620,26550620,"孤海败退柔骨抱危"],[5,26550620,26550620,"剑鞘归身双神共存"],[6,26550620,26550620,"神位碎尽母替女死"],[7,26550620,26550620,"临终揭开绝情真相"]]],["嘉陵关圣战篇·第十九幕 四约止战故村留名",26550620,26650620,[[1,26550620,26550620,"临终托孤罗刹长逝"],[2,26550620,26550620,"四约止战许下主婚"],[3,26550620,26550620,"双神论规执法受召"],[4,26550621,26550621,"故村换碑神魂留名"],[5,26580620,26580620,"成名后谈起逆鳞"],[6,26650620,26650620,"把痛夜讲给孩子"]]]]},{"名":"斗2","前史篇":"绝世唐门前史篇","前史":[["绝世唐门前史篇·第一幕 远古群兽争命",-9873699185,126310814,[[1,-9873699185,126310814,"寒髓养蚕囚笼求生"],[2,-2873638899,-2873638899,"九子遗血龙治终结"],[3,-1873689185,-1873689185,"寻髓初遇单恋天敌"],[4,-1873629472,-1873629472,"雪帝斩霸兽立冰原规矩"],[5,-1873629471,-1873629471,"雪帝拾熊相伴成家"],[6,-373638899,-363638969,"救幼结护聚族止争"],[7,26310814,26310814,"偷吸自满吞金逃帝"],[8,26310814,56310813,"金反噬命隐弱求生"],[9,26330117,26330117,"金蛋破壳开启三眼"],[10,26371101,36371031,"千年佯护毒吞仙草"]]],["绝世唐门前史篇·第二幕 神迹余泽与陆变",26380630,88501231,[[1,26380630,26380630,"寒刀嵌神石改名晨露"],[2,26570101,26570101,"兽王舍身人类成神"],[3,26570101,26570101,"整谷留书设后人之约"],[4,26570102,26570102,"立谕约束封号屠戮"],[5,36371031,37371030,"百年融怨改写根源"],[6,37371101,37371101,"留置魔树保林退路"],[7,66320925,66330924,"学院分院承担监察"],[8,86310101,86501231,"双陆相撞联军决胜"],[9,86510101,88501231,"暗器失市唐门衰落"],[10,86510101,86511231,"星罗旧皇退位受封"]]],["绝世唐门前史篇·第三幕 诸国兴替阁初立",86510101,126321004,[[1,86510101,86511231,"星冠救国承继皇位"],[2,86510101,86510101,"天和先祖护皇获世袭爵"],[3,96321005,96321104,"邪师制凶刀遇敌殒命"],[4,96321005,126321004,"凶刀噬主屡遭流拍"],[5,96371017,96371019,"两凶争食主上退敌"],[6,106310813,106320812,"异世法师复苏亡妻魂"],[7,106321031,106331030,"首败召强创海神阁"],[8,106331031,106331031,"留树生命雕海神"],[9,111310813,111310813,"为研亡法开辟半界"],[10,116310813,116310813,"亡灵覆国后悟净法"]]],["绝世唐门前史篇·第四幕 圣龙少年情局",116310926,126310925,[[1,116310926,126310925,"雪魔求爱重伤久养"],[2,116371101,116371101,"撕天挑龙伤后受制"],[3,120320925,120520924,"邪修残害幼命成封号"],[4,120520925,120570924,"监察团长五年除邪"],[5,123780415,123800414,"圣龙变异破格八岁入学"],[6,123900415,123900415,"十八岁夺冠三俊相惜"],[7,123900416,124000415,"并肩除邪同恋叶择穆"],[8,124000415,124010414,"独行一年重逢共醉"],[9,124010414,124010415,"设局诱龙伪作误认"],[10,124010415,124020414,"生下龙子藏入人间"]]],["绝世唐门前史篇·第五幕 旧誓长困与兽潮",124110414,126371031,[[1,124110414,124110417,"叶挑战旧爱邪师救走"],[2,124110717,124140716,"怒战旧友双龙共寻叶"],[3,124140716,124140716,"叶败双龙逼十年死誓"],[4,124240716,124840715,"十年约战至百岁未决"],[5,124310414,124320413,"钟离强迫生子传位"],[6,124370724,125370723,"三误问情百年受困"],[7,125040719,126040718,"穆得龙丹百年磨霸气"],[8,125330105,125330105,"先辈换得掌骨秘密"],[9,125371101,125381031,"猎魂引潮召强护城"],[10,125371101,126371031,"败后择血百年育玄"]]],["绝世唐门前史篇·第六幕 师辈情债与成长",125371101,126321028,[[1,125371101,125371101,"三凶暗约不奉熊君"],[2,125420927,125420927,"凤凰引线暗验后人"],[3,125520927,125570926,"隔班暗恋苦追强敌"],[4,125530927,125531226,"三月恋后邪凤醒言放手"],[5,125531226,125561225,"穆罚禁足三年令言苦修"],[6,125561226,125561226,"少年少哲追邪遇毒失手"],[7,125570927,125580926,"伤情离去借婚试爱"],[8,125721029,126321028,"孤星失亲自修封号"],[9,125971009,126321008,"转研武魂入院执教"],[10,126020926,126120925,"隐名从军凭功获识"]]],["绝世唐门前史篇·第七幕 龙丹旧创与邪教",126040719,126360723,[[1,126040719,126040719,"龙神血战留残躯"],[2,126040720,126340719,"伤后急吸丹戾侵本源"],[3,126040724,126360723,"三十二载成死神器"],[4,126070620,126070620,"双极限换得林中驻地"],[5,126080317,126080317,"旧门主囤金留后人"],[6,126080607,126080607,"梦魇屠村逃追归圣灵"],[7,126080610,126080612,"荒野遗婴受尸毒变武魂"],[8,126120925,126120925,"恶魂帝借饭菜屠村"],[9,126121001,126130930,"皇子化名求学留恋"],[10,126121024,126121024,"择婚离心旧恋入邪"]]],["绝世唐门前史篇·第八幕 少辈失怙群像",126150316,126350522,[[1,126150316,126170115,"男爵救伤成婚得女"],[2,126150523,126350522,"低天赋独剑苦修成痴"],[3,126150717,126150717,"雪奎与公爵夫人暗生子"],[4,126160115,126220114,"公主违皇命私奔携子返"],[5,126170115,126170115,"出生失母父赴险不归"],[6,126170621,126270620,"钟独十年俘骨龙登教主"],[7,126190506,126190506,"千米光环破格入学"],[8,126200115,126200214,"床下逃劫受援立旧誓"],[9,126200415,126220414,"公爵幼子被逐柴房"]]],["绝世唐门前史篇·第九幕 宗门与家族裂隙",126200415,126340719,[[1,126200415,126230414,"侧室接济母子遭禁"],[2,126200720,126330719,"强冲裂核穆救玄养伤"],[3,126220909,126220909,"失散遇强兽八弟子战死"],[4,126221030,126321029,"误选首环练成控斧"],[5,126230115,126290114,"猎环遭控弑夫后殉情"],[6,126240719,126240719,"穆察张未害人赦一命"],[7,126240720,126340719,"解约难成亲情不作爱"],[8,126240910,126250909,"仁厚新帝留弟权柄"],[9,126241028,126271027,"征父战死慈母病逝"]]],["绝世唐门前史篇·第十幕 寒门母子与皇劫",126250415,126370713,[[1,126250415,126250415,"怀揣热饼暖幼子"],[2,126250707,126250707,"父遭惨死家计骤断"],[3,126250708,126370707,"打零工自学至五级"],[4,126260809,126310808,"灵眸弱体五年苦修"],[5,126260909,126260909,"皇宫遭屠幼子逃密道"],[6,126260910,126261009,"流亡异国获师收留"],[7,126270115,126270115,"寒冬洗衣换油护儿"],[8,126270714,126370713,"单练九耀成主控"],[9,126271104,126271104,"买通城防夜夺唐门"],[10,126280415,126280415,"晾衣遇殴母亲护子"],[11,126280821,126290820,"贝徐获内定接受藏锋"]]],["绝世唐门前史篇·第十一幕 遗孤各寻生路",126281028,126390619,[[1,126281028,126291027,"收橘护袭断腿保储"],[2,126290114,126350713,"挟亲魂迫娜入学待升灵"],[3,126290505,126290510,"六日成炮跻身明德首研"],[4,126290620,126390619,"乌云遭误追反杀后投邪"],[5,126290723,126370722,"食脑催魂渐失本性"],[6,126291006,126301005,"极北掠影冻伤祖父"],[7,126291104,126291104,"唐门求援遇昊天拒"],[8,126300415,126300415,"母亲病逝遗匕留恨"],[9,126300814,126310813,"孤女承门得侣相扶"]]]],"正篇":[["灵眸少年篇·第一幕 离府少年入唐门",126310101,126340426,[[1,126310101,126310101,"云中窥望唐门新星"],[2,126310425,126310425,"旧仪伤江半醒玄武"],[3,126310426,126310426,"送药救母含伤离乡"],[4,126310427,126340426,"耗元助药暗护慈母"],[5,126310809,126310814,"离府北行烤鱼结缘"],[6,126310813,126310813,"濒死神识破界寄存"],[7,126310814,126310814,"白虎匕反杀风狒狒"],[8,126310814,126310814,"百万年魂环寄双灵"],[9,126310814,126310814,"精神海内互托生死"],[10,126310814,126310814,"拜入唐门得法得伴"],[11,126310814,126310814,"探测共享助擒毒蛇"],[12,126310814,126310815,"师兄通脉初练玄功"],[13,126310815,126310818,"绕林听史立志入院"]]],["史莱克新生篇·第一幕 入学合寝初斗魂",126310818,126310821,[[1,126310818,126310818,"免试报到遇严师名"],[2,126310818,126310819,"木板床上勤修自立"],[3,126310819,126310819,"室友争执灵魂制胜"],[4,126310821,126310821,"开课百圈体弱遇险"],[5,126310821,126310821,"蝶翼助跑冰释前嫌"],[6,126310821,126310821,"初试魂炮立百米约"],[7,126310821,126310821,"铁衣苦撑领全班起"],[8,126310821,126310821,"烤鱼开张横遭抢摊"],[9,126310821,126310821,"拔针换丹再设赌局"],[10,126310821,126310821,"看台助战破龟甲盾"]]],["史莱克新生篇·第二幕 洗髓组队闯考核",126310821,126311124,[[1,126310821,126310822,"玄水洗髓灵眸入微"],[2,126310822,126310822,"湖畔邪火天梦护命"],[3,126310822,126310822,"邪火暂息寻冰受阻"],[4,126310822,126310822,"再摆鱼摊择药缓服"],[5,126310823,126311122,"三月苦学稳守班长"],[6,126311122,126311122,"三人结队双魂亮底"],[7,126311122,126311122,"桃临鱼摊赠器备考"],[8,126311123,126311123,"林间演练双控联手"],[9,126311123,126311123,"初战蝶翼连破双敏"],[10,126311124,126311124,"五战全胜保留底牌"]]],["史莱克新生篇·第三幕 魂力互通结浩冬",126311124,126311126,[[1,126311124,126311124,"湖畔逼问再受压制"],[2,126311125,126311125,"三人合力破天罗网"],[3,126311125,126311125,"萧萧接棒循环全胜"],[4,126311125,126311125,"王言识得本体灵眸"],[5,126311125,126311125,"为精神攻击另作解释"],[6,126311125,126311126,"天梦结茧助完美融合"],[7,126311125,126311125,"玄老约看新生排位"],[8,126311126,126311126,"迟到受罚发现魂力互通"],[9,126311126,126311126,"得知魂尊仍争冠军"],[10,126311126,126311126,"合修命名浩冬之力"]]],["史莱克新生篇·第四幕 黄金初现争魂骨",126311126,126311128,[[1,126311126,126311127,"林外初现黄金之路"],[2,126311127,126311127,"险误点名首轮晋级"],[3,126311127,126311127,"融合失效引来王言"],[4,126311127,126311127,"周漪设宴激励争先"],[5,126311127,126311127,"高台旧怨化魂骨赌约"],[6,126311127,126311127,"帆羽出面接下赌局"],[7,126311127,126311127,"灵魂冲击击倒七宝塔"],[8,126311127,126311127,"告知萧萧融合之秘"],[9,126311127,126311127,"宁天拒借家势报复"],[10,126311128,126311128,"鼎锁皮象蝶刃破局"]]],["史莱克新生篇·第五幕 师门争才备决赛",126311128,126311129,[[1,126311128,126311128,"帆羽愿收魂导核心"],[2,126311128,126311128,"疗伤合修替萧萧再战"],[3,126311128,126311128,"玄老弃选王言仍争"],[4,126311128,126311128,"双人爆发直入四强"],[5,126311129,126311129,"院长持签仇人现身"],[6,126311129,126311129,"双人换攻破三器魂"],[7,126311129,126311129,"向王冬诉说母亲旧伤"],[8,126311129,126311129,"异声叹息天梦示警"],[9,126311129,126311129,"萧萧归队决赛再聚"],[10,126311129,126311129,"两院赌局争取新生"]]],["史莱克新生篇·第六幕 夺冠分骨入魂导",126311129,126311130,[[1,126311129,126311129,"诱敌移位先除狐尾"],[2,126311129,126311129,"消耗迫出幽冥白虎"],[3,126311129,126311129,"黄金之路夺下冠军"],[4,126311129,126311129,"冠军同伴共入唐门"],[5,126311129,126311129,"减免赌债结成同伴"],[6,126311130,126311130,"冠军落选正式核心"],[7,126311130,126311130,"两块魂骨分赠同伴"],[8,126311130,126311130,"探测引出魂导新路"],[9,126311130,126311130,"叩首拜入帆羽门下"],[10,126311130,126311130,"两师合议极限单兵"]]],["史莱克新生篇·第七幕 魂导初学越旧怨",126311130,126380201,[[1,126311130,126311130,"周漪揭下面具叮嘱"],[2,126311130,126311130,"一环争位应下挑战"],[3,126311130,126311130,"灰色灵魂逆转败局"],[4,126311130,126311130,"残魂劝解放下迁怒"],[5,126311130,126311201,"伤后守夜再得照顾"],[6,126311201,126311201,"严令整班四人调离"],[7,126311201,126311201,"抡锤开启魂导基础"],[8,126311201,126311201,"唐门寄望暗器新路"],[9,126311202,126320801,"八月苦学锻骨刻阵"],[10,126320202,126380201,"难入名校离府从军"]]],["史莱克新生篇·第八幕 魂导成器与假期",126320430,126321029,[[1,126320430,126321029,"红环险融半年复身"],[2,126320701,126320701,"教网对练笑取情名"],[3,126320704,126320704,"重修前寻冰帝无果"],[4,126320719,126320719,"化人中途遭封神台"],[5,126320731,126320731,"三师猎兽药助金液环"],[6,126320801,126320801,"首刻二级核心获认"],[7,126320801,126320801,"雨夜撑伞独享烤鱼"],[8,126320802,126320802,"升学规则压住假兴"]]],["极北之行篇·第一幕 冰帝换骨成双魂",126320803,126320820,[[1,126320803,126320810,"惜别同伴独奔北疆"],[2,126320810,126320812,"雪下屏息躲过巨足"],[3,126320812,126320815,"凿冰藏身引出天王"],[4,126320815,126320815,"诱敌近身遗蜕锁帝"],[5,126320815,126320815,"说破私心重立信任"],[6,126320815,126320816,"狂奔脱险准备谈判"],[7,126320816,126320816,"永生之约换来本源"],[8,126320816,126320817,"熬过换骨坚守神识"],[9,126320817,126320819,"双魂成形红环封力"],[10,126320817,126320817,"家族助王冬跨入魂尊"],[11,126320820,126320820,"识破白虎猎得模拟"],[12,126320820,126320820,"两位学长为伴留级"]]],["极北之行篇·第二幕 迟归再拜双师",126320827,126320902,[[1,126320827,126320827,"亲见巨器威胁龙神"],[2,126320830,126320901,"归校无人众友焦等"],[3,126320901,126320901,"迟归重逢泪中追问"],[4,126320901,126320901,"以新武魂掩住真相"],[5,126320901,126320901,"模拟换形再认师门"],[6,126320901,126320902,"守住秘密安心重聚"],[7,126320902,126320902,"拦路赌分改为叩首"]]],["极北之行篇·第三幕 模拟红环惊考场",126320902,126320902,[[1,126320902,126320902,"同为惜才两师相争"],[2,126320902,126320902,"旧赌兑现魂导收人"],[3,126320902,126320902,"退学来人见证授徽"],[4,126320902,126320902,"院长追查错失潜力"],[5,126320902,126320902,"合修大进分餐备考"],[6,126320902,126320902,"模拟红环惊停考核"],[7,126320902,126320902,"抓住赌约逼敌叩首"],[8,126320902,126320902,"弓老试掌识极致冰"],[9,126320902,126320902,"借威压训练克服恐惧"]]],["极北之行篇·第四幕 极冰满分争归属",126320902,126320904,[[1,126320902,126320902,"问清神环接受重考"],[2,126320902,126320902,"受辱后暗谋院外杀人"],[3,126320902,126320902,"单兵方案转向一主一辅"],[4,126320904,126320904,"再立赌约蝶斩险取分"],[5,126320904,126320904,"白虎强杀获高分赔令"],[6,126320904,126320904,"极致冰威退火狮夺满分"],[7,126320904,126320904,"极致说明难改师门选择"],[8,126320904,126320904,"院长致歉许重赏争才"],[9,126320904,126320904,"两系争执转交海神阁"]]],["史莱克预备队篇·第一幕 双系共育逢截杀",126320904,126320905,[[1,126320904,126320904,"阁主裁定双系共同培养"],[2,126320904,126320904,"双核心落定依旧合修"],[3,126320905,126320905,"魂导考核以一敌三"],[4,126320905,126320905,"受邀赏宝相约初进城"],[5,126320905,126320905,"聚宝阁授顶级取宝权"],[6,126320905,126320905,"明知人情仍赠伙伴魂骨"],[7,126320905,126320905,"冰帝识宝低价购鲸胶"],[8,126320905,126320905,"得知极致冰急寻学弟"],[9,126320905,126320905,"六人截杀高空冻敌脱追"],[10,126320905,126320905,"黄金封魂学姐焚敌救援"]]],["史莱克预备队篇·第二幕 聚宝淬体成预备",126320905,126320909,[[1,126320905,126320906,"高层追查暗封内院路"],[2,126320906,126320906,"再逼三叩压住追凶冲动"],[3,126320906,126320906,"极冰压邪冷热炼体"],[4,126320906,126320907,"服胶休养体质再进"],[5,126320907,126320907,"选拔通知独压双核名额"],[6,126320907,126320908,"黄金融骨共得回复之力"],[7,126320908,126320909,"赶制二级装备待乱斗"],[8,126320909,126320909,"七人结阵金路扫十二敌"],[9,126320909,126320909,"预备队揭晓统帅之才"],[10,126320909,126320909,"七人排辈菜头正式入唐"]]],["史莱克预备队篇·第三幕 混编对抗掌主控",126320909,126320924,[[1,126320909,126320909,"师兄坦白旧恨结战友约"],[2,126320910,126320923,"两周实战轮换磨合"],[3,126320924,126320924,"新老七怪会面受令"],[4,126320924,126320924,"正选预备混编对抗"],[5,126320924,126320924,"模拟冰帝冻住冰控"],[6,126320924,126320924,"探测牵引凤凰流星"],[7,126320924,126320924,"换队同化冰寒再胜"],[8,126320924,126320924,"主控获任仍惧归乡"],[9,126320924,126320924,"兄长掌掴压住杀念"]]],["史莱克预备队篇·第四幕 监察出征遇生父",126320925,126320926,[[1,126320925,126320925,"出发途中讲监察责任"],[2,126320925,126320925,"七人入团接剿匪令"],[3,126320925,126320925,"戴钥衡示好谈邪魂"],[4,126320925,126320925,"分工野炊拉近队伍"],[5,126320925,126320925,"借器学飞跨越边境"],[6,126320925,126320926,"玄老拖飞夜抵西疆"],[7,126320926,126320926,"军营初见生父忍恨"],[8,126320926,126320926,"循温岚树痕逼近匪巢"],[9,126320926,126320926,"入匪巢初次杀人"]]],["史莱克预备队篇·第五幕 尸爆折翼赴星罗",126320926,126320930,[[1,126320926,126320926,"连环尸爆毁正选"],[2,126320926,126320926,"伊莱克斯净魂除邪"],[3,126320926,126320926,"救回雨浩分队疗伤"],[4,126320927,126320927,"醒后释疑勉力赴赛"],[5,126320927,126320927,"穆恩留玄子改任教"],[6,126320927,126320927,"借伤亡推动魂导改革"],[7,126320927,126320927,"独留唐雅忧门决心"],[8,126320930,126320930,"赛前宽慰隐下无援"],[9,126320930,126320930,"日月疑阵笑红尘傲言"]]],["初代大赛篇·第一幕 残阵首战扬唐门",126321001,126321031,[[1,126321001,126321001,"开幕呼声压向替补"],[2,126321001,126321001,"六红环一击扬唐门"],[3,126321001,126321001,"强撑回房倒下获谢"],[4,126321001,126321001,"夜谈首战得失再修"],[5,126321001,126321031,"暗启天赋夜夜吞生"],[6,126321002,126321002,"推破伪装尊重对手"],[7,126321002,126321002,"穆恩再拒派援争冠"],[8,126321003,126321003,"菜头雪茄显后勤天赋"],[9,126321003,126321003,"循环部署继续藏主控"],[10,126321003,126321003,"笑红尘挑衅催合修"]]],["初代大赛篇·第二幕 个人连胜购魂器",126321003,126321102,[[1,126321003,126321009,"玄子离院暗护少年"],[2,126321003,126321102,"察蝎观赛推机缘"],[3,126321004,126321004,"玄冥置换三秒夺先"],[4,126321004,126321004,"诱刀耗尽再送下台"],[5,126321004,126321004,"踏隙破炮台云罗服输"],[6,126321004,126321004,"楼顶观赛揭隐藏双强"],[7,126321004,126321004,"红尘受震获交流讯"],[8,126321005,126321005,"拍卖门前重议魂导"],[9,126321005,126321005,"信用入场为队配器"],[10,126321005,126321005,"竞得奶瓶补续航"]]],["初代大赛篇·第三幕 生灵凶刀与强敌",126321005,126321006,[[1,126321005,126321005,"压轴凶刀掀明风险"],[2,126321005,126321005,"识生灵之金购下噬灵"],[3,126321005,126321005,"窥王冬识海险遭毁"],[4,126321005,126321005,"城堡双雄惊觉护小冬"],[5,126321006,126321006,"精神一击借矛破四盾"],[6,126321006,126321006,"六十三炮摧盾压魂王"],[7,126321006,126321006,"置换救命极冰返龙卷"],[8,126321006,126321006,"冰控认出旧日恐惧"],[9,126321006,126321006,"拒弃强敌再赌团战"],[10,126321006,126321006,"斩首部署触怒楠楠"]]],["初代大赛篇·第四幕 正天逆战亮昊天",126321008,126321008,[[1,126321008,126321008,"抽签失算贝贝接令"],[2,126321008,126321008,"玄武破封双人夺胜"],[3,126321008,126321008,"留双强菜萧决意拼"],[4,126321008,126321008,"萧鼎碎裂炮震魂圣"],[5,126321008,126321008,"救治双伤三人接战"],[6,126321008,126321008,"虚射麻痹拆敌援护"],[7,126321008,126321008,"极冰破笼返台续战"],[8,126321008,126321008,"暗器破阵圣龙雷域"],[9,126321008,126321008,"借冰帝控力冻魂王"],[10,126321008,126321008,"王冬亮锤终结逆战"]]],["初代大赛篇·第五幕 险后护短备斗灵",126321008,126321010,[[1,126321008,126321008,"王言公开残阵缘由"],[2,126321008,126321008,"正选接护理雨浩醒"],[3,126321009,126321009,"晨醒悟控羞遇来客"],[4,126321009,126321009,"晨间误会谈双生秘"],[5,126321009,126321009,"程刚贪骨入室错抓"],[6,126321009,126321009,"问凶兽榜再催取刀"],[7,126321009,126321009,"单手压蚁罚其自掌"],[8,126321009,126321009,"探病见细心老师释疑"],[9,126321009,126321009,"四种融合猜想开门"],[10,126321010,126321010,"凌借极冰二人清台"]]],["初代大赛篇·第六幕 顶拍重宝引争锋",126321010,126321019,[[1,126321010,126321019,"全胜出线诸伤尽复"],[2,126321016,126321016,"日月辨炮戒躁进"],[3,126321019,126321019,"备战斗灵接顶拍请"],[4,126321019,126321019,"入顶拍见屏雅赠讯"],[5,126321019,126321019,"戴重金拍霸虎战刀"],[6,126321019,126321019,"临秒抬价购十二弹"],[7,126321019,126321019,"冰爆吸收有极冰限"],[8,126321019,126321019,"皇帝借骨结好未来"],[9,126321019,126321019,"胚胎压轴引融合欲"],[10,126321019,126321019,"帝亲访许夺冠赠骨"]]],["初代大赛篇·第七幕 重宝换器胜斗灵",126321019,126321025,[[1,126321019,126321019,"借重宝换器牵明德"],[2,126321019,126321019,"笑豪购胚胎暗敌探"],[3,126321019,126321019,"领刀收弹返店合修"],[4,126321019,126321019,"两兽论族运疑胚胎"],[5,126321020,126321020,"出战逗红尘戒轻敌"],[6,126321020,126321020,"双置换拆斗灵堡阵"],[7,126321020,126321020,"火凤破阵白虎断肢"],[8,126321020,126321020,"王言重责队长认错"],[9,126321022,126321022,"白虎连胜化敌怨"],[10,126321025,126321025,"再换无情直入四强"]]],["初代大赛篇·第八幕 生灵开眼战星罗",126321026,126321028,[[1,126321026,126321026,"戒裂迫取刀驱凶魂"],[2,126321026,126321026,"生灵之金开第三眼"],[3,126321026,126321027,"深冥一昼夜门外守护"],[4,126321027,126321027,"军议激志贝贝解压"],[5,126321027,126321028,"生命气息共修相益"],[6,126321027,126321027,"双七级压垮帝奥"],[7,126321027,126321027,"皇帝论底蕴解妹怨"],[8,126321028,126321028,"公主入列抽战星罗"],[9,126321028,126321028,"星冠双罩割裂冰火"],[10,126321028,126321028,"四魂一体重创白虎"]]],["初代大赛篇·第九幕 冰金护姐退本体",126321028,126321029,[[1,126321028,126321028,"金路消融巨锤破星"],[2,126321028,126321028,"凤凰绕击三路反杀"],[3,126321028,126321028,"公主认负邪火难平"],[4,126321028,126321028,"赛后护人与封口"],[5,126321028,126321028,"强灌邪火冰金护命"],[6,126321028,126321029,"认姐痛哭重得亲人"],[7,126321029,126321029,"喜报认亲试问换融"],[8,126321029,126321029,"雷铠初战斧转身后"],[9,126321029,126321029,"连封感官魂导控场"],[10,126321029,126321029,"本体招揽拒归遭擒"],[11,126321029,126321029,"鸡骨镇魂斗罗退敌"],[12,126321029,126321029,"海神阁缘起惊众人"]]],["初代大赛篇·第十幕 决赛揭局战日月",126321029,126321031,[[1,126321029,126321029,"姐姐劝保命少年悟器"],[2,126321030,126321030,"隐谋终揭留双生后手"],[3,126321030,126321030,"星罗示好遭婉拒"],[4,126321031,126321031,"决赛双亲影玄老压阵"],[5,126321031,126321031,"双流星截炮凤凰突阵"],[6,126321031,126321031,"台下共享换笑入雷狱"],[7,126321031,126321031,"双罩散尽高热夺命"],[8,126321031,126321031,"金蟾百炮柔兔反制"]]],["初代大赛篇·第十一幕 玄武血战破冰蟾",126321031,126321031,[[1,126321031,126321031,"黑凤夺命退台压火"],[2,126321031,126321031,"贝贝认负公爵止骂"],[3,126321031,126321031,"保玄武争留红尘兄妹"],[4,126321031,126321031,"玄武传送震离焱"],[5,126321031,126321031,"以伤留敌玄武杀"],[6,126321031,126321031,"玄老护伤震日月"],[7,126321031,126321031,"唐门毒针破定时炮"],[8,126321031,126321031,"冰蟾毒雾倒贝贝"],[9,126321031,126321031,"冰中传毒败落宸"],[10,126321031,126321031,"白虎诱敌破毒龙"]]],["初代大赛篇·第十二幕 黑凰霓裳夺桂冠",126321031,126321031,[[1,126321031,126321031,"日月弃赛逼双胜"],[2,126321031,126321031,"雷墙诱进审判落"],[3,126321031,126321031,"黑凰持刀逆双敌"],[4,126321031,126321031,"护姐无力仍请战"],[5,126321031,126321031,"双人蝶影穿炮网"],[6,126321031,126321031,"极冰压蟾锁链救"],[7,126321031,126321031,"心灵风暴断红尘"],[8,126321031,126321031,"光之霓裳定冠军"],[9,126321031,126321031,"索剑解毒两院散"],[10,126321031,126321031,"城头议史莱克立场"]]],["初代大赛篇·第十三幕 冠军归途暗流起",126321101,126370620,[[1,126321101,126321101,"夺冠醒后识海长"],[2,126321101,126321101,"恢复问姐知危局"],[3,126321101,126321101,"谢友倾心再共修"],[4,126321101,126321101,"冰床封凰待后策"],[5,126321101,126370425,"同研动心潜修追寒"],[6,126321101,126370620,"赛后暗查定拉拢国策"],[7,126321102,126321103,"领奖整装归学院"],[8,126321102,126321102,"败队归堂责后赦"],[9,126321102,126321102,"堂主察胎欲剥能"]]],["星斗历练篇·第一幕 终身七怪唐雅变",126321103,126330102,[[1,126321103,126321103,"归家受光登海神"],[2,126321103,126321103,"功过分明重治学"],[3,126321103,126321103,"终身七怪共担荣"],[4,126321103,126321103,"识穆老入地底门"],[5,126321103,126321103,"知秘不逼赢信任"],[6,126321103,126321103,"小雅执意归天斗"],[7,126321103,126330102,"闭关凝练寻己路"],[8,126321104,126321203,"退学返城处处碰壁"],[9,126321203,126321203,"暗草破匾吞铁唐"],[10,126321203,126321203,"老者救唐复仇掳人"]]],["星斗历练篇·第二幕 拜师退毒邀红尘",126330102,126330103,[[1,126330102,126330102,"同写唐门融双骨"],[2,126330102,126330102,"双班较劲选七人"],[3,126330103,126330103,"归班布控瞬破七"],[4,126330103,126330103,"两系松界强敌临"],[5,126330103,126330103,"饕餮斗毒拒交人"],[6,126330103,126330103,"海神金光退本体"],[7,126330103,126330103,"三少正式拜师"],[8,126330103,126330103,"布八器潜近史莱克"],[9,126330103,126330103,"镜红尘探视黑凰"],[10,126330103,126330103,"定交换索取门票"],[11,126330103,126330103,"收八器交魂导研究"],[12,126330103,126330103,"暮年授徒争时间"]]],["星斗历练篇·第三幕 冰爆猎熊融恐爪",126330104,126330107,[[1,126330104,126330105,"赶路约定猎环边界"],[2,126330105,126330105,"制服幼猫留生路"],[3,126330105,126330105,"合力冻困万年老猫"],[4,126330105,126330105,"冰爆重创恐爪熊"],[5,126330105,126330105,"掌骨反噬转交霍掌"],[6,126330105,126330106,"生灵护掌融恐爪"],[7,126330105,126330105,"黑凰消息引密谋"],[8,126330107,126330107,"休整试出鼎之威"]]],["星斗历练篇·第四幕 人兽相逢拓命运",126330107,126330117,[[1,126330107,126330116,"试爪后十日寻环"],[2,126330108,126330108,"邪袭引守小桃脱封"],[3,126330109,126330109,"邪药侵心蓄圣女底牌"],[4,126330116,126330116,"篝火结伴隐来历"],[5,126330117,126330117,"鼎挡猴王救维娜"],[6,126330117,126330117,"信封环脱队寻兽"],[7,126330117,126330117,"借冰威避巨人踏击"],[8,126330117,126330117,"误伤瑞兽迫赤王换兽"],[9,126330117,126330117,"强接瑞兽互换记忆"],[10,126330117,126330117,"伊老点明命运相连"],[11,126330117,126330117,"帝天许诺换回瑞兽"],[12,126330117,126330117,"帝天认瑞兽为家人"]]],["星斗历练篇·第五幕 封环启眼单兵试",126330117,126330120,[[1,126330117,126330117,"返阁惊见穆老衰败"],[2,126330117,126330119,"封环晋阶开命运眼"],[3,126330117,126330120,"误逃深林折三护卫"],[4,126330119,126330119,"穆定七日加速修炼"],[5,126330119,126330119,"双人单兵计划开训"],[6,126330119,126330119,"六兽首测尽显新爪"],[7,126330119,126330119,"审判虚弱扭转围攻"],[8,126330119,126330119,"兽测叫停改战同门"]]],["星斗历练篇·第六幕 长修别师承遗命",126330119,126340719,[[1,126330119,126330119,"疲战师兄示爪认输"],[2,126330119,126330119,"首课易容晚膳蕴神"],[3,126330120,126340719,"一年半苦学各进阶"],[4,126330120,126340719,"寻雅无果闭关自苦"],[5,126330720,126330720,"问尽复仇赠善愿"],[6,126340623,126340623,"抗命解禁另投明都"],[7,126340704,126340704,"穆托龙适时传丹护霍"],[8,126340719,126340719,"穆老临终交接阁务"],[9,126340719,126340719,"徐江入唐贝血脉定"],[10,126340719,126340719,"托两关门弟子前路"],[11,126340719,126340719,"圣龙归树穆老长逝"],[12,126340719,126340719,"帝天受命暂避史莱克"]]],["星斗历练篇·第七幕 闭关惜别赴交流",126340719,126351018,[[1,126340719,126340719,"醒悟最后赠礼四十级"],[2,126340720,126341019,"封闭三月苦修成器"],[3,126340720,126341019,"伊传亡灵消霍疑惧"],[4,126340809,126340809,"戴浩重修墓称爱妻"],[5,126341019,126341021,"玄制止苦修重定交换"],[6,126341019,126351018,"囚虐生恨觉魂报复"],[7,126341021,126341021,"离别约三事护己身"],[8,126341022,126341022,"留信离校飞抵枫叶"]]],["明都交流篇·第一幕 体测立约师徒初逢",126341023,126341024,[[1,126341023,126341023,"枫叶互换两院学员"],[2,126341023,126341023,"金翼载众初见明都"],[3,126341023,126341023,"体测显体魄暗记三器"],[4,126341023,126341023,"闭门绘录三仪构造"],[5,126341023,126341023,"监看新生暂缓一号"],[6,126341024,126341024,"抽中轩师受创意考"],[7,126341024,126341024,"魂导诸葛弩过轩考"],[8,126341024,126341024,"拒转院立十果之约"],[9,126341024,126341024,"新理念初识橘子"],[10,126341024,126341024,"观刻阵误惊冰橘子"]]],["明都交流篇·第二幕 烤肉旧情狼围初起",126341025,126341029,[[1,126341025,126341026,"静学三日勤扫实验室"],[2,126341027,126341027,"破门反击三败同学"],[3,126341027,126341027,"轩压争斗救治两伤"],[4,126341027,126341027,"轩护弟子外试避风"],[5,126341028,126341028,"飞行受限悟取舍"],[6,126341028,126341028,"香獐烤肉触旧家伤"],[7,126341029,126341029,"初乘全地形探测器"],[8,126341029,126341029,"橘吐复仇志试探霍"],[9,126341029,126341029,"熟驾出舱击杀银狼"],[10,126341029,126341029,"两女坚持同行引强狼"]]],["明都交流篇·第三幕 银狼取环舍身护伴",126341029,126341031,[[1,126341029,126341029,"山顶独守察狼围"],[2,126341029,126341029,"送球下山弩爆群狼"],[3,126341029,126341029,"尽爆底牌斩银月狼王"],[4,126341029,126341029,"抱狼滑翔脱围待吸环"],[5,126341029,126341029,"唤金狼亡灵作护卫"],[6,126341029,126341031,"双强护融合晋四十二"],[7,126341030,126341031,"返山搜霍再陷狼围"],[8,126341031,126341031,"新混乱破三王救围"],[9,126341031,126341031,"抱二女挡爆身重创"],[10,126341031,126341031,"橘缝血伤珂守阵地"]]],["明都交流篇·第四幕 皇室私刑与橘辞行",126341101,126341107,[[1,126341101,126341102,"配合取片经脉渐通"],[2,126341101,126341101,"全票受任执掌城防"],[3,126341102,126341104,"山外三日复原定情谊"],[4,126341105,126341105,"返校交损得知和入堂"],[5,126341106,126341106,"守局被捕遭皇室私刑"],[6,126341106,126341106,"橘借救霍促太子出手"],[7,126341106,126341106,"镜闯刑室霍借伤施压"],[8,126341106,126341106,"太子杀五借势定局"],[9,126341106,126341106,"帆霍配合争入堂补偿"],[10,126341106,126341107,"病房告别橘退学"]]],["明都交流篇·第五幕 地袭明德夺巨人",126341107,126371106,[[1,126341107,126341115,"休养后首入明德堂"],[2,126341107,126371106,"平叛立威渐掌火凤"],[3,126341116,126350515,"半年取录制成新推进"],[4,126350115,126350115,"成年母传六宝斗灵坠"],[5,126350515,126350515,"本体地袭明德血战"],[6,126350515,126350515,"钻甬道遇塌被迫向深"],[7,126350515,126350515,"秘密室收走金属巨人"],[8,126350515,126350515,"假宗主夺胎击裂封台"],[9,126350515,126350515,"雪帝破封霍杀敌遁回"],[10,126350515,126350515,"雪帝爆灵本源投冰帝"]]],["明都交流篇·第六幕 封雪本源百战立威",126350515,126350521,[[1,126350515,126350515,"伊莱克斯封存雪本源"],[2,126350515,126350518,"失一号封口投太子"],[3,126350519,126350519,"醒后藏宝抗搜拖离院"],[4,126350519,126350519,"解铐加料再议切磋"],[5,126350519,126350519,"隐宝复盘全院征对手"],[6,126350521,126350521,"三横幅挑衅满场敌意"],[7,126350521,126350521,"两场快胜镜借势励学"],[8,126350521,126350521,"夺怨灵胜娜娜险穿喉"],[9,126350521,126350521,"精神击倒重甲三十胜"],[10,126350521,126350521,"赢盘之后仍押全力战"]]],["明都交流篇·第七幕 鏖战剑痴入深冥",126350521,126351205,[[1,126350521,126350521,"娜娜索魂约定赛后还"],[2,126350522,126350522,"冻岩甲假爪逼判胜"],[3,126350522,126350522,"四器疾拳震破烟身"],[4,126350522,126350522,"拳剑争锋季绝尘认输"],[5,126350522,126351121,"半年守关精神海蜕变"],[6,126351121,126351205,"药浴疏脉半月复身"],[7,126351205,126351205,"无声压剑季定毕生追逐"],[8,126351205,126351205,"归还魂片娜再求救"]]],["明都交流篇·第八幕 净魂救娜入海神",126351205,126370421,[[1,126351205,126351205,"泣诉受控求解父母魂"],[2,126351208,126351208,"影遁入坛先杀黑骷髅"],[3,126351208,126351208,"净化群魂大圣灵自灭"],[4,126351208,126351208,"引九人入唐毁坛报院"],[5,126351208,126360807,"监察搜遍各国邪教无踪"],[6,126351208,126361209,"低调研器传千图入阁"],[7,126351210,126361209,"学院助唐门建址接炮单"],[8,126360422,126370421,"独行星斗熟林路"],[9,126360429,126360429,"羊形遗种激活封印"],[10,126360620,126360620,"恩臣失礼受命横死"],[11,126360620,126360620,"两极限划下攻院边界"],[12,126360623,126360623,"投人试谷验证杀局"]]],["明都交流篇·第九幕 冬归重逢援橘营",126360910,126361210,[[1,126360910,126361209,"世子谋独立太子决平叛"],[2,126361209,126361209,"奔逃遇王冬拦剑重逢"],[3,126361209,126361209,"浩冬再合黄金路破剑"],[4,126361209,126361209,"认罚入院诉情允归家"],[5,126361209,126361209,"允游历劝卸重压安眠"],[6,126361210,126361210,"赠双翼托巨宝惹误会"],[7,126361210,126361210,"逐飞假坠和解闻炮震"],[8,126361210,126361210,"远察识故人投围援橘"],[9,126361210,126361210,"冲阵心灵风暴歼八十"],[10,126361210,126361210,"三融合杀赵洋霍护王伤"]]],["明都交流篇·第十幕 伤复携冬闯昊天",126361210,126361216,[[1,126361210,126361211,"王橘治背霍醒省轻敌"],[2,126361211,126361211,"五味饭报恩婉拒军方"],[3,126361211,126361211,"橘守复仇拒随爱远走"],[4,126361212,126361212,"珂送别留唐门退路"],[5,126361212,126361214,"滑行一日停工重制翼"],[6,126361216,126361216,"云海启悟转化精神形"],[7,126361216,126361216,"探测失灵入堡受试威"],[8,126361216,126361216,"辨献祭家长改观护关"],[9,126361216,126361216,"玉床解封至四十七遇变"],[10,126361216,126361216,"绝境共信天梦献本源"]]],["明都交流篇·第十一幕 燃识留魂雪婴生",126361216,126361219,[[1,126361216,126361216,"散宗人两宗主破冰救客"],[2,126361216,126361216,"神火引丹重塑雪胚胎"],[3,126361216,126361216,"伊莱克斯燃识救徒留灰环"],[4,126361217,126361217,"重伤醒来识海空两印"],[5,126361217,126361217,"伊留影释魂灵霍再恸"],[6,126361218,126361218,"独处定志同王约守秘密"],[7,126361219,126361219,"半日讲友谊两叔认可"],[8,126361219,126361219,"牛天修海约共研魂灵"],[9,126361219,126361219,"雪婴破壳反哺认父"],[10,126361219,126361219,"四橙环寄冰武魂晋王"]]],["明都交流篇·第十二幕 雪域试泰制器百日",126361219,126370421,[[1,126361219,126361220,"一夜蜕体牛天指进化"],[2,126361220,126361220,"泰空手挡尽霍连招"],[3,126361220,126361220,"雪舞冰域帝掌逼泰开魂"],[4,126361220,126361221,"峰顶静修磨合雪三绝"],[5,126361222,126361222,"王归误认亲女霍吐秘"],[6,126361222,126361222,"牛天授蓝囊留父考验"],[7,126361222,126361223,"南行别王返日月收尾"],[8,126361223,126370421,"百廿日制器备招轩"],[9,126361224,126361224,"告同门女身筹缘会"],[10,126370124,126370124,"白虎入九环隐强境"]]],["明都交流篇·第十三幕 奇作换鳞别明德",126370323,126370423,[[1,126370323,126370323,"借赛重排金属私路"],[2,126370420,126370420,"双控金属人首飞录影"],[3,126370421,126370421,"两作动轩婉拒密瓶换"],[4,126370421,126370421,"离堂留密瓶报旧恩"],[5,126370422,126370422,"辞前双战破剑留胜疑"],[6,126370422,126370422,"赠弩引拆自毁索九级"],[7,126370422,126370423,"激怒抬价换半单三十鳞"],[8,126370422,126370422,"取影成形误认姊身"],[9,126370422,126370422,"借人世记忆化形出林"]]],["海神缘篇·第一幕 龙皇截途惊见秋影",126370423,126370425,[[1,126370423,126370423,"换回同学分队防截归"],[2,126370423,126370423,"蝎虎截路龙皇三击逼言"],[3,126370423,126370423,"借日净魂助仙破蝎虎"],[4,126370423,126370423,"掌剑逼龙越约玄接归"],[5,126370423,126370423,"归途听双龙百年纠葛"],[6,126370423,126370423,"返家惊见秋儿逐影失踪"],[7,126370423,126370424,"重聚论经营连夜整铸堂"],[8,126370424,126370424,"单身夜拒戴赌看贝醉"],[9,126370424,126370425,"黄金树前泣归午后习规"]]],["海神缘篇·第二幕 灯下摘笠述少年",126370424,126370623,[[1,126370424,126370623,"缓察邪教玄老急练"],[2,126370425,126370425,"湖灯开缘徐换首莲位"],[3,126370425,126370425,"徐揭楠笠夜柳越界落水"],[4,126370425,126370425,"电光佯攻摘金乌笠"],[5,126370425,126370425,"雪女索五笠初示魂灵"],[6,126370425,126370425,"巨炮虚张气柱取三笠"],[7,126370425,126370425,"留灯择缘同门保过关"],[8,126370425,126370425,"一分钟自述菜头诉真心"],[9,126370425,126370425,"橙环布雪台再展伙伴"]]],["海神缘篇·第三幕 缘定冬儿霓裳归",126370425,126370425,[[1,126370425,126370425,"徐泣退水楠唤回拥"],[2,126370425,126370425,"莲花互让鼎上定情"],[3,126370425,126370425,"三女择霍薄冰候答"],[4,126370425,126370425,"楚落水言哄伍求例"],[5,126370425,126370425,"王言越众牵寒归"],[6,126370425,126370425,"岸边立界牵手观缘"],[7,126370425,126370425,"牵手认冬迎五人挑战"],[8,126370425,126370425,"虚弱分阵冰域定五人"],[9,126370425,126370425,"霓裳解冻冬儿现真容"]]],["海神缘篇·第四幕 魂契入阁备猎环",126370425,126370428,[[1,126370425,126370426,"秋影成谜认情交封囊"],[2,126370426,126370426,"阁会述异师雪灵来历"],[3,126370426,126370426,"红密立研暂缓兽谈"],[4,126370426,126370426,"赠契约获隔代继承"],[5,126370426,126370426,"查秋途被训重逢周师"],[6,126370426,126370426,"双颜相对查黄金龙"],[7,126370426,126370427,"契约入库夜归再同修"],[8,126370426,126370428,"三日磨熊拘其魂"]]],["唐门壮大篇·第一幕 七怪再聚磨战阵",126370427,126370429,[[1,126370427,126370427,"猎环待批七怪约学长"],[2,126370427,126370427,"王言重述七怪护荣"],[3,126370427,126370427,"换阵破金乌徐遭缚"],[4,126370427,126370427,"困楚后晃金真身定败"],[5,126370427,126370427,"王评保留七怪再磨合"],[6,126370427,126370429,"增护获准八人赴星斗"],[7,126370428,126370428,"轩私赠自走炮台"],[8,126370429,126370429,"烤鱼聚队共享换主控"],[9,126370429,126370429,"双阵困猿蝶陨留末击"],[10,126370429,126370429,"队长双责调配墨成帝"]]],["唐门壮大篇·第二幕 双王取环逢猎熊",126370429,126370430,[[1,126370429,126370429,"深林择营轮守到双王"],[2,126370429,126370429,"热饼争执触旧伤"],[3,126370429,126370429,"夜述母亲怀饼恩"],[4,126370429,126370429,"月华金升破狒围"],[5,126370429,126370429,"让王环约路布冻尸"],[6,126370429,126370429,"冻尸爆狮失环护营"],[7,126370430,126370430,"晨成六环饼话暖冬"],[8,126370430,126370430,"金枪歼墨豹显神器"],[9,126370430,126370430,"伪宗藏实力随三老"],[10,126370430,126370430,"探产熊识夺幼陷阱"]]],["唐门壮大篇·第三幕 枪断三邪命运融",126370430,126370501,[[1,126370430,126370430,"两雷破围潜穴夺幼"],[2,126370430,126370430,"秋助母返三命兽围攻"],[3,126370430,126370430,"冰域救秋枪断母魂"],[4,126370430,126370430,"奔逃遇袭意外魂融"],[5,126370430,126370430,"净魂金甲退敌伤遁"],[6,126370430,126370430,"龙吟定名循记寻队"],[7,126370430,126370430,"紫果遭毁仍分热饼"],[8,126370430,126370430,"狼猿合击龙铠护生"],[9,126370430,126370430,"缝创喂生血双双昏"],[10,126370430,126370430,"三邪退遁主队循声"],[11,126370430,126370501,"重逢验生冬信无疑"]]],["唐门壮大篇·第四幕 救伤育幼各取环",126370430,126370504,[[1,126370430,126370502,"辞校追剑客寄唐门"],[2,126370501,126370501,"述险留隐催复幼熊"],[3,126370501,126370501,"复幼问食双女敞谈"],[4,126370501,126370501,"剖狼三骨定分与捐"],[5,126370501,126370502,"养伤携幼再入核心"],[6,126370502,126370502,"自走炮护幼启新议"],[7,126370502,126370502,"识拓印待双兽力竭"],[8,126370502,126370502,"围炮留双兽各得环"],[9,126370502,126370504,"猎毕归家携幼返阁"]]],["唐门壮大篇·第五幕 剑师入门双队成",126370504,126370506,[[1,126370504,126370505,"歇眠误会初吻散羞"],[2,126370505,126370505,"人形演示获试点支持"],[3,126370505,126370505,"双队机会七怪择唐门"],[4,126370505,126370505,"访师遇剑痴秋接战"],[5,126370505,126370505,"两击折剑迎入唐门"],[6,126370505,126370505,"轩师入宗接掌魂器"],[7,126370505,126370505,"携双幼熊同贺新门"],[8,126370505,126370506,"通宵议器定专修路"],[9,126370506,126370506,"求炮台墨轩誓入门"],[10,126370506,126370506,"烟攻龟守以和收场"]]],["唐门壮大篇·第六幕 金枪破阵留手情",126370506,126370520,[[1,126370506,126370506,"剑寂逼出光龙雷域"],[2,126370506,126370506,"议剑配合定情共修"],[3,126370506,126370520,"借资援建魂堂改轩堂"],[4,126370507,126370507,"双队定名宣布新规"],[5,126370507,126370507,"渡湖认冬秋儿立威"],[6,126370507,126370507,"光蝶破召唤连取四胜"],[7,126370507,126370507,"炮台锁空宁天败阵"],[8,126370507,126370507,"金枪传身破炮台"],[9,126370507,126370507,"冰域诱掌互留余地"],[10,126370507,126370507,"解冻触怒误会伤冬"]]],["唐门壮大篇·第七幕 天梦为灵拆封囊",126370507,126370508,[[1,126370507,126370507,"识海重逢天梦成灵"],[2,126370507,126370507,"玉环化盾发现封囊"],[3,126370507,126370508,"借梦解封静夜复神"],[4,126370508,126370508,"惊闻暗伤弃言求药"],[5,126370508,126370508,"拦途同行急飞天斗"],[6,126370508,126370508,"无声离阁众寻失踪"],[7,126370508,126370508,"封印早破双主忧险"],[8,126370508,126370508,"双腿融骨实得瞬移"],[9,126370508,126370508,"误入空域留手脱围"],[10,126370508,126370508,"林稀觉险仍为冬前行"]]],["唐门壮大篇·第八幕 冰火险途试真心",126370508,126370509,[[1,126370508,126370509,"识瘴改台夜议冰火"],[2,126370509,126370509,"双发空爆破云降毒林"],[3,126370509,126370509,"极寒换罩竖眼定谷"],[4,126370509,126370509,"碧磷反火逼退高空"],[5,126370509,126370509,"跪求弱点分途重定计"],[6,126370509,126370509,"秋返雪女寒护破阵"],[7,126370509,126370509,"避藤降谷见冰火奇境"],[8,126370509,126370509,"试花知语幽幽迎客"],[9,126370509,126370509,"索书逢试制秋独受药"],[10,126370509,126370509,"露入灵眸秋威逼问真"],[11,126370509,126370509,"双瞳质变再问退路"]]],["唐门壮大篇·第九幕 雪剑夺书血摘红",126370509,126370517,[[1,126370509,126370509,"阳泉护火女初战受挫"],[2,126370509,126370509,"借冰唤帝威压取书"],[3,126370509,126370509,"躯干纳冰缓解欲爆"],[4,126370509,126370509,"还宝过关秘录认先祖"],[5,126370509,126370511,"辨药补典留五次善缘"],[6,126370509,126370517,"十日遍寻等来归讯"],[7,126370511,126370511,"冰血难融饮火摘红"],[8,126370511,126370513,"秋求救草负伤者归院"],[9,126370513,126370513,"门前护短对峙待说明"]]],["唐门壮大篇·第十幕 两女护爱熬昏伤",126370513,126370619,[[1,126370513,126370513,"秋述求草众知真相"],[2,126370513,126370513,"心血连命冬接爱人"],[3,126370513,126370513,"群医辨乱静养保生"],[4,126370513,126370527,"半月守护唤醒伤者"],[5,126370513,126370619,"实战磨合逼强学院队"],[6,126370523,126370523,"六环试出森蚺真身"],[7,126370528,126370528,"醒察内乱冬追锦囊"]]],["唐门壮大篇·第十一幕 引寒复魂坐椅出征",126370528,126370917,[[1,126370528,126370530,"精神显形获援亦受罚"],[2,126370530,126370608,"绘体十日定分步疗法"],[3,126370608,126370609,"先通下肢再修手脉"],[4,126370610,126370610,"开胸祛火封三肢复魂"],[5,126370610,126370619,"通脉养身黄金椅代步"],[6,126370616,126370616,"求冠药推七十门槛"],[7,126370617,126370707,"学院入股土师筑工厂"],[8,126370618,126370917,"商会供金推动材料涨价"],[9,126370619,126370619,"战前留守剑痴请同行"],[10,126370619,126370619,"血镇反对准邪参赛"],[11,126370619,126370619,"压融稳势练成换阵"]]],["明都大赛篇·第一幕 轮椅赴明初逢雅",126370620,126370620,[[1,126370620,126370620,"轮椅出城显意服同门"],[2,126370620,126370620,"园中议军待位筹大赛"],[3,126370620,126370620,"城外歇炊结善天甲"],[4,126370620,126370620,"一剑碎铠却不杀人"],[5,126370620,126370620,"抵明探馆久公主赠令"],[6,126370620,126370620,"体测重逢唐雅伤贝"],[7,126370620,126370620,"核龄入低房病中交权"],[8,126370620,126370620,"持令告急震动公主"],[9,126370620,126370620,"护卫试压许追客致歉"],[10,126370620,126370620,"弩炮揭密封诱来订单"]]],["明都大赛篇·第二幕 采购双约摄政开赛",126370620,126370624,[[1,126370620,126370622,"专程返国验炮复明"],[2,126370620,126370621,"夜思延战翌日报商议"],[3,126370621,126370621,"领队探病贝隐唐雅"],[4,126370621,126370621,"贝述童养旧约难解"],[5,126370621,126370621,"改貌藏技备淘汰首战"],[6,126370621,126370621,"顶层谈失恋劝保自尊"],[7,126370622,126370622,"新规争议两国客撞门"],[8,126370622,126370622,"两国同签唐门采购"],[9,126370623,126370624,"抽签入场摄政开赛"],[10,126370624,126370624,"毒控六胜试出护罩"]]],["明都大赛篇·第三幕 雪灵连胜收秋秋",126370624,126370625,[[1,126370624,126370624,"夜讯本体强援潜都"],[2,126370624,126370624,"梦缠旧识冬怒护霍"],[3,126370624,126370624,"皇室查霍堂主求杀"],[4,126370625,126370625,"雪女连冻地龙三人"],[5,126370625,126370625,"泯灭受制赌入唐门"],[6,126370625,126370625,"暗中冲击拿满十二"],[7,126370625,126370625,"母定期限秋秋入门"],[8,126370625,126370625,"吞魂首杀逼退天都"],[9,126370625,126370625,"疑闻小桃精神轻唤"],[10,126370625,126370625,"午宴欢迎又争住处"]]],["明都大赛篇·第四幕 七盾逆时换组晋",126370625,126370721,[[1,126370625,126370625,"闯房撞见恋人表意"],[2,126370627,126370628,"首轮收官晋住凉棚"],[3,126370628,126370628,"戴破天甲两胜换人"],[4,126370628,126370628,"轮换练兵个人四分"],[5,126370628,126370628,"七盾合一逼出危机"],[6,126370628,126370628,"逆时增幅合破七盾"],[7,126370628,126370628,"轮换练兵兼筹购金"],[8,126370628,126370721,"三遣失踪星云断讯"],[9,126370629,126370629,"徐破蛇发两胜退场"],[10,126370629,126370629,"四人团胜保力晋级"]]],["明都大赛篇·第五幕 地下立威遇宿敌",126370629,126370704,[[1,126370629,126370629,"货源被占转报地下赛"],[2,126370629,126370629,"切桌制器双过资格"],[3,126370629,126370629,"杀管事立邪师威势"],[4,126370629,126370629,"净魂假身份收晨安"],[5,126370629,126370629,"返店析盟预感暗局"],[6,126370629,126370629,"橘揭女身平摄政疑"],[7,126370630,126370701,"避硬拼以小分晋级"],[8,126370702,126370702,"精封奶瓶以利固线"],[9,126370702,126370703,"同组再遇定战宿敌"],[10,126370704,126370704,"宿敌列阵冷心待战"]]],["明都大赛篇·第六幕 冰雪破日月旧队",126370704,126370705,[[1,126370704,126370704,"光神反炮暗芒取命"],[2,126370704,126370704,"百米疾进拆重炮台"],[3,126370704,126370704,"判后偷袭百米反杀"],[4,126370704,126370704,"冷令换将银网止冲"],[5,126370704,126370704,"针麻穿心制止续战"],[6,126370704,126370704,"日月退团唐门扬名"],[7,126370704,126370704,"治伤倾心重拾自我"],[8,126370705,126370705,"夜赛护主拒绝欺侮"],[9,126370705,126370705,"快刀抢先赌失三十万"],[10,126370705,126370705,"重取生灵裁决木桌"]]],["明都大赛篇·第七幕 换阵封龙再取胜",126370706,126370706,[[1,126370706,126370706,"剑意护队识破旧生"],[2,126370706,126370706,"六芒诱步昊天断刺"],[3,126370706,126370706,"吞血反噬蝙蝠自亡"],[4,126370706,126370706,"姐越规复仇判负"],[5,126370706,126370706,"抡鼎耗甲震败长刀"],[6,126370706,126370706,"三秒封蚺连鼎伤敌"],[7,126370706,126370706,"制导分阵先退刺客"],[8,126370706,126370706,"换位夹杀蝠分身逃"],[9,126370706,126370706,"女神雪域封双核心"],[10,126370706,126370706,"解冻附约剑痴领战"]]],["明都大赛篇·第八幕 金属黑赛添新友",126370706,126370714,[[1,126370706,126370706,"报捷卸压贝藏实情"],[2,126370706,126370706,"公主惊闻密报续查"],[3,126370707,126370707,"黑赛对抗重注入场"],[4,126370707,126370707,"土法精工相约试炮"],[5,126370707,126370707,"错向自轰轮椅取胜"],[6,126370707,126370707,"酒座谈技索留成品"],[7,126370707,126370707,"酒助化冰谈成留用"],[8,126370708,126370714,"连胜养力静候学院"],[9,126370709,126370709,"边帅得炮看重常兵"],[10,126370713,126370713,"冠军之心凝聚新队"]]],["明都大赛篇·第九幕 金龙枪决红尘恋",126370713,126370714,[[1,126370713,126370713,"摄政许冠邪宗扫路"],[2,126370714,126370714,"黄金疾袭枪吞骷髅师"],[3,126370714,126370714,"蓄枪逼退梦借裁判"],[4,126370714,126370714,"嗜血威退叠罩游斗"],[5,126370714,126370714,"九耀拦龙时锁破控"],[6,126370714,126370714,"龙伤冰蟾衰线夺生"],[7,126370714,126370714,"冰铠龙吟暗助破眷恋"],[8,126370714,126370714,"揭女身护判学院晋级"],[9,126370714,126370714,"坦白融合护伤再赴赛"],[10,126370714,126370714,"精元示利重注争前三"]]],["明都大赛篇·第十幕 晨露授法灰环醒",126370714,126400717,[[1,126370714,126370714,"示弱对赌黑暗青龙"],[2,126370714,126370715,"独造复盾压线完工"],[3,126370714,126370714,"邪教观盾欲收天才"],[4,126370714,126370714,"失尾查底晨安藏线"],[5,126370714,126400717,"笑伤后久养恢复元气"],[6,126370715,126370715,"捕球反炮雷霆晋三"],[7,126370715,126370715,"灰环解封凋零破罩"],[8,126370715,126370715,"赌物兑现择巷脱身"],[9,126370715,126370715,"信任赠刀冬拒卧底"],[10,126370715,126370715,"遗影授法明灰环本质"]]],["明都大赛篇·第十一幕 贝归试界分双赛",126370715,126370719,[[1,126370715,126370715,"贝复会餐共让榜首"],[2,126370715,126370715,"半位面试行重定约束"],[3,126370716,126370716,"乱披风争强及时止斗"],[4,126370716,126370716,"责违队令护臂和解"],[5,126370718,126370718,"分区避同门抽雪魔"],[6,126370718,126370719,"防本体伏兵双赛备战"],[7,126370719,126370719,"日积化冰左臂复动"],[8,126370719,126370719,"冰帝醒来解明末环"],[9,126370719,126370719,"夺徒许刀惩浮弟"],[10,126370719,126370719,"欲洗天才改为盯收"]]],["明都大赛篇·第十二幕 骄阳借日擂台胜",126370720,126370720,[[1,126370720,126370720,"赛前姐妹释意祝胜"],[2,126370720,126370720,"御医稳伤堂主被拢"],[3,126370720,126370720,"踩罩压飞移位锁喉"],[4,126370720,126370720,"太阳耀场强敌蓄势"],[5,126370720,126370720,"借日提纯四胜出线"],[6,126370720,126370720,"论器立愿护国止战"],[7,126370720,126370720,"观剑破龙雷霆翻局"],[8,126370720,126370720,"排查本体定首发"]]],["明都大赛篇·第十三幕 双生龙合败雪魔",126370720,126370720,[[1,126370720,126370720,"星罗退赛公主警示"],[2,126370720,126370720,"强攻诱怒复刻换掌"],[3,126370720,126370720,"幻影诱腿反盾断骨"],[4,126370720,126370720,"女神凝帖伤敌认负"],[5,126370720,126370720,"水域卸势换判认输"],[6,126370720,126370720,"授意偏判促两伤"],[7,126370720,126370720,"拒修协商即刻团战"],[8,126370720,126370720,"机炮抢先本体反控"],[9,126370720,126370720,"缚龙连融留命取胜"],[10,126370720,126370720,"胜后释怨相惜约战"],[11,126370720,126370720,"认清差距仍欲尽收"],[12,126370720,126370720,"拒绝含混同行邀约"]]],["明都大赛篇·第十四幕 仓谋封城争出线",126370720,126370722,[[1,126370720,126370720,"夜会晨安订金购材"],[2,126370720,126370720,"分神追踪寻得真仓"],[3,126370720,126370720,"亲巡西山未见重伏"],[4,126370721,126370721,"交底封城引见学院"],[5,126370721,126370721,"西山疑路学院护归"],[6,126370721,126370721,"拒刺保生各筹行动"],[7,126370722,126370722,"双龙立约单场争席"],[8,126370722,126370722,"黄金压雷膝落定胜"]]],["明都大赛篇·第十五幕 唤雅弃胜团破邪",126370722,126370722,[[1,126370722,126370722,"励众守门贝先迎邪"],[2,126370722,126370722,"凝雷锁舌四掌破邪"],[3,126370722,126370722,"破鞭震海圣龙灭骨"],[4,126370722,126370722,"重逢情网唤旧忆"],[5,126370722,126370722,"抱枪唤雅认负救命"],[6,126370722,126370722,"谎称暗通稳住师弟"],[7,126370722,126370722,"接下弃胜隐援入台"],[8,126370722,126370722,"换辅破虚镇骨分敌"],[9,126370722,126370722,"骨龙真身连破诸防"],[10,126370722,126370722,"白银扰识冰爆借杀"],[11,126370722,126370722,"蝶龙合三冰雪终杀"],[12,126370722,126370722,"弟子尽殁教主欲抓"]]],["明都大赛篇·第十六幕 退邪会盟宫变起",126370722,126370723,[[1,126370722,126370722,"扬名同庆仇敌退场"],[2,126370722,126370722,"师生会商改议配合"],[3,126370722,126370722,"平民小馆再结行动"],[4,126370722,126370722,"三面示威西伏待选"],[5,126370722,126370722,"借邪图霸预候来敌"],[6,126370722,126370722,"血月毁阁炮林退敌"],[7,126370722,126370722,"锁住三面再逼西行"],[8,126370722,126370722,"明德尽毁老帝骤逝"],[9,126370722,126370722,"借灾安内催仇留西"],[10,126370723,126370723,"探贝识伤再嘱保命"]]],["明都大赛篇·第十七幕 分神赴赛暗潜仓",126370723,126370723,[[1,126370723,126370723,"认橘警信定西退路"],[2,126370723,126370723,"赴夕水闻规见重弹"],[3,126370723,126370723,"卵化分神双线启行"],[4,126370723,126370723,"三盟竞奖怒命杀敌"],[5,126370723,126370723,"珍金留才大楼随行"],[6,126370723,126370723,"日月神针升空示奖"],[7,126370723,126370723,"分神制壳隐忍候归"],[8,126370723,126370723,"付余验货保住商路"],[9,126370723,126370723,"双九八战龙皇撤退"],[10,126370723,126370723,"候援离仓刺李取钥"]]],["明都大赛篇·第十八幕 取金盗库压线成甲",126370723,126370723,[[1,126370723,126370723,"循码潜降破守入仓"],[2,126370723,126370723,"母金蚀门蝶龙破守"],[3,126370723,126370723,"择金窥军善后传警"],[4,126370723,126370723,"见信分流先出西郊"],[5,126370723,126370723,"失忠管事升梯困返"],[6,126370723,126370723,"护贝出城隐林接赛"],[7,126370723,126370723,"归魂刻阵压线成甲"],[8,126370723,126370723,"临检缓神入甲复行"],[9,126370723,126370723,"凝冰腐光巧钻难金"],[10,126370723,126370723,"技巧晋级错开同门"]]],["明都大赛篇·第十九幕 灾爆夺冠出西山",126370723,126370723,[[1,126370723,126370723,"强破深仓撞上倒计"],[2,126370723,126370723,"金罩顶刀近炮夺命"],[3,126370723,126370723,"灵甲假拙拳震若若"],[4,126370723,126370723,"圣剑灭邪惊动五老"],[5,126370723,126370723,"光明亡灵藏天使"],[6,126370723,126370723,"领奖受围邪凤招子"],[7,126370723,126370723,"仓爆连灾玄抢双徒"],[8,126370723,126370723,"钻地东逃避开封兵"],[9,126370723,126370723,"西山问责同门共担"],[10,126370723,126370723,"逼情杀侣血祭湖"]]],["乾坤问情篇·第一幕 湖锁问情剖旧念",126370723,126370724,[[1,126370723,126370723,"旧路重现抱团候明"],[2,126370723,126370724,"三力同修紫金复元"],[3,126370723,126370723,"内应引踪双案刺帅"],[4,126370723,126370723,"借明都惨祸成死神"],[5,126370724,126370724,"雾锁天地标林求路"],[6,126370724,126370724,"亡灵说清师长释疑"],[7,126370724,126370724,"金潮牵众辨问情"],[8,126370724,126370724,"巫宁舍命各诉真心"],[9,126370724,126370724,"贝愿舍身求雅归常"],[10,126370724,126370724,"乐萱剖心贝闻旧爱"]]],["乾坤问情篇·第二幕 生死问爱同闯关",126370724,126370724,[[1,126370724,126370724,"戴朱痛问辨相守"],[2,126370724,126370724,"三心连问各明所爱"],[3,126370724,126370724,"萧和生死问出重担"],[4,126370724,126370724,"江顾慈母徐受三鞭"],[5,126370724,126370724,"徐再受罚双友落险"],[6,126370724,126370724,"近身连控破巫宁"],[7,126370724,126370724,"戴愿让关朱求同行"],[8,126370724,126370724,"甲拳幻域战秋让关"]]],["乾坤问情篇·第三幕 舍关救父再救兄",126370724,126370724,[[1,126370724,126370724,"贝徐困城燃命相救"],[2,126370724,126370724,"戴朱化卫同担救父"],[3,126370724,126370724,"暂压旧怨共接军危"],[4,126370724,126370724,"假环震帅真探截路"],[5,126370724,126370724,"崩山护兵神针退刺"],[6,126370724,126370724,"舍关换回百兵生机"],[7,126370724,126370724,"留针念父再接救令"],[8,126370724,126370724,"释叶同援探眼寻兄"],[9,126370724,126370724,"魂击止命冰爆断追"],[10,126370724,126370724,"城外别叶回谷复伤"]]],["乾坤问情篇·第四幕 真心各明死生炼",126370724,126370724,[[1,126370724,126370724,"死生重铸逼战无名"],[2,126370724,126370724,"逐蜈护朱急断毒路"],[3,126370724,126370724,"重临旧屋弃仪护江"],[4,126370724,126370724,"旧情照见江徐释结"],[5,126370724,126370724,"草原问爱放下旧念"],[6,126370724,126370724,"峰顶重压诱跃深谷"],[7,126370724,126370724,"虚影见雅获药指引"],[8,126370724,126370724,"幻敌逼仇萧许共担"],[9,126370724,126370724,"冰峰争锋见霍停战"],[10,126370724,126370724,"幕后父声坚持磨砺"],[11,126370724,126370724,"苦战终止重返冻身"]]],["乾坤问情篇·第五幕 舍命救冬梦暂沉",126370724,126380330,[[1,126370724,126370724,"冬先舍命秋抱归途"],[2,126370724,126370724,"众归观幕痛见冬逝"],[3,126370724,126370724,"问情派奖各带所求"],[4,126370724,126370724,"拒换所爱喂红续命"],[5,126370724,126370724,"免考出谷独退邪封"],[6,126370724,126370725,"绕飞出境分护送医"],[7,126370724,126370724,"秋别伤地独自归家"],[8,126370724,126380330,"镜病渐复重任天斗"],[9,126370724,126370726,"赛后搜唐五落空受责"]]],["日升营救篇·第一幕 辞冬复腿再谋援囚",126370725,126371024,[[1,126370725,126370726,"送冬归堡顶压拜别"],[2,126370725,126370808,"纳才储金同候母讯"],[3,126370725,126370924,"绘影遍问草药无名"],[4,126370725,126371024,"谷后暗寻始终无讯"],[5,126370728,126371012,"死关融冰双腿复全"],[6,126370728,126370927,"双女磨剑转试玄武"],[7,126370731,126370731,"登位认叶巩固后盾"],[8,126370808,126370808,"圣剑泯灭仍让剑痴"],[9,126370808,126370808,"母俘确讯谋救待机"],[10,126370809,126371008,"静局登帝扩堂交炮"],[11,126370812,126370812,"言护双女添六环"]]],["日升营救篇·第二幕 领队换翼海陆迂回",126370825,126371031,[[1,126370825,126370825,"送双熊留居落日"],[2,126370918,126371017,"俘后受虐被迫役使"],[3,126371001,126371031,"垫金精装六十一台"],[4,126371001,126371031,"拆巨甲制单兵战铠"],[5,126371012,126371012,"思拳念剑震退玄武"],[6,126371012,126371012,"定址援囚霍受领队"],[7,126371012,126371012,"粉花逢识救雅见路"],[8,126371012,126371012,"校门控争约束秋秋"],[9,126371012,126371013,"归阁议援换翼出城"],[10,126371013,126371013,"七翼绕林南下临海"],[11,126371013,126371013,"冰上捕鱼海边共炊"]]],["日升营救篇·第三幕 租船混城夜识囚影",126371014,126371017,[[1,126371014,126371014,"绕海入港订船留路"],[2,126371014,126371016,"诱匪入巷转赴日升"],[3,126371014,126371015,"八强越境尽毁军备"],[4,126371015,126371015,"边报入宫暂缓邪战"],[5,126371017,126371017,"凶地察命决意相助"],[6,126371017,126371017,"亡灵诱警六人混城"],[7,126371017,126371017,"静封魂力独过扫描"],[8,126371017,126371017,"谨探城防尚无囚影"],[9,126371017,126371017,"两灵苏醒另议头骨"]]],["日升营救篇·第四幕 净怨救友唤回小桃",126371018,126371019,[[1,126371018,126371018,"夜探偶见受困风凌"],[2,126371018,126371018,"三式思念破怨归尘"],[3,126371018,126371019,"清场救人静养余情"],[4,126371019,126371019,"轻唤创伤定先救众"],[5,126371019,126371019,"隔绝屋内装配巨器"],[6,126371019,126371019,"剑心开窍相守定情"],[7,126371019,126371019,"借命运感寻到水口"],[8,126371019,126371019,"精神潜牢识药窥隙"],[9,126371019,126371019,"认姐泄波险脱黑火"],[10,126371019,126371019,"负伤唤姐止掌颈前"],[11,126371019,126371019,"吸暗唤回失散姐姐"]]],["日升营救篇·第五幕 配药开牢南阵夺路",126371019,126371024,[[1,126371019,126371019,"暗置石雷剑重爱人"],[2,126371020,126371020,"分水验毒配成解药"],[3,126371020,126371020,"夜约内应查得母踪"],[4,126371021,126371023,"暗投解药联众待机"],[5,126371022,126371023,"双生感死引众追凶"],[6,126371022,126371022,"三波弩火破阵夺天"],[7,126371024,126371024,"分头就位承诺留救"],[8,126371024,126371024,"冻河冰爆开牢暴起"],[9,126371024,126371024,"借镜换位直捣南营"],[10,126371024,126371024,"开洞控场众破援兵"],[11,126371024,126371024,"援来过早返城接友"]]],["日升营救篇·第六幕 救母遇伏燃念诛邪",126371024,126371024,[[1,126371024,126371024,"破阵配翼分途向海"],[2,126371024,126371024,"借责拖兵随追护弟"],[3,126371024,126371024,"潜院断锁救出南母"],[4,126371024,126371024,"回店遇伏碎身成警"],[5,126371024,126371024,"回放动情幻遁仍困"],[6,126371024,126371024,"秋援开眼改命合力"],[7,126371024,126371024,"融合迎剑难破封号"],[8,126371024,126371024,"为送秋归点燃精海"],[9,126371024,126371024,"燃念破剑再斩巫雨"]]],["日升营救篇·第七幕 瑞兽献祭载运诀别",126371024,126371101,[[1,126371024,126371024,"金心载逃临危认爱"],[2,126371024,126371024,"瑞兽献祭扑灭魂火"],[3,126371024,126371024,"命运头骨融入诀别"],[4,126371024,126371024,"降临失效怒令集兽"],[5,126371024,126371024,"惊闻燃海孤身追寻"],[6,126371024,126371030,"七彩静融母女守护"],[7,126371025,126371025,"清点缺员咬牙开船"],[8,126371025,126371025,"夺责杀将宫廷生隙"],[9,126371030,126371030,"金光越隙蝶龙交映"],[10,126371030,126371101,"归队无讯忧中应警"]]],["兽神传灵篇·第一幕 孤寻邪眼兽潮压城",126371031,126371101,[[1,126371031,126371031,"醒后含悲托警独行"],[2,126371031,126371031,"避兽未果双敌毙命"],[3,126371031,126371031,"命运克眼焚魂取环"],[4,126371031,126371031,"免疫承怒残力穿甲"],[5,126371101,126371101,"黑云压境全城备战"],[6,126371101,126371101,"索人不从黑炎开战"],[7,126371101,126371101,"三十二弩炮截兽锋"],[8,126371101,126371101,"碧翼护军鹰影争锋"],[9,126371101,126371101,"金龙留魂护玄化饕"],[10,126371101,126371101,"树魂助饕暂封兽神"]]],["兽神传灵篇·第二幕 联炮杀虎爆盾护妻",126371101,126371102,[[1,126371101,126371101,"报明献祭获允助防"],[2,126371101,126371101,"轮守火墙挡住首潮"],[3,126371101,126371102,"夜潮耗尽储瓶重炮"],[4,126371101,126371102,"红环晋圣赶回危城"],[5,126371102,126371102,"联动红线灭虎退军"],[6,126371102,126371102,"售环换资密告耗能"],[7,126371102,126371102,"四凶合围弹火迎军"],[8,126371102,126371102,"强突伤熊爆盾护妻"],[9,126371102,126371102,"危时诉尽多年暗爱"],[10,126371102,126371102,"生死误会真心相认"]]],["兽神传灵篇·第三幕 亡灵退兽平生存争",126371102,126371104,[[1,126371102,126371102,"肉搏将溃树光续命"],[2,126371102,126371102,"九门亡灵破后争息"],[3,126371102,126371102,"兽军回围孤城暂歇"],[4,126371102,126371102,"绕兽归城闻师尚在"],[5,126371102,126371102,"破封灭世本体来援"],[6,126371102,126371102,"再燃精神逼兽神谈"],[7,126371102,126371102,"雪女现身说明契约"],[8,126371102,126371102,"约定试验兽潮退去"],[9,126371102,126371104,"公开研究招募百人"],[10,126371102,126371102,"湖畔敞心筹备首试"]]],["兽神传灵篇·第四幕 平等契约首成魂灵",126371102,126380203,[[1,126371102,126371102,"金玉养身重新合力"],[2,126371103,126371103,"思冬拳触动兽神情"],[3,126371103,126371104,"融技两日赴林缘约"],[4,126371104,126371104,"首名旧敌遇伤虎袭"],[5,126371104,126371104,"龙王爪惩熊稳试验"],[6,126371104,126371104,"平等契约首成黑虎"],[7,126371104,126371104,"百次试验九十一成"],[8,126371104,126380203,"扩城酬唐门限额传灵"],[9,126371105,126371105,"复查魂灵厘清边界"],[10,126371105,126371105,"五方同意筹传灵塔"]]],["兽神传灵篇·第五幕 立塔三月逆鳞留身",126371105,126380315,[[1,126371105,126371204,"林外留研制图存咒"],[2,126371109,126380208,"小公主自请留军营"],[3,126371204,126371204,"议会立制玄任塔主"],[4,126371204,126380203,"三月传灵教成首批"],[5,126371216,126380315,"鸾凤从留任到倾心相授"],[6,126380119,126380119,"少哲辞继位专心闭关"],[7,126380203,126380203,"求离获准戴上黑坠"],[8,126380203,126380203,"逆鳞封神重立长志"],[9,126380204,126380204,"归阁坦陈亡灵传承"],[10,126380204,126380204,"阁主寄望游子再辞"]]],["白虎军旅篇·第一幕 八角成灵冬醒失忆",126380204,126380205,[[1,126380204,126380204,"立下归讯阁老送行"],[2,126380204,126380204,"重会唐门约伴寻药"],[3,126380205,126380205,"极冰护兄重入毒谷"],[4,126380205,126380205,"命运逼问认蓝银皇"],[5,126380205,126380205,"收胶存粉留救人路"],[6,126380205,126380205,"八角自愿献晶求伴"],[7,126380205,126380205,"玄冰成灵双环齐满"],[8,126380205,126380205,"分途登峰破阵求见"],[9,126380205,126380205,"魂灵联击逼出龙罩"],[10,126380205,126380205,"得闻冬醒却失旧忆"],[11,126380205,126380205,"闻安复起辞别昊天"]]],["白虎军旅篇·第二幕 易名入伍虎弟开血",126380205,126380310,[[1,126380205,126380206,"西南赶路易容归乡"],[2,126380206,126380207,"伏墓痛哭重定复仇"],[3,126380208,126380208,"唐冬入伍举锁得甲"],[4,126380208,126380208,"整房服众有序用餐"],[5,126380208,126380208,"军姿出众获暂领队"],[6,126380208,126380208,"夜比认弟藏情施教"],[7,126380209,126380308,"白日练军夜里磨弟"],[8,126380308,126380308,"借星爆试胆弟挡许"],[9,126380309,126380309,"许云再战星冠失守"],[10,126380309,126380309,"受激染血变虎显锋"],[11,126380309,126380310,"止战洗伤回放释惑"]]],["白虎军旅篇·第三幕 西疆崩线幻军救父",126380310,126380310,[[1,126380310,126380310,"新兵双阵胜亲卫队"],[2,126380310,126380310,"显伤退让解公主疑"],[3,126380310,126380310,"九级破山斩首崩线"],[4,126380310,126380310,"远爆震营亲兵守城"],[5,126380310,126380310,"循命运北觅被围军"],[6,126380310,126380310,"分路留后主帅托孤"],[7,126380310,126380310,"伪称国教幻军脱围"],[8,126380310,126380310,"亲卫入门分瞳阻追"],[9,126380310,126380310,"换父袭叶夺针遁去"],[10,126380310,126380310,"放回亲卫隐伤辞父"]]],["白虎军旅篇·第四幕 滴血认弟误中牵制",126380311,126380317,[[1,126380311,126380311,"本体突袭遭圣灵阻"],[2,126380311,126380311,"归营隐救闻七万亡"],[3,126380312,126380317,"援兵汇集静候生疑"],[4,126380316,126380316,"力压群议封后为帅"],[5,126380317,126380317,"滴血认弟敞露旧恨"],[6,126380317,126380317,"高空断链整收探器"],[7,126380317,126380317,"突放高空催虎融灵"],[8,126380317,126380317,"远探空营识牵制局"],[9,126380317,126380317,"失探促橘提前动兵"],[10,126380317,126380317,"警讯到父反攻随起"]]],["白虎军旅篇·第五幕 死神白光催建新军",126380317,126380416,[[1,126380317,126380317,"试耗炮阵压近山口"],[2,126380317,126380317,"死神白光抹灭群圣"],[3,126380317,126380317,"舍弃小兵急返报战"],[4,126380317,126380318,"久久认责改议援北"],[5,126380317,126380317,"错抱舞桐拳传思念"],[6,126380317,126380317,"请议舞桐再报军情"],[7,126380317,126380317,"阁议唐门新军成形"],[8,126380317,126380317,"返边侦察带舞同行"],[9,126380317,126380317,"定队待传灵再上前线"],[10,126380317,126380416,"稀金赊让换城立足"]]],["魂核明斗篇·第一幕 通灵弃猎金盾回刃",126380317,126380318,[[1,126380317,126380318,"交探通宵领命启队"],[2,126380318,126380318,"守兄秘密假称师恩"],[3,126380318,126380318,"碧姬择兽殿中相识"],[4,126380318,126380318,"四人誓止猎环取信"],[5,126380318,126380318,"天龙完契光圣龙成"],[6,126380318,126380318,"胭脂通灵江晋七环"],[7,126380318,126380318,"玳瑁释生徐得金盾"],[8,126380318,126380318,"旧苦主前坦陈吞金"],[9,126380318,126380318,"灵刃升华逆鳞断感"],[10,126380318,126380318,"定志败帝藏忧出发"],[11,126380318,126380318,"同行心动让位国事"]]],["魂核明斗篇·第二幕 溪畔误认故味旧情",126380318,126380329,[[1,126380318,126380318,"溪畔备鱼旧味待尝"],[2,126380318,126380318,"金龟脱壳胜剑痴"],[3,126380318,126380318,"烤鱼暖味各藏心事"],[4,126380318,126380318,"半块烧饼牵旧闻"],[5,126380318,126380318,"守营核验公主迎客"],[6,126380318,126380318,"相握不识亲生子"],[7,126380318,126380318,"五里共享议高空"],[8,126380318,126380318,"军功取爵仍要自由"],[9,126380318,126380318,"掌心试融合落空"],[10,126380318,126380329,"天斗沦陷皇室东撤"],[11,126380319,126380319,"江楠楠说清旧情"]]],["魂核明斗篇·第三幕 寒空触悟盗高探",126380319,126380320,[[1,126380319,126380319,"七里探测争取主峰"],[2,126380319,126380319,"隐下绝望安排接应"],[3,126380319,126380319,"父亲背负升上寒空"],[4,126380319,126380319,"高空明悟再遭逆鳞"],[5,126380319,126380319,"兽神守运誓阻成神"],[6,126380319,126380319,"探峰撞屏急坠避圈"],[7,126380319,126380319,"雪域脱追归报新险"],[8,126380319,126380319,"天梦献策借兽神盾"],[9,126380320,126380320,"朝阳吐纳精魂再合"],[10,126380320,126380320,"改盗空探布下遥控"]]],["魂核明斗篇·第四幕 联杀狂牛夜抚旧伤",126380320,126380321,[[1,126380320,126380320,"银丝接管二十余探"],[2,126380320,126380320,"狂牛闻失探亲追"],[3,126380320,126380320,"贪取余探诱敌杀三"],[4,126380320,126380320,"雪女挡尖刀狂牛封退"],[5,126380320,126380320,"换位破网双友接应"],[6,126380320,126380320,"五女合势截住火牛"],[7,126380320,126380320,"八人合击诛狂牛"],[8,126380320,126380320,"留装备赠探器归营"],[9,126380320,126380320,"夜议战果令送样本"],[10,126380320,126380321,"一夜抚慰止住噬心"]]],["魂核明斗篇·第五幕 虎牙别弟潜明斗",126380321,126380323,[[1,126380321,126380321,"拾得方巾又燃希望"],[2,126380321,126380321,"获封子爵探网退缩"],[3,126380321,126380321,"败报入帐压住恐慌"],[4,126380321,126380321,"两策破局瞒险邀同伴"],[5,126380321,126380321,"临行托弟若不归"],[6,126380321,126380323,"两日静备虎牙相赠"],[7,126380323,126380323,"循波缝隙破屏潜峰"],[8,126380323,126380323,"舞桐潜随换位代劫"],[9,126380323,126380323,"半位面候门识后手"],[10,126380323,126380323,"逆鳞承怨绝处登山"]]],["魂核明斗篇·第六幕 死神压顶兽影退敌",126380323,126380504,[[1,126380323,126380323,"光门开封号入阵"],[2,126380323,126380323,"碎星护众巨槌毁阵"],[3,126380323,126380323,"圣剑净怨破土登顶"],[4,126380323,126380323,"血域压众死神现身"],[5,126380323,126380323,"报师暂获赦兽神迎战"],[6,126380323,126380323,"虚身惊退死神塔"],[7,126380323,126380323,"医仙引命护住断脉"],[8,126380323,126380324,"守夜清血医仙晋级"],[9,126380323,126380504,"破城取粮不占民土"],[10,126380324,126380325,"舞桐换护一夜安眠"]]],["魂核明斗篇·第七幕 险凝魂核被责独行",126380325,126380329,[[1,126380325,126380325,"苏醒接侯审视借力"],[2,126380325,126380325,"丹田旋魂险中收手"],[3,126380325,126380325,"刀枪互补暂寄命眼"],[4,126380325,126380325,"体外固漏自吸成形"],[5,126380325,126380325,"野试失控归帐认错"],[6,126380326,126380328,"康复辞营再尝烤鱼"],[7,126380326,126380326,"隐去兽神战事难问"],[8,126380328,126380328,"湖畔认巾留他希望"],[9,126380328,126380328,"玄老压外售先守城"],[10,126380329,126380329,"贝责独险筹成三团"]]],["魂核明斗篇·第八幕 情绪结核筹北行",126380329,126380511,[[1,126380329,126380329,"拒假恋约改探寒矿"],[2,126380329,126380412,"半月巧制低价炮弹"],[3,126380329,126380329,"傲天挡九级射线护未婚妻"],[4,126380330,126380330,"圣灵强索占城副职"],[5,126380412,126380412,"玄释魂核演空间"],[6,126380412,126380412,"天梦献本源固核成"],[7,126380412,126380412,"眉心融核留腹丹田"],[8,126380412,126380511,"月中静悟舞桐探望"],[9,126380428,126380428,"老天龙守城至死"],[10,126380511,126380511,"醒来误抱舞桐别离"]]],["冰原奇袭篇·第一幕 龙城采髓雪帝醒",126380511,126380513,[[1,126380511,126380512,"归门领托北赴龙城"],[2,126380512,126380512,"精神施压南倔受练"],[3,126380512,126380513,"探龙城识科技渗透"],[4,126380512,126380512,"帝后定科技稳占之策"],[5,126380513,126380513,"布店会母闻天龙殇"],[6,126380513,126380513,"寒泉开窟尽采神晶"],[7,126380513,126380513,"谢晶再潜极寒源头"],[8,126380513,126380513,"自由之议重定同行"],[9,126380513,126380513,"九髓凝冰雪帝醒来"],[10,126380513,126380513,"雪授温变诺破逆鳞"]]],["冰原奇袭篇·第二幕 试温变巧脱火凤",126380513,126380519,[[1,126380513,126380513,"假杀照出冰帝真情"],[2,126380513,126380513,"各吸余髓满载出窟"],[3,126380513,126380519,"七日串冰渣南守门"],[4,126380516,126380516,"诸老助轩凝核越封号"],[5,126380519,126380519,"潜火凤帅帐前止步"],[6,126380519,126380519,"联警突响温变破罩"],[7,126380519,126380519,"八角三技毁网脱追"],[8,126380519,126380519,"橘摔杯疑同一隐敌"],[9,126380519,126380519,"橘令搜敌护北行夺矿"],[10,126380519,126380519,"霍报脱围留南守店"]]],["冰原奇袭篇·第三幕 帅营拒战踏冰原",126380520,126380608,[[1,126380520,126380525,"远随北军看暖器行军"],[2,126380525,126380525,"摸柱探营反陷热探圈"],[3,126380525,126380525,"假戴禁铐换位挟橘"],[4,126380525,126380525,"背风私谈终不肯助战"],[5,126380525,126380526,"万人醉后橘独自离去"],[6,126380525,126380608,"橘扩矿营防史院援军"],[7,126380526,126380527,"高空巡矿终于识军图"],[8,126380527,126380529,"入核心落地慑熊传讯"],[9,126380529,126380529,"雪女舞罢传位阿泰"]]],["冰原奇袭篇·第四幕 传位聚兽雪袭矿",126380529,126400530,[[1,126380529,126380529,"认父定亲约白熊同行"],[2,126380529,126380531,"静悟极冰待两族交代"],[3,126380530,126380530,"天梦亲近后借析雪脱身"],[4,126380531,126380602,"两兽王领精锐回矿区"],[5,126380531,126400530,"双人制成两套冰极甲"],[6,126380531,126380702,"邪借魂灵骗海兽炼怨"],[7,126380601,126380601,"雪女谈帝天背后力量"],[8,126380602,126380602,"探明分层网再定夜袭"],[9,126380602,126380602,"小白高空蓄暴雪覆营"]]],["冰原奇袭篇·第五幕 毁矿潜都冰爆报复",126380602,126380609,[[1,126380602,126380602,"暴雪逼护营高空尽失"],[2,126380602,126380602,"空地牵制夺阵毁矿"],[3,126380602,126380602,"伤熊归营受令结善缘"],[4,126380603,126380607,"托南报矿携熊赴落日"],[5,126380607,126380607,"接走双熊惊得仙草赠礼"],[6,126380607,126380607,"隐身入城取肉供三熊"],[7,126380607,126380607,"先埋湖冰再扫宫图"],[8,126380607,126380607,"湖爆断腿隐枪杀追踪者"],[9,126380608,126380609,"橘让帐救兵留伏不发"]]],["冰原奇袭篇·第六幕 龙皇截路擒同伴",126380608,126380610,[[1,126380608,126380610,"修街不封城再谋诱擒"],[2,126380608,126380610,"贝托舞桐寻霍早归"],[3,126380610,126380610,"高空雪压宫诱魂圣离阵"],[4,126380610,126380610,"三重精神控制活冻敌圣"],[5,126380610,126380610,"龙皇现身争论助邪之罪"],[6,126380610,126380610,"挟舞移野八技逃门被断"],[7,126380610,126380610,"龙神血压敌二帝冰爆仍败"]]],["龙丹救雅篇·第一幕 九刀尽受借龙丹",126380610,126380710,[[1,126380610,126380610,"挟持舞桐强令五刀自伤"],[2,126380610,126380610,"黑刃之间诉王冬旧情"],[3,126380610,126380610,"九刀尽受濒危求解脱"],[4,126380610,126380610,"龙拔毒喂丹合拢九伤"],[5,126380610,126380616,"七日醒来无伤仍瞒九刀"],[6,126380611,126380710,"封忆骤醒闭关辨自我"],[7,126380612,126380612,"矿败归朝暂稳长补给线"],[8,126380612,126380612,"立储逼迫橘留宫生育"],[9,126380615,126380615,"天和遭杀橘交秘密材料"],[10,126380616,126380616,"假供奉控魂问讯触自爆"],[11,126380616,126380616,"请援救雅定传统魂师出战"],[12,126380616,126380616,"玄前说明雪灵与极北援军"],[13,126380616,126380616,"雪女解求死心结明共生"]]],["龙丹救雅篇·第二幕 制炮获准赴天灵",126380616,126380619,[[1,126380616,126380616,"河畔接白暂缓八环融合"],[2,126380616,126380616,"神晶难锻轩设八级出门考"],[3,126380616,126380618,"三日读分解炮先养精神"],[4,126380618,126380618,"冰针十八曲一夜成炮"],[5,126380618,126380618,"明言八十获准一月归"],[6,126380618,126380618,"十人赴天灵入堡休整"],[7,126380618,126380618,"维娜求国许爵霍不受"],[8,126380618,126380618,"宋授十人指挥先侦后战"],[9,126380618,126380618,"维娜请同行道本体重损"],[10,126380618,126380618,"四千米观五阵遇联攻"],[11,126380619,126380619,"分层诱探宋破假面控制"]]],["龙丹救雅篇·第三幕 扮邪寻雅炸二团",126380619,126380622,[[1,126380619,126380619,"置换假面锁毒活擒天蜈"],[2,126380619,126380619,"抽魂逼问天蜈交出雅踪"],[3,126380619,126380619,"借假面身份携全队潜入"],[4,126380619,126380619,"假报凤凰援敌蒙过钟离"],[5,126380619,126380619,"遣走药控侍女封帐报平安"],[6,126380620,126380620,"早餐见雅强压秋儿旧恨"],[7,126380620,126380621,"小精神体摸防再谋巡阵"],[8,126380622,126380622,"雅察亲切教主误作旧嫌"],[9,126380622,126380622,"巡第二阵受弹暗留分身"],[10,126380622,126380622,"帅帐置毁灭风暴全队待命"],[11,126380622,126380622,"九级内爆灭第二魂导团"]]],["龙丹救雅篇·第四幕 舍肩迎枪带雅还",126380622,126380625,[[1,126380622,126380622,"佯攻引走供奉屏帐待袭"],[2,126380622,126380622,"超斗破护白熊压邪群"],[3,126380622,126380622,"徐盾骂醒贝贝再接雅枪"],[4,126380622,126380622,"以肩迎枪抱回唐雅"],[5,126380622,126380622,"双老破围少哲断后"],[6,126380622,126380625,"金火失踪敌营空搜"],[7,126380622,126380622,"丹逼邪毒生命刃续命"],[8,126380622,126380623,"唐门共担悬赏护雅"],[9,126380625,126380625,"第四夜从原帐潜出"],[10,126380625,126380625,"天灵见少哲留报敌情"]]],["冬忆归一篇·第一幕 悬赏药源白熊渡劫",126380626,126381025,[[1,126380626,126380626,"归门发布蓝银皇悬赏"],[2,126380626,126380626,"毕业手续系上海神缘"],[3,126380626,126380626,"炉图受斥立留城师约"],[4,126380626,126380629,"师徒连研九级炉图"],[5,126380626,126381025,"雅忆渐归难止生命漏"],[6,126380629,126380629,"白逢雷劫霍挺身挡"],[7,126380629,126380629,"帝伤碎劫白成第五灵"],[8,126380629,126380629,"熊尸亡灵化仍通本灵"],[9,126380629,126380629,"向帝说明伊师遗界"]]],["冬忆归一篇·第二幕 四技重融认归人",126380629,126380629,[[1,126380629,126380629,"白衣归院遇后辈金沙"],[2,126380629,126380629,"旧同学护霍拒风纪刁难"],[3,126380629,126380629,"湖畔获告七人严考"],[4,126380629,126380629,"摘笠错认冬儿骤失落"],[5,126380629,126380629,"十六盏全留过场难逃"],[6,126380629,126380629,"乐萱公开修罗瞳功绩"],[7,126380629,126380629,"四女示爱霍守旧约"],[8,126380629,126380629,"思冬映空冰湖止挑战"],[9,126380629,126380629,"浩冬重融四技证归人"]]],["冬忆归一篇·第三幕 共修连情神谷留念",126380629,126380706,[[1,126380629,126380629,"舞桐讲明多段记忆"],[2,126380629,126380630,"许守舞桐相依迎晨"],[3,126380629,126380629,"见四融合连夜改严考"],[4,126380630,126380630,"三年毕业题重留修炼"],[5,126380630,126380630,"双战少哲失三绝悟真火"],[6,126380630,126380706,"七日爱融助舞忆归一"],[7,126380630,126380630,"引魂入神谷观九龙刀"],[8,126380630,126380630,"融念冰种下情绪神性"],[9,126380630,126380706,"留刃护雅三团续练"]]],["冬忆归一篇·第四幕 神刀成炉炼七丹",126380706,126381109,[[1,126380706,126380706,"归门烤鱼唤雅旧识"],[2,126380706,126380706,"九级炉改由霍主制"],[3,126380706,126380706,"神刀初用一日成炉壳"],[4,126380706,126380707,"亲近触父封印改共修"],[5,126380707,126380707,"轩盯核心霍半日读图"],[6,126380707,126380806,"十三核心成炉互授刀法"],[7,126380806,126380810,"五日普通丹试熟新炉"],[8,126380810,126381109,"三月合炼七枚造化丹"]]],["分丹蓄势篇·第一幕 分丹长修三团待发",126381109,126400605,[[1,126381109,126381109,"七丹不按七人平分"],[2,126381110,126381110,"化丹救过载双人晋八五"],[3,126381110,126400509,"一年半苦修霍滞舞封"],[4,126381110,126400509,"静战封边史城备三团"],[5,126381110,126400509,"一丹供三老玄越极限"],[6,126390223,126390322,"云瀚出生满月立储"],[7,126391209,126400508,"五个月造双超音速翼"],[8,126400306,126400605,"数月布边五团破联军"],[9,126400509,126400509,"新器理论通获半月空闲"],[10,126400509,126400509,"舞获阁席双人受借行"]]],["分丹蓄势篇·第二幕 十七强者潜明都",126400509,126400523,[[1,126400509,126400509,"玄授双核两途与禁急"],[2,126400509,126400517,"九日备行途议阴阳核"],[3,126400517,126400517,"明斗集强议灭帝潜入"],[4,126400517,126400517,"公爵私警霍不再追问"],[5,126400517,126400517,"毒劝天阳信隐侦内线"],[6,126400518,126400518,"十七人隐飞越边抵都郊"],[7,126400518,126400518,"绕城入都交权藏锋"],[8,126400518,126400518,"毒借本体秘典托传承"],[9,126400523,126400523,"帝后登台祭典启"],[10,126400523,126400523,"十弩佯轰超音脱网"]]],["分丹蓄势篇·第三幕 毒燃殒命掳子生争",126400523,126400524,[[1,126400523,126400523,"毒燃生命四超杀民"],[2,126400523,126400523,"叶拒援龙静候百万魂"],[3,126400523,126400523,"恐邪教收魂霍折返"],[4,126400523,126400523,"毒向龙道燃命四谋"],[5,126400523,126400523,"四柱挡核毒殒帝重伤"],[6,126400523,126400523,"接回强者方知掳婴"],[7,126400523,126400524,"帝弃储逼战橘生怨"],[8,126400523,126400523,"龙重伤仍守旧偿诺"],[9,126400523,126400523,"软粮安幼童护归明斗"]]],["分丹蓄势篇·第四幕 不索代价送子归宫",126400523,126400525,[[1,126400523,126400523,"护童异议碰国难筹码"],[2,126400523,126400523,"夜抱云瀚双人破围"],[3,126400524,126400524,"带子返宫不索代价"],[4,126400524,126400524,"重返明斗暗议敌后兵"],[5,126400524,126400525,"洛黎问亲霍暂后家事"],[6,126400524,126400524,"徐移永恒星域护太子"],[7,126400525,126400525,"橘迟报归子仍被留宫"],[8,126400525,126400525,"借半位面提敌后蛙跳"],[9,126400525,126400525,"二白护界诸老定奇兵"]]],["北海奇兵篇·第一幕 三团蛙跳北疆惊",126400528,126400529,[[1,126400528,126400528,"三团两千七百入九门"],[2,126400528,126400528,"明斗辞公主潜阵初震"],[3,126400528,126400528,"魂震连发尽杀阵内师"],[4,126400528,126400528,"清空探夺物不追逃兵"],[5,126400528,126400528,"橘令休整探网再前推"],[6,126400529,126400529,"自走台突奥克劫粮仓"],[7,126400529,126400529,"入东阳探屏即退锁定"],[8,126400529,126400529,"问冰海拟访海公主"],[9,126400529,126400529,"借旅馆布门定双线攻"],[10,126400529,126400529,"破罩先入惊现双邪斗"]]],["北海奇兵篇·第二幕 净东阳怨同门试技",126400529,126400531,[[1,126400529,126400529,"冰域留怨圣剑灭万魂"],[2,126400529,126400529,"解人鱼怨魂再净憎恶"],[3,126400529,126400530,"拆东阳七仓次午北撤"],[4,126400530,126400530,"萧争并肩和收护短心"],[5,126400530,126400530,"凤控诱剑移鼎封季"],[6,126400530,126400530,"霍舞斗技冰光两相持"],[7,126400530,126400530,"晨露冻枪戟环束霍"],[8,126400530,126400530,"舞责让胜吻触禁印"],[9,126400530,126400530,"叶净怨后闭关成天使斗罗"],[10,126400531,126400531,"午出海滨依雪言北飞"]]],["北海奇兵篇·第三幕 神影止杀人鱼为灵",126400531,126400531,[[1,126400531,126400531,"法螺禁空雪卷不杀象"],[2,126400531,126400531,"鲸刀夹击退路陷幻海"],[3,126400531,126400531,"免精神合击擒鱼上浮"],[4,126400531,126400531,"绝境三眼封神救舞出"],[5,126400531,126400531,"雪御冰甲高飞显真身"],[6,126400531,126400531,"海诉被骗雪证仍遭拒"],[7,126400531,126400531,"五灵御海霍醒舍身挡"],[8,126400531,126400531,"海神临世止杀净海怨"],[9,126400531,126400531,"母请救女金泪唤霍醒"],[10,126400531,126400531,"回朔见残魂冒险立约"],[11,126400531,126400531,"祝福认恩丽雅成六灵"]]],["北海奇兵篇·第四幕 海修南袭谋撼帝都",126400531,126400613,[[1,126400531,126400531,"五灵释旧缘舞明神技"],[2,126400531,126400609,"十日海修骨全暂缓凝核"],[3,126400531,126400609,"十日候门分赏稳军心"],[4,126400605,126400605,"徐令搜北急报天魂败"],[5,126400609,126400609,"归门认险隐飞换南疆"],[6,126400609,126400613,"南袭五日十二城搜财"],[7,126400612,126400612,"南警再至首相误判海路"],[8,126400612,126400612,"徐准皇家南下清奇兵"],[9,126400613,126400613,"议诱皇家离都威帝宫"]]],["北海奇兵篇·第五幕 丽歌清天太阿爆宫",126400613,126400615,[[1,126400613,126400613,"徐伤重示储君安压异心"],[2,126400613,126400613,"孔压叶威议空间报橘"],[3,126400614,126400615,"避港阵破天海搬沉银"],[4,126400615,126400615,"善融草木问得皇草踪"],[5,126400615,126400615,"目皇家甲群疾返都郊"],[6,126400615,126400615,"环都侦强阵议高空破眼"],[7,126400615,126400615,"冰甲暗贴空探丽歌复疲"],[8,126400615,126400615,"鱼唱倍咒十八门清天眼"],[9,126400615,126400615,"三轮压阵太阿钻宫爆"],[10,126400615,126400615,"置换借神针合杀九级师"],[11,126400615,126400615,"导引返炮护二百人远撤"]]],["北海奇兵篇·第六幕 草木引路皇草愿随",126400615,126400617,[[1,126400615,126400615,"橘读帝信六供奉拥统帅"],[2,126400615,126400615,"大军前移烟字限交霍"],[3,126400615,126400615,"徐赞不攻回信全权给橘"],[4,126400615,126400616,"两团五万暗撤留空帐"],[5,126400616,126400616,"复盘惜弹贝止返都侦"],[6,126400616,126400617,"共享草木一夜绕行寻谷"],[7,126400617,126400617,"幸运安草谷秋魂慰霍心"],[8,126400617,126400617,"秋慰归魂皇草愿随行"]]],["双核围城篇·第一幕 皇草醒雅六灵凝核",126400617,126400617,[[1,126400617,126400617,"归门知国灭急上阁问局"],[2,126400617,126400617,"阁前报奇袭仍守界秘密"],[3,126400617,126400617,"识围城阳谋仍须备援"],[4,126400617,126400617,"舞振单兵心分使守两国"],[5,126400617,126400617,"皇脉唤雅武魂贝携信行"],[6,126400617,126400617,"轩议穿刺弹揭孔师旧缘"],[7,126400617,126400617,"胸核留丹田六灵共担险"],[8,126400617,126400617,"抽魂临储逆冰种胸核"],[9,126400617,126400617,"仙索三团玄亲守闭关门"],[10,126400617,126400617,"龙丹醒血穆灵扶双核"],[11,126400617,126400617,"穆魂终散玄忍声守门"],[12,126400617,126400617,"橘拒钟催攻暗谋除圣教"],[13,126400617,126400617,"雪灵化丝冰核骤成形"]]],["双核围城篇·第二幕 双核迎帝夜问橘诺",126400617,126400617,[[1,126400617,126400617,"帝失逆鳞强索霍遭玄阻"],[2,126400617,126400617,"玄借大地仍遭黑龙剑压"],[3,126400617,126400617,"橘以帝尸诱圣灵涉险"],[4,126400617,126400617,"玄燃饕餮帝借七彩威"],[5,126400617,126400617,"双核出关退鳞邀兽神"],[6,126400617,126400617,"晨露迎剑转向日月营"],[7,126400617,126400617,"冰暗龙卷吞两阵五万兵"],[8,126400617,126400617,"橘射兽神钟借怨矛追杀"],[9,126400617,126400617,"返阁疗伤议夜探敌营"],[10,126400617,126400617,"橘撤屏被带亡灵半位面"],[11,126400617,126400617,"囚帅反被杀徐十年约困"],[12,126400617,126400617,"送橘返营放三团迎舞归"]]],["斗灵救亡篇·第一幕 斩首惊城远炮耗敌",126400617,126400618,[[1,126400617,126400617,"别贝雅携六人急赴斗灵"],[2,126400617,126400617,"学院向三国来援开放底蕴"],[3,126400618,126400618,"十二阵逼近两国援到史"],[4,126400618,126400618,"悟斩首夺五十人后方阵"],[5,126400618,126400618,"宫毁七斗死霍截两百敌"],[6,126400618,126400618,"心灵风暴杀敌未破金罩"],[7,126400618,126400618,"五人借夺阵吓退两器团"],[8,126400618,126400618,"徐亮皇坠调城兵救乱"],[9,126400618,126400618,"远炮反复消耗敌护罩"],[10,126400618,126400618,"九级分解穿罩杀皇龙员"]]],["斗灵救亡篇·第二幕 亡灵嫁祸徐摄斗灵",126400618,126400618,[[1,126400618,126400618,"敌林密防设饵霍改阳谋"],[2,126400618,126400618,"亡灵露面两团误认圣教"],[3,126400618,126400618,"重炮碎亡灵魂火仍返门"],[4,126400618,126400618,"复尸乱军亲王射杀逃兵"],[5,126400618,126400618,"暖罩藏极寒冰爆杀七十"],[6,126400618,126400618,"伪伤员近身冻杀徐天元"],[7,126400618,126400618,"伪控引夏杀同袍留仇军"],[8,126400618,126400618,"返城听宫中皇族覆灭"],[9,126400618,126400618,"徐向群臣说明公主血亲"],[10,126400618,126400618,"双证稳群臣徐暂任摄政"]]],["斗灵救亡篇·第三幕 逼教十战魂灭乌云",126400618,126400717,[[1,126400618,126400618,"追兽失败圣灵折众返营"],[2,126400618,126400717,"摄政月余精锐观望两军叛"],[3,126400619,126400619,"黎明阁报斗灵斩首惨局"],[4,126400619,126400619,"请辞未获宿老许做后盾"],[5,126400619,126400619,"归门定奇计舞坚持观战"],[6,126400619,126400619,"橘压军教怒火识出嫁祸"],[7,126400619,126400619,"虚影叫阵抛名誉逼日月"],[8,126400619,126400619,"二白晨露引圣灵接十战"],[9,126400619,126400619,"钟争二白签败受军法状"],[10,126400619,126400619,"魂击离体双核爆灭乌云"]]],["斗灵救亡篇·第四幕 救桃净龙冰爆斩廖",126400619,126400619,[[1,126400619,126400619,"九级拒借高价卖防精神器"],[2,126400619,126400619,"冻邪凤碎项链移瞳生擒"],[3,126400619,126400619,"放凤换对阵九环小桃"],[4,126400619,126400619,"不伤姐以风雪慢耗极火"],[5,126400619,126400619,"涅槃吞霍黑门先夺姐姐"],[6,126400619,126400619,"弱乱破脱壳冻住张鹏核"],[7,126400619,126400619,"风困磨空间反涡散龙卷"],[8,126400619,126400619,"晨露逐斩风火星破热身"],[9,126400619,126400619,"忍镰真伤置换净化骨龙"],[10,126400619,126400619,"龙雩裂空廖燃刀穿肩"],[11,126400619,126400619,"拔刀逼魂冰爆廖夺六胜"]]],["斗灵救亡篇·第五幕 魔傀伤舞昊天求救",126400619,126400706,[[1,126400619,126400619,"二白诱苏鬼刀穿头退军"],[2,126400619,126400619,"舞挡魔傀伤霍悲拳碎敌"],[3,126400619,126400619,"唐三放气息让融继承霍"],[4,126400619,126400621,"残军火拼圣教橘担罪托孤"],[5,126400622,126400622,"三日醒知舞危交十五弹"],[6,126400622,126400622,"界内火乱六时辰净桃邪"],[7,126400622,126400622,"炽胶净火小桃哭返家园"],[8,126400622,126400622,"留信携舞离院桃代扛责"],[9,126400622,126400706,"交舞昊天跪候十五日"]]],["斗灵救亡篇·第六幕 阴阳双核定斗灵",126400706,126400716,[[1,126400706,126400706,"闻损核风险霍仍求救舞"],[2,126400706,126400707,"映九成精神助舞凝双核"],[3,126400707,126400715,"两神引反馈九日双核运"],[4,126400715,126400715,"六灵醒浩冬重合双升超斗"],[5,126400715,126400716,"相守一日后再赴斗灵"],[6,126400716,126400716,"锤杀外九级换入冻群敌"],[7,126400716,126400716,"徐借霍威处死谋反父子"],[8,126400716,126400716,"摄政摘冠交母七人离城"],[9,126400716,126400716,"叶借切磋释怀众人分道"]]],["灭圣灵篇·第一幕 逼红尘问军见谷袭",126400716,126400718,[[1,126400716,126400718,"沿境寻军无踪转探天斗"],[2,126400717,126400717,"母劝断乱楠许未来子嗣"],[3,126400717,126400717,"神光破隐五斗围殿逼杀"],[4,126400717,126400717,"叶十秒神降合众突围"],[5,126400717,126400717,"外炮封出口唐门列阵死守"],[6,126400718,126400718,"红尘失势霍冻笑逼军报"],[7,126400718,126400718,"镜向孙言家族要乱求位"],[8,126400718,126400718,"定杀徐方向侦谷候补军"],[9,126400718,126400718,"帝延罪令进攻谷阵遭首袭"],[10,126400718,126400718,"双极限攻防破阵杀六十七"]]],["灭圣灵篇·第二幕 联血催军入火凤",126400718,126400726,[[1,126400718,126400718,"龙劝叶停杀赠晶约九八"],[2,126400718,126400720,"静融幻彩涡洞中速恢复"],[3,126400720,126400720,"截补军千余尽死物资夺"],[4,126400720,126400720,"橘借千死血书共将回师"],[5,126400720,126400720,"凤辇议刺徐约入火凤"],[6,126400720,126400720,"徐受血书令暗影查圣灵"],[7,126400720,126400720,"徐返闻贝雅封号仍先报院"],[8,126400721,126400725,"女甲亲卫随军抵边"],[9,126400725,126400725,"河鱼明情金印禁秘"],[10,126400725,126400726,"返都迎后帅印未收"]]],["灭圣灵篇·第三幕 龙叶传功终散尽",126400727,126400731,[[1,126400727,126400727,"迁教避祸龙留共担"],[2,126400727,126400731,"候令谈婚宫险改道"],[3,126400731,126400731,"烤店听龙澄清旧情"],[4,126400731,126400731,"真退让落入围杀局"],[5,126400731,126400731,"血魂换命连杀九级"],[6,126400731,126400731,"龙入宫十弹同爆"],[7,126400731,126400731,"返爆宫雪雾救二老"],[8,126400731,126400731,"临终吐露双龙骗局"],[9,126400731,126400731,"双传纯力同达九八"],[10,126400731,126400731,"移核封晶奠三核基"],[11,126400731,126400731,"双老散尽托灭圣灵"],[12,126400731,126400731,"帝惧未亡再令整军"]]],["灭圣灵篇·第四幕 太阿灭教斩邪眼",126400731,126400802,[[1,126400731,126400731,"太阿破罩炸毁总部"],[2,126400731,126400731,"五灵封雪清尽余众"],[3,126400731,126400731,"黄金凋零凤钟身亡"],[4,126400731,126400731,"升空抗邪双核受压"],[5,126400731,126400731,"三免破瞳冰爆斩邪"],[6,126400731,126400802,"天梦储能三日融环"]]],["灭圣灵篇·第五幕 刺帝暗海反控邪魂",126400802,126400911,[[1,126400802,126400802,"议乱局隐入临宫"],[2,126400802,126400802,"密令设宴约今夜袭"],[3,126400802,126400802,"冰酒入腹双震破防"],[4,126400802,126400802,"心暴破宴帝皇毙命"],[5,126400802,126400802,"劝止灭口促约急离"],[6,126400802,126400802,"魂暴迫降邪魂现形"],[7,126400802,126400911,"冰燃稳核暗海待变"],[8,126400802,126400901,"拥幼帝垂帘生违意"],[9,126400911,126400911,"情绪反控雪燃灭邪"]]],["三核靖世篇·第一幕 三年三核战围星罗",126400911,126431207,[[1,126400911,126430910,"三年易核双成三核"],[2,126410610,126410610,"耗寿增神驾皇家甲"],[3,126410910,126411009,"突斗灵牵星两线开"],[4,126411010,126420409,"北矿供研光能成储"],[5,126411109,126411109,"三口破明斗星军退"],[6,126420606,126430905,"专研干扰破同频"],[7,126421109,126421208,"佯攻星罗皇家灭斗"],[8,126421208,126431207,"三面蚕地围尽星城"],[9,126430906,126430906,"开门求生反遭围胁"],[10,126430909,126430909,"干扰九弹首战大捷"],[11,126430910,126430910,"混弹突阵银月困军"]]],["三核靖世篇·第二幕 换父灭军揭亲休战",126430910,126430910,[[1,126430910,126430910,"八斗护军双线受挫"],[2,126430910,126430910,"托三子赴死声断剑"],[3,126430910,126430910,"换父碎罩冰镜折光"],[4,126430910,126430910,"情绪叠震皇家尽灭"],[5,126430910,126430910,"屠城相胁抓帝为质"],[6,126430910,126430910,"当众认父也认旧仇"],[7,126430910,126430910,"留质揭父神临携舞"],[8,126430910,126430910,"三眼证亲归子撤军"],[9,126430910,126430910,"归城求离姐承院责"],[10,126430910,126430910,"许以死逼戴受禅"]]],["情绪神位篇·第一幕 墓前释恨败兽升神",126430910,126430911,[[1,126430910,126430910,"墓前追债终放旧恨"],[2,126430910,126430911,"拜母别友再赴兽神"],[3,126430910,126430910,"循魂复母留额接父"],[4,126430911,126430911,"万米对峙金阳黑日"],[5,126430911,126430911,"龙爪速压晨露破局"],[6,126430911,126430911,"时空飞刀胜而留命"],[7,126430911,126430911,"主上许期帝仍守林"],[8,126430911,126430911,"融明岳父重择仍守诺"],[9,126430911,126430911,"七情贯体承位升神"],[10,126430911,126430911,"新神求见却遭拒"],[11,126430911,126430911,"冰怒破网林中求路"]]],["情绪神位篇·第二幕 七情破考团聚天斗",126430911,126440710,[[1,126430911,126430911,"拒改母姓惊见亲娘"],[2,126430911,126430911,"母子释怀认祖再求见"],[3,126430911,126430911,"命运反伤雷下受困"],[4,126430911,126430911,"七情归爱破无定环"],[5,126430911,126430911,"明谋释疑金路许见"],[6,126430911,126430911,"留神三十共防灾变"],[7,126430911,126430911,"寻到爱人笑认丈夫"],[8,126431010,126431010,"戴登帝位院门易职"],[9,126440110,126440110,"撤尽星境交还明斗"],[10,126440710,126440710,"日月更名天斗复局"]]]]},{"名":"神界","前史篇":"神界传说前史篇","前史":[["神界传说前史篇·第一幕 乱流创界龙神封禁",-9773749899,-44999899,[[1,-9773749899,-9773749899,"远古乱流重创神界"],[2,-49999899,-49999899,"五王斩龙金王封禁"],[3,-44999899,-44999899,"土神诛雷残裔栖林"]]],["神界传说前史篇·第二幕 兔王旧忆星斗童年",-479999899,26250101,[[1,-479999899,-479999899,"小五成婚星斗安家"],[2,25350101,25450101,"幼兔贪玩结伴双兽"],[3,26250101,26250101,"父闯核心母寻不归"]]],["神界传说前史篇·第三幕 神王更迭师徒传位",26650101,126450101,[[1,26650101,26650101,"双神飞升执掌神枢"],[2,126200101,126200101,"双王赌约传位新主"],[3,126450101,126450101,"念冰传位雨浩安家"]]],["神界传说前史篇·第四幕 暗棋潜伏一年立约",150000101,223850101,[[1,150000101,150000101,"破坏拒招暗作制衡"],[2,222650101,222650101,"大劫预感立一年约"],[3,223850101,223850101,"小舞再度怀胎神界"]]]],"正篇":[["神枢暗涌篇·第一幕 委员争执麟儿喜讯",224450101,224451231,[[1,224450101,224450101,"委员议政生命贺喜"],[2,224450301,224450301,"紫绿谈心怨念暗生"],[3,224450601,224451231,"归家探孕赐名舞麟"]]],["神枢暗涌篇·第二幕 古堡密谋半年静默",224460101,226250715,[[1,224460101,224460101,"毁灭城堡密召八神"],[2,224460102,226250714,"半年静默悉心护胎"],[3,226250715,226250715,"幽谷设伏九宝亮塔"]]],["神枢暗涌篇·第三幕 原罪突袭诸神受困",226250715,226250716,[[1,226250715,226250715,"贪食吞山食彩被擒"],[2,226250715,226250715,"痴念破魅双罪擒凤"],[3,226250716,226250716,"木屋家宴四罪临门"]]],["神枢暗涌篇·第四幕 白虎破封交钥护妻",226250716,226250716,[[1,226250716,226250716,"白虎撞界金路突围"],[2,226250716,226250716,"挟妻逼宫交出神钥"]]],["神禁求援篇·第一幕 神枢扩张潜入禁地",226250717,226250717,[[1,226250717,226250717,"毁灭掌枢筹备扩界"],[2,226250717,226250717,"隐身潜林金枪救怪"]]],["神禁求援篇·第二幕 冰火破障父女重逢",226250717,226250717,[[1,226250717,226250717,"遭遇雷龙双帝冻空"],[2,226250717,226250717,"禁地团聚授珠托计"]]],["神禁求援篇·第三幕 修罗醒神师尊出山",226250717,226250717,[[1,226250717,226250717,"杀心通明师尊应援"],[2,226250717,226250717,"百柱冲霄神界强扩"]]],["神禁求援篇·第四幕 生命垂泪元素归心",226250717,226250717,[[1,226250717,226250717,"智激女神古树染红"],[2,226250717,226250717,"元素驰援净林合兵"]]],["古堡神战篇·第一幕 古堡对峙夫妻决裂",226250718,226250718,[[1,226250718,226250718,"古堡问罪亮生命种"],[2,226250718,226250718,"自毁相胁众神开战"]]],["古堡神战篇·第二幕 原罪神罚化铠死战",226250718,226250718,[[1,226250718,226250718,"蝶神化铠硬撼双罪"],[2,226250718,226250718,"神罚大阵七曜碎刀"]]],["古堡神战篇·第三幕 浩冬三绝燃魂一击",226250718,226250718,[[1,226250718,226250718,"独挑神王浩冬三绝"],[2,226250718,226250718,"燃烧神火女神救命"]]],["古堡神战篇·第四幕 往事温存麟儿破封",226250718,226250718,[[1,226250718,226250718,"囚室述旧麟儿降生"],[2,226250718,226250718,"修罗破封诸神脱困"]]],["七怪决胜篇·第一幕 七怪重聚生命祝福",226250718,226250718,[[1,226250718,226250718,"生命赐福七怪列阵"],[2,226250718,226250718,"定约赌战九宝耀世"]]],["七怪决胜篇·第二幕 修罗血剑食神惊世",226250718,226250718,[[1,226250718,226250718,"双斩血剑食神复制"],[2,226250718,226250718,"心灵风暴女神叹息"]]],["七怪决胜篇·第三幕 海神镇敌破坏反水",226250718,226250718,[[1,226250718,226250718,"三叉镇妒破坏倒戈"],[2,226250718,226250718,"九宝合一飞刀定胜"]]],["七怪决胜篇·第四幕 灰点成劫众神同舟",226250718,226250719,[[1,226250718,226250718,"揭明卧底宽宥诸神"],[2,226250719,226250719,"灰点骤临决意留守"]]],["创世送子篇·第一幕 双王归源创世护界",226250719,226250719,[[1,226250719,226250719,"毁灭生命融化创世"],[2,226250719,226250719,"众神立誓硬撼乱流"]]],["创世送子篇·第二幕 金龙破茧修罗诱敌",226250719,226250719,[[1,226250719,226250719,"金龙破茧血晶报警"],[2,226250719,226250719,"修罗伴败激将引龙"]]],["创世送子篇·第三幕 三界审判神核灌婴",226250719,226250719,[[1,226250719,226250719,"三界审判剑斩金龙"],[2,226250719,226250719,"临死反扑神核入婴"]]],["创世送子篇·第四幕 十八血封神界远遁",226250719,226250719,[[1,226250719,226250719,"神血十八封送子下界"],[2,226250719,226250719,"乱流卷界银龙微醒"]]]]},{"名":"英雄","前史篇":"英雄传前史篇","前史":[["英雄传前史篇·第一幕 诸界成神各掌乾坤",-499999899,150000101,[[1,-499999899,-149999899,"圣剑诛妖仙狂证道"],[2,-139999899,50000101,"死神历劫琴星创界"],[3,50010101,150000101,"魔厨善恶大力归神"]]],["英雄传前史篇·第二幕 乱流席卷黑洞葬神",225000101,226000101,[[1,225000101,225400101,"神星剧变挚友祭界"],[2,225410101,225600101,"神冥献祭死神独存"],[3,225610101,226000101,"黑洞吞界古迹遗方"]]],["英雄传前史篇·第三幕 六王同盟定神成阵",226010101,226250701,[[1,226010101,226150101,"天痕演算吞残筑阵"],[2,226160101,226220101,"圣柱为始琴韵调枢"],[3,226230101,226250701,"大爆破局主导难决"]]],["英雄传前史篇·第四幕 斗罗远遁神枢苦撑",226250718,226250719,[[1,226250718,226250719,"破坏反水双王化种"],[2,226250719,226250719,"血封麟儿留识下界"],[3,226250719,226250719,"乱流卷界六神护枢"]]]],"正篇":[["黑洞定神篇·第一幕 思子心悸泣血脱流",226461001,226461205,[[1,226461001,226461015,"小舞思子神枢渐稳"],[2,226461016,226461204,"喷血撞壁挣脱乱流"],[3,226461205,226461205,"能量骤耗惊陷黑洞"]]],["黑洞定神篇·第二幕 分神探墓竹院会帝",226461206,226461212,[[1,226461206,226461208,"异界神识分神入阵"],[2,226461209,226461210,"竹院晤琴仙帝试威"],[3,226461211,226461212,"狂神施压归界动员"]]],["黑洞定神篇·第三幕 敛息藏锋引界入阵",226461213,226461219,[[1,226461213,226461215,"光明固柱众神藏锋"],[2,226461216,226461218,"圣剑牵桥双界互拽"],[3,226461219,226461219,"九彩补阵持戟现身"]]],["黑洞定神篇·第四幕 折冲樽俎以一敌六",226461220,226461225,[[1,226461220,226461221,"碰撞奇谋拒散众神"],[2,226461222,226461223,"质器立制独挑六界"],[3,226461224,226461225,"古迹定约三日备战"]]],["跨界认子篇·第一幕 奇兵替补仙宫惧内",226461226,226470103,[[1,226461226,226461228,"唐三藏拙雨浩首发"],[2,226461229,226461231,"光明交底钦点天痕"],[3,226470101,226470103,"梦云天琴群殴仙帝"]]],["跨界认子篇·第二幕 死神解结魔厨亮刃",226470104,226470112,[[1,226470104,226470106,"玄月揭秘父母苦心"],[2,226470107,226470109,"木屋谈心翁婿情深"],[3,226470110,226470112,"七刀烹鲜洛柔献策"]]],["跨界认子篇·第三幕 狂天备战跨界认子",226470113,226470119,[[1,226470113,226470118,"狂神抒怀天痕验算"],[2,226470119,226470119,"乾坤呼唤跨界认父"],[3,226470119,226470119,"接引养亲小舞焕生"]]],["跨界认子篇·第四幕 神眷云集古迹定规",226470120,226470120,[[1,226470120,226470120,"众妻聚首天琴授术"],[2,226470120,226470120,"斗罗亮阵小舞慑众"],[3,226470120,226470120,"勘察引力三路立规"]]],["古迹争锋篇·第一幕 八指禁空七曜初鸣",226470121,226470228,[[1,226470121,226470131,"设塔置珠灵眸探敌"],[2,226470201,226470214,"八指禁空双火合击"],[3,226470215,226470228,"紫帝护主七曜反制"]]],["古迹争锋篇·第二幕 死光拒敌圣剑救场",226470301,226470410,[[1,226470301,226470315,"春雷扰识死光退仙"],[2,226470316,226470331,"徒手夺箭血剑斩天"],[3,226470401,226470410,"圣剑换人九塔成阵"]]],["古迹争锋篇·第三幕 神识震场善恶同生",226470411,226470520,[[1,226470411,226470425,"孤身诱敌凤曲忆妻"],[2,226470426,226470508,"冥王附体血翼破塔"],[3,226470509,226470520,"轮回触逆同生共死"]]],["古迹争锋篇·第四幕 英魂对垒两极破阵",226470521,226470630,[[1,226470521,226470602,"圣剑灭世移形换位"],[2,226470603,226470616,"英魂开路佯败诱敌"],[3,226470617,226470630,"两极爆裂琴紫出局"]]],["七曜破局篇·第一幕 神爪控场双锤奇袭",226470701,226470831,[[1,226470701,226470720,"弃塔巧退双控惊琴"],[2,226470721,226470810,"魔箭裂空神爪迟钝"],[3,226470811,226470831,"虚实双锤邪钩剧毒"]]],["七曜破局篇·第二幕 七曜咏叹仁心救敌",226470901,226471031,[[1,226470901,226470920,"百身吟咒燃命应战"],[2,226470921,226471010,"强送善恶极招对撞"],[3,226471011,226471031,"弃胜施援修罗耗尽"]]],["七曜破局篇·第三幕 神戟归手独战三王",226471101,226471228,[[1,226471101,226471227,"绝境重立小舞呐喊"],[2,226471228,226471228,"神戟重归白云送呆"],[3,226471228,226471228,"巧借乾坤反淘汰狂"]]],["七曜破局篇·第四幕 舍利问心还戟麟儿",226471228,226471228,[[1,226471228,226471228,"仙帝诈退携珠自败"],[2,226471228,226471228,"舍利问心一生无愧"],[3,226471228,226471228,"心病顿消遥还神戟"]]],["混沌创圈篇·第一幕 七界交心诀别备战",226480101,226480531,[[1,226480101,226480215,"十二共议靶点新谋"],[2,226480216,226480415,"六界迁枢诸王话别"],[3,226480416,226480531,"鬼雕暗备十二聚齐"]]],["混沌创圈篇·第二幕 诸界对撞同心挽枢",226480601,226480802,[[1,226480601,226480630,"破阵助推七界对撞"],[2,226480701,226480720,"五枢先归众王助呆"],[3,226480721,226480802,"双禁轰点初辟星隙"]]],["混沌创圈篇·第三幕 蛛矛锁枢众王创世",226480803,226480905,[[1,226480803,226480815,"燃情扩道蛛矛锁枢"],[2,226480816,226480825,"鬼雕断吸全员留驻"],[3,226480826,226480905,"七枢归一联手创世"]]],["混沌创圈篇·第四幕 永恒开眸千载寻麟",226480906,260000101,[[1,226480906,226501231,"神圈初立众王归家"],[2,226510101,259991231,"永恒开眸跨星寻子"],[3,260000101,260000101,"扭曲千载脆鸣重逢"]]]]},{"名":"斗3","前史篇":"龙王传说前史篇","前史":[["龙王传说前史篇·第一幕 龙神裂界诸族离散",-199999899,-39999899,[[1,-199999899,-199999899,"山龙化陆失自由得王封"],[2,-99999899,-97008769,"智狒叛猿两族俱衰"],[3,-59999899,-59998769,"翠鸟猎龙招来围剿"],[4,-50999899,-50999899,"龙角化刀斥退夜叉"],[5,-49999899,-49999899,"兽神争界战败裂金银"],[6,-39999899,-39999899,"刑刀醒血救义士生"]]],["龙王传说前史篇·第二幕 海神留泽深渊兴起",16560101,106310101,[[1,16560101,16560101,"幼鲸藏船同逃虎鲨"],[2,26560101,26560101,"鲸王留珠送妻女避祸"],[3,26580101,26580101,"建海神岛移树唤树灵"],[4,26580101,26580101,"海神令兽深海保群"],[5,26580101,26580101,"神界造盔赠族护海"],[6,63460114,63560113,"吞能造族匿宇宙暗面"],[7,63560114,63560114,"得裂渊戟诸领臣服"],[8,86310101,86310101,"碰陆闻神意止干涉"],[9,106310101,106310101,"海难求生启本体"]]],["龙王传说前史篇·第三幕 双王造界两国迁陆",126310101,126551231,[[1,126310101,126310101,"受托下界暗护舞桐"],[2,126310101,126310101,"留祖护子引渊作补"],[3,126440101,126440101,"外城扩建旧城成院"],[4,126440101,126440101,"留恋人间小界筑居"],[5,126450101,126451231,"天斗残部渡海占新陆"],[6,126460101,126551231,"星罗迁陆日月统故土"]]],["龙王传说前史篇·第四幕 封渊立军暗筑城基",163460114,226460808,[[1,163460114,163470113,"合军退渊封道建守"],[2,163560114,163570113,"久战识魔携晶防附"],[3,166460504,166460504,"学院弃席守住中立"],[4,196450612,196450612,"深层筑所预防重炮"],[5,196450617,199450616,"败战订约长筑困兽"],[6,196460809,226460808,"三千年共筑地底城"]]],["龙王传说前史篇·第五幕 孤岛旧缘异族迁居",216441230,216490205,[[1,216441230,216441230,"七怪探岛失身留魂"],[2,216470714,216470714,"采菌少女馈食小猴"],[3,216470813,216470815,"陨石毁家巨猿救孤"],[4,216470813,216470912,"木屋留字误别毁家"],[5,216470918,216470918,"六日归屋独育思泰"],[6,216480105,216480105,"诸族合力造七神珠"],[7,216490105,216490105,"双星碰撞裂界失乡"],[8,216490205,216490205,"寻浆续命约守火狱"]]],["龙王传说前史篇·第六幕 冥域恶童双凤情隙",225120217,225471202,[[1,225120217,225180217,"弃婴觉冥域屠孤院"],[2,225180217,225180224,"城防埋尸七日复生"],[3,225180225,225370224,"隐杀海村屠城越境"],[4,225200910,225320909,"双凤同长继位生隙"],[5,225271203,225471202,"不甘逊弟远走求变"],[6,225280826,225280826,"觉魂仍留救贫者"],[7,225370225,225470224,"三极合杀仍留冥患"],[8,225390104,225390104,"龙血入墨留威考心"]]],["龙王传说前史篇·第七幕 擎天成名圣灵济世",225420910,225540909,[[1,225420910,225540909,"少年越境终临准神"],[2,225430826,225440909,"燃命救疫信仰归"],[3,225430910,225430910,"一抱误见求爱成怨"],[4,225440909,225440909,"姐妹慕云终各伤别"],[5,225440910,225441009,"十六连胜诺护妻"],[6,225440910,225440910,"光暗掌掴塔主险起大战"],[7,225441230,225441230,"两怪陨落引学院严厉报复"],[8,225460114,225470113,"改测斩皇止住潜灾"]]],["龙王传说前史篇·第八幕 百年错爱守侣不改",225461114,225640910,[[1,225461114,225461114,"倔强错爱旧侣分离"],[2,225461115,225461115,"迟赴婚宴独咽旧情"],[3,225461215,225461215,"旧日海神缘光暗结伴"],[4,225461216,225561215,"闻婚十载闭关登极"],[5,225470220,225470220,"冰火仙草毁险藤"],[6,225471202,225471202,"返家胜弟再弃塔职"],[7,225471207,225471207,"提炼聚变造弹后封研"],[8,225481202,225481202,"遇寒韵定情越极限"],[9,225640910,225640910,"劝添妻传后云冥拒分心"]]],["龙王传说前史篇·第九幕 双龙竞艺双剑分途",225690106,226460201,[[1,225690106,225690106,"双龙竞逐立下匠誓"],[2,225701212,225701229,"十八日守门破格入怪物"],[3,225701229,226051228,"晚成院长独炼四字甲"],[4,225770220,225770220,"家资求得幽冥本命"],[5,225770715,225960714,"遍陆求道晋极限"],[6,225850823,226460201,"长守雪岭由兵领军"],[7,225860122,225860122,"双剑初合翻败退鬼"],[8,225860123,226460122,"接位血一八探深渊"],[9,225860123,225860123,"剑情相斥赴营远别"]]],["龙王传说前史篇·第十幕 麒麟求强血魔噬魂",225870118,226480802,[[1,225870118,225940117,"慕幼友苦追失分寸"],[2,225890106,226090105,"工读成匠破格入院"],[3,225940118,225970117,"毒后麒麟醒怪院收"],[4,225950612,225950612,"擎天压棍留惧延晋"],[5,225961114,225961116,"天海平战冲界终无路"],[6,225980803,225980803,"受恩离院枪心不改"],[7,225980803,226480802,"积修留法候刹那神境"],[8,225990715,226010714,"晚婚得子承族位"],[9,226020118,226100117,"八年越境旧恨不消"],[10,226030803,226480802,"噬魂成瘾童子投邪"]]],["龙王传说前史篇·第十一幕 寻母报仇遗祸三代",226060411,226470220,[[1,226060411,226460410,"天使整军精兵固南"],[2,226060715,226200714,"满魂幼子养为嗣"],[3,226070118,226100117,"寻子断腿盼归三载"],[4,226070119,226070119,"除血魔未绝血咒"],[5,226070410,226130409,"法刀凝孤儿六岁觉醒"],[6,226070626,226070626,"余家资锻结交震华"],[7,226080220,226470219,"机甲伴幼年成帝柱"],[8,226100118,226100221,"归迟三日母逝查仇"],[9,226100221,226100221,"报母仇断腿致死投案"],[10,226100221,226470220,"惜才免死囚守三十七载"],[11,226100222,226100222,"迫迁避仇反断音讯"]]],["龙王传说前史篇·第十二幕 军旅求变匠道成名",226100226,226450611,[[1,226100226,226270225,"隐名从军功成夺嫡"],[2,226100904,226101001,"牧野受极训二觉"],[3,226120214,226120214,"失恋离宗改入唐门"],[4,226120626,226310625,"千试天锻终成神匠"],[5,226130103,226130103,"云游拾孤收归门下"],[6,226140109,226140109,"同道旧友各择所爱"],[7,226141204,226341203,"先供兄长弟迟魂走歪路"],[8,226150612,226450611,"探神数十年初凝位"],[9,226161115,226401114,"枫林苦练夺黑甲"],[10,226170114,226170114,"圣歌临难救李全家"]]],["龙王传说前史篇·第十三幕 魂灵受缚家事渐起",226170220,226471201,[[1,226170220,226170220,"十一强者擒雷藤立约"],[2,226170220,226470219,"封修违诺雷藤待机"],[3,226171202,226171202,"受塔资助结缘任教"],[4,226171202,226171202,"魅惑戏人遭斥退职"],[5,226180105,226180105,"师兄点悟闭室专枪"],[6,226200103,226260102,"奉命入学冷心生情"],[7,226200713,226200713,"分裂魔种投向斗罗"],[8,226200714,226220113,"游历未满携爱归"],[9,226220113,226250112,"魔变受阻守恋成婚"],[10,226221202,226471201,"独角双子受资成封"],[11,226230719,226230719,"药物事故断育望"]]],["龙王传说前史篇·第十四幕 神界送子傲来收养",226240719,226310111,[[1,226240719,226250718,"设计招控携妻避傲来"],[2,226241207,226241207,"首代源阵失控丧亲"],[3,226250103,226250103,"龙冰相伴享家常"],[4,226250112,226310111,"守护成道家中暂安"],[5,226250719,226250719,"金王临死灌婴身"],[6,226250719,226250719,"十八封送子落人间"],[7,226250719,226250719,"浪声报姓名拾婴"]]],["龙王传说前史篇·第十五幕 天冰悲缘诸家续传",226260103,226480107,[[1,226260103,226260103,"拒作暗谍龙冰挡死"],[2,226260412,226460411,"百年药积炼先天体"],[3,226260719,226260719,"求神无应迁兽入界"],[4,226260901,226340831,"慕曦执锤八年破二级"],[5,226270222,226270222,"复夫诱诺魔鲸投邪"],[6,226270718,226270718,"位面崩塌遗孤承痛"],[7,226270813,226270813,"沙客受资签入塔约"],[8,226280108,226480107,"隐亲立功承压海军"]]],["龙王传说前史篇·第十六幕 少年磨艺旧患未消",226280902,226401211,[[1,226280902,226400901,"严父锤声养成天才"],[2,226281129,226401128,"无魂少女学成名解说"],[3,226290103,226290103,"斗铠进阶铭记爱人"],[4,226290105,226290105,"捕兽试验加深衰亡"],[5,226290719,226290719,"灵锻成功留暗伤"],[6,226300827,226300827,"强吸不屈反遭殒命"],[7,226301212,226401211,"剧痛炼山龙六环渐缓"]]]],"正篇":[["傲来童年篇·第一幕 银兽破湖率众出林",226310101,226340721,[[1,226310101,226310101,"银兽破湖率众出林"],[2,226310719,226310719,"蓝银觉醒金纹暗变"],[3,226310720,226310720,"初课受冷拦匪救娜儿"],[4,226310720,226310720,"查无来处留下作妹妹"],[5,226310720,226330719,"无武魂妹由兄护上学"],[6,226310721,226310722,"千锤过试神力自愈"],[7,226310722,226340721,"三年苦练锻造攒魂资"],[8,226311203,226311203,"谢母等夫未至含泪逝"],[9,226320715,226320715,"恶门侵族云冥封退"],[10,226320715,226320715,"问得女儿可封自尽"]]],["傲来童年篇·第二幕 燃核殉妻封修保命",226320715,226470720,[[1,226320715,226320715,"燃核殉妻封修保命"],[2,226320721,226470720,"门武得狼开召唤路"],[3,226321202,226351201,"刀意入魂低调藏锋"],[4,226330603,226371202,"优生入内嗜杀除名"],[5,226330901,226340831,"违纲冲突断腿调中部"],[6,226340721,226340722,"攒足魂资夜修破十级"],[7,226340723,226340723,"三万抽来残次草蛇"],[8,226340723,226340723,"接纳草蛇金纹再化形"],[9,226340723,226340723,"蓝藤抗拉老师重燃希望"]]],["傲来童年篇·第三幕 娜儿留坠离家兄遍寻",226340724,226470807,[[1,226340724,226340731,"娜儿留坠离家兄遍寻"],[2,226340724,226360723,"归族觉武拜阁师"],[3,226340724,226340724,"封身入人间分出娜儿魂"],[4,226340724,226340724,"赌弃妹妹娜儿应约护兄"],[5,226340731,226340731,"长藤胜刀再测千斤力"],[6,226340731,226340801,"五时锻银血祭初成"],[7,226340801,226340804,"血银成锤三叠得双环"],[8,226340808,226470807,"万刀劈海炼分界"],[9,226340830,226340830,"父为儿前途重应旧人"]]],["东海入学篇·第一幕 独赴东海入五班",226340831,226340902,[[1,226340831,226340831,"独到东海循纸找学车"],[2,226340831,226340831,"学姐引路独自入五班"],[3,226340831,226340831,"绣被受辱两拳飞室友"],[4,226340831,226340831,"赔款约战包子解宿怨"],[5,226340831,226340831,"沉银双考九岁登二级"],[6,226340901,226340901,"五班冷师定六年强者志"],[7,226340901,226340901,"匕刺激鳞反拳再败谢"],[8,226340902,226340902,"首课连胜双锤破石牢"],[9,226340902,226340902,"双匕破锤定夜训升班"],[10,226340902,226340902,"授徽接铁借戒得通讯"]]],["东海入学篇·第二幕 古月入班三友合练",226340903,226341130,[[1,226340903,226340903,"堵门逼比谢匕解围成友"],[2,226340903,226340903,"负重跑遇古月六素胜谢"],[3,226340903,226340903,"长空躬身为新生办学籍"],[4,226340903,226340903,"古月护队三人共入夜训"],[5,226340903,226340903,"叠锤断剑三人定参赛"],[6,226340904,226340910,"测精神分训苦练满一周"],[7,226340910,226340910,"音梦先示爱木子认相守"],[8,226340911,226340911,"周休练叠锤交首单"],[9,226340912,226341126,"三人合练成长备升班"],[10,226341130,226341130,"重操设计留资远走"]]],["东海入学篇·第三幕 拳破前锋首战胜四班",226341203,226341206,[[1,226341203,226341203,"拳破前锋首战胜四班"],[2,226341203,226341203,"牛肉店听悲三友卸隔阂"],[3,226341203,226341203,"护店不敌匕伤再激金鳞"],[4,226341203,226341203,"验匕引鳞仍难识本源"],[5,226341204,226341204,"抛友借冰逐破飞鹰阵"],[6,226341204,226341204,"二剑退光飙护校门"],[7,226341204,226341204,"梦见封龙得半岁生死限"],[8,226341205,226341205,"问果价再赢第三场"],[9,226341206,226341206,"拍品查果忍下两环挑衅"],[10,226341206,226341206,"准考获父信台风延期赛"]]],["东海入学篇·第四幕 半时千锻借材迎龙关",226341206,226341213,[[1,226341206,226341206,"半时千锻借材迎龙关"],[2,226341206,226341206,"风雨服三物忍痛启封"],[3,226341206,226341212,"破首封吸金龙精华"],[4,226341212,226341212,"失联归来补上战队"],[5,226341212,226341212,"金爪破融合酿重伤"],[6,226341212,226341212,"救治之后反省失控"],[7,226341212,226341212,"借赛场事故倡特班"],[8,226341213,226341213,"十秒金爪试出极限"],[9,226341213,226341213,"晨跑识欧阳紫馨"]]],["东海零班篇·第一幕 升班立零班签留校",226341213,226341224,[[1,226341213,226341213,"升班立零班签留校"],[2,226341214,226341214,"斗铠开眼教鞭破招"],[3,226341214,226341223,"十日教鞭磨基础"],[4,226341223,226341223,"拳碎仪器震住同窗"],[5,226341223,226341223,"血脉释疑暂允考核"],[6,226341223,226341223,"千锻钢精积累偿债"],[7,226341223,226341223,"两师共教破旧规"],[8,226341223,226341223,"师姐问锻渐消芥蒂"],[9,226341223,226341223,"龙威善恶转为增幅"],[10,226341224,226341224,"共修获益生黑鳞"],[11,226341224,226341224,"首入升灵台感草息"]]],["东海零班篇·第二幕 鹰击惹鸟群率先退",226341224,226401223,[[1,226341224,226341224,"鹰击惹鸟群率先退"],[2,226341224,226341224,"隐匕杀鼠避开魔树"],[3,226341224,226341224,"魔蛛伏杀引急救"],[4,226341224,226341224,"借落叶脱晶熊扑击"],[5,226341224,226341224,"龙威救友金爪破颅"],[6,226341224,226341224,"三人断熊颈遭晶化"],[7,226341224,226341224,"浴血守友共同回归"],[8,226341224,226341225,"金光升百年缠绕变"],[9,226341224,226401223,"学费被劫转皇家苦追龙"],[10,226341225,226341225,"复盘降骄补魂兽课"]]],["东海零班篇·第三幕 三月合练磨成小队",226341225,226470116,[[1,226341225,226350324,"三月合练磨成小队"],[2,226341230,226341230,"家族密合护岛留情"],[3,226350106,226390105,"不受择伴安排赴史求学"],[4,226350117,226470116,"十二年苦研终遭灭口"],[5,226350324,226350324,"期末定考暴动升灵"],[6,226350325,226350327,"三日锻甲获赠门卡"],[7,226350327,226350328,"星轮显露增取名额"],[8,226350328,226350328,"暴动开考合击退敌"],[9,226350328,226350328,"五人控场破魔蛛"],[10,226350328,226350328,"毒丝收灵悟出新路"]]],["东海零班篇·第四幕 古月诱矛破冰杖",226350328,226350404,[[1,226350328,226350328,"古月诱矛破冰杖"],[2,226350328,226350328,"引鸟逃狮终遇恐爪"],[3,226350328,226350328,"护甲保头获高分"],[4,226350328,226350328,"问承载谋一环升灵"],[5,226350329,226350329,"复盘提醒平安为先"],[6,226350401,226350401,"合击试剑融合突失"],[7,226350403,226350403,"为旧友舍共修离校"],[8,226350403,226350403,"学姐慰离愁遇许兄"],[9,226350403,226350403,"三人备考古月现紫光"],[10,226350404,226350404,"英雄殿硬撑过两关"]]],["东海零班篇·第五幕 两人选唐门古月辞邀",226350404,226350428,[[1,226350404,226350404,"两人选唐门古月辞邀"],[2,226350405,226350405,"假期同行车上传功"],[3,226350405,226350411,"护深冥移椅入静室"],[4,226350411,226350411,"天斗祭墓见温柔"],[5,226350412,226350426,"半月引紫气练眼"],[6,226350426,226350426,"正式入门测明承载"],[7,226350427,226350427,"拍卡得龙果见斗铠"],[8,226350428,226350428,"天霜制魔虎攒千年灵"],[9,226350428,226350428,"斩毒猪演霜痕变化"],[10,226350428,226350428,"幽暗围困触草探敌"]]],["东海零班篇·第六幕 白剑破魔猿误取灵",226350428,226350607,[[1,226350428,226350428,"白剑破魔猿误取灵"],[2,226350428,226350428,"金光修裂守到苏醒"],[3,226350428,226350504,"一周疗养真升千年"],[4,226350505,226350507,"归城千锻又入深冥"],[5,226350506,226350506,"插班获一月试留"],[6,226350507,226350507,"紫环护新友双人胜"],[7,226350507,226350507,"二品蓝铜获授四级"],[8,226350507,226350507,"夜星锁链初显威"],[9,226350507,226350507,"诱爪藏掌胜限环师"],[10,226350508,226350607,"月训还债定双线赛"]]],["东海零班篇·第七幕 赴天海睡醒破十七",226350608,226350610,[[1,226350608,226350608,"赴天海睡醒破十七"],[2,226350608,226350608,"锻协赛前讲三关"],[3,226350609,226350609,"鱼干结识小吃货"],[4,226350609,226350609,"雷光表演启内院志"],[5,226350609,226350609,"同食盛宴因账决裂"],[6,226350609,226350609,"无钱留店刷盘待赎"],[7,226350610,226350610,"百锻先交震动评席"],[8,226350610,226350610,"赛场争账叶欲参赛"],[9,226350610,226350610,"龙威近身取首胜"],[10,226350610,226350610,"示弱奇袭赢团首轮"]]],["东海零班篇·第八幕 不服饭输自创大吃",226350610,226350612,[[1,226350610,226350610,"不服饭输自创大吃"],[2,226350611,226350611,"同锤共振助曦千锻"],[3,226350611,226350611,"星剑破爪个人出局"],[4,226350611,226350611,"伤后复盘退出末锻"],[5,226350611,226350611,"肉包赔礼重续友情"],[6,226350612,226350612,"控鹤引力补近战"],[7,226350612,226350612,"旧友劝归难解心结"],[8,226350612,226350612,"高价招揽守师门"],[9,226350612,226350612,"暗考通过师徒议路"],[10,226350612,226350612,"三路合击龙爪破盾"]]],["东海零班篇·第九幕 连胜磨功共立斗铠志",226350612,226460131,[[1,226350612,226350615,"连胜磨功共立斗铠志"],[2,226350616,226350616,"借赛索取内院名额"],[3,226350616,226350616,"冰森失控舍身护友"],[4,226350616,226350616,"怒剑压倒两院长"],[5,226350616,226350616,"天冰现身临阵晋圣"],[6,226350616,226350616,"燃命光愈两师护归"],[7,226350616,226350618,"三日守床待双醒"],[8,226350618,226350618,"伤后停赛重审负荷"],[9,226350618,226381225,"三年深练隐班积功"],[10,226360201,226460131,"伪作邪神布血河局"]]],["东海零班篇·第十幕 招刀入军屡败仍战",226360410,226460409,[[1,226360410,226460409,"招刀入军屡败仍战"],[2,226370721,226370721,"联邦北扫冰兽衰"],[3,226370928,226370928,"旧居夹壁拾徽留线"],[4,226371123,226401122,"六十四后苦修再赴赛"],[5,226371203,226381202,"久留升灵虐杀致伤"],[6,226371228,226371228,"慕供珍矿试锻留技"],[7,226380105,226380105,"弃旧继甲另辟强攻"],[8,226381203,226381203,"双斧扫海成塔利器"],[9,226381225,226381225,"积功换药升任五级"],[10,226381225,226381225,"院长放行约归讲课"]]],["东海零班篇·第十一幕 求留无果知须放手",226381225,226381228,[[1,226381225,226381225,"求留无果知须放手"],[2,226381226,226381226,"期考探狮候夜设伏"],[3,226381226,226381226,"联控灭狮暗取灵力"],[4,226381226,226381227,"破恐爪旧惧合力杀熊"],[5,226381227,226381227,"掌骨融血金爪延锋"],[6,226381227,226381227,"出舱慰友期考过关"],[7,226381227,226381227,"暗室银爪察诸方讯"],[8,226381228,226381228,"师恩临别留好退路"],[9,226381228,226381228,"辞别两位学姐"],[10,226381228,226381228,"邙师指向大城寻亲"]]],["新生斗铠篇·第一幕 离海乘车初抵史城",226381229,226390104,[[1,226381229,226381229,"离海乘车初抵史城"],[2,226381229,226381229,"惜溢价取券待竞拍"],[3,226390101,226390101,"竞价超估买藤定险"],[4,226390101,226390104,"四灵药浴破第二封"],[5,226390103,226390104,"宁弃考相守终获缓机"],[6,226390103,226390103,"为徒归院长跪请罪"],[7,226390104,226390104,"醒后匆食侧门赶考"],[8,226390104,226390104,"金血护队压黑龙"],[9,226390104,226390104,"星场遇犀土沼被破"],[10,226390104,226390104,"黄金龙体破犀甲"]]],["新生斗铠篇·第二幕 金爪托刃背友过门",226390104,226390104,[[1,226390104,226390104,"金爪托刃背友过门"],[2,226390104,226390104,"双匕展技星杖述异"],[3,226390104,226390104,"三拳试力金爪惊老"],[4,226390104,226390104,"六元花现拒独入院"],[5,226390104,226390104,"两关判零按怒续考"],[6,226390104,226390104,"一人代吃四队满分"],[7,226390104,226390104,"舍弱取分保存体能"],[8,226390104,226390104,"耗雪藏爪近身制胜"],[9,226390104,226390104,"分身耗散败强敌"],[10,226390104,226390104,"冰风分袭绕过狮獒"]]],["新生斗铠篇·第三幕 星锁落锤巧赢水晶",226390104,226390104,[[1,226390104,226390104,"星锁落锤巧赢水晶"],[2,226390104,226390104,"长老暗议提高九考"],[3,226390104,226390104,"养力探谷识双强"],[4,226390104,226390104,"入洞合击制幼瑞兽"],[5,226390104,226390104,"舍骨留幼同言不悔"],[6,226390104,226390104,"生存假题心性真关"],[7,226390104,226390104,"五十九分再争同留"],[8,226390104,226390104,"魂竭血续初冲灵锻"],[9,226390104,226390104,"血铸双锤灵锻功成"],[10,226390104,226390104,"认下徒孙师徒归家"]]],["新生斗铠篇·第四幕 肯向蔡老认错",226390104,226390106,[[1,226390104,226390104,"肯向蔡老认错"],[2,226390105,226390105,"十六黑馒补旺气血"],[3,226390105,226390105,"工读注册落脚破宿"],[4,226390105,226390105,"风水扫场分工修舍"],[5,226390105,226390105,"免费末餐吃惊全院"],[6,226390105,226390105,"买吧索号反遇执法"],[7,226390105,226390105,"天使成形出关归校"],[8,226390105,226390105,"天凤出面拒绝争徒"],[9,226390106,226390106,"院长亲带新生班"],[10,226390106,226390106,"首课明规急赴斗铠"]]],["新生斗铠篇·第五幕 卖锻换饭结识原恩",226390106,226390107,[[1,226390106,226390106,"卖锻换饭结识原恩"],[2,226390106,226390106,"枫老试锻强邀入会"],[3,226390106,226390106,"专室开锻首单交银"],[4,226390106,226390106,"巨猿撞退堵门天使"],[5,226390106,226390106,"遥告师门灵锻成就"],[6,226390106,226390106,"订票辞职欲护爱徒"],[7,226390106,226390106,"新工读入席各定路"],[8,226390107,226390107,"先任锻委分队争班"],[9,226390107,226390107,"假憨诱敌暗线合杀"],[10,226390107,226390107,"观屏看重领袖气质"]]],["新生斗铠篇·第六幕 暗镰追斩显四环敌",226390107,226390107,[[1,226390107,226390107,"暗镰追斩显四环敌"],[2,226390107,226390107,"借问榜单让杨领队"],[3,226390107,226390107,"联攻拆散空间战阵"],[4,226390107,226390107,"白虎退杨众人护法"],[5,226390107,226390107,"千钧近战震碎魔镰"],[6,226390107,226390107,"元素风暴困败白虎"],[7,226390107,226390107,"四人分任七个班职"],[8,226390107,226390107,"天使入宿原恩搬离"],[9,226390107,226390107,"以退为进调往史城"],[10,226390107,226390107,"双铁换草各有所图"]]],["新生斗铠篇·第七幕 四业合课均衡分组",226390108,226390112,[[1,226390108,226390108,"四业合课均衡分组"],[2,226390108,226390108,"拒拿十锻换取速升"],[3,226390108,226390108,"夜窥误会引发追杀"],[4,226390108,226390108,"私斗查明重罚班长"],[5,226390109,226390109,"四委立下斗铠目标"],[6,226390109,226390109,"师长迁来允拜新师"],[7,226390109,226390109,"修窗致歉仍遭拒绝"],[8,226390109,226390109,"五锻管饭正式拜师"],[9,226390109,226390112,"本源温养灵物晋尊"],[10,226390110,226390110,"代请修炼师姐入班"]]],["新生斗铠篇·第八幕 借药破开第三封印",226390112,226390117,[[1,226390112,226390112,"借药破开第三封印"],[2,226390112,226390112,"食补复元惊呆新师"],[3,226390112,226390112,"湖畔释怀补回缺课"],[4,226390112,226390112,"双龙隔空争抢师门"],[5,226390113,226390113,"授掌惊天饭卡解忧"],[6,226390113,226390113,"合战长空败露隔阂"],[7,226390113,226390113,"握手同工锻齐四材"],[8,226390113,226390113,"清水被泼惊梦拒援"],[9,226390113,226390117,"越阶学融锻苦练合金"],[10,226390117,226390117,"玉银起灵获赠秘册"]]],["新生斗铠篇·第九幕 赔铁示徽引来鉴银",226390117,226390125,[[1,226390117,226390117,"赔铁示徽引来鉴银"],[2,226390117,226390117,"误传关系惹怒同伴"],[3,226390118,226390118,"改购为闯塔筹七人"],[4,226390118,226390118,"玉银牵线请来天使"],[5,226390120,226390120,"花点一试森罗修炼"],[6,226390123,226390123,"原恩索名额应邀"],[7,226390123,226390123,"饭友重聚药面满腹"],[8,226390123,226390124,"逆血冲关险爆获救"],[9,226390124,226390125,"七人齐赴魂灵塔"],[10,226390125,226390125,"分工轮替连过八关"]]],["新生斗铠篇·第十幕 破雪逐熊留敌休整",226390125,226390125,[[1,226390125,226390125,"破雪逐熊留敌休整"],[2,226390125,226390125,"冰熊惧死化灵归许"],[3,226390125,226390125,"龙威坠蜥一爪反哺"],[4,226390125,226390125,"金光入阵剥雷解危"],[5,226390125,226390125,"双翼牵藤悬顶避狂"],[6,226390125,226390125,"狒诈虚弱险折救人"],[7,226390125,226390125,"双灵得成出塔记账"],[8,226390125,226390125,"定金筹债悟材料升阶"],[9,226390125,226390125,"合金分歧名合实分"],[10,226390125,226390125,"豪车订料拒师代甲"]]],["新生斗铠篇·第十一幕 三融并练忙至满月",226390126,226390210,[[1,226390126,226390206,"三融并练忙至满月"],[2,226390206,226390206,"孤立中六人重新结队"],[3,226390206,226390206,"神基玉银引来新工"],[4,226390206,226390206,"教师议定再添压力"],[5,226390207,226390207,"禁叶难局仍不气馁"],[6,226390207,226390207,"反复败战求不惜一切"],[7,226390207,226390207,"拒成材赢赌求原铁"],[8,226390209,226390209,"双包续剑星线铸甲"],[9,226390210,226390210,"两强轮空会于决赛"]]],["新生斗铠篇·第十二幕 谢邂以伤换镰退敌",226390210,226390214,[[1,226390210,226390210,"谢邂以伤换镰退敌"],[2,226390210,226390210,"逼出白虎星甲现身"],[3,226390210,226390210,"金龙惊天兑下白虎"],[4,226390210,226390210,"雪锁包子合力定胜"],[5,226390210,226390210,"六人同庆拒添旧敌"],[6,226390210,226390210,"落败五强转作追赶"],[7,226390210,226390210,"邻居求甲先定分工"],[8,226390211,226390211,"门前问好认下班长"],[9,226390214,226390214,"双龙齐来院长观战"]]],["新生斗铠篇·第十三幕 由内铸钛创生获胜",226390214,226390625,[[1,226390214,226390214,"由内铸钛创生获胜"],[2,226390214,226390214,"三项较量定六人团"],[3,226390214,226390214,"两王硬碰各露底牌"],[4,226390214,226390214,"换位缠斗胜负连翻"],[5,226390214,226390214,"七彩真空绝境翻盘"],[6,226390214,226390217,"龙影惊梦三日方醒"],[7,226390217,226390226,"魂血重建暂停冒险"],[8,226390226,226390625,"锻食实战忙至学末"],[9,226390625,226390625,"十五日十城独试"]]],["十城历练篇·第一幕 搜尽资源各自出门",226390626,226390626,[[1,226390626,226390626,"搜尽资源各自出门"],[2,226390626,226390626,"剑拦学长强借盘缠"],[3,226390626,226390626,"锻路受堵放蛇逃票"],[4,226390626,226390626,"三环取信获助路费"],[5,226390626,226390626,"列车长赴险护乘客"],[6,226390626,226390626,"墨蓝换质断后车"],[7,226390626,226390626,"断厢夺器制首恶"],[8,226390626,226390626,"李峰挡枪身殉职"],[9,226390626,226390626,"避奖求工遇无徽"],[10,226390626,226390626,"长空护墨退瘟邪"],[11,226390626,226390626,"听锤融星银惊众"]]],["十城历练篇·第二幕 认得师伯求折现",226390626,226390627,[[1,226390626,226390626,"认得师伯求折现"],[2,226390626,226390626,"元宝儿截断争徒"],[3,226390626,226390626,"红玉补血拒离校"],[4,226390626,226390626,"破空制鹰审前路"],[5,226390626,226390626,"受赠重聚改同考"],[6,226390626,226390626,"求助不成拦雨王"],[7,226390626,226390626,"袭甲冒令脱天斗"],[8,226390626,226390626,"塔主压讯整执法"],[9,226390626,226390626,"购车同行谈志向"],[10,226390627,226390627,"误挑全甲难破防"],[11,226390627,226390627,"反诬引战借隙逃"]]],["十城历练篇·第三幕 负师责请饭明心",226390627,226390701,[[1,226390627,226390627,"负师责请饭明心"],[2,226390627,226390629,"连城冒考定踢馆"],[3,226390629,226390629,"挥爪阻甲土遁走"],[4,226390629,226390629,"再筹百万举横幅"],[5,226390629,226390629,"学长接战开星台"],[6,226390629,226390629,"抛阵截空星光定"],[7,226390629,226390629,"星杖洗冰剑晋阶"],[8,226390629,226390701,"校友连考立赌约"],[9,226390701,226390701,"烟火弃车避查证"],[10,226390701,226390701,"扩音挑战引直播"],[11,226390701,226390701,"遥令平安重输赢"]]],["十城历练篇·第四幕 纸塞卸势立战阵",226390701,226390706,[[1,226390701,226390701,"纸塞卸势立战阵"],[2,226390701,226390701,"龙血压圣龙坠地"],[3,226390701,226390701,"蓝焰削虎金龙破"],[4,226390701,226390701,"神龙初醒碎冰神"],[5,226390701,226390701,"败院查龙究差距"],[6,226390701,226390701,"昏梦闻封印急限"],[7,226390701,226390701,"返院得分获参选"],[8,226390702,226390706,"五日养伤赴唐门"],[9,226390706,226390706,"门赐绝学预订灵"],[10,226390706,226390706,"殿议倾资育新秀"],[11,226390706,226390706,"问龙留秘各藏心"]]],["十城历练篇·第五幕 康复坚持返列车",226390706,226390719,[[1,226390706,226390706,"康复坚持返列车"],[2,226390707,226390707,"全班留校假期散"],[3,226390707,226390707,"重逢赠卡认姐弟"],[4,226390707,226390707,"邪刑逼讯断车护"],[5,226390707,226390707,"金纹临身枪灭邪"],[6,226390707,226390709,"震华接救醒灵海"],[7,226390709,226390709,"录案探病立守愿"],[8,226390709,226390709,"圣灵修魂保蓝命"],[9,226390709,226390718,"十日神匠授融锻"],[10,226390718,226390718,"黑甲送返备四灵"],[11,226390718,226390719,"四灵破印生双金"]]],["十城历练篇·第六幕 隐私冲突伤恩谢",226390719,226390804,[[1,226390719,226390719,"隐私冲突伤恩谢"],[2,226390719,226390719,"洗衣告白被掷出"],[3,226390719,226390719,"扫把输赌悟敏攻"],[4,226390719,226390719,"登岛验拳镜技疑"],[5,226390719,226390719,"双龙争席惊秋千"],[6,226390719,226390719,"银眸重认失散妹"],[7,226390720,226390803,"入敏堂苦练锋芒"],[8,226390720,226390720,"同食遇痞银枪止"],[9,226390724,226390724,"银枪试出金龙霸"],[10,226390724,226390804,"苦修撼地辞岛妹"]]],["跨级备甲篇·第一幕 闻蓝苏醒偿护恩",226390804,226390821,[[1,226390804,226390804,"闻蓝苏醒偿护恩"],[2,226390804,226390804,"古月携饭归月下"],[3,226390805,226390805,"开学再议跨级战"],[4,226390805,226390805,"霸体破围合力取胜"],[5,226390805,226390806,"专场夜修见增益"],[6,226390806,226390806,"售出合金积修资"],[7,226390806,226390806,"定黄甲以银换铁"],[8,226390806,226390820,"昼锻夜修交甲材"],[9,226390820,226390821,"妹来班里古月醋"],[10,226390821,226390821,"白甲踏出鬼影步"]]],["跨级备甲篇·第二幕 守护之愿入斗魂",226390821,226441229,[[1,226390821,226390821,"守护之愿入斗魂"],[2,226390821,226390821,"十二时修知同化"],[3,226390821,226400220,"半年苦修迎跨级"],[4,226391128,226391128,"龙抗五环狐王退位"],[5,226391230,226441229,"从实习飞到王牌机长"],[6,226400220,226400220,"争额触痛谢邂心"],[7,226400221,226400221,"扫地消怨定选拔"],[8,226400223,226400223,"光影合星锁夺席"],[9,226400223,226400223,"霸体护月怒焰胜"],[10,226400223,226400223,"联队定员金语长"]]],["跨级备甲篇·第三幕 圣匠相试激长弓",226400223,226400224,[[1,226400223,226400223,"圣匠相试激长弓"],[2,226400224,226400224,"黄甲初载古月行"],[3,226400224,226400224,"飞赴天斗见红机"],[4,226400224,226400224,"小红变形显神工"],[5,226400224,226400224,"听劝定心先斗铠"],[6,226400224,226400224,"灵菌补体余力融"],[7,226400224,226400224,"登门挑战神匠应"],[8,226400224,226400224,"雷锤先成舞麟续"],[9,226400224,226400224,"创生反哺神匠让局"]]],["跨级备甲篇·第四幕 血锤镇恶灵赢赛",226400224,226400225,[[1,226400224,226400224,"血锤镇恶灵赢赛"],[2,226400224,226400224,"传送接剑救神匠"],[3,226400224,226400224,"询来历疑邪魂师"],[4,226400224,226400224,"牧野邀传麟拒退门"],[5,226400224,226400224,"售锻成名街中遭劫"],[6,226400224,226400224,"碎讯受刑仍护同伴"],[7,226400224,226400224,"恐爪退血剑月令留敌"],[8,226400225,226400225,"醒返学院获纳甲戒"],[9,226400225,226400225,"阁议查邪定海外行"]]],["跨级备甲篇·第五幕 获许全材昼夜谋战",226400225,226400827,[[1,226400225,226400227,"获许全材昼夜谋战"],[2,226400227,226400227,"高年戒轻敌布双核"],[3,226400228,226400228,"万年堕天破天书"],[4,226400228,226400228,"燃虎截火一线险胜"],[5,226400228,226400228,"剑刺铠隙败兑强敌"],[6,226400228,226400228,"双人分克逼高年弃团"],[7,226400228,226400228,"闻远行同问星罗"],[8,226400228,226400827,"八人备甲半年同修"],[9,226400301,226400301,"舍门见随团续求徒"]]],["跨级备甲篇·第六幕 离行惜别月问喜欢",226400827,226400828,[[1,226400827,226400827,"离行惜别月问喜欢"],[2,226400827,226400827,"临行破格先领六星"],[3,226400827,226400827,"携信报门冷月同行"],[4,226400827,226400827,"草索荡林避野猪"],[5,226400827,226400827,"龙吟慑霸王托麟近"],[6,226400827,226400827,"霸王化烟藏麟身"],[7,226400827,226400827,"雅莉监督护麟受检"],[8,226400827,226400828,"归校夜察仍无龙迹"],[9,226400827,226400827,"检无霸王封台自查"]]],["星罗海行篇·第一幕 交班惜别赴海城",226400828,226400904,[[1,226400828,226400830,"交班惜别赴海城"],[2,226400830,226400902,"海饭思亲候团静修"],[3,226400902,226400902,"同登星罗正午启航"],[4,226400902,226400902,"礼衣唤家携月赴宴"],[5,226400902,226400902,"握力护队巧退围堵"],[6,226400902,226400902,"林邀共舞月接下一曲"],[7,226400902,226400902,"银舞夺奖醋意相随"],[8,226400902,226400903,"深海挣命自游归面"],[9,226400903,226400904,"灵鱼补体再沉假死"]]],["星罗海行篇·第二幕 拜师苦海四十八日",226400904,226401021,[[1,226400904,226401019,"拜师苦海四十八日"],[2,226401020,226401020,"末考洒血引群鲨"],[3,226401020,226401020,"示弱入腹刃斩鲨王"],[4,226401020,226401020,"绝茧蓝银醒皇脉"],[5,226401020,226401020,"霸王吞环四环终成"],[6,226401020,226401021,"初醒新力忽逢围船"],[7,226401021,226401021,"双王索凶银月战章"],[8,226401021,226401021,"冰面合守霸王变初战"],[9,226401021,226401021,"巨铠携红刀威退兽潮"]]],["星罗海行篇·第三幕 访宗主话冷遣银球",226401021,226401118,[[1,226401021,226401021,"访宗主话冷遣银球"],[2,226401021,226401115,"拖海炼体融锻真成"],[3,226401115,226401115,"魂骨作奖蔡允青年赛"],[4,226401115,226401115,"反抗军谋毁使团嫁祸"],[5,226401116,226401116,"警袭牵藤救两校"],[6,226401116,226401116,"残车接力天霜断双黑"],[7,226401116,226401116,"借敌双锤穿黑甲杀枫"],[8,226401116,226401118,"援至收甲抵城眠"],[9,226401118,226401118,"银鳞欲动盖被留情"]]],["星罗天才篇·第一幕 问杀不信笑游逢殿下",226401119,226401125,[[1,226401119,226401119,"问杀不信笑游逢殿下"],[2,226401119,226401119,"玉银换晶发现差价"],[3,226401119,226401120,"访唐不露名连夜锻金"],[4,226401121,226401121,"国礼梦惊险惹围卫"],[5,226401121,226401121,"宠女免罚强定婚规"],[6,226401121,226401121,"踩舞报复反成绯闻"],[7,226401122,226401123,"月拒单团仍伴双赛"],[8,226401123,226401123,"双金初试震九环银刀"],[9,226401123,226401123,"连击锁甲逼银刀认输"],[10,226401125,226401125,"肩臂接续成完整右甲"],[11,226401125,226401125,"夜谈前路相约慢老"]]],["星罗天才篇·第二幕 装迟钝双击破兄妹",226401126,226401127,[[1,226401126,226401126,"装迟钝双击破兄妹"],[2,226401126,226401126,"独破冰火毒蝶晋双赛"],[3,226401126,226401126,"拒留星罗公主求兄"],[4,226401126,226401126,"白徽召集入剧场伏击"],[5,226401126,226401126,"拔炮连抛送爆弹上天"],[6,226401126,226401127,"护住白三授一次召令"],[7,226401127,226401127,"酒店拒赌不受激将"],[8,226401127,226401127,"握手暗争才知龙重"],[9,226401127,226401127,"观七人速胜古愿上阵"],[10,226401127,226401127,"泰坦砸卷四锋穿阵"],[11,226401127,226401127,"第五封开左爪撕裂"]]],["星罗天才篇·第三幕 抽中狐王押万年灵物",226401128,226401209,[[1,226401128,226401128,"抽中狐王押万年灵物"],[2,226401128,226401128,"观龙不动受冰重聚志"],[3,226401128,226401128,"借旧赛明七怪考验"],[4,226401128,226401128,"撼地恐爪重创五狐尾"],[5,226401128,226401128,"血压九尾破环赢狐王"],[6,226401128,226401128,"狐王强撑龙警轻敌"],[7,226401128,226401128,"慢镜析尾伤劝主场冷静"],[8,226401128,226401128,"冷门过后归房磨底牌"],[9,226401128,226401128,"五尾近断虎王动怒"],[10,226401128,226401209,"连捷十日三项入循环"],[11,226401208,226401208,"查山龙传承先勿惊蛇"]]],["星罗天才篇·第四幕 秋千思兄仍求强自守",226401208,226401212,[[1,226401208,226401208,"秋千思兄仍求强自守"],[2,226401210,226401210,"移狼截甲断辅胜金牌"],[3,226401210,226401210,"翼推入锁散剑破双雷"],[4,226401210,226401210,"父皇论敌提醒勿伤使"],[5,226401210,226401210,"求师指点只待决赛"],[6,226401212,226401212,"抽到龙王仍不怯战"],[7,226401212,226401212,"山川河流压天使折翼"],[8,226401212,226401212,"山龙秘辛改血压预期"],[9,226401212,226401212,"护伤归队不肯低头"],[10,226401212,226401212,"弃单双集力替队长制甲"]]],["星罗天才篇·第五幕 讲金银本源指压山龙",226401212,226401225,[[1,226401212,226401212,"讲金银本源指压山龙"],[2,226401212,226401212,"追问因血亲近却关心门"],[3,226401213,226401213,"蔡拦慰问只守生死线"],[4,226401213,226401222,"留力过循环三人晋决赛"],[5,226401216,226401216,"禁闭摔瓶仍想出气"],[6,226401224,226401224,"决赛前夜为原恩研敌"],[7,226401224,226401224,"售黑甲十一万换三灵"],[8,226401224,226401224,"老唐警九封止急破"],[9,226401225,226401225,"撼地接惊天拳落司马"],[10,226401225,226401225,"气场破影暗剑裂全甲"]]],["星罗天才篇·第六幕 弃蓄闪背破影王终局",226401225,226401229,[[1,226401225,226401225,"弃蓄闪背破影王终局"],[2,226401226,226401227,"三人齐晋再迎十六战"],[3,226401227,226401227,"诱怒预令金语擒灵猫"],[4,226401228,226401228,"休赛购金再领龙谷名额"],[5,226401229,226401229,"浴血双幻龙仍败风王"],[6,226401229,226401229,"悟自由倒入原恩怀"],[7,226401229,226401229,"藤阵逼虎换灵披全甲"],[8,226401229,226401229,"双锤连砸裁判止虎战"],[9,226401229,226401229,"两院双晋原抱谢归"],[10,226401229,226401229,"熬夜续甲疲叶报新件"]]],["星罗天才篇·第七幕 让赛留力连晋双龙决",226401230,226410106,[[1,226401230,226401231,"让赛留力连晋双龙决"],[2,226410101,226410101,"制甲衰竭徐守叶病床"],[3,226410101,226410102,"装病留人终换守床位"],[4,226410101,226410102,"决前封心晨席仍笑赴赛"],[5,226410102,226410102,"三十八重锤撼动山龙"],[6,226410102,226410102,"山河连摧狂龙踏重伤"],[7,226410102,226410102,"牧破罩救徒恩慈拦追"],[8,226410102,226410102,"脏器自排碎骨药浴续生"],[9,226410102,226410103,"全城寻徒双人决赛尽退"],[10,226410102,226410106,"三缸药浴续命仍待醒"]]],["星罗天才篇·第八幕 压抑一周补齐星银甲",226410102,226410112,[[1,226410102,226410108,"压抑一周补齐星银甲"],[2,226410103,226410103,"识海受责仍认学院是家"],[3,226410103,226410103,"隐去本体细授八脉法"],[4,226410106,226410106,"古接队长拒停团体赛"],[5,226410108,226410108,"星剑全甲首轮五零晋八"],[6,226410108,226410108,"胜者自省受命修精神"],[7,226410109,226410110,"三场五零仍守空席"],[8,226410111,226410112,"七人布决战四裁护赛"],[9,226410111,226410111,"开两脉拼六封得龙枪"],[10,226410112,226410112,"借逆转剑雨再败全甲狐"]]],["星罗天才篇·第九幕 地狱魔影合泰坦摔虎",226410112,226410112,[[1,226410112,226410112,"地狱魔影合泰坦摔虎"],[2,226410112,226410112,"肉包请龙不吃便认负"],[3,226410112,226410112,"队长归来三金再登台"],[4,226410112,226410112,"擒公主演杀逼恩入场"],[5,226410112,226410112,"半时整队双锤交泰坦"],[6,226410112,226410112,"空调众阵金枪初压龙"],[7,226410112,226410112,"黄金吼断技土禁清山河"],[8,226410112,226410112,"二字狂龙逼出六人共链"],[9,226410112,226410112,"神龙合身贯肩夺团冠"],[10,226410112,226410112,"无声主场相拥庆冠"]]],["龙谷葬骨篇·第一幕 龙谷结伴寻龙墓",226410113,226410405,[[1,226410113,226410115,"请假留古等字仍未出口"],[2,226410204,226410204,"白三身份已核龙谷守密"],[3,226410204,226410205,"一路饥行夜宿被拒门外"],[4,226410205,226410205,"觅食入林皇草通众植"],[5,226410205,226410205,"晨扫全镇食物备一月粮"],[6,226410205,226410205,"山顶开谷魂封血脉留"],[7,226410206,226410206,"争食落树两人分道"],[8,226410206,226410206,"车中念舞通讯终未拨"],[9,226410206,226410405,"九吸龙云修复血脉隐患"],[10,226410405,226410405,"拳碎地龙篝火认公主"],[11,226410405,226410405,"稀金签约重结护送同行"],[12,226410405,226410405,"六人撑裂银发主上入谷"]]],["龙谷葬骨篇·第二幕 银龙裂谷留人葬骨",226410406,226440610,[[1,226410406,226410408,"龙魂尽让三哥称呼渐亲"],[2,226410408,226410408,"龙吼落火龙面具终摘"],[3,226410408,226410408,"千龙曝骨唤起葬龙心"],[4,226410408,226410408,"枪触龙神血剑幻痛袭身"],[5,226410408,226410408,"银龙挡流舍杀留下金晶"],[6,226410408,226410408,"二十九人归来唯白三缺"],[7,226410409,226410411,"醒见四环不取龙族遗骨"],[8,226410411,226440610,"宏愿葬尽千龙魂日相助"],[9,226410411,226440410,"队长未归一字余甲全备"],[10,226410610,226410610,"银枪院比夺得女神之名"],[11,226410908,226410908,"以死拒订婚被除皇名"]]],["龙谷葬骨篇·第三幕 葬龙毕受群魂回赠",226411015,226470220,[[1,226411015,226411114,"延期候寻一月仍须返航"],[2,226411202,226411202,"尘魂先满举镇助学"],[3,226411202,226441201,"三年双环转学择塔"],[4,226420214,226420214,"经营星罗升掌分部"],[5,226420411,226430410,"吞有翼龙骨沉眠一年"],[6,226420908,226430907,"七人入院守住七怪之名"],[7,226421230,226421230,"派探魔鬼岛遭上级严责"],[8,226430220,226460219,"逼恋屡战各自苦修"],[9,226430808,226430808,"丈亭倾心冷师挡婚"],[10,226440221,226470220,"古族助研量产黑魂"],[11,226440610,226440610,"葬毕受赠晶钻躯干骨"]]],["龙枪姻缘篇·第一幕 归校赶上海神缘",226440611,226440910,[[1,226440611,226440910,"龙珠归岸货轮跨海返校"],[2,226440903,226440903,"梁助合双匕藏招等告白"],[3,226440907,226440907,"湖畔旧赌仍在古月定离"],[4,226440907,226440907,"正宇激勇胖子报来客"],[5,226440907,226440907,"归讯报喜云儿假认婚约"],[6,226440908,226440908,"云龙远来入院等故人"],[7,226440910,226440910,"兄妹重逢二字翼载回岛"],[8,226440910,226440910,"双龙见归人急拉去验锻"],[9,226440910,226440910,"礼服赴湖谢仍怕原恩怒"],[10,226440910,226440910,"阁老临湖海神缘正式开"],[11,226440910,226440910,"天使装弱劝八女摘笠"]]],["龙枪姻缘篇·第二幕 影分四摘仍未见原恩",226440910,226440910,[[1,226440910,226440910,"影分四摘仍未见原恩"],[2,226440910,226440910,"山龙洒水遭毁灭炮退"],[3,226440910,226440910,"孔雀水幕掩箭八笠落"],[4,226440910,226440910,"留灯认归人十八盏照舞"],[5,226440910,226440910,"音梦报孕木子喜断流程"],[6,226440910,226440910,"胖子吼爱欲退队长牵回"],[7,226440910,226440910,"龙王坦言痛苦求被接纳"],[8,226440910,226440910,"华丽许诺遭拒两人离场"],[9,226440910,226440910,"舞声止笑谢邂倾心求答"]]],["龙枪姻缘篇·第三幕 两友求爱舞丝朵皆拒",226440910,226440910,[[1,226440910,226440910,"两友求爱舞丝朵皆拒"],[2,226440910,226440910,"血脉旧问放下仍愿追爱"],[3,226440910,226440910,"娜儿绕过山龙选中哥哥"],[4,226440910,226440910,"星澜择胖子落水也成双"],[5,226440910,226440910,"机甲压山龙擎天止死斗"],[6,226440910,226440910,"两女连选舞被围在叶间"],[7,226440910,226440910,"双龙破魔眼原恩认败"],[8,226440910,226440910,"面纱后摇头归人心沉"],[9,226440910,226440910,"烟花祝谢原金叶送岸"]]],["龙枪姻缘篇·第四幕 两女告白皆拒娜儿开口",226440910,226441218,[[1,226440910,226440910,"两女告白皆拒娜儿开口"],[2,226440910,226440910,"拒娜选十七古月泪揭面"],[3,226440910,226440910,"爪问真心霸王载两人"],[4,226440910,226440911,"林中互诉相拥一夜安眠"],[5,226440910,226441218,"羞耻闭门半年不肯先道歉"],[6,226440911,226440911,"湖畔归一古月娜离去"],[7,226440912,226440914,"双重告别三日搜城无踪"],[8,226440914,226440914,"劝醒见银鳞决意先自强"],[9,226440914,226440914,"金鳞贴心古月选塔中路"]]],["北海魔岛篇·第一幕 血雾收全甲一字终成套",226440914,226471206,[[1,226440914,226440914,"血雾收全甲一字终成套"],[2,226440914,226440914,"双拳退万斤锤原恩脱臂"],[3,226440914,226440914,"讲葬龙经历解释体魄"],[4,226440914,226440914,"测出灵渊右拳越十万"],[5,226440914,226440914,"长空暂辞教导催升级"],[6,226440914,226440914,"天空龙吟评黑甲取名龙"],[7,226440914,226440914,"闭关前见慕辰得魂锻录"],[8,226440915,226441214,"队长归位苦修备好二字材"],[9,226441207,226471206,"三年循环凝成神机"]]],["北海魔岛篇·第二幕 皇草通岛金老赐造化",226441214,226441219,[[1,226441214,226441214,"皇草通岛金老赐造化"],[2,226441214,226441214,"皇树双影合成绿金五环"],[3,226441214,226441214,"借力开自然域十三秒昏"],[4,226441214,226441219,"军训作罚黄金路限十五日"],[5,226441219,226441219,"借锻筹路费重逢慕曦"],[6,226441219,226441219,"腕锤极致沉银止半步魂锻"],[7,226441219,226441219,"龙鳞售五百万师姐挥别"],[8,226441219,226441219,"迟歉再争列车夜里横抛"],[9,226441219,226441219,"脱车先察凶手再截屠杀"],[10,226441219,226441219,"蝠雾游斗飞翔迫出二甲"]]],["北海魔岛篇·第三幕 重压缚蝠霸王炎焚尽",226441219,226470212,[[1,226441219,226441219,"重压缚蝠霸王炎焚尽"],[2,226441219,226441219,"星控一秒合队歼群邪"],[3,226441219,226441219,"蓝藤撑车肉包稳伤者"],[4,226441219,226441219,"至阴偷袭尊防迫全队"],[5,226441219,226441219,"狂暴共享伤龟反困小言"],[6,226441219,226441219,"牺牲燃翼护许援者解域"],[7,226441219,226441219,"学长讲圣灵劝藏七怪名"],[8,226441219,226441220,"病榻互忏两颗心重合"],[9,226441219,226441219,"云儿伤返龙跃护送"],[10,226441219,226470212,"随龙赴星罗执教"]]],["北海魔岛篇·第四幕 四日车行重议七怪合练",226441220,226441230,[[1,226441220,226441223,"四日车行重议七怪合练"],[2,226441223,226441223,"无港重墙拦路改谋战机"],[3,226441223,226441223,"正门求训却被双禁扣押"],[4,226441223,226441229,"血护破禁暗学七日飞行"],[5,226441230,226441230,"击晕机组三人缚翼启机"],[6,226441230,226441230,"七百米强起亮名令护航"],[7,226441230,226441230,"霸王撑网借重突空捕"],[8,226441230,226441230,"穿屏增重藤撑落黑岛"],[9,226441230,226441230,"无元黑水断退路禁空"]]],["北海魔岛篇·第五幕 独闯碎气先入生命谷",226441230,226450123,[[1,226441230,226441230,"独闯碎气先入生命谷"],[2,226441230,226441230,"背老遭敲醒后筹全队入谷"],[3,226441230,226441230,"合力冲入魔鬼山谷"],[4,226441230,226441230,"神经毒痛逼醒警戒"],[5,226441230,226441230,"痒药揭骗拒食轮守"],[6,226441230,226441230,"信任真娜击碎噩梦"],[7,226441230,226450106,"受胁学飞练成机动"],[8,226450106,226450106,"借空捕劫机返岛"],[9,226450106,226450106,"再受胁渡海无功"],[10,226450106,226450123,"吸毁灭气反复试海"]]],["北海魔岛篇·第六幕 渡海潜掘军团地道",226450123,226450214,[[1,226450123,226450123,"渡海潜掘军团地道"],[2,226450123,226450123,"潜库挟参谋冲门禁"],[3,226450123,226450123,"逼迫沈星索来战机"],[4,226450123,226450123,"释沈星携整机返岛"],[5,226450123,226450214,"吞噬食关补生命"],[6,226450214,226450214,"刑击反促血魂交融"],[7,226450214,226450214,"真雾侵身冰水止危"],[8,226450214,226450214,"银鳞灼醒破假古月"],[9,226450214,226450214,"识心破幻乐受重创"]]],["北海魔岛篇·第七幕 老魔揭史说明规矩",226450214,226450506,[[1,226450214,226450214,"老魔揭史说明规矩"],[2,226450214,226450308,"五魔传授全能课程"],[3,226450308,226450308,"树屋安逸不废修炼"],[4,226450308,226450330,"深冥凝成液态魂涡"],[5,226450330,226450330,"生命潮汐提前再临"],[6,226450330,226450330,"双潮洗礼魂涡留点"],[7,226450330,226450330,"识破懒惰醒回现实"],[8,226450330,226450506,"守候全员毕业告别"]]],["圣城陨落篇·第一幕 圣灵炸城墨武殉职",226450428,226460504,[[1,226450428,226450428,"圣灵炸城墨武殉职"],[2,226450428,226450428,"忍悲抚民稳住天斗"],[3,226450429,226450429,"惜才暗护鸽派墨蓝"],[4,226450506,226450506,"循梦查库惊破内奸"],[5,226450506,226450506,"真潜库救沈换装"],[6,226450506,226450506,"易容脱营弃车乘列"],[7,226450506,226450506,"姐妹整肃追查失弹"],[8,226450507,226460504,"梦魇失眠渐借酒眠"],[9,226450508,226450508,"平安归城暂别合练"],[10,226450508,226450508,"升黄斗接侦邪任务"]]],["圣城陨落篇·第二幕 吼断怨流破骷髅",226450508,226450510,[[1,226450508,226450508,"吼断怨流破骷髅"],[2,226450508,226450509,"报坛获奖重归学院"],[3,226450509,226450509,"云冥指涡暗定预备"],[4,226450509,226450509,"浊世解惑寄望守世"],[5,226450510,226450510,"购车赴会识煽平乱"],[6,226450510,226450510,"六强会面获冰火印"],[7,226450510,226450510,"厨试论体听闻秘语"]]],["圣城陨落篇·第三幕 龙血酒破九封双循",226450510,226450612,[[1,226450510,226450510,"龙血酒破九封双循"],[2,226450510,226450609,"细修融锻真成圣匠"],[3,226450609,226450609,"归聚定下双人试战"],[4,226450609,226450609,"无甲双击胜谢乐"],[5,226450609,226450609,"借锤胜双女告圣匠"],[6,226450609,226450609,"二对五失机终认负"],[7,226450612,226450612,"内应放车血祭蓄弹"],[8,226450612,226450612,"心兆难辨先传警示"],[9,226450612,226450612,"手链示警夜召伙伴"]]],["圣城陨落篇·第四幕 古月震属拒绝合谋",226450612,226451211,[[1,226450612,226450612,"古月震属拒绝合谋"],[2,226450612,226450612,"百弹空拦外城连爆"],[3,226450612,226450612,"弑神双临护下种子"],[4,226450612,226450612,"云冥碎神陨护全城"],[5,226450612,226450612,"舍身挡弹银翼来援"],[6,226450612,226450612,"叶领六怪抱雅撤离"],[7,226450612,226450612,"议长惊灾追查弑神"],[8,226450612,226450612,"冷责塔主暗逐席位"],[9,226450612,226451211,"鹰派重组唐门转隐"],[10,226450612,226450612,"老师燃命一分钟救生"]]],["圣城陨落篇·第五幕 地下守学一年无离",226450612,226470214,[[1,226450612,226460611,"地下守学一年无离"],[2,226450612,226450612,"宿老护传龙伤带宝"],[3,226450613,226450614,"林中自愈护醒失忆"],[4,226450613,226450613,"误闻爱逝临址誓仇"],[5,226450613,226470214,"灾讯后闭修拒婚"],[6,226450614,226450614,"植视识猴护古退敌"],[7,226450614,226450614,"神龙合体制鸟诛猴"],[8,226450614,226450614,"银符收鸟暂立约束"],[9,226450614,226450614,"献链触发龙神庇佑"],[10,226450614,226450614,"四凶验主留观龙意"]]],["圣城陨落篇·第六幕 龙梦见灾醒谢遗赠",226450614,226451218,[[1,226450614,226450614,"龙梦见灾醒谢遗赠"],[2,226450614,226450617,"抵墙定策魂戒赠古"],[3,226450617,226450617,"假徐败露挟古破墙"],[4,226450617,226450617,"破墙植隐掘河脱围"],[5,226450617,226450617,"小城听灾定心谋后"],[6,226450617,226450618,"夜联旧伴归城重聚"],[7,226450618,226450618,"暗联双师得知重伤"],[8,226450619,226450619,"圣光拔邪神匠苏醒"],[9,226450619,226451218,"藏身锻甲谋取军权"]]],["圣城陨落篇·第七幕 茶楼密会再访冰火",226450912,226451218,[[1,226450912,226450912,"沈月入议妹妹念故人"],[2,226451028,226451028,"民推墨蓝走入议院"],[3,226451218,226451218,"茶楼密会再开秘境"],[4,226451218,226451218,"八甲展翼穿瘴入谷"],[5,226451218,226451218,"求药失和双龙围客"],[6,226451218,226451218,"金银驯龙重订药约"]]],["圣城陨落篇·第八幕 双龙护菊共分药力",226451218,226451222,[[1,226451218,226451218,"双龙护菊共分药力"],[2,226451218,226451218,"星光夺珠留果续生"],[3,226451218,226451218,"毁灭压草先服一叶"],[4,226451218,226451218,"自然之子引六凶争随"],[5,226451218,226451218,"血誓冰火紫花暂寄"],[6,226451218,226451218,"混元成灵五凶共寄"],[7,226451218,226451218,"心血摘红六灵归种"],[8,226451218,226451218,"药醒隐忆赠花出谷"],[9,226451218,226451222,"复诊议军四路分行"]]],["血神从军篇·第一幕 万里西行沙夜相依",226451222,226460405,[[1,226451222,226460101,"万里西行沙夜相依"],[2,226460103,226460103,"香破虫毒追杀起疑"],[3,226460104,226460106,"盆地劝留两日安顿"],[4,226460105,226460105,"易容应考分职东海"],[5,226460106,226460106,"哭电唤返含泪再别"],[6,226460106,226460106,"循位徒步踏入雪山"],[7,226460106,226460113,"徒攀雪峰抵血神营"],[8,226460106,226460405,"连冠搏剑晋海军校"],[9,226460106,226460405,"观云悟拳北疆晋校"],[10,226460106,226460405,"南军洗礼败后再励"],[11,226460113,226460113,"哨验荐信选棍入考"],[12,226460113,226460113,"禁魂护考枪杀巴安"],[13,226460113,226460113,"断臂护官止咒终考"],[14,226460113,226460113,"登记入营听规念归"],[15,226460113,226460113,"握赌赢饭满席惊人"],[16,226460113,226460113,"将校看片共评异才"]]],["血神从军篇·第二幕 破格授尉入职特勤",226460114,226460122,[[1,226460114,226460114,"破格授尉入职特勤"],[2,226460114,226460114,"初闻深渊誓守使命"],[3,226460114,226460120,"一周学渊立志自强"],[4,226460120,226460120,"出功入股建龙唐坊"],[5,226460120,226460120,"拳压霸王开域释嫌"],[6,226460120,226460120,"重炼炮管圣匠显技"],[7,226460120,226460120,"揭首劝女改制限功"],[8,226460120,226460121,"大单遇禁转战积功"],[9,226460122,226460122,"购具滑雪初临真渊"],[10,226460122,226460122,"狙蜥入阵龙枪验能"],[11,226460122,226460122,"金语清洞龙枪聚能"]]],["血神从军篇·第三幕 闻潮疾退血心接防",226460122,226460128,[[1,226460122,226460122,"闻潮疾退血心接防"],[2,226460122,226460122,"开域协军重创黑皇"],[3,226460122,226460122,"血涡塌凝终成龙核"],[4,226460122,226460122,"血刀挡指双营借域"],[5,226460122,226460122,"魅皇袭杀血八再救"],[6,226460122,226460122,"问枪认亲血营同悲"],[7,226460122,226460122,"识无情任编外守责"],[8,226460122,226460122,"深渊百帝前路未解"],[9,226460122,226460128,"七日稳核暂避再战"],[10,226460128,226460128,"功成待衔血九教联"],[11,226460128,226460128,"再探潮退预备固防"]]],["战网破渊篇·第一幕 塔议新赛扩大声势",226460128,226460131,[[1,226460128,226460128,"塔议新赛扩大声势"],[2,226460128,226460128,"入网真录双项报名"],[3,226460128,226460128,"龙核压霸王体验首胜"],[4,226460128,226460128,"夺剑封进远甲取胜"],[5,226460128,226460128,"六拨闻声约定相候"],[6,226460128,226460128,"辞赛求闭师许冲关"],[7,226460128,226460128,"求报遭拒谋造黑甲"],[8,226460128,226460128,"枪净残铠双方便利"],[9,226460128,226460130,"迁坊备赛藤胜首轮"],[10,226460130,226460130,"老唐醒转肯定龙核"],[11,226460130,226460131,"知后封险受传王枪"]]],["战网破渊篇·第二幕 原地试枪破甲首捷",226460131,226460218,[[1,226460131,226460131,"原地试枪破甲首捷"],[2,226460131,226460131,"持枪共餐贺友晋校"],[3,226460131,226460131,"教主入渊谋祭神国"],[4,226460201,226460201,"冰域试枪融血胜友"],[5,226460201,226460201,"急探误掷军长释疑"],[6,226460201,226460201,"争才定策共护曙光"],[7,226460201,226460201,"生死分利联手开界"],[8,226460202,226460202,"枪意穿舱再胜刀甲"],[9,226460202,226460216,"双线八胜获准探亲"],[10,226460216,226460217,"两日归家相拥再别"],[11,226460218,226460218,"循环首遇故友让胜"]]],["战网破渊篇·第三幕 三镖困甲召龙取胜",226460219,226460307,[[1,226460219,226460219,"三镖困甲召龙取胜"],[2,226460219,226460219,"闭环练刺约下再战"],[3,226460219,226460219,"蓝皇升天止镖服强"],[4,226460219,226460305,"锻材换教学甲半月"],[5,226460228,226460228,"飞包增舰演习立功"],[6,226460301,226460301,"赛前共议允护复校"],[7,226460302,226460302,"双决之后密议可行"],[8,226460305,226460306,"聚元一夜蓝核凝成"],[9,226460306,226460306,"七叶吐生雪岭萌青"],[10,226460306,226460306,"绮罗成灵红环晋帝"],[11,226460307,226460307,"明言留种重建树心"]]],["战网破渊篇·第四幕 许升上校试白金枪",226460307,226460311,[[1,226460307,226460307,"许升上校试白金枪"],[2,226460307,226460307,"连胜试枪触千夫意"],[3,226460308,226460308,"授校衔请战第九神"],[4,226460308,226460308,"寂灭一爪逼出三甲"],[5,226460308,226460308,"三灵合击赢得血九"],[6,226460309,226460309,"授将星加赛场重任"],[7,226460309,226460309,"误衔起争验环释嫌"],[8,226460309,226460309,"定魂锻约百场陪练"],[9,226460309,226460311,"破十封生翼架天桥"],[10,226460311,226460311,"试翼失控震爆首败"]]],["战网破渊篇·第五幕 借拳锻身连捷入围",226460313,226460322,[[1,226460313,226460313,"问本体获锻身之法"],[2,226460314,226460314,"龙翼急停双拳首捷"],[3,226460314,226460314,"辨元素问灵域门径"],[4,226460314,226460314,"通古释嫌借拳锻身"],[5,226460315,226460315,"双盾回旋震爆破甲"],[6,226460315,226460315,"古娜内争留情拒融"],[7,226460315,226460316,"河畔重聚两日相守"],[8,226460316,226460322,"锻成甲基连捷入循环"],[9,226460322,226460322,"龙吼震爆截翠魔遁"]]],["战网破渊篇·第六幕 咖啡明爱拒留错望",226460322,226460406,[[1,226460322,226460322,"咖啡明爱拒留错望"],[2,226460322,226460322,"探道吞影精神得益"],[3,226460322,226460322,"识魔报功暂禁独探"],[4,226460323,226460323,"暗命渗塔赴使者考"],[5,226460323,226460405,"双枪破冰千夫小成"],[6,226460323,226460323,"九帝许约谋吞世界"],[7,226460326,226460326,"考成预备隐身观赛"],[8,226460326,226460326,"明都识影帝命寻人"],[9,226460406,226460406,"阳血控场破幽灵王"],[10,226460406,226460406,"剑魂斩刀虽败得路"],[11,226460406,226460406,"云涡借势力破修罗"]]],["战网破渊篇·第七幕 看片识强咖啡约敌",226460407,226460410,[[1,226460407,226460407,"看片识强咖啡约敌"],[2,226460407,226460407,"火传入甲悬枪险胜"],[3,226460407,226460407,"画旧容明爱失家思"],[4,226460408,226460408,"恶魔重拳碎甲险胜"],[5,226460408,226460408,"破门探伤及时接护"],[6,226460408,226460409,"鏖战省路暂归整合"],[7,226460408,226460410,"放下错望赌赛邀约"],[8,226460409,226460409,"藏灵绊甲分金取胜"],[9,226460409,226460409,"窗前念古沉志复校"],[10,226460410,226460410,"刀枪相鸣退赛晋决"],[11,226460410,226460410,"悟机辞军奔赴雪岭"]]],["战网破渊篇·第八幕 赔票停网加固换舱",226460410,226460416,[[1,226460410,226460414,"赔票停网加固换舱"],[2,226460411,226460411,"识泡怕扰紫瞳破局"],[3,226460411,226460412,"落锤静心察枪开锋"],[4,226460411,226460411,"空道闻响严令值守"],[5,226460412,226460412,"心鸣破晶拳压翡翠"],[6,226460413,226460415,"换舱问局凝志迎师"],[7,226460415,226460415,"舍臂诱枪智取师兄"],[8,226460415,226460415,"夺冠振军求得先天"],[9,226460415,226460415,"催杀遭拒遣熊西寻"],[10,226460416,226460416,"封隙透雾暗影越界"],[11,226460416,226460416,"长枪迎战骷髅刀盾"]]],["战网破渊篇·第九幕 三灵合阵夺双冠",226460416,226460416,[[1,226460416,226460416,"三灵合阵夺双冠"],[2,226460416,226460416,"魔皇越封血染主道"],[3,226460416,226460416,"节能稳军待机擒皇"],[4,226460416,226460416,"双极限设域擒魔皇"],[5,226460416,226460416,"生命种锁核毁首层"],[6,226460416,226460416,"圣君醒令诸王献祭"],[7,226460416,226460416,"追锁蚁核再灭一层"],[8,226460416,226460416,"九神引灵重开封阵"],[9,226460416,226460416,"过载巨龙惊动黑帝"],[10,226460416,226460416,"自然之子入阵掌潮"]]],["战网破渊篇·第十幕 九邪暴起袭血神",226460416,226460416,[[1,226460416,226460416,"九邪暴起袭血神"],[2,226460416,226460416,"旧九燃命守住阵位"],[3,226460416,226460416,"六草开域引九灵"],[4,226460416,226460416,"王者之路贯杀一王"],[5,226460416,226460416,"青光止火救回旧九"],[6,226460416,226460416,"圣君临封万军借灵"],[7,226460416,226460416,"刀魔师兄登峰见阵"],[8,226460416,226460416,"燃命破封孤注一掷"],[9,226460416,226460416,"银龙合身镇退圣君"],[10,226460416,226460416,"娜儿拒让古月独逝"]]],["战网破渊篇·第十一幕 假刑雪缚逼声求救",226460416,226460503,[[1,226460416,226460417,"假刑雪缚逼声求救"],[2,226460416,226460416,"圣君败后再谋人盟"],[3,226460417,226460417,"醒见残绿获授血龙"],[4,226460417,226460417,"退伍请求改成外派"],[5,226460417,226460417,"灵域通透初生龙威"],[6,226460417,226460417,"龙罡挡弹救双雄"],[7,226460417,226460503,"稳境锻材备好远行"],[8,226460503,226460503,"血龙编队辞别雪山"],[9,226460503,226460503,"合队惊退恐爪熊君"],[10,226460503,226460503,"休营释刀识新射线"]]],["明都归聚篇·第一幕 龙月换车潜入明都",226460503,226460506,[[1,226460503,226460504,"龙月换车潜入明都"],[2,226460504,226460504,"雨雪接任副队长"],[3,226460504,226460504,"惠仁堂验令问政局"],[4,226460504,226460504,"化名古月魂锻换金"],[5,226460504,226460504,"约姐夜行忆旧院"],[6,226460504,226460504,"夜救沈星强制醒酒"],[7,226460505,226460505,"咖啡重逢姐弟泣诉"],[8,226460505,226460505,"无令搜捕四甲尽倒"],[9,226460505,226460505,"军警争人沈星认调"],[10,226460505,226460505,"密谈政局暂缓立旗"],[11,226460506,226460506,"分厢离明重返天斗"],[12,226460506,226460506,"追问泄生姐姐急召"]]],["明都归聚篇·第二幕 归见双师承诺继匠",226460506,226460805,[[1,226460506,226460506,"归见双师承诺继匠"],[2,226460506,226460506,"血祭金水魂锻入甲"],[3,226460506,226460805,"三月贯体融成六金"],[4,226460516,226460516,"耗源复层蝠族续生"],[5,226460621,226460621,"星祭洗礼正宇再进"],[6,226460621,226460621,"星剑断瀑毁光吞流"],[7,226460621,226460621,"时空龙影静对云涡"],[8,226460621,226460621,"星灵入体观台晋圣"],[9,226460622,226460622,"祖父划界许条件援"],[10,226460706,226460706,"先勘旧湖带回影像"],[11,226460708,226460708,"研究建功破格晋位"],[12,226460708,226460708,"密电报研限守秘密"],[13,226460718,226460718,"借龙心换盟扩兽台"]]],["明都归聚篇·第三幕 刀魂醒金九环尊主",226460805,226460808,[[1,226460805,226460805,"刀魂醒金九环尊主"],[2,226460805,226460805,"坦明刀魂仍作伙伴"],[3,226460805,226460805,"刀中记忆告知旧战"],[4,226460805,226460805,"探湖见辐射救副手"],[5,226460805,226460805,"湖底种树回赠生命"],[6,226460805,226460805,"猫虎战罢认出丝朵"],[7,226460805,226460805,"泣拥故人闻众生还"],[8,226460805,226460805,"潜门入所再见白衣"],[9,226460805,226460805,"师徒定计分批入世"],[10,226460805,226460805,"王路断霜师徒验锋"],[11,226460805,226460808,"五强议甲接续锻材"]]],["明都归聚篇·第四幕 无情辞主共推舞麟",226460805,226460808,[[1,226460805,226460805,"无情辞主共推舞麟"],[2,226460808,226460808,"隐息过探深见唐门"],[3,226460808,226460808,"揭财议盟拟使两国"],[4,226460808,226460808,"当仁接任唐门之主"],[5,226460808,226460808,"地下再会龙老内院"],[6,226460808,226460808,"龙老授位面择人课"],[7,226460808,226460808,"双位继任承枪接宝"],[8,226460808,226460808,"迎回正宇再见师长"],[9,226460808,226460808,"圣融三技劈龙留情"],[10,226460808,226460808,"孤注蓄势龙老成全"],[11,226460808,226460808,"咫尺忍见静候冰心"]]],["明都归聚篇·第五幕 七十亿竞得冰心",226460808,226460810,[[1,226460808,226460808,"七十亿竞得冰心"],[2,226460808,226460808,"瀚海入额遥联彼方"],[3,226460808,226460810,"问师得讯急查高城"],[4,226460809,226460809,"银龙映幕遥望哥哥"],[5,226460809,226460809,"以技换资议会否决"],[6,226460810,226460810,"光暗授域真空试压"],[7,226460810,226460810,"车站试肩七怪重逢"],[8,226460810,226460810,"白衣迎归满门泣喜"],[9,226460810,226460810,"议甲定战携兄入门"],[10,226460810,226460810,"三凶瞒主再谋截杀"]]],["明都归聚篇·第六幕 心跳解围金银反控",226460810,226461109,[[1,226460810,226460810,"心跳解围金银反控"],[2,226460810,226460810,"龙老斥傲着甲再战"],[3,226460810,226460810,"诱幕拉回却陷星域"],[4,226460810,226460810,"王路破围擎天碎星"],[5,226460810,226460810,"毁掌暗袭蒸笼拒援"],[6,226460810,226460810,"生命解创法刀定局"],[7,226460810,226461109,"三月合练并造双甲"],[8,226460810,226460810,"两殿定志夯基抗圣君"],[9,226461109,226461109,"借同学伪装越严检"],[10,226461109,226461109,"临航定衡以援止战"]]],["天海风暴篇·第一幕 海风卸责坦言盼家",226461109,226461114,[[1,226461109,226461109,"海风卸责坦言盼家"],[2,226461109,226461109,"海啸护人钻地脱追"],[3,226461109,226461109,"潜所避查谋转战论"],[4,226461109,226461109,"瀚海问责先查雷达"],[5,226461109,226461109,"兄问血龙弟担信任"],[6,226461109,226461109,"假监察揭底真秘说服"],[7,226461109,226461109,"海神令下谋饵引邪"],[8,226461114,226461114,"沉路劫车神梭收货"],[9,226461114,226461114,"多情困凤铃声来援"],[10,226461114,226461114,"法刀裂铃强敌遁走"],[11,226461114,226461114,"毒尸无供瀚海招贤"]]],["天海风暴篇·第二幕 惜才促议两军轮换",226461114,226461115,[[1,226461114,226461114,"惜才促议两军轮换"],[2,226461114,226461114,"旧情作钥催归请龙"],[3,226461114,226461114,"列车遭挟银鳞破惑"],[4,226461114,226461114,"古月设击夺回生路"],[5,226461114,226461114,"入地释疑重逢恩师"],[6,226461114,226461114,"请龙赴海清印惜爱"],[7,226461114,226461114,"山坡一唤瀚海现身"],[8,226461114,226461114,"泪拥悔爱龙拒晚偿"],[9,226461114,226461114,"扣梭一年约换云魂"],[10,226461114,226461115,"传言获诺舆论转邪"]]],["斗灵救亲篇·第一幕 千灵潜海密赴斗灵",226461115,226470116,[[1,226461115,226461115,"千灵潜海密赴斗灵"],[2,226461115,226461115,"瀚海初牵遥远呼唤"],[3,226461115,226470114,"千载入心两月悟时"],[4,226461215,226461215,"魂锻定制蓝皇成甲"],[5,226470114,226470114,"先赴灵波圣灵压傲"],[6,226470114,226470116,"展域寻亲借线拟潜"],[7,226470114,226470114,"塔议藏邪密清研员"],[8,226470116,226470116,"借衣通关惊闻父叫"],[9,226470116,226470116,"抢父毙邪时域初成"],[10,226470116,226470116,"六草护亲破土求医"]]],["斗灵救亲篇·第二幕 血龙失控镇狱毁塔",226470116,226470119,[[1,226470116,226470116,"血龙失控镇狱毁塔"],[2,226470116,226470116,"银龙缠血拔鳞镇魂"],[3,226470116,226470116,"娜述双心古仍沉眠"],[4,226470116,226470116,"冰珠入鳞戒止狂杀"],[5,226470116,226470118,"善后护众皇室噤声"],[6,226470116,226470116,"仙灵护命圣光续生"],[7,226470118,226470118,"域稳归来父息犹存"],[8,226470119,226470119,"晨拥母亲喜备家餐"],[9,226470119,226470119,"血咒再夺团圆将尽"]]],["斗灵救亲篇·第三幕 临别留方揭非亲生",226470119,226470221,[[1,226470119,226470119,"临别留方揭非亲生"],[2,226470119,226470119,"父子相认传无定"],[3,226470119,226470119,"跨界接玉承诺救亲"],[4,226470119,226470119,"醒后藏痛问血仇"],[5,226470119,226470119,"毁塔公告促帝择唐"],[6,226470120,226470120,"主动赴宫回溯立威"],[7,226470120,226470120,"全案签约物资入仓"],[8,226470121,226470214,"海航凝八环炼先天"],[9,226470122,226470221,"证据反击视频反噬"]]],["五神之决篇·第一幕 笑面迎主约夜试手",226470214,226470216,[[1,226470214,226470214,"笑面迎主约夜试手"],[2,226470214,226470214,"金肚银臀困新八环"],[3,226470214,226470214,"白云千载惊笑面"],[4,226470215,226470215,"七怪生还旧友约战"],[5,226470215,226470215,"云访龙求助重逢"],[6,226470215,226470215,"太子初会反被请看器"],[7,226470215,226470215,"重离子穿甲震太子"],[8,226470215,226470215,"藏限度议互援威慑"],[9,226470216,226470216,"入朝见故人候国议"]]],["五神之决篇·第二幕 拒联姻难以爱易国",226470216,226470219,[[1,226470216,226470216,"拒联姻难以爱易国"],[2,226470216,226470216,"五神无龄仍愿迎战"],[3,226470216,226470216,"越洋请示获真放权"],[4,226470216,226470216,"云护其战怒父不退"],[5,226470216,226470218,"公开五神违诺绑唐"],[6,226470216,226470216,"旧敌邀战双队各缺首"],[7,226470216,226470219,"闭关浑圆待五神"],[8,226470217,226470217,"学姐泪迎两队列阵"],[9,226470217,226470217,"断塔合击六怪胜天王"],[10,226470217,226470218,"米酒散芥蒂并肩可期"],[11,226470219,226470219,"借攻断镰蓝皇首胜"]]],["五神之决篇·第三幕 败者守约复盘赢敬",226470219,226470224,[[1,226470219,226470219,"败者守约复盘赢敬"],[2,226470219,226470219,"解说见算计贺胜警强"],[3,226470219,226470219,"首胜带订单声望升"],[4,226470219,226470219,"歪念再求助终被斥"],[5,226470219,226470224,"隐阵药酒谋逼婚"],[6,226470220,226470220,"问候平人心赴魂战"],[7,226470220,226470220,"龙晶赌仙草敌塔出阵"],[8,226470220,226470220,"本命争胜雷狱困金龙"],[9,226470220,226470220,"雷藤倒戈四灵溃败"],[10,226470220,226470220,"破契归身挡袭再胜"],[11,226470220,226470220,"问雷藤离约缘由"],[12,226470220,226470220,"娜入塔藏忧见怨主"]]],["五神之决篇·第四幕 雅陪步行晶赌履约",226470221,226470222,[[1,226470221,226470221,"雅陪步行晶赌履约"],[2,226470221,226470221,"九红出场五行压龙"],[3,226470221,226470221,"双真分战回溯避针"],[4,226470221,226470221,"龙皇镇狱逼五行罩"],[5,226470221,226470221,"罩崩穿胸阻回溯"],[6,226470221,226470221,"临终光幕述母冤"],[7,226470221,226470221,"保魂还珠救回麒麟"],[8,226470221,226470221,"塔令近探娜借机应"],[9,226470222,226470222,"圣光养疲帝允全案"],[10,226470222,226470222,"金刚收枪擎天反胜"],[11,226470222,226470222,"擎天遗光认母回心"]]],["五神之决篇·第五幕 圣灵越限一生祝子",226470222,226470224,[[1,226470222,226470222,"圣灵越限一生祝子"],[2,226470222,226470222,"娜来警塔相拥再别"],[3,226470222,226470222,"极限新变帝改平局策"],[4,226470222,226470222,"药控魔皇密令杀舞"],[5,226470222,226470222,"三母舰潜行压星罗"],[6,226470222,226470222,"极限魂锻铸龙月语"],[7,226470223,226470223,"末战前定归放胜负"],[8,226470223,226470223,"二十八击难撼四字"],[9,226470223,226470223,"血域惊退四字再受轰"],[10,226470223,226470223,"法刀破域五神全胜"],[11,226470223,226470223,"庆五胜先天终大成"],[12,226470224,226470224,"父允科院助留人"]]],["五神之决篇·第六幕 履约交货入宫送别",226470224,226470225,[[1,226470224,226470224,"履约交货入宫送别"],[2,226470224,226470224,"街爆冥域伤笑面"],[3,226470224,226470224,"圣龙援驾神格震冥"],[4,226470224,226470224,"投枪吞骑激怒冥王"],[5,226470224,226470224,"神圣替身迎母退冥"],[6,226470224,226470224,"母释准神忧邪势"],[7,226470224,226470224,"药移寝宫拒迫近"],[8,226470224,226470225,"一夜交融九彩洗身"],[9,226470225,226470225,"公园再别魂核初双"],[10,226470225,226470225,"坦告母亲释情疑"]]],["归海复院篇·第一幕 提前辞星罗潜艇归",226470225,226470225,[[1,226470225,226470225,"提前辞星罗潜艇归"],[2,226470225,226470225,"计败帝女放人远归"],[3,226470225,226470225,"归航苦修忽闻警报"],[4,226470225,226470225,"隐艇遣谢探舰报国"],[5,226470225,226470225,"借海底地形潜深泥"],[6,226470225,226470225,"三叉引海远察三舰"],[7,226470225,226470225,"传讯露踪震荡坠海"],[8,226470225,226470225,"冰雪围捕借浪脱险"],[9,226470225,226470225,"海拒瀚海反催进军"],[10,226470225,226470225,"惜海弃爆引动风云"],[11,226470225,226470225,"圣灵报危催帝急备"],[12,226470225,226470225,"雷藤吞云舰阵苦撑"]]],["归海复院篇·第二幕 父环封雷九环成真",226470225,226470430,[[1,226470225,226470225,"父环封雷九环成真"],[2,226470225,226470226,"借浪返艇醒定封号"],[3,226470225,226470225,"帝守岸拒试海督备"],[4,226470301,226470301,"出海首试森罗雷狱"],[5,226470301,226470301,"雷鞭破空敲醒谢邂"],[6,226470301,226470301,"只守联攻各悟真身"],[7,226470301,226470430,"长航合练群甲渐成"],[8,226470302,226470302,"追魂一弹退联百里"],[9,226470402,226470402,"明镜预警曹撤血神"]]],["归海复院篇·第三幕 议会定罪封门堵港",226470403,226470603,[[1,226470403,226470502,"议会定罪封门堵港"],[2,226470430,226470430,"闻止战更闻叛国名"],[3,226470503,226470503,"归门受命逆压议复院"],[4,226470503,226470602,"密筹月余晶养湖种"],[5,226470504,226470504,"神梭易残魂授乔装"],[6,226470603,226470603,"假云举枪复院慰亲"],[7,226470603,226470603,"云名退塔群生见日"],[8,226470603,226470603,"鬼塔密联欲再毁院"],[9,226470603,226470603,"物资抵湖中校挡拦"],[10,226470603,226470603,"焚契反落镜头退军"]]],["归海复院篇·第四幕 半月筑罩校友聚力",226470603,226470703,[[1,226470603,226470618,"半月筑罩校友聚力"],[2,226470618,226470618,"夜供九叶缓种枯"],[3,226470619,226470619,"鬼拒助塔另择强援"],[4,226470619,226470619,"潜林寻晶陷四凶围"],[5,226470619,226470619,"星移合攻暂压三兽"],[6,226470619,226470619,"帝指破刀全队溃退"],[7,226470619,226470619,"戟动白云破空离林"],[8,226470619,226470619,"银爪护伴镇服四凶"],[9,226470619,226470620,"七人报失四极暂候"],[10,226470619,226470703,"凡身长路首考过关"]]],["银龙招亲篇·第一幕 借仪式授招亲之计",226470625,226470726,[[1,226470625,226470625,"借仪式授招亲之计"],[2,226470626,226470626,"丈亭献策暗添杀局"],[3,226470627,226470627,"塔许权限娜允设门"],[4,226470627,226470726,"重奖明都招集群英"],[5,226470703,226470703,"返院识局仍定赴会"],[6,226470703,226470703,"冥鬼借盛会锁秘众"],[7,226470707,226470707,"血龙别门重返军团"],[8,226470708,226470708,"蓝电少主乔装入明"],[9,226470708,226470708,"避抱丈亭独对金鳞"],[10,226470708,226470708,"获允留明师授天锻"]]],["银龙招亲篇·第二幕 三锤示范渡劫差一",226470708,226470718,[[1,226470708,226470708,"三锤示范渡劫差一"],[2,226470708,226470708,"首试沉银自引七元"],[3,226470708,226470708,"三金渡雷首成神匠"],[4,226470708,226470708,"关系网暗排九员入围"],[5,226470718,226470718,"玉龙月入场待银龙"],[6,226470718,226470718,"升灵液奖巩塔依赖"],[7,226470718,226470718,"三关满分识蓝佛子"],[8,226470718,226470718,"藏域藏锻让蓝抢先"],[9,226470718,226470718,"雷闪三角炸甲留名"],[10,226470718,226470718,"入万兽台惊鸟不杀"]]],["银龙招亲篇·第三幕 护猿震斧验台生死",226470718,226470718,[[1,226470718,226470718,"护猿震斧验台生死"],[2,226470718,226470718,"梦花毒发黑域反噬"],[3,226470718,226470718,"雄霸连拍雷鞭解危"],[4,226470718,226470718,"救蓝解毒始识女身"],[5,226470718,226470718,"误掌释疑再守三时"],[6,226470718,226470718,"禁湖双王破雷狱"],[7,226470718,226470718,"蓝援破空两人同困"],[8,226470718,226470718,"报真名银爪再夺人"],[9,226470718,226470718,"双王疑亲分守寻人"],[10,226470718,226470718,"台外装忘互救各别"]]],["银龙招亲篇·第四幕 黑甲复演获八级证",226470718,226470802,[[1,226470718,226470718,"黑甲复演获八级证"],[2,226470718,226470718,"银屏撤去仍劝离"],[3,226470719,226470719,"云涡近身败霸火"],[4,226470721,226470721,"雷狱压狼首战胜"],[5,226470721,226470721,"北谷隐阵借赛掩"],[6,226470721,226470801,"合金引劫四胜晋级"],[7,226470801,226470801,"东风求改强敌同组"],[8,226470802,226470802,"百强抽签强敌并列"],[9,226470802,226470802,"双涡雷拳场边冲"],[10,226470802,226470802,"三金成神仍追七金"]]],["银龙招亲篇·第五幕 循环开战兽台收客",226470803,226470804,[[1,226470803,226470803,"循环开战兽台收客"],[2,226470803,226470803,"烤肉未尝急赴湖约"],[3,226470803,226470803,"亲族强索同伴相护"],[4,226470803,226470803,"三招护友甲裂不退"],[5,226470803,226470803,"震天认输收拳余力"],[6,226470803,226470803,"祖孙隔音揭魔门"],[7,226470803,226470803,"缓封半年约归看父"],[8,226470804,226470804,"雾中顿悟龙皇破"],[9,226470804,226470804,"送水护伤慈母疗源"],[10,226470804,226470804,"车中谈子重拾希望"]]],["银龙招亲篇·第六幕 三日沉思七彩入海",226470804,226470813,[[1,226470804,226470806,"三日沉思七彩入海"],[2,226470807,226470807,"兽灵可收暗织控制"],[3,226470808,226470808,"休室争锋怒退丈亭"],[4,226470808,226470808,"雷鞭化臂抽飞黑甲"],[5,226470808,226470808,"指刀观棍招揽军才"],[6,226470808,226470808,"同敌难同路泪别"],[7,226470808,226470810,"悲忆具象返璞归真"],[8,226470813,226470813,"善警受拒怒涡又破"],[9,226470813,226470813,"回溯禁法瞬擒黄沙"],[10,226470813,226470813,"街头逼问跨界擒人"]]],["银龙招亲篇·第七幕 神戟忆影证亲相认",226470813,226470919,[[1,226470813,226470813,"神戟忆影证亲相认"],[2,226470813,226470813,"叔侄互述神界失联"],[3,226470813,226470813,"原恩姓引断魔新法"],[4,226470813,226470813,"母姐影像铭心再返"],[5,226470813,226470813,"双球爆中悟力压胜"],[6,226470813,226470813,"车中揭祖血脉相认"],[7,226470813,226470813,"认可恋人约返族疗父"],[8,226470813,226470919,"月余苦锻八胜待决"],[9,226470815,226470815,"塔主筹学争夺生源"]]],["银龙招亲篇·第八幕 末轮破牌龙皇伤敌",226470913,226470920,[[1,226470913,226470913,"借雷强者模拟备战"],[2,226470919,226470919,"借出摄魂牌作杀备"],[3,226470920,226470920,"末轮聚焦暗藏反击"],[4,226470920,226470920,"承棍吸法穿甲续战"],[5,226470920,226470920,"千龙应召破邪失附"],[6,226470920,226470920,"摄魂杀牌神戟斩灭"],[7,226470920,226470920,"金界寂寞一年成考"],[8,226470920,226470920,"龙皇斩破棍伤祖孙"],[9,226470920,226470920,"双极接车护耗精神"],[10,226470920,226470920,"病榻安抚心系葬龙"]]],["银龙招亲篇·第九幕 龙泪通灵受托复族",226470920,226470925,[[1,226470920,226470921,"龙泪通灵受托复族"],[2,226470921,226470923,"追踪无果布网夺戟"],[3,226470924,226470924,"亮面入场蓝珠求选"],[4,226470924,226470924,"八人退选亮出史唐"],[5,226470924,226470924,"神甲赠爱揭面求婚"],[6,226470924,226470924,"七元封空爱战落败"],[7,226470924,226470924,"银龙择蓝断播成围"],[8,226470924,226470924,"校友齐应陈令放行"],[9,226470925,226470925,"醒知心意仍忧使命"],[10,226470925,226470925,"三方声援罪名未撤"]]],["泰坦魔灾篇·第一幕 筹设湖防分道离明",226470925,226470930,[[1,226470925,226470925,"筹设湖防分道离明"],[2,226470926,226470926,"返乡入祠巨猿认祖"],[3,226470926,226470926,"族谱解误共议诱魔"],[4,226470926,226470927,"精血激潜震天晋准"],[5,226470927,226470927,"解封助父骨肉重聚"],[6,226470930,226470930,"双友合击败于风波"],[7,226470930,226470930,"神匠认名以甲聘师"],[8,226470930,226470930,"拳意入金滤劫赠祖"],[9,226470930,226470930,"举族迁史共建新院"]]],["泰坦魔灾篇·第二幕 血种护灵预设诱杀",226470930,226471001,[[1,226470930,226470930,"血种护灵预设诱杀"],[2,226471001,226471001,"九环诱门迎恶魔君"],[3,226471001,226471001,"圣辉金暴重创魔军"],[4,226471001,226471001,"金枪导生拼护古树"],[5,226471001,226471001,"闭湖接流古树重生"],[6,226471001,226471001,"断尾破阵魔君救命"],[7,226471001,226471001,"三猿合击诛灭魔君"],[8,226471001,226471001,"十四封破金王夺身"],[9,226471001,226471001,"父戟镇狂重固封印"]]],["泰坦魔灾篇·第三幕 本源龙纹晋升超斗",226471001,226471109,[[1,226471001,226471001,"本源龙纹晋升超斗"],[2,226471004,226471004,"断魔分尾辞族返院"],[3,226471004,226471103,"锻台稳境筹甲迎师"],[4,226471004,226471005,"紫眸造假安抚塔疑"],[5,226471005,226471005,"迁居入阁古树延生"],[6,226471008,226471008,"商迁老魔补足教力"],[7,226471009,226471009,"七种植湖获准开界"],[8,226471009,226471009,"八强创界七圣入渊"],[9,226471107,226471107,"以身连核救千科研"],[10,226471108,226471108,"旧友幻训结情留疤"],[11,226471109,226471109,"邀魔入阁定正面策"]]],["双院争锋篇·第一幕 厚奖招新暗设封压",226471116,226471202,[[1,226471116,226471116,"厚奖招新暗设封压"],[2,226471122,226471122,"循旧踪问师寻孜然"],[3,226471125,226471125,"祖仇认亲止死留院"],[4,226471129,226471129,"议会示强请出清风"],[5,226471202,226471202,"门前拉客传媒施压"],[6,226471202,226471202,"假筛选门先择怪物"],[7,226471202,226471202,"雷网落神机卸装逐客"],[8,226471202,226471202,"四字臂拳震退群甲"],[9,226471202,226471202,"塔主压门议八场赌斗"]]],["双院争锋篇·第二幕 阳木三叠斩胜嗜血",226471202,226471202,[[1,226471202,226471202,"阳木三叠斩胜嗜血"],[2,226471202,226471202,"埙声逼近败于脑域"],[3,226471202,226471202,"双极限各取让局分"],[4,226471202,226471202,"活铠抱敌蒸胜拳皇"],[5,226471202,226471202,"星河困魔败于神篷"],[6,226471202,226471202,"门房让局换掉塔主"],[7,226471202,226471202,"禁光将胜惊退翻盘"],[8,226471202,226471202,"枪穿寒韵迫夫认负"],[9,226471202,226471202,"跳双定团双方升空"]]],["双院争锋篇·第三幕 硬承准神古树护还",226471202,226471204,[[1,226471202,226471202,"硬承准神古树护还"],[2,226471202,226471202,"五极亮相迫塔撤离"],[3,226471202,226471202,"幻史炼心改投史考"],[4,226471202,226471202,"心考见效收筛撤门"],[5,226471202,226471202,"百名入学庆宴释重"],[6,226471202,226471202,"压魂储核加固四封"],[7,226471203,226471203,"九钟开学宣教护生"],[8,226471204,226471204,"复名申请引再战压"]]],["战殿取炮篇·第一幕 决取天国联唐筹援",226471204,226471228,[[1,226471204,226471204,"决取天国联唐筹援"],[2,226471205,226471207,"讯报汇集重练潜技"],[3,226471205,226471205,"观星晋封龙老验控"],[4,226471207,226471207,"主任闻弹转怒求同行"],[5,226471207,226471207,"神机试战抱矛护学"],[6,226471207,226471207,"战约传回始知牺牲"],[7,226471207,226471228,"廿一日待讯龙老启程"],[8,226471209,226471209,"空缺高才塔主封口"],[9,226471227,226471227,"重价十催冥帝伏路"],[10,226471228,226471228,"带凌访曹密议闯殿"],[11,226471228,226471228,"冥域围路凌挺身救"]]],["战殿取炮篇·第二幕 劫雷洗死戟控脱围",226471228,226480105,[[1,226471228,226471228,"劫雷洗死戟控脱围"],[2,226471228,226471228,"借身神戟观父迎神"],[3,226471228,226480103,"烙印归来西山设营"],[4,226471229,226471229,"列车求讯揭旧孕恨"],[5,226471230,226471230,"闻子悔约赴史反计"],[6,226471231,226471231,"筛查军务选中沈星"],[7,226480102,226480102,"融会秘法金身晋阶"],[8,226480103,226480103,"姐姐催约沈星赴宴"],[9,226480103,226480103,"替宴施压换三人情"],[10,226480103,226480105,"监听两日换装入营"],[11,226480104,226480104,"先造守星护食魂师"]]],["战殿取炮篇·第三幕 拳退兵痞借乱脱身",226480105,226480105,[[1,226480105,226480105,"拳退兵痞借乱脱身"],[2,226480105,226480105,"雷阻追机推门入殿"],[3,226480105,226480105,"时空穿刺首胜雷炎"],[4,226480105,226480105,"全甲封跳蒸笼再胜"],[5,226480105,226480105,"决绝星陨化茧求剑"],[6,226480105,226480105,"翼逃重锤圣火制毒"],[7,226480105,226480105,"金身压日留面判平"],[8,226480105,226480105,"三言求婚海棠应诺"],[9,226480105,226480105,"约战五人乘台下行"],[10,226480105,226480105,"探场杀蛇记传送阵"]]],["战殿取炮篇·第四幕 四甲对赌两百吨金",226480105,226480105,[[1,226480105,226480105,"四甲对赌两百吨金"],[2,226480105,226480105,"双灵扫林法刀斩龙"],[3,226480105,226480105,"魔琴破防梓晨出局"],[4,226480105,226480105,"越天压枪悟神再创"],[5,226480105,226480105,"星移拆剑泰坦护营"],[6,226480105,226480105,"平局收阵坠向地河"],[7,226480105,226480105,"神戟分涡扶阶渡水"],[8,226480105,226480105,"火人罢战请寻故乡"],[9,226480105,226480105,"火天述灾游子共悲"],[10,226480105,226480105,"收莲许愿火族让路"]]],["战殿取炮篇·第五幕 十八洞天塔敌设伏",226480105,226480407,[[1,226480105,226480105,"十八洞天塔敌设伏"],[2,226480105,226480105,"反局夺弹瀚海辞殿"],[3,226480105,226480105,"真弹入手双极临塔"],[4,226480105,226480105,"剑神破茧拥星归途"],[5,226480105,226480404,"断讯返院三月扫地"],[6,226480105,226480204,"闭关融法五禁成架"],[7,226480105,226480204,"研弹释结新策助甲"],[8,226480108,226480407,"辞帅止战改选复名"],[9,226480108,226480108,"辞职交家再护子掌军"],[10,226480204,226480403,"火净七金改序融锻"],[11,226480403,226480403,"姐妹摊牌还妹选择"]]],["战殿取炮篇·第六幕 万锤自然千锻生灵",226480403,226480704,[[1,226480403,226480403,"万锤自然千锻生灵"],[2,226480403,226480403,"五禁渡劫神甲认主"],[3,226480403,226480403,"闭关出塔听兽台报"],[4,226480403,226480403,"墨蓝问仇阁主缓诺"],[5,226480403,226480403,"虚报军备压住离心"],[6,226480403,226480403,"鬼帝邀降塔主惊疑"],[7,226480403,226480403,"血祭蒙天北地开隙"],[8,226480403,226480704,"潜修成甲湖城复生"],[9,226480404,226480404,"晨练劝和旧侣未释"],[10,226480404,226480404,"清茶议怨龙求无策"],[11,226480413,226480413,"六帝护阵各藏造神计"]]],["战殿取炮篇·第七幕 女劝止戮魔皇掌掴",226480413,226480707,[[1,226480413,226480413,"女劝止戮魔皇掌掴"],[2,226480503,226480503,"合设研院拓文科新路"],[3,226480518,226480518,"本体迁城互守续传"],[4,226480606,226480705,"卜得一线逐子留脉"],[5,226480703,226480703,"抗渊存算清风拒隐"],[6,226480704,226480704,"擎枪为证阁议复仇"],[7,226480704,226480704,"旧侣释怨相约前线"],[8,226480705,226480707,"檄传全陆拒使出城"]]],["极北鏖战篇·第一幕 威压开道两禁破东",226480707,226480717,[[1,226480707,226480707,"威压开道两禁破东"],[2,226480707,226480707,"千古认栽求留后人"],[3,226480707,226480707,"北渊急报暂放私仇"],[4,226480707,226480707,"忍泪撤军塔诺北援"],[5,226480707,226480707,"阁议出援四极护枪"],[6,226480708,226480708,"首师覆没五线急守"],[7,226480708,226480717,"两国应援舰海兼程"],[8,226480709,226480709,"斧裂敌山铃袭军长"],[9,226480709,226480709,"五援救郭圣光守阵"],[10,226480709,226480709,"生命分树诱潮反吞"],[11,226480709,226480710,"空投筑阵黑帝劝降"]]],["极北鏖战篇·第二幕 圣舞覆阵三准退潮",226480710,226480716,[[1,226480710,226480710,"圣舞覆阵三准退潮"],[2,226480710,226480711,"炮逐败军子树复力"],[3,226480711,226480711,"余帅试权拒军议枪"],[4,226480711,226480711,"龙枪吞赞议甲赔偿"],[5,226480711,226480711,"议封新口催军速集"],[6,226480711,226480711,"北行拒劝银王自决"],[7,226480715,226480715,"银枪吞渊探明巨口"],[8,226480716,226480716,"七军聚首嘉奖北军"],[9,226480716,226480716,"双枪争核陈压军议"],[10,226480716,226480716,"双枪分路各怀戒心"],[11,226480716,226480716,"血龙归队分守子树"],[12,226480716,226480716,"拥别暗恋仍难放下"]]],["极北鏖战篇·第三幕 王牌火侦尽殁蜂群",226480717,226480718,[[1,226480717,226480717,"王牌火侦尽殁蜂群"],[2,226480717,226480717,"金身穿蜂引枪开炮"],[3,226480717,226480717,"血河罩起双雄受困"],[4,226480717,226480717,"暗援开缝双雄脱阵"],[5,226480717,226480717,"怨阵真相激起旧恨"],[6,226480717,226480717,"舍出永恒返湖见新生"],[7,226480717,226480717,"惜弹痛哭换血同行"],[8,226480717,226480717,"暗藏克隆复装携弹"],[9,226480717,226480717,"改弹控威密揭险情"],[10,226480718,226480718,"炮压一日塔军谋利"],[11,226480718,226480718,"血河移向西阵催战"]]],["极北鏖战篇·第四幕 雷枪圣舞只换暂缓",226480718,226480718,[[1,226480718,226480718,"雷枪圣舞只换暂缓"],[2,226480718,226480718,"假退逼宫反开敌隙"],[3,226480718,226480718,"银龙镇军迭停迎鬼"],[4,226480718,226480718,"暗卫退镰空间锁破"],[5,226480718,226480718,"灵帝摄魂银鳞反制"],[6,226480718,226480718,"双龙会援退敌情伤"],[7,226480718,226480718,"千古退位银龙掌塔"],[8,226480718,226480718,"认责死守密备反攻"],[9,226480718,226480718,"人形永恒一炮破血河"],[10,226480718,226480718,"破阵救凌续炮清场"],[11,226480718,226480718,"述说脉络人造强者"]]],["极北鏖战篇·第五幕 银金相拥三核破极",226480718,226480802,[[1,226480718,226480718,"银金相拥三核破极"],[2,226480718,226480720,"通道隐去三日寻无踪"],[3,226480720,226480802,"筑防重研奖惩落定"],[4,226480801,226480801,"录影寄子相思盼归"],[5,226480802,226480802,"留强返师护凌养命"],[6,226480802,226480802,"半价重整通话许未来"],[7,226480802,226480802,"拒亭召帝续兽族谋"],[8,226480802,226480802,"重力沉海步过环封"],[9,226480802,226480802,"四九潮锻微控身心"],[10,226480802,226480802,"金龙复苏围杀鲸王"]]],["极北鏖战篇·第六幕 环升获骨冰桥留约",226480802,226480802,[[1,226480802,226480802,"环升获骨冰桥留约"],[2,226480802,226480802,"归海惊见母族尽殁"],[3,226480802,226480802,"神血醒十五封启神元"],[4,226480802,226480802,"银龙示警联军备战"],[5,226480802,226480802,"金殿见亲影听守心嘱"],[6,226480802,226480802,"屡战悟简父抱别开终考"],[7,226480802,226480802,"巨鲸怨雨迫舰瀚海来援"],[8,226480802,226480802,"双线骤袭史唐合军"],[9,226480802,226480802,"隐下余寿再存科研"],[10,226480802,226480802,"灵啸破阵关月分敌"]]],["极北鏖战篇·第七幕 三龙吞军破耗战计",226480802,226480802,[[1,226480802,226480802,"三龙吞军破耗战计"],[2,226480802,226480802,"黑甲救山星光乱敌"],[3,226480802,226480802,"次声初试扫蜂稳外防"],[4,226480802,226480802,"海神燃命独抗真神鲸"],[5,226480802,226480802,"圣光稳核六怪锁三龙"],[6,226480802,226480802,"虚弱染机魔傀抢空"],[7,226480802,226480802,"镜护双炮合军退魔傀"],[8,226480802,226480802,"瀚海伤鲸光暗殉爱"],[9,226480802,226480802,"拔戟归阵独迎魔皇"],[10,226480802,226480802,"银龙夺界灭灵龙全族"]]],["极北鏖战篇·第八幕 魔剑弑姐双凤同陨",226480802,226480802,[[1,226480802,226480802,"魔剑弑姐双凤同陨"],[2,226480802,226480802,"银枪断冥再吞六王"],[3,226480802,226480802,"霜语封刺斩蜂解郁"],[4,226480802,226480802,"情域乱魂冰心拒鬼"],[5,226480802,226480802,"魔皇止战神子认父"],[6,226480802,226480802,"三场死赌逼军议决"],[7,226480802,226480802,"子树议赌密证定心"],[8,226480802,226480802,"增员成约双极留阵"],[9,226480802,226480802,"雅莉释嫌三队定员"],[10,226480802,226480802,"修线备炮赌战临场"]]],["群雄赌战篇·第一幕 封口成约双龙携手",226480802,226480802,[[1,226480802,226480802,"封口成约双龙携手"],[2,226480802,226480802,"断臂守阵天琴引杀"],[3,226480802,226480802,"刹那神刺诛黑赠枪"],[4,226480802,226480802,"凶狼锁命同爆魔帝"],[5,226480802,226480802,"帝剑灭蜂七神悼胜"],[6,226480802,226480802,"古树出水七魔筹岛"],[7,226480802,226480802,"混队压敌智格分战"],[8,226480802,226480802,"三燃净鬼叶魂归枪"],[9,226480802,226480802,"金身泰坦连诛三王"]]],["群雄赌战篇·第二幕 阳木刀传警智谋未消",226480802,226480802,[[1,226480802,226480802,"阳木刀传警智谋未消"],[2,226480802,226480802,"血咒同灭东风护孤"],[3,226480802,226480802,"长空舍境冰封化帝"],[4,226480802,226480802,"刻冰悼师刀讯揭谋"],[5,226480802,226480802,"残躯斩冥两胜未终"],[6,226480802,226480802,"星链合九转阵诛王"],[7,226480802,226480802,"星反借戟破神腰"],[8,226480802,226480802,"双龙临神断烈受劫"],[9,226480802,226480802,"龙神降临持环追魔"]]],["神王收网篇·第一幕 龙皇耀毁魔女挡刃",226480802,226480804,[[1,226480802,226480802,"龙皇耀毁魔女挡刃"],[2,226480802,226480802,"夺躯杀女圣君临世"],[3,226480802,226480802,"圣君夸局兽潮再开"],[4,226480802,226480802,"龙神再战唤骨龙军"],[5,226480802,226480802,"剖心扫军子树枯"],[6,226480802,226480802,"双极献命叠空封渊"],[7,226480802,226480802,"断肠红重塑龙心"],[8,226480803,226480803,"墨蓝止溃议会凝心"],[9,226480803,226480804,"爱定龙心再解十六封"],[10,226480804,226480804,"公映战况举国助威"],[11,226480804,226480804,"万众呼声古树援阵"]]],["神王收网篇·第二幕 银王明言禁开末封",226480804,226480903,[[1,226480804,226480804,"银王明言禁开末封"],[2,226480804,226480804,"人间炮火梓晨殉身"],[3,226480804,226480804,"古树护龙莲火伤神"],[4,226480804,226480804,"诸帝重临碧蛇殉口"],[5,226480804,226480804,"移舰极北炮援解危"],[6,226480804,226480804,"圣君谋躯海神留魂现"],[7,226480804,226480804,"昊锤碎圣祖孙相认"],[8,226480804,226480804,"群英复生旧愿有别"],[9,226480804,226480804,"七彩雨别祖梓晨归凡"],[10,226480804,226480903,"永恒树冠重建天空城"]]],["神王收网篇·第三幕 六怪研阵拟抗神敌",226480804,226480904,[[1,226480804,226480903,"六怪研阵拟抗神敌"],[2,226480819,226480819,"失炮伤情再立研究"],[3,226480819,226480819,"援舰载礼云儿别情"],[4,226480903,226480903,"扫地旧侣重得青春"],[5,226480903,226480903,"双极再比无情心破"],[6,226480903,226480903,"圈禁丈亭清扫旧塔系"],[7,226480903,226480903,"兽王辞殉主上定谋"],[8,226480903,226480903,"树顶谈婚订衣悼师"],[9,226480904,226480904,"墨蓝执杖提出新政"]]],["金银永冻篇·第一幕 晨别老陈独赴求婚",226480904,226480904,[[1,226480904,226480904,"晨别老陈独赴求婚"],[2,226480904,226480904,"天使星戒晨光互许"],[3,226480904,226480904,"小剑炼戒星澜允婚"],[4,226480904,226480904,"虚殒双戒原恩识戏"],[5,226480904,226480904,"树冠祝婚父终让步"],[6,226480904,226480904,"花海求婚戴戒相推"],[7,226480904,226480904,"银枪断花万兽临世"],[8,226480904,226480904,"银王述仇揭控魂种"],[9,226480904,226480904,"使命召唤众强失心"],[10,226480904,226480904,"查种无解杀念逼心"]]],["金银永冻篇·第二幕 墨蓝调军梓晨筑防",226480904,226480909,[[1,226480904,226480907,"墨蓝调军梓晨筑防"],[2,226480906,226480906,"胜势之下论人兽未来"],[3,226480906,226480906,"姐弟相拥勇敢再起"],[4,226480909,226480909,"两军列阵议长独往"],[5,226480909,226480909,"五约苛求留一时议"],[6,226480909,226480909,"三轮减约先战旧侣伴"],[7,226480909,226480909,"八伴合阵龙皇留杀"],[8,226480909,226480909,"雷鞭救伴撤杀魂令"],[9,226480909,226480909,"玄圆化围先擒神枪"],[10,226480909,226480909,"四灵破卷再撤毁技令"],[11,226480909,226480909,"双枪交锋旧情映天"]]],["金银永冻篇·第三幕 赌忆尽明仍言不悔",226480909,226581009,[[1,226480909,226480909,"赌忆尽明仍言不悔"],[2,226480909,226480909,"龙心破定金枪让命"],[3,226480909,226480909,"幻杀双极诱枪穿心"],[4,226480909,226480909,"银龙托种求两族生"],[5,226480909,226480909,"双心同贯永冻北境"],[6,226480909,226480909,"人兽解兵联会议和"],[7,226480909,226580908,"位面升格四老破百"],[8,226481009,226481009,"三国立约重开星斗"],[9,226581009,226581009,"天空城成三贤留像"]]]]},{"名":"斗4","前史篇":"终极斗罗前史篇","前史":[["终极斗罗前史篇·第一幕 太古双星与龙神家业",-300999999899,-949999899,[[1,-300999999899,-300999908769,"少年受护只恋普通龙女"],[2,-19999999899,-19999999899,"天养得神界助长"],[3,-9999999899,-9999999899,"天养分星尝试升维"],[4,-999999899,-999999899,"龙神建界赋九王权柄"],[5,-999999899,-999999899,"牵妻登座怒诛流言者"],[6,-999989899,-999989899,"寄生开智授园职"],[7,-999989899,-999989899,"培金煌木未达预想"],[8,-949999899,-949999899,"神王战后绝蓝凤源"]]],["终极斗罗前史篇·第二幕 远古族群与神星愿景",-899999899,-99999899,[[1,-899999899,-899999899,"猎龙强族遭两界剿"],[2,-669999899,-669999899,"父母看泡取名秀秀"],[3,-659999899,-659999899,"冰海自取冻千秋"],[4,-499999899,-499999899,"兽王合镇吃龙灾"],[5,-499999899,-499999899,"强孕生子主母命尽"],[6,-100008769,-100008769,"严父育储太子愿护终身"],[7,-99999899,-99999899,"天马血战夺星系统领"]]],["终极斗罗前史篇·第三幕 太子陨落龙族分裂",-99999899,-98999895,[[1,-99999899,-99999899,"时空乱典太子被吞命尽"],[2,-99999899,-99999899,"怒杀时空众神围挡狂王"],[3,-99999899,-99999899,"光暗托族同死水龙先殁"],[4,-99999899,-99999899,"法刀护主引发神界大战"],[5,-99999895,-99999895,"龙神败前抛虫求生"],[6,-99999895,-99999895,"燃命稳界请剑分金银"],[7,-99999895,-99999895,"残龙舍命稳住漂流界"],[8,-98999895,-98999895,"流落矿星以涎换食"]]],["终极斗罗前史篇·第四幕 龙变双星各走升维路",26310101,160000101,[[1,26310101,126301231,"空间重叠万年龙变"],[2,26310101,26310101,"遗蛋得星能火龙破壳"],[3,26570815,26570815,"海神复双兽授神官"],[4,26570816,26570816,"借锤悟力完善神拳"],[5,126310101,126310101,"改星结盟禁龙越门"],[6,127301230,127301230,"天养育第三核触高维"],[7,127301231,127301231,"双星强者分禁天养"],[8,159990101,159990101,"分出本体假死蒙法则"],[9,160000101,160000101,"深红裂出吞噬位面"]]],["终极斗罗前史篇·第五幕 神家失散双王冰封",225250719,326310102,[[1,225250719,225250719,"死神复仇败落后合界"],[2,226250719,226250719,"毁灭叛乱后双王留种"],[3,226250719,226250719,"母吞金王恶念隐下重伤"],[4,226410408,226410408,"取核心令残界更不稳"],[5,226410411,226440610,"入残界葬千龙获彩链"],[6,226420411,226420411,"旧寻龙墓见故主遗骨"],[7,226470715,226470715,"养育舞麟双亲得神官"],[8,226480731,226480731,"引路返海痛失亲族"],[9,226480804,226480804,"本体败亡一缕神识寄鲨"],[10,226480909,226480909,"弃吞金王双双殉情"],[11,226480909,326310102,"双脉核心冰封中育子"]]],["终极斗罗前史篇·第六幕 人类拓星长生暗研",226490101,326500507,[[1,226490101,227481231,"三方议合资源共享"],[2,226500101,226791231,"清风改貌重返塔高层"],[3,233500508,236500507,"屡试核心转寻生物孕养"],[4,236310101,326301231,"殖星赠兽共拓太空"],[5,236500126,246500125,"剿教夺典改体延寿"],[6,236500508,326500507,"改造守史唐孕核九千年"],[7,237480813,250480812,"研神核千年封怒技"],[8,246500126,326500125,"开发脑域存脑固躯"],[9,256310101,256310101,"唐门公开根本功法"]]],["终极斗罗前史篇·第七幕 双星旧争与文明后路",286500112,326500206,[[1,286500112,286500112,"侯失旧爱李叶结连理"],[2,291491213,291491213,"双首争锋张嫁天龙"],[3,296370103,326370102,"三千年挪戟戒附幼子"],[4,296460121,296460121,"五神引泉造宝地"],[5,296480911,296480911,"初战互损扩舰相持"],[6,296490727,296490727,"首座连胜神魔长老"],[7,296491224,296491224,"神火压冰剑终另换"],[8,296500126,326500125,"离塔入部累功掌权"],[9,296500207,326500206,"远航预留文明重生系统"],[10,301490206,301490206,"购联邦神史寻长生途"],[11,303480813,303480813,"禁武毁星震住联邦"],[12,306491213,306491213,"候顾旧情让徒退争"]]],["终极斗罗前史篇·第八幕 婚约神兵与封禁旧人",306491213,326500125,[[1,306491213,306491213,"取真龙血逼成平契婚"],[2,306491213,306491213,"三代炼刀融入赤金玄焱"],[3,311430120,311430120,"前任赴邀识天子果"],[4,316490201,316490201,"旁支受传继圣光位"],[5,316490727,316490727,"双族征服独眼族"],[6,316490727,316490727,"螳螂族归附换粮"],[7,316491224,316491224,"误融天眼泄秘失和"],[8,316500126,326500125,"收教邪武孩子组成暗部"],[9,321451119,321451119,"避极寒举族迁北斗"],[10,321500112,321500112,"本命焱养甲终传子"],[11,323310101,326301231,"冰封标本留待复苏"]]],["终极斗罗前史篇·第九幕 异族秘史与海陆旧战",324960104,326000131,[[1,324960104,324960104,"问心箭逐暗精灵"],[2,325421118,325421118,"剿邪留裔验骨归还"],[3,325460104,325460104,"两舰展威精灵选择投诚"],[4,325490201,325490201,"下龙生异子获傲天育"],[5,325490312,325490312,"动台惊界只得罢手"],[6,325490727,325490727,"联邦母舰歼神魔军"],[7,325491202,325491206,"皇道奇艰难入界"],[8,325491224,325491224,"两族合制太子毁灭甲"],[9,325491224,325491224,"冰封剑高售低价回流"],[10,325930427,325930427,"十神来攻主场败退"],[11,325990201,325990201,"树老融武魂续残寿"],[12,326000131,326000131,"座龙亡故首座不再另择"]]],["终极斗罗前史篇·第十幕 旧友逐院众家离散",326080620,326500119,[[1,326080620,326180619,"任斗天七级返内院"],[2,326120103,326120103,"夺冠毁友遭逐学院"],[3,326120104,326140103,"两年悔悟向旧友歉"],[4,326140103,326340102,"从兵二十年成少将"],[5,326150120,326500119,"转换任期再掌议军权"],[6,326251003,326251003,"海缘择桐拒风雨"],[7,326260103,326260402,"救父求婚错候归人"],[8,326260403,326300103,"执婚逐爱终合离"],[9,326260404,326480610,"隐名守邻执胜负约"],[10,326260409,326260608,"出圣渊两月复心神"]]],["终极斗罗前史篇·第十一幕 异星姻缘与亲情隐痛",326290102,326480608,[[1,326290102,326300101,"琴声化冰结侣归族"],[2,326290503,326300102,"异星结侣强催孕辉"],[3,326290608,326290608,"撞见亲昵婚盟破裂"],[4,326290608,326480607,"孤守星战候旧谅"],[5,326290609,326480608,"隐孕育丁守公平"],[6,326300102,326380101,"藏变育童八岁归星"],[7,326300103,326300103,"弃王位带子归泰坦"]]]],"正篇":[["天罗童年篇·第一幕 冰蛋破壳双亲失忆",326310101,326370102,[[1,326310101,326310102,"极北探出金银纹蛋"],[2,326310101,326310101,"银裙少女解冻失忆"],[3,326310102,326310102,"破壳婴儿测如常人"],[4,326310102,326310104,"三日啼哭化尽残壳"],[5,326310102,326370101,"留院失忆期满待证"],[6,326310104,326310207,"收养命名补办婚证"],[7,326310207,326370102,"迁家育子不再另生"],[8,326310715,326310715,"赶海救起失忆男子"]]],["天罗童年篇·第二幕 童年暗线与远星旧战",326310715,326420304,[[1,326310715,326310715,"久修化人失忆入世"],[2,326310716,326370715,"相伴六年领临时证"],[3,326320305,326350304,"三年强追终获杉心"],[4,326321225,326321225,"引古阴阳育继世鸟"],[5,326330305,326420304,"赌债拖垮星璇一家"],[6,326341118,326341118,"六岁共骨变暗金王"],[7,326351129,326351129,"舰炮迫退高阶龙"],[8,326360126,326380125,"两年植线谋夺巨款"]]],["天罗童年篇·第三幕 双生武魂守秘入学",326370102,326400206,[[1,326370102,326370102,"双掌生草父母守秘"],[2,326370102,326370102,"居家测满魂隐报三级"],[3,326370102,326370103,"梦夜双光暗戒自现"],[4,326370103,326370105,"授功见双环连守三日"],[5,326370206,326370206,"末轮遇郑失史院"],[6,326370207,326400206,"嘴上疏远仍替弟解围"],[7,326370224,326370224,"隐龄入学结怨分班"],[8,326370225,326370225,"首课藏锋反压伤同学"],[9,326370225,326370824,"半年求学魂力停滞"]]],["天罗童年篇·第四幕 期末龙威与初次远航",326370819,326370901,[[1,326370819,326370819,"亲见新星重金签约"],[2,326370824,326370824,"期末水涡消去龙技"],[3,326370824,326370824,"复试触草龙威震昏"],[4,326370824,326370824,"醒后问责挡下关注"],[5,326370824,326370824,"食量激增凝冰通灵"],[6,326370825,326370825,"考优放假叶女致歉"],[7,326370826,326370901,"星际初航感知银光"],[8,326370827,326370827,"星唐揭幕新人倾场"],[9,326370827,326370827,"船上见星母亲倾心"]]],["天罗童年篇·第五幕 博物重逢求作家师",326370902,326370922,[[1,326370902,326370902,"博物偶遇牵动旧忆"],[2,326370902,326370915,"旅中练水筹教师资"],[3,326370902,326370915,"思念扩感寻到孩子"],[4,326370915,326370915,"银龙手办再逢旧识"],[5,326370915,326370915,"九龙示水求作家师"],[6,326370916,326370916,"留书离院监护报警"],[7,326370916,326370922,"七日归航意识学步"]]],["天罗童年篇·第六幕 双血初险娜娜授法",326370923,326371025,[[1,326370923,326370923,"入家授课母亲释疑"],[2,326370923,326370923,"抗压激金双能冲心"],[3,326370923,326370925,"三日编旋暂平危血"],[4,326370925,326370925,"触戒忆戟夜裂长空"],[5,326370926,326370926,"珍筋饱腹教控旋涡"],[6,326370926,326371025,"假中习战开学测低"],[7,326370927,326370927,"半时三唱念曲成名"]]],["天罗童年篇·第七幕 父赴远星枭龙设局",326371025,326380125,[[1,326371025,326371025,"班战十胜金草护身"],[2,326371025,326380124,"枭龙秘布诱敌围捕"],[3,326371025,326380124,"三月强体父行远星"],[4,326380124,326380124,"逆血惊天初练锻体"],[5,326380125,326380125,"母子出游听念跳床"],[6,326380125,326380125,"入库破密反入军围"]]],["天罗童年篇·第八幕 商厦惊变银龙救子",326380125,326380128,[[1,326380125,326380125,"断电劫众逼放使者"],[2,326380125,326380125,"冰盾破碎稚子护母"],[3,326380125,326380125,"凝空碎甲救治伤众"],[4,326380125,326380125,"蓝戟追舰君王潜逃"],[5,326380125,326380125,"劫后问责决心变强"],[6,326380128,326380128,"护生立约允返受查"],[7,326380128,326380128,"留影诀别提前离星"]]],["高能少年篇·第一幕 送师候父高能初考",326380204,326480312,[[1,326380204,326380503,"苦练候父获荐新班"],[2,326380313,326480312,"三方造生舰求星路"],[3,326380319,326380618,"降衔返家女儿复学"],[4,326380319,326380618,"受限执教识千秋"],[5,326380503,326380617,"短讯报安假尽团聚"],[6,326380618,326380618,"拒走军校守住身世"],[7,326380618,326380618,"魂弱神强初测惊师"],[8,326380618,326380618,"借马逐狼赢得青眼"],[9,326380618,326380618,"引猿救同学身受创"]]],["高能少年篇·第二幕 昏儿获救新歌护生",326380618,326380801,[[1,326380618,326380707,"守候昏儿再临惊险"],[2,326380706,326380706,"抵星巡演仍陷迷惘"],[3,326380707,326380707,"昏中巨战红光裂影"],[4,326380707,326380707,"闻痛离台金光护儿"],[5,326380707,326380707,"即兴新歌平息满场"],[6,326380708,326380708,"晨醒呼母脱离重症"],[7,326380708,326380710,"匿名赠票调养出院"],[8,326380711,326380711,"抱子登台歌愈余创"],[9,326380718,326380801,"自择高能全家迁城"]]],["高能少年篇·第三幕 迁城入班三友初识",326380801,326380803,[[1,326380801,326380801,"轻视兽课抛空受惊"],[2,326380803,326380803,"迟到入院住进三三三"],[3,326380803,326380803,"识友垫底仍待合力"],[4,326380803,326380803,"拦饭撞盆全班受罚"],[5,326380803,326380803,"冰控败金双草获认"],[6,326380803,326380803,"双修问路补上迟课"],[7,326380803,326380803,"初入斗罗结队买训"]]],["高能少年篇·第四幕 召来千秋双草定辅",326380803,326380804,[[1,326380803,326380803,"枪快猫逃初配失衡"],[2,326380803,326380803,"护友触门召来千秋"],[3,326380803,326380803,"再召散场金龙破犬"],[4,326380803,326380803,"听召疑师徒同位"],[5,326380803,326380803,"欲验叶武魂却受阻"],[6,326380804,326380804,"门传师声反复验召"],[7,326380804,326380804,"双草试枪推认室长"]]],["高能少年篇·第五幕 迷宫反败三友夺首",326380808,326380909,[[1,326380808,326380808,"识兽善答先下魔王课"],[2,326380808,326380808,"独训彩爆胜后降级"],[3,326380808,326380907,"信问融合月修复级"],[4,326380909,326380909,"偏科四加先获免淘"],[5,326380909,326380909,"碎像藏身以逸待劳"],[6,326380909,326380909,"龙吟反压连破强敌"],[7,326380909,326380909,"佯逃诱转枪破金组"],[8,326380909,326380909,"提前止考逆袭夺冠"]]],["高能少年篇·第六幕 星战拜师极训迎考",326380909,326381209,[[1,326380909,326380909,"问谋收徒秘授舰道"],[2,326380909,326380909,"初乘战机晕极难支"],[3,326380910,326380910,"早餐风波另供珍食"],[4,326380910,326381109,"两月极训体强神疲"],[5,326381109,326381109,"旁验承载严师又加练"],[6,326381209,326381209,"期末观彩精神破阶"],[7,326381209,326381209,"复盘旧败先定攻核"]]],["高能少年篇·第七幕 守擂越阶双师共授",326381209,326381209,[[1,326381209,326381209,"守擂九战鳄龙开胜"],[2,326381209,326381209,"凶鸟再胜险噬召者"],[3,326381209,326381209,"抢先连击迫师调局"],[4,326381209,326381209,"护召舍胜留力待机"],[5,326381209,326381209,"规则加压彩爆破强"],[6,326381209,326381209,"双师共授彩爆实偿"]]],["高能少年篇·第八幕 三年成长星途各异",326381211,326420205,[[1,326381211,326411210,"三年双修藏压境由"],[2,326381211,326411210,"歌神长成改赴天斗"],[3,326390102,326410101,"孤儿工读两年学厨"],[4,326391225,326391225,"龙骑冒险取雷电双灵"],[5,326400206,326400206,"独采晶核报矿得奖"],[6,326400206,326420205,"屡追被拒定胜约"],[7,326400429,326400429,"偷舰寻亲检疫被阻"]]],["高能少年篇·第九幕 同窗旧事与远行前缘",326400904,326451123,[[1,326400904,326400904,"抢亲重伤情敌受重责"],[2,326401219,326401219,"板书拒恋尽弃情书"],[3,326410217,326410217,"售人隐私遭没加罚"],[4,326410806,326410806,"相亲突告白惹凌怒"],[5,326410808,326410808,"拟神舰图未能造实"],[6,326411119,326411119,"战友舍臂救回宝川"],[7,326411124,326451123,"匿名贵宾年年护场"],[8,326411130,326411130,"拒提前招携友赴考"]]],["高能少年篇·第十幕 少年驾机金龙破舰",326411210,326411214,[[1,326411210,326411210,"获假归家急订天斗"],[2,326411210,326411210,"双师争路各寄期望"],[3,326411211,326411213,"同船远行半途遭袭"],[4,326411213,326411213,"少年请战首驾真机"],[5,326411213,326411213,"极速双杀喜中落网"],[6,326411213,326411213,"金龙救网踏舰逆光"],[7,326411213,326411213,"凯归难瞒护亲缘由"],[8,326411214,326411214,"六舰失联罪首问责"]]],["高能少年篇·第十一幕 天斗重逢双黄破关",326411219,326411222,[[1,326411219,326411219,"问讯守秘接机交错"],[2,326411219,326411219,"久别拥师撞出误会"],[3,326411219,326411219,"报复越界湖战逐逃"],[4,326411219,326411219,"追至门前挨打认错"],[5,326411219,326411219,"揭考名再论彩血路"],[6,326411219,326411219,"双血暴涌护法融关"],[7,326411219,326411219,"双黄自生火控惊心"],[8,326411219,326411219,"逆旋水火示范爆融"],[9,326411220,326411222,"短假授步送别拒测"],[10,326411222,326411222,"银鳞留坐标续召唤"]]],["史莱克海选篇·第一幕 返校初测攀壁寻机",326411224,326420102,[[1,326411224,326411227,"返校亮环再争授业"],[2,326411227,326411229,"两师分时极训候测"],[3,326411230,326411230,"骨龄揭小初测通关"],[4,326420102,326420102,"海选动员三人成组"],[5,326420102,326420102,"攀壁分组识龙攻律"],[6,326420102,326420102,"峰顶绝路藏腹避雨"],[7,326420102,326420102,"二阶段险跳假岩浆"],[8,326420102,326420102,"复刻翠鸟双杀巨龙"],[9,326420102,326420102,"舍提前录三友重聚"]]],["史莱克海选篇·第二幕 海选夺魁魂骨让友",326420102,326420103,[[1,326420102,326420102,"藏双杀条件结联盟"],[2,326420102,326420103,"战后悟力深冥两日"],[3,326420103,326420103,"两万高分天罗夺魁"],[4,326420103,326420103,"醒测灵海双师再辩"],[5,326420103,326420103,"独留徒弟自揭逐院"],[6,326420103,326420103,"愿托舰道被季拆招"],[7,326420103,326420103,"联邦夺首候抽大奖"],[8,326420103,326420103,"转盘停步各获大奖"],[9,326420103,326420103,"愿让魂骨反获适配"],[10,326420103,326420103,"金草压骨助锋升阶"]]],["史莱克海选篇·第三幕 结伴魔猿反杀追敌",326420105,326420110,[[1,326420105,326420105,"森林首日稳探积累"],[2,326420106,326420106,"夺芝借猿结伴取分"],[3,326420106,326420106,"诱豹围空合杀复仇"],[4,326420106,326420106,"提前付芝还骨护猿"],[5,326420107,326420108,"围枝别猿蓄分待机"],[6,326420109,326420109,"围狮遭袭两友陷落"],[7,326420109,326420109,"援叶速战翠鸟双杀"],[8,326420109,326420109,"抢分翻脸断友淘汰"],[9,326420109,326420110,"猿来践约藏树察敌"]]],["史莱克海选篇·第四幕 末日混战彩爆保分",326420111,326420111,[[1,326420111,326420111,"末日议险分敌三组"],[2,326420111,326420111,"议价未成纽扣阻军"],[3,326420111,326420111,"诱分九人截杀取分"],[4,326420111,326420111,"雷击重创戒戟救命"],[5,326420111,326420111,"留门召秋许三条件"],[6,326420111,326420111,"冰雾破刀压雷救援"],[7,326420111,326420111,"银草助冰爆杀耀阳"],[8,326420111,326420111,"留钱保分彩爆谢幕"],[9,326420111,326420111,"舱外对质师责两人"],[10,326420111,326420111,"双师争论心性底线"],[11,326420111,326420111,"再夺冠军独接加考"]]],["史莱克海选篇·第五幕 加考问心同赴险途",326420111,326420121,[[1,326420111,326420111,"树藏候考冒险救秋"],[2,326420111,326420111,"双增凝视冻虎同逃"],[3,326420111,326420111,"善恶问命互选对方"],[4,326420111,326420111,"复赛获准双增失败"],[5,326420111,326420111,"再见问安约赴史院"],[6,326420112,326420121,"魔王十日威压特训"],[7,326420118,326420118,"承五灵合光再觉醒"]]],["史莱克海选篇·第六幕 结盟入塔共退树妖",326420123,326420123,[[1,326420123,326420123,"塔前释敌握手结盟"],[2,326420123,326420123,"初战越令立指挥权"],[3,326420123,326420123,"金银适配低耗合队"],[4,326420123,326420123,"冰火穿枝合猎入夜"],[5,326420123,326420123,"树海围夜反向寻妖"],[6,326420123,326420123,"凝视截防雷枪破树"],[7,326420123,326420123,"穿胸护友守得树能"],[8,326420123,326420123,"同退续盟获补门票"],[9,326420123,326420123,"两友紫环收留金魔"]]],["史莱克考核篇·第一幕 远航母星生命亲和",326420124,326420206,[[1,326420124,326420130,"余日压训送别登船"],[2,326420130,326420206,"长航复元思定双路"],[3,326420130,326420130,"父母忧秘仍认亲子"],[4,326420206,326420206,"初临母星生命相亲"],[5,326420206,326420206,"树潮喷涌长者寻因"],[6,326420206,326420206,"转机同盟共盼入院"],[7,326420206,326420206,"入城见树安顿候检"],[8,326420206,326420206,"生命灌脉彩核重塑"],[9,326420206,326420206,"再修不变长高少食"]]],["史莱克考核篇·第二幕 体测真擂三环逆胜",326420207,326420208,[[1,326420207,326420207,"抽血测魂假警验神"],[2,326420207,326420207,"血吞生命惊动院长"],[3,326420207,326420207,"封魂负重携友撑满"],[4,326420207,326420207,"反应收测兄弟立志"],[5,326420207,326420207,"借房试招熟悉新身"],[6,326420208,326420208,"琴秋现身初识双姝"],[7,326420208,326420208,"真擂抽签首逢强队"],[8,326420208,326420208,"海潮失灵三环逆胜"],[9,326420208,326420208,"观强者争锋再立志"],[10,326420208,326420208,"同议锁箭寻敌破绽"],[11,326420208,326420208,"考官议海压提复测"]]],["史莱克考核篇·第三幕 分科拼命携友入围",326420208,326420211,[[1,326420208,326420208,"季讲徽章劝各走路"],[2,326420209,326420209,"个考将分各担前途"],[3,326420209,326420209,"任海浪复证被动压"],[4,326420209,326420209,"银辅合海龙惊考官"],[5,326420209,326420209,"舍热门独选星战驾"],[6,326420209,326420209,"倾心自由双机待战"],[7,326420209,326420209,"巧驾连杀遭僚机坑"],[8,326420209,326420209,"断骨执枪撑过意志"],[9,326420209,326420209,"归馆报喜等来伤友"],[10,326420210,326420210,"信有真险仍结八盟"],[11,326420211,326420211,"生命光影入海增亲"],[12,326420211,326420211,"争生触旧情换让步"]]],["史莱克考核篇·第四幕 双阳试炼九人合猎",326420212,326420212,[[1,326420212,326420212,"登舰听清殖星真相"],[2,326420212,326420212,"沉睡远航落双阳星"],[3,326420212,326420212,"攀草落地立十份约"],[4,326420212,326420212,"尾随拾晶识蓝阳险"],[5,326420212,326420212,"三角围猎引怪逼弓"],[6,326420212,326420212,"琴禁双雕冰控合杀"],[7,326420212,326420212,"还晶纳辉护夜守秘"],[8,326420212,326420212,"分工连猎赢得安稳"]]],["史莱克考核篇·第五幕 猿王破围九人归营",326420213,326420215,[[1,326420213,326420213,"止贪备粮谋第三日"],[2,326420213,326420213,"谷边表决分粮探林"],[3,326420213,326420213,"群冻六猿各破双首"],[4,326420213,326420213,"收晶未退猿王骤袭"],[5,326420213,326420213,"叠雷冰凰拼穿双阳"],[6,326420213,326420213,"合熊锁臂借戟穿首"],[7,326420213,326420213,"遥感惊绪察无危机"],[8,326420213,326420213,"疲军留地护伤待夜"],[9,326420213,326420213,"夜变泄密同伴守诺"],[10,326420213,326420214,"丘陵守成重订分配"],[11,326420215,326420215,"全员归营九人入围"],[12,326420215,326420215,"拒拆紫徽统筹分利"],[13,326420215,326420215,"疑航报喜听师临别"]]],["稀奇战队篇·第一幕 正式入院三友择师",326420216,326420217,[[1,326420216,326420216,"师先辞去新生正录"],[2,326420216,326420216,"合款入墅见修炼阵"],[3,326420216,326420216,"拜会唐师立夺首约"],[4,326420216,326420216,"探血换徽借来黑木"],[5,326420216,326420216,"索药债逼出嫡传师"],[6,326420216,326420216,"跪团感海受院长教"],[7,326420216,326420216,"黑徽撑体逆引化魂"],[8,326420216,326420217,"跪极失稳一滴救海"]]],["稀奇战队篇·第二幕 首课明责初争生命徒",326420217,326420217,[[1,326420217,326420217,"首课明罚立斗铠志"],[2,326420217,326420217,"轮值领班再赴兑换"],[3,326420217,326420217,"贵宾识兄听清寄售"],[4,326420217,326420217,"付黄送审双生新法"],[5,326420217,326420217,"折徽入湖试转生命"],[6,326420217,326420217,"争徒惊阁雷挡树迁"],[7,326420217,326420217,"满湖醒夜师伤催返"]]],["稀奇战队篇·第三幕 怪队初登越阶斗魂",326420218,326420218,[[1,326420218,326420218,"兑币新惠促五人盟"],[2,326420218,326420218,"匿名过审注册怪队"],[3,326420218,326420218,"双人破五滚币试阶"],[4,326420218,326420218,"示弱近剑冰火穿心"],[5,326420218,326420218,"双女越阶再押团战"],[6,326420218,326420218,"隐注求让改赌卸铠"],[7,326420218,326420218,"借盾避爆破甲去四"],[8,326420218,326420218,"五行吞攻连败两友"]]],["稀奇战队篇·第四幕 一箭惊场双武获诊",326420218,326420224,[[1,326420218,326420218,"双辅醒弓一箭惊场"],[2,326420218,326420218,"惊退求医封片议售"],[3,326420218,326420218,"诊辉受礼拒被认师"],[4,326420218,326420218,"分账封片薄利待售"],[5,326420218,326420218,"如意聚生润骨压魂"],[6,326420218,326420218,"失利哭诉换来友借"],[7,326420218,326420224,"周修实进暂邀出城"],[8,326420219,326420219,"挥毁跑车拒绝纠缠"],[9,326420223,326420223,"启航母星信托卿财"],[10,326420223,326420223,"触忆银影痛乱心神"]]],["稀奇战队篇·第五幕 九彩入手各逢异变",326420224,326420225,[[1,326420224,326420224,"课后结伴尝遍烧鸟"],[2,326420224,326420224,"专席受惠学姐指拍"],[3,326420224,326420224,"血震竞席拍下九彩"],[4,326420224,326420224,"送秋归舍疑问唐姓"],[5,326420224,326420224,"十二爆试被迫叫停"],[6,326420224,326420225,"悟伴清心白龙归身"],[7,326420224,326420224,"吹钱开袋惊见活兽"],[8,326420224,326420224,"弃恨立恩白鲨成影"]]],["稀奇战队篇·第六幕 晶核化龙异兽成灵",326420224,326420225,[[1,326420224,326420224,"触晶悲龙融平双血"],[2,326420224,326420225,"十秒变龙执戟裂空"],[3,326420224,326420224,"本源唤兽血印成环"],[4,326420224,326420224,"新环无技反吸宿命"],[5,326420225,326420225,"献币识藤待内院鉴"],[6,326420225,326420225,"借点头换袋悔已迟"],[7,326420225,326420225,"探秋返班双辅失效"],[8,326420225,326420225,"失能保自由苦练机"]]],["稀奇战队篇·第七幕 分职习锻金兽吞湖",326420226,326420226,[[1,326420226,326420226,"问姓藏旧牵手归席"],[2,326420226,326420226,"命金胖子谋喂整湖"],[3,326420226,326420226,"三友分职定下锻造"],[4,326420226,326420226,"惧龙金兽合身增力"],[5,326420226,326420226,"牵手释嫌送到锻社"],[6,326420226,326420226,"恒锤沉银初识锻造"],[7,326420226,326420226,"胖兽吞湖反哺主人"],[8,326420226,326420226,"夜探轩窗龙拳退汪"]]],["稀奇战队篇·第八幕 重逢唐乐凡铁通灵",326420227,326420312,[[1,326420227,326420227,"叔侄重逢凡铁生灵"],[2,326420227,326420227,"暖意引锤初感凡铁"],[3,326420227,326420312,"两周铁锤磨稳新力"],[4,326420312,326420312,"留铁辞轩归释卿疑"],[5,326420312,326420312,"内运龙变破关三紫"]]],["资源星历练篇·第一幕 穷修再赌联手争奖",326420313,326420419,[[1,326420313,326420412,"分时苦修耗尽余资"],[2,326420412,326420412,"穷席议赌再约六战"],[3,326420413,326420416,"卖讯隐阶邀仙扩赛"],[4,326420417,326420417,"联手罢赛争得双奖"],[5,326420417,326420417,"院长重注反看低年"],[6,326420417,326420419,"借奖押己闭队备战"],[7,326420418,326420418,"金兽醒长粗臂利掌"],[8,326420419,326420419,"三地守屏牵念弟子"],[9,326420419,326420419,"临赛售秘翻转盘口"]]],["资源星历练篇·第二幕 雾分强敌神戟定胜",326420419,326460114,[[1,326420419,326420419,"雾分强敌爪破金骨"],[2,326420419,326420419,"双控解围分敌各击"],[3,326420419,326420419,"诱围挥戟连斩四强"],[4,326420419,326420419,"观吼显环忆起金戟"],[5,326420419,326420419,"分利成富获准静修"],[6,326420419,326420419,"庆功龙筋催醒食性"],[7,326420419,326460114,"拒绝孤立奋追前"],[8,326420419,326420419,"再败担责辞班退队"],[9,326420419,326420419,"听退队因收起自满"]]],["资源星历练篇·第三幕 双莲入湖积锻攒甲",326420419,326480630,[[1,326420419,326420419,"合封双莲借徽见心"],[2,326420419,326420419,"银枪百亿压轴流拍"],[3,326420419,326420419,"问湖养莲果香诱派"],[4,326420420,326420420,"骨醒耐战胜者失位"],[5,326420422,326420422,"双莲入湖各增一级"],[6,326420422,326420721,"低调月修稳进学末"],[7,326420701,326480630,"暗随星路枪守无声"]]],["资源星历练篇·第四幕 千锻成材备考聚队",326420721,326420722,[[1,326420721,326420721,"沉银升尺首成千锻"],[2,326420721,326420721,"三成锻锤助杨通灵"],[3,326420722,326420722,"换锤十成攒银备甲"],[4,326420722,326420722,"合款备考果贵止买"],[5,326420722,326420722,"高价夺镯交辉载货"],[6,326420722,326420722,"申请探生另派神监"]]],["资源星历练篇·第五幕 联队采矿冰屋护身",326420723,326420725,[[1,326420723,326420723,"雨格入队主动让令"],[2,326420723,326420723,"真航吸空抵资源星"],[3,326420723,326420723,"五金任务必越险峰"],[4,326420723,326420723,"联队遭卷四翼缓落"],[5,326420723,326420724,"冰屋护矿三十六时"],[6,326420724,326420725,"返营加题备盾再行"]]],["资源星历练篇·第六幕 土灵助关舍身断后",326420725,326420727,[[1,326420725,326420725,"通土止戈越岭识灵"],[2,326420725,326420725,"浓土护法雨格六环"],[3,326420725,326420725,"三盾续命依防撤洞"],[4,326420725,326420725,"舍后护友众出援轩"],[5,326420725,326420727,"腾甲装矿满载而归"],[6,326420727,326420727,"看片释争全班认领"],[7,326420727,326420727,"分矿约甲锻养同伴"]]],["资源星历练篇·第七幕 亲师相见五日整技",326420729,326420802,[[1,326420729,326420729,"接亲迎师湖水洗尘"],[2,326420729,326420729,"触祝忆骨辨鳞识戟"],[3,326420729,326420729,"尽述半年听师正途"],[4,326420729,326420802,"五日整技亲师相伴"],[5,326420802,326420802,"拒作资源择近守徒"]]],["资源星历练篇·第八幕 拍场夺枪银龙退敌",326420802,326420805,[[1,326420802,326420802,"携亲观拍万亿护枪"],[2,326420802,326420802,"树护众客断臂失枪"],[3,326420802,326420802,"银枪归娜逐退劫客"],[4,326420802,326420802,"封场问战神留待查"],[5,326420802,326420802,"雷神试探反失神识"],[6,326420802,326420802,"故人认枪不告旧名"],[7,326420802,326420802,"不愿旧梦再寻代罪"],[8,326420805,326420805,"父母别行娜留同星"],[9,326420805,326420805,"神甲半时尽灭群舰"],[10,326420805,326420805,"研究师一见暗查娜"]]],["全班争额篇·第一幕 全班联名争兽神礼",326420808,326480909,[[1,326420808,326420808,"观灭舰影再问星战"],[2,326420808,326421107,"三月炼矿稳练双甲"],[3,326420815,326480814,"倾徽浸湖六年跟队"],[4,326420910,326480909,"化旧怨苦学获少校"],[5,326421107,326421107,"观礼争额雨格约战"],[6,326421107,326421115,"全班联名愿同进退"],[7,326421110,326421110,"双势作保准兽冲神"],[8,326421115,326421115,"四级锻成借徽押胜"]]],["全班争额篇·第二幕 强控胜雷真戟退骨",326421116,326421118,[[1,326421116,326421116,"冰雪强控截断狂电"],[2,326421116,326421116,"雨格请降两级入班"],[3,326421116,326421117,"内院盯赌欲验心性"],[4,326421117,326421117,"全押之后换己求稳"],[5,326421118,326421118,"通关获准方知兽神"],[6,326421118,326421118,"黑徽谈价只许卸铠"],[7,326421118,326421118,"假戟诱夺真锋留手"]]],["全班争额篇·第三幕 巨款购宝备战刀客",326421118,326421120,[[1,326421118,326421118,"携巨款拒费请师入"],[2,326421118,326421118,"遍览珍品看中灵芝"],[3,326421118,326421118,"借师折扣购宝济友"],[4,326421118,326421118,"闻危险任务仍留后手"],[5,326421119,326421119,"挑丁布阵分宝强身"],[6,326421119,326421119,"胸疤难忘争额报友"],[7,326421119,326421120,"暴血入湖促回血力"]]],["全班争额篇·第四幕 三控断刀连胜还贷",326421120,326421120,[[1,326421120,326421120,"三控断刀再胜四年"],[2,326421120,326421120,"监赌才知余财又尽"],[3,326421120,326421120,"兑胜还贷初悟果效"],[4,326421120,326421120,"挽留太迟仍择温暖"],[5,326421120,326421120,"跨陆急至演水成晶"],[6,326421120,326421120,"两仪见面礼暖冷心"]]],["全班争额篇·第五幕 燃甲融箭强破二铠",326421122,326421123,[[1,326421122,326421122,"五人强攻终逼二甲"],[2,326421122,326421122,"燃甲融箭掷戟判胜"],[3,326421122,326421122,"圣果护伤姐弟渐近"],[4,326421122,326421122,"三十紫换一分钟约"],[5,326421123,326421123,"留约款重排合力阵"],[6,326421123,326421123,"复盘责师暗加观礼"]]],["全班争额篇·第六幕 全班撑时比蒙觉醒",326421123,326421209,[[1,326421123,326421124,"免费湖修终见三甲"],[2,326421124,326421124,"五位合力仍遭拆阵"],[3,326421124,326421124,"比蒙觉醒硬撑强拳"],[4,326421124,326421124,"借身控元反吞黑洞"],[5,326421124,326421124,"时满通关罚毁看台"],[6,326421124,326421124,"胖票补罚巨奖仍留紫"],[7,326421125,326421125,"认外力仍加任务码"],[8,326421125,326421209,"半月白甲摔练求衡"]]],["精灵星篇·第一幕 长航观礼虎王认妹",326421210,326421225,[[1,326421210,326421210,"赴精灵先解迁怒"],[2,326421210,326421210,"登船讲劫与双选"],[3,326421210,326421224,"十五日含果渡三跳"],[4,326421224,326421224,"王亲迎客辉随外婆"],[5,326421224,326421224,"林途初闻宇宙外敌"],[6,326421224,326421224,"白虎闯舍讨挠占床"],[7,326421224,326421224,"虎王隐去惊动众凶"],[8,326421225,326421225,"换果骗盒结虎妹"]]],["精灵星篇·第二幕 安乐双选群兽择人",326421225,326421225,[[1,326421225,326421225,"多方齐入安乐双选"],[2,326421225,326421225,"结网留蛇羽试刀获伴"],[3,326421225,326421225,"增血惊龙转荐刘锋"],[4,326421225,326421225,"群兽奉命至鳞威镇"],[5,326421225,326421225,"众择强伴琴曲空归"],[6,326421225,326421225,"容残猿继约借金刚"],[7,326421225,326421225,"群兽随返众领队惊"],[8,326421225,326421225,"问凤灵遥指翡翠鹅"],[9,326421225,326421225,"鸟越禁约仪式暂缓"]]],["精灵星篇·第三幕 潜湖食果虎化人形",326421225,326421227,[[1,326421225,326421225,"装无辜等来准契"],[2,326421225,326421225,"虎驮入林金眸验血"],[3,326421225,326421225,"潜光暗湖险窒入洞"],[4,326421225,326421225,"众生结契定实验班"],[5,326421225,326421226,"天子果燃血共修"],[6,326421226,326421226,"虎化人形赠果归营"],[7,326421226,326421227,"秘境幻龙择辉伴生"]]],["精灵星篇·第四幕 帝天认主双凶成灵",326421227,326460111,[[1,326421227,326421227,"双龙渡劫托族留生"],[2,326421227,326421227,"忆亲改回白秀秀"],[3,326421227,326421227,"双凶夜访另择学生"],[4,326421227,326421227,"帝天认主藏核沉睡"],[5,326421227,326421228,"翡翠调双武入琴身"],[6,326421227,326421227,"魔后识白鲨约成神"],[7,326421228,326421228,"早餐报喜隐龙登舰"],[8,326421228,326430118,"返航积锻血纹助甲"],[9,326430112,326460111,"刺球苦练求同台"],[10,326430113,326430113,"树循指引暗定传人"]]],["星战实验篇·第一幕 星班立约生命环择主",326430119,326430121,[[1,326430119,326430119,"星战实验班正式立"],[2,326430119,326430119,"班长授飞丁选刺激"],[3,326430119,326430119,"预判隐航追爆幽灵"],[4,326430119,326430119,"秀秀交心许诺相护"],[5,326430119,326430120,"锻金筹赊甲分果"],[6,326430120,326430120,"三紫赊甲全班报名"],[7,326430120,326430120,"坦拒重诺反得命环"],[8,326430120,326430121,"七人服果血脉进化"],[9,326430120,326430120,"红徽破例护命环主"]]],["星战实验篇·第二幕 合练备航天堂星考试",326430121,326490303,[[1,326430121,326430420,"忙学交材三果换黑"],[2,326430304,326490303,"窗外注视促她奋进"],[3,326430420,326430420,"七人磨合显新长技"],[4,326430420,326430420,"院议磨心转问唐门"],[5,326430422,326430422,"分考赞果听真任务"],[6,326430423,326430423,"独领队迎生猛升空"],[7,326430423,326430425,"三日轮驾读透舰册"],[8,326430425,326430425,"邓说星情托救同门"],[9,326430425,326430427,"缴金过洞降天堂星"]]],["星战实验篇·第三幕 黑角受困强闯大黑牙",326430427,326430429,[[1,326430427,326430429,"烤鸡受勒赶抵黑角"],[2,326430429,326430429,"住店忽收脱离考题"],[3,326430429,326430429,"扭臂震店换百十币"],[4,326430429,326430429,"塔问归舰得善意阻"],[5,326430429,326430429,"改谋劫领队闯大黑牙"],[6,326430429,326430429,"双枪试绑定再取炮"],[7,326430429,326430429,"拒付强取逼魂圣挡炮"]]],["星战实验篇·第四幕 毁店脱围押师夺舰",326430429,326430504,[[1,326430429,326430429,"连控幻魔洗劫植装"],[2,326430429,326430429,"破甲毁臂炸店突围"],[3,326430429,326430429,"邓援上车揭暗护"],[4,326430429,326430430,"连封领队据点休整"],[5,326430430,326430502,"屏车出城押邓返舰"],[6,326430502,326430502,"逼取权限首次掌舰"],[7,326430502,326430504,"半自动稳穿折叠洞"]]],["星战实验篇·第五幕 隐舰返家双龙定渊",326430504,326430515,[[1,326430504,326430504,"四弹伏击隐舰脱追"],[2,326430504,326430506,"议收友舰加速归星"],[3,326430506,326430506,"收舰送邓各自跑路"],[4,326430506,326430506,"救邓护生惊知失舰"],[5,326430506,326430506,"借挑战进校终见娜"],[6,326430506,326430506,"各归家门母护熟睡"],[7,326430506,326430506,"娜止疲战携生归宿"],[8,326430506,326430506,"双兽拜主隐去旧痛"],[9,326430507,326430513,"七日闲游重拾家暖"],[10,326430513,326430515,"双龙争海旋珠定渊"]]],["星战实验篇·第六幕 师护约战赢舰归院",326430516,326430517,[[1,326430516,326430516,"十日约战院长迎生"],[2,326430516,326430516,"紫瞳破鼎三元夺胜"],[3,326430516,326430516,"冰潮连变定龙凤"],[4,326430516,326430516,"赠合金换来周课"],[5,326430516,326430516,"吞雷导地破双子"],[6,326430516,326430516,"疗雷伤停赛教稳修"],[7,326430517,326430517,"返院开机师护受询"],[8,326430517,326430517,"陈述脱困转说护舰"],[9,326430517,326430517,"树汪唱和赠舰成礼"],[10,326430517,326430517,"交舰清货购七天翼"]]],["龙源星篇·第一幕 积学成甲假归修家缘",326430519,326490304,[[1,326430519,326451118,"两载半积基成双甲"],[2,326440205,326440205,"被嘲男相暴打折腿"],[3,326450102,326450102,"拒父赴礼独临湖"],[4,326450905,326490304,"落水误会换多年回避"],[5,326451119,326451123,"五日归家谈压境"],[6,326451119,326451121,"无聊试手伤友留陪"],[7,326451119,326451119,"父女合琴暖雪族"],[8,326451119,326451119,"让专利共研神天翼"],[9,326451123,326451123,"返星导师允破迎乐讯"],[10,326451123,326451123,"酒店备演卿争包厢"]]],["龙源星篇·第二幕 双凶化形再探斗天路",326451124,326451128,[[1,326451124,326451124,"五环双凶化龙凤"],[2,326451124,326451125,"四黑成环仙芝固基"],[3,326451125,326451126,"开学再询愿护全班"],[4,326451126,326451126,"登记斗天看难慎选"],[5,326451126,326451126,"两黄换来任务经"],[6,326451127,326451127,"全班共指接龙源"],[7,326451127,326451127,"握手平复失忆痛"],[8,326451127,326451127,"新歌获两方收礼"],[9,326451127,326451127,"白鲨问恩人无忆"],[10,326451127,326451128,"魂锤引路学融锻"]]],["龙源星篇·第三幕 毒星登陆初救友军",326451129,326451211,[[1,326451129,326451211,"十三日航向毒星"],[2,326451211,326451211,"五组分职踏实战"],[3,326451211,326451211,"止怒尾随机甲探"],[4,326451211,326451211,"拾龙尸疑金属命"],[5,326451211,326451211,"剥金斩龙救友军"],[6,326451211,326451211,"天翼探破万龙聚"],[7,326451211,326451211,"七翼载归受征调"],[8,326451211,326451211,"学阵冲锋获军护"]]],["龙源星篇·第四幕 城头守阵狂战险局",326451211,326451211,[[1,326451211,326451211,"暗腐翠舞震军心"],[2,326451211,326451211,"两轮磨阵守长战"],[3,326451211,326451211,"城头四人齐破关"],[4,326451211,326451211,"嗜血狂杀险伤友"],[5,326451211,326451211,"混沌压龙促异变"],[6,326451211,326451211,"变机断后牵八级"],[7,326451211,326451211,"夺晶遇爆红甲救"],[8,326451211,326451211,"认错安抚失亲惧"]]],["龙源星篇·第五幕 均功猎炼湖边托后事",326451212,326451229,[[1,326451212,326451212,"均分立约分队练"],[2,326451212,326451212,"谢将军知升级难"],[3,326451212,326451219,"八日猎炼累积分"],[4,326451219,326451228,"返校获积分双用"],[5,326451224,326451224,"偷入宝洞变骨藏"],[6,326451228,326451229,"留甲修阵湖中眠"],[7,326451228,326451228,"湖边定议催传承"]]],["龙源星篇·第六幕 天翼成名神殿识血",326451229,326451231,[[1,326451229,326451229,"注册三十三天翼"],[2,326451229,326451229,"无援矿探求唐门"],[3,326451229,326451229,"七人入门换全助"],[4,326451229,326451229,"问师知七怪门槛"],[5,326451229,326451229,"英雄殿前礼入唐"],[6,326451229,326451229,"帝醒点破双王血"],[7,326451229,326451229,"露台遥见轩宇影"],[8,326451229,326451229,"遥感亲缘报家音"],[9,326451229,326451231,"授艺租舰再启程"]]],["天翼初航篇·第一幕 伏击海盗隐舰售金",326451231,326460104,[[1,326451231,326451231,"接舰表决劫海盗"],[2,326451231,326460104,"轮岗定翼穿虫洞"],[3,326460104,326460104,"伏击双舰取补给"],[4,326460104,326460104,"暗置灭神重创紫火"],[5,326460104,326460104,"问俘择路售残舰"],[6,326460104,326460104,"荒星入市待评舰"],[7,326460104,326460104,"遇暗精灵止旧怒"],[8,326460104,326460104,"卖舰换金拒奴贩"]]],["天翼初航篇·第二幕 暗探无功归校争额",326460104,326460114,[[1,326460104,326460104,"说族恨请告外婆"],[2,326460104,326460104,"探矿无获及时止"],[3,326460104,326460104,"留针效忠隐舰返"],[4,326460110,326460110,"返校接下争额赛"],[5,326460110,326460110,"六年级重争旧誉"],[6,326460110,326460110,"银门探望再授艺"],[7,326460111,326460111,"唐门核战续军资"],[8,326460111,326460114,"分兵护送暗排阵"]]],["天翼初航篇·第三幕 逐场争锋八比一定",326460114,326460117,[[1,326460114,326460114,"接续神光破反伤"],[2,326460114,326460114,"玉化首箭启二战"],[3,326460114,326460114,"精灵体破玉域"],[4,326460114,326460114,"瞬移毁王犹认负"],[5,326460114,326460114,"看台暗议保星班"],[6,326460114,326460114,"悲喜双剑断蓝草"],[7,326460114,326460114,"龙变胜剑闻声醒"],[8,326460114,326460114,"七人合力定八比一"],[9,326460114,326460117,"问弹备航赴森罗"],[10,326460114,326460114,"七人暗列备选席"],[11,326460114,326460114,"象拳陪练盼内院"]]],["森罗星篇·第一幕 赴森罗双泉识祖缘",326460117,326460122,[[1,326460117,326460121,"抵森罗约试斗兽"],[2,326460121,326460121,"大师兄引见责任"],[3,326460121,326460121,"两掷真戟过杀试"],[4,326460121,326460121,"还环获认入双泉"],[5,326460121,326460121,"双草惊动旧兽王"],[6,326460121,326460121,"约留一月炼金身"],[7,326460122,326460122,"变阵让三人试单"]]],["森罗星篇·第二幕 五人轮战全胜主场",326460123,326460123,[[1,326460123,326460123,"血脉护众迎主场"],[2,326460123,326460123,"四元风暴胜猛犸"],[3,326460123,326460123,"双王认血愿护孙"],[4,326460123,326460123,"诱掌自伤巧败八环"],[5,326460123,326460123,"玉凰净影收第三胜"],[6,326460123,326460123,"麒麟借箭定五比零"],[7,326460123,326460123,"末位担压排斗兽"]]],["森罗星篇·第三幕 斗兽接力末关压轴",326460124,326460124,[[1,326460124,326460124,"闭目辨豹借重刺熊"],[2,326460124,326460124,"锁空破猿双身"],[3,326460124,326460124,"燃甲斩火取四胜"],[4,326460124,326460124,"擒翠翻龙吓青鸟"],[5,326460124,326460124,"狮虎问灵补关退钱"],[6,326460124,326460124,"封魔连射麒麟接八"],[7,326460124,326460124,"狐退鼠伤秀愧交棒"],[8,326460124,326460124,"念翡翠恩让关换将"]]],["森罗星篇·第四幕 龙威破纪录骨洞择伴",326460124,326460124,[[1,326460124,326460124,"龙威退赤破纪录"],[2,326460124,326460124,"六友获骨钱亦留修"],[3,326460124,326460124,"入洞闻骨帝再现"],[4,326460124,326460124,"名灵择骨六友强身"],[5,326460124,326460124,"错信圣龙误融头骨"],[6,326460124,326460124,"旧仆认主讲神灾"],[7,326460124,326460124,"耗血脱骨缔主契"],[8,326460124,326460124,"庆功知备选分工"]]],["森罗星篇·第五幕 树精催药双泉炼身",326460125,326480225,[[1,326460125,326460125,"三滴树精开新望"],[2,326460125,326460125,"三滴凝气催生果"],[3,326460125,326460204,"冰火十一日淬身"],[4,326460204,326460209,"育药换修定新约"],[5,326460209,326460218,"神拳双示习全身力"],[6,326460219,326460223,"返校闻限卸重压"],[7,326460226,326480225,"稳任铸甲共赴毕业"]]],["生命学派篇·第一幕 长修将毕各家藏忧",326460304,326490303,[[1,326460304,326490303,"三年融合练成雨魔"],[2,326470219,326470318,"劝另择伴惹月冷"],[3,326470304,326470304,"师长见证郑杉成婚"],[4,326470317,326480316,"母病严令先毕学"],[5,326470627,326470627,"双神清雾空返失因"],[6,326480211,326480211,"红洞遭袭一死一伤"],[7,326480216,326480216,"混石拍回星耀宝"],[8,326480225,326480225,"姐担主心辉择男"],[9,326480225,326480225,"众徽反哺班长路"],[10,326480225,326480225,"束暴学弟闻龙源疑"]]],["生命学派篇·第二幕 三草护关五红成核",326480304,326480312,[[1,326480304,326480304,"毕锻倾资备五环"],[2,326480304,326480304,"海阁特批三大仙草"],[3,326480304,326480304,"十年求谅未得回声"],[4,326480305,326480309,"航中知守源接金王"],[5,326480305,326480305,"秘研将成筹远测"],[6,326480309,326480312,"仙草护撞五环生核"],[7,326480312,326480312,"幻黑护秘别双泉"]]],["生命学派篇·第三幕 生态舰认主守底牌",326480312,326480316,[[1,326480312,326480312,"山腹揭生态舰密"],[2,326480312,326480312,"翠舰认主双撞试能"],[3,326480312,326480316,"归航知快守舰底牌"],[4,326480312,326480312,"护轩定攻库闻敌谋"],[5,326480312,326480312,"双战止手钱忧迟破"],[6,326480316,326480316,"双师同约盼新教"],[7,326480316,326480316,"独显金环知同光"],[8,326480316,326480316,"延演一周许新歌"]]],["生命学派篇·第四幕 新甲传情共担母病",326480316,326480316,[[1,326480316,326480316,"双龙新甲互名传情"],[2,326480316,326480316,"餐后论责梦琴离席"],[3,326480316,326480316,"追问隐忧抱泪入门"],[4,326480316,326480316,"共担病痛定情约"],[5,326480316,326480316,"借神精华议救母"]]],["生命学派篇·第五幕 火助魂锻旧情复动",326480318,326480320,[[1,326480318,326480318,"两师相见触旧影"],[2,326480318,326480318,"借火通灵首成魂锻"],[3,326480318,326480318,"晚谈血脉试问亲缘"],[4,326480319,326480320,"留独处邀约续双授"],[5,326480319,326480319,"临别索号落笔新歌"],[6,326480320,326480320,"元龙新招受控拆解"],[7,326480320,326480320,"争取毕业考公平"],[8,326480320,326480320,"以入渊求一次原谅"],[9,326480320,326480320,"拒抹果记劝入圣渊"]]],["生命学派篇·第六幕 星战预练巡演寻忆",326480321,326480403,[[1,326480321,326480321,"金遁潜舰借炮反杀"],[2,326480321,326480321,"受命独入高级灵台"],[3,326480325,326480325,"后台忍痛暂止巡演"],[4,326480327,326480327,"三曲寻忆双触心痛"],[5,326480327,326480327,"探忆受伤抱息痛潮"],[6,326480403,326480403,"一滴本源补母命缺"]]],["生命学派篇·第七幕 高级灵台风暴破甲",326480404,326480404,[[1,326480404,326480404,"幻貌持函赴高级台"],[2,326480404,326480404,"幻环过检接入森境"],[3,326480404,326480404,"信息掩护遭神识反攻"],[4,326480404,326480404,"辨镜像试树寻仙源"],[5,326480404,326480404,"杀蝎导能滋长龙核"],[6,326480404,326480404,"四色风暴破三甲"],[7,326480404,326480404,"带创出舱悔争猎场"]]],["生命学派篇·第八幕 逃涡脱塔备考全班",326480404,326480606,[[1,326480404,326480404,"弃涡远遁幻鸟救险"],[2,326480404,326480404,"听蓝鸟血源惊未爆"],[3,326480404,326480404,"巨涡爆裂伤透本体"],[4,326480404,326480404,"借救护出塔再脱身"],[5,326480404,326480407,"湖养三日知毁灵台"],[6,326480407,326480606,"凝心备考留全员路"]]],["生命学派篇·第九幕 毕业夺舰天翼显威",326480607,326480608,[[1,326480607,326480607,"谢师启考撞夺首舰"],[2,326480607,326480607,"冰封诈俘里应夺舰"],[3,326480607,326480607,"借星宫伏击满十舰"],[4,326480607,326480607,"拒露身份约后续合作"],[5,326480608,326480608,"十二翼引雷先破侦"],[6,326480608,326480608,"变甲藏陨联破六舰"],[7,326480608,326480608,"提前过关归舰受嘱"]]],["生命学派篇·第十幕 圣渊认子隐情渐释",326480608,326480611,[[1,326480608,326480610,"拦入险渊破镜认子"],[2,326480610,326480611,"吸本源催简考放行"],[3,326480611,326480611,"全队出渊各藏心波"],[4,326480611,326480611,"问幻求真亲父现身"],[5,326480611,326480611,"留伴解泪各守新缘"]]],["神王核心篇·第一幕 返龙源星深探灰雾",326480612,326480718,[[1,326480612,326480612,"听家变筛五级任务"],[2,326480619,326480623,"投票龙源倾班资备考"],[3,326480619,326480718,"争两强归属转拉子"],[4,326480624,326480627,"汪护返星小宝苏醒"],[5,326480627,326480627,"问灰雾禁用反物质"],[6,326480627,326480629,"三日清龙调虎积功"],[7,326480630,326480630,"隐机探雾遇磁退航"],[8,326480630,326480630,"金遁测敌惊群龙伏"],[9,326480630,326480630,"窥造龙流水线撤报"]]],["神王核心篇·第二幕 神识锁舰娜娜护生",326480630,326480704,[[1,326480630,326480630,"查晶触神识全队禁"],[2,326480630,326480630,"天龙压境一拳碎甲"],[3,326480630,326480630,"九彩破锁接舰远逃"],[4,326480630,326480630,"归舰隔语疑母子"],[5,326480630,326480630,"断翼甩舰坠入恒星"],[6,326480630,326480704,"抵卫星报险返母星"]]],["神王核心篇·第三幕 四方争援再赴恒星",326480704,326480712,[[1,326480704,326480704,"问讯受阻金环带离"],[2,326480704,326480704,"寻牵引科技求母舰"],[3,326480704,326480704,"借殿属说辞争救援"],[4,326480704,326480704,"亮五红环许下三事"],[5,326480704,326480704,"访宿摘帽诉万年爱"],[6,326480704,326480705,"诸方共争获准救援"],[7,326480706,326480712,"乘快舰候第七舰队"]]],["神王核心篇·第四幕 三探火海救回银蛋",326480712,326480712,[[1,326480712,326480712,"登母舰定分层接应"],[2,326480712,326480712,"两探无踪耗尽心神"],[3,326480712,326480712,"末探落空争十分钟"],[4,326480712,326480712,"破十七封银枪镇心"],[5,326480712,326480712,"隔音揭金银龙身份"],[6,326480712,326480712,"深入火海救出银蛋"],[7,326480712,326480712,"银蛋镇住封印恶念"]]],["神王核心篇·第五幕 大悲定志归家认养恩",326480712,326480911,[[1,326480712,326480713,"大悲大喜悟精神门"],[2,326480712,326480713,"封锁神迹追查亲缘"],[3,326480712,326480911,"滤晶藏识暗备反制"],[4,326480713,326480716,"护送返星再立强志"],[5,326480716,326480716,"赠金枪解两亲心结"],[6,326480716,326480716,"问出蛋生惧失亲子"],[7,326480716,326480718,"归家认养恩听身世"],[8,326480718,326480813,"陪亲度假迁居湖畔"]]],["神王核心篇·第六幕 全班录内院独闯血门",326480813,326480814,[[1,326480813,326480813,"全班录内院先赴军"],[2,326480813,326480813,"探父未唤听丁认亲"],[3,326480813,326480813,"入禁库讨得三神怒"],[4,326480814,326480814,"血门独试斩断依赖"],[5,326480814,326480814,"刀筝显技惊内院师"],[6,326480814,326480814,"凝时凋零首破人海"],[7,326480814,326480814,"魂灵护心各破群敌"]]],["神王核心篇·第七幕 血海试炼父枪认亲",326480814,326480820,[[1,326480814,326480814,"血海献祭首过三关"],[2,326480814,326480814,"试怒破甲再戟穿敌"],[3,326480814,326480814,"受训知短全班证志"],[4,326480814,326480814,"枪中留言认父诉爱"],[5,326480814,326480820,"承千夫一周融双脉"],[6,326480814,326480814,"重感子孙调神界归"]]],["第七舰队篇·第一幕 授衔远航全翼入军",326480820,326480911,[[1,326480820,326480820,"授少将率全班登舰"],[2,326480820,326480820,"送翼入军各怀打算"],[3,326480820,326480909,"长航练枪抵七舰队"],[4,326480904,326480904,"一剑问神全身退回"],[5,326480909,326480909,"述职分五组赴龙三"],[6,326480909,326480909,"入训重逢天罗故人"],[7,326480909,326480909,"双考速胜撤常规训"],[8,326480909,326480911,"入新居熟悉舰中城"]]],["第七舰队篇·第二幕 舰队对垒奉令自由侦",326480911,326480916,[[1,326480911,326480911,"领登陆令登记自舰"],[2,326480911,326480913,"随舰跳跃首见千舰"],[3,326480913,326480913,"假断能诱敌雷火反杀"],[4,326480913,326480913,"天马拦龙收权撤军"],[5,326480913,326480913,"忧子留母舰议军途"],[6,326480913,326480914,"领自由侦令隐舰出征"],[7,326480914,326480914,"幻舰诱火双弹灭四舰"],[8,326480914,326480916,"瞒目标定偷晶四人组"]]],["第七舰队篇·第三幕 潜入矿星盗走空之虫",326480916,326480916,[[1,326480916,326480916,"投雷调舰反侧潜星"],[2,326480916,326480916,"借车入罩金遁觅厂"],[3,326480916,326480916,"随魔银车下钻道"],[4,326480916,326480916,"随钻车见银洞源池"],[5,326480916,326480916,"认旧虫留幻带走源头"],[6,326480916,326480916,"误认残舰怒爆晶池"],[7,326480916,326480916,"报毁源获令全不认"]]],["第七舰队篇·第四幕 初潜天龙赌石立身份",326480916,326480918,[[1,326480916,326480918,"全翼潜主星试龙威"],[2,326480918,326480918,"偷史书读双星旧变"],[3,326480918,326480918,"灵锻引商订独家暗控"],[4,326480918,326480918,"两轮押宝揭铅中钛"],[5,326480918,326480918,"龙身压场拒杀收百万"],[6,326480918,326480918,"赴金厢显双属换礼"],[7,326480918,326480918,"编野龙旧梦获招揽"]]],["第七舰队篇·第五幕 拍晶探库嫁祸脱身",326480918,326480922,[[1,326480918,326480918,"两亿竞晶逼出御空"],[2,326480918,326480918,"金遁探库触警前止"],[3,326480918,326480919,"控制旁证收身份拍品"],[4,326480919,326480919,"独赴首都放虫嫁祸"],[5,326480920,326480920,"落皇家身份买书离城"],[6,326480920,326480922,"隐返舰队藏虫报爆"]]],["潜龙双姝篇·第一幕 归院交晶洗礼破六",326480924,326480930,[[1,326480924,326480930,"潜伏获准返校入城"],[2,326480930,326480930,"列席详报交晶换奖"],[3,326480930,326480930,"银蛋前会父定新路"],[4,326480930,326480930,"受领树屋候友择宝"],[5,326480930,326480930,"生命洗礼化龙破六"],[6,326480930,326480930,"湖畔限耗婉辞掌阁"],[7,326480930,326480930,"交虫托父稳七圣渊"]]],["潜龙双姝篇·第二幕 搬灵获准神雷初成",326480930,326481007,[[1,326480930,326480930,"收熔炉血威聚伙伴"],[2,326480930,326480930,"仙地显枪引平契"],[3,326480930,326480930,"宝议搬灵惊动阁员"],[4,326480930,326480930,"唐归主位议准搬灵"],[5,326480930,326480930,"四元入体初成神雷"],[6,326480930,326481001,"两日淬雷悟冒险稳健"],[7,326481001,326481007,"载四十五灵归军炼雷"]]],["潜龙双姝篇·第三幕 殊功授勋再潜天龙",326481007,326481009,[[1,326481007,326481007,"藏灵入环重返龙三"],[2,326481007,326481007,"立殊功晋八级斗天"],[3,326481007,326481007,"提三要求换潜伏支援"],[4,326481007,326481007,"空间小试商议伴龙"],[5,326481007,326481007,"母舰授勋落实三请"],[6,326481007,326481007,"全班誓同进退分果"],[7,326481007,326481009,"重返天龙烙印散灵"]]],["潜龙双姝篇·第四幕 皇家认女暗咒锁身",326481009,326481020,[[1,326481009,326481009,"午宴饮汁稳野龙身份"],[2,326481009,326481009,"龙厅初灌换认义女"],[3,326481009,326481009,"改认亲女暗锁龙力"],[4,326481009,326481009,"查血留咒另择身份"],[5,326481009,326481020,"静候魔醒设店藏身"],[6,326481020,326481020,"魔后全融秀晋八环"],[7,326481020,326481020,"坦白鲨身释报恩心"]]],["潜龙双姝篇·第五幕 金龙公主获骑士保",326481020,326481025,[[1,326481020,326481020,"化姐名蓝金龙入城"],[2,326481020,326481020,"淡龙力尽吸效仍微"],[3,326481020,326481020,"问骑释疑反引险关"],[4,326481020,326481020,"议留两人先撤同伴"],[5,326481020,326481020,"夜送群灵托别共备险"],[6,326481020,326481022,"候三日双验获龙骑保"],[7,326481022,326481022,"定骑座受法服龙果"],[8,326481022,326481025,"果炼先成接回伙伴"]]],["潜龙双姝篇·第六幕 同伴炼血全翼淬体",326481025,326490103,[[1,326481025,326481025,"钱试燃血失败思变"],[2,326481028,326481028,"诱龙吞血两女初炼"],[3,326481028,326481028,"访养母低首谢抚育"],[4,326481029,326481029,"允追蓝催长子练功"],[5,326481029,326481029,"真燃龙血五秒断炼"],[6,326481029,326481104,"接全天翼配植共修"],[7,326481104,326481104,"洞擒幼龙炼血惊来客"],[8,326481104,326481104,"三女拦父龙治伤断爆"],[9,326481104,326481104,"吞父龙全身淬血破境"],[10,326481104,326490103,"沉修两月送尸报功"]]],["升龙逐魁篇·第一幕 神甲龙枪共赴升龙",326490103,326490124,[[1,326490103,326490103,"受神龙甲枪闻赛制"],[2,326490103,326490103,"辨双枪知龙神肋骨"],[3,326490122,326490122,"赴夜宴套讯备启程"],[4,326490123,326490123,"四龙牵辇初见升台"],[5,326490123,326490123,"借御空居区刻退路"],[6,326490123,326490123,"拦翡翠龙扫街疗伤"],[7,326490124,326490124,"赛前遇挑衅识强敌"]]],["升龙逐魁篇·第二幕 双吼夺首先凝神识",326490124,326490124,[[1,326490124,326490124,"千龙升空拍落张梁"],[2,326490124,326490124,"两次龙吼夺升龙首"],[3,326490124,326490124,"龙神回眸激发七彩"],[4,326490124,326490124,"获准争界初凝神识"],[5,326490124,326490124,"改独自冒险为同行"],[6,326490124,326490124,"皇家父子重资留蓝"]]],["升龙逐魁篇·第三幕 认主晋位三胜入围",326490125,326490130,[[1,326490125,326490125,"严程认主立晋中位"],[2,326490125,326490125,"秀首胜后暂歇猎龙"],[3,326490126,326490126,"柱力入拳险杀象龙"],[4,326490126,326490126,"暗冰破圣光再留命"],[5,326490126,326490126,"分升台龙气淬五友"],[6,326490127,326490130,"三胜晋循环闭关候讯"]]],["升龙逐魁篇·第四幕 血契换髓炼体候赛",326490130,326490201,[[1,326490130,326490130,"血签千年换晶髓"],[2,326490130,326490131,"滤晶护秀首次练髓"],[3,326490131,326490131,"三用龙髓加固雷淬"],[4,326490131,326490131,"同组调序约共入界"],[5,326490201,326490201,"罗镧聚神气赠龙液"]]],["升龙逐魁篇·第五幕 循环初战仙气润众",326490201,326490201,[[1,326490201,326490201,"双骑并柱开启循环"],[2,326490201,326490201,"龙神震折影龙一翼"],[3,326490201,326490201,"秀避强敌保全首日"],[4,326490201,326490201,"双人凝液压住争气"],[5,326490201,326490201,"仙气洗七友片刻耗液"],[6,326490201,326490201,"仙灵润枯树再生机"]]],["升龙逐魁篇·第六幕 龙枪杀敌双姝连胜",326490202,326490206,[[1,326490202,326490202,"枪震贯脑杀韶秀"],[2,326490202,326490203,"树下两日遍淬全班"],[3,326490202,326490202,"皇求罗镧保蓝资格"],[4,326490203,326490203,"警告留蓝逐怯战者"],[5,326490203,326490205,"皇督长子勤修求好感"],[6,326490204,326490204,"破土壁再假震逼降"],[7,326490204,326490204,"循恶龙名单再猎三头"],[8,326490204,326490204,"夜谈群神与无战占星"],[9,326490205,326490205,"双震设伏重创五彩龙"],[10,326490205,326490205,"深渊控斧胜铁背狂龙"],[11,326490205,326490206,"疗肩凝精神备战强敌"]]],["升龙逐魁篇·第七幕 六翼血战圣台赐彩",326490206,326490214,[[1,326490206,326490206,"探九彩柱迎四骑观战"],[2,326490206,326490206,"四骑密议核心共鸣"],[3,326490206,326490206,"浴血连撞硬撼六翼"],[4,326490206,326490206,"幻龙卸力镇狱反胜"],[5,326490206,326490206,"血引柱能四骑守进化"],[6,326490206,326490206,"归屋解释显脉布局"],[7,326490206,326490206,"龙神灌体后再启二淬"],[8,326490207,326490209,"末轮让秀三人携手出线"],[9,326490210,326490214,"五日积修换甲秀九环"]]],["升龙逐魁篇·第八幕 组合决赛携手入八",326490215,326490216,[[1,326490215,326490215,"七骑混签组合不得空"],[2,326490215,326490215,"观木克光再见火王刀"],[3,326490215,326490215,"借夫妻云雷淬身反胜"],[4,326490215,326490215,"饱吸七骑再淬全班"],[5,326490216,326490216,"天魔舞破空甲悟灵域"],[6,326490216,326490216,"领八强龙髓约海神缘"]]],["升龙逐魁篇·第九幕 晶骨双奖诸骑议血",326490217,326490219,[[1,326490217,326490217,"剥离厚土双震入四"],[2,326490217,326490217,"见彩威黄急试柱"],[3,326490217,326490218,"晶骨双奖挺进最终战"],[4,326490217,326490219,"骑会争先改共同试血"]]],["升龙逐魁篇·第十幕 燃血苦战瞬移夺魁",326490220,326490302,[[1,326490220,326490220,"十八骑见赌婚与认主"],[2,326490220,326490220,"返火神刀雷拳穿背"],[3,326490220,326490220,"燃血耗尽瞬移夺龙魁"],[4,326490220,326490220,"伤后急返丰隆避锋芒"],[5,326490221,326490221,"认女装急封决赛影像"],[6,326490221,326490221,"借闭关名义集众返航"],[7,326490221,326490221,"十八同滴龙血获四色"],[8,326490221,326490223,"返舰途中议矿材分配"],[9,326490221,326490221,"蓝海顺势认领双龙"],[10,326490222,326490222,"齐天龙败后重蓄"],[11,326490223,326490223,"交全情报请假求实职"],[12,326490224,326490302,"战列编队护送返母星"]]],["内院七怪篇·第一幕 重奖定席植物归乡",326490225,326490302,[[1,326490225,326490225,"淬髓整合终越九环"],[2,326490301,326490301,"累功议重奖暗定后继"],[3,326490301,326490301,"龙情震联邦倾资强者"],[4,326490302,326490302,"植物归乡生命反哺成"],[5,326490302,326490302,"向阁中汇报潜伏成效"],[6,326490302,326490302,"尊子志阁会同允潜伏"],[7,326490302,326490302,"允换鹏舰拓保命支援"],[8,326490302,326490302,"十红徽伴七怪正授"]]],["内院七怪篇·第二幕 亲子团聚彩链赠儿",326490302,326490304,[[1,326490302,326490302,"抱银蛋呼母再拥父"],[2,326490302,326490302,"父析龙墓与成神之机"],[3,326490302,326490302,"父赠彩链唤龙界之门"],[4,326490303,326490303,"认两双亲仍不疏离"],[5,326490304,326490304,"失意候选仍接主持"],[6,326490304,326490304,"七怪叠掌共担挑战"],[7,326490304,326490304,"拥抱里仍守旧情"]]],["内院七怪篇·第三幕 湖上留灯旧情互答",326490304,326490304,[[1,326490304,326490304,"湖上留灯各展心意"],[2,326490304,326490304,"伪装试诺破旧心结"],[3,326490304,326490304,"刀筝交锋被队长叫停"],[4,326490304,326490304,"一盏灯回应多年守护"],[5,326490304,326490304,"坦言未忘等来旧爱"],[6,326490304,326490304,"龙吼回应昊天锤挑战"],[7,326490304,326490304,"湖上拥吻得双亲祝福"]]],["内院七怪篇·第四幕 银龙苏醒万年相逢",326490304,326490304,[[1,326490304,326490304,"银龙破壳回馈古树"],[2,326490304,326490304,"双超神迫塔主改争"],[3,326490304,326490304,"万年重逢却遭一掌"],[4,326490304,326490304,"戒指引痛决定重追"],[5,326490304,326490304,"六年注视换来初回应"],[6,326490304,326490304,"集体灭灯拒绝多情客"],[7,326490304,326490304,"公开告白揭痛遭拒"],[8,326490304,326490304,"劝止追赶另留转机"]]],["内院七怪篇·第五幕 七怪正名轮战内院",326490304,326490304,[[1,326490304,326490304,"七怪正名接受唯一挑战"],[2,326490304,326490304,"六人轮战梦琴守后勤"],[3,326490304,326490304,"比蒙军团撕碎雨魔"],[4,326490304,326490304,"紫晶停爪换两人同退"],[5,326490304,326490304,"紫借召唤添返程坐标"],[6,326490304,326490304,"舍身光刺穿甲伤大师姐"],[7,326490304,326490304,"冰龙双环互救判平"]]],["内院七怪篇·第六幕 箭斩红莲渡劫成神",326490304,326490304,[[1,326490304,326490304,"精灵王借形破万流"],[2,326490304,326490304,"红莲连破精灵攻势"],[3,326490304,326490304,"逆转决死箭换来真言"],[4,326490304,326490304,"天干神针反逼红莲"],[5,326490304,326490304,"天地斩劈莲引出升华"],[6,326490304,326490304,"七色裂桥仍渡劫成神"],[7,326490304,326490304,"见证成神放下称号执念"]]],["内院七怪篇·第七幕 平剑定号亲情相守",326490304,326490305,[[1,326490304,326490304,"红莲判平剑神自退竞争"],[2,326490304,326490304,"神雷撼剑平手定七怪"],[3,326490304,326490304,"林荫同行学会回应"],[4,326490304,326490304,"引伤求近仍须等真心"],[5,326490304,326490304,"向母讲救援与潜伏"],[6,326490304,326490304,"龙核诱动却暂封存"],[7,326490304,326490305,"三餐照护渐开距离"]]],["龙厅雷淬篇·第一幕 双亲护雷接收银鹏",326490305,326490308,[[1,326490305,326490305,"短现七彩再催骑士血"],[2,326490305,326490305,"备器挑金再陪养亲"],[3,326490305,326490305,"接监管令又被嘱拉拢"],[4,326490306,326490306,"七小时出星接银鹏"],[5,326490306,326490306,"兽神献蜕专为小主人"],[6,326490306,326490306,"双重雷劫迫提前试炼"],[7,326490306,326490308,"双亲护持初炼光暗雷"]]],["龙厅雷淬篇·第二幕 独线报军带监潜星",326490308,326490310,[[1,326490308,326490308,"回舰独线直报司令"],[2,326490308,326490308,"九级身份伴机甲重奖"],[3,326490308,326490308,"只一监军定为辉小姑"],[4,326490308,326490310,"带监军再潜天龙星"],[5,326490310,326490310,"暗号验家重布城内外"],[6,326490310,326490310,"闭关掩护中减量淬雷"]]],["龙厅雷淬篇·第三幕 首座召见七彩择主",326490312,326490312,[[1,326490312,326490312,"出关接到首座召令"],[2,326490312,326490312,"问清天龙两会分工"],[3,326490312,326490312,"双龙应召入四色龙雾"],[4,326490312,326490312,"试血只认七彩来主"],[5,326490312,326490312,"罗镧劝厚积再成神"],[6,326490312,326490312,"三徽到手兼藏疑虑"]]],["龙厅雷淬篇·第四幕 龙厅潮涌帝天识墓",326490313,326490725,[[1,326490313,326490313,"宇宙石牵线启龙厅"],[2,326490313,326490313,"群龙力潮几冲破厅"],[3,326490313,326490313,"银鹏独处仍忧儿安危"],[4,326490313,326490313,"帝天辨认龙墓归处"],[5,326490313,326490725,"输龙力助全班淬体"],[6,326490313,326490703,"两轮光暗淬遍全身"],[7,326490313,326490725,"光军定期回舰通报"]]],["龙厅雷淬篇·第五幕 光暗淬体磨应变鳞",326490408,326490725,[[1,326490408,326490408,"打通右臂试出光暗雷"],[2,326490704,326490704,"十秒合雷试出新力"],[3,326490704,326490725,"外雷淬体磨出应变鳞"],[4,326490720,326490720,"神魔王应邀支持统一"],[5,326490724,326490724,"阿宝苏醒恢复神级"],[6,326490724,326490724,"空源承诺换御空支持"]]],["天马会盟篇·第一幕 龙舍遇天养跨门赴会",326490725,326490726,[[1,326490725,326490725,"龙车启程去赴星会"],[2,326490725,326490726,"抵公馆入住龙舍"],[3,326490726,326490726,"天养湖边识破男身"],[4,326490726,326490726,"龙马通道送使团"],[5,326490726,326490726,"天马首座化身迎宾"],[6,326490726,326490726,"宴前探知联研议题"],[7,326490726,326490726,"龙骑暗许引战取晶"]]],["天马会盟篇·第二幕 招亲开擂双姝连胜",326490727,326490727,[[1,326490727,326490727,"金龙公主当众招亲"],[2,326490727,326490727,"邓煦瞳亮四翼守擂"],[3,326490727,326490727,"蓝徒手碎剑开胜"],[4,326490727,326490727,"光暗神雷破橡皮身"],[5,326490727,326490727,"秀秀天魔吞噬破双刀"],[6,326490727,326490727,"空间封锁逼敌落擂"],[7,326490727,326490727,"孤注一掷炸毁魔核"],[8,326490727,326490727,"次座镇怒续开擂战"]]],["天马会盟篇·第三幕 神魔苦斗创毁入身",326490727,326490727,[[1,326490727,326490727,"龙爪爆首再杀神魔"],[2,326490727,326490727,"连场血战拒绝求娶"],[3,326490727,326490727,"自爆逼伤神识抢位"],[4,326490727,326490727,"双重定身反噬魔相"],[5,326490727,326490727,"毁灭入体幻象退敌"],[6,326490727,326490727,"一枚晶石平复毁灭"],[7,326490727,326490727,"创毁隔膜储丹田"]]],["天马会盟篇·第四幕 议政合盟擂战未休",326490727,326490728,[[1,326490727,326490727,"示弱入会静听各族"],[2,326490727,326490727,"首座提联邦神魔杀异议"],[3,326490727,326490727,"神秘传声五族结盟"],[4,326490727,326490728,"闭口归房炼创毁"],[5,326490727,326490727,"潜鲨重联母上定夺舍"],[6,326490728,326490728,"合技变招压退六翼"],[7,326490728,326490728,"九战全胜再收三十晶"]]],["天马会盟篇·第五幕 雷退神魔拒绝求婚",326490728,326490729,[[1,326490728,326490728,"蓝接擂连破两族"],[2,326490728,326490728,"四色雷出神魔退擂"],[3,326490728,326490728,"李亮身份求婚被拒"],[4,326490728,326490728,"双星定下研造基地"],[5,326490728,326490728,"蓝报求婚获次座指点"],[6,326490728,326490729,"神秘声音净化两力"],[7,326490729,326490729,"守满三日收六十余晶"]]],["天马会盟篇·第六幕 深红临会联邦成立",326490729,326490729,[[1,326490729,326490729,"天马骑士压场议政"],[2,326490729,326490729,"深红之母打断表决"],[3,326490729,326490729,"举手通过龙马联邦"],[4,326490729,326490729,"龙天养自陈双星本源"],[5,326490729,326490729,"天养与轩宇约共升维"],[6,326490729,326490729,"双首座拒让双星"]]],["天马会盟篇·第七幕 私信出星百日压境",326490730,326491116,[[1,326490730,326490730,"回天龙留精舍候突破"],[2,326490730,326490730,"晶石闪讯送出密笺"],[3,326490730,326490730,"雨格转信光军上报"],[4,326490730,326490809,"十一日炼成创毁球"],[5,326490809,326491116,"精舍百日双双压境"],[6,326491026,326491026,"幽灵舰队袭基地败"]]],["龙神之路篇·第一幕 七彩劫起帝天献祭",326491116,326491116,[[1,326491116,326491116,"突来雷劫移升龙台"],[2,326491116,326491116,"钟离台引来七彩雷"],[3,326491116,326491116,"父母遥望九彩龙影"],[4,326491116,326491116,"双龙撕裂再合七彩"],[5,326491116,326491116,"帝天献祭挡首九彩"],[6,326491116,326491116,"次座当众力保蓝"],[7,326491116,326491116,"九雷炼躯真成神"]]],["龙神之路篇·第二幕 十年约定双龙成神",326491116,326491123,[[1,326491116,326491116,"罗镧坦陈龙族寿限"],[2,326491116,326491116,"首座应允十年之约"],[3,326491116,326491116,"次座说明深红战因"],[4,326491116,326491123,"传诺安秀感悟龙核"],[5,326491123,326491123,"十二晶助秀备劫"],[6,326491123,326491123,"龙髓入掌识柱中秘"],[7,326491123,326491123,"秀吞雷重聚天蓝身"],[8,326491123,326491123,"深红母子残识相见"]]],["龙神之路篇·第三幕 返城助友再获界令",326491126,326491202,[[1,326491126,326491126,"秀醒后轩归丰隆"],[2,326491126,326491126,"天翼闻败报知轩成神"],[3,326491126,326491126,"七彩神雷淬炼天翼"],[4,326491126,326491126,"轩托防深红再返城"],[5,326491129,326491129,"罗镧传令入龙界"],[6,326491129,326491129,"送植物归舰交五晶"],[7,326491202,326491202,"秀醒凝出天蓝晶"],[8,326491202,326491202,"冰噬试探七彩龙罡"]]],["龙神之路篇·第四幕 龙骨问志得力归来",326491202,326491207,[[1,326491202,326491202,"领御龙术踏入龙界"],[2,326491202,326491204,"泪滴融脉遇红发女子"],[3,326491204,326491204,"龙神骨前表明己志"],[4,326491204,326491204,"巨骨击退暗赠龙力"],[5,326491204,326491204,"龙神核心忽动再静"],[6,326491207,326491207,"七日期满返升龙台"],[7,326491207,326491207,"幻身守舍本体返丰隆"],[8,326491207,326491207,"会务上门告知拍卖"]]],["龙神之路篇·第五幕 领军制案神甲成器",326491207,326491211,[[1,326491207,326491208,"丰隆资助战前置甲"],[2,326491209,326491209,"会中献策领蓝海军"],[3,326491209,326491211,"写成十二种作战预案"],[4,326491211,326491211,"总商会试掌议定双甲"],[5,326491211,326491211,"七类龙王骨合为一甲"],[6,326491211,326491211,"七彩神龙甲渡劫成器"],[7,326491211,326491211,"三类龙骨铸天蓝神甲"],[8,326491211,326491211,"以助修抵债议收费"]]],["龙神之路篇·第六幕 助老返青张认干女",326491211,326491223,[[1,326491211,326491213,"谋蓝海藏队战案获准"],[2,326491212,326491212,"候携新活性唤三老"],[3,326491213,326491213,"十晶开领域助四老龙"],[4,326491213,326491213,"九彩龙爪使张返青春"],[5,326491213,326491222,"守舍修炼反复完善战案"],[6,326491220,326491220,"母劝缓吞血改用联姻"],[7,326491223,326491223,"张当众认蓝为干女"],[8,326491223,326491223,"愿赠精血试探护身"]]],["龙马竞宝篇·第一幕 龙蛋精金竞得神剑",326491223,326491224,[[1,326491223,326491223,"龙蛋开场首座许换舰"],[2,326491223,326491223,"神识购精金获赠巨款"],[3,326491223,326491223,"抬晶价诱天和入局"],[4,326491224,326491224,"十六万得冰封神剑"],[5,326491224,326491224,"天马赠下首座守护"],[6,326491224,326491224,"冷拒相让拍千套战甲"],[7,326491224,326491224,"为钱竞得天神之眼"],[8,326491224,326491224,"现钱竞甲天和终退"],[9,326491224,326491224,"识阴阳底价收神牌"]]],["龙马竞宝篇·第二幕 神器落定暗议护身",326491224,326491227,[[1,326491224,326491224,"弃高价龙枪得锋神手"],[2,326491224,326491224,"天和重金夺渡劫罩"],[3,326491224,326491224,"天焚神杵归李梦龙"],[4,326491224,326491224,"龙宫宴被首座插话"],[5,326491224,326491225,"识首座心思仍留守"],[6,326491224,326491227,"护宝返星付矿交商路"]]],["龙马竞宝篇·第三幕 登临神果天养核竞拍",326491225,326491225,[[1,326491225,326491225,"罗先赠菊众骑跟送礼"],[2,326491225,326491225,"认雷之源底价收下"],[3,326491225,326491225,"电母拒毁灭蓝再捡漏"],[4,326491225,326491225,"两流星重价诱天和"],[5,326491225,326491225,"一枚登临果逼相再拍"],[6,326491225,326491225,"凤鸣稳神御空重金买"],[7,326491225,326491225,"第三核现天养私通"],[8,326491225,326491225,"天和亿价买核会终"],[9,326491225,326491225,"首座坦谈整合与人类"],[10,326491225,326491225,"核藏神识欲炸深红"]]],["龙马竞宝篇·第四幕 分宝聚友整装蓝海军",326491225,326491230,[[1,326491225,326491225,"归丰隆聚友听回讯"],[2,326491225,326491225,"列三种战局请联邦预备"],[3,326491225,326491225,"梦琴破冰接受神剑"],[4,326491225,326491225,"钱抢融天眼先成神识"],[5,326491225,326491225,"辉试锋芒雨暂缓接牌"],[6,326491225,326491225,"心声泄露钱闭门自处"],[7,326491225,326491225,"议先融空虫再掌雷电"],[8,326491225,326491226,"皇许补给次晨同阅军"],[9,326491226,326491226,"破舰入眼另组精锐"],[10,326491227,326491230,"新御空舰配千套战甲"]]],["天和烽火篇·第一幕 天和认局血域降星",326491230,326500103,[[1,326491230,326500103,"蓝海闪空五日会援军"],[2,326491230,326491230,"君臣疑核再迎五龙骑"],[3,326491230,326491230,"天和认局归盟令战备"],[4,326491230,326491230,"五骑护星炮网拒深红"],[5,326491230,326491230,"血柱落地五骑唤座龙"],[6,326491230,326491230,"破心灵囚黑皇仍不死"],[7,326491230,326491231,"巫师补阵再开全球盾"]]],["天和烽火篇·第二幕 四族整军待令潜侦",326500103,326500105,[[1,326500103,326500103,"钟命蓝临统四族援军"],[2,326500103,326500105,"编号练阵遣二太子督舰"],[3,326500105,326500105,"见深红降临援军待令"],[4,326500105,326500105,"记敌形轮休淬体待战"],[5,326500105,326500105,"龙髓助修刘锋受雷炼"],[6,326500105,326500105,"缓驶援军暂缓龙骑合契"],[7,326500105,326500105,"阁议龙枪克敌催造舰"],[8,326500105,326500105,"深红将计等机令增攻"]]],["天和烽火篇·第三幕 试枪破返援舰撞盾",326500106,326500110,[[1,326500106,326500108,"黑屏定隐路带太子侦星"],[2,326500108,326500108,"四舰获授谨试黄金枪"],[3,326500109,326500109,"九金顺融铸成无属甲"],[4,326500110,326500110,"假撤变巨梭撞碎天和盾"],[5,326500110,326500110,"援舰登陆交令钟志昌"],[6,326500110,326500110,"缺口救军暗试吞噬"],[7,326500110,326500110,"天和重炮逼出巨蜈蚣"]]],["天和烽火篇·第四幕 暗吸龙髓双亲护险",326500110,326500110,[[1,326500110,326500110,"幻身留队偷吸生龙髓"],[2,326500110,326500110,"偶吞巨虫惊域急撤身"],[3,326500110,326500110,"问髓明白借力限度"],[4,326500110,326500110,"收回天翼大鹏见双亲"],[5,326500110,326500110,"父谈旧敌支持险中进"],[6,326500110,326500110,"验髓获支持返星接劫"],[7,326500110,326500110,"雷光掩护雨格成神"]]],["天和烽火篇·第五幕 巨虫追战魅皇逼关",326500110,326500111,[[1,326500110,326500110,"两袭巨虫爆髓即遁"],[2,326500110,326500110,"魅皇压身破境获救"],[3,326500110,326500110,"忧神回归失言认旧忆"],[4,326500110,326500110,"留魅为线封核入胸"],[5,326500110,326500111,"藏真神待舰退地战起"],[6,326500110,326500110,"阁主启行再显大炮名"]]],["天和烽火篇·第六幕 地战守钱双友成神",326500111,326500112,[[1,326500111,326500111,"联炮守坡比蒙列阵"],[2,326500111,326500111,"钱磊硬扛天地劫成神"],[3,326500111,326500111,"魅皇接线掩住截流"],[4,326500111,326500111,"神吞加军团守钱为先"],[5,326500111,326500111,"五人连控击杀潜刺者"],[6,326500112,326500112,"后撤见巫师燃命清敌"],[7,326500112,326500112,"抢能助三杀肋骨救命"]]],["天和烽火篇·第七幕 主从定契援至域遁",326500112,326500112,[[1,326500112,326500112,"停战生疑请相问核心"],[2,326500112,326500112,"催援未果获令返舰"],[3,326500112,326500112,"平契难承转为主从"],[4,326500112,326500112,"双龙真神迎来总援"],[5,326500112,326500112,"联军到齐拒绝吞星约"],[6,326500112,326500112,"双首座升力敌域遁空"],[7,326500112,326500112,"还核让半舰急转回援"],[8,326500112,326500112,"借秀幻身潜库取宝"],[9,326500112,326500112,"重建刚起皇怒失珍藏"],[10,326500112,326500112,"献宝问策父命接全队"],[11,326500112,326500112,"骨甲金甲相融成六字"],[12,326500112,326500112,"四甲命名父已调三舰"]]],["天马血战篇·第一幕 天养守星七老赴死约",326500112,326500112,[[1,326500112,326500112,"天养创生撑罩挡梭撞"],[2,326500112,326500112,"七老聚首议守不解封"],[3,326500112,326500112,"拒以众生命换取神王"],[4,326500112,326500112,"应燃命之约各族同守"],[5,326500112,326500112,"白凌拒暗令全速赴援"],[6,326500112,326500112,"重临天和暗启夺舍令"]]],["天马血战篇·第二幕 神火遗命群骨护王",326500113,326500113,[[1,326500113,326500113,"三老殉身神火破域"],[2,326500113,326500113,"域内苦战天养借双星"],[3,326500113,326500113,"再联跨界双人赴绝境"],[4,326500113,326500113,"祝福救阵二肋再护命"],[5,326500113,326500113,"碎晶呼龙众骨赴王召"],[6,326500113,326500113,"仆龙舍命挡下双钩"],[7,326500113,326500113,"骨援到场神火遗命逝"],[8,326500113,326500113,"天马接力燃尽守核心"]]],["天马血战篇·第三幕 银龙破域母舰合甲",326500113,326500113,[[1,326500113,326500113,"七老尽殁合龙杀巨鸟"],[2,326500113,326500113,"骨爆护王银龙突现"],[3,326500113,326500113,"借群龙升力迫域放人"],[4,326500113,326500113,"银龙连挡红柱待舰来"],[5,326500113,326500113,"舰群合甲主炮重击域"],[6,326500113,326500113,"联追急撤舰队致意走"],[7,326500113,326500113,"群龙拜别广场认英雄"],[8,326500113,326500113,"嘉琳认主坦陈来历"]]],["天马血战篇·第四幕 承遗命领使联邦",326500114,326500114,[[1,326500114,326500114,"隐去天养来法向首复命"],[2,326500114,326500114,"承遗命先授第二次座"],[3,326500114,326500114,"天和告急定守星联人"],[4,326500114,326500114,"定洗脑接舰圣女领使"],[5,326500114,326500114,"归还遗体湖边再谢援"]]],["联邦出使篇·第一幕 舰拒使团生态炮碎星",326500117,326500121,[[1,326500117,326500117,"载资源启使双亲密嘱"],[2,326500117,326500119,"第四拒联使团被逐返"],[3,326500119,326500121,"静待三日舞麟请阁援"],[4,326500119,326500119,"议长求抢资源众私议"],[5,326500121,326500121,"生态舰临阁主唤师门"],[6,326500121,326500121,"众舰静默司令终让路"],[7,326500121,326500121,"一炮碎远星联舰跃走"],[8,326500121,326500121,"第四舰隐去内部争执"]]],["联邦出使篇·第二幕 归院候谈银龙重掌塔",326500121,326500124,[[1,326500121,326500123,"跃迁后航返斗罗"],[2,326500122,326500122,"吞星近成母上议新界"],[3,326500123,326500123,"使团落院暂缓赴都"],[4,326500123,326500123,"银龙返塔再接掌权"],[5,326500123,326500124,"归校议援父子商后路"],[6,326500124,326500124,"湖畔重述祖辈守护"],[7,326500124,326500124,"诸王轮值循坐标归返"]]],["联邦出使篇·第三幕 国会陈危清风辞部",326500125,326500129,[[1,326500125,326500125,"临时国会迎来银龙塔主"],[2,326500125,326500125,"使者陈危提出联防"],[3,326500125,326500125,"清风辞职国会暂散"],[4,326500125,326500125,"山峰问出圣灵新教主"],[5,326500125,326500125,"托付暗部转入唐门研究"],[6,326500127,326500129,"天和带资逃星取回舰队"]]],["联邦出使篇·第四幕 联防签约空虫助晋升",326500128,326500131,[[1,326500128,326500128,"联防签约白凌掌军部"],[2,326500128,326500128,"血契反哺空虫化形"],[3,326500128,326500128,"空空得名轩晋超神"],[4,326500128,326500128,"双亲约定补上婚礼"],[5,326500129,326500129,"晨起识空空暂缓返程"],[6,326500129,326500129,"拥谢梓晨金光赴塔迎亲"],[7,326500129,326500129,"旧影散尽儿女泪满"],[8,326500129,326500129,"重现求婚银龙回抱"],[9,326500129,326500131,"离乡稳境归望天龙"]]],["双星守御篇·第一幕 逼皇交舰龙界迎主",326500131,326500202,[[1,326500131,326500131,"绕降丰隆听闻天和危局"],[2,326500131,326500131,"蓝破索资借传送留标"],[3,326500131,326500131,"集传旗舰迫皇交舰"],[4,326500131,326500131,"财政任命换来科技归心"],[5,326500131,326500131,"自开龙界许群龙重生"],[6,326500131,326500202,"金眼黑龙载众驰援"],[7,326500131,326500131,"九彩焚尽杂质承龙法"]]],["双星守御篇·第二幕 血域再袭四强并战",326500202,326500208,[[1,326500202,326500202,"暗定四舰合击留黑龙补缺"],[2,326500205,326500208,"换防备重生密议拖敌"],[3,326500206,326500206,"天和吞尽血域再远去"],[4,326500206,326500206,"血域突现龙骑聚力迎敌"],[5,326500206,326500206,"天马突剑碎甲险退"],[6,326500206,326500206,"神星诱言难换子民性命"],[7,326500206,326500206,"赤金难破血月百舰齐轰"]]],["双星守御篇·第三幕 金银赴援舰炮退母",326500206,326500206,[[1,326500206,326500206,"金银援到溯源推四强"],[2,326500206,326500206,"海戟禁法换伤双舰承击"],[3,326500206,326500206,"掷戟崩能逼母续战"],[4,326500206,326500206,"嘉琳驰援合焱增首座"],[5,326500206,326500206,"四舰饱和齐击震动双星"],[6,326500206,326500206,"血域吞回爆能缩点遁去"],[7,326500206,326500206,"战后合议备母神王回归"]]],["双星守御篇·第四幕 残圣夺舍秀秀献祭",326500206,326500206,[[1,326500206,326500206,"九源稳固戟戒定情"],[2,326500206,326500206,"戟锋穿心残圣夺舍"],[3,326500206,326500206,"秀逆兽献祭联焰灭残圣"],[4,326500206,326500206,"江乘丧夺血秀环唤生念"],[5,326500206,326500206,"龙怒破核戟杀旧首座"],[6,326500206,326500206,"三约定下剥环托复生"],[7,326500206,326500206,"明白复生筹码再赴升台"]]],["双星守御篇·第五幕 新王即位三月备劫",326500206,326500507,[[1,326500206,326500206,"柱顶宣王群龙拜首座"],[2,326500206,326500206,"钟定支持封口改称禅位"],[3,326500209,326500408,"彩柱剥石吸髓两月未歇"],[4,326500209,326500209,"残球吸星火稳定再藏"],[5,326500209,326500408,"双星加防静候两月"],[6,326500408,326500507,"第三月藏龙积血成晶"],[7,326500408,326500507,"两联互换资源发展科技"]]],["龙神终考篇·第一幕 龙神闭考神王压境",326500507,326500507,[[1,326500507,326500507,"甘霖遍龙现男身归界"],[2,326500507,326500507,"融核碎骨万米神躯初成"],[3,326500507,326500507,"恒星暗尽深红神王出世"],[4,326500507,326500507,"感恶意聚防线守空柱"],[5,326500507,326500507,"遁缝停吸受最后龙神考"],[6,326500507,326500507,"金龙王向群骑认子"],[7,326500507,326500507,"神王逼交子盟军不降"],[8,326500507,326500507,"破末封双龙合体退神王"],[9,326500507,326500507,"四炮被吞黑龙伤翼陷网"]]],["龙神终考篇·第二幕 考内救子再寻神星路",326500507,326500507,[[1,326500507,326500507,"考界醒问苗圃见太子"],[2,326500507,326500507,"欲止神星却被推上祭坛"],[3,326500507,326500507,"舍神星推太子换清醒"],[4,326500507,326500507,"观尽旧殇明白禁神根源"],[5,326500507,326500507,"护住太子再承神星考"]]],["龙神终考篇·第三幕 天养舍识无双赴绝境",326500507,326500507,[[1,326500507,326500507,"天养舍识将核心予秀"],[2,326500507,326500507,"吞噬锁战场秀罩救众"],[3,326500507,326500507,"舞麟纵狂血撞神王"],[4,326500507,326500507,"依子尘舍身与凌合炮"],[5,326500507,326500507,"无双裂神躯金戟贯胸"],[6,326500507,326500507,"罩碎绝境轩宇闭目归"],[7,326500507,326500507,"龙神枪一击灭深红"],[8,326500507,326500507,"亲献双脉轩醒拒吞"]]],["龙神终考篇·第四幕 神界归返诸王炼龙",326500507,326500507,[[1,326500507,326500507,"神界归来一家初团聚"],[2,326500507,326500507,"唐三安排延时炼心"],[3,326500507,326500507,"情绪琴音引出龙神殇"],[4,326500507,326500507,"海光二王慎议神星"],[5,326500507,326500507,"冥剑三决挡枪紫护琴"],[6,326500507,326500507,"狂拳仙棒再炼两枪"],[7,326500507,326500507,"万米龙显宇宙唯一"],[8,326500507,326500507,"十三王压龙析法则"]]],["龙神终考篇·第五幕 归还金银执法过考",326500507,326500507,[[1,326500507,326500507,"双亲承新位归还金银"],[2,326500507,326500507,"围攻龙神暂阻虚空建位"],[3,326500507,326500507,"龙环脱围引爆惊雷紫电"],[4,326500507,326500507,"立誓执法通过龙神考"],[5,326500507,326500507,"龙神清醒团聚忽见衰败"],[6,326500507,326500507,"留梳断辫小舞诀别"]]],["龙神终考篇·第六幕 诀别证婚蓝焰追妻",326500507,326500507,[[1,326500507,326500507,"父述无药延归留希望"],[2,326500507,326500507,"祖父叮嘱从小自建神界"],[3,326500507,326500507,"唐轩宇归宗祖父证婚"],[4,326500507,326500507,"讲考触红雷寻妻志不改"],[5,326500507,326500507,"蓝焰散神躯转世追小舞"],[6,326500507,326500507,"长弓接掌两界分向守望"]]]]}]};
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

/* 斗罗 · 金手指的共用规则（纯函数，不碰宿主、不碰 DOM）
 * 开局、剧情窗口、六个金手指脚本都拼进这一段，规则只有一份。术语见 CONTEXT.md“金手指”一节，决定见 设计决定.md §24，契约见 气运金手指/变量契约.md §2。
 *
 * 世界书里每个金手指两条，名字固定、默认关着：
 *   金手指·<类型>·设定                   深度 0、顺序 12
 *   [mvu_update]金手指·<类型>·变量更新规则  顺序 9997（排在叙事核心更新规则之后）
 * 当前聊天选了哪个金手指，就只开它的那两条，别的金手指条目全关。
 */
const GFS = Object.freeze(['未来模拟器', '深蓝加点', '诸天代打', '签到打卡', '抽奖', '跨时代聊天群']);
const NO_GF = '无金手指';
// 选这五个系统时，系统面板会显示气运词条，主角知道自己有哪些词条；不选或选跨时代聊天群时主角不知道（变量契约 §1）
const GF_SEE_LUCK = Object.freeze(['未来模拟器', '深蓝加点', '诸天代打', '签到打卡', '抽奖']);
const GF_INFO = Object.freeze({
  未来模拟器: Object.freeze({
    key: 'sim', 匾: '推演', 页签: '推演', 默认名: '推演者', 默认称呼: '宿主',
    语: '先看三天，再决定怎么活',
    说明: '写一句“我打算……”，后台推演未来三天会怎么走；另有“死法推演”，只推三天内最可能的死法。每个外界日补一次，最多攒三次。推演不推进正文。',
  }),
  深蓝加点: Object.freeze({
    key: 'pts', 匾: '加点', 页签: '加点', 默认名: '深蓝', 默认称呼: '宿主',
    语: '把苦修折成点数，加在刀刃上',
    说明: '修炼、实战、任务换来点数，自己往魂力、精神力、魂技熟练度、技艺上加。魂力到瓶颈就停，得吸收魂环；兽身魂兽九万年也须渡劫后解锁。',
  }),
  诸天代打: Object.freeze({
    key: 'hero', 匾: '代打', 页签: '代打', 默认名: '万界门', 默认称呼: '宿主',
    语: '借诸天主角一臂之力',
    说明: '召别的网文主角上身，你只给一句委托。实力不超过你的承载上限；退场后魂力枯竭、冷却几天。一局一次底牌召唤。',
  }),
  签到打卡: Object.freeze({
    key: 'sign', 匾: '签到', 页签: '签到', 默认名: '签到簿', 默认称呼: '宿主',
    语: '日日一签，名地有大奖',
    说明: '每个外界日签一次。冰火两仪眼、海神岛这类名地奖池更好，首签有大奖；连签 7、30、100、365 天有里程碑；跳时不计断签。',
  }),
  抽奖: Object.freeze({
    key: 'gacha', 匾: '抽奖', 页签: '抽奖', 默认名: '命运转盘', 默认称呼: '宿主',
    语: '单抽十连，保底在后',
    说明: '每个外界日补一张免费券，任务给更多。六色品阶出货，10 抽保底红、50 抽保底金；彩色不保底，未出彩满 60 抽后每抽彩率加 0.5%。',
  }),
  跨时代聊天群: Object.freeze({
    key: 'chat', 匾: '群聊', 页签: '聊天群', 默认名: '万界群务官', 默认称呼: '诸位群友',
    语: '隔着时代剧透，收红包',
    说明: '脑海里的异时空聊天群，群友全来自斗罗各时代。剧透应验涨威望，红包是那人当时真拿得出的东西。',
  }),
});
const GF_KEY_TO_TYPE = Object.freeze(Object.fromEntries(GFS.map((t) => [GF_INFO[t].key, t])));
const GF_ID_RE = /^[^·\s/]{1,12}$/u;
const GF_KEY_RE = /^[a-z0-9-]{2,16}$/;
const GF_ENTRY = /^(?:\[mvu_update\]\s*)?金手指·([^·\s/]{1,12})·\s*\S[^\r\n]*$/u;

const GF_DROP_TARGETS = Object.freeze([
  '行囊', '钱包', '武魂', '魂环', '魂骨', '领域', '功法', '天赋能力',
  '生效状态', '精神力', '魂力等级', '辅助职业', '气运', '面板', '其他',
]);
const GF_REWARD_SOURCES = Object.freeze(['签到', '抽奖', '加点', '任务', '红包', '代打', '推演', '商店']);
const GF_REWARD_TIERS = Object.freeze(['彩', '金', '红', '紫', '黄', '白']);
const GF_TIER_UP = Object.freeze(['白', '黄', '紫', '红', '金', '彩']);
const GF_TASK_CATS = Object.freeze(['主线', '日常', '突发']);
const GF_TASK_STATES = Object.freeze(['进行中', '已完成', '已失败']);
// 聊天群威望五档（设计 §24.8、审查记录第二段）
const GF_PRESTIGE_TIERS = Object.freeze([
  [80, '万古传说'],
  [60, '群中高人'],
  [40, '有点名气'],
  [20, '初露锋芒'],
  [0, '无人问津'],
]);

function gfHostWin(win) {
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

const isValidGfId = (g) => typeof g === 'string' && GF_ID_RE.test(g) && g !== NO_GF && g !== '无核心';

function extGfMap(win) {
  const W = gfHostWin(win);
  const m = W && W.__DL_EXT__ && W.__DL_EXT__.gfs;
  return m && typeof m.get === 'function' ? m : null;
}

function extGfOf(g, win) {
  if (!isValidGfId(g) || GFS.includes(g)) return null;
  const m = extGfMap(win);
  const rec = m ? m.get(g) : null;
  if (!rec || rec.destroyed) return null;
  return rec.def || rec;
}

const isGf = (g, win) => GFS.includes(g) || !!extGfOf(g, win);

function allGfs(win) {
  const m = extGfMap(win);
  if (!m) return GFS.slice();
  const extra = [];
  for (const [k, rec] of m.entries()) {
    if (rec && !rec.destroyed && isValidGfId(k) && !GFS.includes(k)) extra.push(k);
  }
  return GFS.concat(extra);
}

function gfInfoOf(g, win) {
  if (GF_INFO[g]) return GF_INFO[g];
  return extGfOf(g, win);
}

function gfRequiredEntries(g) {
  if (!isValidGfId(g)) return [];
  return [`金手指·${g}·设定`, `[mvu_update]金手指·${g}·变量更新规则`];
}

function gfSeesLuck(g, stat, win) {
  if (stat && stat.金手指 && typeof stat.金手指.气运知情 === 'boolean') return stat.金手指.气运知情;
  if (GF_SEE_LUCK.includes(g)) return true;
  if (!g || g === NO_GF || g === '跨时代聊天群') return false;
  const ext = extGfOf(g, win);
  return ext && typeof ext.气运知情 === 'boolean' ? ext.气运知情 : false;
}

/** 条目名属于哪个金手指；不是金手指条目返回 null */
function gfOfEntry(name) {
  const m = GF_ENTRY.exec(String(name || '').trim());
  const id = m && m[1];
  return id && id !== NO_GF && id !== '无核心' ? id : null;
}

/** 当前聊天选的金手指：开局记录（聊天变量“斗罗开局”）为准，其次是变量里的 金手指.类型；未选返回 null */
function chatGf(record, stat) {
  const r = record && typeof record === 'object' ? record : null;
  for (const g of [r && r.金手指, r && r.草稿 && r.草稿.金手指]) {
    if (g === NO_GF) return null;
    if (isValidGfId(g)) return g;
  }
  const s = stat && typeof stat === 'object' && stat.金手指;
  return s && isValidGfId(s.类型) ? s.类型 : null;
}

/** 金手指条目该怎么开关：选中的金手指条目开，其余金手指条目关；gf 为 null 时全关。只列出要改的 */
function gfPlan(entries, gf) {
  const 改动 = [];
  let 开着 = 0;
  for (const e of entries || []) {
    const g = gfOfEntry(e && e.name);
    if (!g) continue;
    const on = g === gf;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

/** 聊天群威望（0–100）→ 威望档 */
function gfPrestigeTier(v) {
  const n = Number.isFinite(Number(v)) ? Number(v) : 20;
  const hit = GF_PRESTIGE_TIERS.find(([lo]) => n >= lo);
  return hit ? hit[1] : '无人问津';
}

/** 等效等级 → 奖池强度段（1–5，契约 §5） */
function gfStrengthBand(eq) {
  const n = Number(eq) || 1;
  if (n >= 100) return 5;
  if (n >= 90) return 4;
  if (n >= 60) return 3;
  if (n >= 30) return 2;
  return 1;
}

/** 归一化自定义口吻预设数组（兼容 {预设,自称,称呼,描述}、guide 提示词 {名称,称呼,描述} 与简写 {名,述}） */
function normalizeGfToneList(list, info) {
  if (!Array.isArray(list)) return [];
  const defName = (info && info.默认名) || '系统';
  const defCall = (info && info.默认称呼) || '宿主';
  return list
    .filter((p) => p && typeof p === 'object')
    .map((p) => {
      const preset = String(p.预设 || p.名称 || p.名 || '').trim();
      if (!preset) return null;
      const selfName = String(p.自称 || p.名字 || defName).trim();
      const callName = String(p.称呼 || defCall).trim();
      const desc = String(p.描述 || p.述 || '').trim();
      return { ...p, 预设: preset, 自称: selfName, 名字: selfName, 称呼: callName, 描述: desc };
    })
    .filter(Boolean);
}

/** 取得某金手指的口吻预设组：{ isChat, list } */
function gfTonesFor(gfType, tones, win) {
  const info = gfInfoOf(gfType, win);
  if (info && Array.isArray(info.口吻预设)) {
    return { isChat: false, list: normalizeGfToneList(info.口吻预设, info) };
  }
  const isChat = gfType === '跨时代聊天群' || !!(info && info.口吻预设 === '群主机器人');
  const list = tones && (isChat ? tones.群主机器人 : tones.系统);
  return { isChat, list: Array.isArray(list) ? list : [] };
}

/** 默认口吻（可传入 GF_TONES 数据表；没传时退回基础默认） */
function gfDefaultTone(gfType, tones, win) {
  const info = gfInfoOf(gfType, win);
  const { isChat, list } = gfTonesFor(gfType, tones, win);
  const first = Array.isArray(list) && list[0];
  if (first) {
    return {
      名字: (isChat ? (info && info.默认名 ? info.默认名 : first.名字) : info ? info.默认名 : (first.自称 || first.名字)) || '系统',
      称呼: (info && info.默认称呼) || first.称呼 || (isChat ? '诸位群友' : '宿主'),
      预设: first.预设 || null,
      描述: first.描述 || '',
    };
  }
  return {
    名字: (info && info.默认名) || '系统',
    称呼: (info && info.默认称呼) || (isChat ? '诸位群友' : '宿主'),
    预设: isChat ? '政务管事' : '冷漠机械',
    描述: isChat ? '端庄肃穆的群务播报官，用语规范干练。' : '只陈述事实、数字与结论，不带情绪。',
  };
}

/** 口吻预设 → 写入变量的口吻对象（审查记录 Q1：系统用 自称→名字，群主机器人用 名字→名字） */
function gfToneFromPreset(gfType, presetObj, win) {
  if (!presetObj || typeof presetObj !== 'object') return gfDefaultTone(gfType, null, win);
  const info = gfInfoOf(gfType, win);
  const isChat = gfType === '跨时代聊天群' || !!(info && info.口吻预设 === '群主机器人');
  return {
    名字: String((isChat ? presetObj.名字 : (presetObj.自称 || presetObj.名字)) || (info && info.默认名) || '系统').trim().slice(0, 8),
    称呼: String(presetObj.称呼 || (info && info.默认称呼) || (isChat ? '诸位群友' : '宿主')).trim().slice(0, 8),
    预设: presetObj.预设 ? String(presetObj.预设).trim().slice(0, 16) : null,
    描述: String(presetObj.描述 || '').trim().slice(0, 120),
  };
}

/* 斗罗开局 · 剧情窗口规则（纯函数，不碰宿主）
 * 依赖：共用/规则.js（partOf、dateKey、fmtKey、PARTS 等，同一作用域）。
 * 开局页和剧情窗口脚本共用这一份，保证两边算出来的窗口一模一样。
 * 规则出处：设计决定.md §16.2、ADR 0004。
 *
 * 索引格式同 ZOD：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
 */

const PART_TITLE = Object.freeze({ 斗1: '斗罗大陆', 斗2: '绝世唐门', 神界: '神界传说', 英雄: '唐门英雄传', 斗3: '龙王传说', 斗4: '终极斗罗' });
const PART_CN = Object.freeze({ 斗1: '斗一', 斗2: '斗二', 神界: '神界', 英雄: '英雄', 斗3: '斗三', 斗4: '斗四' });
const INDEX_ENTRY = Object.freeze({ 斗1: '斗一 剧情篇章', 斗2: '斗二 剧情篇章', 神界: '神界 剧情篇章', 英雄: '英雄 剧情篇章', 斗3: '斗三 剧情篇章', 斗4: '斗四 剧情篇章' });
const WINDOW_MAX = 4;

const bookOf = (index, part) => ((index && index.部) || []).find((b) => b.名 === part) || null;

// 一部的全部幕，带上所属部、是否前史；前史与正篇混排，按开始日排（同日时前史在前，再按原顺序）
function partActs(index, part) {
  const b = bookOf(index, part);
  if (!b) return [];
  const list = [];
  b.前史.forEach((a, i) => list.push({ 名: a[0], 起: a[1], 止: a[2], 事: a[3], 部: part, 前史: true, 序: i }));
  b.正篇.forEach((a, i) => list.push({ 名: a[0], 起: a[1], 止: a[2], 事: a[3], 部: part, 前史: false, 序: 1000 + i }));
  return list.sort((x, y) => x.起 - y.起 || x.序 - y.序);
}

/** 真实时间顺序：当前部的幕按开始日排，再接下一部里开始日晚于当前部最后一幕的幕。再往后的部不进来。 */
function orderedActs(index, part) {
  const own = partActs(index, part);
  const nextPart = NEXT_PART[part];
  if (!nextPart || !own.length) return own;
  const lastStart = own[own.length - 1].起;
  return own.concat(partActs(index, nextPart).filter((a) => a.起 > lastStart));
}

// partEnd、contentPart（剧情归哪一部）在 共用/规则.js，ZOD 也用同一份

/** 按日期找锚点幕：真实时间顺序里开始日不晚于这天的最后一幕；早于所有幕（远古开局）时取第一幕 */
function anchorByDate(index, part, key) {
  const acts = orderedActs(index, part);
  let hit = null;
  for (const a of acts) if (a.起 <= key) hit = a; else break;
  return hit || acts[0] || null;
}

function findAct(index, name) {
  for (const b of (index && index.部) || []) {
    for (const [i, a] of b.前史.entries()) if (a[0] === name) return { 名: a[0], 起: a[1], 止: a[2], 事: a[3], 部: b.名, 前史: true, 序: i };
    for (const [i, a] of b.正篇.entries()) if (a[0] === name) return { 名: a[0], 起: a[1], 止: a[2], 事: a[3], 部: b.名, 前史: false, 序: 1000 + i };
  }
  return null;
}

// ── <story> 解析（变量缺失时的后备） ──
const CN_NUM = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function cnOrd(s) {
  s = String(s).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
  if (/^\d+$/.test(s)) return Number(s);
  let n = 0, cur = 0;
  for (const ch of s) {
    if (ch in CN_NUM) cur = CN_NUM[ch];
    else if (ch === '十') { n += (cur || 1) * 10; cur = 0; }
    else if (ch === '百') { n += (cur || 1) * 100; cur = 0; }
    else return null;
  }
  return n + cur;
}
const ACT_LABEL = /^(.+?篇)·第([零一二两三四五六七八九十百\d０-９]+)幕\s*(.*)$/u;
function splitLabel(label) {
  const m = String(label || '').trim().match(ACT_LABEL);
  return m ? { 篇: m[1], 号: cnOrd(m[2]), 名: m[3].trim() } : null;
}
/** 从正文里认出 <story> 写的幕：先精确同名，再按 篇＋幕号，最后按幕名（全书唯一才算） */
function storyAct(index, text) {
  const s = String(text || '').replace(/<(think|thinking)>[\s\S]*?<\/\1>/giu, '');
  const m = s.match(/<story\s*>([^<\n]{0,240})(?:<\/story>|\n|$)/iu);
  if (!m) return null;
  const tail = m[1].split(/[｜|]/u).slice(1).join('｜').trim();
  if (!tail) return null;
  const exact = findAct(index, tail);
  if (exact) return exact;
  const want = splitLabel(tail);
  const all = [];
  for (const b of index.部) for (const a of b.前史.concat(b.正篇)) all.push(a[0]);
  if (want) {
    const hit = all.find((n) => { const x = splitLabel(n); return x && x.篇 === want.篇 && x.号 === want.号; });
    if (hit) return findAct(index, hit);
    if (want.名) {
      const same = all.filter((n) => { const x = splitLabel(n); return x && x.名 === want.名; });
      if (same.length === 1) return findAct(index, same[0]);
    }
  }
  return null;
}

/**
 * 定锚点：变量 时空.当前幕 → 按外界日期 → <story>；都认不出返回 null（调用方不动世界书）
 * @param stat  最新一层的 stat_data（可缺）
 * @param storyText 最新一条 AI 回复原文（可缺）
 * @returns { 部, 锚点: 幕对象, 来自: '变量'|'日期'|'story' } | null
 */
function locateAnchor(index, stat, storyText) {
  const T = stat && stat.时空;
  if (T && T.当前幕) {
    const a = findAct(index, T.当前幕);
    if (a) return { 部: a.部, 锚点: a, 来自: '变量' };
  }
  const key = T && typeof T.外界日期 === 'string' && /\d+年\d{1,2}月\d{1,2}日$/u.test(T.外界日期.replace(/\s/g, '')) ? dateKey(T.外界日期) : null;
  if (key != null) {
    // 部按日期现算（与 ZOD 同一规则），同时保留神界《唐门英雄传》支线的粘性识别
    const hint = T ? { 当前部: T.当前部, 幕: stat && stat.原作指导 && stat.原作指导.幕, 时层: T.时层 } : null;
    const part = contentPart(index, key, hint) || (T.当前部 && PARTS.includes(T.当前部) ? T.当前部 : null);
    const a = anchorByDate(index, part, key);
    if (a) return { 部: part, 锚点: a, 来自: '日期' };
  }
  const s = storyAct(index, storyText);
  if (s) return { 部: s.部, 锚点: s, 来自: 'story' };
  return null;
}

/** 剧情窗口：锚点 + 真实时间顺序里后面 n 幕；n 取 0–4 */
function windowActs(index, part, anchorName, n = WINDOW_MAX) {
  const list = orderedActs(index, part);
  const i = list.findIndex((a) => a.名 === anchorName);
  if (i < 0) return [];
  return list.slice(i, i + 1 + Math.max(0, Math.min(WINDOW_MAX, n | 0)));
}

/** 剧情篇章索引：当前部和下一部，斗4 只开自己 */
function indexEntries(part) {
  const next = NEXT_PART[part];
  return [INDEX_ENTRY[part], next ? INDEX_ENTRY[next] : null].filter(Boolean);
}

/**
 * 算出要改哪些条目。只碰两类：名字等于某幕标题的幕条目、四条剧情篇章索引；其余原样。
 * @param entries getWorldbook 的结果（只用 uid、name、enabled）
 * @returns { 改动: [{uid,name,enabled}], 缺幕: [幕名], 开着: [幕名] }
 */
function windowPlan(index, entries, plan) {
  const acts = new Set();
  for (const b of index.部) for (const a of b.前史.concat(b.正篇)) acts.add(a[0]);
  const idx = new Set(Object.values(INDEX_ENTRY));
  const wantActs = new Set(plan.幕), wantIdx = new Set(plan.索引);
  const present = new Set(), 改动 = [];
  for (const e of entries || []) {
    const name = e && e.name;
    let on;
    if (acts.has(name)) { on = wantActs.has(name); if (on) present.add(name); }
    else if (idx.has(name)) on = wantIdx.has(name);
    else continue;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name, enabled: on });
  }
  return { 改动, 缺幕: plan.幕.filter((n) => !present.has(n)), 开着: plan.幕.filter((n) => present.has(n)) };
}

// ── 人物条目（“姓名·斗N / ·神界 / ·英雄”）与人物总览条目（“斗N人物总览 / 神界人物总览 / 英雄人物总览”）：只开当前部的 ──
const PERSON_ENTRY = /·(斗[1-4]|神界|英雄)$/u;
const PERSON_INDEX = /^(斗[1-4]|神界|英雄)人物总览$/u;
/** 条目名属于哪一部的人物类条目；不是人物类条目返回 null */
function personPartOf(name) {
  const s = String(name || '');
  const m = s.match(PERSON_INDEX) || s.match(PERSON_ENTRY);
  return m ? m[1] : null;
}
/** 人物条目跟哪一部走：窗口锚点由当前幕或外界日期定出来时用它的部（与 ZOD 的当前部同一规则）→ 变量 时空.当前部 → <story> 推出来的部；
 *  都没有返回 null（不动世界书） */
function personPart(stat, plan) {
  if (plan && (plan.来自 === '变量' || plan.来自 === '日期') && PARTS.includes(plan.部)) return plan.部;
  const p = stat && stat.时空 && stat.时空.当前部;
  if (p && PARTS.includes(p)) return p;
  return plan && PARTS.includes(plan.部) ? plan.部 : null;
}
/**
 * 人物条目开关：当前部的全开，其余部的全关。不受剧情窗口“自动”开关影响（设计决定：人设始终跟当前部走）。
 * @returns { 改动: [{uid,name,enabled}], 开着: 条目数 }
 */
function personPlan(entries, part) {
  const 改动 = [];
  let 开着 = 0;
  if (!PARTS.includes(part)) return { 改动, 开着 };
  for (const e of entries || []) {
    const p = personPartOf(e && e.name);
    if (!p) continue;
    const on = p === part;
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着 };
}

/**
 * 宗门速查条目（宗门血脉成就/变量契约 §1.1）：这一层变量里有宗门（有名称）就开，否则关。同人物条目，不受“自动”开关影响。
 * 认不出最新变量（stat 为 null）时不动。
 */
const SECT_ENTRY = '宗门速查';
function sectPlan(entries, stat) {
  const 改动 = [];
  if (!stat || typeof stat !== 'object') return { 改动, 开着: 0 };
  const on = !!(stat.宗门 && typeof stat.宗门 === 'object' && String(stat.宗门.名称 || '').trim());
  for (const e of entries || []) {
    if (!e || e.name !== SECT_ENTRY) continue;
    if (Boolean(e.enabled) !== on) 改动.push({ uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着: on ? 1 : 0 };
}

/**
 * 表情差分的格式条目（设计决定 §27.6）：让 AI 把对白写成 {名字}(装扮·表情)「…」、可选 <inner_voice>。
 * 开关在状态栏 设置 → 表情差分（全局变量 斗罗表情.格式）：开＝一直开；关＝一直关；
 * 自动＝这一部有人上传了表情图（或内置头像有带表情的变体）才开，没图时不让 AI 白写括号。
 */
const EXPR_ENTRY = '格式补充·表情差分';
function exprWanted(format, has) {
  if (format === '开') return true;
  if (format === '关') return false;
  return !!has;
}
function exprPlan(entries, on) {
  const 改动 = [];
  for (const e of entries || []) {
    if (!e || e.name !== EXPR_ENTRY) continue;
    if (Boolean(e.enabled) !== !!on) 改动.push({ uid: e.uid, name: e.name, enabled: !!on });
  }
  return { 改动, 开着: on ? 1 : 0 };
}

/**
 * 世界观条目（世界观/规划.md §8）：“世界观·通用”“世界观·<部>·总纲”“世界观·<部>·<地区或势力>”。
 * 通用条目一直开；当前部的总纲、地区、势力开，别的部的关。不受“自动”开关影响，认不出当前部时不动。
 * 所在地（变量 时空.地点）里含某条地区条目的触发词，那条临时改成蓝灯常驻；离开后改回绿灯关键词。
 * 地区条目以正文里的“方位：”行认（势力条目没有这一行）。通用、总纲本来就是蓝灯，不碰它们的灯。
 */
const WORLD_ENTRY = /^世界观·(?:通用|(斗[1-4]|神界|英雄)·([^·\r\n]+))$/u;
/** 条目名属于哪一部的世界观条目：通用条目返回“通用”，不是世界观条目返回 null */
function worldPartOf(name) {
  const m = String(name || '').match(WORLD_ENTRY);
  return m ? (m[1] || '通用') : null;
}
const worldIsRegion = (e) => /^方位：/mu.test(String((e && e.content) || ''));
const worldKeys = (e) => {
  const k = e && e.strategy && Array.isArray(e.strategy.keys) ? e.strategy.keys : [];
  return k.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim());
};
/** @returns { 改动: [{uid,name,enabled,type?}], 开着: 条目数, 常驻: [因所在地改成蓝灯的条目名] } */
function worldPlan(entries, part, place) {
  const 改动 = [], 常驻 = [];
  let 开着 = 0;
  if (!PARTS.includes(part)) return { 改动, 开着, 常驻 };
  const at = String(place == null ? '' : place).trim();
  for (const e of entries || []) {
    const p = worldPartOf(e && e.name);
    if (!p) continue;
    const on = p === '通用' || p === part;
    const m = e.name.match(WORLD_ENTRY);
    let type = null;
    if (m[2] && m[2] !== '总纲' && e.strategy && (e.strategy.type === 'constant' || e.strategy.type === 'selective')) {
      const here = on && at !== '' && worldIsRegion(e) && worldKeys(e).some((k) => at.includes(k));
      const want = here ? 'constant' : 'selective';
      if (here) 常驻.push(e.name);
      if (e.strategy.type !== want) type = want;
    }
    if (on) 开着 += 1;
    if (Boolean(e.enabled) !== on || type) 改动.push(type ? { uid: e.uid, name: e.name, enabled: on, type } : { uid: e.uid, name: e.name, enabled: on });
  }
  return { 改动, 开着, 常驻 };
}

/** 把开关计划套到世界书条目上：改 enabled，带 type 的同时改蓝绿灯。别的字段原样保留 */
function applyEntryChanges(list, changes) {
  const set = new Map((changes || []).map((x) => [x.uid, x]));
  if (!set.size) return list;
  return list.map((e) => {
    const x = set.get(e.uid);
    if (!x) return e;
    const out = { ...e, enabled: x.enabled };
    if (x.type && e.strategy) out.strategy = { ...e.strategy, type: x.type };
    return out;
  });
}
/** 撤销用：按改之前的条目算出反向计划 */
function undoEntryChanges(entries, changes) {
  const before = new Map((entries || []).map((e) => [e.uid, e]));
  const out = [];
  for (const x of changes || []) {
    const e = before.get(x.uid);
    if (!e) continue;
    const y = { uid: x.uid, name: x.name, enabled: Boolean(e.enabled) };
    if (x.type && e.strategy) y.type = e.strategy.type;
    out.push(y);
  }
  return out;
}

/** 一步到位：从变量/正文算出窗口计划 */
function planWindow(index, stat, storyText, n = WINDOW_MAX) {
  const at = locateAnchor(index, stat, storyText);
  if (!at) return null;
  return { ...at, 幕: windowActs(index, at.部, at.锚点.名, n).map((a) => a.名), 索引: indexEntries(at.部) };
}

// ── 幕条目正文拆事件（开局页显示事件详情用） ──
function parseActText(text) {
  const out = { 承接: '', 事件: {} };
  let cur = null;
  for (const raw of String(text || '').split(/\r?\n/u)) {
    const ln = raw.trim();
    let m;
    if ((m = ln.match(/^事件(\d+)｜([^｜]+)｜(.+)$/u))) { cur = out.事件[m[1]] = { 日期: m[2], 标题: m[3], 场景: '', 在场: '', 介入点: '' }; continue; }
    if ((m = ln.match(/^承接：(.*)$/u))) { out.承接 = m[1]; continue; }
    if (!cur) continue;
    if ((m = ln.match(/^(场景|在场|介入点)：(.*)$/u))) cur[m[1]] = m[2];
  }
  return out;
}

const DL_BOOK = {"repo": "1798547983tt/douluo-card-scripts", "major": 3, "min": "3.5.1", "cdns": ["https://testingcf.jsdelivr.net/gh/", "https://cdn.jsdelivr.net/gh/", "https://fastly.jsdelivr.net/gh/"], "channels": ["https://testingcf.jsdelivr.net/gh/1798547983tt/douluo-card-scripts@main/channels.json", "https://cdn.jsdelivr.net/gh/1798547983tt/douluo-card-scripts@main/channels.json", "https://fastly.jsdelivr.net/gh/1798547983tt/douluo-card-scripts@main/channels.json", "https://raw.githubusercontent.com/1798547983tt/douluo-card-scripts/main/channels.json"], "wait": 4000};
/* 斗罗世界书：远程安装与更新（设计见 变量系统/远程世界书/设计.md）
 * 卡里可以不带世界书（轻量版），开局页或剧情窗口面板从 jsDelivr 下载整本，按酒馆自己“导入卡内世界书”的三步写进去：
 *   convertCharacterBook → saveWorldInfo(名, 数据, true) → updateWorldInfoList（都在 SillyTavern.getContext() 里）。
 * 已经有书时只按规则更新：没动过的原版条目换成新版，玩家或创意工坊改过的不动（planBookUpdate）。
 * 前半是纯函数（tests/世界书测试.cjs 直接载入），后半 bookFlow 是下载与写入，酒馆接口都从参数传进来。
 * build.py 在本段之前注入 DL_BOOK：{ repo, major, min, cdns, channels, wait }（和远程脚本同一个仓库、同一套版本）。
 * 开局（宿主.js）和剧情窗口（剧情窗口.js）各带一份；两边同时写由主窗口上的 __DL_BOOK_BUSY__ 挡住。
 */
const BOOK_NAME = '斗罗宇宙';
const BOOK_STAMP = '斗罗世界书版本';
const BOOK_BUSY = '__DL_BOOK_BUSY__';

/** 53 位内容哈希（cyrb53，逐个 UTF-16 码元），14 位十六进制。
 * 不用 SHA-256：酒馆用局域网 http 打开时没有 crypto.subtle。Python 侧 远程/远程.py 的 h53 是同一份算法（测试里对过）。 */
function h53(str) {
  const s = String(str);
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < s.length; i += 1) {
    const ch = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

const bookEntries = (data) => (data && data.entries && typeof data.entries === 'object' ? data.entries : {});
const byUid = (entries) => Object.values(entries).filter((e) => e && typeof e === 'object').sort((a, b) => Number(a.uid) - Number(b.uid));

/** 书里的版本戳（酒馆格式的整本数据）：{ 书版本, 标签, 条数 }；没有或坏了就是 null */
function stampOf(data) {
  const e = byUid(bookEntries(data)).find((x) => x.comment === BOOK_STAMP);
  if (!e) return null;
  try {
    const v = JSON.parse(String(e.content || ''));
    return v && typeof v.书版本 === 'string' && v.书版本 ? v : null;
  } catch (_) {
    return null;
  }
}

const mb = (bytes) => (Number(bytes) > 0 ? Math.max(0.1, Math.round(Number(bytes) / 1048576 * 10) / 10) : null);

/** 书的状态：没装 / 最新 / 有新版 / 查不到。
 * has：主世界书名字在、文件也在（酒馆助手只看卡上写的名字，不管文件在不在）；manifest：仓库里的清单，没拿到是 null。 */
function bookState({ has, data, manifest, error }) {
  const stamp = has ? stampOf(data) : null;
  const size = manifest ? mb(manifest.传输字节 || manifest.字节) : null;
  if (!has) {
    return manifest
      ? { 状态: '没装', 可开局: false, 文字: `世界书还没装${size ? `（下载约 ${size} MB）` : ''}：装好才能开局。`, 动作: '下载并安装' }
      : { 状态: '没装', 可开局: false, 文字: `世界书还没装，也连不上下载地址${error ? `（${error}）` : ''}。检查网络后重试，或者改用完整版卡。`, 动作: '重试' };
  }
  const label = stamp ? stamp.标签 || stamp.书版本 : '版本未知';
  if (!manifest) return { 状态: '查不到', 可开局: true, 文字: `世界书 ${label}：查不到有没有新版${error ? `（${error}）` : ''}，不影响开局。`, 动作: null, 戳: stamp };
  if (stamp && stamp.书版本 === manifest.书版本) return { 状态: '最新', 可开局: true, 文字: `世界书 ${label}，已是最新。`, 动作: null, 戳: stamp };
  return {
    状态: '有新版', 可开局: true, 戳: stamp, 动作: '更新',
    文字: stamp ? `世界书有新版 ${manifest.标签}（现在是 ${label}）：更新会保留你改过的条目。` : `世界书有新版 ${manifest.标签}（现在这本没有版本戳，是从老卡导进来的）：更新会保留认不出来的条目。`,
  };
}

/** 已有的书按新版更新（都是酒馆格式的 entries：uid → 条目）。
 * known：{ 条目名: [原版正文 h53, …] }，历次正式版本里出现过的正文；force：要强行用新版覆盖的条目名。
 * 规则（设计 §3.4）：按条目名配对，同名多条按 uid 先后配；
 *   没动过（正文在 known 里）或在 force 里 → 换成新版整条，保留 uid、开关（disable）和显示顺序；改过 → 不动，记进“保留”；
 *   新版多出来的 → 新增，uid 接在最后；新版没有了、而且没动过的原版 → 删；玩家和工坊自己加的 → 不动；版本戳总是换新。 */
function planBookUpdate(cur, next, known, force) {
  const K = known && typeof known === 'object' ? known : {};
  const F = new Set(force || []);
  const isOrig = (e) => Array.isArray(K[e.comment]) && K[e.comment].includes(h53(e.content == null ? '' : e.content));
  const curList = byUid(cur || {});
  const pool = new Map();
  for (const e of curList) {
    const k = String(e.comment == null ? '' : e.comment);
    if (!pool.has(k)) pool.set(k, []);
    pool.get(k).push(e);
  }
  const out = {};
  const used = new Set();
  const 报告 = { 更新: 0, 新增: 0, 删除: 0, 不变: 0, 保留: [] };
  let nextUid = curList.reduce((m, e) => Math.max(m, Number(e.uid) + 1), 0);
  const same = (a, b) => {
    const strip = ({ uid, disable, displayIndex, ...rest }) => rest; // eslint-disable-line no-unused-vars
    return JSON.stringify(strip(a)) === JSON.stringify(strip(b));
  };
  for (const n of byUid(next || {})) {
    const k = String(n.comment == null ? '' : n.comment);
    const c = (pool.get(k) || []).find((x) => !used.has(x));
    if (c) used.add(c);
    if (!c) {
      const uid = nextUid;
      nextUid += 1;
      out[uid] = { ...n, uid, displayIndex: uid };
      报告.新增 += 1;
    } else if (k === BOOK_STAMP || isOrig(c) || F.has(k)) {
      const e = { ...n, uid: c.uid, displayIndex: c.displayIndex == null ? n.displayIndex : c.displayIndex };
      if (k !== BOOK_STAMP) e.disable = c.disable;
      out[c.uid] = e;
      if (same(c, e)) 报告.不变 += 1;
      else 报告.更新 += 1;
    } else {
      out[c.uid] = c;
      报告.保留.push(k);
    }
  }
  const nextNames = new Set(byUid(next || {}).map((n) => String(n.comment == null ? '' : n.comment)));
  for (const c of curList) {
    if (used.has(c)) continue;
    if (!nextNames.has(String(c.comment)) && isOrig(c)) 报告.删除 += 1;
    else out[c.uid] = c;
  }
  return { entries: out, 报告 };
}

/** 清单：{ 名, 书版本, 标签, 条数, 字节, 传输字节?, 分片: [{ 文件, 条数, 字节, h53 }], 已知原版 } */
function checkManifest(m) {
  const bad = (why) => { throw new Error('世界书清单不对：' + why); };
  if (!m || typeof m !== 'object') bad('不是对象');
  if (typeof m.书版本 !== 'string' || !/^[0-9a-f]{12}$/.test(m.书版本)) bad('书版本');
  if (!Array.isArray(m.分片) || !m.分片.length) bad('分片');
  let n = 0;
  for (const p of m.分片) {
    if (!p || typeof p.文件 !== 'string' || !/^part-\d{2}\.json$/.test(p.文件)) bad('分片文件名');
    if (typeof p.h53 !== 'string' || !/^[0-9a-f]{14}$/.test(p.h53)) bad('分片哈希');
    if (!Number.isInteger(p.条数) || p.条数 <= 0) bad('分片条数');
    n += p.条数;
  }
  if (n !== m.条数) bad('条数合计');
  if (!m.已知原版 || typeof m.已知原版 !== 'object') bad('已知原版');
  return m;
}

/** 一个分片：哈希、条数、每条的字段都要对（镜像返回错误页、下到一半断了、拿错文件都会在这里被挡下） */
function checkPart(text, meta) {
  if (h53(text) !== meta.h53) throw new Error(`${meta.文件} 内容不完整或不是这一版`);
  let list;
  try { list = JSON.parse(text); } catch (_) { throw new Error(`${meta.文件} 不是 JSON`); }
  if (!Array.isArray(list) || list.length !== meta.条数) throw new Error(`${meta.文件} 条数不对`);
  for (const e of list) {
    if (!e || !Number.isInteger(e.id) || typeof e.comment !== 'string' || typeof e.content !== 'string' || !Array.isArray(e.keys)) {
      throw new Error(`${meta.文件} 里有条目格式不对`);
    }
  }
  return list;
}

/** 下载与写入。deps：{ W 主窗口, cfg: DL_BOOK, ctx() 酒馆上下文, api(name) 酒馆助手函数, generating() 正在生成？ } */
function bookFlow(deps) {
  const { W, cfg } = deps;
  const HEAD_WAIT = (cfg && cfg.headWait) || 15000;
  let memoManifest = null; // { ver, promise }
  let memoEntries = null; // { 书版本, list }

  async function version(overrideVer) {
    if (overrideVer && /^\d+\.\d+\.\d+$/.test(overrideVer)) return overrideVer;
    try {
      const R = W.__DL_REMOTE_V1__;
      if (R && typeof R.version === 'function') return await R.version(cfg);
    } catch (_) { /* 解析器出错就用保底版本 */ }
    return cfg.min;
  }
  /** 按镜像顺序取一个文件，check 不过（错误页、断了、旧缓存）就换下一个镜像；只等响应头，正文下载不设上限 */
  async function getChecked(path, ver, check) {
    const errors = [];
    for (const cdn of cfg.cdns) {
      const url = cdn + cfg.repo + '@' + ver + '/dist/book/' + path;
      const ac = new W.AbortController();
      const t = W.setTimeout(() => ac.abort(), HEAD_WAIT);
      try {
        const r = await W.fetch(url, { signal: ac.signal });
        W.clearTimeout(t);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return check(await r.text());
      } catch (e) {
        W.clearTimeout(t);
        errors.push(cdn.replace(/^https:\/\/|\/gh\/$/g, '') + ' ' + (e && e.name === 'AbortError' ? '超时' : (e && e.message) || e));
      }
    }
    throw new Error(errors.join('；'));
  }
  async function manifest(overrideVer) {
    const ver = await version(overrideVer);
    if (memoManifest && memoManifest.ver === ver) return memoManifest.promise;
    const promise = getChecked('manifest.json', ver, (t) => checkManifest(JSON.parse(t)));
    memoManifest = { ver, promise };
    promise.catch(() => { if (memoManifest && memoManifest.promise === promise) memoManifest = null; });
    return promise;
  }
  async function download(m, progress, overrideVer) {
    if (memoEntries && memoEntries.书版本 === m.书版本) return memoEntries.list;
    const ver = await version(overrideVer);
    const list = [];
    for (let i = 0; i < m.分片.length; i += 1) {
      const p = m.分片[i];
      progress({ 步: '下载', i, n: m.分片.length });
      let part = null, lastErr = null;
      for (let k = 0; k < 2 && !part; k += 1) { // 三个镜像都不行就整轮再试一次
        try { part = await getChecked(p.文件, ver, (t) => checkPart(t, p)); } catch (e) { lastErr = e; }
      }
      if (!part) throw lastErr || new Error('下载失败');
      for (const e of part) list.push(e);
    }
    if (list.length !== m.条数) throw new Error('世界书条数不对');
    memoEntries = { 书版本: m.书版本, list };
    return list;
  }
  const th = (name) => { const f = deps.api(name); if (!f) throw new Error(`酒馆助手里找不到 ${name}：请更新酒馆助手。`); return f; };
  const st = () => {
    const c = deps.ctx();
    for (const f of ['convertCharacterBook', 'saveWorldInfo', 'loadWorldInfo', 'updateWorldInfoList']) {
      if (!c || typeof c[f] !== 'function') throw new Error(`这个酒馆版本不支持脚本安装世界书（缺 ${f}）：请改用完整版卡，或更新酒馆。`);
    }
    return c;
  };
  function where() {
    const names = th('getWorldbookNames')() || [];
    const cb = th('getCharWorldbookNames')('current') || {};
    const primary = cb.primary || null;
    return { names, primary, additional: Array.isArray(cb.additional) ? cb.additional : [], target: primary || BOOK_NAME, has: !!(primary && names.includes(primary)) };
  }
  async function status() {
    const w = where();
    const data = w.has ? await st().loadWorldInfo(w.target) : null;
    let m = null, error = '';
    try { m = await manifest(); } catch (e) { error = (e && e.message) || String(e); }
    return { ...bookState({ has: w.has, data, manifest: m, error }), 书名: w.target, 清单: m };
  }
  async function write(fn) {
    if (deps.generating && deps.generating()) throw new Error('AI 正在生成，等它停下再装世界书。');
    if (W[BOOK_BUSY]) throw new Error('世界书正在写入，稍等再试。');
    W[BOOK_BUSY] = true;
    try { return await fn(); } finally { W[BOOK_BUSY] = false; }
  }
  /** 没书时装整本；有书时更新。force：要强行用新版覆盖的条目名；overrideVer：整卡热更新时显式指定的目标版本 */
  async function apply(progress = () => {}, force = null, overrideVer = null) {
    const c = st();
    const m = await manifest(overrideVer);
    const list = await download(m, progress, overrideVer);
    progress({ 步: '写入' });
    return write(async () => {
      const w = where();
      const next = c.convertCharacterBook({ name: w.target, entries: JSON.parse(JSON.stringify(list)) });
      delete next.originalData; // 酒馆只在编辑器同步关键词时可选地用它，留着世界书文件就多存一份原文
      let 报告;
      if (!w.has) {
        await c.saveWorldInfo(w.target, next, true);
        报告 = { 安装: Object.keys(next.entries).length };
      } else {
        const cur = JSON.parse(JSON.stringify((await c.loadWorldInfo(w.target)) || {}));
        const plan = planBookUpdate(bookEntries(cur), next.entries, m.已知原版, force);
        delete cur.originalData;
        await c.saveWorldInfo(w.target, { ...cur, entries: plan.entries }, true);
        报告 = plan.报告;
      }
      await c.updateWorldInfoList();
      if (!w.primary) await th('rebindCharWorldbooks')('current', { primary: w.target, additional: w.additional });
      return { 书名: w.target, 标签: m.标签, ...报告 };
    });
  }
  return { status, apply, manifest, version };
}

/** 报告写成一句话 */
function bookReportText(r) {
  if (!r) return '';
  if (r.安装) return `世界书 ${r.标签 || ''} 装好了：${r.安装} 条。`;
  const bits = [`更新 ${r.更新} 条`, r.新增 ? `新增 ${r.新增} 条` : '', r.删除 ? `删掉原版已去掉的 ${r.删除} 条` : '', r.保留.length ? `保留你改过的 ${r.保留.length} 条` : ''].filter(Boolean);
  return `世界书已更新到 ${r.标签 || '新版'}：${bits.join('，')}。`;
}

/* 斗罗剧情窗口（酒馆助手脚本）
 * build.py 在本段之前注入：共用/规则.js、ACT_INDEX（幕索引）、开局/窗口.js。
 * 规则见 设计决定.md §16.2、ADR 0004：
 *   窗口 = 锚点幕 ＋ 真实时间顺序里后面 N 幕（N 默认 4，可调 0–4）；另开当前部和下一部的“剧情篇章”索引（斗4 只开自己）。
 *   锚点：最新一层变量的 时空.当前幕 → 按 时空.外界日期 → 最新 AI 回复的 <story> → 都认不出就不动世界书。
 *   只改角色卡主世界书里两类条目：名字与幕标题完全相同的幕条目、四条剧情篇章索引；没有差异就不写。
 * 时机：AI 开写前同步一次（最多等 8 秒，quiet/dryRun 跳过；重新生成和 swipe 跳过正在被替换的那一层）；
 *       生成结束、楼层增删改、换聊天、MVU 写完变量后防抖重算；生成中忽略消息事件。所有读写排成一条队列。
 * 叙事核心（设计决定 §22）：当前聊天选了哪个核心（聊天变量“斗罗开局”里的开局记录为准，其次变量 叙事核心.核心），
 *   就只开“叙事核心·该核心·…”那几条，别的核心的条目关掉；和人物条目一样不看“自动”开关，和幕条目放在同一次写入里。
 * 世界观条目（世界观/规划.md §8）：通用一直开，当前部的开、别的部关；所在地命中的地区条目临时改蓝灯。同人物条目，不看“自动”开关。
 * 世界书（开局/世界书.js，build.py 在本段之前注入 DL_BOOK 和它）：面板里显示状态，没装时下载安装、有新版时按规则更新；
 *   正在写世界书（主窗口 __DL_BOOK_BUSY__）时本脚本跳过这一轮同步，免得两边同时整本写回。
 * 脚本按钮“剧情窗口”打开面板；设置存脚本变量。
 */
(function () {
  'use strict';
  const NAME = '斗罗剧情窗口';
  const GLOBAL = '__DL_WINDOW__';
  const BUTTON = '剧情窗口';
  const KEY_AUTO = '自动剧情窗口', KEY_N = '剧情窗口后几幕', KEY_HINT = '窗口移动时提示';
  const START_WAIT = 8000, START_GRACE = 3000;
  const SKIP_TAIL = new Set(['regenerate', 'swipe']);
  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
  const D = W.document;

  // ───────── 宿主接口 ─────────
  const api = (name) => {
    if (typeof window[name] === 'function') return window[name].bind(window);
    try { const f = W.TavernHelper && W.TavernHelper[name]; if (typeof f === 'function') return f.bind(W.TavernHelper); } catch (_) { /* 读不到 */ }
    return null;
  };
  const need = (name) => { const f = api(name); if (!f) throw new Error(`酒馆助手里找不到 ${name}：请确认酒馆助手已启用并更新到 4.8 以上。`); return f; };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };
  const EVENTS = {
    GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
    MESSAGE_RECEIVED: 'message_received', MESSAGE_SWIPED: 'message_swiped', MESSAGE_EDITED: 'message_edited',
    MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted', MESSAGE_SENT: 'message_sent', CHAT_CHANGED: 'chat_id_changed',
  };
  const stops = [];
  function listen(name, fn) {
    const eventOn = api('eventOn');
    if (!eventOn || !name) return;
    try {
      const r = eventOn(name, fn);
      stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
    } catch (_) { /* 这个事件名在当前版本里没有 */ }
  }
  const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);
  function notify(text, level = 'info') {
    (level === 'warning' ? console.warn : console.info)(`[${NAME}]`, text);
    try { W.toastr && W.toastr[level] && W.toastr[level](text, '', { timeOut: level === 'warning' ? 8000 : 3500 }); } catch (_) { /* 没有 toastr */ }
  }
  function settings() {
    let v = {};
    try { v = need('getVariables')({ type: 'script' }) || {}; } catch (_) { v = {}; }
    const off = (x) => x === false || x === 0 || /^(false|0|off|no|关|否|不)$/iu.test(String(x == null ? '' : x).trim());
    const n = Math.round(Number(v[KEY_N]));
    return {
      auto: !off(v[KEY_AUTO]),
      n: v[KEY_N] !== '' && v[KEY_N] != null && Number.isFinite(n) ? Math.min(WINDOW_MAX, Math.max(0, n)) : WINDOW_MAX,
      hint: v[KEY_HINT] != null && !off(v[KEY_HINT]),
    };
  }
  async function saveSettings(patch) { await need('insertOrAssignVariables')(patch, { type: 'script' }); }
  // 主世界书：卡上写着名字、而且这本书真的在（酒馆助手只看卡上的名字；轻量版卡在装世界书之前文件不在）
  const primaryBook = () => {
    try {
      const f = api('getCharWorldbookNames'); const r = f && f('current'); const p = (r && r.primary) || null;
      const g = api('getWorldbookNames'); const names = g ? g() : null;
      return p && (!Array.isArray(names) || names.includes(p)) ? p : null;
    } catch (_) { return null; }
  };
  const extraBooks = () => {
    try {
      const f = api('getCharWorldbookNames');
      const r = f && f('current');
      const pri = (r && r.primary) || '';
      const add = r && Array.isArray(r.additional) ? r.additional : [];
      return [...new Set(add.map((x) => String(x || '').trim()).filter((x) => x && x !== pri))];
    } catch (_) { return []; }
  };
  function statAt(id) {
    try { const v = need('getVariables')({ type: 'message', message_id: id }); const s = v && v.stat_data; return s && typeof s === 'object' && s.时空 ? s : null; } catch (_) { return null; }
  }
  // 最新一层变量和最新一条 AI 回复；skipTail：正在被重新生成或 swipe 的最后一层不算
  function latest(skipTail) {
    const c = chat();
    let end = c.length - 1;
    if (skipTail && end > 0 && c[end] && !c[end].is_user) end -= 1;
    let stat = null, story = '';
    for (let i = end; i >= 0; i -= 1) { stat = statAt(i); if (stat) break; }
    for (let i = end; i >= 0; i -= 1) if (c[i] && !c[i].is_user && !c[i].is_system) { story = String(c[i].mes || ''); break; }
    return { stat, story };
  }

  // ───────── 同步 ─────────
  const status = { book: null, plan: null, wp: null, open: null, note: '', busy: false, people: null, core: null, gf: null, bookInfo: null, bookKept: null };
  const books = bookFlow({ W, cfg: DL_BOOK, ctx, api, generating: () => generating });
  const OPENING_KEY = '斗罗开局'; // 开局脚本写的开局记录（聊天变量）
  function openingRecord() {
    try { const v = need('getVariables')({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
  }
  let chain = Promise.resolve();
  let destroyed = false;
  const run = (task) => {
    const next = chain.then(() => (destroyed ? undefined : task())).catch((e) => {
      console.warn(`[${NAME}]`, e);
      status.note = `出错了：${(e && e.message) || e}`;
      return undefined;
    });
    chain = next;
    return next;
  };
  // 表情差分：格式开关在全局变量 斗罗表情；有没有表情图问头像脚本（没启用时当没有）
  function exprFormat() {
    try { const v = need('getVariables')({ type: 'global' }); const x = v && v.斗罗表情; return x && typeof x === 'object' ? x.格式 : undefined; } catch (_) { return undefined; }
  }
  function exprHas(part) {
    try { const lib = W.DLAvatars; return !!(lib && typeof lib.exprHas === 'function' && lib.exprHas(part || '')); } catch (_) { return false; }
  }
  const isActName = (() => { const s = new Set(); for (const b of ACT_INDEX.部) for (const a of b.前史.concat(b.正篇)) s.add(a[0]); return (n) => s.has(n); })();
  async function inspect(skipTail) {
    status.book = primaryBook();
    const { stat, story } = latest(skipTail);
    status.plan = planWindow(ACT_INDEX, stat, story, settings().n);
    const part = personPart(stat, status.plan);
    if (!status.book) { status.wp = null; status.open = []; status.people = null; status.world = null; status.core = null; status.gf = null; status.sect = null; status.expr = null; return null; }
    const entries = await need('getWorldbook')(status.book);
    status.wp = status.plan ? windowPlan(ACT_INDEX, entries, status.plan) : null;
    status.people = part ? { 部: part, ...personPlan(entries, part) } : null;
    const place = stat && stat.时空 && typeof stat.时空.地点 === 'string' ? stat.时空.地点 : '';
    status.world = part ? { 部: part, 地点: place, ...worldPlan(entries, part, place) } : null;
    const rec = openingRecord();
    const core = chatCore(rec, stat);
    status.core = { 核心: core, ...corePlan(entries, core) };
    const gf = chatGf(rec, stat);
    status.gf = { 金手指: gf, ...gfPlan(entries, gf) };
    status.sect = sectPlan(entries, stat);
    status.expr = exprPlan(entries, exprWanted(exprFormat(), exprHas(part)));
    status.open = entries.filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    return entries;
  }
  let lastAnchor = null;
  async function sync({ skipTail = false, force = false } = {}) {
    const s = settings();
    if (W[BOOK_BUSY]) return { reason: 'bookBusy' };
    const entries = await inspect(skipTail);
    if (!entries) return { reason: 'book' };
    // 人物、世界观、叙事核心与金手指条目始终跟当前聊天走，不看“自动”开关
    const people = (status.people ? status.people.改动 : [])
      .concat(status.world ? status.world.改动 : [])
      .concat(status.core ? status.core.改动 : [])
      .concat(status.gf ? status.gf.改动 : [])
      .concat(status.sect ? status.sect.改动 : [])
      .concat(status.expr ? status.expr.改动 : []);
    const windowOn = (s.auto || force) && status.plan;
    const changes = people.concat(windowOn ? status.wp.改动 : []);
    let extraChanged = 0;
    const rec2 = openingRecord();
    const wantCore = status.core ? status.core.核心 : chatCore(rec2, null);
    const wantGf = status.gf ? status.gf.金手指 : chatGf(rec2, null);
    for (const eb of extraBooks()) {
      let eList = null;
      try { eList = await need('getWorldbook')(eb); } catch (_) { eList = null; }
      if (!Array.isArray(eList) || !eList.length) continue;
      const eDiff = [...corePlan(eList, wantCore).改动, ...gfPlan(eList, wantGf).改动];
      if (!eDiff.length) continue;
      const eSet = new Map(eDiff.map((x) => [x.uid, x.enabled]));
      await need('updateWorldbookWith')(eb, (list) => list.map((e) => (eSet.has(e.uid) ? { ...e, enabled: eSet.get(e.uid) } : e)), { render: 'debounced' });
      extraChanged += eDiff.length;
    }
    if (!changes.length && !extraChanged) return !s.auto && !force ? { reason: 'off' } : !status.plan ? { reason: 'unknown' } : { changed: 0 };
    if (changes.length) {
      await need('updateWorldbookWith')(status.book, (list) => applyEntryChanges(list, changes), { render: 'debounced' });
      status.open = applyEntryChanges(entries, changes).filter((e) => e.enabled && (isActName(e.name) || Object.values(INDEX_ENTRY).includes(e.name))).map((e) => e.name);
    }
    if (status.people) status.people = { ...status.people, 改动: [] };
    if (status.world) status.world = { ...status.world, 改动: [] };
    if (status.core) status.core = { ...status.core, 改动: [] };
    if (status.gf) status.gf = { ...status.gf, 改动: [] };
    if (status.sect) status.sect = { ...status.sect, 改动: [] };
    if (status.expr) status.expr = { ...status.expr, 改动: [] };
    const totalChanged = changes.length + extraChanged;
    if (!windowOn) return { changed: totalChanged, peopleOnly: true };
    status.wp = { ...status.wp, 改动: [] };
    const anchor = status.plan.锚点.名;
    if (s.hint && anchor !== lastAnchor) notify(`剧情窗口：从“${anchor}”起开 ${status.plan.幕.length} 幕`);
    lastAnchor = anchor;
    return { changed: totalChanged };
  }
  const noteOf = (r) => {
    if (!r) return status.note;
    if (r.reason === 'off') return '自动已关：幕条目没动（人物条目照常跟当前部走）。';
    if (r.peopleOnly) return `自动已关：幕条目没动；人物、世界观与叙事核心条目改了 ${r.changed} 个开关。`;
    if (r.reason === 'book') return '世界书还没装（或者没绑定），没法开关条目：点上面的“下载并安装”。';
    if (r.reason === 'bookBusy') return '世界书正在写入，这一轮先不动。';
    if (r.reason === 'unknown') return '认不出当前幕：变量里没有当前幕和外界日期，最新回复也没写 <story> 幕签。世界书没动。';
    return r.changed ? `改了 ${r.changed} 个条目的开关。` : '窗口没变，世界书没动。';
  };

  // ───────── 面板 ─────────
  // 手机上酒馆给 <html> 加了 transform 且高度为 0，fixed 元素会以它为参照、贴到屏幕顶端外。
  // 所以先铺一层写明 100dvh 高的透明层，面板在层里按 absolute 定位。
  const CSS = `
#dlw-layer{position:fixed;top:0;left:0;right:0;height:100vh;height:100dvh;z-index:9990;pointer-events:none}
#dlw-layer[hidden]{display:none}
#dlw-panel{pointer-events:auto;--bg:#10141c;--bg2:#171c27;--ink:#E6E3DA;--ink2:#A9AEBB;--ink3:#788093;--line:#2C3342;--line2:#465066;--acc:#7FB6E8;--acc-ink:#0b0e14;--warn:#E3A541;
  position:absolute;z-index:1;right:max(12px,env(safe-area-inset-right));bottom:max(84px,calc(env(safe-area-inset-bottom) + 84px));width:min(380px,calc(100vw - 24px));max-height:min(620px,calc(100dvh - 120px));
  display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border:1px solid var(--line2);box-shadow:0 18px 50px rgba(0,0,0,.45);font:14px/1.55 system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
#dlw-panel[hidden]{display:none}
html[data-dl-theme="shouzha"] #dlw-panel{--bg:#F2EDE1;--bg2:#EBE4D3;--ink:#1E1C19;--ink2:#4C473D;--ink3:#6B6558;--line:#C9BFA8;--line2:#2B2924;--acc:#1F4E79;--acc-ink:#F4EFE3;--warn:#8A4B1F;box-shadow:0 14px 40px rgba(40,30,10,.25)}
html[data-dl-theme="zhongduan"] #dlw-panel{--bg:#14181B;--bg2:#1A2025;--ink:#D5DDE2;--ink2:#9BA9B3;--ink3:#7C8A94;--line:#2F3C46;--line2:#4B5C68;--acc:#55C7DC;--acc-ink:#0C1114;--warn:#E2A63F}
html[data-dl-theme="senlin"] #dlw-panel{--bg:#0F1A15;--bg2:#15231C;--ink:#E6E0CF;--ink2:#AAB09A;--ink3:#8A957F;--line:#2B3D31;--line2:#4E6A4B;--acc:#6FE3C4;--acc-ink:#0A130F;--warn:#D9A441}
#dlw-panel *{box-sizing:border-box}
#dlw-panel header{display:flex;align-items:center;gap:10px;padding:10px 6px 10px 14px;border-bottom:1px solid var(--line)}
#dlw-panel header b{flex:1;font-size:15px;letter-spacing:.2em}
#dlw-panel button{font:inherit;color:inherit;cursor:pointer}
#dlw-panel .x{width:40px;height:40px;background:none;border:0;color:var(--ink2);font-size:20px;line-height:1}
#dlw-panel .x:hover{color:var(--ink)}
#dlw-panel .body{overflow-y:auto;padding:12px 14px 14px;overscroll-behavior:contain}
#dlw-panel .row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
#dlw-panel .lbl{color:var(--ink2);letter-spacing:.1em;font-size:13px}
#dlw-panel .tg{display:inline-flex;align-items:center;gap:8px;min-height:40px;background:none;border:0;padding:0;color:var(--ink2)}
#dlw-panel .tg i{position:relative;width:36px;height:18px;border:1px solid var(--line2)}
#dlw-panel .tg i::after{content:"";position:absolute;top:3px;left:3px;width:10px;height:10px;background:var(--ink3);transition:left .2s}
#dlw-panel .tg[aria-pressed="true"]{color:var(--ink)}
#dlw-panel .tg[aria-pressed="true"] i{border-color:var(--acc)}
#dlw-panel .tg[aria-pressed="true"] i::after{left:21px;background:var(--acc)}
#dlw-panel .seg{display:inline-flex;border:1px solid var(--line2)}
#dlw-panel .seg button{min-width:38px;min-height:36px;background:none;border:0;border-left:1px solid var(--line2);color:var(--ink2)}
#dlw-panel .seg button:first-child{border-left:0}
#dlw-panel .seg button[aria-pressed="true"]{background:var(--acc);color:var(--acc-ink);font-weight:600}
#dlw-panel h6{margin:14px 0 6px;font-size:12px;font-weight:600;letter-spacing:.24em;color:var(--ink3)}
#dlw-panel ol,#dlw-panel ul{margin:0;padding:0;list-style:none}
#dlw-panel li{position:relative;padding:3px 0 3px 22px;font-size:13.5px;color:var(--ink2)}
#dlw-panel ol{counter-reset:w}
#dlw-panel ol li::before{counter-increment:w;content:counter(w);position:absolute;left:0;width:14px;text-align:right;font:11px/1.9 ui-monospace,Consolas,monospace;color:var(--ink3)}
#dlw-panel ul li::before{content:"";position:absolute;left:6px;top:.85em;width:5px;height:5px;background:var(--ink3);transform:rotate(45deg)}
#dlw-panel li.me{color:var(--acc)}
#dlw-panel li.miss{color:var(--warn)}
#dlw-panel li small{margin-left:6px;color:var(--ink3);font-size:11.5px}
#dlw-panel .src{font-size:12.5px;color:var(--ink3)}
#dlw-panel .note{margin:12px 0 0;padding:8px 10px;border-left:2px solid var(--acc);background:var(--bg2);font-size:13px;color:var(--ink2)}
#dlw-panel .note:empty{display:none}
#dlw-panel footer{padding:10px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}
#dlw-panel .go{width:100%;min-height:44px;border:0;background:var(--acc);color:var(--acc-ink);font-weight:600;letter-spacing:.14em;clip-path:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}
#dlw-panel .go[disabled]{filter:grayscale(.8) brightness(.7);cursor:default}
@media (max-width:520px){#dlw-panel{left:12px;right:12px;width:auto;bottom:max(12px,env(safe-area-inset-bottom))}}`;
  let panel = null, layer = null;
  const el = (tag, attrs, ...kids) => {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(typeof c === 'string' ? D.createTextNode(c) : c);
    return n;
  };
  function render() {
    if (!panel || panel.hidden) return;
    const s = settings(), plan = status.plan, wp = status.wp;
    const body = el('div', { class: 'body' });
    body.append(
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: '自动开关' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.auto), onclick: () => act(async () => { await saveSettings({ [KEY_AUTO]: !s.auto }); status.note = !s.auto ? noteOf(await sync()) : '自动已关：之后不再改世界书。'; }) }, el('i'), s.auto ? '开' : '关')),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: '锚点后再开几幕' }),
        el('div', { class: 'seg', role: 'group' }, [0, 1, 2, 3, 4].map((k) => el('button', { 'aria-pressed': String(k === s.n), onclick: () => act(async () => { await saveSettings({ [KEY_N]: k }); status.note = s.auto ? noteOf(await sync()) : (await inspect(), ''); }) }, String(k))))),
      el('div', { class: 'row' }, el('span', { class: 'lbl', text: '窗口移动时提示' }),
        el('button', { class: 'tg', 'aria-pressed': String(s.hint), onclick: () => act(() => saveSettings({ [KEY_HINT]: !s.hint })) }, el('i'), s.hint ? '开' : '关')));
    body.append(el('h6', { text: '锚点幕' }));
    if (!plan) body.append(el('p', { class: 'src', text: status.busy ? '正在读取……' : '认不出当前幕（变量里没有当前幕和外界日期，最新回复也没有 <story> 幕签）。' }));
    else {
      const from = { 变量: '取自变量 时空.当前幕', 日期: '按外界日期推定（当前幕为空：前史或幕间）', story: '取自最新回复的 <story> 幕签（变量里没有时空）' }[plan.来自];
      body.append(el('div', { text: plan.锚点.名 }), el('div', { class: 'src', text: `${PART_TITLE[plan.部] || plan.部} · ${from}` }));
      const miss = new Set((wp && wp.缺幕) || []);
      body.append(el('h6', { text: `剧情窗口 · ${plan.幕.length} 幕` }),
        el('ol', {}, plan.幕.map((n) => el('li', { class: (n === plan.锚点.名 ? 'me ' : '') + (miss.has(n) ? 'miss' : '') }, n, miss.has(n) ? el('small', { text: '世界书里没有' }) : null))),
        el('h6', { text: '剧情篇章索引' }), el('ul', {}, plan.索引.map((n) => el('li', { text: n }))));
    }
    if (status.open) {
      const want = new Set(plan ? plan.幕.concat(plan.索引) : []);
      const extra = status.open.filter((n) => !want.has(n));
      if (extra.length) body.append(el('h6', { text: '另外开着的幕条目' }), el('ul', {}, extra.map((n) => el('li', { text: n }))));
    }
    body.append(el('h6', { text: '人物条目' }),
      el('p', { class: 'src', text: status.people ? `只开 ${status.people.部}：${status.people.开着} 条（人设和人物总览，不受自动开关影响）` : '还不知道当前部，人物条目没动。' }));
    if (status.world && status.world.开着) body.append(el('h6', { text: '世界观条目' }),
      el('p', { class: 'src', text: `开着 ${status.world.开着} 条（通用＋${status.world.部}；地区、势力靠关键词进提示词）` + (status.world.常驻.length ? `；所在地“${status.world.地点}”常驻：${status.world.常驻.map((n) => n.split('·').pop()).join('、')}` : '') }));
    if (status.core && (status.core.核心 || status.core.开着)) body.append(el('h6', { text: '叙事核心' }),
      el('p', { class: 'src', text: status.core.核心 ? `${((typeof coreInfoOf === 'function' ? coreInfoOf(status.core.核心, W) : CORE_INFO[status.core.核心]) || {}).全名 || status.core.核心}：开着 ${status.core.开着} 条（跟着本聊天的开局选择，不受自动开关影响）` : '本聊天没选叙事核心，核心条目全关。' }));
    if (status.gf && (status.gf.金手指 || status.gf.开着)) body.append(el('h6', { text: '金手指' }),
      el('p', { class: 'src', text: status.gf.金手指 ? `${status.gf.金手指}：开着 ${status.gf.开着} 条（跟着本聊天的开局选择，不受自动开关影响）` : '本聊天没选金手指，金手指条目全关。' }));
    const bk = status.bookInfo;
    body.append(el('h6', { text: '世界书' }), el('p', { class: 'src', text: bk ? bk.文字 : '正在检查…' }));
    if (bk && bk.动作) body.append(el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => bookAct(null) }, bk.动作));
    if (status.bookKept && status.bookKept.length) {
      body.append(el('p', { class: 'src', text: `保留了你或创意工坊改过的 ${status.bookKept.length} 条：${status.bookKept.slice(0, 12).join('、')}${status.bookKept.length > 12 ? ' 等' : ''}。` }),
        el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => bookAct(status.bookKept) }, '这些也换成新版（工坊作品要重装）'));
    }
    body.append(el('p', { class: 'note', text: status.note || '' }));
    const go = el('button', { class: 'go', disabled: status.busy ? true : null, onclick: () => act(async () => { status.note = noteOf(await sync({ force: true })); }) }, status.busy ? '正在重算……' : '按当前楼层重算');
    panel.replaceChildren(
      el('header', {}, el('b', { text: '剧情窗口' }), el('button', { class: 'x', 'aria-label': '关闭', title: '关闭', onclick: () => togglePanel(false) }, '×')),
      body, el('footer', {}, go));
  }
  // 世界书：装、更新（force：把“保留”的那些也换成新版）。写完重算一次，按当前部和幕开关条目
  function bookAct(force) {
    return act(async () => {
      const r = await books.apply((x) => { status.note = x.步 === '下载' ? `正在下载世界书（${x.i + 1}/${x.n}）…` : '正在写入世界书…'; render(); }, force);
      status.bookKept = r.保留 && r.保留.length ? r.保留 : null;
      status.bookInfo = await books.status();
      const done = noteOf(await sync({ force: true }));
      status.note = bookReportText(r) + ' ' + done;
    });
  }
  function refreshBookInfo() {
    books.status().then((x) => { status.bookInfo = x; render(); }, (e) => { status.bookInfo = { 文字: `世界书状态读不出来：${(e && e.message) || e}` }; render(); });
  }
  async function act(fn) {
    status.busy = true; status.note = ''; render();
    try { await run(fn); } catch (e) { status.note = `出错了：${(e && e.message) || e}`; }
    status.busy = false; render();
  }
  function togglePanel(force) {
    if (!panel) {
      let st = D.getElementById('dlw-style');
      if (!st) { st = D.createElement('style'); st.id = 'dlw-style'; D.head.append(st); }
      st.textContent = CSS;
      panel = el('section', { id: 'dlw-panel', role: 'dialog', 'aria-label': '剧情窗口', hidden: true });
      panel.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') togglePanel(false); });
      layer = el('div', { id: 'dlw-layer', hidden: true }, panel);
      D.body.append(layer);
    }
    const show = force == null ? panel.hidden : force;
    panel.hidden = !show;
    layer.hidden = !show;
    if (show) { status.note = ''; status.busy = true; render(); refreshBookInfo(); run(() => inspect(false)).then(() => { status.busy = false; render(); }); }
  }

  // ───────── 什么时候算 ─────────
  let generating = false, startedAt = 0, timer = 0;
  const isGen = () => { const v = D.body && D.body.dataset && D.body.dataset.generating; return v === undefined ? null : v === 'true'; };
  const busy = () => generating && (Date.now() - startedAt < START_GRACE || isGen() !== false);
  const cancel = () => { if (timer) { W.clearTimeout(timer); timer = 0; } };
  function schedule(delay = 120) {
    if (destroyed) return;
    cancel();
    timer = W.setTimeout(() => { timer = 0; if (!busy()) run(() => sync()).then(render); }, delay);
  }
  function onStart(type, _opts, dryRun) {
    if (dryRun || type === 'quiet') return undefined;
    generating = true; startedAt = Date.now(); cancel();
    const task = run(() => sync({ skipTail: SKIP_TAIL.has(type) })).then(render);
    return Promise.race([task, new Promise((r) => W.setTimeout(r, START_WAIT))]);
  }
  const settle = () => { generating = false; schedule(); };

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    cancel();
    for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
    if (layer) layer.remove();
    const st = D.getElementById('dlw-style');
    if (st) st.remove();
    try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
  }
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
    W[GLOBAL] = { destroy, sync: (o) => run(() => sync(o)), status: () => ({ ...status, settings: settings() }), open: () => togglePanel(true) };
    on('GENERATION_STARTED', onStart);
    on('GENERATION_ENDED', settle);
    on('GENERATION_STOPPED', settle);
    on('CHAT_CHANGED', () => { lastAnchor = null; settle(); });
    for (const k of ['MESSAGE_RECEIVED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED', 'MESSAGE_UPDATED', 'MESSAGE_DELETED']) on(k, () => { if (!busy()) schedule(); });
    const mvuOn = () => { const m = window.Mvu || W.Mvu; if (m && m.events) listen(m.events.VARIABLE_UPDATE_ENDED, () => { if (!busy()) schedule(); }); };
    if (window.Mvu || W.Mvu) mvuOn();
    else { try { const w = api('waitGlobalInitialized'); if (w) Promise.resolve(w('Mvu')).then(mvuOn, () => {}); } catch (_) { /* 没有 MVU 就只靠酒馆事件 */ } }
    try { const ev = api('getButtonEvent'); if (ev) listen(ev(BUTTON), () => togglePanel()); } catch (_) { /* 没有按钮接口 */ }
    const onWsChange = () => { if (!busy()) schedule(); };
    for (const evName of ['dl-workshop-changed', 'dl-ext-registry-changed', 'dl-expr-changed', 'dl-avatars-ready']) {
      try { W.addEventListener(evName, onWsChange); stops.push(() => W.removeEventListener(evName, onWsChange)); } catch (_) { /* ignore */ }
    }
    schedule(0);
  }
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] 启动失败`, e); }
})();

// 斗罗远程正文结束
