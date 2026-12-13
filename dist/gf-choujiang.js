// 斗罗远程正文 gf-choujiang.js 3.5.1
// 斗罗金手指·抽奖：由 源码/build.py 生成，勿手改。逻辑见 源码/金手指/类型/抽奖.js，主页面见 源码/金手指/页面/，接线见 源码/金手指/入口.js。
import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

const GF = "抽奖";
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

/* 气运 · 共用规则（纯函数，不碰 DOM、不碰宿主）
 * 开局建档（选词条、听天由命、死劫期限、写进变量）和金手指（抽奖 / 签到换出词条）共用。
 * 依赖：共用/规则.js（fmtDate、splitKey、dayNo、keyOfDay、addDays）；词条库 LUCK_LIB 由调用方传入
 *      （构建时 共用/气运词条库.js 定义 const LUCK_LIB，和本文件拼在同一作用域）。
 * 规则出处：设计决定 §24.3；气运金手指/审查记录.md 第一段 A1、A3、Q5。
 * 词条对象照 Gemini 词条库的字段：名称 品阶 类别 适用 简介 效果 代价 晋阶 化解 死劫{条件,预警,期限规则} 互斥 风味。
 */

const LUCK_TIERS = Object.freeze(['彩', '金', '红', '紫', '黄', '白', '厄', '绝']);
const LUCK_POS_TIERS = Object.freeze(['彩', '金', '红', '紫', '黄', '白']);
const LUCK_TYPES = Object.freeze(['人类魂师', '魂兽', '神祇']);
const LUCK_CATS = Object.freeze(['命格', '体质', '血脉', '机缘', '心性']);
const LUCK_FITS = Object.freeze(['通用', '人类魂师', '魂兽', '神祇']);
const LUCK_WORKSHOP_VAR = '斗罗工坊气运';
const LUCK_WORKSHOP_LS = 'dl-workshop-luck:v1';
const LUCK_BUILTIN_PACK = '原版';
// 开局：正面基础 3 个名额；每背一个厄运 +1；厄运最多 3 个；开局彩最多 1、金最多 2
const LUCK_OPEN = Object.freeze({ 基础: 3, 厄运: 3, 彩: 1, 金: 2 });
// 听天由命抽正面时的品阶权重
const LUCK_WEIGHT = Object.freeze({ 彩: 1, 金: 3, 红: 6, 紫: 10, 黄: 12, 白: 12 });

const isLuckBad = (e) => !!e && (e.品阶 === '厄' || e.品阶 === '绝');
const luckFits = (e, type) => !!e && (e.适用.includes('通用') || e.适用.includes(type));
const luckTierRank = (t) => { const i = LUCK_TIERS.indexOf(t); return i < 0 ? LUCK_TIERS.length : i; };
const luckCharLen = (s) => [...String(s || '')].length;

function luckHostWin(win) {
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

/** 校验单条工坊气运词条（契约 #11 §2）：严禁与原版重名，返回 { ok, item?, why? } */
function validateLuckItem(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: '词条须为对象' };
  const name = typeof raw.名称 === 'string' ? raw.名称.trim() : '';
  const nLen = luckCharLen(name);
  if (!nLen || nLen > 8 || /[\s/]/u.test(name)) return { ok: false, why: '词条名称须为 1~8 字且不含空白或斜杠' };
  if (builtinNames && builtinNames.has(name)) return { ok: false, why: `词条「${name}」与原版词条重名` };

  const tier = typeof raw.品阶 === 'string' ? raw.品阶.trim() : '';
  if (!LUCK_TIERS.includes(tier)) return { ok: false, why: `「${name}」品阶无效：${tier}` };

  const cat = typeof raw.类别 === 'string' ? raw.类别.trim() : '';
  if (!LUCK_CATS.includes(cat)) return { ok: false, why: `「${name}」类别无效：${cat}` };

  if (!Array.isArray(raw.适用) || !raw.适用.length) return { ok: false, why: `「${name}」适用须为非空数组` };
  const fits = [];
  for (const x of raw.适用) {
    const s = typeof x === 'string' ? x.trim() : '';
    if (!LUCK_FITS.includes(s)) return { ok: false, why: `「${name}」适用项无效：${s}` };
    if (!fits.includes(s)) fits.push(s);
  }

  const brief = typeof raw.简介 === 'string' ? raw.简介.trim() : '';
  if (!brief || luckCharLen(brief) > 28) return { ok: false, why: `「${name}」简介须为 1~28 字` };

  const eff = typeof raw.效果 === 'string' ? raw.效果.trim() : '';
  if (!eff || luckCharLen(eff) > 80) return { ok: false, why: `「${name}」效果须为 1~80 字` };

  const bad = tier === '厄' || tier === '绝';
  let cost = null;
  if (raw.代价 != null && raw.代价 !== '') {
    if (typeof raw.代价 !== 'string') return { ok: false, why: `「${name}」代价须为字符串或 null` };
    const c = raw.代价.trim();
    if (!c || luckCharLen(c) > 60) return { ok: false, why: `「${name}」代价须为 1~60 字` };
    cost = c;
  }
  if (bad && !cost) return { ok: false, why: `「${name}」为厄/绝品阶，代价必填` };

  let promo = null;
  if (raw.晋阶 != null) {
    if (bad || tier === '彩') return { ok: false, why: `「${name}」（${tier}阶）晋阶须为 null` };
    if (typeof raw.晋阶 !== 'object' || Array.isArray(raw.晋阶)) return { ok: false, why: `「${name}」晋阶须为对象或 null` };
    const cond = typeof raw.晋阶.条件 === 'string' ? raw.晋阶.条件.trim() : '';
    const nextEff = typeof raw.晋阶.晋阶后效果 === 'string' ? raw.晋阶.晋阶后效果.trim() : '';
    let nextName = null;
    if (raw.晋阶.晋阶后名称 != null && raw.晋阶.晋阶后名称 !== '') {
      if (typeof raw.晋阶.晋阶后名称 !== 'string') return { ok: false, why: `「${name}」晋阶后名称须为字符串或 null` };
      nextName = raw.晋阶.晋阶后名称.trim();
      if (!nextName || luckCharLen(nextName) > 8 || /[\s/]/u.test(nextName)) return { ok: false, why: `「${name}」晋阶后名称须为 1~8 字` };
    }
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」晋阶条件须为 1~40 字` };
    if (!nextEff || luckCharLen(nextEff) > 80) return { ok: false, why: `「${name}」晋阶后效果须为 1~80 字` };
    promo = { 条件: cond, 晋阶后名称: nextName, 晋阶后效果: nextEff };
  }

  let resolve = null;
  if (bad) {
    if (!raw.化解 || typeof raw.化解 !== 'object' || Array.isArray(raw.化解)) return { ok: false, why: `「${name}」化解条件必填` };
    const cond = typeof raw.化解.条件 === 'string' ? raw.化解.条件.trim() : '';
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」化解条件须为 1~40 字` };
    resolve = { 条件: cond };
  } else if (raw.化解 != null) {
    return { ok: false, why: `「${name}」正面词条化解须为 null` };
  }

  let doom = null;
  if (tier === '绝') {
    if (!raw.死劫 || typeof raw.死劫 !== 'object' || Array.isArray(raw.死劫)) return { ok: false, why: `「${name}」绝阶死劫必填` };
    const cond = typeof raw.死劫.条件 === 'string' ? raw.死劫.条件.trim() : '';
    if (!cond || luckCharLen(cond) > 40) return { ok: false, why: `「${name}」死劫条件须为 1~40 字` };
    if (!Array.isArray(raw.死劫.预警) || raw.死劫.预警.length !== 3) return { ok: false, why: `「${name}」死劫预警须为 3 段文本` };
    const warns = [];
    for (const w of raw.死劫.预警) {
      const ws = typeof w === 'string' ? w.trim() : '';
      if (!ws || luckCharLen(ws) > 40) return { ok: false, why: `「${name}」死劫预警每段须为 1~40 字` };
      warns.push(ws);
    }
    let rule = null;
    if (raw.死劫.期限规则 != null) {
      const rr = raw.死劫.期限规则;
      if (typeof rr !== 'object' || Array.isArray(rr)) return { ok: false, why: `「${name}」死劫期限规则须为对象或 null` };
      if (rr.类型 !== '年龄' && rr.类型 !== '开局后') return { ok: false, why: `「${name}」死劫期限规则类型无效` };
      const val = Number(rr.值);
      if (!Number.isInteger(val) || val <= 0) return { ok: false, why: `「${name}」死劫期限规则值须为正整数` };
      rule = { 类型: rr.类型, 值: val };
    }
    doom = { 条件: cond, 预警: warns, 期限规则: rule };
  } else if (raw.死劫 != null) {
    return { ok: false, why: `「${name}」非绝阶死劫须为 null` };
  }

  const clash = [];
  if (raw.互斥 != null) {
    if (!Array.isArray(raw.互斥) || raw.互斥.length > 8) return { ok: false, why: `「${name}」互斥须为不超过 8 项的数组` };
    for (const x of raw.互斥) {
      const s = typeof x === 'string' ? x.trim() : '';
      if (!s || luckCharLen(s) > 8) return { ok: false, why: `「${name}」互斥项须为 1~8 字` };
      if (s !== name && !clash.includes(s)) clash.push(s);
    }
  }

  let flavor = '';
  if (raw.风味 != null && raw.风味 !== '') {
    if (typeof raw.风味 !== 'string') return { ok: false, why: `「${name}」风味须为字符串` };
    flavor = raw.风味.trim();
    if (luckCharLen(flavor) > 40) return { ok: false, why: `「${name}」风味不超过 40 字` };
  }

  const item = {
    名称: name, 品阶: tier, 类别: cat, 适用: fits, 简介: brief, 效果: eff, 代价: cost,
    晋阶: promo, 化解: resolve, 死劫: doom, 互斥: clash,
  };
  if (flavor) item.风味 = flavor;
  return { ok: true, item };
}

/** 校验一个工坊气运词条包：{ key?, 包名, 词条: [...] } */
function validateLuckPack(raw, builtinNames) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, why: '气运包须为对象', errors: ['气运包须为对象'] };
  const packName = [...String(raw.包名 || raw.作品名 || raw.key || '').trim()].slice(0, 24).join('');
  if (!packName || packName === LUCK_BUILTIN_PACK || packName === '全部') {
    return { ok: false, why: '包名无效或与保留名冲突', errors: ['包名无效或与保留名冲突'] };
  }
  if (!Array.isArray(raw.词条) || !raw.词条.length) {
    return { ok: false, why: `「${packName}」词条列表为空`, errors: [`「${packName}」词条列表为空`] };
  }
  const items = [], errors = [], seen = new Set();
  for (const it of raw.词条) {
    const r = validateLuckItem(it, builtinNames);
    if (!r.ok) { errors.push(r.why); continue; }
    if (seen.has(r.item.名称)) { errors.push(`「${r.item.名称}」在包内重复`); continue; }
    seen.add(r.item.名称);
    items.push(r.item);
  }
  if (!items.length) return { ok: false, why: errors[0] || `「${packName}」没有有效词条`, errors };
  return {
    ok: true,
    pack: {
      key: String(raw.key || packName).trim(),
      包名: packName,
      词条: items,
      作品: raw.作品 || null,
      作品名: raw.作品名 || packName,
      版本: raw.版本 || 1,
      角色: raw.角色 ? String(raw.角色).trim() : '',
    },
    errors,
  };
}

function luckCurrentCharCandidates(win) {
  const W = luckHostWin(win);
  const out = new Set();
  const add = (v) => { if (v != null && String(v).trim()) out.add(String(v).trim()); };
  try { if (typeof getCurrentCharacterName === 'function') add(getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try { if (W && typeof W.getCurrentCharacterName === 'function') add(W.getCurrentCharacterName()); } catch (_) { /* ignore */ }
  try {
    const c = W && W.SillyTavern && typeof W.SillyTavern.getContext === 'function' ? W.SillyTavern.getContext() : null;
    if (c) {
      add(c.name2);
      if (c.characterId != null) {
        add(c.characterId);
        const ch = Array.isArray(c.characters) ? c.characters[c.characterId] : null;
        if (ch) { add(ch.name); add(ch.avatar); }
      }
    }
  } catch (_) { /* ignore */ }
  return out;
}

/** 读取宿主全局变量“斗罗工坊气运”（localStorage 兜底）+ DLExt 注册的气运包，并按角色过滤 */
function readWorkshopLuckRows(win) {
  const W = luckHostWin(win);
  let rows = null;
  const tryGet = (fn) => {
    if (typeof fn !== 'function') return null;
    try {
      const v = fn({ type: 'global' });
      return v && Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : null;
    } catch (_) { return null; }
  };
  rows = tryGet(typeof getVariables === 'function' ? getVariables : null)
    || tryGet(W && W.getVariables)
    || (W && W.Mvu && typeof W.Mvu.getMvuData === 'function' ? (() => {
      try { const v = W.Mvu.getMvuData({ type: 'global' }); return v && Array.isArray(v[LUCK_WORKSHOP_VAR]) ? v[LUCK_WORKSHOP_VAR] : null; } catch (_) { return null; }
    })() : null);

  if ((!rows || !rows.length) && W && W.localStorage) {
    try {
      const raw = W.localStorage.getItem(LUCK_WORKSHOP_LS);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) rows = parsed;
      else if (parsed && Array.isArray(parsed.packs)) rows = parsed.packs;
    } catch (_) { /* ignore */ }
  }

  const list = Array.isArray(rows) ? rows.slice() : [];
  const extLuck = W && W.__DL_EXT__ && W.__DL_EXT__.luck;
  if (extLuck && typeof extLuck.values === 'function') {
    for (const rec of extLuck.values()) {
      if (rec && !rec.destroyed && rec.pack) list.push(rec.pack);
    }
  }

  const chars = luckCurrentCharCandidates(W);
  return list.filter((r) => {
    if (!r || typeof r !== 'object') return false;
    const role = r.角色 != null ? String(r.角色).trim() : '';
    if (role && chars.size && !chars.has(role)) return false;
    return true;
  });
}

/** 把工坊气运包合并到原版词条库（不改动原版 LUCK_LIB 对象；原版 115 条永不被覆盖） */
function mergeWorkshopLuck(baseLib, rawRows, baseNotes) {
  const baseItems = (baseLib && Array.isArray(baseLib.词条)) ? baseLib.词条 : [];
  const builtinNames = new Set(baseItems.map((e) => e.名称));
  const notes = Object.assign({}, baseNotes || {});
  for (const e of baseItems) {
    if (!notes[e.名称]) {
      notes[e.名称] = e.死劫 ? { 简介: e.简介, 预警: e.死劫.预警 } : { 简介: e.简介 };
    }
  }
  const rows = Array.isArray(rawRows) ? rawRows : [];
  if (!rows.length) {
    return {
      lib: baseLib,
      notes,
      packs: [{ key: LUCK_BUILTIN_PACK, 包名: LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }],
      packOf: new Map(baseItems.map((e) => [e.名称, LUCK_BUILTIN_PACK])),
      errors: [],
    };
  }

  const taken = new Set(builtinNames);
  const packOf = new Map(baseItems.map((e) => [e.名称, LUCK_BUILTIN_PACK]));
  const merged = baseItems.slice();
  const packs = [{ key: LUCK_BUILTIN_PACK, 包名: LUCK_BUILTIN_PACK, count: baseItems.length, builtin: true }];
  const packIndex = new Map();
  const errors = [];

  for (const raw of rows) {
    const v = validateLuckPack(raw, builtinNames);
    if (!v.ok) { errors.push(...v.errors); continue; }
    if (v.errors.length) errors.push(...v.errors);
    const pName = v.pack.包名;
    let added = 0;
    for (const it of v.pack.词条) {
      if (taken.has(it.名称)) { errors.push(`「${it.名称}」与其他词条包重名，已跳过`); continue; }
      taken.add(it.名称);
      const copy = { ...it };
      Object.defineProperty(copy, '_pack', { value: pName, enumerable: false });
      merged.push(copy);
      packOf.set(it.名称, pName);
      notes[it.名称] = it.死劫 ? { 简介: it.简介, 预警: it.死劫.预警, 包名: pName } : { 简介: it.简介, 包名: pName };
      added += 1;
    }
    if (added > 0) {
      if (packIndex.has(pName)) {
        packs[packIndex.get(pName)].count += added;
      } else {
        packIndex.set(pName, packs.length);
        packs.push({ key: v.pack.key || pName, 包名: pName, count: added, builtin: false });
      }
    }
  }

  if (merged.length === baseItems.length) {
    return { lib: baseLib, notes, packs, packOf, errors };
  }
  const lib = { ...baseLib, 词条: merged };
  Object.defineProperty(lib, '_packOf', { value: packOf, enumerable: false });
  Object.defineProperty(lib, '_packs', { value: packs, enumerable: false });
  return { lib, notes, packs, packOf, errors };
}

function luckPackOf(lib, name) {
  if (lib && lib._packOf && typeof lib._packOf.get === 'function') return lib._packOf.get(name) || LUCK_BUILTIN_PACK;
  return LUCK_BUILTIN_PACK;
}

function getLuckPacks(baseLib, win) {
  const lib = getLuckLib(baseLib, win);
  if (lib && Array.isArray(lib._packs)) return lib._packs;
  const n = lib && Array.isArray(lib.词条) ? lib.词条.length : 0;
  return [{ key: LUCK_BUILTIN_PACK, 包名: LUCK_BUILTIN_PACK, count: n, builtin: true }];
}

function getLuckLib(baseLib, win) {
  const W = luckHostWin(win);
  if (!baseLib) {
    return W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.lib === 'function' ? W.__DL_LUCK__.lib() : null;
  }
  if (W && W.__DL_LUCK__ && W.__DL_LUCK__._base === baseLib && typeof W.__DL_LUCK__.lib === 'function') {
    return W.__DL_LUCK__.lib();
  }
  const rows = readWorkshopLuckRows(W);
  if (!rows.length) return baseLib;
  return mergeWorkshopLuck(baseLib, rows).lib;
}

function getLuckNotes(baseNotes, win) {
  const W = luckHostWin(win);
  if (W && W.__DL_LUCK__ && typeof W.__DL_LUCK__.notes === 'function') {
    return Object.assign({}, baseNotes || {}, W.__DL_LUCK__.notes());
  }
  return baseNotes || {};
}

/** 在主窗口挂载 __DL_LUCK__ 与 DLLuckRebuild()，监听 dl-workshop-changed 自动重算并派发 dl-luck-changed */
function installLuckRuntime(win, baseLib, baseNotes) {
  const W = luckHostWin(win);
  if (!W || !baseLib) return null;
  if (W.__DL_LUCK__ && typeof W.__DL_LUCK__.detach === 'function') {
    try { W.__DL_LUCK__.detach(); } catch (_) { /* ignore */ }
  }
  let state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
  function rebuild(opts) {
    state = mergeWorkshopLuck(baseLib, readWorkshopLuckRows(W), baseNotes);
    if (!opts || opts.emit !== false) {
      try {
        const Ev = W.CustomEvent || W.Event;
        if (typeof W.dispatchEvent === 'function' && typeof Ev === 'function') {
          W.dispatchEvent(new Ev('dl-luck-changed'));
        }
      } catch (_) { /* ignore */ }
    }
    return state.lib;
  }
  const onWs = () => rebuild({ emit: true });
  try { if (typeof W.addEventListener === 'function') W.addEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
  const api = {
    _base: baseLib,
    rebuild,
    lib: () => state.lib,
    notes: () => state.notes,
    packs: () => state.packs,
    packOf: (name) => state.packOf.get(name) || LUCK_BUILTIN_PACK,
    errors: () => state.errors.slice(),
    validateItem: validateLuckItem,
    validatePack: validateLuckPack,
    detach() {
      try { if (typeof W.removeEventListener === 'function') W.removeEventListener('dl-workshop-changed', onWs); } catch (_) { /* ignore */ }
    },
  };
  W.__DL_LUCK__ = api;
  W.DLLuckRebuild = rebuild;
  return api;
}

const LUCK_MAPS = new WeakMap();
/** 名称 → 词条 */
function luckIndex(lib) {
  let m = LUCK_MAPS.get(lib);
  if (!m) { m = new Map(lib.词条.map((e) => [e.名称, e])); LUCK_MAPS.set(lib, m); }
  return m;
}

/** 已选词条的计数：pos 正面、neg 厄运、各品阶、cap 正面名额 */
function luckCounts(lib, names) {
  const by = luckIndex(lib);
  const c = { pos: 0, neg: 0, 彩: 0, 金: 0, 红: 0, 紫: 0, 黄: 0, 白: 0, 厄: 0, 绝: 0 };
  for (const n of names) {
    const e = by.get(n);
    if (!e) continue;
    if (isLuckBad(e)) c.neg += 1; else c.pos += 1;
    c[e.品阶] += 1;
  }
  c.cap = LUCK_OPEN.基础 + Math.min(c.neg, LUCK_OPEN.厄运);
  return c;
}

/** 和已选里哪一条互斥（双向查）；没有返回 null */
function luckClash(lib, names, e) {
  const by = luckIndex(lib);
  return names.find((n) => n !== e.名称 && ((e.互斥 || []).includes(n) || ((by.get(n) || {}).互斥 || []).includes(e.名称))) || null;
}

/** 年龄型死劫（审查 A1）：年龄不明，或已到 N−1 岁，开局就会应验——这条不给选。返回原因或 null */
function luckAgeBlock(e, age) {
  const rule = e && e.死劫 && e.死劫.期限规则;
  if (!rule || rule.类型 !== '年龄') return null;
  if (age == null || !Number.isFinite(age)) return `这条的死劫按年龄算，先在“身份”里填年龄`;
  if (age >= rule.值 - 1) return `主角已经 ${age} 岁，离 ${rule.值} 岁的死劫太近，开局就会应验`;
  return null;
}

/** 点一下这条能不能选 / 放下。ctx = { type: 主角类型, age: 年龄|null }。返回 { ok, why, remove } */
function luckCheck(lib, names, name, ctx) {
  const e = luckIndex(lib).get(name);
  if (!e) return { ok: false, why: '词条库里没有这一条' };
  if (names.includes(name)) {
    if (isLuckBad(e)) {
      const c = luckCounts(lib, names);
      if (c.pos > c.cap - 1) return { ok: false, why: `放下它会少一个名额：先放下一个正面词条（现在 ${c.pos}/${c.cap}）` };
    }
    return { ok: true, remove: true };
  }
  if (!luckFits(e, ctx.type)) return { ok: false, why: `这条只给${e.适用.join('、')}` };
  const age = luckAgeBlock(e, ctx.age);
  if (age) return { ok: false, why: age };
  const cl = luckClash(lib, names, e);
  if (cl) return { ok: false, why: `和「${cl}」互斥` };
  const c = luckCounts(lib, names);
  if (isLuckBad(e)) return c.neg >= LUCK_OPEN.厄运 ? { ok: false, why: `厄运词条最多 ${LUCK_OPEN.厄运} 个` } : { ok: true };
  if (c.pos >= c.cap) return { ok: false, why: c.neg < LUCK_OPEN.厄运 ? `正面名额满了（${c.pos}/${c.cap}）。再背一个厄运词条，就能多一个名额` : `正面名额满了（${c.pos}/${c.cap}）` };
  if (e.品阶 === '彩' && c.彩 >= LUCK_OPEN.彩) return { ok: false, why: `彩阶开局最多 ${LUCK_OPEN.彩} 个` };
  if (e.品阶 === '金' && c.金 >= LUCK_OPEN.金) return { ok: false, why: `金阶开局最多 ${LUCK_OPEN.金} 个` };
  return { ok: true };
}

/** 选上或放下；返回 { ok, why?, names: 新数组, added, entry } —— 不改传入的数组 */
function luckToggle(lib, names, name, ctx) {
  const r = luckCheck(lib, names, name, ctx);
  if (!r.ok) return { ok: false, why: r.why, names: names.slice() };
  const next = r.remove ? names.filter((n) => n !== name) : names.concat(name);
  return { ok: true, names: next, added: !r.remove, entry: luckIndex(lib).get(name) };
}

/** 听天由命（审查 Q5）：按主角类型过滤 → 勾了就先抽 1–2 个厄运 → 正面按品阶权重抽满名额；
 *  每一抽都过 luckCheck（互斥、彩 1 金 2、年龄型死劫）。rand 可传种子随机，测试用 */
function luckRandom(lib, ctx, withNeg, rand = Math.random, packFilter = null) {
  let names = [];
  const allowPack = typeof packFilter === 'function'
    ? packFilter
    : (packFilter && typeof packFilter.has === 'function')
      ? (e) => packFilter.has(luckPackOf(lib, e.名称))
      : Array.isArray(packFilter)
        ? (e) => packFilter.includes(luckPackOf(lib, e.名称))
        : null;
  const pool = lib.词条.filter((e) => luckFits(e, ctx.type) && (!allowPack || allowPack(e)));
  const okNow = (e) => !names.includes(e.名称) && luckCheck(lib, names, e.名称, ctx).ok;
  if (withNeg) {
    const k = 1 + Math.floor(rand() * 2);
    for (let i = 0; i < k; i++) {
      const cand = pool.filter((e) => isLuckBad(e) && okNow(e));
      if (!cand.length) break;
      names = names.concat(cand[Math.floor(rand() * cand.length)].名称);
    }
  }
  for (let guard = 0; guard < 40; guard++) {
    const c = luckCounts(lib, names);
    if (c.pos >= c.cap) break;
    const cand = pool.filter((e) => !isLuckBad(e) && okNow(e));
    if (!cand.length) break;
    const tot = cand.reduce((s, e) => s + LUCK_WEIGHT[e.品阶], 0);
    let r = rand() * tot;
    const e = cand.find((x) => (r -= LUCK_WEIGHT[x.品阶]) <= 0) || cand[cand.length - 1];
    names = names.concat(e.名称);
  }
  return names;
}

/** 落笔前整体核对（换了主角类型、改了年龄、读旧存档以后都可能不合规）。返回问题列表（字符串） */
function luckIssues(lib, names, ctx) {
  const by = luckIndex(lib), out = [];
  const seen = new Set();
  for (const n of names) {
    if (seen.has(n)) { out.push(`「${n}」选了两次`); continue; }
    seen.add(n);
    const e = by.get(n);
    if (!e) { out.push(`「${n}」不在词条库里了，放下它`); continue; }
    if (!luckFits(e, ctx.type)) out.push(`「${n}」只给${e.适用.join('、')}，和现在的主角类型（${ctx.type}）不合，放下它`);
    const age = luckAgeBlock(e, ctx.age);
    if (age) out.push(`「${n}」：${age}`);
  }
  const known = [...seen].filter((n) => by.has(n));
  for (let i = 0; i < known.length; i++) {
    for (let j = i + 1; j < known.length; j++) {
      const a = by.get(known[i]), b = by.get(known[j]);
      if ((a.互斥 || []).includes(b.名称) || (b.互斥 || []).includes(a.名称)) out.push(`「${a.名称}」和「${b.名称}」互斥，放下一个`);
    }
  }
  const c = luckCounts(lib, known);
  if (c.neg > LUCK_OPEN.厄运) out.push(`厄运词条最多 ${LUCK_OPEN.厄运} 个（现在 ${c.neg} 个）`);
  if (c.pos > c.cap) out.push(`正面词条超出名额（${c.pos}/${c.cap}）`);
  if (c.彩 > LUCK_OPEN.彩) out.push(`彩阶开局最多 ${LUCK_OPEN.彩} 个`);
  if (c.金 > LUCK_OPEN.金) out.push(`金阶开局最多 ${LUCK_OPEN.金} 个`);
  return out;
}

/** 绝的死劫期限：年龄型 = 开局日 + (N − 年龄) 年（审查 A1）；开局后型 = 开局日 + N 天；没有期限规则返回 null。
 *  startKey 是日期键（规则.js 的 年*10000+月*100+日）；返回“斗罗历…年…月…日” */
function luckDeadline(e, startKey, age) {
  const rule = e && e.死劫 && e.死劫.期限规则;
  if (!rule || startKey == null) return null;
  if (rule.类型 === '开局后') return fmtDate(addDays(startKey, rule.值));
  if (rule.类型 === '年龄') {
    if (age == null || !Number.isFinite(age) || age >= rule.值) return null;
    let k = startKey + (rule.值 - age) * 10000;
    if (keyOfDay(dayNo(k)) !== k) k -= 1; // 平年没有 2 月 29 日，落到 28 日
    return fmtDate(k);
  }
  return null;
}

/** 词条库里的一条 → 变量里的一条（来源“开局”）。倒计时交给 ZOD 算 */
function luckEntry(e, startKey, age) {
  const bad = isLuckBad(e);
  return {
    品阶: e.品阶, 类别: e.类别, 效果: e.效果, 代价: e.代价 || null, 状态: '生效',
    晋阶: !bad && e.品阶 !== '彩' && e.晋阶 ? { 条件: e.晋阶.条件, 进度: '', 晋阶后名称: e.晋阶.晋阶后名称 || null, 晋阶后效果: e.晋阶.晋阶后效果 } : null,
    化解: bad && e.化解 ? { 条件: e.化解.条件 } : null,
    死劫: e.品阶 === '绝' && e.死劫 ? { 条件: e.死劫.条件, 劫兆: '未显', 期限: luckDeadline(e, startKey, age) } : null,
    来源: '开局', 获得日期: startKey == null ? null : fmtDate(startKey),
  };
}

/** 开局写进 /主角/气运 的整块：词条按品阶排（彩→白→厄→绝），名称是键 */
function luckBlock(lib, names, startKey, age) {
  const by = luckIndex(lib);
  const list = [...new Set(names)].map((n) => by.get(n)).filter(Boolean)
    .map((e, i) => [e, i]).sort((a, b) => luckTierRank(a[0].品阶) - luckTierRank(b[0].品阶) || a[1] - b[1]).map(([e]) => e);
  return { 词条: Object.fromEntries(list.map((e) => [e.名称, luckEntry(e, startKey, age)])), 结局: null };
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

/* 气运词条库：由 源码/build.py 从 气运金手指/gemini交付/气运/词条库.json 与 扩充数据/气运扩充.json 合并生成，勿手改。
 * 改扩充词条去改 扩充数据/气运扩充.json，再跑一次 build.py。 */
const LUCK_LIB = {
 "词条": [
  {
   "名称": "位面钟灵",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "天地垂青，险局自有位面气数暗护",
   "效果": "每部遇绝境或异象可触发一次位面回护，天地元素偏助主角挡下同大层次绝杀一击；闭关破境吸纳翻倍，易引动神考线索（不直接获神位）。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "天煞孤星",
    "神陨天罚",
    "宿敌索命"
   ],
   "风味": "山河有灵，苍天偏爱此间一人。"
  },
  {
   "名称": "瑞兽临世",
   "品阶": "彩",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "祥瑞汇身，滋养百兽且引动气数接引",
   "效果": "周身祥瑞滋养同族，亲近魂兽修为大增并愿自发护道；自身渡天劫时雷威大减，与强者建立深厚因果后可触发属性接引，令双方底蕴同涨。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩",
    "天劫倍至",
    "天煞孤星"
   ],
   "风味": "一兽承国运，万林沐金辉。"
  },
  {
   "名称": "众念归宗",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "亿兆香火念力回流，稳固神位根基",
   "效果": "凡间敬仰可跨界凝为念力回流，激战中神力与神识回复骤增；催动神位权柄消耗减半，可借信众祈愿隔界显圣护佑一人，不逾当前神阶大层次。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚",
    "神位生裂",
    "众叛亲离"
   ],
   "风味": "众生念起处，神座永不倾。"
  },
  {
   "名称": "万劫不磨",
   "品阶": "彩",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "筋骨百炼不崩，承受极限反噬而不毁",
   "效果": "超限吸环、多骨同融、凝双魂核或渡天劫时，爆体走火风险降至极低；每次重伤痊愈体魄与魂力底蕴永久精进，且极难受非神级剧毒冰火侵蚀。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "环噬之躯",
    "毒脉反噬",
    "残躯早夭",
    "武魂崩解"
   ],
   "风味": "千锤炼玉骨，万劫见真身。"
  },
  {
   "名称": "机缘天成",
   "品阶": "彩",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "险地必逢奇遇，先人一步截得秘藏",
   "效果": "每逢探索秘境、险地或大势节点，必额外发现一处隐藏机缘（仙草、古籍、魂骨线索或奇材），先一步识破他人秘宝破绽；所获外物皆契合且守封顶。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "散财童子"
   ],
   "风味": "别人九死寻无路，你脚下正是秘藏门。"
  },
  {
   "名称": "逆命争锋",
   "品阶": "彩",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "战意压服绝境，越级死斗每能破限",
   "效果": "面对同大层次高阶强敌时战意澄澈，免疫恐惧与常规精神干扰，越级条件全面放大；每场生死血战可临阵悟出自创魂技雏形或震松一道修为瓶颈。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂"
   ],
   "风味": "天堑虽高，犹敢递出一剑。"
  },
  {
   "名称": "鸿运齐天",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "绝路常转奇遇，择宝探秘总占先机",
   "效果": "涉足险地或跌入绝境时，极易意外发现古人洞府、秘境残址或仙草矿脉线索；拍卖、抽签或择宝时总能凭直觉挑中价值最高且最契合自身之物。",
   "代价": null,
   "晋阶": {
    "条件": "凭奇遇改写本部至少两处重大局势并名动大陆",
    "晋阶后名称": "气运所钟",
    "晋阶后效果": "每部主动探秘或卷入大势皆可得一次改局奇缘，所遇神考与秘藏线索必留余地；同大层次危局下，天地环境与偶发天象可暗助脱险一次。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "山穷水尽处，偏有仙光引前程。"
  },
  {
   "名称": "绝处逢生",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "死局必留生门，每部危机关头险死还生",
   "效果": "遭遇足以致命的伏击、围杀或失控险情时，每部至多两次必生意外变故（地陷、援军偶至或敌招微偏），助主角留命脱身，但难挡跨大层次正面碾压。",
   "代价": null,
   "晋阶": {
    "条件": "三次于重伤垂危之境反杀劲敌或绝地翻盘",
    "晋阶后名称": null,
    "晋阶后效果": "濒死之际必触发一次潜能回光与生机牵引，同大层次杀招难致当场毙命；重伤脱险后常因祸得福悟出保命绝招或撞见疗伤奇珍。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "残躯早夭"
   ],
   "风味": "十死无生局，总为你留一隙天光。"
  },
  {
   "名称": "天命归心",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "自带领袖气象，易揽当世豪杰与势力拥戴",
   "效果": "立宗、领军或招揽奇才时，对方初始戒心大减且易折服归附；麾下与同行同伴受主角号令时士气、配合俱增，所建势力扩张速度与凝聚力远超常人。",
   "代价": null,
   "晋阶": {
    "条件": "统领一方顶尖势力或联军扭转本部大战胜负",
    "晋阶后名称": "人皇气象",
    "晋阶后效果": "大义或实利旗帜所指，跨势力号召力倍增；绝境决战能令全军战意凝而不散，甚至令中立强者与游散封号斗罗主动投效听调。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "众叛亲离",
    "众怒公敌"
   ],
   "风味": "振臂一呼，自有风云随行。"
  },
  {
   "名称": "武魂通玄",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "人类魂师"
   ],
   "简介": "武魂深藏蜕变潜能，易引二次觉醒与共鸣",
   "效果": "修至关键节点或炼化高阶仙草、契合魂灵时，大幅提升武魂良性变异或二次觉醒机会；与互补武魂具天然共鸣，显著降低武魂融合技磨合门槛。",
   "代价": null,
   "晋阶": {
    "条件": "促成一次武魂进化或创成高阶武魂融合技",
    "晋阶后名称": "本源通神",
    "晋阶后效果": "武魂底蕴圆融无瑕，高阶魂环与魂骨契合近乎完美；七环武魂真身无虚弱反噬，武魂融合技威力较寻常组合再拔高一筹。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "武魂崩解"
   ],
   "风味": "凡胎藏真龙，只待风云化渊。"
  },
  {
   "名称": "双核天成",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "魂力自成气旋，凝聚双魂核反噬大减",
   "效果": "魂力运转自带旋涡吸纳之势，中低阶修炼与回气显著提速；冲击封号与极限斗罗凝聚单魂核及双魂核（阴阳互补或同位共振）时，爆体风险骤降。",
   "代价": null,
   "晋阶": {
    "条件": "成功凝成双魂核或九环圆满稳固魂海",
    "晋阶后名称": "混元魂核",
    "晋阶后效果": "双魂核生生不息，久战只要不遭毁灭性重创，魂力几乎源源不绝；施展高耗魂技与领域负荷减半，且能随时平复魂力震荡。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "魂力漏斗"
   ],
   "风味": "丹田旋沧海，一息纳八荒。"
  },
  {
   "名称": "凶兽真身",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "体藏远古凶兽霸血，渡劫与化形皆具奇威",
   "效果": "同修为年限下气血、鳞甲与魂兽技威势远胜同族，直面人类封号威压毫不怯阵；渡天劫时兽躯韧性大增，化形重修后亦留一缕太古兽威与体魄底蕴。",
   "代价": null,
   "晋阶": {
    "条件": "正面渡过一次十万年天劫或力挫同阶顶尖强者",
    "晋阶后名称": "太古兽皇",
    "晋阶后效果": "举手投足自带太古兽压，寻常万年魂兽望风伏首；本命兽技与领域威能暴涨，兽躯愈合惊人，渡后续大劫时生机底蕴更厚。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩",
    "血脉排斥"
   ],
   "风味": "十万年血脉未寒，一声长啸震山林。"
  },
  {
   "名称": "神降无碍",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "深谙下界秩序，行走凡尘少受位面排斥",
   "效果": "真身下界或隔界投影时，位面秩序压制与神界规矩追责大为缓和，可更从容地收敛神力干涉凡间局势；分身投影损耗锐减，不易提前溃散。",
   "代价": null,
   "晋阶": {
    "条件": "未触神界裁决前提下悄然改写一界大势",
    "晋阶后名称": "踏尘神尊",
    "晋阶后效果": "出入凡尘如履平地，既可彻底敛去神威规避常规监察，又能以极小代价将神力折算为凡间可控伟力，长驻人间不伤本源。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚",
    "神位生裂"
   ],
   "风味": "高居九天外，亦可踏红尘。"
  },
  {
   "名称": "神考垂青",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "气息契合古神残意，极易引动高阶神考",
   "效果": "踏入古神遗迹、秘岛等留痕之地或展露极致意志时，极易引来先辈神祇青睐并开启高阶神考；领悟考题真意更快，过考淬炼更厚（不直接赐神位）。",
   "代价": null,
   "晋阶": {
    "条件": "连过三项高阶神考或赢得神器深度认可",
    "晋阶后名称": "神选之子",
    "晋阶后效果": "与神考及神器亲和度增长极快，临近抹杀级考核失败时可多得一次重整契机；所获神赐魂环或神器回应总能补足自身最大短板。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "神陨天罚",
    "绝命死契"
   ],
   "风味": "诸神垂眸万载，唯你应召而来。"
  },
  {
   "名称": "以战养道",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "越战越勇，在棋逢对手的血斗中迅猛破境",
   "效果": "每历一场势均力敌或略处下风的实战，战后魂力凝实度与招式掌控大幅精进，易在鏖战中震松瓶颈；连番高强度搏杀不显疲软，越到后程锋芒越盛。",
   "代价": "久居安逸且连月无实战切磋时，静坐闭关进境转慢、心绪易生躁郁。",
   "晋阶": {
    "条件": "于同大层次以弱胜强击败十名以上成名劲敌",
    "晋阶后名称": null,
    "晋阶后效果": "战斗中受创只要未失战力，气势与招式锐度反增不减，能迅速勘破强敌招式循环与魂技衔接缝隙，于绝战中强行催熟绝技。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "冥想静心"
   ],
   "风味": "静室修不出真锋，唯有血战证道途。"
  },
  {
   "名称": "器道神匠",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "锻造暗器与魂导器一点即通，成器易生灵性",
   "效果": "研习锻造、暗器、魂导器或斗铠法阵事半功倍，成器成色与融合度远超常人；亲手铸就或温养的本命器物极易通灵，冲击高阶锻造不易炸炉毁材。",
   "代价": null,
   "晋阶": {
    "条件": "亲手铸成一件震动当世的绝品器物或高字斗铠",
    "晋阶后名称": "造化神工",
    "晋阶后效果": "经手炼制之暗器、魂导器或斗铠部件皆浑然天成，引动元素之劫时成功率大增且少伤气血；持自制器物临敌契合臻至化境。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "百炼千锤落，顽铁亦有魂。"
  },
  {
   "名称": "灵台明镜",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "识海澄澈如镜，诸般幻魅难侵且洞穿虚妄",
   "效果": "精神之海坚稳无瑕，同大层次精神冲击、幻境、魅惑及邪魂侵蚀极难动摇心神；与人周旋对伪饰格外敏锐，破译古阵与凝聚精神领域速度倍增。",
   "代价": null,
   "晋阶": {
    "条件": "正面勘破强敌精神领域或识破足以倾覆势力的暗局",
    "晋阶后名称": "太虚神镜",
    "晋阶后效果": "精神防御坚不可摧，可反震同阶精神窥伺并瞬间锁敌方位；对决时能于电光火石间预判对手出招轨路与魂技破绽。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂",
    "邪念夺舍"
   ],
   "风味": "明镜照寒渊，万邪不能移。"
  },
  {
   "名称": "仙草圣体",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "百草相亲，服食天材地宝药力尽化底蕴",
   "效果": "吞服仙草、奇珍丹药或吸纳珍稀植物能量时无排异狂暴之忧，药力化用近乎圆满且额外固本培元；身处灵地秘境修炼时天地灵气汇聚倍增。",
   "代价": null,
   "晋阶": {
    "条件": "炼化至少三株稀世仙草或顶尖奇珍并圆满消化",
    "晋阶后名称": "万木朝宗",
    "晋阶后效果": "凡服奇珍皆可激发潜藏药性、催动体魄与武魂深层蜕变；对一切凡俗植物毒瘴与寄生天然免疫，临近药草秘境自有感应。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "毒脉反噬"
   ],
   "风味": "草木本无情，偏为玉骨开。"
  },
  {
   "名称": "越限承环",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "经脉坚韧超常，吸收魂环年限上限大增",
   "效果": "常规吸收魂环时，安全承受年限较同阶常人高出约五成（如第一环可达六百余年，依环递升），超限冲击爆体风险大减，所成魂技更凝实。",
   "代价": null,
   "晋阶": {
    "条件": "连续三次成功吸收大幅超出常规上限的魂环",
    "晋阶后名称": "万环归宗",
    "晋阶后效果": "吸环与融合高阶魂灵的承受极限近乎翻倍，可驯化微有冲突的魂兽属性，且既有魂环随主角修为精进缓慢滋长年限。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "环噬之躯",
    "病骨支离"
   ],
   "风味": "常人止步处，正是我启程时。"
  },
  {
   "名称": "魂骨缘深",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "猎魂探秘易遇奇骨，融合顺遂成长更快",
   "效果": "击败高阶魂兽或探索古强者遗迹时，产出魂骨与外附魂骨的几率远胜常人，且更易贴合自身武魂属性；融骨排斥微弱、成长更快（仍守七部位唯一）。",
   "代价": null,
   "晋阶": {
    "条件": "集齐至少三块高年限魂骨或一块外附魂骨",
    "晋阶后名称": "神骨天成",
    "晋阶后效果": "体内多块魂骨间产生隐性共鸣，联动催动魂骨技时魂力损耗锐减且威力互增，魂骨随主人修为成长的上限大幅拓宽。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "万中无一骨，偏自入怀来。"
  },
  {
   "名称": "领域先觉",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "洞悉领域韵律，早年可触领域门槛",
   "效果": "身陷敌方领域时受压制幅度减半，能迅速摸清对方领域流转破绽；自身在机缘、高阶魂环或试炼中极易悟出天赋领域或提前催生领域雏形。",
   "代价": null,
   "晋阶": {
    "条件": "正面击破一处封号级领域并修成自身完整领域",
    "晋阶后名称": "万域独尊",
    "晋阶后效果": "自身领域展开迅捷且深借环境地利，与同阶领域相撞天然占优，双领域或领域与魂技切换之间几乎不留空隙。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂"
   ],
   "风味": "一念开界域，天地入掌中。"
  },
  {
   "名称": "血脉压制",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "体蕴上位血脉威压，震慑同源兽武魂与魂兽",
   "效果": "对敌同源下位兽武魂或低阶魂兽时，可释无形血脉威压令其魂力运转迟滞、招式威能下滑一两成；面对高阶血脉反压亦能稳住气血不溃。",
   "代价": null,
   "晋阶": {
    "条件": "正面交锋中以血脉威势压服三名顶尖兽武魂或凶兽",
    "晋阶后名称": "皇血镇世",
    "晋阶后效果": "血脉威压可化作实质气势场，重压同源魂师与魂兽并震散寻常精神干扰，危急时引动气血沸腾短时拔升体魄战力。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥"
   ],
   "风味": "血脉有尊卑，见皇岂敢不低头。"
  },
  {
   "名称": "大器晚成",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "前半程厚积薄发，跨入高阶后破境如潮",
   "效果": "五十级（或万年修为）前修炼不显惊艳但根基奇稳；越过中阶分水岭后，冲击七十级真身、九十级封号与九十五级分水岭时领悟骤增，极少死卡瓶颈。",
   "代价": null,
   "晋阶": {
    "条件": "跨入九十级封号或渡过十万年大限且根基圆满",
    "晋阶后名称": null,
    "晋阶后效果": "九十五级以上每级领悟耗时较常人缩短大半，魂力底蕴浑厚绵长，同级久战中持久力与爆发上限均稳压强敌一头。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "早慧早折"
   ],
   "风味": "蛰伏十载无人问，一朝破云天下惊。"
  },
  {
   "名称": "以杀证道",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "杀气凝而不散，百战血火淬炼冰冷杀意",
   "效果": "斩杀强敌或历经惨烈厮杀后，杀气不蚀理智反凝为实质锋芒；战斗释放杀意可震慑弱敌、削弱其反应，且极易借杀伐试炼修成杀气领域或绝技。",
   "代价": "日常眉宇自带凛冽寒意，百姓与温和正派初见易生畏惧戒心。",
   "晋阶": {
    "条件": "历经百战不失本心并手刃一名同阶宿敌",
    "晋阶后名称": "修罗剑心",
    "晋阶后效果": "杀意收发由心，敛息如常人，爆发可令同阶对手心神震颤、魂技起手慢上半拍，并免疫狂暴嗜血类心智侵蚀。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "面善无害",
    "魂兽亲和",
    "猫狗亲近"
   ],
   "风味": "杀气入骨不入魔，剑锋所指皆寒霜。"
  },
  {
   "名称": "桃花照命",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "风仪出众红尘缘深，易与当世俊杰结宿缘",
   "效果": "与容貌、才情或地位出众的人物深交时，对方天然易生好感与好奇，情意增长阻力大减；危难关头常有倾慕主角之人暗中报信、赠宝或出面周旋。",
   "代价": null,
   "晋阶": {
    "条件": "与至少两位当世核心人物缔结生死不渝的深厚情意",
    "晋阶后名称": "红尘绝恋",
    "晋阶后效果": "与情意深厚之人并肩作战心意相通，武魂融合技与合击契合度暴涨；主角陷险时身边亲近之人总能第一时间生出感应。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "情劫噬心"
   ],
   "风味": "一见倾心易，同行共白头难，偏你两相全。"
  },
  {
   "名称": "万兽共尊",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "天生林野王者威仪，百兽听调不犯领地",
   "效果": "身处魂兽聚居地时，除宿敌外寻常万年以下魂兽绝不主动袭扰，更可驱使中低阶魂兽警戒、探路或迟滞追兵；危急时可唤周边族群短时助阵。",
   "代价": null,
   "晋阶": {
    "条件": "统御一方魂兽领地并正面击溃人类封号猎魂队",
    "晋阶后名称": "百兽之王",
    "晋阶后效果": "威名远播整片山林或海域，连高阶万年魂兽亦愿奉命听调，领地动静尽收耳目，遭强敌围剿可引动小规模兽潮突围。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩"
   ],
   "风味": "深林百兽皆低首，此地谁敢动刀兵。"
  },
  {
   "名称": "劫雷锻骨",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "引天劫雷霆洗炼筋骨，化生死劫为大造化",
   "效果": "面对雷属性攻势或渡修为天劫时，抗伤能力远胜同族，更能吞引残余雷霆淬炼筋骨；每次硬扛雷击或渡劫后，修为年限额外暴涨且肉身更强。",
   "代价": null,
   "晋阶": {
    "条件": "硬抗一次完整天劫或雷属性封号绝技而不倒",
    "晋阶后名称": "雷劫化龙",
    "晋阶后效果": "攻势自带一缕天劫破魔雷韵，对防御魂技与领域具额外穿透力；后续再迎大劫更能引雷淬魂、令修为连跨台阶。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天劫倍至",
    "病骨支离"
   ],
   "风味": "天雷本欲绝吾命，反替吾身铸金鳞。"
  },
  {
   "名称": "权柄余韵",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神位权柄留痕绵长，所立赐福与封印难散",
   "效果": "动用神位权柄布下赐福、封印或改造一方地界后，效用时限与范围翻倍；所立神契与印记极难被非神王级外力抹去，且可随时借印记隔空感应异动。",
   "代价": null,
   "晋阶": {
    "条件": "在凡间留下一处历经岁月而不衰的神迹或道统",
    "晋阶后名称": "神泽万古",
    "晋阶后效果": "权柄遗泽可化常驻界域，庇佑信众与亲眷免受邪祟侵扰；主角于自身神迹范围内交战时，神力回流加快且权柄威能再增一成。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂",
    "神陨天罚"
   ],
   "风味": "神步虽远去，余威镇山河。"
  },
  {
   "名称": "神装自孕",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "神装神器与神识相融，受损自愈并渐生妙用",
   "效果": "随身神器、神装或高字斗铠激战受损后，置入神识温养数日即可自行修复，不必四处寻觅奇材；长期温养还能持续拉升亲和度并激发守护微效。",
   "代价": null,
   "晋阶": {
    "条件": "以神识将一件神装或神器温养至完全圆融",
    "晋阶后名称": "神兵化一",
    "晋阶后效果": "神器神装如臂使指，召唤切换近乎瞬发且消耗大减，战时可替本体分担一次同阶重击反震，保神躯核心无恙。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂"
   ],
   "风味": "神识日夜养，金甲自有灵。"
  },
  {
   "名称": "燃血焚躯",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "绝境主动焚血换力，短时爆发惊世战力",
   "效果": "陷生死死斗时可主动燃动气血，接下来数息至一炷香内魂力爆发、力速骤升一截（触发强力爆发状态），足以在同大层次险局中强行一击定胜负。",
   "代价": "战后气血亏空，连虚三至五日，期间陷入虚弱限制且魂力回流大减。",
   "晋阶": {
    "条件": "凭燃血爆发三次逆斩强敌且未留永久暗伤",
    "晋阶后名称": "浴血修罗",
    "晋阶后效果": "燃血爆发时限延长且战后虚弱大减，燃血期间免疫一般痛觉与迟缓控制，更可强行崩开一次同阶禁锢类魂技。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭",
    "火候老辣"
   ],
   "风味": "宁作焚身三息火，不做阶下苟活人。"
  },
  {
   "名称": "名师引路",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "贵人缘深，歧路常逢隐世高人倾囊指点",
   "效果": "陷入修为瓶颈、武魂困境或流落异乡时，极易偶遇隐世封号斗罗、学院泰斗或绝学传人赏识，不仅愿指点修行秘诀，危急时亦可能出面庇护一二。",
   "代价": null,
   "晋阶": {
    "条件": "得至少两位隐世高人真传并青出于蓝",
    "晋阶后名称": "薪火传人",
    "晋阶后效果": "极易获准阅览顶尖宗门或学院核心秘藏，研习自创魂技、秘法与高阶理论事半功倍，行走天下自带尊崇师门体面。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "众叛亲离"
   ],
   "风味": "千里马常有，偏你步步逢伯乐。"
  },
  {
   "名称": "精神海阔",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "识海辽阔浑厚，承载魂灵与神识蜕变极快",
   "效果": "精神力修炼增速显著，承载高阶魂灵、精神类魂骨与抵御精神探查的容量远超同修为魂师；同阶精神威压更厚，极难被精神系强敌震伤识海。",
   "代价": null,
   "晋阶": {
    "条件": "精神力步入封号级或灵域境并凭威压慑服同阶",
    "晋阶后名称": "沧溟识海",
    "晋阶后效果": "识海浩瀚无垠，可分心精细操控多件器物或复数魂技并行施法，迈向神元境或灵识化神时壁垒大为削薄。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂",
    "邪念夺舍"
   ],
   "风味": "一念纳沧溟，识海宽如天。"
  },
  {
   "名称": "机关算尽",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "城府谋略深沉，擅设暗局借势制衡群雄",
   "效果": "筹划设伏、诱敌深入或周旋于皇室宗门之间时，总能提前看出隐患并备妥后手；布局成势常能以弱筹码撬动大势力互耗，借刀破局而不沾因果。",
   "代价": null,
   "晋阶": {
    "条件": "不靠武力碾压，单凭智谋瓦解一桩强敌大局",
    "晋阶后名称": "执棋天下",
    "晋阶后效果": "洞察人心弱点与势力利害如掌上观纹，每次落子皆能逼对手入两难死地；面对他人连环阴谋亦极难被彻底蒙蔽。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "天下皆棋盘，众生多在算中行。"
  },
  {
   "名称": "商海通神",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "鉴宝生财无往不利，以雄厚财力撬动资源",
   "效果": "对奇珍、稀金与魂骨行情直觉极准，常在黑市与拍卖会捡漏神材；经手商路利润丰厚，筹措修炼资源、打造器物与收买绝密情报从不捉襟见肘。",
   "代价": null,
   "晋阶": {
    "条件": "凭财富与商脉左右一城或一宗的战略资源命脉",
    "晋阶后名称": "富可敌国",
    "晋阶后效果": "商网遍及大陆要冲，任何奇药稀金与绝密情报皆能砸出渠道购得，更可凭财力资助顶尖势力或聘请强者出手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "金流所至处，奇珍自叩门。"
  },
  {
   "名称": "借势化力",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "招式圆转如水，善卸蛮力并引敌招反噬",
   "效果": "面对强攻猛击或重器砸落时，能精准卸去三成以上冲击并顺势引偏敌招；连绵缠斗中每化解一记重击，自身下一次反击的穿透与准度随之攀升。",
   "代价": null,
   "晋阶": {
    "条件": "以柔克刚正面击败高出一环以上的强攻系劲敌",
    "晋阶后名称": "四两拨千斤",
    "晋阶后效果": "卸力反击出神入化，甚至能将同阶远程魂技或射线偏折回引敌阵，令强攻劲敌投鼠忌器、越打越窘。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "任尔千钧力，入我太极皆成风。"
  },
  {
   "名称": "潜影无踪",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "敛息藏形天成，潜伏刺探与遁逃堪称一绝",
   "效果": "主动收敛魂力与杀气时，同大层次高出一两小阶强者亦难觉察踪迹；借阴影草木或人群脱身极难被锁定追踪，暗中奇袭首击必带出其不意破防优势。",
   "代价": null,
   "晋阶": {
    "条件": "在封号级或同阶强敌眼皮下潜入核心重地全身而退",
    "晋阶后名称": "无影无相",
    "晋阶后效果": "身形气息与环境融为一体，寻常精神扫描与警戒法阵难响警报；脱战数息即可抹尽行迹，顶尖敏攻也难追寻去向。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "众星捧月"
   ],
   "风味": "来无影，去无尘，唯留空影惊敌魂。"
  },
  {
   "名称": "化形隐息",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "化形重修兽气尽敛，难被封号斗罗一眼看破",
   "效果": "魂兽化形行走人世时，寻常封号斗罗若不贴身深查极难察觉魂兽真身；重修阶段自凝魂环底蕴更厚，且不易触发人类猎魂者的本能警觉。",
   "代价": null,
   "晋阶": {
    "条件": "化形状态下安稳突破七环成熟期且未曾暴露真身",
    "晋阶后名称": "人兽无间",
    "晋阶后效果": "除极限斗罗持秘宝贴身查验或神祇外，世间无人能辨魂兽出身；重修临近九十级化神期时可提前唤回部分本体底蕴。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩",
    "煞气外露"
   ],
   "风味": "褪尽鳞羽入红尘，谁识旧日林中王。"
  },
  {
   "名称": "兽域天成",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "身契原生山海地利，主场作战威势大增",
   "效果": "身处契合自身属性的原生环境（森林、极北、深海、火山等）时，魂力恢复与速度大增，本命魂兽技威力提升约两成，且更易提前摸到魂兽领域门槛。",
   "代价": null,
   "晋阶": {
    "条件": "在原生主场击退或斩杀一名强闯领地的封号级强敌",
    "晋阶后名称": "沧海桑田",
    "晋阶后效果": "可在方圆百丈内牵引地脉元气微调局部环境，即便离开原生老巢作战，亦能凭空营造利于自身的弱化主场。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "一草一木皆我臂，千里山河作我盾。"
  },
  {
   "名称": "神识洞微",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "神祇"
   ],
   "简介": "神识凝丝隐蔽探查，不易触怒同阶强者",
   "效果": "神识远距侦察纤细无声，同阶神祇或准神极难发觉窥伺而视作挑衅；对空间裂隙、隐蔽杀阵与伪装身份的细微违和格外敏锐，常先一步防备暗算。",
   "代价": null,
   "晋阶": {
    "条件": "凭神识暗查提前化解一次同阶强敌设下的绝杀埋伏",
    "晋阶后名称": "明察秋毫",
    "晋阶后效果": "神识如丝穿透重重遮蔽，既可精准锁定敌方弱点与魂核虚实，更能百里之外无声传讯而不被他人截听。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "游丝拂千里，无声见真章。"
  },
  {
   "名称": "百毒不侵",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "经脉奇异，凡俗剧毒迷烟难以伤及肺腑",
   "效果": "遭遇非神级剧毒、迷烟、麻痹药剂或毒系魂技时，毒效大幅减弱且易自行逼出；日常接触毒草或炼制毒器不误伤己身，甚至可借微毒淬炼气血。",
   "代价": null,
   "晋阶": {
    "条件": "吞服或硬扛一种封号级剧毒并成功炼化为己用",
    "晋阶后名称": null,
    "晋阶后效果": "凡俗至毒反成补药，中剧毒时不仅无伤，更能将余毒暂附于自身魂技或器物回敬对手，令毒系封号斗罗束手无策。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬"
   ],
   "风味": "鸠酒入喉如清露，五毒见我自消融。"
  },
  {
   "名称": "天生神力",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "筋骨沉雄，未动魂力亦有裂石崩山之伟力",
   "效果": "肉身纯粹气力与爆发远超同阶，近身搏杀、抡动重器或硬撼强攻魂师稳占上风；哪怕陷入魂力枯竭或禁技困局，仍能凭蛮力撕开缺口血战突围。",
   "代价": null,
   "晋阶": {
    "条件": "不靠魂技增幅，单凭肉身气力正面压服高一环强攻魂师",
    "晋阶后名称": null,
    "晋阶后效果": "举手投足暗藏千钧崩劲，寻常护体魂力罩与坚甲难以硬接，近身角力可直接震散对手蓄力中的强攻魂技。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "一力降十会，万巧难敌真千钧。"
  },
  {
   "名称": "魂技精微",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "魂技收放极细，省力增效且擅分心变化",
   "效果": "施展魂技时魂力损耗降低约两成，起手更短且可中途微调轨路；研习分心控制、魂技衔接与自创魂技进展神速，实战中极少虚耗多余魂力。",
   "代价": null,
   "晋阶": {
    "条件": "于正式对决创出并打成一式令同阶惊艳的自创魂技",
    "晋阶后名称": "技近乎道",
    "晋阶后效果": "可将两式低环魂技无声糅合瞬发，打出出人意料的复合奇效；低年限魂环魂技经精微拆解后，封号阶段依旧实用。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "魂力漏斗"
   ],
   "风味": "毫厘之间见乾坤，一分魂力作两分用。"
  },
  {
   "名称": "锻体如钢",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "皮膜筋骨如玄铁，最擅硬抗重击与持久血战",
   "效果": "物理防御与抗震荡能力大增，承受同阶强攻或轰爆余波极难伤及脏腑；重伤后止血接骨速度远快常人，极适合充当前排硬扛正面火力。",
   "代价": null,
   "晋阶": {
    "条件": "正面硬吃三记同阶绝技屹立不倒并反胜对手",
    "晋阶后名称": "金刚不坏",
    "晋阶后效果": "受击刹那体表魂力自动凝盾卸劲，寻常利刃穿甲难以破防；身负轻中度外伤时动作与战力几乎不受拖累。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "刀剑加身铮然响，一身铁骨立苍茫。"
  },
  {
   "名称": "器阵奇才",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "精通机括阵纹，研习暗器魂导与斗铠事半功倍",
   "效果": "刻画核心法阵、改装魂导器、装造暗器或打磨斗铠机甲部件时，损毁失败率大降且效率翻倍；实战操持多件器物游刃有余，易看穿敌方器物弱点。",
   "代价": null,
   "晋阶": {
    "条件": "亲手制出超越自身当前环数一档的精良器物或部件",
    "晋阶后名称": "阵纹通灵",
    "晋阶后效果": "随手调校即可令手头暗器、魂导器或机甲威能临时上浮一档；面对敌方器阵防线一眼便能锁死核心节点破之。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "一笔刻灵纹，死物化神锋。"
  },
  {
   "名称": "巧舌如簧",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "辞令锋锐圆融，谈判离间与脱身皆凭口才",
   "效果": "与权贵、宗主或敌对势力交涉时，极易直击利益痛点迫使对方让步；陷围堵审讯能凭滴水不漏的说辞拖延、转移猜忌，甚至挑动敌方内讧。",
   "代价": null,
   "晋阶": {
    "条件": "仅凭唇枪舌剑瓦解一场针对己方的多方势力联手围剿",
    "晋阶后名称": null,
    "晋阶后效果": "公开场合发声自带慑人说服力，寥寥数语即可翻动舆论、瓦解敌方士气，在各方大势力斡旋中总能谈下最厚筹码。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "三寸不烂舌，胜过十万兵。"
  },
  {
   "名称": "临危不乱",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "崩山于前色不变，死局之中思绪反更清明",
   "效果": "遭突发偷袭、兽潮合围或敌众我寡时绝不慌神，感官瞬间沉静，电光火石间选出最稳闪避与破局路线；恐吓威压类精神干扰对主角失灵大半。",
   "代价": null,
   "晋阶": {
    "条件": "在全员溃乱的险局中独自稳住阵脚并带队突围",
    "晋阶后名称": null,
    "晋阶后效果": "绝境下自身反应速度显著拔高，沉稳气度更可稳住身旁同伴不溃，令强敌的心理施压与声东击西战术彻底失效。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "惊涛拍岸时，唯我心灯不摇。"
  },
  {
   "名称": "丹药良相",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "辨草知性，服药食补皆能祛杂增效",
   "效果": "一眼识破草药药龄与药性相克，绝不误服毒草或买假药；吞服疗伤回气丹药或食物系魂技时，起效时间缩短一半且额外多出约三成恢复量。",
   "代价": null,
   "晋阶": {
    "条件": "以药石或食补之术救回一名濒死强者的性命",
    "晋阶后名称": "药王圣手",
    "晋阶后效果": "可就地取材调配高效解毒、固本与疗伤秘剂，连寻常医师束手的内伤暗疾亦能逐步拔除，令各方强者甘愿欠下人情。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬"
   ],
   "风味": "良药本苦口，入君腹中尽成春。"
  },
  {
   "名称": "疾风掠影",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "身法灵动迅疾，抢占先机与万里奔袭出众",
   "效果": "移速、变向爆发与滞空腾挪显著快过同阶，开战多能抢得先手；长途奔袭或紧急撤离耗力更少，寻常范围控制魂技极难将主角死死封困。",
   "代价": null,
   "晋阶": {
    "条件": "不借外物正面甩脱高自身一环的敏攻系强者追杀",
    "晋阶后名称": "缩地成寸",
    "晋阶后效果": "短距闪避几成残影，交锋极易绕至强敌视觉死角发动奇袭；战局不利只要空间未彻底封死，便有八成把握全身而退。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "风起青萍末，身已过重山。"
  },
  {
   "名称": "世家底蕴",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "承古族隐脉遗泽，通晓秘闻并留旧日暗线",
   "效果": "熟知各大宗门规矩、势力隐秘弱点与古秘境传闻，周旋高层不易露怯；每逢危急或急缺紧俏物资，可在大城寻得旧日人脉暗中搭线通融。",
   "代价": null,
   "晋阶": {
    "条件": "整合旧脉编织起足以影响一国的秘密情报网",
    "晋阶后名称": "权倾暗幕",
    "晋阶后效果": "天下风吹草动多能提前三日入耳，各势力暗中交易与伏兵动向难逃耳目，行事落子总能先人一步。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "百年钟鸣鼎食旧影，化作袖中暗棋几枚。"
  },
  {
   "名称": "灵眸洞察",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "目力清明敏锐，善观魂力轨迹与伪装破绽",
   "效果": "暗夜视物清晰，对高速轨迹、暗器来路与细微神色捕捉极准；过招数合即可摸清对手魂力运转习惯与蓄力节点，大幅拔高闪避与反击准度。",
   "代价": null,
   "晋阶": {
    "条件": "无精神系辅助下仅凭目力勘破隐匿强敌的绝命杀招",
    "晋阶后名称": "破妄金瞳",
    "晋阶后效果": "可洞穿常规幻象、迷雾与易容伪装，直视强敌魂核虚实与护罩薄弱处，远程狙击或点穴破防准度惊人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "双眼如秋水，一眼照破十重纱。"
  },
  {
   "名称": "元素亲和",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "深受天地元素眷顾，同属性攻防如鱼得水",
   "效果": "施展主属性元素攻防时可引天地游离元素增幅威能约两成，且受同属性敌招伤害显著减轻；在契合气候或地形下魂力恢复尤为迅速。",
   "代价": null,
   "晋阶": {
    "条件": "将自身主属性感悟推至近乎极致属性的临界门槛",
    "晋阶后名称": "元素之主",
    "晋阶后效果": "战时可掠夺场上敌方释出的同属性游离能量反补己身，同属性非极致强敌的魂技在主角面前威能大打折扣。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "血脉排斥"
   ],
   "风味": "天地万象自呼应，抬手皆是同源灵。"
  },
  {
   "名称": "众星捧月",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "风采耀眼亲和力佳，公开场合极易脱颖而出",
   "效果": "参加大比、考核、宴会或初入新圈子时，言行极易赢得师长、裁判与同辈好感；众人多往佳处揣度主角，势力声望上涨极快，微小过失多获宽容。",
   "代价": null,
   "晋阶": {
    "条件": "于全大陆瞩目的盛会或大赛中夺魁赢得万众敬仰",
    "晋阶后名称": "万众归望",
    "晋阶后效果": "声名传遍大陆，行至何处皆受礼遇，寻常小人不敢明面刁难；登高一呼时，同辈俊杰与地方豪强多愿卖几分薄面。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "煞气外露",
    "众怒公敌",
    "血债难偿",
    "潜影无踪",
    "神威敛尘"
   ],
   "风味": "群英荟萃处，目光总不自觉落你一身。"
  },
  {
   "名称": "借花献佛",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "善观强敌相争，混战之中总能巧手渔利",
   "效果": "卷入多方势力火拼或魂兽争斗时，极易瞥见无人看管的重宝、残伤猎物或撤离暗道；顺手渔翁得利后极少第一时间被胜负双方察觉记恨。",
   "代价": null,
   "晋阶": {
    "条件": "三次于多方强敌混战中全身而退并带走核心战利",
    "晋阶后名称": "鹬蚌得利",
    "晋阶后效果": "天生嗅得到势力博弈的缝隙，常能以极小代价诱发敌对各方提前火拼，自己在幕后稳收资源与人情。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "两虎争山血未干，已有人笑纳残珍。"
  },
  {
   "名称": "逆境淬魂",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "身处高压绝地越挫越勇，苦修效率反胜寻常",
   "效果": "在重力场、极寒酷暑、高阶威压或苦修绝地修炼时，不仅耐受力翻倍，魂力提纯与打磨效率反比平日高出五成；遭逢惨败打击后心气不堕反升。",
   "代价": null,
   "晋阶": {
    "条件": "于极端绝地苦修逾一年并连破瓶颈出关",
    "晋阶后名称": "百炼成钢",
    "晋阶后效果": "任何环境恶化、外力压制或修为封禁试炼皆难折主角斗志，反而不断化作浑厚底蕴，破封出关之日战力必迎暴涨。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂"
   ],
   "风味": "风雪压青松，越折腰脊越峥嵘。"
  },
  {
   "名称": "灵药寻踪",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "魂兽"
   ],
   "简介": "嗅觉灵通，密林深谷易觅奇花异草与灵泉",
   "效果": "穿行荒野、密林或深海时，百丈内若有百年以上灵草、天材地宝或灵泉眼便生清晰感应；采摘时亦能提前嗅出守护魂兽与天然毒瘴。",
   "代价": null,
   "晋阶": {
    "条件": "凭本能觅得并守护或炼化一株万年稀世仙草",
    "晋阶后名称": "百草灵鼻",
    "晋阶后效果": "感应范围扩至数里，能分辨药草熟度与相生伴生物，即便潜入人类药园或秘藏深处也能直指最珍贵一株。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "深谷幽兰无人识，一阵清风早入鼻。"
  },
  {
   "名称": "香火常续",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "下界留有残庙遗民，细微香火绵延不断",
   "效果": "纵然隐世或受排挤，凡间仍有零星信众与古族暗中供奉，每隔数日便有一缕微薄香火念力回流，助主角稳住神力根基、减缓久留人间消耗。",
   "代价": null,
   "晋阶": {
    "条件": "在下界重兴一座显赫神殿并令万民诚心敬奉",
    "晋阶后名称": "香火鼎盛",
    "晋阶后效果": "信仰回流成倍暴涨，平日神力充盈无忧，危急时更可透支积蓄香火瞬间补回三成神力，解燃眉之困。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂",
    "众叛亲离"
   ],
   "风味": "荒山破庙一炷香，犹系人间万缕情。"
  },
  {
   "名称": "冥想静心",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "入定极快，闹市荒野皆可安稳修习魂力",
   "效果": "无论身处车马喧嚣还是荒野露宿都能瞬间入定，日常修炼魂力或积攒修为年限效率提升约两成，且夜间调息能更好替代睡眠恢复精力。",
   "代价": null,
   "晋阶": {
    "条件": "静心苦修连破两道十级大关或万年大坎",
    "晋阶后名称": "心如止水",
    "晋阶后效果": "行住坐卧间魂力皆悄然自转微增，几乎不挑静室即可高效闭关，冲击大瓶颈时心神稳固不易岔气。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "以战养道"
   ],
   "风味": "结庐在人境，心静自无车马喧。"
  },
  {
   "名称": "刀头舔血",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "久惯江湖凶险，对杀意暗算嗅觉极为敏锐",
   "效果": "附近有人藏匿杀意、暗中瞄准或饮食动过手脚时，后颈必生寒意预警，极难在毫无防备下遭一击毙命；反杀伏兵时果决利落、绝不手软。",
   "代价": null,
   "晋阶": {
    "条件": "连续五次识破并反制致命暗杀或险恶伏击",
    "晋阶后名称": "鹰隼警觉",
    "晋阶后效果": "十丈内任何恶意锁定、陷阱异响或高阶狙击皆提前数息在心头警铃大作，擅长隐匿的刺客亦难讨便宜。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "活过十回冷箭的人，听风都辨得出杀机。"
  },
  {
   "名称": "精打细算",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "理财经商眼光独到，买卖筹资绝不吃暗亏",
   "效果": "采买魂导器、药材、装备或购买情报时，能识破虚价谈下约两成折扣；变卖战利品与稀材亦能寻到高价买家，钱包积蓄稳步增长。",
   "代价": null,
   "晋阶": {
    "条件": "凭交易调配攒下足以购置万年魂骨的丰厚家底",
    "晋阶后名称": "点石成金",
    "晋阶后效果": "交易眼光愈发毒辣，能一眼看透冷门矿材与古旧残器的隐藏价值，常以低价淘到转手翻倍的奇货。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "一枚金魂币掰作两半花，半枚买刀半枚买路。"
  },
  {
   "名称": "体健如牛",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "精力充沛耐力悠长，长途奔走久战难倦",
   "效果": "气血厚实、体力充盈，连续赶路、严苛特训或拉锯恶战时极难力竭脱力；寻常风寒小疾不侵，轻伤歇息一夜即可恢复大半元气。",
   "代价": null,
   "晋阶": {
    "条件": "历经极端苦训或连日血战始终未曾力竭倒下",
    "晋阶后名称": null,
    "晋阶后效果": "持久战中体能与魂力衔接顺畅，哪怕魂力消耗过半仍能稳住高强度攻防节奏，战后休整耗时比常人减半。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭"
   ],
   "风味": "别人喘如破风箱，你才刚活动开筋骨。"
  },
  {
   "名称": "长辈偏爱",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "懂礼合眼缘，在宗门学院极易得前辈关照",
   "效果": "身处学院、宗门或军旅，极易受导师、长老与前辈偏心照顾，分配资源、带队猎魂或推举历练常先想到主角；偶犯小错亦多获轻纵。",
   "代价": null,
   "晋阶": {
    "条件": "获一方大势力实权长老收为亲传并倾力栽培",
    "晋阶后名称": "掌上明珠",
    "晋阶后效果": "所在势力的核心秘籍、拟态修炼场与护道资源皆向主角倾斜，出外遇险时身后前辈更愿亲自出面撑腰。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "煞气外露"
   ],
   "风味": "人前乖巧三分笑，长老袖中好物自然留。"
  },
  {
   "名称": "魂兽亲和",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "气息温和纯净，非暴戾魂兽不易主动敌视",
   "效果": "踏入魂兽聚居地只要不散杀意，寻常中低阶魂兽多绕道避让；与温顺魂兽沟通、缔结魂灵契约或安抚暴躁魂兽时，成功率与默契度大增。",
   "代价": null,
   "晋阶": {
    "条件": "与一只万年及以上魂兽建立生死互信之约",
    "晋阶后名称": "万灵之友",
    "晋阶后效果": "魂兽本能信赖主角善意，招募强力魂灵或求助高阶魂兽阻力锐减，连十万年魂兽初见亦愿先听一言。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "以杀证道"
   ],
   "风味": "不怀猎杀心，林间万灵自相亲。"
  },
  {
   "名称": "手巧心细",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "十指极稳，锻造铭刻与修配精密器物少失误",
   "效果": "锻造提纯、铭刻细微核心法阵、拆装暗器或抢修斗铠机甲部件时，手稳心细、次品率大降；日常修习辅助职业熟练度增速明显快过常人。",
   "代价": null,
   "晋阶": {
    "条件": "将任一辅助职业修至大师级或四级以上水准",
    "晋阶后名称": "巧夺天工",
    "晋阶后效果": "亲手修理或微调的器物耐用度与流畅度显著提升，战斗间隙即可迅速抢修受损部件，精密操作近乎零失误。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "毫厘不差手自稳，细微之处见真功。"
  },
  {
   "名称": "顺藤摸瓜",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "查案追凶直觉敏锐，总能揪出隐秘蛛丝马迹",
   "效果": "追查失踪人物、搜寻秘密据点或排查内鬼时，总能在不起眼的细节里揪出关键线索，大幅少绕弯路；暗中尾随目标亦更易猜准其落脚去处。",
   "代价": null,
   "晋阶": {
    "条件": "顺着零碎线索揭破一桩暗中布局多年的大阴谋",
    "晋阶后名称": "洞若观火",
    "晋阶后效果": "凭两三条零散情报即可拼出八分真相，敌方布下的假线索与替身障眼法极难瞒过主角双眼。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "草蛇灰线伏千里，偏让你一眼扯出线头。"
  },
  {
   "名称": "义薄云天",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "重诺守信，结交豪客战友多肯两肋插刀",
   "效果": "与性情中人、军旅悍将或江湖游侠结交时好感攀升极快，易结生死之交；只要主角守信待人，同伴受威逼利诱背叛几率大减，危难多肯回护。",
   "代价": null,
   "晋阶": {
    "条件": "为救挚友险死还生，赢得一片赤诚拥护",
    "晋阶后名称": "肝胆相照",
    "晋阶后效果": "与挚友结义并肩死斗时掩护衔接浑然天成，全队士气绝不因劣势崩盘，且在各处江湖人脉中凭名声即可借来援手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "众叛亲离"
   ],
   "风味": "一诺重千金，生死共担不曾移。"
  },
  {
   "名称": "兵法通晓",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "善察战局地形，带队团战与布阵游刃有余",
   "效果": "七人团战、小队猎魂或战阵交锋时，能迅速看穿地势利弊与敌阵空档，统筹强攻、敏攻与辅助站位，令全队配合战力凭空抬高一截。",
   "代价": null,
   "晋阶": {
    "条件": "以少胜多指挥三场硬仗大获全胜",
    "晋阶后名称": "运筹帷幄",
    "晋阶后效果": "不仅小队战阵滴水不漏，统领大军调度亦能直掐敌军补给与阵眼，常以奇兵一击撕裂强敌防线。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "兵形如水因地变，胜负早在阵前分。"
  },
  {
   "名称": "百步穿杨",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "手眼配合奇准，远程魂技与暗器指哪打哪",
   "效果": "施展远程魂技、掷出暗器或操控魂导射线时，对风向、距离与移动预判极准，百丈内弹无虚发；瞄准眼目、关节或器物核心时命中率大增。",
   "代价": null,
   "晋阶": {
    "条件": "于混战远距离一击精准狙创高阶强敌要害",
    "晋阶后名称": null,
    "晋阶后效果": "远程攻势可借角度弹射或绕障直击死角，高速腾挪的敏攻强敌亦难凭寻常身法完全躲开主角锁定。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "弦响箭未至，眉心已生寒。"
  },
  {
   "名称": "火候老辣",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "临阵稳守底牌、善抓空隙，极少冒进犯错",
   "效果": "切磋实战总留三成余力防变，极难被诱敌深入或一波带走；卡准对手魂技冷却与换气间隙反击，招招打在敌方难受节点上。",
   "代价": null,
   "晋阶": {
    "条件": "以沉稳消耗战拖垮并击败三名急躁劲敌",
    "晋阶后名称": "滴水不漏",
    "晋阶后效果": "攻守节奏尽在掌握，极难跌入魂力枯竭窘境；面对高出一小阶对手亦能凭老辣周旋稳住局面等待转机。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "燃血焚躯"
   ],
   "风味": "急锋易折，唯稳者笑看敌衰。"
  },
  {
   "名称": "夜瞳遗脉",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "双瞳含微弱夜行血韵，入夜暗战视听清明",
   "效果": "入夜、踏入地穴或身处浓雾暗处时，双目微映微光、视听反更清晰，身法与隐匿俱有微幅加成；夜间突袭或提防夜袭稳稳占尽地利。",
   "代价": null,
   "晋阶": {
    "条件": "在伸手不见五指的绝境暗战中连斩强敌",
    "晋阶后名称": "暗夜行者",
    "晋阶后效果": "夜幕阴影宛若天然斗篷，暗处施展魂技动静大为收敛，连寻常照明器物都难以立刻照破主角藏身之处。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "黑夜遮众目，却为我点亮明灯。"
  },
  {
   "名称": "血气充盈",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血脉气血炙热浑厚，抗寒抗邪且伤愈迅速",
   "效果": "体表血气旺盛如温炉，面对极寒环境、阴寒毒雾或噬血邪技抗性显著增强；吸收刚猛属性魂环或奇珍时，肉身更易顶住血气冲刷。",
   "代价": null,
   "晋阶": {
    "条件": "以强横气血硬扛一次寒毒或气血风暴而不损根基",
    "晋阶后名称": "气血如炉",
    "晋阶后效果": "气血自鸣如烘炉，大幅减免冰霜、死气与阴邪侵蚀，危急时可震散细碎控制，近战拳脚隐带炙热刚劲。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭"
   ],
   "风味": "血暖如阳春，冰雪近身自消。"
  },
  {
   "名称": "逢赌必赢",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "偏财手气极佳，抽签博弈险押常占上风",
   "效果": "抽签排赛、赌石淘矿、盲选魂灵或酒馆博弈时，总能避开下签高频抽中上选；险局放手一搏拼概率时，胜算往往偏向主角一侧（不破战力档差）。",
   "代价": null,
   "晋阶": {
    "条件": "凭胆识与手气在三场高风险赌局或盲选中满载而归",
    "晋阶后名称": null,
    "晋阶后效果": "越是紧要抽签、宝库盲选或绝境博弈越易中彩，每逢孤注一掷总能撞见意料之外的翻盘小机缘。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "散财童子"
   ],
   "风味": "骰落未停时，胜局已向我倾斜。"
  },
  {
   "名称": "名门风范",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "举止贵气从容，初入权贵圈子便自得体面",
   "效果": "出入皇宫、大宗门议事厅、贵宾拍场或高层宴会时礼仪毫无破绽，守卫执事不易轻慢刁难；更易凭气度赢得上层人物初步尊重与体面席位。",
   "代价": null,
   "晋阶": {
    "条件": "于帝国皇室或联邦高层博弈中赢得一席话语权",
    "晋阶后名称": "王侯气度",
    "晋阶后效果": "不怒自威，寻常官员与中小宗主见之气短三分；出面调停争端或索要通行便利时，各方高层多愿给足面子。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "众怒公敌"
   ],
   "风味": "衣冠虽朴素，眉宇自有山岳仪。"
  },
  {
   "名称": "兽语通心",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "魂兽"
   ],
   "简介": "辨懂百兽嘶鸣情绪，与异族交涉少生误会",
   "效果": "能听懂多数异族魂兽的粗浅嘶鸣与领地警告，穿行陌生兽域不易误踩界线平白开战；偶能从林间鸟兽口中听出附近人类魂师动向。",
   "代价": null,
   "晋阶": {
    "条件": "借兽语化解一场两族高阶魂兽的血腥争端",
    "晋阶后名称": "百兽通言",
    "晋阶后效果": "可与各类高阶万年魂兽顺畅通意，既能借林野飞禽走兽打探十里动静，谈判借道或交换灵果也容易许多。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "林深风动处，声声皆是有情言。"
  },
  {
   "名称": "神威敛尘",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "神祇"
   ],
   "简介": "收尽九天神仪，混迹市井毫不显山露水",
   "效果": "收敛神力扮作游侠、商贩或低阶魂师时眉目松弛自然，封号斗罗以下绝不会疑心主角来历；在凡间吃喝游历更易融入烟火市井。",
   "代价": null,
   "晋阶": {
    "条件": "隐匿神身份在凡间市井或学院安稳度过一整年",
    "晋阶后名称": "大隐于市",
    "晋阶后效果": "连封号斗罗与常规探测魂导器皆难辨身上神韵，可在不动声色间近距离旁观当世豪杰与幕后暗流。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "众星捧月"
   ],
   "风味": "褪却金光坐茶肆，一碗粗茶看众生。"
  },
  {
   "名称": "厨艺绝佳",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "灶台手艺一绝，一顿好饭便能拉近人心",
   "效果": "寻常食材经主角烹调皆香气扑鼻，共进一餐极易拉近陌生人或队友距离；用魂兽肉与药膳烹制的佳肴能微幅加速饭后体力与魂力回复。",
   "代价": null,
   "晋阶": {
    "条件": "凭厨艺征服至少三位当世大人物味蕾并结善缘",
    "晋阶后名称": null,
    "晋阶后效果": "精研药膳食补，亲烹的魂兽大餐可令全队半日精力充沛、修炼微增，挑剔强者饭桌前也愿多吐露几句秘闻。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "世间难解千般事，不如先尝一勺鲜。"
  },
  {
   "名称": "酒量惊人",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "千杯不醉，酒桌最易套出豪客与守卫真言",
   "效果": "饮用烈酒极难醉倒失态，对昏睡迷药抗性微增；在酒馆、军营或庆功宴拼酒总能稳站到最后，趁对方微醺极易套出隐秘消息。",
   "代价": null,
   "晋阶": {
    "条件": "在酒桌上喝倒一名封号豪杰或套出一桩绝密情报",
    "晋阶后名称": null,
    "晋阶后效果": "寻常迷魂散与醉毒难倒主角，反可佯醉松懈强敌防备，酒桌结交豪侠与打探黑市密闻无往不利。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "杯底沉星月，众人皆醉我独醒。"
  },
  {
   "名称": "市井百晓",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "混迹茶楼巷陌如鱼得水，风声传闻总先入耳",
   "效果": "每到新城集镇，半日逛茶馆便可摸清当地黑市入口、明暗势力格局与奇闻；向市井百姓搭话打听消息时对方多乐意多说两句。",
   "代价": null,
   "晋阶": {
    "条件": "在三座以上大城建立起固定市井耳目渠道",
    "晋阶后名称": "三教九流",
    "晋阶后效果": "通缉动向、拍场压轴秘闻与豪门隐事总第一时间经商贩传入耳中，城中隐匿脱身亦熟门熟路。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "莫道茶馆多闲汉，半城机密在壶中。"
  },
  {
   "名称": "辨识矿石",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "懂金石成色纹理，买铁淘矿不易看走眼",
   "效果": "审视矿石、铸铁与魂导器原料时能一眼辨出优劣与掺假，免被黑店坑骗；偶经矿谷或废铁杂摊，更容易瞥见夹杂其中的稀少奇金。",
   "代价": null,
   "晋阶": {
    "条件": "于乱石杂货中慧眼识出并淘得一块顶尖稀有金属",
    "晋阶后名称": "点铁识金",
    "晋阶后效果": "对千锻、灵锻金属内部杂纹一眼洞悉，采购锻材或验看兵器暗伤从不失手，顺手便能指点工匠补漏。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "尘土掩真金，独有明眼识寒光。"
  },
  {
   "名称": "早起精神",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "破晓醒来神清气爽，晨间修行格外专心",
   "效果": "每日黎明初醒绝不犯困，晨间一个时辰内精神分外澄澈集中，修习精神功法、练眼或体能晨训的成效比旁人多出一两成。",
   "代价": null,
   "晋阶": {
    "条件": "连续百日不辍晨练并凭此修成一门精进秘技",
    "晋阶后名称": null,
    "晋阶后效果": "每日破晓自动涤清前夜疲乏与郁气，晨间首战或闭关状态绝佳，精神力凝练稳步领先同辈。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "紫气东来第一刻，满身清朗胜闲人。"
  },
  {
   "名称": "路痴克星",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "方向感奇准，密林暗道走过一次便不忘",
   "效果": "走过的岔路、地下暗道或林间小径牢记于心，身处密林、极北风雪或复杂城寨不易迷途；撤退抄近道时总能选对方向。",
   "代价": null,
   "晋阶": {
    "条件": "凭精准方向感带队平安穿出一处凶险迷雾绝地",
    "晋阶后名称": "山河在胸",
    "晋阶后效果": "即便身陷幻阵或地貌生变的秘境，也能借天地微征辨明方位，追敌与规划长途行军极少偏差。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "纵使浓雾锁千山，心底自有指南针。"
  },
  {
   "名称": "面善无害",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "眉眼温和显憨厚，初见极易让人卸下防备",
   "效果": "城门盘查、初遇陌生魂师或孤身借宿时，对方多觉主角老实无害而放宽戒心；装傻旁听、暗中试探或扮猪吃虎格外顺手。",
   "代价": null,
   "晋阶": {
    "条件": "凭无害表象连瞒三次强敌探查并成功暗度陈仓",
    "晋阶后名称": "笑面藏锋",
    "晋阶后效果": "纵然身怀重宝或暗藏杀机，面上仍能维持云淡风轻的诚恳笑意，寻常强敌难从神色辨出真实深浅。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "以杀证道"
   ],
   "风味": "笑眼弯弯似春风，谁知袖里藏寒锋。"
  },
  {
   "名称": "讨价还价",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "嘴甜善磨价，市集采买总能省币拿添头",
   "效果": "集市、药铺、杂货店购买日常补给或小件器物时，总能磨得掌柜抹零让利，顺手多饶些干粮、绷带或地方路图之类的添头。",
   "代价": null,
   "晋阶": {
    "条件": "凭嘴皮子于大型商会交易中砍下一笔惊人差价",
    "晋阶后名称": "商谈妙手",
    "晋阶后效果": "不止零星采买占尽便宜，商议委托酬劳、战利分成与宗门采购契约时也常能多争回两三成实利。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "掌柜莫摆手，再少两枚铜魂币咱就成交。"
  },
  {
   "名称": "笔墨传神",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "字迹清峻绘图工整，书信拜帖颇得体面",
   "效果": "绘制地形图、器物草图或书写拜帖求援信时条理分明、字态俊雅，大人物更愿抽空细阅；临摹仿造寻常文书路引亦难露马脚。",
   "代价": null,
   "晋阶": {
    "条件": "以一纸书信或战图促成两大势力结盟或停战",
    "晋阶后名称": "妙笔生花",
    "晋阶后效果": "信札字字诛心，隔空传书可打动隐世高人或挑动敌阵生疑；所绘战图与器物图纸精度极高，他人照图即懂。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "落纸云烟生，一信抵千言。"
  },
  {
   "名称": "耳聪目明",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "五感微敏，隔墙轻语与林间细响易入耳中",
   "效果": "静处可隐约听清隔壁包厢低语或百步外轻步声，寻觅暗格机关与遗落小物眼力略胜常人，夜间值守巡哨极少漏过异动。",
   "代价": null,
   "晋阶": {
    "条件": "靠灵敏五感提前听破一次密室阴谋或致命伏击",
    "晋阶后名称": "顺风灵耳",
    "晋阶后效果": "百丈内风吹草动、蓄力细响与低声密谋尽入耳底，即便视线受阻，也能听风辨位格挡多数暗器袭扰。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "墙角风声细，无心亦听真。"
  },
  {
   "名称": "皮糙肉厚",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "从小耐摔打，切磋擦撞多只留皮外青紫",
   "效果": "日常对练、高处跌落或受钝器擦伤时多止于皮外淤青，极少伤筋动骨；苦练体能耐得住痛楚，肌肉酸痛恢复比同辈快上不少。",
   "代价": null,
   "晋阶": {
    "条件": "承受百场高强度近身苦练而筋骨愈打愈韧",
    "晋阶后名称": "铜皮铁骨",
    "晋阶后效果": "抗击打能力步入上乘，近身硬拼能生吃寻常拳脚魂技而不失重心，借机贴身反制对手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "跌倒拍拍土，明日再战三百合。"
  },
  {
   "名称": "小财常临",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "常撞零碎小便宜，钱包总不至彻底空空",
   "效果": "赶路、打扫战场或随手解围后，常拾得散落金魂币、联邦币、小包伤药或他人回赠小物，日常住店吃饭从不发愁。",
   "代价": null,
   "晋阶": {
    "条件": "由零星小利积少成多攒出第一笔可观家业",
    "晋阶后名称": "财星高照",
    "晋阶后效果": "不经意间总遇酬金丰厚的顺路差事或无主遗匣，钱包总能及时补足燃眉开销。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "虽无金山砸头来，偏是囊中常有余。"
  },
  {
   "名称": "水性极佳",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "入水如鱼，渡江涉海闭气潜行胜过常人",
   "效果": "水中闭气远超同阶，游速轻快不易被暗流卷走，江河湖海与沼泽作战行动阻力大减，失足坠水几乎绝无呛溺之虞。",
   "代价": null,
   "晋阶": {
    "条件": "于风急浪高的大海或深潭激战力克水系对手",
    "晋阶后名称": null,
    "晋阶后效果": "深水高压与暗流难阻身形，水下搏杀不弱反增三分灵动，连海魂兽与水系魂师也难凭水域轻困主角。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "惊涛卷白雪，翻身戏碧波。"
  },
  {
   "名称": "血脉温顺",
   "品阶": "白",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血气魂力平和顺畅，极少与外力生排异",
   "效果": "修习温和功法、接受辅助魂技增幅或他人渡气疗伤时毫无滞涩，受辅助加成时效微增，平日练功几乎不会岔气走火。",
   "代价": null,
   "晋阶": {
    "条件": "于团战中圆满承受多人极限辅助灌注而不乱",
    "晋阶后名称": "百川纳海",
    "晋阶后效果": "经脉包容力大涨，所受同盟辅助与治疗效果额外提升约一成，炼化异属性奇珍亦更平稳顺遂。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "环噬之躯"
   ],
   "风味": "细水长流不惊澜，万川归海自安然。"
  },
  {
   "名称": "包扎利落",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "通晓外伤急救，危急时能先保伤员一口气",
   "效果": "处理刀创骨折手法麻利，战后能迅速为自己或同伴止血防感染，缺治疗系魂师时也可稳住伤势撑到寻医问药。",
   "代价": null,
   "晋阶": {
    "条件": "在绝境中凭外伤急救手艺救回三名濒危同伴",
    "晋阶后名称": "杏林巧手",
    "晋阶后效果": "急救手法融汇点脉止血诀窍，重伤垂危者经主角施救可稳住心脉半日不绝，亦能一眼瞧出对手旧伤暗疾。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "一卷白布半瓶药，常从鬼门拉回人。"
  },
  {
   "名称": "猫狗亲近",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "寻常鸟兽宠物见之欢喜，常能带路报些巧信",
   "效果": "城中猫狗、信鸽与林间无害小兽见了便喜凑近蹭手，偶会叼来遗落小物；附近藏有异样动静时，小动物反常焦躁常能歪打正着示警。",
   "代价": null,
   "晋阶": {
    "条件": "感化或驯养一只通灵奇兽成为忠心随行耳目",
    "晋阶后名称": "灵兽随行",
    "晋阶后效果": "林野飞鸟走兽乐于替主角衔信探路，荒野扎营极少遭毒虫猛兽夜袭，寻物查踪更添灵巧帮手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "以杀证道"
   ],
   "风味": "街角黄犬摇尾迎，枝头青鸟报平安。"
  },
  {
   "名称": "天煞孤星",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "克亲克友克良缘，亲近之人接连横祸不断",
   "效果": "凡重要人物对主角情意高企或结为至亲、师徒、挚友，其近期必接连遭遇横祸重伤或仇敌牵连；压制时灾祸烈度减半、多止于惊险轻伤。",
   "代价": "亲近之人厄难接踵，极易生离死别或被迫远离，难以安稳维系温情与深厚同盟。",
   "晋阶": null,
   "化解": {
    "条件": "舍弃至珍之物替亲近之人硬抗必死大劫，或积大功德扭转孤命"
   },
   "死劫": null,
   "互斥": [
    "位面钟灵",
    "瑞兽临世",
    "天命归心",
    "桃花照命",
    "名师引路",
    "义薄云天"
   ],
   "风味": "孤星照寒夜，凡近身者皆沾霜。"
  },
  {
   "名称": "环噬之躯",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "每纳新环必生怨念反噬，修为愈高痛楚愈烈",
   "效果": "每吸收一环或融合新魂灵，必留一缕怨念长期反噬经脉，久战或情绪激荡时魂力骤乱刺痛难忍；压制时仅余隐痛、不至打断魂技。",
   "代价": "每增一环反噬加重一分，无法轻易越限吸环，高阶破境极易失控震伤自身筋脉。",
   "晋阶": null,
   "化解": {
    "条件": "寻得至纯仙草或神级奇珍重塑经脉，并熬过三日刮骨剥魂洗怨之痛"
   },
   "死劫": null,
   "互斥": [
    "万劫不磨",
    "越限承环",
    "血脉温顺"
   ],
   "风味": "环光愈盛，噬骨愈深。"
  },
  {
   "名称": "毒脉反噬",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "剧毒倒灌肺腑，每逢阴雨子午钻心蚀骨",
   "效果": "每隔数日或逢阴雨严寒，体内积毒必反噬两肋与脏腑，发作时剧痛难抑、战力骤跌且须耗魂力死压；压制时发作拉长至月余、痛楚轻减。",
   "代价": "积毒日夜侵蚀气血与修为底蕴，激战中若恰逢毒发极易当场溃败受擒。",
   "晋阶": null,
   "化解": {
    "条件": "集齐相克仙草奇宝将剧毒尽数逼入魂骨，或耗损数年修为断腕排毒"
   },
   "死劫": null,
   "互斥": [
    "万劫不磨",
    "仙草圣体",
    "百毒不侵",
    "丹药良相"
   ],
   "风味": "每到阴风细雨夜，两肋如遭万蚁啃。"
  },
  {
   "名称": "众叛亲离",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "天生招忌易遭背刺，难得大势力长久信任",
   "效果": "初入势力或与人结盟极易无故遭疑，微小错漏会被成倍放大；一旦露财或显虚弱，同僚盟友背刺出卖的几率大增；压制时仅剩冷淡戒备。",
   "代价": "势力声望举步维艰，难靠大宗门或帝国资源安稳发育，处处须防背后冷刀。",
   "晋阶": null,
   "化解": {
    "条件": "不计前嫌力挽狂澜救一方大势力免遭覆灭，以铁血实绩洗刷猜忌"
   },
   "死劫": null,
   "互斥": [
    "众念归宗",
    "天命归心",
    "名师引路",
    "巧舌如簧",
    "世家底蕴",
    "众星捧月",
    "香火常续",
    "长辈偏爱",
    "义薄云天"
   ],
   "风味": "笑面递杯人，转背便是拔刀客。"
  },
  {
   "名称": "位面厌弃",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "天地魂力排斥此身，苦修极慢且易惹天威",
   "效果": "冥想时游离魂力极难汇聚，常规修炼进境较常人慢去四成，破境瓶颈厚重异常；险地机关与恶劣天象总优先针对主角；压制时阻滞减半。",
   "代价": "单靠静坐苦修远远跟不上时代脚步，唯有不断搏命夺取奇珍异宝方能勉强破局。",
   "晋阶": null,
   "化解": {
    "条件": "完成一桩惠及整片大陆或护持位面根基的大功，重得天地气数认可"
   },
   "死劫": null,
   "互斥": [
    "位面钟灵",
    "神考垂青",
    "元素亲和"
   ],
   "风味": "天地如此广阔，偏不肯多赐你一缕清风。"
  },
  {
   "名称": "兽血招狩",
   "品阶": "厄",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "周身隐散极品魂骨异香，沦为天下魂师活靶",
   "效果": "无论深藏密林还是化形入城，周身隐溢令高阶魂师垂涎的珍稀血香，高频招致猎魂队、邪魂师与封号斗罗围猎；压制时异香仅限贴身可察。",
   "代价": "永无长久安宁之所，一旦行踪败露便是无休追杀，化形后极易被当场识破。",
   "晋阶": null,
   "化解": {
    "条件": "蜕皮换血或炼化绝世隐息仙草彻底洗去异香，并连斩追猎首恶立威"
   },
   "死劫": null,
   "互斥": [
    "瑞兽临世",
    "凶兽真身",
    "万兽共尊",
    "化形隐息"
   ],
   "风味": "怀璧犹可藏，偏是满身血香招群狼。"
  },
  {
   "名称": "神位生裂",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神位暗藏旧伤裂隙，动用权柄即漏力反噬",
   "效果": "每次全力动用神位权柄或展开神级领域，暗裂便剧烈震荡、反噬神魂并倒泻大片神力；凡间香火吸纳减半；压制时不动神威则暂不漏力。",
   "代价": "绝不可肆意挥霍神力久战同阶，否则神阶战力持续滑坡、真身亦难长驻。",
   "晋阶": null,
   "化解": {
    "条件": "觅得创世级本源奇珍或聚百万信众纯念，闭关漫长岁月弥合神位暗裂"
   },
   "死劫": null,
   "互斥": [
    "众念归宗",
    "神降无碍",
    "权柄余韵",
    "神装自孕",
    "香火常续"
   ],
   "风味": "金座虽高，底处早已裂纹纵横。"
  },
  {
   "名称": "心魔噬魂",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "识海暗蛰执念心魔，破境血战随时乱神",
   "效果": "每逢破十级瓶颈、遭逢背叛或血战杀红眼，心魔必在识海低语掀澜，令主角幻象丛生、魂技失控甚至误伤友军；压制时仅剩杂音不扰出手。",
   "代价": "精神防线藏致命裂口，极惧精神系与魅惑强敌，失守便恐铸成终身大错。",
   "晋阶": null,
   "化解": {
    "条件": "直面心底最深恐惧或悔恨，无人相助下于识海独战斩灭心魔真身"
   },
   "死劫": null,
   "互斥": [
    "逆命争锋",
    "灵台明镜",
    "领域先觉",
    "精神海阔",
    "逆境淬魂"
   ],
   "风味": "最难胜的强敌，日夜就坐在你识海深处。"
  },
  {
   "名称": "病骨支离",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "气血亏虚体魄极脆，畏重击且忌久战强攻",
   "效果": "肉身耐受力极低，同阶一记重击便易震伤肺腑，吸环身体耐受上限远逊常人；高强度激战逾一炷香即气喘呕血；压制时日常无碍但仍畏重伤。",
   "代价": "容错低至谷底，绝不可与人以伤换伤，常规猎环与苦修进度俱受脆躯死锁。",
   "晋阶": null,
   "化解": {
    "条件": "以顶尖洗髓仙草配合高阶锻体秘法重铸筋骨，熬过脱胎换骨剧痛"
   },
   "死劫": null,
   "互斥": [
    "万劫不磨",
    "仙草圣体",
    "越限承环",
    "劫雷锻骨",
    "燃血焚躯",
    "天生神力",
    "锻体如钢",
    "疾风掠影",
    "体健如牛",
    "血气充盈",
    "皮糙肉厚"
   ],
   "风味": "一步三喘霜侵骨，偏要在修罗场里争活命。"
  },
  {
   "名称": "霉运缠身",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "百事横生枝节，好事多磨险事必撞正着",
   "效果": "赶路常撞暴雨塌方或强盗封路，探秘多先踩机关陷阱，紧要关头器物偶失灵、援军晚到一步，常被迫接手棘手烂摊子；压制时仅余琐碎小倒霉。",
   "代价": "周密计划屡遭莫名变数搅黄，时间、魂力与资源大量耗在收拾横祸之上。",
   "晋阶": null,
   "化解": {
    "条件": "主动替他人承下一桩天大厄难而不悔，或得祥瑞奇兽赐福冲散晦气"
   },
   "死劫": null,
   "互斥": [
    "机缘天成",
    "鸿运齐天",
    "绝处逢生",
    "魂骨缘深",
    "灵药寻踪",
    "逢赌必赢"
   ],
   "风味": "饮水塞牙犹小事，抬脚踏空才算常。"
  },
  {
   "名称": "魂力漏斗",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "经脉蓄气不住，施技耗力暴增极易枯竭",
   "效果": "施展魂技、维系真身或开启领域时，魂力消耗较常人多出五成以上；平日不战亦有细微逸散致冥想事倍功半；压制时额外耗损降为两成。",
   "代价": "极度畏惧拉锯恶战与高耗魂技连发，稍有失算便陷魂力枯竭任人宰割。",
   "晋阶": null,
   "化解": {
    "条件": "凝成稳固魂核彻底锁死经脉漏口，或寻固本奇珍重铸丹田气海"
   },
   "死劫": null,
   "互斥": [
    "双核天成",
    "魂技精微"
   ],
   "风味": "十成苦修入丹田，出手先漏去半江。"
  },
  {
   "名称": "煞气外露",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "眉宇透出凶煞之气，行至何处皆易惹大祸",
   "效果": "凡入城池、宗门或秘境，守卫、正道强者与凶悍魂兽皆会本能戒备甚至主动发难；地界若出凶案失窃，主角常第一时间被列首疑盘查；压制时凶势暂敛。",
   "代价": "几乎无法安稳低调潜修，细微口角便易演成至死方休的恶战，麻烦如影随形。",
   "晋阶": null,
   "化解": {
    "条件": "于清修之地敛锋守戒满百日不染血腥，或借至正光明重宝洗尽凶煞"
   },
   "死劫": null,
   "互斥": [
    "潜影无踪",
    "化形隐息",
    "神识洞微",
    "众星捧月",
    "借花献佛",
    "长辈偏爱",
    "魂兽亲和",
    "名门风范",
    "神威敛尘",
    "面善无害",
    "猫狗亲近"
   ],
   "风味": "刀尚未出鞘，满街目光已当你是恶徒。"
  },
  {
   "名称": "血脉排斥",
   "品阶": "厄",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "体内血脉孤傲排外，难容异源魂环与辅助",
   "效果": "吸收属性微偏的魂环、魂骨或承受他人辅助增幅时，血脉剧烈抗拒致效用折半甚至气血倒冲；施展武魂融合技几近无望；压制时可勉强受常规疗伤。",
   "代价": "择环择骨苛刻十倍，团战难享辅助队友完整加成，几乎只能孤身硬撼强敌。",
   "晋阶": null,
   "化解": {
    "条件": "寻得一株调和阴阳百脉的绝世仙草，将体内暴烈孤血彻底炼化圆融"
   },
   "死劫": null,
   "互斥": [
    "武魂通玄",
    "凶兽真身",
    "血脉压制",
    "元素亲和",
    "血脉温顺"
   ],
   "风味": "此身血脉太孤高，天地外力俱难容。"
  },
  {
   "名称": "情劫噬心",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "动情即召惨变，挚爱必成立场死敌或反目",
   "效果": "一旦主角动情或对方情意渐深，局势必生立场死敌、血仇误会或强权强拆；每逢情伤发作心神剧震、修为滞涩数日；压制时仅生疏离不至立时拔刀。",
   "代价": "每一缕温情都易化作穿心利刃，越是倾心托付越可能引爆难以挽回的剧变。",
   "晋阶": null,
   "化解": {
    "条件": "与命定情劫之人携手踏碎敌对死局并互托生死，或狠心斩尽此段红尘执念"
   },
   "死劫": null,
   "互斥": [
    "桃花照命"
   ],
   "风味": "偏是情深处，最易见刀光。"
  },
  {
   "名称": "散财童子",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "财不聚手，资财奇珍到手必逢横祸破耗",
   "效果": "每当钱包渐丰或入手值钱奇珍，短期内必遇急需重金救场、器物骤损、失窃或强权勒索等破财横事，绝难攒下巨资；压制时破耗数额减半。",
   "代价": "常年囊中羞涩，拍场竞宝、高阶锻造与采买极品资源处处受阻，难凭财力开道。",
   "晋阶": null,
   "化解": {
    "条件": "主动散尽一笔足以购置珍稀魂骨的巨资济世救民，以大舍破除散财之厄"
   },
   "死劫": null,
   "互斥": [
    "机缘天成",
    "器道神匠",
    "商海通神",
    "精打细算",
    "逢赌必赢",
    "讨价还价",
    "小财常临"
   ],
   "风味": "金魂币入袋还没捂热，债主与灾祸已叩门。"
  },
  {
   "名称": "残躯早夭",
   "品阶": "绝",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "先天寿元断绝，二十四岁生辰气血枯竭",
   "效果": "生机先天残缺，平日修魂虽不锁死，但每增一岁便觉精血暗耗、寒热交迫；压制时枯竭暂缓，可推迟生辰绝命发作数月以博求药之机。",
   "代价": "生机持续倒流，重伤愈合极慢且忌惮燃血拼命，否则死劫将大幅提前临头。",
   "晋阶": null,
   "化解": {
    "条件": "在期限前炼化一株延寿补本的绝世仙草，或修至七环以武魂真身重塑生机"
   },
   "死劫": {
    "条件": "年满二十四岁生辰当日，残存生机彻底干涸、心脉骤绝而亡",
    "预警": [
     "偶感胸口闷塞，晨起指尖冰凉，似有沉疴暗伏心脉深处。",
     "面色渐泛病态惨白，运功过剧偶咳血丝，生辰渐近寒意彻骨。",
     "二十四岁生辰钟响之际，丹田魂力倒卷枯竭，心脉如游丝将断，唯余一息抢救生机。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 24
    }
   },
   "互斥": [
    "万劫不磨",
    "绝处逢生",
    "燃血焚躯",
    "体健如牛",
    "血气充盈",
    "早慧早折"
   ],
   "风味": "弱冠未满已见霜，二十四载是生死关。"
  },
  {
   "名称": "早慧早折",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "锋芒过盛遭天忌，三十岁未登封号则魂海崩",
   "效果": "三十岁前偶得破境灵光，却以透支魂海本源为柴，每过一岁识海刺痛渐深；压制时识海震荡暂平，但大限逼近仍须如期登顶方免碎魂。",
   "代价": "逼迫主角日夜亡命狂修，稍有停滞便眼睁睁望见大限迫近，永无片刻安逸。",
   "晋阶": null,
   "化解": {
    "条件": "三十岁生辰前破入九十级封号稳固魂海，或自废半数修为散去过盛锋芒"
   },
   "死劫": {
    "条件": "年满三十岁生辰仍未踏入封号，透支殆尽的魂海轰然崩裂、神魂俱散",
    "预警": [
     "深夜冥想偶闻颅内细微碎裂异响，次日醒来额角隐隐抽痛。",
     "识海裂痕时隐时现，催动高阶魂技易引一阵剧烈眩晕与耳鸣。",
     "三十岁生辰子夜，魂海如瓷龟裂倾塌，狂暴魂力即将撑碎识海夺命。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 30
    }
   },
   "互斥": [
    "大器晚成",
    "残躯早夭"
   ],
   "风味": "而立之年不成封号，便作苍穹一缕烟。"
  },
  {
   "名称": "宿敌索命",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "命中招惹绝世大敌，三载期满遭必杀围猎",
   "效果": "开局即暗负一桩滔天血仇，一路频遭神秘暗哨试探与悬赏伏兵纠缠；压制时追踪线索暂断，可换得数月喘息备战与查明宿敌身份之机。",
   "代价": "常年活在强敌狙杀阴影下，行迹一旦败露便杀手不断，孤身远行凶险万分。",
   "晋阶": null,
   "化解": {
    "条件": "于劫期前查明宿敌根脚，正面反杀之或借绝顶势力威压迫其立誓销仇"
   },
   "死劫": {
    "条件": "开局满三年之时，实力远胜往昔的命定宿敌亲率绝杀大局围猎取命",
    "预警": [
     "暗中偶觉冰冷目光窥伺，黑市隐约流传针对主角的暗花悬赏。",
     "宿敌麾下精锐开始频频截杀试探，一封染血索命信已送至门前。",
     "三载劫期届满，宿敌亲身现身封死四面退路，必杀绝招直取主角首级。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 1095
    }
   },
   "互斥": [
    "位面钟灵"
   ],
   "风味": "千里之外有人磨刀三载，只为等你走到面前。"
  },
  {
   "名称": "血债难偿",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "身背宗门级旧日血债，两年期满遭死士绝杀",
   "效果": "出身或过往深陷灭门级血案因果，沿途屡撞苦主旧部与死士不计生死袭杀；压制时可借易容改名暂避耳目，但血债线索迟早再度咬死。",
   "代价": "名声与盟友屡遭旧案牵累，身边同袍可能因忌惮株连而临阵背弃。",
   "晋阶": null,
   "化解": {
    "条件": "奉上绝世重宝偿还血债并手刃真凶，或以铁血实力荡平追债同盟"
   },
   "死劫": {
    "条件": "开局满两年之日，多路死士携轰爆奇器或献祭禁术同归于尽袭杀主角",
    "预警": [
     "街头偶遇神色怨毒的陌生人盯梢，陈年血案流言开始在坊间蔓延。",
     "接连两拨死士自爆截杀，血仇同盟已锁定主角常驻落脚之城。",
     "两年劫期已至，数名死士隐于人群骤然引爆必杀绝阵，烈火杀机四面合围。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 730
    }
   },
   "互斥": [
    "众星捧月"
   ],
   "风味": "旧血未冷，讨债人从来只要你的命。"
  },
  {
   "名称": "武魂崩解",
   "品阶": "绝",
   "类别": "血脉",
   "适用": [
    "人类魂师"
   ],
   "简介": "武魂本源暗藏死裂，冲破大关随时反噬爆体",
   "效果": "武魂核心潜伏失衡爆裂隐患，全力催动真身或越级死拼皆会加深暗纹；压制时可借秘宝暂稳裂隙，但每临大关冲击仍会剧烈震荡。",
   "代价": "修为愈逼近七十级或九十级大关，武魂失控风险愈高，差之毫厘即爆体身亡。",
   "晋阶": null,
   "化解": {
    "条件": "觅得高度契合武魂的绝世仙草、顶级魂骨或十万年魂环重塑武魂本源"
   },
   "死劫": {
    "条件": "冲击七十级武魂真身或九十级封号大关时，武魂本源彻底崩裂反噬爆体",
    "预警": [
     "释放武魂时虚影偶有细颤，魂力输出忽强忽弱似藏隐滞。",
     "武魂表层浮现细密裂纹，逼近大关瓶颈时经脉灼痛宛若刀割。",
     "冲击大关最后一息，武魂轰然剧震倒卷全部魂力，肉身即将炸裂崩解。"
    ],
    "期限规则": null
   },
   "互斥": [
    "万劫不磨",
    "武魂通玄"
   ],
   "风味": "你引为倚仗的利刃，正一寸寸裂向心口。"
  },
  {
   "名称": "天劫倍至",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "魂兽大限提前且雷劫倍增，寻常渡劫必成飞灰",
   "效果": "修为临近十万年或下一重十万年大限时，天地杀意提前数年锁死周身、雷云不散；压制时可借避劫灵地拖延半年，却终难逃九霄劫雷。",
   "代价": "天劫威势达寻常魂兽两倍以上，若无逆天奇宝与强援护法，渡劫即等同赴死。",
   "晋阶": null,
   "化解": {
    "条件": "集齐极品避雷防御奇珍与海量生命本源，或在凶兽强援护法下硬渡九重劫雷"
   },
   "死劫": {
    "条件": "大限天劫临头，双倍威势的灭世雷霆连劈九重，欲将主角劈得形神俱灭",
    "预警": [
     "晴空无故响起沉闷雷鸣，体内修为年限偶生莫名躁动与窒息威压。",
     "栖身领地终日乌云压顶、紫电游走，周边魂兽惊恐逃离不敢近身。",
     "九霄劫云轰然合拢，灭世紫金劫雷撕裂天幕直劈天灵，唯留一线渡劫生路。"
    ],
    "期限规则": null
   },
   "互斥": [
    "瑞兽临世",
    "劫雷锻骨"
   ],
   "风味": "十万年一劫已九死，偏要为你再加一重天威。"
  },
  {
   "名称": "神陨天罚",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "触神界忌讳或遭位面强排，一年半内降灭神罚",
   "效果": "神位边缘缠绕漆黑罚印，每次超额催动神威皆招雷罚灼魂，神识常闻肃杀警钟；压制时罚印暂伏，期间绝不可肆意显露神阶伟力。",
   "代价": "行走下界处处受罚印掣肘，神阶优势大打折扣，逾矩或期满即召灭神血雷。",
   "晋阶": null,
   "化解": {
    "条件": "献祭一件神器替身受过、自削神阶保命，或立滔天功德消弭神位罚印"
   },
   "死劫": {
    "条件": "开局满五百四十日，神界裁决或位面反噬彻底爆发，碾碎神位抹杀神魂",
    "预警": [
     "神位深处浮现一丝暗黑裂印，偶有冰冷杀意自虚空极高处扫过。",
     "神力流转屡遭无形锁链拉扯，苍穹隐现裁决异象死死锁定真身。",
     "五百四十日劫期已满，虚空裂开降下灭神血雷，神位剧震即将彻底崩碎。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 540
    }
   },
   "互斥": [
    "位面钟灵",
    "众念归宗",
    "神降无碍",
    "神考垂青",
    "权柄余韵"
   ],
   "风味": "莫道高踞神座无死期，天罚落下神亦成灰。"
  },
  {
   "名称": "邪念夺舍",
   "品阶": "绝",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "识海潜伏远古凶残残魂，一年期满强夺肉身",
   "效果": "识海暗角蛰伏一缕阴毒残魂，日夜窃吸主角溢散精神力，重伤昏迷或精神枯竭时便图谋抢夺身躯；压制时残魂暂封，仍伺机噬笼破出。",
   "代价": "绝不可轻易令精神力透支昏迷，且常被耳畔邪念低语诱惑走向偏激杀戮。",
   "晋阶": null,
   "化解": {
    "条件": "觅得至阳精神秘宝或请动顶尖精神强者布阵，于识海死斗彻底炼化残魂"
   },
   "死劫": {
    "条件": "开局满三百六十五日，残魂蓄满凶威全面反扑，欲吞噬神魂彻底夺舍",
    "预警": [
     "梦境频现陌生血腥记忆残片，醒来偶觉手脚片刻不听自己使唤。",
     "耳畔阴冷低语日夜不绝，重伤疲惫时眼底竟一闪而过诡异凶芒。",
     "一年劫期将满，残魂冲破识海壁垒化黑雾吞天，本我意识即将被彻底抹除。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 365
    }
   },
   "互斥": [
    "灵台明镜",
    "精神海阔"
   ],
   "风味": "这具皮囊里，早已不止住着你一个灵魂。"
  },
  {
   "名称": "绝命死契",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "身缚古老违禁血契，逃避或违约即焚魂抹杀",
   "效果": "开局即与一桩绝险试炼、隐秘组织或古神残印缔结死契，凡企图逃避或违背禁约便遭血印灼心；压制时灼痛减轻，但绝无法私自撕契。",
   "代价": "行止深受死契枷锁捆绑，必须步步履约完成严苛目标，退缩逾期即触发绝杀。",
   "晋阶": null,
   "化解": {
    "条件": "九死一生完成死契终极试炼，或付沉重代价觅得秘法强行反噬毁契"
   },
   "死劫": {
    "条件": "违背死契铁律、企图潜逃或在终限未能交差，血契引爆焚尽魂力与神魂",
    "预警": [
     "胸口暗红契纹时隐时烫，宛若有一道冰冷视线昼夜盯紧一言一行。",
     "契纹蔓延至颈侧开始暗抽生机，警示严苛试炼与最后期限迫在眉睫。",
     "死契血光冲天引爆，血链贯穿经脉绞杀生机，唯有一搏破契或赴约方能活命。"
    ],
    "期限规则": null
   },
   "互斥": [
    "神考垂青"
   ],
   "风味": "签下血名字那一刻，命便攥在契约掌中。"
  },
  {
   "名称": "众怒公敌",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "因果招祸举世皆敌，大势交汇遭正邪合围必杀",
   "效果": "无论本心善恶，凡遇遗迹争锋、邪案爆发或权争剧变，栽赃祸水必引向主角，各方强敌暗中串联欲除之而后快；压制时流言追缉暂缓。",
   "代价": "容身之地越缩越小、四面楚歌，稍露软弱破绽便会招来群雄联手分食。",
   "晋阶": null,
   "化解": {
    "条件": "当众揭穿幕后黑手并连斩围剿首恶立下血威，或彻底假死易容舍弃旧名"
   },
   "死劫": {
    "条件": "重大风云交汇之际，多方顶尖势力借大义之名布下绝杀围剿大阵取首级",
    "预警": [
     "坊间渐起抹黑主角的恶毒流言，原本中立的势力态度骤冷暗藏杀意。",
     "多方通缉令与高额悬赏贴满大城，四面眼线已开始封锁出城要道。",
     "风云突变之夜，正邪数位封号强敌齐至合围，绝杀大阵升空断绝一切退路。"
    ],
    "期限规则": null
   },
   "互斥": [
    "天命归心",
    "众星捧月",
    "名门风范"
   ],
   "风味": "天下皆言你该死，那便看谁的刀先断。"
  },
  {
   "名称": "先天道胎",
   "品阶": "彩",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "百脉自通契合天地至理，万法一触即融",
   "效果": "经脉与天地法则天然共鸣，冥想吐纳与领悟自创战技效率倍增；吸收魂环、炼化仙草或参悟异界功法皆无滞涩，同大层次法则压制对自身削减七成。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "魂力漏斗",
    "经脉淤塞"
   ],
   "风味": "未入道门身先合，一呼一吸尽天音。"
  },
  {
   "名称": "紫气东来",
   "品阶": "彩",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "鸿蒙紫气萦绕命宫，逢凶化吉且大势归心",
   "效果": "每卷入大陆级变局或跨界风波，必有顺势破局之关键人物或秘辛主动交汇；绝境求生时偶发天象地利偏帮己方，参悟高阶传承与神考考题豁然开朗。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "厄难随行",
    "天机蒙蔽"
   ],
   "风味": "浩荡紫气三万里，风云尽作垫脚石。"
  },
  {
   "名称": "太初龙髓",
   "品阶": "彩",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "骨髓深藏一缕太古祖龙神韵，气血镇压万灵",
   "效果": "龙威浩瀚纯粹，面对一切龙属、亚龙及兽类强敌具备压倒性血脉震慑，令其战力折损两成以上；肉身恢复与抗击打冠绝同阶，水火风雷诸元素亲和俱佳。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "病骨支离",
    "血脉枯竭"
   ],
   "风味": "一滴祖髓惊万古，群龙俯首莫敢鸣。"
  },
  {
   "名称": "万古兽祖",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "背负魂兽一族复兴气数，万兽共奉如神明",
   "效果": "行走任何魂兽聚居星域或森林皆获最高礼遇，凶兽亦愿倾力护道；统率兽潮或与人类强者缔结平等盟约时感召力极强，渡十万年大劫时获位面生机回护。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩",
    "天劫倍至",
    "兽核自毁"
   ],
   "风味": "山海万灵存一线，尽系君身指掌间。"
  },
  {
   "名称": "创世余泽",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神魂沾染创世本源微光，神力生生不息",
   "效果": "神核深处流淌创世温润余晖，激战损耗后神力自愈速度倍增，身处时空乱流或黑洞绝域亦能稳守本源不散；调和异种神力冲突与修复受损神器轻而易举。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚",
    "神位生裂",
    "神格凋零"
   ],
   "风味": "混沌初开留一缕，万界倾颓我独存。"
  },
  {
   "名称": "诸界道标",
   "品阶": "彩",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "神识映照星海坐标，跨位面巡游无往不利",
   "效果": "天生感应诸天位面裂隙与空间节点，跨界投影、开辟空间通道与穿梭乱流损耗减半且绝不迷失；极易在残破星域或异界遗迹中觅得无主神晶与古神遗泽。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "时空迷失",
    "神识蒙尘"
   ],
   "风味": "亿万星河皆有路，一念落处是归途。"
  },
  {
   "名称": "一剑破万法",
   "品阶": "彩",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "锋芒纯粹无匹，以绝对锐意斩破繁复法则",
   "效果": "攻伐心意凝练至极，面对护体魂技、联动防罩、幻阵与同大层次领域封锁时，招式自带强横破防穿透；生死决斗中越是招式简练，爆发杀伤越是惊世骇俗。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂",
    "道心微瑕"
   ],
   "风味": "任尔千般神通妙，我自横锋一剑裁。"
  },
  {
   "名称": "轮回宿慧",
   "品阶": "彩",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "灵魂深蕴百世磨砺底蕴，悟道破局超凡入圣",
   "效果": "早年即具老成通透心境，研习玄奥功法、阵纹、医毒与战技有如温故知新；面对夺舍、洗脑与岁月冲刷稳如磐石，每逢大境界关隘极易触类旁通一举勘破。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "邪念夺舍",
    "心魔噬魂",
    "神识蒙尘"
   ],
   "风味": "踏遍千山尘未染，重开一眼看今朝。"
  },
  {
   "名称": "因果不沾",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "命数超脱尘网之外，推演诅咒与株连皆落空",
   "效果": "同大层次命运窥探、血脉诅咒、灵魂追踪印记与厄运嫁接落在身上尽数滑开；暗中出手夺宝或斩敌后极难被占卜回溯根脚，不背无妄替死之锅。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "宿敌索命",
    "血债难偿",
    "众怒公敌",
    "因果缠身"
   ],
   "风味": "红尘万丈千丝网，片叶不沾过寒江。"
  },
  {
   "名称": "混沌神魔躯",
   "品阶": "彩",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽",
    "神祇"
   ],
   "简介": "肉身兼容狂暴异种能量，吞吐百气皆化己用",
   "效果": "体魄深邃如渊，可安全吸纳冰火极境、雷劫余威乃至提纯后的异种能量淬体而不伤本源；近身搏杀气血如海，同大层次强攻难破肉身防御分毫。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭",
    "环噬之躯"
   ],
   "风味": "吞吐阴阳熔百气，肉身成圣镇八荒。"
  },
  {
   "名称": "生生造化体",
   "品阶": "彩",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "体内暗涌无尽生命源泉，断骨重创顷刻回春",
   "效果": "生命亲和臻至化境，只要心脉与识海未彻底湮灭，重伤断肢亦能借天地生机缓慢接续复原；寿元绵长充沛，渡气救治濒死同伴时成效堪比绝世灵药。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "残躯早夭",
    "病骨支离",
    "五衰临身"
   ],
   "风味": "枯木逢君生翠叶，九死犹存一寸春。"
  },
  {
   "名称": "阴阳造化脉",
   "品阶": "彩",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血脉自成阴阳二气循环，极寒炽烈完美共济",
   "效果": "体内极端对立的属性冲突化排斥为相生，施展复合属性攻势威能倍增；踏入冰火两仪眼、双星潮汐等极境宝地如归母胎，凝练阴阳互补双魂核水到渠成。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "走火隐患"
   ],
   "风味": "左掌玄冰右掌火，二气盘旋化太极。"
  },
  {
   "名称": "神庭执律",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "言出隐合天宪威严，裁决邪祟与叛逆势如破竹",
   "效果": "面对堕落邪神、深渊深红魔物或违背契约之敌时，神力杀伤与秩序镇压大幅攀升；主持神界议事或号令巡猎众神时威望卓著，所布法则封禁坚若磐石。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚",
    "原罪反噬"
   ],
   "风味": "手执天宪巡星海，万邪闻声尽伏诛。"
  },
  {
   "名称": "诸天奇缘客",
   "品阶": "彩",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "命格偶通域外气数，易得跨界奇珍与异法点拨",
   "效果": "游历上古遗迹、空间裂隙或拍卖盛会时，极易邂逅流落本界的异域奇物、残篇秘术或先贤留影；炼化跨界奇珍毫无位面水土不服，底蕴远迈同侪。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "散财童子"
   ],
   "风味": "一界樊篱留不住，自有他山仙玉来。"
  },
  {
   "名称": "无垢琉璃心",
   "品阶": "彩",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "道心澄明纤尘不染，万般心魔邪祟触之自焚",
   "效果": "免疫同大层次一切心魔滋扰、怨灵反噬、深渊魔气侵染与问情类拷问惩罚；精神力纯粹温润，不仅破境毫无走火之虞，更能以纯净神念感化狂暴生灵。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂",
    "邪念夺舍",
    "狂兽失智"
   ],
   "风味": "身似菩提心似镜，任凭魔雨落空阶。"
  },
  {
   "名称": "帝皇祥云",
   "品阶": "彩",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "气血交织命运祥云，趋吉避凶且血脉返祖不息",
   "效果": "每跨越一道万年或十万年门槛，血脉必迎一次深层返祖纯化并觉醒天赋秘技；能模糊感知危及性命的猎杀大网提前远遁，所居山海灵气与灵植生长倍增。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩",
    "霉运缠身",
    "血脉石化"
   ],
   "风味": "祥云覆顶行山海，万载峥嵘化圣胎。"
  },
  {
   "名称": "星海霸主命",
   "品阶": "彩",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "气魄吞吐星河万里，统舰征伐与开疆无往不利",
   "效果": "执掌庞大军团、太空舰队或跨大陆同盟时，全局推演与临阵决断如有神助；在星际战场、位面决战等宏大战局中气势加持全军，极易建立不世功勋。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "天煞孤星"
   ],
   "风味": "旌旗所指星辰落，万里银河入版图。"
  },
  {
   "名称": "太虚古神体",
   "品阶": "彩",
   "类别": "体质",
   "适用": [
    "神祇",
    "魂兽"
   ],
   "简介": "体魄契合宇宙虚空本源，横渡绝域肉身不朽",
   "效果": "无惧高倍重力、极寒真空与空间撕扯，肉身强度媲美同阶高品神装；吞吐星辰之力与天地元力效率极高，承受超神器余波或合击战阵轰击时生还率大增。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "黑洞噬神"
   ],
   "风味": "踏碎虚空千万里，古神铁脊自峥嵘。"
  },
  {
   "名称": "剑心通明",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "心意澄澈如百炼青锋，兵刃攻伐感悟一日千里",
   "效果": "凡操持刀剑枪戟等锋锐武魂或神兵，人器合一之境浑然天成，出招速度与破绽捕捉提升三成；极易在生死对决中领悟剑意雏形，震散同阶精神魅惑。",
   "代价": null,
   "晋阶": {
    "条件": "凭手中锋刃正面击破一名高阶封号或神官的护身领域",
    "晋阶后名称": "无上剑意",
    "晋阶后效果": "万物入掌皆可为剑，攻势未至凛冽剑压已先割裂对手气机，自创剑道战技威能比肩十万年魂技。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "道心微瑕",
    "心魔噬魂"
   ],
   "风味": "三尺青锋怀内敛，一朝出匣九州寒。"
  },
  {
   "名称": "九转玄功体",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "每一次破境宛若重锻筋骨，体魄气血层层暴涨",
   "效果": "每逢突破十级魂环大关或万年修为门槛，肉身气血与经脉韧性便额外蜕变一次；同阶近战力量与抗震伤能力稳占上风，承受高年限魂环冲击游刃有余。",
   "代价": null,
   "晋阶": {
    "条件": "肉身正面硬撼封号级强攻或十万年凶兽一击而不退",
    "晋阶后名称": "八九玄躯",
    "晋阶后效果": "筋骨如神金浇铸，寻常利刃与五级以下定装魂导炮弹难伤分毫，气血运转间百骸暗伤自行平复。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭"
   ],
   "风味": "一转一重天地阔，九转功成肉身尊。"
  },
  {
   "名称": "丹道宗师",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "深谙药理火候玄机，炼丹制药成色冠绝当世",
   "效果": "调配丹药、秘传药浴或提纯仙草精华时绝不毁材，成丹药效拔高五成且尽去丹毒；极易凭一手神乎其技的救命灵丹赢得封号强者与大宗门鼎力相交。",
   "代价": null,
   "晋阶": {
    "条件": "亲手炼成一炉足以逆转生死或洗髓易筋的绝品宝丹",
    "晋阶后名称": "造化丹圣",
    "晋阶后效果": "寻常百年灵草入炉亦可化腐朽为神奇，所炼宝丹能稳固魂核、延缓寿元枯竭，令天下强者竞相求药。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬",
    "散财童子"
   ],
   "风味": "文武火中调日月，一丸金丹起沉疴。"
  },
  {
   "名称": "阵锁乾坤",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "胸罗奇门阵道枢机，破禁困敌皆在谈笑之间",
   "效果": "推演护山大阵、联动魂导防线或远古遗迹禁制神速无比，总能一眼揪出阵眼生门；借地脉与简单器物提前布阵，可以弱困强迟滞高出一小阶的劲敌。",
   "代价": null,
   "晋阶": {
    "条件": "主持或孤身破开一座准神级大阵并扭转大战乾坤",
    "晋阶后名称": "阵道天师",
    "晋阶后效果": "挥手刻纹即可借天地大势成阵，守阵固若金汤、杀阵暗藏雷霆，连空间封锁类禁制亦能拆解出入。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "路痴克星"
   ],
   "风味": "几块顽石排星斗，百万雄兵困谷中。"
  },
  {
   "名称": "古兽返祖",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "体藏稀薄远古神兽遗脉，修为愈深真血愈醒",
   "效果": "随修为年限增长逐步唤醒远古先祖战技与鳞羽异相，越级搏杀寻常万年魂兽如探囊取物；接触龙谷、生命之湖等古遗泽之地时，血脉纯化速度成倍激增。",
   "代价": null,
   "晋阶": {
    "条件": "在古神兽遗迹或生死渡劫中彻底唤醒先祖本命真血",
    "晋阶后名称": "荒古圣兽",
    "晋阶后效果": "血脉层次跃居顶级凶兽之列，吐息威压自带法则雏形，天劫抗性与化形后的先天底蕴双双暴涨。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "血脉枯竭"
   ],
   "风味": "莫欺幼兽鳞甲浅，血醒方知太古尊。"
  },
  {
   "名称": "山海共主",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "兼具山林与瀚海霸主气度，水陆百族皆愿归心",
   "效果": "无论栖身陆地森林还是深海大洋均无环境不适，收服异族魂兽部属与统合水陆领地事半功倍；旗下族群繁衍生息加快，遇人类大举围剿时四方兽群响应迅速。",
   "代价": null,
   "晋阶": {
    "条件": "统合至少两大魂兽族群建立稳固自治领地",
    "晋阶后名称": "万泽兽尊",
    "晋阶后效果": "号令所及山林深海共鸣，领地内作战己方全员气血魂力回复大增，擅闯之敌处处受地脉天象掣肘。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "兽血招狩"
   ],
   "风味": "跋山涉海皆吾土，百族弦歌奉一尊。"
  },
  {
   "名称": "伴生灵宝",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "魂兽",
    "神祇"
   ],
   "简介": "降生或成道时伴生奇物胚胎，随主同修共长",
   "效果": "性命交修一件天然契合本源的伴生奇珍或神兵胚体，以气血神识日夜温养绝无排异；临敌催动如臂使指，既能增幅本命绝技，危急时亦可护住心脉识海。",
   "代价": null,
   "晋阶": {
    "条件": "集稀世神材与天劫洗礼助伴生灵宝完成终极蜕变",
    "晋阶后名称": "先天至宝主",
    "晋阶后效果": "伴生宝物灵性大成，可自主护主格挡偷袭并大幅拔升攻伐上限，与自身领域完美交融无懈可击。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤",
    "散财童子"
   ],
   "风味": "胎中携得先天玉，伴我扶摇上九霄。"
  },
  {
   "名称": "神火铸魂",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "神祇"
   ],
   "简介": "神魂经纯粹神火千锤百炼，凝练坚韧远胜同阶",
   "效果": "神识与神魂密度极高，承受跨界反噬、原罪侵蚀或黑洞吸扯时稳固不摇；催动灵魂类神技威能更盛，纵使分出一缕神念下界留影亦能历万载而不灭。",
   "代价": null,
   "晋阶": {
    "条件": "在神王级威压或宇宙绝境冲刷下护住神魂丝毫无损",
    "晋阶后名称": "不灭神魂",
    "晋阶后效果": "神魂坚若永恒晶钻，免疫同神阶一切泯灭神识之诡术，重创濒危时仅凭一点真灵即可涅槃重聚神躯。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神识蒙尘",
    "邪念夺舍"
   ],
   "风味": "神火焚烧千万遍，留得真金照大千。"
  },
  {
   "名称": "神界星枢",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "命数与神界中枢隐隐呼应，最擅统筹大局调配元力",
   "效果": "身处神界或依托神阵作战时，吸纳天地元力与调动念力柱的效率提升三成；主持众神合击战阵或稳固位面通道时损耗锐减，极易获委员会诸神信赖。",
   "代价": null,
   "晋阶": {
    "条件": "在神界存亡危机中力挽狂澜稳住中枢防线",
    "晋阶后名称": "掌枢星尊",
    "晋阶后效果": "与神界中枢共鸣深彻，可借大阵余力庇护同僚免遭重创，调和不同神界本源频率时如鱼得水。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂",
    "众叛亲离"
   ],
   "风味": "手抚百柱星河稳，一念安澜定神州。"
  },
  {
   "名称": "跨界神游",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "擅借虚空缝隙投射神念，洞察万界风起云涌",
   "效果": "神识可顺着微弱信仰线或空间涟漪远眺下界与邻近星域，提前发觉深渊深红渗透或传承苗子；隔空赐下指引信物时不易触犯神界铁律引来裁决。",
   "代价": null,
   "晋阶": {
    "条件": "隔界布局成功化解一场下界灭世浩劫或培育出新神",
    "晋阶后名称": "万界垂钓客",
    "晋阶后效果": "神念穿行诸天如观掌纹，隔界落子精准无痕，下界道统气运昌隆反哺自身海量纯粹念力。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "下界反噬",
    "时空迷失"
   ],
   "风味": "身坐云端高阁里，神游亿万里山河。"
  },
  {
   "名称": "雷火金身",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "筋骨亲和狂暴雷火，越是酷烈轰击越能淬炼真身",
   "效果": "对雷霆、烈焰与爆炸冲击抗性极高，施展刚猛爆裂类魂技威力上浮两成；遭遇天锻雷劫、元素之劫或雷火围攻时，可借外力洗炼体魄反哺自身魂力。",
   "代价": null,
   "晋阶": {
    "条件": "沐浴元素大劫或封号级雷火绝杀而毫发无伤",
    "晋阶后名称": "雷火圣躯",
    "晋阶后效果": "体表常蕴不灭雷火罡气，近身来犯之敌必受麻痹灼烧反震，爆发攻势兼具雷之极速与火之狂暴。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "寒毒入髓"
   ],
   "风味": "狂雷作鼓火作衣，步出劫灰气更雄。"
  },
  {
   "名称": "天机一线",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "危局迷雾之中总现灵光，直指唯一破局生路",
   "效果": "身陷看似无解的连环杀局、政治死结或秘境绝路时，直觉总能捕捉到最易被忽略的一线破绽；择路、押注大势或提前撤离险地往往恰合天时。",
   "代价": null,
   "晋阶": {
    "条件": "凭直觉先机三次带领同伴避开灭顶大祸并反手翻盘",
    "晋阶后名称": "洞悉天机",
    "晋阶后效果": "大劫未发而秋毫无隐，对针对自身的阴谋合围提前数日心血来潮，总能抢在收网前跳出棋盘反制执棋人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "天机蒙蔽"
   ],
   "风味": "大道五十遁其一，偏叫明眼拾真机。"
  },
  {
   "名称": "斗铠天成",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "血脉气机与有灵合金天然交融，斗铠温养神速",
   "效果": "融合一至四字乃至更高阶斗铠时，自身气血烙印与金属灵性契合度天生圆满，增幅威能超出同阶两成；冲击魂锻天锻部件融合时极少遭受元素反噬。",
   "代价": null,
   "晋阶": {
    "条件": "集齐全套高阶四字斗铠并温养出完整器灵共鸣",
    "晋阶后名称": "神铠合一",
    "晋阶后效果": "斗铠瞬息附体不耗多余魂力，人铠一体下领域与防御倍增，更可顺畅向神级双甲流演进蜕变。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤",
    "血脉排斥"
   ],
   "风味": "有灵神铁择明主，金甲披身战九霄。"
  },
  {
   "名称": "魂灵共主",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "识海温厚极具感召，高阶魂兽甘愿化灵生死相随",
   "效果": "缔结魂灵契约时精神本源损耗大减，可额外多承载一尊高契合魂灵而不拥挤；在升灵台、万兽台或精灵星历练时，极易赢得凶兽遗脉与灵智魂兽青睐认主。",
   "代价": null,
   "晋阶": {
    "条件": "拥有至少两尊十万年层次魂灵并达成心意完全相通",
    "晋阶后名称": "万灵归契",
    "晋阶后效果": "麾下众魂灵可协同出战组成合击战阵，魂灵随主人突破同步返祖进化，实战等于平添数位同阶帮手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "环噬之躯",
    "煞气外露"
   ],
   "风味": "一纸同心生死契，百兽欢鸣入识海。"
  },
  {
   "名称": "吞天噬元",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血脉暗蕴归墟鲸吞之性，可化敌方散逸能量补己",
   "效果": "激战中格挡或击溃非致命元素攻势时，可顺势吞吸其中一两成溃散能量回补自身魂力与气血；清理深渊能量或炼化晶核时吸收转化率高得惊人。",
   "代价": "若贪功强吞远超自身大层次的污秽邪能，易致经脉胀痛需静修数日排浊。",
   "晋阶": {
    "条件": "凭吞吸之能在一场持久围战中以战养战力挫群敌",
    "晋阶后名称": "归墟鲸吞",
    "晋阶后效果": "周身可张开小型吞噬漩涡，削弱敌方远程能量弹幕威能并源源不断反哺己身，群战续航近乎无解。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "魂力漏斗",
    "血脉排斥"
   ],
   "风味": "百川倒灌入归墟，敌锋尽作囊中粮。"
  },
  {
   "名称": "浩然正气",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "胸养天地至刚浩然之气，诸邪辟易万鬼莫侵",
   "效果": "面对邪魂师、怨灵、死气诅咒与深渊腐化时，攻击自带堂皇克制加成，自身受阴毒侵蚀大幅减免；仗义执言与护佑苍生时道心愈发圆满，破境顺遂。",
   "代价": null,
   "晋阶": {
    "条件": "正面荡平一处大型邪魂师巢穴或斩灭准神级魔头",
    "晋阶后名称": "正气长存",
    "晋阶后效果": "一言一行自生浩然金光，低阶怨灵触之即溃，同阶邪修在其面前十成邪功难展七成。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "邪念夺舍",
    "心魔噬魂"
   ],
   "风味": "一点浩然存肺腑，人间何处惧妖氛。"
  },
  {
   "名称": "太阴冰魄",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "血脉流淌太阴清冷本源，冰寒控场臻至极致门槛",
   "效果": "冰雪与太阴属性亲和极高，极寒绝境中战力与回气倍增；所发寒气能迟滞同阶对手经脉魂力运转，月圆之夜吐纳修炼更有事半功倍之妙。",
   "代价": null,
   "晋阶": {
    "条件": "炼化万载玄冰髓或极北本源奇珍将寒意推入极致",
    "晋阶后名称": "广寒圣脉",
    "晋阶后效果": "寒意直透神魂，寻常火焰与护体魂力难御其冻，展开冰封控场时百丈之内万物凝滞。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "大日金乌脉"
   ],
   "风味": "明月落怀凝作雪，一息吹冻万重山。"
  },
  {
   "名称": "大日金乌脉",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "体内奔涌煌煌大日真火，焚邪破障霸烈无双",
   "效果": "光明与烈火属性威能大盛，白昼晴空下魂力恢复与爆发力显著拔高；至阳真火天生克制一切剧毒瘴气、亡灵幻雾与阴寒控制，攻势炽烈难挡。",
   "代价": null,
   "晋阶": {
    "条件": "于炽热绝地或大日当空之战中彻底纯化体内阳火",
    "晋阶后名称": "焚天圣脉",
    "晋阶后效果": "举手投足如骄阳横空，极致高温可熔毁同阶寻常金属护甲与冰封禁制，邪祟毒雾触火即焚。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "太阴冰魄",
    "寒毒入髓"
   ],
   "风味": "胸中悬有一轮日，烧尽寒云万里阴。"
  },
  {
   "名称": "国士无双",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "才略气度折服庙堂，极易获一国或联邦倾力托举",
   "效果": "投身帝国朝堂、联邦军政或超级学府时，所献策论与战绩极易获最高执政者倚重，爵位军衔与战略资源配给一路绿灯；统御正规军团时军心稳固如山。",
   "代价": null,
   "晋阶": {
    "条件": "主持一场决定国运或星际格局的战略决胜",
    "晋阶后名称": "擎天白玉柱",
    "晋阶后效果": "身系一国一界军政重望，可合法调动顶尖国库秘藏与护国供奉协战，声威所至政敌莫敢轻动。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众怒公敌",
    "众叛亲离"
   ],
   "风味": "满堂紫绶皆回首，天下安危系此身。"
  },
  {
   "名称": "虚空行者",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "体魄亲和空间涟漪，瞬移闪避与破空潜行天成",
   "效果": "对空间波动感知入微，敌方瞬移落点与空间切割轨迹提前映入心头；自身施展身法或空间类战技损耗锐减，极难被结界或重力场彻底锁死退路。",
   "代价": null,
   "晋阶": {
    "条件": "在空间封锁绝阵中强行撕开裂隙全身而退",
    "晋阶后名称": "踏空神行",
    "晋阶后效果": "一步跨出如融虚空折跃，同阶敏攻望尘莫及，更可借微距空间偏折卸开致命锁定轰击。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "时空迷失",
    "病骨支离"
   ],
   "风味": "咫尺天涯随步转，空留残影笑追兵。"
  },
  {
   "名称": "血海不枯",
   "品阶": "金",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "脏腑造血生机磅礴如海，持久鏖战越打越盛",
   "效果": "气血总量高达同阶数倍，重创失血后能迅速再生补足，施展气血爆发技或血魂融合技后虚弱期缩短大半；对抽血类邪技与极寒冻伤具备强横抗性。",
   "代价": null,
   "晋阶": {
    "条件": "在浴血车轮战中连克五名以上同阶劲敌屹立不倒",
    "晋阶后名称": "不涸血渊",
    "晋阶后效果": "气血奔涌声如闷雷，只要尚存一口真气便能持续高强度搏杀，鲜血溅落亦可化作灼热气浪逼退近敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "残躯早夭",
    "血脉枯竭"
   ],
   "风味": "千创百孔浑无惧，胸中自有万顷潮。"
  },
  {
   "名称": "星舰统帅",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "天生的立体星战大脑，驾舰统群洞察全局死角",
   "效果": "操控战机、生态战舰或指挥大型魂导舰队时，多线算力与弹道预判冠绝同侪；能精准抓住敌方母舰护罩充能间隙组织致命齐射，团战协同增幅显著。",
   "代价": null,
   "晋阶": {
    "条件": "指挥劣势舰队或战团在大型会战中以少胜多",
    "晋阶后名称": "星河督军",
    "晋阶后效果": "一心百用掌控整片立体战场，麾下舰群与机甲编队闪避集火如同一人，令强敌防线顾此失彼。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "指尖轻点星图动，万炮齐鸣碎敌营。"
  },
  {
   "名称": "音律入圣",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "琴箫歌咏皆载神韵，既能抚平道心亦可乱敌神魂",
   "效果": "以乐声或歌咏融入魂力神识，对友军可大范围涤除负面状态、提振战意与回气，对敌军则无孔不入扰乱其魂技节奏；极易凭天籁风采收获万众敬仰。",
   "代价": null,
   "晋阶": {
    "条件": "凭一曲神音在千军万马阵前瓦解强敌攻势或救治全军",
    "晋阶后名称": "天籁神音",
    "晋阶后效果": "七情六欲尽付弦歌，一曲既出可化音波领域笼罩全场，无视常规物理盾甲直撼对手精神核心。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "十指拨弦惊风雨，一曲清歌动九州。"
  },
  {
   "名称": "万法归宗眼",
   "品阶": "金",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "双瞳直窥能量流转本质，拆招破技快人一步",
   "效果": "交手三招之内即可看穿敌方魂技、魔法或异界功法的发力节点与冷却破绽；观摩高人演武或碑刻遗迹时极易推演出适配自身的精妙变招。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "世间万法千般面，入我眸中一理通。"
  },
  {
   "名称": "气吞万里",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "王者霸气浑然天成，正面对决先夺敌方三分胆魄",
   "效果": "全力爆发气势时宛如山岳倾压，心志稍弱的同阶对手未战先怯、发挥失常；在比武擂台、宗门叫阵或两军阵前单挑时，锋芒气焰愈盛则招式威能愈强。",
   "代价": null,
   "晋阶": {
    "条件": "在万众瞩目的巅峰擂台连胜群雄夺得魁首",
    "晋阶后名称": "霸绝天下",
    "晋阶后效果": "霸气化作实质威压横扫八方，可强行打断低一档敌手的蓄力魂技，令全军将士热血沸腾死战不退。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "面善无害",
    "神威敛尘"
   ],
   "风味": "仰天一啸风云变，百万军中谁敢当。"
  },
  {
   "名称": "福地洞天主",
   "品阶": "金",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "命数易掌一方秘境宝地，坐拥源源不断修行资粮",
   "效果": "极易发现并顺理成章接管隐秘药谷、半位面、小世界或无主矿脉控制权；在自身驻地或秘境内闭关修炼、培育灵植与安置亲友时安全性与产出倍增。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "世外自藏乾坤小，灵泉仙草任君栽。"
  },
  {
   "名称": "法言天宪",
   "品阶": "金",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神念吐字暗引天地律令，一言既出法则随行",
   "效果": "催动神位权柄施展禁锢、驱逐或守护言灵时，同阶以下极难挣脱；与异界神王或下界霸主缔结盟誓时自带法则约束力，违誓之敌必遭沉重神魂反噬。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂"
   ],
   "风味": "金口微开成铁律，星辰日月莫敢违。"
  },
  {
   "名称": "不屈战魂",
   "品阶": "金",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "伤势愈重斗志愈炽，绝不向任何强权威压跪伏",
   "效果": "彻底免疫下跪臣服类血脉与精神威压；生命垂危、魂力见底时不仅战力不减，反而能榨出潜藏战意轰出超越平时的绝地反击，屡创逆风翻盘奇迹。",
   "代价": null,
   "晋阶": {
    "条件": "在跨小阶强敌绝杀之下死战不退并最终生还获胜",
    "晋阶后名称": "战天斗地",
    "晋阶后效果": "残血状态下痛觉尽化暴烈战力，护身意志可硬生生多撑住一次致命重创不倒，震慑全场敌胆。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂"
   ],
   "风味": "头颅可断血可流，此膝万古不曾弯。"
  },
  {
   "名称": "天锻雷感",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "落锤深合金属脉搏，沟通元素法则事半功倍",
   "效果": "从千锻有灵迈向灵锻、魂锻乃至冲击天锻时，对稀有金属内部纹理与生命回响感知极清；引落元素雷劫淬金时成活率大增，打造高阶斗铠胚料得心应手。",
   "代价": null,
   "晋阶": {
    "条件": "亲手完成一次魂锻极品或首次引动七彩天锻之劫",
    "晋阶后名称": "金魂共鸣",
    "晋阶后效果": "万物稀金入掌即如故友欢鸣，叠锤蓄力行云流水，所铸高阶有灵合金自带一缕护主灵韵。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "一锤敲醒千年铁，七彩祥雷落锻台。"
  },
  {
   "名称": "深海霸血",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "流淌远洋顶级霸主血统，瀚海深渊皆为主场",
   "效果": "身处大海、湖泊或暴雨环境时，全属性与魂力回复提升两成五，无视万米深海重压；对寻常海魂兽及水属性魂师具明显血脉威慑，水战腾挪迅猛绝伦。",
   "代价": null,
   "晋阶": {
    "条件": "在远洋深海正面击败一头十万年海魂兽或封号海魂师",
    "晋阶后名称": "瀚海皇脉",
    "晋阶后效果": "一啸可引百丈怒涛助势，水系攻防威能暴涨，即便在陆地作战亦可凝水雾化作小型深海战域。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥"
   ],
   "风味": "怒海狂涛千万丈，翻身便是定海王。"
  },
  {
   "名称": "净渊圣芒",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "气血魂力自带涤秽微芒，专克异界吞噬魔物",
   "效果": "与深渊生物、深红眷属或亡灵邪祟交战时，招式可阻断其部分能量回流并造成灼痛重创；自身极难被附体魔或深红之气寄生同化，军功积累飞快。",
   "代价": null,
   "晋阶": {
    "条件": "斩杀深渊帝王级或深红真神级强敌立下赫赫战功",
    "晋阶后名称": "破魔神辉",
    "晋阶后效果": "净秽圣芒凝如实质，可彻底净化小范围腐蚀魔雾并救治受魔气侵染的同伴，令异界魔物望风生畏。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "深渊寄宿",
    "深红同化"
   ],
   "风味": "一缕澄明破暗夜，斩尽邪魔不留痕。"
  },
  {
   "名称": "御剑乘风",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "深得蜀山修真御器之妙，千里飞剑取敌要害",
   "效果": "可以精神力融合魂力遥御器武魂、飞刀或魂导飞剑，百丈之外灵巧折转追袭敌手；未至七环或未携飞行魂导器时，亦可短时御器凌空滑翔脱困。",
   "代价": null,
   "晋阶": {
    "条件": "以飞剑或御器之术越级斩落一名擅长空战的劲敌",
    "晋阶后名称": "剑遁千里",
    "晋阶后效果": "御器化虹瞬息百丈，可分神操控数柄飞刃结成剑阵绞杀强敌，高空追逐与奇袭冠绝同阶。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "乘风踏剑青云上，百步飞星碎铁衣。"
  },
  {
   "名称": "双甲奇才",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "精擅斗铠与重型机甲联动，双甲流操控出神入化",
   "效果": "穿戴斗铠同步驾驭高阶魂导机甲时，能量回路无缝并网，机甲机动性与火力输出额外拔升两成；即便机甲外装甲受损，亦能精准弃壳反击毫发无伤。",
   "代价": null,
   "晋阶": {
    "条件": "驾驭黑级以上机甲配合斗铠正面击溃超级斗罗级对手",
    "晋阶后名称": "双甲人皇",
    "晋阶后效果": "斗铠领域可直接延展覆盖整台神级或红级机甲，实现真正的人铠机三位一体，越阶抗衡强敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "内披神铠外驾龙，钢铁洪流一骑当。"
  },
  {
   "名称": "暗器百解",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "手法暗器与机括拆装炉火纯青，诡道奇袭防不胜防",
   "效果": "施展甩手箭、追魂镖或子母暗器时隐蔽无声且自带弧线绕防，极易在正面魂技交锋掩护下命中敌方防御死角；组装维护高精密机括暗器速度倍增。",
   "代价": null,
   "晋阶": {
    "条件": "凭手法与绝世暗器配合在死局中重创高出一大阶强敌",
    "晋阶后名称": "漫天花雨",
    "晋阶后效果": "双手同发数十枚暗器分取周身大穴，更能将自身魂力属性完美灌入机括杀器，令封号强者亦不敢大意。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "袖底寒星惊鬼神，无声落处见封喉。"
  },
  {
   "名称": "古树亲眷",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "气息深得神木古树喜爱，沐浴生命本源厚赐",
   "效果": "靠近黄金古树、永恒之树、精灵古树或万年植物魂兽时，极易获其善意垂青与灵露馈赠；在草木繁茂之地疗伤与冥想效率提升四成，植物系亲和极佳。",
   "代价": null,
   "晋阶": {
    "条件": "获一株十万年以上神木或生命学派核心认可赐福",
    "晋阶后名称": "神木眷者",
    "晋阶后效果": "体内常驻一缕神木本源生机，不仅百病暗伤不留，更可在危急时引动周边草木疯长缠敌护身。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃",
    "病骨支离"
   ],
   "风味": "万载神木垂青叶，独赐清荫护此身。"
  },
  {
   "名称": "龙威凛然",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血脉透出纯正真龙威严，龙族秘境与大比占尽先机",
   "效果": "释放气机时隐现龙吟虚影，对亚龙及普通兽类具天然压制；进入龙谷、龙源星或天龙星升龙台时，吸收龙云龙晶与承受龙力淬脉的效率远超常人。",
   "代价": null,
   "晋阶": {
    "条件": "吸收一块真龙魂骨或在升龙台等龙族圣地连破纪录",
    "晋阶后名称": "真龙天威",
    "晋阶后效果": "龙血沸腾可化细密护体龙鳞，力量与元素抗性齐增，在上位龙族面前亦能平起平坐不露破绽。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥"
   ],
   "风味": "一声清啸风云起，隐隐金鳞透骨寒。"
  },
  {
   "名称": "神官巡天",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "恪守天条巡狩星域，追缉叛神与整肃位面老练果决",
   "效果": "执行神界委员会巡查、镇守禁地或拦截空间偷渡任务时，神识锁定范围扩大五成；与同僚结阵合击默契十足，功勋晋升与获赐神晶俸禄尤为顺畅。",
   "代价": null,
   "晋阶": {
    "条件": "立下护界大功获神王嘉奖并晋升更高神职序列",
    "晋阶后名称": "天巡神将",
    "晋阶后效果": "披挂执法神甲威风凛凛，追猎逃敌跨越星海难逃法眼，正面硬撼高一阶狂徒亦能稳守待援。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚"
   ],
   "风味": "银甲持戈巡九天，敢教魑魅尽潜踪。"
  },
  {
   "名称": "神厨百味",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "以厨入道融七情于刀火，珍馐一席可动封号诸神",
   "效果": "精擅以天材地宝、高阶魂兽食材烹制灵膳神肴，食之不仅大补气血魂力、平复心魔躁郁，更能令挑剔的隐世强者乃至元素主神大快朵颐而结下深交。",
   "代价": null,
   "晋阶": {
    "条件": "以一席绝世灵膳化解两方强者恩怨或打动神级存在",
    "晋阶后名称": "食道通神",
    "晋阶后效果": "庖丁刀意可入实战破防，所烹七情百味神肴能临时赋予全队强力增益状态，人脉通达四海。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "冰火刀尖调百味，一盅仙羹换神交。"
  },
  {
   "名称": "紫极神瞳",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "双目朝纳紫气凝练神光，堪破迷妄兼修瞳术绝杀",
   "效果": "目力入微能看清百丈外蚊翼振颤与高速机甲弹幕轨迹，免疫强光致盲与中低阶幻术；苦修之下双瞳可凝精神刺芒突袭对手识海，令其瞬息失神。",
   "代价": null,
   "晋阶": {
    "条件": "将瞳术修至浩瀚入微之境并凭眼神重创同阶强敌",
    "晋阶后名称": "修罗魔瞳",
    "晋阶后效果": "双眸凝视如无形利剑直刺灵魂，可瞬间瓦解敌方蓄力魂技并看穿一切伪装潜行与阵法薄弱处。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "朝饮东来一缕紫，眸光开阖破千幻。"
  },
  {
   "名称": "玄玉百毒手",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "双掌温润如玄玉坚不可摧，隔绝剧毒寒热侵袭",
   "效果": "双手经脉特异，徒手采摘烈火极寒仙草、拆解剧毒机关或硬接利刃劈砍皆不伤分毫；近身擒拿切脉时掌劲阴柔凝实，极易震断敌方护身魂力节点。",
   "代价": null,
   "晋阶": {
    "条件": "凭一双肉掌空手夺白刃击败器武魂封号或高阶强敌",
    "晋阶后名称": "摘星神手",
    "晋阶后效果": "双掌白皙如神玉，既能徒手硬接高阶魂导刃与极毒腐蚀，又能隔空牵引卸偏敌方重锤猛击。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬",
    "病骨支离"
   ],
   "风味": "翻手如玉覆手霜，百毒千刃不沾裳。"
  },
  {
   "名称": "赌石天眼",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "神识触石即感内蕴宝光，原石盲盒切涨十拿九稳",
   "效果": "在原石赌坊、矿脉废石堆、地下黑市或古遗迹石匣前，能隐约感应石皮下封存的龙晶、稀有金属与奇珍强弱；屡能以极小本钱切出震动全场的天价神材。",
   "代价": null,
   "晋阶": {
    "条件": "在大型皇家赌石坊或跨星拍场切出绝世奇珍名震一方",
    "晋阶后名称": "寻宝神瞳",
    "晋阶后效果": "任何石壳铅匣与屏蔽禁制皆难掩宝气，踏入矿星或遗迹半日即可精准锁死整片地界最核心宝藏。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子",
    "霉运缠身"
   ],
   "风味": "顽石寸厚遮凡眼，独见神晶吐瑞光。"
  },
  {
   "名称": "泰坦巨力脉",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "承袭大地泰坦神猿血韵，掌控重力且拳碎山岳",
   "效果": "骨骼密度与双臂爆发力惊人，天生亲和大地与重力变化；身处高重力星球或重力控制场中行动自如，出拳轰击能压缩空气爆发出震耳欲聋的空气炮劲。",
   "代价": null,
   "晋阶": {
    "条件": "在十倍以上重力试炼场完成突破或正面轰碎同阶重盾",
    "晋阶后名称": "撼世泰坦",
    "晋阶后效果": "踏地即可引动周遭百丈重力骤沉压制群敌腾跃，双拳刚猛无俦，硬撼巨龙与重型机甲不落下风。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "双臂一振千钧落，踏裂苍山万壑鸣。"
  },
  {
   "名称": "凤凰涅槃血",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "血脉深藏浴火重生灵性，绝境重创反引真火蜕变",
   "效果": "火焰亲和极高且惧毒大减；每部遭遇一次濒临垂死的重创时，体内潜藏凤血可引燃温和涅槃火护住生机，伤愈后魂力纯度与火焰品质必迎一次跃升。",
   "代价": "涅槃疗伤期间需陷入数日沉眠蜕变，若无安全之所或护法同伴则易遭趁虚而入。",
   "晋阶": {
    "条件": "历经一次真正的生死涅槃重伤复原并突破大境界",
    "晋阶后名称": "不死神凰脉",
    "晋阶后效果": "涅槃真火纯净神圣，日常重伤皆可化火速愈，火焰攻势附带生生不息之灼烧，极难被水冰扑灭。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "残躯早夭",
    "寒毒入髓"
   ],
   "风味": "烈火焚尽旧翎羽，清啼一声入九天。"
  },
  {
   "名称": "幽冥鬼影步",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "踝骨奇轻身形飘忽如鬼魅，贴身游斗难觅真身",
   "效果": "近战腾挪变向毫无预兆，可在方寸之间拉出数道逼真残影迷惑对手锁定；背刺与侧翼切入暴击率大增，面对范围弹幕轰炸总能从细微缝隙滑出。",
   "代价": null,
   "晋阶": {
    "条件": "在数名同阶强敌围攻下毫发无损游走反杀两人以上",
    "晋阶后名称": "幻影分身步",
    "晋阶后效果": "高速移动时残影留存数息难辨真伪，敌方精神锁定亦常被残影误导落空，刺杀脱身来去如风。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "明明人立三尺外，一晃已至背心寒。"
  },
  {
   "名称": "星相占卜师",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "仰观星象俯察气机，善引星光之力辅助控场",
   "效果": "夜晚星空下魂力与精神力回复加快三成，施展控制或辅助魂技时可借星辉定身锁敌；每逢远行或大战前夜观星，常能模糊卜知此行吉凶方位以作万全。",
   "代价": null,
   "晋阶": {
    "条件": "于璀璨星空或太空战场借星辰大势锁定胜局",
    "晋阶后名称": "星辰司命",
    "晋阶后效果": "无论昼夜皆可沟通九天星力垂落加持，星光锁链令同阶强敌难以挣脱，吉凶预兆愈发清晰应验。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天机蒙蔽"
   ],
   "风味": "夜观北斗知进退，满天星斗落棋盘。"
  },
  {
   "名称": "魂导炮神",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "精通重型魂导火炮阵列，火力倾泻精准而狂暴",
   "效果": "架设与充能定装魂导炮、联动炮阵或战舰副炮时速度加快三成，过热炸膛风险降至极低；极擅计算弹幕覆盖提前量，以狂暴远程火力压得强敌抬不起头。",
   "代价": null,
   "晋阶": {
    "条件": "统御魂导炮阵或单人火力网正面轰溃敌方王牌战团",
    "晋阶后名称": "毁灭炮皇",
    "晋阶后效果": "可同时分心操控数十门高阶魂导火炮交错齐射，能量压缩率极高，令寻常防御护罩一触即溃。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "百门重炮齐充能，轰雷掣电洗山岗。"
  },
  {
   "名称": "皇族贵胄",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "天生帝王将相龙虎气派，统御臣属与联姻结盟极顺",
   "效果": "周旋于帝国皇室、星系豪族或神界大派之间如鱼得水，极易获取高阶爵禄、外交礼遇与政商联姻支持；号令家臣卫队时令行禁止，威严深重。",
   "代价": null,
   "晋阶": {
    "条件": "执掌一方藩国、行政星或顶级豪族最高权柄",
    "晋阶后名称": "紫微帝星",
    "晋阶后效果": "气度恢弘慑服四方豪强，麾下治地繁荣安定，振臂招揽时各路封号供奉与奇人异士欣然来投。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "煞气外露"
   ],
   "风味": "生来眉宇带龙章，谈笑封侯定四方。"
  },
  {
   "名称": "百战宿将",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "尸山血海磨出铁血统帅命，治军守城稳若泰山",
   "效果": "驻守雄关、要塞或太空防线时，全军士气与防御协同提升两成，极难被敌军夜袭或声东击西冲垮；对战场伤亡止损与后勤调度老辣无比，深得将士死忠。",
   "代价": null,
   "晋阶": {
    "条件": "率孤军死守绝境雄关抵挡数倍强敌直至胜利",
    "晋阶后名称": "不败军神",
    "晋阶后效果": "帅旗不倒则全军死战不退，统筹海陆空或跨界联军如臂使指，军阵煞气连成一片可抗衡绝顶强者。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "铁衣斑驳霜雪满，一夫仗剑守雄关。"
  },
  {
   "名称": "兽神赐印",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "身怀顶级凶兽善意烙印，出入兽域获大佬照拂",
   "效果": "踏入星斗核心、极北冰原、森罗或精灵星禁地时，可凭印记免遭凶兽无故抹杀并获对话良机；面临必死围杀时，若邻近高阶兽域可引动一次兽王威压震退追兵。",
   "代价": null,
   "晋阶": {
    "条件": "切实履诺护佑魂兽一族重大利益赢得众凶兽倾心相托",
    "晋阶后名称": "兽域盟主",
    "晋阶后效果": "与各大兽王结为生死盟友，不仅可自由借用兽族宝地修行，大决战时更能请动凶兽强者出山助拳。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩"
   ],
   "风味": "眉心一点黑金印，踏入凶林百兽迎。"
  },
  {
   "名称": "符箓奇门",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "通晓封存能量于玉符灵纸之术，临敌底牌层出不穷",
   "效果": "闲暇时可将自身魂力神力或同伴魂技封入特制玉符、魂导卷轴保存，战时捏碎瞬发不占出手回合；所制敛息符、破障符与替身符在探秘逃生中妙用无穷。",
   "代价": null,
   "晋阶": {
    "条件": "集珍稀神玉成功封存一击封号巅峰或神级威能灵符",
    "晋阶后名称": "神符通天",
    "晋阶后效果": "成符锁能十年不泄，临阵一把灵符撒出如狂风暴雨覆盖全场，令对手摸不清虚实狼狈招架。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "朱砂一点封雷火，袖里乾坤百道符。"
  },
  {
   "名称": "冰肌玉骨",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "肌骨莹润无垢不留疤痕，驻颜抗毒且经脉通透",
   "效果": "体内杂质极少，魂力流转比常人轻快两成，外伤愈合绝不留疤且容颜常驻青春；对腐蚀酸雾、瘴气与火毒具备优良抗性，亲近风雪草木自然灵气。",
   "代价": null,
   "晋阶": {
    "条件": "经受极寒灵泉或仙品花露彻底洗髓换骨",
    "晋阶后名称": "无瑕仙肌",
    "晋阶后效果": "通体澄澈如万年暖玉，寻常咒毒秽气近身三尺自散，冥想吸收天地元力纯度极高无需反复提纯。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "毒脉反噬"
   ],
   "风味": "冰作肌理玉作骨，不惹尘间半点埃。"
  },
  {
   "名称": "狂战血怒",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "战血一沸痛感顿消，攻速与撕裂力随血气节节攀升",
   "效果": "近身见血后战血迅速沸腾，力量、攻速与扑击凶悍度提升两成五，无视轻中度创痛僵直；与强攻劲敌硬碰硬换血时占尽便宜，气势凶猛慑人。",
   "代价": "血怒酣战时收手不易，若无队友提醒易乘胜追击过深落入敌方诱敌陷阱。",
   "晋阶": {
    "条件": "在狂战状态下保持清明灵智正面撕碎高阶强敌防线",
    "晋阶后名称": "狂神战血",
    "晋阶后效果": "狂暴战力与冷静判断完美并存，战血沸腾至顶点时可凝血气战铠护体，越战越猛势不可挡。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "狂兽失智",
    "火候老辣"
   ],
   "风味": "刀锋见血心方热，大笑冲阵破千军。"
  },
  {
   "名称": "灵植催生",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "魂兽",
    "人类魂师",
    "神祇"
   ],
   "简介": "指尖流溢温和生机，培育灵草仙植年份增长飞快",
   "效果": "照料药园、移栽珍稀灵草或温养植物系魂灵时成活率十成，可令灵植药效与生长速度翻倍；与灵智仙草沟通极易获取信任，采撷药露不伤草木根本。",
   "代价": null,
   "晋阶": {
    "条件": "亲手培育出一株万年灵草或助重伤仙品重焕生机",
    "晋阶后名称": "春风化雨手",
    "晋阶后效果": "所过荒原枯木皆抽新芽，培育仙草奇珍效率冠绝天下，更可借草木生机反哺自身绵长寿元。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃"
   ],
   "风味": "指尖滴露催花发，一夜春风满药畦。"
  },
  {
   "名称": "海魂亲眷",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "深获海洋气数眷顾，远航渡海风平浪静奇遇频生",
   "效果": "乘船出海或深潜探秘绝少撞上毁灭海啸，极易获魔魂大白鲨、人鱼族等友善海族引路相助；在海神岛及滨海重城声望增长极快，水战魂力源源不绝。",
   "代价": null,
   "晋阶": {
    "条件": "完成高阶海洋试炼或护佑一方海族免遭灭顶大难",
    "晋阶后名称": "沧海宠儿",
    "晋阶后效果": "踏浪如履平地，四海非邪恶海魂兽皆奉若贵宾，于汪洋之上交战可借潮汐大势大幅压制陆地强敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃"
   ],
   "风味": "万里碧波开坦途，白鲨伴船送君行。"
  },
  {
   "名称": "神念分身",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "神祇",
    "人类魂师"
   ],
   "简介": "识海精擅一念二分之术，双线行事探险稳妥无比",
   "效果": "精神力达标后可凝出一具具备本体三成气息的虚实投影或魂导替身探路诱敌；哪怕投影被强敌轰碎，本体亦仅受轻微精神疲惫而稳坐幕后毫发无损。",
   "代价": null,
   "晋阶": {
    "条件": "借分身投影诱杀或瞒过一名同大层次顶尖强敌",
    "晋阶后名称": "化身千万",
    "晋阶后效果": "分身投影真假难辨且可施展部分核心战技，本体坐镇安全处即可双线破局，保命容错率极高。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神识蒙尘"
   ],
   "风味": "真身稳坐白云外，一缕化身入虎穴。"
  },
  {
   "名称": "古墓寻幽",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "专通上古遗迹秘窟门道，避开绝杀禁制满载而归",
   "效果": "踏入龙墓、古神残址、地下暗城或前人坐化洞府时，极易辨识古文字与机关陷阱规律；总能在残垣断壁中翻出尚未风化的传承魂骨、手札或秘藏神铁。",
   "代价": null,
   "晋阶": {
    "条件": "完整发掘并继承一处上古强者或龙族遗留的核心秘藏",
    "晋阶后名称": "摸金得道",
    "晋阶后效果": "上古残魂与守墓禁制多将主角视作有缘传人放行，所入遗迹必有大收获，绝不空手受困。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "千年古冢尘封久，唯待有缘启石门。"
  },
  {
   "名称": "重瞳破障",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "天生双瞳叠影异相，自带精神威慑与慢放视界",
   "效果": "激战开启瞳力时，对手高速动作在视野中如慢放般纤毫毕现，极易格挡致命快剑与近距狙击；对视刹那可令心志不坚者呼吸凝滞、露出一瞬破绽。",
   "代价": null,
   "晋阶": {
    "条件": "凭重瞳洞察力正面反杀以极速著称的敏攻封号或神官",
    "晋阶后名称": "神威重瞳",
    "晋阶后效果": "重瞳开阖自带精神冲击光束，可看穿空间隐匿与幻境叠加，近身博弈几乎预判对手每一寸变招。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "一眸双影窥天秘，快剑如电亦迟行。"
  },
  {
   "名称": "龙骑合契",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "与巨龙或顶级坐骑心灵相通，合体冲锋威震星海",
   "效果": "驯服亚龙、真龙坐骑或与伙伴施展骑乘合体战技时，双方气血魂力完美叠加无损耗；空战冲锋势若奔雷，在天龙星或大型军团突击中极具统治力。",
   "代价": null,
   "晋阶": {
    "条件": "与神级或十万年真龙伙伴缔结同生共死的座龙契约",
    "晋阶后名称": "苍穹龙骑士",
    "晋阶后效果": "人龙合体战力跃升一大截，生命共享互担重创，长枪所向足以撕裂母舰防线与强敌战阵。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "兽血招狩"
   ],
   "风味": "银枪跨龙冲霄汉，敢向星河试锋芒。"
  },
  {
   "名称": "星辰锻骨",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "骨骼暗合周天星斗节律，接引星光淬体坚韧非凡",
   "效果": "夜间露天修行可汲取微弱星辰精华强化骨骼，抗钝击与抗太空辐射能力远胜同阶；融合魂骨或斗铠部件时骨骼承载力极强，绝无骨裂排异之患。",
   "代价": null,
   "晋阶": {
    "条件": "集齐四块以上高阶魂骨或于外太空硬抗星辰风暴洗礼",
    "晋阶后名称": "周天星骨",
    "晋阶后效果": "全身骨骼泛起星钻微光，力量传导毫无损耗，即便遭重锤巨力轰砸亦能借星力卸震不折。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "引落星辉入百骸，一身玉骨铮然鸣。"
  },
  {
   "名称": "七情入道",
   "品阶": "红",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "喜怒哀惧皆化精神锋芒，善引对手情绪失控破防",
   "效果": "精通将自身悲喜战意融入精神力与魂技，令对手不知不觉陷入悲恸、暴躁或迟疑而招式走形；自身经历红尘悲欢后精神境界反而迎来突飞猛进。",
   "代价": null,
   "晋阶": {
    "条件": "勘破大悲大喜红尘情关并将七情融为一炉",
    "晋阶后名称": "情绪主宰心",
    "晋阶后效果": "七情流转圆融无碍，一念可挑动敌阵群起躁乱失守，任何情绪类精神攻击落在身上反成补品。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "情劫噬心",
    "心魔噬魂"
   ],
   "风味": "人间百感皆吾剑，一笑一泪动神魂。"
  },
  {
   "名称": "化腐为奇",
   "品阶": "红",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "擅从残篇废器中悟出妙用，冷门旧物到手即放异彩",
   "效果": "捡到残缺功法、破损魂导器、低年限变异魂灵或旁人弃置的鸡肋奇物时，总能巧妙补全改良或开发出意想不到的实战奇效，性价比高得令同辈咋舌。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "世人皆弃蒙尘铁，入我炉中化宝刀。"
  },
  {
   "名称": "凶威震煞",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "眸藏太古凶兽戾煞，一声怒吼震溃猎魂敌胆",
   "效果": "对阵人类猎魂团队或敌对魂兽时，首声咆哮自带强横精神震慑，可令同阶及以下对手魂环闪烁不稳、配合脱节；吞食战利品气血恢复伤势极快。",
   "代价": "凶威太盛，化形前极难与温和派人类魂师和平搭话，初见易触发拔剑相向。",
   "晋阶": {
    "条件": "单枪匹马震溃一支由封号斗罗带队的精锐猎杀团",
    "晋阶后名称": "凶煞兽君",
    "晋阶后效果": "凶煞凝成暗红气场笼罩十丈，胆敢踏入者气血凝滞、治疗受阻，威名足以令猎魂者绕林而行。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "魂兽亲和",
    "面善无害"
   ],
   "风味": "血眸一睁林木寂，敢来犯者尽留尸。"
  },
  {
   "名称": "信仰金身",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "神祇",
    "人类魂师"
   ],
   "简介": "体魄可聚万民敬仰愿力，化作金辉护盾抵御重创",
   "效果": "在声望崇高之地或信众目睹下作战时，周身自动汇聚纯净愿力微光，大幅提升防御韧性与伤势恢复；每救护一方百姓，愿力护盾底蕴便随之增厚一分。",
   "代价": null,
   "晋阶": {
    "条件": "于亿万民众或信徒祈愿声中正面抗下灭城级绝杀",
    "晋阶后名称": "万民金身",
    "晋阶后效果": "众生愿力凝作不破金甲，关键时刻可替自身完全抵消一次同大层次致命重击并瞬复三成气力。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众怒公敌",
    "众叛亲离"
   ],
   "风味": "万家灯火祈平安，化作金光护我身。"
  },
  {
   "名称": "隐宗少主",
   "品阶": "红",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "身承隐世秘宗衣钵气数，绝学护道底牌深厚",
   "效果": "对人体潜能开发、古武发力与秘药调理有独到师承根底，起步底蕴扎实；在大陆游历遇强权欺压时，亮出信物或秘技常令老辈强者忌惮三分不敢赶尽杀绝。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "深山古派藏真传，一朝入世惊豪门。"
  },
  {
   "名称": "雷霆极速",
   "品阶": "红",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "神经反应快若奔雷掣电，先手突袭无人能及",
   "效果": "出手起手式与直线突进速度冠绝同阶，遭遇伏击时身体本能反应甚至快过念头一步完成格挡；雷属性与敏攻战技在手中能发挥出十成十的凌厉极速。",
   "代价": null,
   "晋阶": {
    "条件": "在正面对决中以绝对快攻连破对手三道防御未使其还手",
    "晋阶后名称": "电光火石",
    "晋阶后效果": "动若惊雷破空，一息之内可连出数记杀招叠浪轰击，同阶控制系魂师极难跟上其切入节奏。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "惊雷未落人先至，唯见寒芒一线穿。"
  },
  {
   "名称": "元素剥离",
   "品阶": "红",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "神祇"
   ],
   "简介": "天生掌控元素排斥律动，善瓦解敌方属性凝聚",
   "效果": "施展攻击命中敌方元素护盾或蓄力法阵时，可强行扰乱其元素排列令其威能溃散三成；面对多属性联手围攻时极擅逐一拆解元素共鸣。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥"
   ],
   "风味": "任尔风火相生妙，拂袖拆作散乱烟。"
  },
  {
   "名称": "机甲通灵",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "驾驭魂导机甲如使臂指，过载微操得心应手",
   "效果": "操控黄级、紫级至黑级机甲时神经同步率极高，能做出超常规战术规避动作；紧急时刻过载引擎冲刺不易烧毁核心回路，机甲战比拼稳占技术上风。",
   "代价": null,
   "晋阶": {
    "条件": "驾驶低一档制式机甲正面击败高阶王牌机甲师",
    "晋阶后名称": "王牌机师",
    "晋阶后效果": "人机共鸣浑然一体，可将自身魂技特性顺畅传导至机甲武器系统，发挥出超越机甲品级的强悍战力。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "十指轻弹金属键，铁躯腾跃若游龙。"
  },
  {
   "名称": "辟谷清修",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "餐风饮露即可维持生机，绝境闭关不虑断粮",
   "效果": "仅凭吞吐天地灵气或晨露即可十余日不饥不渴而战力无损；在荒漠、冰原、深海孤岛或地下避难所长期受困闭关时，生存耐受力远超常人。",
   "代价": null,
   "晋阶": {
    "条件": "在断绝饮食的苦寒绝地中静修百日破关而出",
    "晋阶后名称": "餐霞饮露",
    "晋阶后效果": "五脏纯净无浊气沉积，彻底免除饮食下毒暗算之忧，吞纳日月精华即可缓慢滋养气血暗伤。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "贪食暴饮"
   ],
   "风味": "不食人间烟火粟，清风明月饱胸怀。"
  },
  {
   "名称": "观气辨人",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "善察生灵气血善恶虚实，邪修伪装一眼看穿",
   "效果": "初次照面即可从对方呼吸、眼神与外溢气机模糊判出其修为深浅及是否沾染血怨邪气；极易识破潜伏城中的邪魂师、间谍或心怀鬼胎的同行者。",
   "代价": null,
   "晋阶": {
    "条件": "凭观气之术揪出潜藏己方高层的致命内鬼或邪修",
    "晋阶后名称": "望气真人",
    "晋阶后效果": "不仅能辨善恶修为，更可看出他人近期伤病罩门与气数盛衰，择友结盟与选敌切入从不失眼。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "善恶忠奸眉上挂，岂容画皮瞒明眸。"
  },
  {
   "名称": "敛魂假死",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "危急关头可锁死心脉生机，瞒过强敌借尸脱困",
   "效果": "遭遇不可力敌的围杀重创时，可主动封闭呼吸心跳与魂力波动进入龟息假死状态，时限可达一日；非神级贴身剖验极难识破，常能死里逃生。",
   "代价": "假死苏醒后手脚僵麻半个时辰，期间移速与魂力运转暂时减缓三成。",
   "晋阶": {
    "条件": "借龟息假死瞒过封号级强敌搜检并成功脱险复仇",
    "晋阶后名称": "蝉蜕重生",
    "晋阶后效果": "假死期间体内生机暗自修复心脉内伤，苏醒瞬间毫无僵直，甚至可趁强敌松懈暴起打出致命背刺。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "闭息恰如枯木寂，待得风过又逢春。"
  },
  {
   "名称": "寒暑不侵",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "体温恒定气血自调，酷寒火山皆如履春郊",
   "效果": "身处极北暴雪、熔岩火山或高空缺氧严寒环境时，无需额外消耗魂力御寒避暑；承受普通冰火属性魂技打击时，冻僵与灼伤效果削减四成。",
   "代价": null,
   "晋阶": {
    "条件": "先后深入极寒冰原与炽热火域历练全身而退",
    "晋阶后名称": "水火安然",
    "晋阶后效果": "极端温差转换下经脉毫无阻滞，在恶劣气候战场交锋时持久力与反应速度稳压对手一筹。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "寒毒入髓"
   ],
   "风味": "任他三冬风似刀，我自单衣立雪桥。"
  },
  {
   "名称": "拟态亲和",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "极擅借拟态修炼场参悟，学院进修效率傲视同辈",
   "效果": "进入高级魂师学院拟态修炼区、升灵台或属性秘境苦修时，环境能量吸收率额外提升三成五；极易在学院考核与导师测验中崭露头角获批特等场地。",
   "代价": null,
   "晋阶": {
    "条件": "在顶级学府内院考核或大赛中夺得首席荣耀",
    "晋阶后名称": "天骄学首",
    "晋阶后效果": "任何自然或人造拟态环境一入即融，闭关冲刺十级瓶颈耗时缩短大半，尽享学院最高规格资源倾斜。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "位面厌弃"
   ],
   "风味": "借得一园山水气，胜却十年苦坐功。"
  },
  {
   "名称": "星际领航",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "深通太空跃迁与乱流航道，星海远航稳避陨石暗涡",
   "效果": "驾驶星际飞船、潜艇或横渡虚空时，对虫洞乱流、小行星带与敌舰雷达盲区判断极准；远航燃料与护罩能耗降低两成，甩脱星际海盗追击游刃有余。",
   "代价": null,
   "晋阶": {
    "条件": "驾船穿越高危未知星域或封锁线完成绝密远航",
    "晋阶后名称": "星海掌舵人",
    "晋阶后效果": "可开辟常人不敢涉足的隐秘捷径航道，太空遭遇战中抢占引力弹弓优势位，令敌舰处处被动挨打。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "时空迷失"
   ],
   "风味": "暗礁星涡皆让路，一帆直挂九重天。"
  },
  {
   "名称": "兽潮统御",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "咆哮号令极具威慑调度力，驱策群兽进退有度",
   "效果": "统领同族或周边中低阶魂兽协同作战时，群兽不再盲目乱冲而能听令包抄集火；守卫栖息领地时可布下兽群警戒网，令潜入人类寸步难行。",
   "代价": null,
   "晋阶": {
    "条件": "率领兽群正面击退一次大规模人类猎魂团或军阵进犯",
    "晋阶后名称": "兽军统帅",
    "晋阶后效果": "麾下兽群士气如虹、悍不畏死，可将百兽散逸气血短暂汇聚己身轰出雷霆一击。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "一声长啸千山应，铁蹄踏破猎人营。"
  },
  {
   "名称": "蜕鳞换羽",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "每隔数载可褪旧甲生新鳞，祛除沉疴暗伤再添防御",
   "效果": "每跨越一道大修为关口或重伤初愈后，可完成一次褪鳞换羽，洗去体内积攒的诅咒毒素与旧伤隐患，新生的鳞羽甲壳防御力较此前再增两成。",
   "代价": "褪鳞当日新皮娇嫩，防御短暂下滑三成，需觅隐秘洞穴避风潜修一日。",
   "晋阶": {
    "条件": "完成三次以上完整蜕变并凝聚出宝光护体真鳞",
    "晋阶后名称": "金鳞宝甲",
    "晋阶后效果": "褪下旧鳞亦是上乘炼器奇材，周身新鳞坚逾灵锻金属，可弹开同阶大部分切割穿刺伤害。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离",
    "血脉石化"
   ],
   "风味": "褪去旧衣添铁甲，寒光烁烁照幽林。"
  },
  {
   "名称": "神域园丁",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "打理神域仙植灵泉井井有条，自家洞府元力浓郁",
   "效果": "在所属神殿府邸或神界云海移栽仙花神果时产量翻倍，府内天地元力浓度稳步提升；常有神界同僚登门品果论道，人缘声望与日常补给颇为丰足。",
   "代价": null,
   "晋阶": {
    "条件": "于神域内种活一株具有创生或法则神韵的奇珍仙木",
    "晋阶后名称": "仙苑之主",
    "晋阶后效果": "神域洞府化作一方疗伤悟道宝地，所产仙果可助下属神官与眷属大幅精进神力底蕴。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "闲锄彩云栽仙果，笑迎诸神入小园。"
  },
  {
   "名称": "神念织网",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "神祇"
   ],
   "简介": "神识细密交织如天罗，防备潜入与隔空传音极佳",
   "效果": "可在驻守区域布下无形神念警戒网，任何隐身潜入、空间波动或原罪异动触网即知；群战中能同时维持数十名友军加密神念通话，指挥滴水不漏。",
   "代价": null,
   "晋阶": {
    "条件": "凭神念警戒网提前截获一次针对核心重地的奇袭政变",
    "晋阶后名称": "天罗神识",
    "晋阶后效果": "神念网可瞬间收拢化作精神囚笼，令擅闯之敌神力迟滞一息，为己方合围争取绝佳战机。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神识蒙尘"
   ],
   "风味": "无形丝线悬天外，飞蚊过处亦留声。"
  },
  {
   "名称": "雷音叱咤",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "中气浑厚声若奔雷，吐气开声可震破幻术敌胆",
   "效果": "丹田气足，暴喝之声蕴含音波震荡，近距可震得同阶对手耳膜嗡鸣、蓄力中断，更能一吼喝散迷雾瘴气与低阶精神催眠；战场传令声彻十里。",
   "代价": null,
   "晋阶": {
    "条件": "在团战危急时刻一声断喝震断强敌合击技救下同伴",
    "晋阶后名称": "狮吼惊神",
    "晋阶后效果": "音波攻击凝成扇形实质冲击波，兼具物理震退与精神眩晕双重奇效，群战控场霸道非凡。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "当阳一喝桥水倒，震落敌手掌中刀。"
  },
  {
   "名称": "剑丸暗藏",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "丹田温养一枚浓缩奇金剑丸，关键时刻暴起穿心",
   "效果": "可将一块精炼稀有金属纳入魂力气旋日夜打磨成细小锋锐剑丸，平时不显山露水，贴身交锋时突然吐气射出，破甲穿透力堪比高一阶暗器魂导器。",
   "代价": null,
   "晋阶": {
    "条件": "以魂锻以上奇金重铸剑丸并临阵洞穿封号级防御",
    "晋阶后名称": "本命剑胎",
    "晋阶后效果": "剑丸分化丝缕锋芒绕身游走，攻可瞬息千里穿颅，守可交织剑幕格挡密集攒射。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "寸铁藏于方寸海，吐出寒芒鬼神惊。"
  },
  {
   "名称": "暗拍行家",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "熟稔各大拍场黑市规矩，匿名竞宝与销赃滴水不漏",
   "效果": "出入星光拍卖场、聚宝阁、大黑牙交易所等场合时，能看破托儿抬价并以合理底价拍得心仪之物；变卖敏感战利品时渠道隐秘安全，绝不招惹觊觎追杀。",
   "代价": null,
   "晋阶": {
    "条件": "在顶级跨国或跨星大拍场上成功截胡一件压轴重宝",
    "晋阶后名称": "黑市巨擘",
    "晋阶后效果": "各大拍卖行首席鉴宝师奉为尊贵常客，压轴孤品名录总能提前过目并享有优先私下议价特权。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "黑袍斗笠坐雅间，一锤定音宝入怀。"
  },
  {
   "名称": "龙血沸脉",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "体内流淌一缕躁动亚龙精血，爆发冲锋势如破竹",
   "效果": "催动气血时体表浮现淡红龙纹，短距离冲撞与爪刃撕裂威力提升两成，对火、雷、土三系抗性增强；吸收亚龙种魂环或魂灵时格外契合顺畅。",
   "代价": null,
   "晋阶": {
    "条件": "炼化高纯度真龙精血或龙晶洗尽亚龙驳杂之气",
    "晋阶后名称": "赤龙真血",
    "晋阶后效果": "亚龙蜕变为纯正真龙血统，气血烘炉生生不息，龙威释放足以压服寻常顶阶兽武魂。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥"
   ],
   "风味": "一缕龙血热千钧，裂石穿云任纵横。"
  },
  {
   "名称": "清风羽骨",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "骨骼中空轻韧似神禽，御风滑翔与高空变向极灵",
   "效果": "纵跃高度与滞空时间翻倍，从百丈高崖跃下可借风卸力安然落地；飞行魂师、鸟类魂兽或佩飞行魂导器者空中转向极度丝滑，空战机动稳居上风。",
   "代价": null,
   "晋阶": {
    "条件": "在狂风暴雨的高空对决中击败强敌主宰制空权",
    "晋阶后名称": "扶摇鹏骨",
    "晋阶后效果": "扶摇直上九霄毫不费力，可借高空罡风加速俯冲，一击即走令地面重装强敌无可奈何。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "身轻一羽乘风起，云海翻腾任往还。"
  },
  {
   "名称": "百草医心",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "仁心精湛通晓经络医理，调理武魂暗伤妙手回春",
   "效果": "擅长银针渡穴与汤药配伍，能诊出他人越限吸环、强行催动真身留下的经脉暗伤并逐步调理痊愈；随军或组队历练时全队伤病减员率降至最低。",
   "代价": null,
   "晋阶": {
    "条件": "治好一位封号斗罗或凶兽多年难愈的沉疴顽疾",
    "晋阶后名称": "医道国手",
    "晋阶后效果": "生死人肉白骨，只要心脉未绝便能施针吊命三日，天下顶尖强者皆视作不可得罪的救命贵人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "三寸银针通百脉，回春妙手胜仙丹。"
  },
  {
   "名称": "铁壁守御",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "守势沉稳滴水不漏，护佑同伴时防御潜能倍增",
   "效果": "展开防御魂技、持盾格挡或撑起魂导护罩挡在同伴身前时，护盾韧性额外提升三成且极难被击退破防；最擅在狂暴集火下为后排辅助撑开安全空间。",
   "代价": null,
   "晋阶": {
    "条件": "在绝境中独挡高一阶强敌猛攻护住全队安然撤离",
    "晋阶后名称": "不动明王心",
    "晋阶后效果": "守意如山岳生根，承受连续重击时可将部分冲击力导入大地消弭，同阶强攻休想越雷池一步。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "身化铜墙遮风雨，寸步不让护同袍。"
  },
  {
   "名称": "福泽同袍",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "自带旺队祥和气场，与人组队历练伤亡少收获丰",
   "效果": "凡与主角结成固定小队或猎魂团同行，全队遭遇无妄伏击的概率大降，猎得契合魂环与顺路采获灵草的运气明显变好，队友因此格外信赖拥护。",
   "代价": null,
   "晋阶": {
    "条件": "带领同一支伙伴团队共历十场大战全员平安晋升",
    "晋阶后名称": "祥瑞福将",
    "晋阶后效果": "团队气运拧成一股，合击战技触发暴击共鸣几率大增，身旁挚友重伤濒死时亦常得意外生机留命。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "霉运缠身"
   ],
   "风味": "与君同行风浪静，满载欢歌踏归程。"
  },
  {
   "名称": "宗门柱石",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "天生的宗门中流砥柱，处理宗务与传功育徒井然有序",
   "效果": "经营自建宗门或执掌堂口时，门下弟子修炼进境加快、内耗争端锐减；宗门产业营收与护宗防务稳步攀升，遇外敌挑衅时门人同仇敌忾凝聚力极强。",
   "代价": null,
   "晋阶": {
    "条件": "将所属或自创宗门推升至大陆一流大宗行列",
    "晋阶后名称": "开派宗师",
    "晋阶后效果": "门风浩荡绵延不绝，极易发掘招收到先天禀赋优异的好苗子，宗门气运反哺令自身突破更顺。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "一手撑起凌云殿，桃李成林护山门。"
  },
  {
   "名称": "破禁灵指",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "指尖触感敏锐绝伦，开锁破阵拆解机关弹指可成",
   "效果": "探查密室机括、魂导密码锁或遗迹连环机关时，指尖微搭即可听簧辨位无声开启；对战时点穴截脉手法刁钻，极易封住对手一条手臂经脉令其半身酸麻。",
   "代价": null,
   "晋阶": {
    "条件": "无声潜入重兵把守的顶级宝库破开核心禁制取宝",
    "晋阶后名称": "通玄截脉指",
    "晋阶后效果": "隔空一指即可点碎魂导护罩能量节点，近身拂穴可截断同阶魂师魂技释放长达三息。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "千重机括拈花破，一指轻弹气脉封。"
  },
  {
   "名称": "血契共生",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "极擅缔结平等共生血契，人兽搭档休戚与共互哺修为",
   "效果": "与魂灵、战兽或认可的人类伙伴缔结共生契约后，双方日常修炼心得与生命恢复彼此共享加成两成；危急关头可相互借用部分魂力度过枯竭险关。",
   "代价": null,
   "晋阶": {
    "条件": "与共生伙伴并肩跨越至少两个大境界生死不弃",
    "晋阶后名称": "同命双生契",
    "晋阶后效果": "一人破境则另一方同步获益洗礼，并肩作战宛若一体双魂，可施展威力惊人的跨种族融合绝技。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉排斥",
    "绝命死契"
   ],
   "风味": "一滴精血盟生死，从此天涯共此魂。"
  },
  {
   "名称": "阴影亲和",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "血脉亲近幽暗角落，阴影之中疗伤隐匿俱得加成",
   "效果": "踏入树影、巷道暗角或地下空间时，自身气息存在感大幅稀薄，魂力与体力恢复加快两成；施展暗属性或突袭类魂技时无声无光，极难防备。",
   "代价": null,
   "晋阶": {
    "条件": "于幽暗战场独立猎杀三名修为不弱于己的强敌",
    "晋阶后名称": "暗影之子",
    "晋阶后效果": "可在十丈内不同阴影间短暂潜跃挪移，除极致光明神圣之力外，常规照明无法逼出其真身。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "大日金乌脉",
    "众星捧月"
   ],
   "风味": "有光处便有暗影，有影处皆吾通途。"
  },
  {
   "名称": "雷霆淬脉",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "经脉内壁覆有微弱电弧，魂力奔涌迅猛且抗麻痹",
   "效果": "体内魂力流转爆发速度比同阶快出两成，彻底免疫普通电流麻痹控制；在雷雨天气或雷霆峡谷修炼时引气极快，拳脚兵刃可附带轻微电击酥麻感。",
   "代价": null,
   "晋阶": {
    "条件": "接引天威落雷或炼化万年雷属性魂骨入体",
    "晋阶后名称": "紫电神脉",
    "晋阶后效果": "经脉宽阔坚韧如雷池，瞬间爆发输出功率惊人，被近身触碰之敌必遭强电流反震僵直。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "百脉暗奔春雷响，出手如电破重围。"
  },
  {
   "名称": "古卷通译",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "博古通今善辨残碑密文，冷门秘辛一读即懂",
   "效果": "翻阅上古魂师手札、异族星际文字、神界残卷或加密魂导芯片时，总能迅速破译核心奥义；极易从故纸堆中发掘失传药方、宝藏坐标与强敌先祖弱点。",
   "代价": null,
   "晋阶": {
    "条件": "破译一部失传万年的绝学典籍或跨星系核心秘档",
    "晋阶后名称": "万卷博通",
    "晋阶后效果": "天下功法流派与古今秘闻了然于胸，观敌起手便知其师承路数与克制之法，学识渊博受人敬仰。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "残碑断简无人识，独向灯前解古音。"
  },
  {
   "名称": "军团荣耀",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "军旅气数亨通，投身边军舰队极易立功授勋",
   "效果": "加入帝国边军、联邦八大军团、血神军团或太空舰队时，深得上官赏识与战友拥戴；执行侦察阻击任务总能撞上敌军高价值目标，军功兑宝晋衔神速。",
   "代价": null,
   "晋阶": {
    "条件": "凭赫赫战功晋升军团核心将领或特勤统领",
    "晋阶后名称": "铁血将星",
    "晋阶后效果": "享有军方最高特种装备配给权，振臂高呼可激发麾下整营将士血性，合击火力拔升一截。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众怒公敌"
   ],
   "风味": "男儿带吴钩，沙场百战取封侯。"
  },
  {
   "名称": "食铁奇胃",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "魂兽"
   ],
   "简介": "胃囊能熔炼稀有矿石金属，化金石精华为鳞爪锋芒",
   "效果": "除猎食草木血肉外，可直接吞食高纯度矿石、稀有金属边角料消化吸收，持续硬化自身爪牙骨甲并微增修为年限；对金属器武魂攻击防御力大增。",
   "代价": null,
   "晋阶": {
    "条件": "吞食消化数块灵锻或魂锻级稀有金属完成胃囊进化",
    "晋阶后名称": "吞金兽王躯",
    "晋阶后效果": "利爪尖牙锋锐堪比高阶魂导刃，可轻易撕裂黑级机甲外壳与护体宝甲，肉身沉重坚固逾万钧。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "嚼碎寒铁当脆骨，一口吞尽万山金。"
  },
  {
   "名称": "海渊潜行",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "适应深海幽暗水压，水下敛息猎杀无声无迹",
   "效果": "在深水海域中声呐与精神探测反射极弱，潜泳不激起半点水纹暗流；水下偷袭海船或海魂兽时首击威力提升三成，闭气数日亦面不改色。",
   "代价": null,
   "晋阶": {
    "条件": "于万米海沟成功猎杀或脱逃于远超自身的深海巨兽",
    "晋阶后名称": "深渊幽鲨脉",
    "晋阶后效果": "水下速度堪比全速鱼雷，可操控水压暗流绞碎近身目标，在任何水域皆为令人胆寒的隐形猎手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "万丈寒渊无声过，水波不动血光浮。"
  },
  {
   "名称": "清心寡欲",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "不为财色虚名所动，魅惑利诱与贪念陷阱皆无效",
   "效果": "面对美色魅惑、贪婪幻象、重利诱饵或挑拨激将时心静如古井，极少因贪功冒进中计；日常冥想无杂念纷扰，精神力凝实纯正远胜同侪。",
   "代价": null,
   "晋阶": {
    "条件": "在足以乱人心智的绝世重宝或原罪考验面前安守本心",
    "晋阶后名称": "太上忘情心",
    "晋阶后效果": "魅惑、贪婪、嫉妒等一切情绪类精神神通近身即溃，心境圆融通透，破大境界如水到渠成。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "情劫噬心",
    "心魔噬魂"
   ],
   "风味": "千金美玉如云烟，一念清澄天地宽。"
  },
  {
   "名称": "绝路奇兵",
   "品阶": "紫",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "思维跳脱常规套路，逆境总出神鬼莫测奇招",
   "效果": "正面对决处于劣势时，极擅利用地形塌方、魂技道具混搭或假动作诈败打出匪夷所思的险招；令讲究章法的名门天骄与老成强者措手不及饮恨。",
   "代价": null,
   "晋阶": {
    "条件": "连续三次凭出奇制胜的战术击败账面实力强于己者",
    "晋阶后名称": "诡道奇才",
    "晋阶后效果": "虚虚实实真假莫测，对手越是谨慎推演越易聪明反被聪明误，战局节奏全由主角牵着鼻子走。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "火候老辣"
   ],
   "风味": "不按常理出牌处，偏是强敌断魂时。"
  },
  {
   "名称": "斗天猎手",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "外勤任务嗅觉精准，清剿高危目标总获丰厚战利",
   "效果": "承接监察团、斗天部、佣兵工会或军方悬赏任务时，极易顺藤摸瓜端掉敌方补给库或捕获高价值活口；结算贡献点、徽章与战利品奖励格外丰厚。",
   "代价": null,
   "晋阶": {
    "条件": "圆满完成数件高危越级特勤任务晋升顶尖外勤序列",
    "晋阶后名称": "金牌巡狩使",
    "晋阶后效果": "享有各大机构特权情报调阅与先斩后奏便宜之权，追踪凶徒跨越星海亦能精准收网。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "悬赏榜上勾朱笔，提剑归来换紫勋。"
  },
  {
   "名称": "风灵亲眷",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "周身常伴轻灵微风，听风辨位且箭术身法俱增",
   "效果": "百丈内气流微变皆可感知，彻底杜绝背后冷箭偷袭；顺风奔行与飞行耗力减半，风属性魂技及远程投射射程与速度均获显著加持。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "八面清风作耳目，一步踏出百丈轻。"
  },
  {
   "名称": "古器共鸣",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "易得蒙尘古器认主，激发前人遗留器魂余威",
   "效果": "接触上古储物魂导器、前辈遗兵、列榜刻刀或残破神器部件时，极易消弭前主残存排斥获其认可；催动古旧器物可多发挥出两成隐藏威能。",
   "代价": null,
   "晋阶": {
    "条件": "唤醒一件沉睡重宝的器灵并助其恢复巅峰品阶",
    "晋阶后名称": "古宝之主",
    "晋阶后效果": "古器器灵忠心护主，可自行吞吐灵气充能并在主人遇袭时自动撑开护主光幕。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "宝剑埋尘三百载，逢君始作龙吟声。"
  },
  {
   "名称": "红颜知己",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "待人真挚温和，易得才女佳人或俊彦倾心相助",
   "效果": "游历途中极易与性情高洁、身怀绝技的异性人物结下纯真知己情谊；对方常在情报、丹药器物或关键人脉上慷慨援手，相处融洽少生误会猜忌。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "天煞孤星",
    "情劫噬心"
   ],
   "风味": "高山流水逢知音，一笑相扶过险滩。"
  },
  {
   "名称": "百脉俱通",
   "品阶": "紫",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "奇经八脉天生宽阔顺畅，修习玄天功等内功极快",
   "效果": "内功周天搬运速度较常人快出三成，吸收魂环与魂骨能量归入丹田毫不滞涩；遭受震荡内伤时瘀血极易化开，不会留下阻碍日后冲关的陈年隐患。",
   "代价": null,
   "晋阶": {
    "条件": "打通全身大小周天关窍踏入七环魂圣境界",
    "晋阶后名称": "周天通泰体",
    "晋阶后效果": "全身毛孔皆可辅助吞吐天地元气，回气速度倍增，高负荷连续施展大招亦面不红气不喘。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "经脉淤塞",
    "魂力漏斗"
   ],
   "风味": "八脉畅流无滞碍，清泉滚滚注丹田。"
  },
  {
   "名称": "巡猎神卫",
   "品阶": "紫",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "久经神界战阵操演，结阵攻防与追踪缉拿扎实老练",
   "效果": "身披神界制式神装或结成巡猎合击阵时，神力损耗减少两成、防御大增；对下界飞升异动与神禁之地毒瘴适应良好，极少在神战混战中落单吃亏。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "神位生裂"
   ],
   "风味": "列阵云端旌旗整，守御神疆万年安。"
  },
  {
   "名称": "大地脉动",
   "品阶": "紫",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "双足踏地即连山岳厚势，下盘稳固且借地回气",
   "效果": "只要双脚接触实地，抗击飞、抗摔投与物理防御提升两成五，魂力消耗后可借大地浊气缓慢回补；隔地贴耳可感知数里内大队人马或巨兽行进震动。",
   "代价": null,
   "晋阶": {
    "条件": "依托山岳大地防线正面硬撼数倍强敌冲锋不退一步",
    "晋阶后名称": "厚土神脉",
    "晋阶后效果": "踏地如生万丈深根，一脚跺下可震裂百丈岩层掀翻敌阵，陆战持久力深不可测。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "清风羽骨"
   ],
   "风味": "足踏厚土三千丈，狂飙难撼半分毫。"
  },
  {
   "名称": "幻雾迷踪",
   "品阶": "紫",
   "类别": "机缘",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "善借云雾水汽布设迷障，困敌隐退皆有奇效",
   "效果": "身处晨雾、沼泽林间或水面时，可轻易搅动水汽化作遮蔽视听与低阶精神扫描的浓雾；掩护同伴撤退或分割敌方阵型逐个击破尤为顺手。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "白雾漫山遮望眼，一步踏错入迷津。"
  },
  {
   "名称": "千锻好手",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "锤感扎实稳健，百锻千锻提纯稀有金属很少失手",
   "效果": "修习锻造副职业起步极稳，承接铁匠铺或锻造师协会千锻以下委托出货快、成色足，能稳定赚取丰厚金魂币或联邦币补贴日常修炼开销。",
   "代价": null,
   "晋阶": {
    "条件": "凭一手过硬锻造功底晋升五级以上宗师级锻造师",
    "晋阶后名称": "灵锻名匠",
    "晋阶后效果": "锤下金属灵性盎然，成功率远超同行，各大战队与同门打造斗铠胚料皆争相重金相邀。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "炉火映红少年面，千锤落定见精金。"
  },
  {
   "名称": "军阵先锋",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "沙场冲锋悍勇果敢，率小队破阵极易振奋士气",
   "效果": "身先士卒发起冲锋时气势凌厉，身后队友紧随突击移速与胆气微增；在团战开局抢攻或撕开敌方外围警戒线时往往能打出一波漂亮先手。",
   "代价": null,
   "晋阶": {
    "条件": "十次担任尖刀先锋率队凿穿强敌防线全身而退",
    "晋阶后名称": "破阵骁将",
    "晋阶后效果": "冲锋之势锐不可当，寻常拒马陷阱与减速控制难以阻滞脚步，首轮撞击破防威能大增。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "跃马挺枪先登城，身后万骑卷尘来。"
  },
  {
   "名称": "星网高手",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "虚拟战网对战意识一流，无伤磨炼实战经验极快",
   "效果": "进入星斗战网或斗罗世界虚拟舱切磋时，能迅速适应各类对手流派并总结破敌套路，将虚拟实战感悟高效转化为现实战斗技巧，连胜奖金颇丰。",
   "代价": null,
   "晋阶": {
    "条件": "在全联邦虚拟战网排位赛杀入前列名声大噪",
    "晋阶后名称": "战网神话",
    "晋阶后效果": "阅尽天下万千武魂与机甲套路，现实初见陌生对手亦能三招摸透其底细从容克制。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "方舱一梦千百战，出舱已是老江湖。"
  },
  {
   "名称": "冬眠养元",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "魂兽"
   ],
   "简介": "擅借沉眠收敛消耗，疗愈重伤并稳步积攒年限",
   "效果": "寻得安全洞穴陷入深度沉眠时，生机消耗降至百分之一，内伤恢复速度翻倍且修为年限在睡梦中平稳滋长；外界若有强敌靠近洞口会自动惊醒。",
   "代价": null,
   "晋阶": {
    "条件": "借一次长眠彻底消化奇珍药力并跨越万年大关",
    "晋阶后名称": "蛰龙酣眠",
    "晋阶后效果": "沉眠时气息与山石混同极难被魂师探测发现，一觉醒来精气神圆满无瑕、气血暴涨。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "山中一觉不知岁，醒看苍松又几重。"
  },
  {
   "名称": "捕猎好手",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "深谙荒野追踪伏击之道，下风潜伏一击必中",
   "效果": "在森林、草原或冰原追踪猎物与敌踪时，善辨足迹粪便与折枝痕迹，逆风潜伏耐心十足；待目标松懈饮水或换气刹那暴起扑击，极少失手跑脱。",
   "代价": null,
   "晋阶": {
    "条件": "独立设伏猎获三只以上狡猾凶猛的高阶猎物或强敌",
    "晋阶后名称": "荒野猎王",
    "晋阶后效果": "荒野之中反追踪与设伏本领炉火纯青，能借毒草流沙等天然环境兵不血刃困住劲敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "枯草伏身三日静，暴起恰如闪电奔。"
  },
  {
   "名称": "神祠守庙人",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "与古老神祇庙宇有旧缘，虔诚驻留易得微弱神眷",
   "效果": "踏入海神殿、天使圣殿、先祖英雄殿或古神残祠时，心神格外宁静祥和，冥想回复加快；偶能从神像残韵中获一缕温和祝福抵消身上小厄暗疾。",
   "代价": null,
   "晋阶": {
    "条件": "修缮守护一座濒毁古神祠并重聚虔诚香火",
    "晋阶后名称": "奉神司祝",
    "晋阶后效果": "与所奉神道法则亲和度大增，危急祈愿时更易引来一丝隔界微光震慑宵小。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神陨天罚",
    "位面厌弃"
   ],
   "风味": "轻拂神龛三寸雪，金眸微垂照归人。"
  },
  {
   "名称": "筋骨柔韧",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "关节韧带柔若无骨，卸力挣脱束缚极为灵巧",
   "效果": "被藤蔓缠绕、蛛网束缚或近身锁拿关节时，可借诡异角度缩骨滑脱；演练柔技、攀爬绝壁或钻越狭窄地道轻而易举，摔落受创大幅减轻。",
   "代价": null,
   "晋阶": {
    "条件": "在强控系魂师层层捆缚下柔身脱困并近身制敌",
    "晋阶后名称": "柔骨化绵",
    "晋阶后效果": "周身关节皆可反折发力打出刁钻缠丝劲，贴身缠斗令刚猛对手有力无处使。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "血脉石化"
   ],
   "风味": "百炼钢逢绕指柔，轻旋腰身脱樊笼。"
  },
  {
   "名称": "药浴固本",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "懂得配伍强身药汤，日积月累夯实低中阶体魄",
   "效果": "能用常见年份药草与魂兽骨髓熬制固本药浴，每次浸泡可快速消除高强度特训后的肌肉暗损，稳步拓宽经脉，令后续吸收魂环更加平稳。",
   "代价": null,
   "晋阶": {
    "条件": "坚持药浴打熬百日令体魄强度超越同级强攻系",
    "晋阶后名称": "百草淬体方",
    "晋阶后效果": "所调药浴可助全队伙伴同步强健筋骨、拔除寒湿杂毒，打下冲击高阶魂核的坚实肉身根基。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬"
   ],
   "风味": "一桶药汤蒸白雾，洗去疲乏骨更坚。"
  },
  {
   "名称": "航海弄潮",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "识海图通洋流风向，远洋乘船不晕不迷颇得船家敬重",
   "效果": "登船出海绝无晕船虚弱之苦，甲板颠簸交战下盘极稳；能提前半日看云识出海上风暴并指引避风港岛，远洋贸易与海岛探险顺风顺水。",
   "代价": null,
   "晋阶": {
    "条件": "率船队成功横渡魔鲸海域或远洋风暴航线",
    "晋阶后名称": "远洋船长",
    "晋阶后效果": "统御海船舰艇配合默契，海战炮击与接舷搏杀经验丰富，沿海各港船坞皆买三分账。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "稳立船头观恶浪，长风破浪正当时。"
  },
  {
   "名称": "硬甲护背",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "脊背皮骨隐含坚甲血统，防备背后偷袭能力出众",
   "效果": "后背脊柱与肩胛防御力较身体他处高出三成，意外遭背后暗器、冷刃或流弹偷袭时极难被一击穿心重创，留出转身格挡或借势前扑逃生之机。",
   "代价": null,
   "晋阶": {
    "条件": "硬扛一次致命背刺偷袭不死并反手斩杀偷袭者",
    "晋阶后名称": "玄武背甲",
    "晋阶后效果": "催动魂力时背部浮现厚重龟甲虚影，背后不再是防御死角，甚至可主动卖背诱敌深入反震伤敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "冷箭休向背心射，铮然火星落空阶。"
  },
  {
   "名称": "急智善变",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "脑筋转得飞快，盘问露馅或突发尴尬总能圆场",
   "效果": "潜入伪装被盘查、谎言险些穿帮或偶遇强敌撞破行藏时，能在瞬息间编出合情合理的借口瞒天过海；随机应变极快，极少愣在原地错失良机。",
   "代价": null,
   "晋阶": {
    "条件": "在敌方老巢核心处凭急智连闯三道严密盘查全身而退",
    "晋阶后名称": "七窍玲珑心",
    "晋阶后效果": "见人说人话、见鬼说鬼话，哪怕身处敌营议事厅亦能谈笑自若套出机密而不露半点马脚。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "眼珠一转计上心，死胡同里走出门。"
  },
  {
   "名称": "重诺轻财",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "待友慷慨从不斤斤计较，危急时总有人肯还人情",
   "效果": "平日分润战利品或接济落魄同道颇显豪爽，江湖风评极佳；每当主角急需借道、求援或筹集紧俏药材时，昔日受惠之人往往主动雪中送炭。",
   "代价": null,
   "晋阶": {
    "条件": "千金散尽扶助三位潜龙于微末并待其成长崛起",
    "晋阶后名称": "孟尝遗风",
    "晋阶后效果": "天下故旧遍布三教九流与名门大派，一纸书信求援便有四方好手赶来助拳解围。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离"
   ],
   "风味": "千金散去寻常事，留得春风满江湖。"
  },
  {
   "名称": "魂导巧修",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "精于魂导器与机甲战地抢修，省钱耐用故障极少",
   "效果": "随身魂导器、通讯仪、飞行翼或斗铠卡扣受损过热时，手头简单工具捣鼓片刻即可恢复八成功能；日常保养得当，装备使用寿命与稳定性远胜旁人。",
   "代价": null,
   "晋阶": {
    "条件": "在激烈战火中抢修好关键重武器或战舰回路扭转战局",
    "晋阶后名称": "战地神修",
    "晋阶后效果": "一眼看出精密法阵短路症结，不仅能闪电修复受损装备，更可顺手魔改提升一成瞬时功率。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "器毁人伤"
   ],
   "风味": "螺丝扳手随身带，残兵破炮又重鸣。"
  },
  {
   "名称": "烈血抗寒",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "北境耐寒血统遗传，风雪天作战手脚绝不僵硬",
   "效果": "天生适应冰雪严寒气候，在极北外围、冬日行军或冰海甲板作战时动作灵活如常；承受冰霜减速类魂技时持续时间缩短一半。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "寒毒入髓"
   ],
   "风味": "朔风卷雪扑面来，一腔热血自生温。"
  },
  {
   "名称": "草木隐身",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "气息贴合林间花草，伏于丛林几与草木同色",
   "效果": "进入森林草丛静止不动时，体味与魂力波动自然融入花草清香，追踪猎犬与寻常魂兽极难嗅出藏身处；林间游击采药安全性大增。",
   "代价": null,
   "晋阶": {
    "条件": "在密林中潜伏数日成功躲过封号级地毯式搜山",
    "晋阶后名称": "木遁无痕",
    "晋阶后效果": "穿行密林枝叶不响、落地无痕，可借古木树冠高速腾跃隐匿，林战如鱼得水。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "青衫隐入千重翠，咫尺相逢不见人。"
  },
  {
   "名称": "耐毒胃腑",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "肠胃消化霸道强健，生冷杂食与微毒浆果皆可果腹",
   "效果": "荒野求生误食苦涩野果、不洁水源或带微毒的魂兽生肉亦不会腹痛中毒，消化吸收魂兽肉食的气血转化率比常人高出两成。",
   "代价": null,
   "晋阶": {
    "条件": "生吞炼化多种奇异毒兽血肉淬出百毒胃气",
    "晋阶后名称": "饕餮铁胃",
    "晋阶后效果": "凡入口之天材地宝与高阶兽肉瞬间化开精纯热流补益全身，彻底免除饮食泻药蒙汗药之患。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "毒脉反噬",
    "病骨支离"
   ],
   "风味": "荒山野果随手咽，化作丹田一缕温。"
  },
  {
   "名称": "守口如瓶",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "嘴严心稳重密信，酷刑逼供与套话皆撬不开牙关",
   "效果": "深得秘密组织、宗门高层信任委以机密差事；面对审讯威逼、催眠问话或酒席旁敲侧击时本能守死机密，绝不因失言连累同伴与幕后布局。",
   "代价": null,
   "晋阶": {
    "条件": "历经严酷精神拷问仍死守核心秘密护住大局",
    "晋阶后名称": "铁齿铜牙心",
    "晋阶后效果": "识海自带一层封忆心锁，即便遭遇搜魂邪术亦能自毁表层假记忆误导强敌。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "千钧重担肩头挑，半字机密不出口。"
  },
  {
   "名称": "善结脚夫",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "车行船帮与驿站熟人多，赶路运货快捷又省心",
   "效果": "雇佣马车、包租魂导列车专厢或托运大宗矿材物资时，总能找到靠谱老练的车夫船家，路途耗时缩短两成且极少遭遇黑车载客或半途坐地起价。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "车马熟门通南北，千里关山一日还。"
  },
  {
   "名称": "苦修不辍",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "耐得住十年寒窗寂寞，日复一日打磨基本功",
   "效果": "枯燥重复的挥锤、冥想、体能负重与魂技熟练度练习绝不敷衍懈怠，长期积累下魂力根基比同级浮躁天骄扎实两成，极少出现境界虚浮。",
   "代价": null,
   "晋阶": {
    "条件": "十年如一日苦练基础绝学直至臻于化境",
    "晋阶后名称": "天道酬勤",
    "晋阶后效果": "最朴实的基础招式在手中亦具开山裂石之威，每次大境界突破皆厚积薄发毫无瓶颈阻滞。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "夏练三伏冬练九，水滴石穿自成渠。"
  },
  {
   "名称": "善识良驹",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "懂相马驯兽之道，代步骑乘与战宠调教得心应手",
   "效果": "挑选骏马、角鳞马、飞行魂兽坐骑时眼光极准，驾驭骑乘冲锋稳健迅速；照料同行战兽时恢复加快，长途跋涉从不掉链子。",
   "代价": null,
   "晋阶": {
    "条件": "独立降服并驯化一头万年凶悍异兽充作忠心坐骑",
    "晋阶后名称": "御兽良师",
    "晋阶后效果": "骑乘作战人兽进退合一，坐骑灵智与耐力随主人温养持续精进，奔袭万里如履平地。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "兽血招狩"
   ],
   "风味": "慧眼识得千里足，扬鞭踏遍九州尘。"
  },
  {
   "名称": "神界闲云",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "不慕神权派系倾轧，诸神政争中常能超然免祸",
   "效果": "在神界守成派与扩界派等阵营摩擦中不招双方嫉恨，可自由出入各处公开神域访友品茗；遭逢政变封锁时往往因无威胁感而免受首轮重点针对。",
   "代价": null,
   "晋阶": {
    "条件": "以中立调停人身份促成两派主神握手言和共御外侮",
    "晋阶后名称": "逍遥上神",
    "晋阶后效果": "诸神皆卖三分清净薄面，既享神界优渥供奉，又无繁重公务枷锁，清修悟道悠然自得。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众怒公敌"
   ],
   "风味": "不管金殿争高下，卧看云海卷舒闲。"
  },
  {
   "名称": "巡山灵觉",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "魂兽"
   ],
   "简介": "对领地陌生气味与金属寒气敏感，提前避开猎魂队",
   "效果": "三里之内若有持铁器魂导器的人类小队踏入领地，鼻端与毛发便生微刺警觉，能从容选择隐蔽观察或提前转移，极少在睡梦中被合围偷袭。",
   "代价": null,
   "晋阶": {
    "条件": "凭灵觉十次戏耍或反伏击深入林区的猎魂者",
    "晋阶后名称": "护林灵卫",
    "晋阶后效果": "对陷阱药粉与高空探测魂导波同样敏锐，整片栖息山谷的风吹草动尽在掌控之中。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "铁腥未近风先报，早隐深林百丈云。"
  },
  {
   "名称": "同门师兄缘",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "初入师门便讨师兄师姐欢心，切磋喂招倾囊相授",
   "效果": "拜入学院、宗门或锻造工坊后，高年级师兄师姐乐意替主角出头挡灾、分享历练笔记与淘汰良装，新人期过渡安稳顺遂。",
   "代价": null,
   "晋阶": {
    "条件": "成长起来后反过来庇护师门弟妹撑起同门门楣",
    "晋阶后名称": "一门魁首",
    "晋阶后效果": "同门上下一呼百应，师门人脉遍及军政商学各界，走到何处皆有自家师兄弟接应帮衬。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "天煞孤星"
   ],
   "风味": "入门未久人皆喜，师兄赠剑姐赠衣。"
  },
  {
   "名称": "善藏私房",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "狡兔三窟惯留后手，遇劫被擒亦保得住核心底牌",
   "效果": "习惯将重要保命丹药、备用储物器与路费分藏暗处或贴身夹层；即便不慎落败被搜身或行囊遗失，总有一两件救命底牌漏检留存助东山再起。",
   "代价": null,
   "晋阶": {
    "条件": "凭暗藏的最后底牌在绝境囚笼中翻盘脱困",
    "晋阶后名称": "乾坤暗袋",
    "晋阶后效果": "藏物手法隐秘近乎空间折叠，非超神级寸寸碎衣绝难搜出其贴身奇珍与保命杀器。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "明囊虽空君莫笑，靴底犹藏救命丹。"
  },
  {
   "名称": "呼吸绵长",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "肺活量惊人换气极缓，高原缺氧与毒烟环境耐受佳",
   "效果": "一口真气可撑盏茶工夫不换，攀登万米雪峰、穿行浓烟火场或遭遇窒息类控制魂技时从容不迫，长途急行军呼吸平稳不乱。",
   "代价": null,
   "晋阶": {
    "条件": "于稀薄高空或深水绝境完成一次超负荷生死搏杀",
    "晋阶后名称": "胎息内敛",
    "晋阶后效果": "开启内呼吸近乎不假外求空气，毒雾迷烟与真空短时暴露皆难伤其分毫。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "一息悠悠如龟鹤，万里高山信步登。"
  },
  {
   "名称": "审时度势",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "拿捏进退火候极准，见势不妙撤退果断绝不死撑",
   "效果": "交锋或探险中一旦察觉敌我悬殊或暗伏杀机，能立刻放下虚荣果断止损撤离，极少因逞一时意气把小队带入全军覆没的死胡同。",
   "代价": null,
   "晋阶": {
    "条件": "三次精准预判大势崩盘提前抽身保住全部元气",
    "晋阶后名称": "明哲知机",
    "晋阶后效果": "顺风能扩战果、逆风善留青山，乱世群雄火拼之中总能选对站队时机笑到最后。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "狂战血怒"
   ],
   "风味": "留得青山苍翠在，他年再向虎山行。"
  },
  {
   "名称": "利爪破甲",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "指爪骨质锋利坚硬，近身撕扯轻甲盾牌颇具穿透",
   "效果": "兽武魂附体或魂兽本体扑击时，指爪撕裂力提升两成，对皮甲、铁盾及植物藤盾具额外破损效果；攀岩掘洞亦快如利铲。",
   "代价": null,
   "晋阶": {
    "条件": "凭一双利爪正面撕碎高阶防御系魂师的引以为傲龟盾",
    "晋阶后名称": "裂金神爪",
    "晋阶后效果": "爪芒吞吐三尺寒锋，寻常千锻灵锻护具一抓即裂，贴身肉搏凶威逼人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "十指弯钩寒似铁，裂石分金只一抓。"
  },
  {
   "名称": "微光治愈",
   "品阶": "黄",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "血脉带一丝柔和暖意，轻伤擦撞与魂力透支恢复快",
   "效果": "体内流淌微弱温养气机，日常切磋皮肉伤半日结痂脱落，渡出一缕魂力可替同伴缓解经脉刺痛与轻微寒毒，颇受队友欢迎。",
   "代价": null,
   "晋阶": {
    "条件": "吸收生命或光明属性高阶奇珍放大体内温养本源",
    "晋阶后名称": "暖阳生机脉",
    "晋阶后效果": "自愈能力大幅跃升，非致命贯穿伤亦可迅速止血收口，持续作战恢复力远胜常人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "残躯早夭"
   ],
   "风味": "掌心一点春阳暖，化尽霜痕复旧颜。"
  },
  {
   "名称": "官道通行",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "文书路引齐全合规，过关入城少遭税吏城卫故意刁难",
   "效果": "出入两大帝国边关、武魂分殿、联邦安检站或行政星海关时，盘查放行顺畅无比；处理户籍、爵勋申报与商队通关手续效率极高。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露",
    "众怒公敌"
   ],
   "风味": "腰悬正印通关去，南北雄关尽放行。"
  },
  {
   "名称": "猎环吉星",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "入林猎魂手气颇顺，易遇属性对口且落单的魂兽",
   "效果": "每逢修为卡在十级瓶颈入森林或升灵台寻觅魂环时，往往不用苦熬数旬便能撞见属性契合、年限恰近承受上限的合适目标，少遇无关兽群搅局。",
   "代价": null,
   "晋阶": {
    "条件": "连续四环皆猎得极品契合魂兽且无一次失败",
    "晋阶后名称": "天赐佳环",
    "晋阶后效果": "每次临近破境必有极品魂兽或高契合魂灵机缘主动撞入视野，所出魂技皆为同系上上之选。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "踏破铁鞋人未见，你刚入林兽自来。"
  },
  {
   "名称": "沉稳下盘",
   "品阶": "黄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "腰马合一桩功极稳，硬接冲撞不易踉跄跌倒",
   "效果": "自幼桩功扎实，承受风浪颠簸、重锤震击或气浪掀翻时重心极稳；抡动重兵器或发射重型后坐力魂导炮时纹丝不动，准头丝毫不乱。",
   "代价": null,
   "晋阶": {
    "条件": "在狂暴冲击波中心稳立不退并精准完成反击",
    "晋阶后名称": "磐石桩功",
    "晋阶后效果": "下盘稳若生根铁桩，同阶击退与牵引吸扯类魂技难动其分毫，近战发力刚猛整劲。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "任尔狂风吹大树，双足如钉立断崖。"
  },
  {
   "名称": "记仇笃定",
   "品阶": "黄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "吃亏暗算牢记心底，再战旧敌招招专打对方痛处",
   "效果": "凡曾在某名对手手中吃亏或受辱，再次交锋时专注度与战意显著提升，能死死盯住对方上次暴露的旧伤或习惯破绽狠打，复仇战发挥超常。",
   "代价": null,
   "晋阶": {
    "条件": "卧薪尝胆正面堂堂正正击败昔日重创自己的强敌",
    "晋阶后名称": "有仇必报",
    "晋阶后效果": "面对宿敌与欺辱过己方之人时气势压迫暴涨，一雪前耻后道心大畅、修为随之精进。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "今日赠君三尺雪，他年必报一剑寒。"
  },
  {
   "名称": "市集淘金",
   "品阶": "黄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "爱逛旧货地摊杂铺，偶尔能以铜币淘到真玩意",
   "效果": "流连城中旧货街、猎魂集市地摊或学院跳蚤交易区时，常能从破烂堆里翻出年份尚可的干枯灵草、残缺阵盘或前人遗落的实用小魂导器。",
   "代价": null,
   "晋阶": {
    "条件": "在地摊杂货中捡漏淘出一件价值连城的蒙尘重宝",
    "晋阶后名称": "慧眼拾遗",
    "晋阶后效果": "对一切蒙尘真宝生出微弱直觉牵引，路过不起眼小铺亦常撞见旁人错过的稀罕好货。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身",
    "散财童子"
   ],
   "风味": "烂铜碎铁堆三尺，偏有珠光透缝来。"
  },
  {
   "名称": "善解人意",
   "品阶": "黄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "察言观色温和体贴，安抚受挫同伴颇有一套",
   "效果": "交谈中总能敏锐照顾对方情绪痛点，极易化解队友间的口角嫌隙；当同伴遭遇惨败或心结困顿时，经主角开解往往能重拾信心走出阴影。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "煞气外露"
   ],
   "风味": "三言两语春风暖，吹散眉间百结愁。"
  },
  {
   "名称": "步履轻健",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "脚力好不磨脚泡，日行百里山路依旧利索",
   "效果": "徒步翻山越岭、林间穿行或城内跑腿时脚底生风，比寻常同阶省力两成；鞋袜不易磨破，追赶车马或跑路躲灾总能多快半拍。",
   "代价": null,
   "晋阶": {
    "条件": "徒步急行军千里按时送达救命急信或支援",
    "晋阶后名称": "神行健步",
    "晋阶后效果": "长途奔袭速度堪比良驹，崎岖泥泞山道如履平地，耐力绵长不输敏攻好手。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "草鞋踏破千山雪，犹自健步过长亭。"
  },
  {
   "名称": "睡眠香甜",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "沾枕即着少做恶梦，短睡两个时辰便满血复活",
   "效果": "无论战前紧绷还是露宿石块树杈皆能迅速安眠，睡眠质量极高，小憩片刻即可扫除精神疲惫；寻常梦魇惊吓类小伎俩难扰其清梦。",
   "代价": null,
   "晋阶": {
    "条件": "在大战间隙酣睡养足巅峰精神一举克敌制胜",
    "晋阶后名称": "酣眠养神",
    "晋阶后效果": "深睡之中识海自行缓慢温养修复精神消耗，醒来神清气爽、反应敏锐异常。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "心魔噬魂"
   ],
   "风味": "雷鸣帐外浑不管，一觉好梦到天明。"
  },
  {
   "名称": "识草采菇",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "认得山野常见菌果草药，荒野露宿不愁鲜食伤药",
   "效果": "钻进寻常山林半个时辰便能采回一捧无毒鲜菌野果与止血草药，既能改善野外伙食，又能省下日常购买低阶金创药的零碎铜银魂币。",
   "代价": null,
   "晋阶": {
    "条件": "尝遍百草编撰出一册实用的山野灵植辨识图谱",
    "晋阶后名称": "采药山客",
    "晋阶后效果": "深入大森林时总能顺手采得百年份实用药材，绝不误触毒藤毒蕈，野外补给自给自足。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "竹篓斜背入翠微，松茸止血一并归。"
  },
  {
   "名称": "嗓音洪亮",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "说话清亮穿透力强，嘈杂闹市与战场喊话字字入耳",
   "效果": "在喧闹斗魂场、狂风甲板或混战林地呼喊预警时，队友隔着百步亦能听得一清二楚；登台演讲或叫阵喝问时显得中气十足颇有排面。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "未见其人声先至，清亮穿云百步闻。"
  },
  {
   "名称": "针线修补",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "手巧善缝衣甲皮具，破损劲装披风转眼补得妥帖",
   "效果": "激战划破的校服、皮甲、行囊或帐篷经巧手缝补结实整洁，更懂得在衣襟暗缝铁片软革加固，令随身衣物整洁体面且微添一分防刮耐磨。",
   "代价": null,
   "晋阶": {
    "条件": "以高阶魂兽筋皮亲手缝制出一套精良内甲护具",
    "晋阶后名称": "巧手织造",
    "晋阶后效果": "所缝兽皮软甲轻便贴身且韧性惊人，可有效缓冲同阶利刃切割与元素余波。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "密密针脚藏韧劲，旧衣补好又征程。"
  },
  {
   "名称": "善钓鱼虾",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "临水垂钓从不空军，静心养性兼得鲜美水产",
   "效果": "凡遇溪流湖海甩竿垂钓，不多时便有肥美鱼虾乃至低阶水生魂兽咬钩；垂钓过程更能自然平复浮躁杀气，偶尔还能钓起沉底遗落的小物件。",
   "代价": null,
   "晋阶": {
    "条件": "于大湖深海成功钓起一头珍稀水生奇兽或沉船秘匣",
    "晋阶后名称": "寒江独钓客",
    "晋阶后效果": "一竿在手心神入定如老僧，不仅常获罕见海中奇珍，磨炼出的极致耐心更令实战抓机会奇准。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "青箬笠，绿蓑衣，一竿钓起满篓鲜。"
  },
  {
   "名称": "记性极佳",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "见过的人脸与听过的名字过目不忘，极少认错失礼",
   "效果": "哪怕只打过一次照面的执事、商贩或对手魂技特征皆记得分毫不差；背诵厚重魂兽图鉴、理论课本与繁杂军规条文一遍即熟，考试考核稳拿高分。",
   "代价": null,
   "晋阶": {
    "条件": "默背还原一部即将毁灭的庞大典籍或复杂工事全图",
    "晋阶后名称": "过目成诵",
    "晋阶后效果": "识海犹如活体书库，任何一闪而过的阵图、口诀与面容细节皆可随时调出逐帧复盘。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "神识蒙尘"
   ],
   "风味": "千人一面擦肩过，隔岁重逢尚叫名。"
  },
  {
   "名称": "生火露营",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "阴雨天亦能拢起干柴旺火，扎营选址避风又防虫",
   "效果": "野外宿营总能挑到背风高燥、不招蛇虫鼠蚁的好地形，雨雪湿林中亦能迅速升起无烟暖火烘衣烤肉，令全队夜间休整恢复倍感舒坦。",
   "代价": null,
   "晋阶": {
    "条件": "在极端暴风雪或毒沼绝地中建起稳固营地护全队周全",
    "晋阶后名称": "荒野营主",
    "晋阶后效果": "扎营外围随手布置的简易警戒绳铃精准可靠，营火暖意令全队整夜魂力恢复加快两成。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "湿柴拢起三尺火，风雪山中似在家。"
  },
  {
   "名称": "孩童缘佳",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "村镇孩童见之亲切不惧，常从童言里听得真消息",
   "效果": "初到陌生村落或市井街坊，几颗糖果便能与当地顽童打成一片；孩童不会说谎设防，常把城中生面孔去向、荒宅古怪等隐秘实情随口告知。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "巷口顽童牵衣笑，竹马声中道真情。"
  },
  {
   "名称": "善吹口哨",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "哨音清脆多变，林间暗号联络与唤宠极为顺手",
   "效果": "能吹出惟妙惟肖的鸟鸣虫叫充当小队隐蔽联络暗号，隔着两座山头传讯不惹敌疑；呼唤坐骑、战宠或引开低阶看守兽时颇为管用。",
   "代价": null,
   "晋阶": {
    "条件": "凭拟声暗哨在强敌眼皮底下调度同伴完成绝妙合围",
    "晋阶后名称": "百鸟传音哨",
    "晋阶后效果": "哨音融入一丝精神波动，唯有指定队友与魂灵清晰入耳，外人听之不过寻常林间风鸣。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "唇间一缕清音转，恰似黄鹂鸣翠柳。"
  },
  {
   "名称": "皮毛光亮",
   "品阶": "白",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "鳞羽皮毛顺滑洁净不沾泥垢，卖相极佳讨喜",
   "效果": "穿行泥沼密林依旧通体光洁漂亮，不招寄生毒虫；在同族求偶、拜见高阶兽王或与人类友善接触充当瑞宠魂灵时，初见好感度天然高出一截。",
   "代价": null,
   "晋阶": {
    "条件": "修为步入万年使一身皮毛鳞羽泛出灵韵宝光",
    "晋阶后名称": "锦毛灵兽",
    "晋阶后效果": "柔顺皮毛暗藏滑卸劲力之效，寻常利爪劈抓极易打滑偏开，兼具美观与实用护身。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "跃出泥潭尘不染，一身霜雪映朝阳。"
  },
  {
   "名称": "储食习性",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "魂兽"
   ],
   "简介": "爱在领地树洞石缝藏灵果，饥荒养伤不缺口粮",
   "效果": "平日觅得多余浆果、药根或晶石总会顺爪埋藏几处隐秘树洞；每逢冬日匮乏、重伤不便捕猎或招待同伴时，刨开旧藏总有意外惊喜补给。",
   "代价": null,
   "晋阶": {
    "条件": "所藏灵果经岁月发酵蜕变为高年份奇珍佳酿",
    "晋阶后名称": "猴儿酒窖主",
    "晋阶后效果": "树洞秘酿果香醇厚、大补魂力气血，拿出一壶足以令高阶魂兽与人类封号馋涎欲滴。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "秋来衔果藏深树，雪满空山尚有粮。"
  },
  {
   "名称": "神侍谨严",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "神祇"
   ],
   "简介": "通晓神界典仪礼数，值守神殿与传宣法旨从无差池",
   "效果": "在委员会宫殿、接引台或主神座前当值应对得体，深合诸神规矩体统，不易无端触怒脾气古怪的原罪神或高阶主神，神职考评常年优良。",
   "代价": null,
   "晋阶": {
    "条件": "圆满筹办一场诸神盛会或跨神界会盟礼仪",
    "晋阶后名称": "神庭典仪官",
    "晋阶后效果": "熟稔诸界神王忌讳与渊源，出使联络各大神域时备受礼遇，调停琐碎摩擦手到擒来。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "云阶玉陛行止正，礼敬诸天不卑亢。"
  },
  {
   "名称": "云海拾星",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "神祇"
   ],
   "简介": "漫步神界云海边缘，偶能拾得凝结的念力碎晶",
   "效果": "闲暇巡游神界云海或定神阵光罩边缘时，常能顺手采到逸散凝结的小块纯净念力晶石与星辰砂，积少成多可供日常温养随身神装器物。",
   "代价": null,
   "晋阶": {
    "条件": "于时空乱流擦边处拾获一块罕见高纯度混沌神晶",
    "晋阶后名称": "摘星拾遗客",
    "晋阶后效果": "对星海漂流奇物感应敏锐，常能在荒寂宇宙尘埃带中捞取珍贵炼器神材。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "闲步云端伸手掬，碎星几点落衣袖。"
  },
  {
   "名称": "善熬药粥",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "慢火熬煮药米羹粥极养脾胃，病后初愈调养最宜",
   "效果": "用普通谷米搭配温和草药熬出的热粥软糯易化，重伤失血、越限吸环虚弱或晕船呕吐的同伴喝下一碗即可暖胃定神，加快元气复苏。",
   "代价": null,
   "晋阶": {
    "条件": "钻研出数道独门魂兽骨髓灵米药膳方",
    "晋阶后名称": "温养膳师",
    "晋阶后效果": "长期食用其调理药粥可令全队气血盈润、脾胃强健，苦修消耗后恢复速度稳超旁人。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "小火慢煨三更米，一碗温粥胜参汤。"
  },
  {
   "名称": "字正腔圆",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "通晓各国方言官话与贵族口音，异乡行走不露生分",
   "效果": "无论去往天斗、星罗、日月边城还是海外斗灵与殖民外星，三两日便能学会地道口音融入当地，不易被当作外乡肥羊宰客或排挤。",
   "代价": null,
   "晋阶": {
    "条件": "精通多国多族语言乃至异星龙马语充任首席舌人",
    "晋阶后名称": "九州通译官",
    "晋阶后效果": "模仿何方口音皆惟妙惟肖，潜伏异域或主持跨族秘密会谈时毫无语言隔阂破绽。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "入乡随俗乡音改，四海逢人似故知。"
  },
  {
   "名称": "手稳善射",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "端弩持枪手臂不晃，制式诸葛神弩与射线枪准头佳",
   "效果": "操作唐门机括弩、魂导射线枪或战机机炮时双臂极稳，连发后坐力控制得当，中近距离点射移动靶命中率比普通士兵高出两三成。",
   "代价": null,
   "晋阶": {
    "条件": "凭制式远程魂导武器在实战中精准狙杀多名高阶敌手",
    "晋阶后名称": "神枪狙击手",
    "晋阶后效果": "屏息凝神一击必杀，千米之外亦可精准命中敌方护罩薄弱点或机甲观察窗。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "呼吸微屏双臂稳，扣弦一点破红心。"
  },
  {
   "名称": "耐晒抗风",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "久经风吹日晒皮实耐造，烈日戈壁与海风不伤皮肤",
   "效果": "在酷热荒原、焦土战场或烈日海船甲板暴晒数日亦不会中暑脱皮、口唇干裂，体力流失较娇贵魂师慢上不少，适合艰苦外勤。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "烈日狂沙扑面过，古铜脊背立斜阳。"
  },
  {
   "名称": "善算账目",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "心算飞快账目分明，打理小队经费与工坊收支零差错",
   "效果": "过手钱粮、稀有金属损耗与任务分成一算即清，管事掌柜绝难在账本上动手脚瞒骗；负责小队或宗门后勤采买时能省下一成半冤枉钱。",
   "代价": null,
   "晋阶": {
    "条件": "执掌大型商社或宗门钱庄大账令资产翻番",
    "晋阶后名称": "铁算大掌柜",
    "晋阶后效果": "一眼看穿庞大账目中的贪墨漏洞与资金暗流，调拨整座城市的物资周转井井有条。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "散财童子"
   ],
   "风味": "算珠轻拨噼啪响，万两黄金一笔清。"
  },
  {
   "名称": "牙齿坚利",
   "品阶": "白",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "齿口咬合力强且坚硬耐磨，啃骨撕皮毫不费劲",
   "效果": "进食坚硬兽骨、甲壳与老药根茎毫不崩牙，充分榨取骨髓养分；近身扑咬缠斗时一旦死死咬住敌手肢体便极难被震脱。",
   "代价": null,
   "晋阶": {
    "条件": "凭凶狠撕咬正面咬碎强敌护身重甲或器武魂",
    "晋阶后名称": "碎铁凶牙",
    "晋阶后效果": "利齿附带破甲穿透寒芒，一口咬落足以崩裂千锻精钢与高阶魂兽坚鳞。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "白森利齿寒光闪，铁骨铜筋一并嚼。"
  },
  {
   "名称": "夜宿警醒",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "浅眠留三分耳目，房门轻撬或帐外异响立刻睁眼",
   "效果": "客栈投宿或荒野休息时，一旦五步内有陌生脚步、吹迷烟或拔刀轻响便瞬间清醒握兵在手，绝不至于睡梦中糊里糊涂遭人捆绑暗害。",
   "代价": null,
   "晋阶": {
    "条件": "夜间及时惊醒挫败三次以上针对营地或客栈的夜袭",
    "晋阶后名称": "枕戈待旦",
    "晋阶后效果": "睡梦中身体本能即可侧身避开穿窗冷箭，睁眼刹那战力十成全开反杀来犯刺客。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "看似合衣酣睡稳，指尖早已扣刀环。"
  },
  {
   "名称": "顺路捎带",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "人类魂师"
   ],
   "简介": "远行常遇顺风车船或同行商队，省脚力又添照应",
   "效果": "出城赶路或跨海赴远地时，常恰巧碰上顺路的善心商队、学院校车或军方补给舰愿意捎上一程，既省下不少盘缠又免去独行寂寞。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "霉运缠身"
   ],
   "风味": "官道招手车停驻，笑问客官去何方。"
  },
  {
   "名称": "工读生韧劲",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "人类魂师"
   ],
   "简介": "出身寒微手脚勤快，半工半读不卑不亢反惹师长惜才",
   "效果": "在学院打扫、铁匠铺帮工或实验室打下手时干活麻利干净，不仅稳拿工读津贴，更易引来低调驻院大师或老工匠暗中点头指点一二。",
   "代价": null,
   "晋阶": {
    "条件": "以寒门工读生之身在学院大比中力压权贵子弟夺魁",
    "晋阶后名称": "寒门贵子",
    "晋阶后效果": "坚韧品格深获学院高层敬重，破格开放内院核心秘藏并成为寒门学子仰望的精神旗帜。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "名门风范"
   ],
   "风味": "扫尽庭前千片叶，偷闲磨出匣中锋。"
  },
  {
   "名称": "毛发御寒",
   "品阶": "白",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "绒毛细密厚实锁温，冰水浸身甩干即暖",
   "效果": "严冬潜入冰河捕食或冒暴雪巡山后，上岸轻轻一抖便能甩净水珠冰碴，体内热量不散，幼年期在苦寒林区成活率极高。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "寒毒入髓"
   ],
   "风味": "抖落一身风与雪，茸毛暖胜紫貂裘。"
  },
  {
   "名称": "善辨真伪",
   "品阶": "白",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "对假银币、劣质药散与假徽章眼尖手准，不受小骗",
   "效果": "接过金银魂币掂量一二、凑鼻轻嗅药散成色，便能识破夹铅假币、掺面假药与伪造通行手令，行走江湖绝少在日常骗局上栽跟头。",
   "代价": null,
   "晋阶": {
    "条件": "当众戳穿一桩涉案巨大的假药假宝欺诈案赢得声誉",
    "晋阶后名称": "明眼鉴真",
    "晋阶后效果": "连高明易容面具与仿造高阶魂导器亦难逃法眼，商行与同道竞买重宝前常请主角掌眼。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "鱼目岂能混明珠，上手一摸便知虚。"
  },
  {
   "名称": "邻里和睦",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "落脚安家极有人缘，街坊宿友乐意帮忙看门望风",
   "效果": "在村落、宿舍、军营或神界比邻而居时，左邻右舍关系融洽；若有生人鬼祟上门打听寻衅，街坊宿友总会提前递个眼神通风报信。",
   "代价": null,
   "晋阶": null,
   "化解": null,
   "死劫": null,
   "互斥": [
    "众叛亲离",
    "煞气外露"
   ],
   "风味": "远亲不如近邻好，篱笆内外笑声传。"
  },
  {
   "名称": "攀援灵巧",
   "品阶": "白",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "十指抓握有力，攀树翻墙登悬崖敏捷稳当",
   "效果": "徒手攀爬参天古木、城墙铁索或陡峭山崖时动作利落不打滑，高处采摘灵果鸟卵或翻墙潜入院落比常人轻松安全得多。",
   "代价": null,
   "晋阶": {
    "条件": "徒手攀上千仞绝壁采得奇珍或奇袭山巅敌寨",
    "晋阶后名称": "飞檐走壁",
    "晋阶后效果": "光滑石壁与高耸摩天大楼借一点凸起即可腾纵直上，立体地形追逃来去自如。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "病骨支离"
   ],
   "风味": "猿猱欲度愁攀援，偏你翻身已上巅。"
  },
  {
   "名称": "茶道静神",
   "品阶": "白",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "懂烹茶品茗雅趣，一盏清茶助人宁神叙话",
   "效果": "亲手烹煮清茶香气幽远，与前辈高人、贵族雅士或神界好友对坐品茗时气氛融洽舒缓，饮后能微幅平复激战后的精神躁动。",
   "代价": null,
   "晋阶": {
    "条件": "采集仙品花叶制成灵茶获一方霸主或神王赞赏",
    "晋阶后名称": "茶韵通禅",
    "晋阶后效果": "一盏灵茶入喉可涤荡心魔杂念、临时提升冥想悟性，茶席之上谈笑即可化解干戈。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [],
   "风味": "竹炉汤沸火初红，半盏清茗话古今。"
  },
  {
   "名称": "微末善缘",
   "品阶": "白",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "随手施恩不图回报，日后偶得意外善果回响",
   "效果": "路见落难学徒、受伤小兽或贫困百姓顺手帮衬一把后，往往在数月之后某处关卡、秘境或城池意外获得受助者或其长辈的感恩便利。",
   "代价": null,
   "晋阶": {
    "条件": "无心救助的一名微末人物日后成长为一方巨擘报恩",
    "晋阶后名称": "善因结善果",
    "晋阶后效果": "昔日播下的点滴善缘汇聚成势，每逢山穷水尽总有意想不到的故人伸出援手拉上一把。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "众怒公敌",
    "煞气外露"
   ],
   "风味": "渡人一叶扁舟去，他日春潮送锦帆。"
  },
  {
   "名称": "温润嗓音",
   "品阶": "白",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "声线清润悦耳极具感染力，歌咏劝慰令人如沐春风",
   "效果": "日常交谈或轻声哼唱令人放下戒备心生亲近，登台献艺、安抚受惊百姓与躁动幼兽时效果颇佳，在文娱演艺或礼仪交际场合极受欢迎。",
   "代价": null,
   "晋阶": {
    "条件": "凭歌声风采风靡多座大城或行政星收获海量粉丝",
    "晋阶后名称": "盛世歌咏者",
    "晋阶后效果": "歌声蕴含温暖治愈感染力，公开巡演可凝聚浩瀚民众喜爱念力，名望通行四海。"
   },
   "化解": null,
   "死劫": null,
   "互斥": [
    "煞气外露"
   ],
   "风味": "清音一句如春水，听者忘忧驻足闻。"
  },
  {
   "名称": "经脉淤塞",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "数处正经天生滞涩狭窄，运功提速如逆水行舟",
   "效果": "魂力搬运经过胸腹关窍时滞涩刺痛，日常冥想效率削减三成五，瞬发连续魂技极易岔气中断；压制时经脉刺痛暂缓，常规单次施技不受卡顿影响。",
   "代价": "突破十级大关比同辈艰难数倍，强行催谷魂力必伤内腑经络。",
   "晋阶": null,
   "化解": {
    "条件": "服食通脉奇珍仙草或请封号强者以浑厚本源逐寸冲开淤塞关窍"
   },
   "死劫": null,
   "互斥": [
    "先天道胎",
    "百脉俱通",
    "双核天成"
   ],
   "风味": "乱石横江阻大川，一分真气九分难。"
  },
  {
   "名称": "厄难随行",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "落脚之处易生祸乱，平静小城亦会突发灾劫",
   "效果": "每到一处安稳城池、学院或营地驻留稍久，当地极易突发兽潮袭城、邪修作乱或势力火拼并将主角卷入旋涡中心；压制时祸事规模缩减为局部冲突。",
   "代价": "极难寻得一处世外桃源长期安心闭关，走到哪里哪里便硝烟四起。",
   "晋阶": null,
   "化解": {
    "条件": "亲手平息三场席卷全城的大灾祸，以护生大功镇压随身灾星"
   },
   "死劫": null,
   "互斥": [
    "紫气东来",
    "机缘天成",
    "福泽同袍"
   ],
   "风味": "前脚刚踏太平镇，后脚烽烟起四门。"
  },
  {
   "名称": "天机蒙蔽",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "灵觉灰暗如蒙迷雾，秘境择路与局势押注常走偏",
   "效果": "面对分岔险路、真假情报或势力站队时直觉频频失灵，极易错失近在咫尺的奇珍而误入死胡同；他人占卜推演亦难看清主角前路；压制时不再频选绝路。",
   "代价": "探秘寻宝屡屡空手扑空，重大局势判断一旦轻信直觉便易满盘皆输。",
   "晋阶": null,
   "化解": {
    "条件": "修成破妄瞳术或得命运系瑞兽神祇点开眉心蒙昧迷障"
   },
   "死劫": null,
   "互斥": [
    "紫气东来",
    "天机一线",
    "星相占卜师",
    "鸿运齐天"
   ],
   "风味": "浓雾遮眸迷南北，宝山擦肩未曾知。"
  },
  {
   "名称": "血脉枯竭",
   "品阶": "厄",
   "类别": "血脉",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "祖脉稀薄且逐年衰退，气血恢复迟缓后劲不足",
   "效果": "体内先祖血脉之力微弱涣散，武魂附体或兽身搏杀逾半刻钟即觉气血虚浮、威力下滑三成；重伤失血后造血极慢；压制时可勉强维持单场正常爆发。",
   "代价": "越往高阶修炼血脉短板越明显，难凭自身本源硬撼顶级血脉天骄。",
   "晋阶": null,
   "化解": {
    "条件": "沐浴同源高阶真龙凶兽精血或吞服固本神果重燃祖脉生机"
   },
   "死劫": null,
   "互斥": [
    "太初龙髓",
    "古兽返祖",
    "血海不枯",
    "血气充盈"
   ],
   "风味": "古井将干泉眼涩，空余旧族半虚名。"
  },
  {
   "名称": "神识蒙尘",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "神祇",
    "人类魂师"
   ],
   "简介": "识海笼罩灰暗尘翳，精神感知迟钝且易遭幻术趁虚",
   "效果": "精神力外放探查距离缩水一半，对隐身刺客与细微阵纹反应慢上半拍；承受精神冲击或幻境惑神时豁免率大跌；压制时可保近身三丈灵台清明。",
   "代价": "操控精密魂导阵、多魂灵协同或跨界遥感时极易心力交瘁出错。",
   "晋阶": null,
   "化解": {
    "条件": "借神界念力清泉或至纯精神魂骨彻底涤净识海积年灰翳"
   },
   "死劫": null,
   "互斥": [
    "轮回宿慧",
    "灵台明镜",
    "精神海阔",
    "诸界道标",
    "神火铸魂",
    "神念织网"
   ],
   "风味": "明珠久落埃尘里，雾里看花总不真。"
  },
  {
   "名称": "道心微瑕",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "昔年惨败或亏心旧事留痕，遇同源威压易生怯意",
   "效果": "道心深处藏有一道未愈裂隙，每遇曾击败过自己的流派、相似绝境或诛心质问时，出招必生一瞬迟疑破绽，威力折损两成；压制时可强行稳住招架。",
   "代价": "冲击封号、准神或神阶瓶颈时心关极难逾越，易因一念动摇功亏一篑。",
   "晋阶": null,
   "化解": {
    "条件": "正面堂皇击败心结源头之敌，或坦然偿还旧日亏欠补全道心"
   },
   "死劫": null,
   "互斥": [
    "一剑破万法",
    "剑心通明",
    "逆命争锋"
   ],
   "风味": "白璧一丝微裂处，秋风吹过亦生寒。"
  },
  {
   "名称": "因果缠身",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "欠下多桩沉重人情旧账，每逢紧要关头必被催讨",
   "效果": "过往因果丝线纠缠不清，每当准备闭关破境或赴秘境夺宝前夕，必有旧债主、受累故交找上门强求主角履约趟浑水；压制时催债之事暂缓一两月。",
   "代价": "身不由己屡屡卷入他人死局，若强行赖账不理则声望暴跌且道心受损。",
   "晋阶": null,
   "化解": {
    "条件": "九死一生连还三桩最沉重的陈年人情大债，两清尘世纠葛"
   },
   "死劫": null,
   "互斥": [
    "因果不沾"
   ],
   "风味": "千缕红尘情债重，欲抽身去却牵衣。"
  },
  {
   "名称": "走火隐患",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "体内异种魂力暗流冲突，急怒强攻易引真气逆行",
   "效果": "经脉内潜藏两股不睦气机，情绪暴怒、强行打断蓄力或越级催动大招时，极易引发魂力逆冲吐血僵直；压制时只要平心静气出招便不至于当场反噬。",
   "代价": "绝不敢肆意极限爆发或混服霸道丹药，否则随时面临走火重伤之祸。",
   "晋阶": null,
   "化解": {
    "条件": "修成阴阳调和高阶内功，或借冰火双泉外力强行糅合异种气机"
   },
   "死劫": null,
   "互斥": [
    "阴阳造化脉",
    "血脉温顺"
   ],
   "风味": "水火同炉无盖锁，一分急躁便焚身。"
  },
  {
   "名称": "狂兽失智",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "魂兽"
   ],
   "简介": "兽性凶戾压过灵智，受伤流血极易陷入敌我不分狂暴",
   "效果": "血战受创超过三成或闻到浓烈血腥味时，极易双目赤红丧失战术理智，只知本能猛扑撕咬，极易踩中人类诱捕陷阱或误伤同伴；压制时可保基本清醒。",
   "代价": "难以施展精细配合与计谋撤退，往往被狡猾魂师放风筝活活耗死。",
   "晋阶": null,
   "化解": {
    "条件": "修习静心清音法门，或在绝境血战中凭意志强行锁住凶性蜕变灵智"
   },
   "死劫": null,
   "互斥": [
    "无垢琉璃心",
    "狂战血怒",
    "临危不乱"
   ],
   "风味": "血染双瞳神智散，空凭蛮力撞罗网。"
  },
  {
   "名称": "器毁人伤",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "神祇"
   ],
   "简介": "命格克器，随身兵刃魂导器与斗铠极易过载崩裂",
   "效果": "锻造铭刻炸炉率倍增，激战中手中兵器、高阶魂导器或斗铠部件承受重击时极易卡壳碎裂并反震伤主；压制时器物磨损减缓，仍忌超负荷催动。",
   "代价": "装备维修与更换开销堪称无底洞，死斗紧要关头常吃兵器断折的大亏。",
   "晋阶": null,
   "化解": {
    "条件": "以自身心头精血温养一件天锻或神级重器三年，化解克器戾气"
   },
   "死劫": null,
   "互斥": [
    "器道神匠",
    "器阵奇才",
    "伴生灵宝",
    "斗铠天成",
    "天锻雷感",
    "双甲奇才"
   ],
   "风味": "好剑入掌三日断，宝甲披身半战裂。"
  },
  {
   "名称": "下界反噬",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "位面法则极端排斥真身，稍动神威即引天雷反震",
   "效果": "真身降临或投射念力入下界凡尘时，遭受十倍于寻常神祇的位面压制，强行动手必引发法则排斥风暴重创神躯；压制时仅能化作凡人修为旁观不语。",
   "代价": "几乎无法亲自下界庇护传承者或亲友，眼睁睁看着凡间变局束手束脚。",
   "晋阶": null,
   "化解": {
    "条件": "获下界位面之主与生命核心主动认可接纳，洗去外来侵略烙印"
   },
   "死劫": null,
   "互斥": [
    "神降无碍",
    "跨界神游"
   ],
   "风味": "一步踏落红尘界，满天雷火逐神归。"
  },
  {
   "名称": "寒毒入髓",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "骨髓深伏万年阴寒陈毒，风雪入夜则四肢僵冷刺骨",
   "效果": "每逢冬季、雨夜或承受冰系攻击，骨髓寒毒便蔓延冻滞关节，令身法移速与出招骤慢三成；压制时日常尚可暖身行走，但仍极畏极寒冰原环境。",
   "代价": "敏捷与爆发力长期受阴寒拖累，久拖不治更会一点点蚕食气血生机。",
   "晋阶": null,
   "化解": {
    "条件": "吞服烈火杏娇疏等至阳仙品，或借大日真火连炙七日拔尽寒根"
   },
   "死劫": null,
   "互斥": [
    "雷火金身",
    "大日金乌脉",
    "凤凰涅槃血",
    "寒暑不侵",
    "烈血抗寒",
    "毛发御寒"
   ],
   "风味": "六月炎阳烘不暖，三更霜雪透骨寒。"
  },
  {
   "名称": "贪食暴饮",
   "品阶": "厄",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "气血代谢异常亢进，半日不进厚食便头昏力乏",
   "效果": "体能魂力消耗伴随剧烈饥饿感，每日所需高能血肉灵米是常人十倍；一旦断粮挨饿逾一日便手脚发软、战力跌去四成；压制时食量缩减至三倍。",
   "代价": "伙食开销惊人，在荒漠被困、持久围城或辟谷试炼中极易率先饿垮崩溃。",
   "晋阶": null,
   "化解": {
    "条件": "将亢进胃火彻底炼化为气血烘炉，或凝成生生魂核自给自足"
   },
   "死劫": null,
   "互斥": [
    "辟谷清修"
   ],
   "风味": "千金散在酒肉肆，半日无粮眼冒星。"
  },
  {
   "名称": "化形破绽",
   "品阶": "厄",
   "类别": "血脉",
   "适用": [
    "魂兽"
   ],
   "简介": "化形重修难掩兽瞳鳞痕，情绪激荡即露魂兽马脚",
   "效果": "化作人形时耳后、瞳底仍留细微兽类特征，全力催动魂技或重伤时更会溢散浓郁魂兽本源气息，魂圣以上强者近观极易起疑；压制时仅封号可辨。",
   "代价": "混迹人类学院与大城如履薄冰，稍有疏忽暴露真身便会引来贪婪围捕。",
   "晋阶": null,
   "化解": {
    "条件": "觅得相思断肠红等遮掩天机仙品常佩在身，或突破七环彻底融魂"
   },
   "死劫": null,
   "互斥": [
    "化形隐息"
   ],
   "风味": "画皮难掩真龙目，一动风云露旧鳞。"
  },
  {
   "名称": "香火断绝",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "下界道统覆灭信徒凋零，再无半分凡间念力供养",
   "效果": "管辖位面信仰彻底断流，日常神力回复较其余神祇慢去五成，无法借信众祈愿感知下界；神战消耗后需漫长闭关苦熬方能复原；压制时损耗微减。",
   "代价": "神位底蕴日渐干涸边缘化，在神界话语权与持久战力上均处明显劣势。",
   "晋阶": null,
   "化解": {
    "条件": "择定新兴下界位面重播神恩道统，再度聚起百万虔诚信众"
   },
   "死劫": null,
   "互斥": [
    "众念归宗",
    "香火常续",
    "信仰金身"
   ],
   "风味": "人间古庙荒草满，九天孤座冷清秋。"
  },
  {
   "名称": "怀璧招贼",
   "品阶": "厄",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "随身宝光难掩风声易走，偶得奇珍必引饿狼觊觎",
   "效果": "凡在拍场购宝、秘境得手或打造出高阶斗铠，消息总莫名走漏传遍周边强盗、邪修与贪婪世家耳中，接连招来夜袭闷棍与拦路截杀；压制时追兵减半。",
   "代价": "每次收获重宝都伴随一场恶战，实力不足时拿宝等同捧着催命烫手山芋。",
   "晋阶": null,
   "化解": {
    "条件": "设伏全歼三批贪宝截杀之敌悬首示众，杀到宵小闻风丧胆"
   },
   "死劫": null,
   "互斥": [
    "潜影无踪",
    "暗拍行家",
    "善藏私房"
   ],
   "风味": "怀揣明月过黑店，四壁刀声夜半鸣。"
  },
  {
   "名称": "孤高招忌",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "通用"
   ],
   "简介": "锋芒清傲不善逢迎，在学院官场极易遭权贵穿小鞋",
   "效果": "言行耿直不肯低头谄媚，每逢评定名额、军功晋升或资源调配，总易被心胸狭隘的上司宿老暗中克扣打压、派往最苦最险差事；压制时打压转暗。",
   "代价": "常规体制晋升之路荆棘密布，很难安享现成靠山红利。",
   "晋阶": null,
   "化解": {
    "条件": "以无可争议的绝对战绩碾碎一切流言偏见，令上位者不得不仰仗"
   },
   "死劫": null,
   "互斥": [
    "长辈偏爱",
    "众星捧月",
    "名门风范",
    "国士无双"
   ],
   "风味": "木秀于林风必摧，傲骨从来讨人嫌。"
  },
  {
   "名称": "杀孽缠心",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "手下亡魂怨气郁结眉心，夜深冥想常闻凄厉哭嚎",
   "效果": "过往杀伐残留的血怨缠绕心神，静室入定时耳畔鬼哭不止致精神力恢复减半，经过圣洁神殿或光明领域时浑身灼刺不适；压制时哭嚎渐隐。",
   "代价": "性情日渐冷漠易怒，极易受罗刹邪念或圣灵教魔音引诱堕入邪途。",
   "晋阶": null,
   "化解": {
    "条件": "习得净心礼乐曲谱日夜洗炼百日，或救下十倍无辜生灵抵消戾气"
   },
   "死劫": null,
   "互斥": [
    "浩然正气",
    "无垢琉璃心",
    "冥想静心"
   ],
   "风味": "刀下冤魂消未尽，三更灯火鬼敲门。"
  },
  {
   "名称": "领地招灾",
   "品阶": "厄",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "栖息巢穴总撞天灾人祸，难守一处安生百年老窝",
   "效果": "选定山谷冰窟筑巢安居不久，不是撞上地脉喷发、矿脉暴露引来人类军团大规模开矿，便是闯入更强凶兽鸠占鹊巢；压制时可暂保数年消停。",
   "代价": "被迫频频迁徙流离，无法长期经营固定灵泉药圃积攒族裔家底。",
   "晋阶": null,
   "化解": {
    "条件": "修成强横领域镇锁一方山水气脉，或率族迁入神级庇护生态星"
   },
   "死劫": null,
   "互斥": [
    "瑞兽临世",
    "山海共主",
    "兽域天成"
   ],
   "风味": "刚筑新巢春未暖，铁蹄山火又逼门。"
  },
  {
   "名称": "冤魂索债",
   "品阶": "厄",
   "类别": "血脉",
   "适用": [
    "人类魂师"
   ],
   "简介": "家族传承武魂背负先辈血孽，遇特定仇族必遭死磕",
   "效果": "血脉中烙有先辈造下的深仇印记，游历时一旦遇上旧仇宗门或苦主后裔，对方武魂便生感应并不死不休疯狂追杀；压制时血脉感应范围大幅缩小。",
   "代价": "平白替先人背负沉重死敌，部分中立势力亦因忌讳其祖上恶名而疏远。",
   "晋阶": null,
   "化解": {
    "条件": "查明祖辈旧案真相，堂堂正正与仇家了结因果化解百年世仇"
   },
   "死劫": null,
   "互斥": [
    "世家底蕴",
    "微末善缘"
   ],
   "风味": "父祖旧刀留血锈，儿孙犹自受追魂。"
  },
  {
   "名称": "睡眠梦魇",
   "品阶": "厄",
   "类别": "心性",
   "适用": [
    "通用"
   ],
   "简介": "入睡必堕光怪陆离凶梦，醒来精神倦怠冷汗淋漓",
   "效果": "无法借正常睡眠恢复精力，每夜噩梦连连耗损神思，导致白昼注意力偶有涣散、精神抗性下降两成；压制时噩梦减少，能勉强睡上安稳半宿。",
   "代价": "连续多日长途奔袭或高强度脑力推演后极易精神透支眩晕。",
   "晋阶": null,
   "化解": {
    "条件": "炼化安神定魄奇宝镇守枕畔，或入问情幻境亲手斩碎梦魇根源"
   },
   "死劫": null,
   "互斥": [
    "睡眠香甜",
    "早起精神"
   ],
   "风味": "合眼便入修罗障，湿透重衣到五更。"
  },
  {
   "名称": "兽核自毁",
   "品阶": "绝",
   "类别": "体质",
   "适用": [
    "魂兽"
   ],
   "简介": "体内兽核狂暴失衡，四载之内必引能量坍缩爆体",
   "效果": "兽核深处布满狂暴裂纹，平日吐息攻击虽带几分燥烈锋芒，但每动用一次本命兽技便加剧一分坍缩；压制时可借寒泉暂时冷却兽核，延缓裂纹扩散。",
   "代价": "兽核如同揣在胸口的定时魂导重炮，稍受剧烈内外夹击便有提前引爆之虞。",
   "晋阶": null,
   "化解": {
    "条件": "觅得生命古树本源重铸兽核，或及时化形重修散去失控兽核"
   },
   "死劫": {
    "条件": "开局满一千四百六十日，失衡兽核彻底坍缩引爆，将兽躯炸成血雾",
    "预警": [
     "静卧时胸腹兽核偶发灼热悸动，吐纳气流夹杂紊乱火星。",
     "兽核裂响日夜清晰可闻，体表鳞毛下隐现失控溢出的刺目血芒。",
     "四载大限届满，兽核轰然向内坍缩狂暴炸裂，毁灭洪流瞬间吞没全身。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 1460
    }
   },
   "互斥": [
    "万古兽祖",
    "万劫不磨"
   ],
   "风味": "胸藏狂火无处泄，四载光阴化劫灰。"
  },
  {
   "名称": "神格凋零",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神格本源持续枯萎剥落，两年期满跌落凡尘魂飞魄散",
   "效果": "神位法则正不可逆转地寸寸瓦解，神力上限逐月滑落且无法自然回满；压制时借神晶灌注可暂止跌势，但凋零大限仍在无情倒数。",
   "代价": "昔日神威十不存五，若遭同阶敌手趁病追杀更是凶多吉少。",
   "晋阶": null,
   "化解": {
    "条件": "融入新生创世神枢重塑神格，或觅得契合继承人传位卸去残破神环"
   },
   "死劫": {
    "条件": "开局满七百三十日，神格最后一点金辉彻底熄灭，神魂随之溃散于虚空",
    "预警": [
     "背后神环光晕偶有暗淡闪烁，指尖萦绕的法则丝线悄然断裂两根。",
     "神装表面灵光大片剥落，神格深处传出腐木朽坏般的死寂寒意。",
     "两载期满之刻，背后神环寸寸崩碎成烟，枯竭神魂即将彻底消散天地。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 730
    }
   },
   "互斥": [
    "创世余泽",
    "众念归宗",
    "权柄余韵"
   ],
   "风味": "神环褪色金辉落，一朝零落作飞尘。"
  },
  {
   "名称": "时空迷失",
   "品阶": "绝",
   "类别": "机缘",
   "适用": [
    "通用"
   ],
   "简介": "身缠错乱时空裂痕，大限一至将被乱流强行扯入虚无",
   "效果": "周身偶现细微空间扭曲，传送跃迁极易偏航，每隔数月便被乱流引力拉扯生痛；压制时可借沉重镇空宝物锚定身形，暂缓被扯离位面。",
   "代价": "严禁轻易涉足空间裂缝或黑洞边缘，否则极易引动时空吸力提前爆发。",
   "晋阶": null,
   "化解": {
    "条件": "炼化空间系超神器信物或请动神王强者彻底抹平周身时空道痕"
   },
   "死劫": {
    "条件": "开局满一千零九十五日，时空裂痕彻底撕开将主角强行拽入宇宙死寂乱流",
    "预警": [
     "身影在日光下偶有刹那虚幻重影，手边小物无故消失于空。",
     "周身不时裂开漆黑细缝传出恐怖吸力，双足离地时常觉失重飘移。",
     "三载期满，狂暴时空乱流当头撕开巨口，无匹吸力欲将此身绞成虚无齑粉。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 1095
    }
   },
   "互斥": [
    "诸界道标",
    "跨界神游",
    "虚空行者",
    "星际领航"
   ],
   "风味": "天地虽大无锚处，一步踏空万古迷。"
  },
  {
   "名称": "五衰临身",
   "品阶": "绝",
   "类别": "体质",
   "适用": [
    "通用"
   ],
   "简介": "修仙大劫天人五衰缠体，三十五岁生辰精气神尽绝",
   "效果": "年岁渐长后陆续显现衣垢、华萎、腋汗、臭秽、不乐五衰败象，气血与容颜加速枯槁；压制时败象隐退，但三十五岁生辰生死大坎分毫不减。",
   "代价": "恢复力与持久战力逐年衰退，疗伤丹药落在身上效用不足常人三成。",
   "晋阶": null,
   "化解": {
    "条件": "三十五岁前夺天地造化凝成不朽金丹魂核，或沐浴永恒之树本源换命"
   },
   "死劫": {
    "条件": "年满三十五岁生辰当日，天人五衰齐发抽干最后一丝生机化为枯骨",
    "预警": [
     "鬓角无故添上数缕枯白霜发，清晨吐纳偶觉胸中暮气沉沉。",
     "五衰败象渐显，随身灵草佩花数日即枯，周身生机急速流逝。",
     "三十五岁生辰降临，五脏六腑生机同时熄灭，血肉急速干瘪将化枯骨。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 35
    }
   },
   "互斥": [
    "生生造化体",
    "万劫不磨"
   ],
   "风味": "仙人尚怕五衰至，花落香销命欲休。"
  },
  {
   "名称": "原罪反噬",
   "品阶": "绝",
   "类别": "心性",
   "适用": [
    "神祇"
   ],
   "简介": "神魂沾染狂暴原罪恶念，失控期满沦为毁灭疯魔",
   "效果": "妒忌、愤怒、贪婪等原罪邪火日夜焚烧神智，出手愈发暴戾极端；压制时可凭清心神物封锁邪火，一旦动用全力仍会引燃狂躁反噬。",
   "代价": "极易因怒火冲冠得罪神界同僚，遭执法神殿时刻盯防戒备。",
   "晋阶": null,
   "化解": {
    "条件": "借善良与情绪双神本源洗礼剥离原罪恶种，并闭死关重塑澄明神心"
   },
   "死劫": {
    "条件": "开局满九百日，原罪恶火彻底吞噬理智化为失控狂魔，遭神界法则诛灭",
    "预警": [
     "神念深处常泛起无名妒火与暴怒，眼角偶掠过一抹妖异暗紫。",
     "原罪低语震耳欲聋，神力染上毁灭戾气，几番险些对亲近之人痛下杀手。",
     "九百日大限一到，原罪黑火彻底焚尽神智，执法审判雷光已自九天劈落。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 900
    }
   },
   "互斥": [
    "神庭执律",
    "无垢琉璃心",
    "清心寡欲"
   ],
   "风味": "七罪暗生神座下，一念成魔万劫灰。"
  },
  {
   "名称": "血脉石化",
   "品阶": "绝",
   "类别": "血脉",
   "适用": [
    "魂兽",
    "人类魂师"
   ],
   "简介": "远古灰岩诅咒潜伏血脉，四肢逐寸僵硬终化顽石",
   "效果": "血液中流淌诡异石化诅咒，尾指与足尖已泛灰白石质，身法灵巧度持续下滑；压制时石化蔓延暂停，被石化的皮肉反带几分诡异硬抗力。",
   "代价": "一旦动用超负荷气血秘技，灰白石斑便会顺血管加速爬向心口。",
   "晋阶": null,
   "化解": {
    "条件": "寻得混沌仙灵之气或神级龙血彻底冲刷全身血管，震碎石化咒印"
   },
   "死劫": {
    "条件": "年满二十八岁生辰，石化诅咒彻底蔓延至心脏与头颅，化作一尊无生机石雕",
    "预警": [
     "夜半醒来觉指尖冰硬麻木，皮肤表层隐约浮现细小灰白石纹。",
     "小腿与前臂半数覆上沉重石壳，弯曲关节时发出刺耳摩擦脆响。",
     "二十八岁生辰至，灰白石斑瞬间爬满胸膛锁死心跳，整具躯体即将彻底化石。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 28
    }
   },
   "互斥": [
    "帝皇祥云",
    "蜕鳞换羽",
    "筋骨柔韧"
   ],
   "风味": "热血一寸寸成石，空留雕像立荒原。"
  },
  {
   "名称": "黑洞噬神",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "神祇"
   ],
   "简介": "神核烙上宇宙黑洞引力印，神力外泄不止终被吞没",
   "效果": "神躯仿佛漏向高维黑洞的筛子，任何外放神力皆被无形旋涡吞去三成且无法回收；压制时唯缩入神界中枢护罩内休眠方能保住本源不失。",
   "代价": "极度缺乏续航能力，一旦脱离大阵孤身鏖战便会迅速油尽灯枯。",
   "晋阶": null,
   "化解": {
    "条件": "集多界中枢大碰撞混沌之力斩断黑洞引力线，重铸圆满神核"
   },
   "死劫": {
    "条件": "黑洞引力烙印彻底爆发，在胸膛撕开微型塌缩旋涡将神躯连同神魂吞噬殆尽",
    "预警": [
     "神核周围光线微微弯曲，吐纳间总觉有一股阴冷吸力暗扯本源。",
     "胸前浮现漆黑旋涡印记，周遭天地元力尚未入体便被扯碎吞没。",
     "黑洞死印全面坍缩爆发，恐怖引力将神躯寸寸扯向无底黑暗深渊。"
    ],
    "期限规则": null
   },
   "互斥": [
    "太虚古神体",
    "创世余泽"
   ],
   "风味": "纵为九天不朽神，难逃虚无一张口。"
  },
  {
   "名称": "深渊寄宿",
   "品阶": "绝",
   "类别": "体质",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "心脉暗种深渊位面魔种，破入高阶即破膛夺躯",
   "效果": "体内潜伏一枚汲取气血魂力壮大的深渊魔种，靠近深渊通道时剧烈躁动并引来深渊魔物重点围攻；压制时以生命水晶镇封，暂阻魔种抽血。",
   "代价": "主角修为进境越快，魔种成熟越猛，时刻面临为异界魔帝做嫁衣的恐惧。",
   "晋阶": null,
   "化解": {
    "条件": "借黄金龙枪等吞吸神器或血神大阵本源，将体内魔种连根抽离焚灭"
   },
   "死劫": {
    "条件": "突破八十级魂斗罗或万年大关之际，成熟魔种轰然破开心脉将躯壳化为深渊魔傀",
    "预警": [
     "心口皮肤下偶有黑气游走，斩杀生灵时魔种传出贪婪欢愉悸动。",
     "血液渐染诡异灰黑，梦中频见一百零八层深渊魔域的猩红呼唤。",
     "破关刹那魔种长出利刺撕裂心房，狂暴深渊魔气直冲脑海欲彻底抹杀意识。"
    ],
    "期限规则": null
   },
   "互斥": [
    "净渊圣芒",
    "万劫不磨"
   ],
   "风味": "引狼入室犹可逐，种魔入心怎生逃。"
  },
  {
   "名称": "深红同化",
   "品阶": "绝",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "血肉混入不死深红粒子，五百日内将被母体强行回收",
   "效果": "伤口愈合时偶泛妖异深红光泽，虽能短暂借一丝吞噬特性硬拼，却正一步步沦为深红之域的坐标分身；压制时同化暂缓，绝不可吸收深红能量。",
   "代价": "对创生与光明神圣能量产生剧烈排斥灼痛，随时可能暴露位置引来魔潮。",
   "晋阶": null,
   "化解": {
    "条件": "沐浴超神级创生神火或龙神本源，将血肉中的深红粒子彻底焚净重塑"
   },
   "死劫": {
    "条件": "开局满五百日，全身血肉被深红粒子彻底同化降解，化作流光汇入深红母体",
    "预警": [
     "指尖流出的鲜血隐现诡异暗红晶芒，耳畔偶闻遥远星空的母体呼唤。",
     "半边肩背血肉渐趋能量化，神智时常陷入吞噬万物的冰冷漠然。",
     "五百日大限已至，全身血肉骤然沸腾分解成猩红光雾，即将被隔空抽走湮灭。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 500
    }
   },
   "互斥": [
    "净渊圣芒",
    "生生造化体"
   ],
   "风味": "身化猩红一滴血，终归魔母腹中餐。"
  },
  {
   "名称": "丹田碎裂",
   "品阶": "绝",
   "类别": "体质",
   "适用": [
    "人类魂师"
   ],
   "简介": "气海丹田曾受致命重创濒碎，两年内不补必废亡",
   "效果": "丹田壁障仅靠几缕残气勉强维系，储气量减半且每次施展第四环以上魂技皆如刀绞；压制时以封脉金针护住丹田，仅可动用低环魂技周旋。",
   "代价": "一旦丹田再受重锤正面轰击，无需等到期满便可能当场崩碎毙命。",
   "晋阶": null,
   "化解": {
    "条件": "集奇茸通天菊等固本仙品与高阶躯干魂骨之力，重新熔铸无漏丹田"
   },
   "死劫": {
    "条件": "开局满七百三十日，残破丹田彻底崩碎，狂暴魂力失控炸穿五脏六腑而亡",
    "预警": [
     "小腹丹田常感隐隐坠痛，收功吐气时偶有一丝血腥味涌上喉头。",
     "丹田内魂力旋涡歪斜欲散，稍一提气便痛得冷汗湿透重衣。",
     "两年期满，丹田壁障轰然寸断，毕生魂力化作乱刃瞬间绞碎五脏生机。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 730
    }
   },
   "互斥": [
    "双核天成",
    "先天道胎",
    "百脉俱通"
   ],
   "风味": "玉瓶遍布千重裂，怎盛沧溟万斛泉。"
  },
  {
   "名称": "冰族天残",
   "品阶": "绝",
   "类别": "血脉",
   "适用": [
    "人类魂师"
   ],
   "简介": "传承凄美极寒血脉诅咒，二十六岁本源冻绝而逝",
   "效果": "施展冰雪属性魂技时威力虽增一成五，却每一击都在燃烧自身骨血生机；压制时长居极寒冰原闭关不出，可勉强减缓本源透支速度。",
   "代价": "越是频繁出手护友，离油尽灯枯的冰雕死期便越近一步。",
   "晋阶": null,
   "化解": {
    "条件": "求得神级生命学派本源灌顶洗髓，或融合十万年治愈系凶兽魂灵换血"
   },
   "死劫": {
    "条件": "年满二十六岁生辰，透支殆尽的血脉化作绝命寒冰由内而外冻绝心脉",
    "预警": [
     "每次收起武魂后指尖结霜久久不化，体温比常人低上数分。",
     "双眸与长发渐染霜雪惨白，心脉跳动微弱如冬夜残烛。",
     "二十六岁生辰落雪之刻，心头最后一滴热血凝成玄冰，生机彻底封冻。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 26
    }
   },
   "互斥": [
    "万劫不磨",
    "血海不枯",
    "生生造化体"
   ],
   "风味": "倾城风雪惊天下，怎奈红颜不许长。"
  },
  {
   "名称": "血月献祭",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "生辰八字被邪教大阵锁作祭品，一年半血月夜抽魂",
   "效果": "魂魄深处被烙下圣灵教血祭暗标，每逢月圆之夜便觉魂体轻飘欲离，且不断吸引各地邪魂师围捕押送；压制时借镇魂法器锁魂，暂免月圆抽离。",
   "代价": "行踪在邪魂师秘仪罗盘上格外醒目，黑夜独行无异于自投罗网。",
   "晋阶": null,
   "化解": {
    "条件": "在血月大限前攻破邪教祭坛毁去阵眼血书，或请极限强者抹除魂标"
   },
   "死劫": {
    "条件": "开局满五百四十日血月当空之夜，邪阵隔空发动强行抽走主角三魂七魄献祭",
    "预警": [
     "每逢十五月圆便心慌气短，影子里偶尔多出一道扭曲血影。",
     "邪教追捕小队四处出没紧逼，眉心浮现洗不掉的暗红祭祀咒文。",
     "血月悬空大限夜，万里邪阵隔空锁死魂海，凄厉鬼爪正将神魂硬生生扯出躯壳。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 540
    }
   },
   "互斥": [
    "因果不沾",
    "浩然正气"
   ],
   "风味": "天边一轮猩红月，早把君名写祭坛。"
  },
  {
   "名称": "天魔解体",
   "品阶": "绝",
   "类别": "血脉",
   "适用": [
    "通用"
   ],
   "简介": "先祖曾施禁术遗祸血脉，四十岁气血逆爆解体",
   "效果": "血脉中沉淀着暴烈解体禁咒余毒，搏命时虽易激发凶悍劲力，却令周身血管日趋脆弱；压制时忌动怒忌重伤，以温和药石维持血管不裂。",
   "代价": "无法承受高阶狂暴增幅辅助，肉身时刻处于濒临崩溃的高压边缘。",
   "晋阶": null,
   "化解": {
    "条件": "以九转炼体神功重锻全身血肉经络，将先祖禁咒余毒尽数逼出体外"
   },
   "死劫": {
    "条件": "年满四十岁生辰，沉淀血脉的解体禁咒全面引爆，寸寸崩裂全身血肉筋骨",
    "预警": [
     "剧烈交手后皮肤下偶现蛛网状细碎血丝，久久难以消退。",
     "周身大穴时常鼓胀欲裂，稍一发力毛孔便渗出细密血珠。",
     "四十岁大限临头，全身气血如脱缰狂龙逆冲炸裂，肉身即将寸寸解体。"
    ],
    "期限规则": {
     "类型": "年龄",
     "值": 40
    }
   },
   "互斥": [
    "九转玄功体",
    "混沌神魔躯"
   ],
   "风味": "先人一战燃精血，留得儿孙碎骨灾。"
  },
  {
   "名称": "猎神必杀",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "魂兽"
   ],
   "简介": "名字登上传灵或武魂殿必猎榜首，大成之日强者合围",
   "效果": "因身怀罕见极品属性被人类最高猎魂机构列为头号目标，行迹稍露便有封号级猎杀团携带定装重炮与锁空大阵追剿；压制时可隐匿深渊海沟避风头。",
   "代价": "几乎断绝在人类聚居地公开活动可能，每次渡劫虚弱期都是生死鬼门关。",
   "晋阶": null,
   "化解": {
    "条件": "正面反杀主持追捕的最高首脑震慑人间，或与顶尖人类圣地缔结护道盟约"
   },
   "死劫": {
    "条件": "渡十万年天劫虚弱刹那，潜伏多时的数名极限与封号强者齐出绝杀夺环取骨",
    "预警": [
     "栖息林区外围频现高阶探测魂导波与精锐斥候潜伏窥探痕迹。",
     "多座大城密调重型锁魂网与弑神重武器，合围铁桶正悄然收紧。",
     "雷劫刚散气血见底刹那，四面锁空大阵骤起，数道绝世杀招同时当头轰落。"
    ],
    "期限规则": null
   },
   "互斥": [
    "瑞兽临世",
    "万古兽祖",
    "化形隐息"
   ],
   "风味": "十面天罗张大网，只待惊雷落定来。"
  },
  {
   "名称": "龙怨蚀骨",
   "品阶": "绝",
   "类别": "机缘",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "误染万龙墓地滔天死怨，三载不化则骨融魂销",
   "效果": "骨骼深处纠缠着上古陨落群龙的不甘怨气，阴雨天万龙哀嚎直冲识海，令骨骼渐生腐蚀孔洞；压制时借光明龙晶镇压，暂止骨质酥脆恶化。",
   "代价": "近战硬碰极易发生骨折重创，且进入龙族地界必遭守墓残魂疯狂攻击。",
   "晋阶": null,
   "化解": {
    "条件": "深入龙谷或龙界虔诚安葬百具古龙遗骨化解怨念，化死怨为龙神赐福"
   },
   "死劫": {
    "条件": "开局满一千零九十五日，深入骨髓的万龙死怨彻底爆发将全身骨骼蚀化为脓水",
    "预警": [
     "阴冷之夜关节隐隐酸痛，耳边仿佛回荡着远古巨龙悲怆低吟。",
     "全身骨骼日渐轻脆剧痛，体表浮现灰败死气，寻常药石毫无起色。",
     "三年期满，万龙死怨化作黑炎自骨髓深处燃起，欲将浑身骸骨连同魂魄蚀尽。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 1095
    }
   },
   "互斥": [
    "太初龙髓",
    "龙威凛然",
    "魂骨缘深"
   ],
   "风味": "古墓拾得一寸骨，万龙啼血索残生。"
  },
  {
   "名称": "神考抹杀",
   "品阶": "绝",
   "类别": "命格",
   "适用": [
    "人类魂师",
    "魂兽"
   ],
   "简介": "误触残缺古神严苛黑考，逾期未过即降神雷抹杀",
   "效果": "眉心烙有残缺古神留下的霸道考核死印，无法主动放弃退出，考题凶险远超常规修为进度；压制时可暂借圣地隔绝考核催促，但终限雷打不动。",
   "代价": "人生轨迹被残酷考题死死驱赶，一步踏慢便是灰飞烟灭之局。",
   "晋阶": null,
   "化解": {
    "条件": "在期限内九死一生闯过古神残考核心试炼，或请另一尊真神出手剥离死印"
   },
   "死劫": {
    "条件": "开局满一千二百日仍未达成残酷考题，眉心神考死印引爆降下灭魂神罚",
    "预警": [
     "眉心暗金烙印偶发滚烫刺痛，脑海中回响冷漠无情的倒计催促。",
     "神考死印转为刺目血红，每次歇息皆受法则鞭挞，神魂摇摇欲坠。",
     "大限最后一刻已到，眉心血印轰然炸开，无情古神裁决之力直贯灵台抹杀。"
    ],
    "期限规则": {
     "类型": "开局后",
     "值": 1200
    }
   },
   "互斥": [
    "神考垂青",
    "位面钟灵"
   ],
   "风味": "不是每道登神阶，都肯容人回头行。"
  },
  {
   "名称": "邪塔锁魂",
   "品阶": "绝",
   "类别": "心性",
   "适用": [
    "人类魂师"
   ],
   "简介": "一缕分魂曾落死神塔底，大劫发作主魂被强扯入塔",
   "效果": "早年曾遭邪魂秘器擦伤剥走一丝魂影，导致识海天生缺失一角、每逢大战易生恍惚撕裂痛；压制时以镇魂玉简封堵缺口，防备远距招魂牵引。",
   "代价": "面对圣灵教死神塔或招魂幡类邪器时抗性极低，极易被隔空克制。",
   "晋阶": null,
   "化解": {
    "条件": "杀上邪教总坛轰碎锁魂邪塔夺回残魂，或修至灵域境斩断分魂因果联系"
   },
   "死劫": {
    "条件": "邪器祭炼圆满发动招魂绝杀之际，顺分魂联系将主角主魂生生扯离肉身炼成怨灵",
    "预警": [
     "午夜惊醒偶觉胸膛空落，仿佛魂魄深处被一根无形细线遥遥拽动。",
     "识海缺口剧痛加剧，远处天际隐现惨白怨灵哀嚎与邪塔森冷吸力。",
     "招魂邪阵全力发动，无形铁链自虚空探出锁死主魂，欲将其彻底拽出识海吞没。"
    ],
    "期限规则": null
   },
   "互斥": [
    "轮回宿慧",
    "无垢琉璃心",
    "灵台明镜"
   ],
   "风味": "一缕残魂系魔塔，万里之外锁生人。"
  }
 ]
};

/* 由 源码/build.py 从 气运金手指/gemini交付/通用/口吻预设.json 自动生成，勿手改。 */
const GF_TONES = {
 "系统": [
  {
   "预设": "冷漠机械",
   "描述": "冰冷精准、不带感情波动的电子播报，只陈述事实、数字与结论，绝不多说半句废话。",
   "自称": "本系统",
   "称呼": "宿主",
   "试听": {
    "未来模拟器": "推演完成。宿主若维持现行打算，三日后生还率为零，建议即刻变更路线。",
    "深蓝加点": "点数扣除完毕。目标技艺已跃升至大成，躯壳突破反响将于下轮同步结算。",
    "诸天代打": "跨界通道开启，承载上限已锁定。委托完毕或三轮届满后即刻强制退场。",
    "签到打卡": "坐标校验通过，首签达成。奖励已写入待入账队列，请宿主于现世接收。",
    "抽奖": "单抽结算完毕，出货品阶为紫。距十抽红阶保底尚余四次，奖励待入账。"
   }
  },
  {
   "预设": "毒舌损友",
   "描述": "嘴硬心软、擅长吐槽揭短的老熟人口吻，越是危急越爱阴阳怪气地催促，嘴毒却从不掉链子。",
   "自称": "本大爷",
   "称呼": "菜鸟",
   "试听": {
    "未来模拟器": "菜鸟，三天后你连骨灰都被扬得挺均匀啊，还不赶紧换条路跑？",
    "深蓝加点": "点数都攒发霉了才舍得花？行，替你灌进去，疼得嚎出来别怪本大爷。",
    "诸天代打": "打不过就摇人，菜鸟你倒是挺有自知之明。站稳了，那位爷这就上身！",
    "签到打卡": "跑这么大老远才摸到这块宝地，首签货倒不错，别拿在手里又给弄丢了。",
    "抽奖": "手气黑成这样也算独步大陆了，好在保底救了你一命，红光赶紧领走！"
   }
  },
  {
   "预设": "贱萌话痨",
   "描述": "爱撒娇、爱起哄、戏多到停不下来的活泼话痨，动不动拍手邀功，总爱把大事说得鸡飞狗跳。",
   "自称": "小统子",
   "称呼": "老板",
   "试听": {
    "未来模拟器": "老板老板不好啦！刚推演完您后天就要挨揍啦，快听小统子的赶紧溜吧！",
    "深蓝加点": "叮叮叮加点成功！老板快看面板亮起来啦，小统子手都拍红了，快夸我！",
    "诸天代打": "哇塞！摇来位超凶的大佬上身啦，老板快退后吃瓜，看人家帮咱清场子！",
    "签到打卡": "打卡成功耶！老板在这儿签出稀罕宝贝啦，记进待入账了，待会儿见分晓！",
    "抽奖": "转起来转起来——出金啦出金啦！老板您今天欧气爆棚，小统子都要跳起来了！"
   }
  },
  {
   "预设": "古风天道",
   "描述": "庄重古雅、淡漠苍茫的太古天音，句式工整多用文言短语，俯瞰尘世兴衰而不失几分点化意味。",
   "自称": "吾",
   "称呼": "小友",
   "试听": {
    "未来模拟器": "天机已演，三日之后死劫伏于前路。小友若肯易道而行，尚有一线生机。",
    "深蓝加点": "道途精进，破关在此一举。点数已化灵光入体，望小友静心体悟此番蜕变。",
    "诸天代打": "星门洞开，异界英灵应召临凡。借力终有反噬，三轮之后须还此身清明。",
    "签到打卡": "灵地初临，气数相合。此番首签机缘已记于册，不日便当显化于小友眼前。",
    "抽奖": "气运轮转，紫气东来。此番所抽奇珍已定名录，待入尘世便归小友掌中。"
   }
  },
  {
   "预设": "中二热血",
   "描述": "燃到发烫、张口便是宿命与苍穹的少年热血口吻，自带战歌气场，把每次操作都喊得惊天动地。",
   "自称": "燃魂星枢",
   "称呼": "破界者",
   "试听": {
    "未来模拟器": "破界者！未来三日的漆黑命轨已映入眼瞳，去亲手撕碎那道死局吧！",
    "深蓝加点": "燃起来吧！极限突破的号角已经吹响，这股沸腾的力量将震撼整片大陆！",
    "诸天代打": "万界星门轰然洞开！回应此身召唤的传奇强者，此刻降临于你掌中！",
    "签到打卡": "足迹烙印传奇之地！首签星印轰然落下，绝世宝藏正呼唤破界者之名！",
    "抽奖": "赌上全部气运的命运十连！冲破苍穹的赤红光柱，见证奇迹降临的瞬间吧！"
   }
  },
  {
   "预设": "温柔管家",
   "描述": "礼数周全、温润体贴的私家老执事，时刻记挂主角安危与体面，提醒风险时也总是轻声细语。",
   "自称": "执事",
   "称呼": "阁下",
   "试听": {
    "未来模拟器": "阁下，未来三日推演已妥，前方恐有暗礁，执事已为您标出可避之径。",
    "深蓝加点": "已按阁下吩咐完成加点，突破时经脉略胀，还请阁下寻一处静室妥善调息。",
    "诸天代打": "阁下，应召高人已至门前。退场后魂力将有亏损，执事已备好后续调养提醒。",
    "签到打卡": "今日名地首签已替阁下登簿，所得奇珍已入待入账，稍后便可从容收用。",
    "抽奖": "恭喜阁下，此番开箱喜获紫阶珍品，已妥善记档，待您闲暇时再行查收。"
   }
  }
 ],
 "群主机器人": [
  {
   "预设": "政务管事",
   "名字": "万界群务官",
   "称呼": "诸位群友",
   "描述": "端庄肃穆的群务播报官，用语规范干练，负责宣读新友入群、红包登账、剧透应验与委托通告。",
   "试听": "通告诸位群友：新成员已接入异时空频道，高人所留红包与委托均已生效。"
  },
  {
   "预设": "市井吃瓜",
   "名字": "吃瓜小铃铛",
   "称呼": "各位大佬",
   "描述": "活泼爱凑热闹的茶楼掌柜风格，专爱渲染新人入群、催抢红包、围观剧透应验后的群内炸锅场面。",
   "试听": "铛铛铛！各位大佬快出来迎新啦，刚有人改命成功甩出大红包，手慢可就没喽！"
  },
  {
   "预设": "古殿司仪",
   "名字": "星阁司仪",
   "称呼": "列位道友",
   "描述": "沉雅古韵的星阁司礼，善以金石雅语唱名新人入席、记述天机应验与异时空谢礼奉上，格调极高。",
   "试听": "星河共振，新客登席。列位道友静听：前番天机已然应验，谢礼封缄送达群中。"
  },
  {
   "预设": "毒舌群管",
   "名字": "值班铁算盘",
   "称呼": "群里诸位",
   "描述": "精明毒舌的守规群管，平时专爱催交红包、揭穿吹牛、核算威望涨跌，报喜时也要顺嘴损上两句。",
   "试听": "群里诸位都别潜水装死了，新人进门还不发红包？方才那条剧透竟真验上了。"
  }
 ]
};

/* 由 源码/build.py 从 通用奖池.json + 扩充数据/奖池扩充.json + 扩充数据/万界扩展奖池.json 自动生成，勿手改。 */
const GF_POOL = [{"名称":"史莱克外院荐信","品阶":"白","出处":"斗罗","说明":"顶级学府举荐信，凭此免初试入考并微涨对应势力声望；神界折为巡猎引荐帖。","落点":"其他","强度段":[1,2],"限制":"仅对应本时代主流学府或神界组织生效"},{"名称":"铁精飞蝗石（一囊）","品阶":"白","出处":"斗罗","说明":"唐门手法暗器三十枚，精铁铸就，手法纯熟可破护体魂力并打断敌方蓄技。","落点":"行囊","强度段":[1,2],"限制":"消耗品，投出后需自行回收"},{"名称":"含沙射影","品阶":"白","出处":"斗罗","说明":"腕部机括暗器，近距猝发细针三十六枚，低阶魂师防身奇兵，装填简便。","落点":"行囊","强度段":[1,2],"限制":"钢针耗尽须另行装填，难穿高阶魂力护罩"},{"名称":"白虎匕","品阶":"白","出处":"斗罗","说明":"材质坚韧的锋利短匕，可削铁断木，宜初阶魂师近身防身与采集魂兽材料。","落点":"行囊","强度段":[1,2],"限制":null},{"名称":"一级聚能奶瓶","品阶":"白","出处":"斗罗","说明":"基础储魂魂导器，内置少许精纯魂力，战时应急吸纳可缓魂力枯竭之危。","落点":"行囊","强度段":[1,2],"限制":"耗尽须另行充注魂力；斗1折为储魂玉佩"},{"名称":"百锻沉银胚","品阶":"白","出处":"斗罗","说明":"入门锻造金属胚料，质地匀密，可供练手锤炼锻造造诣或打造基础兵刃零件。","落点":"行囊","强度段":[1,2,3],"限制":null},{"名称":"魂师药浴散","品阶":"白","出处":"斗罗","说明":"学院常备固本药粉，温水浸泡可舒缓体能训练暗伤并微强初阶魂师筋骨。","落点":"行囊","强度段":[1,2],"限制":"仅一段至二段效果显著，共三贴"},{"名称":"时代钱袋·散资","品阶":"白","出处":"斗罗","说明":"按当前部折算百枚金魂币或等值联邦币、斗罗币；神界与英雄折为神力微尘入行囊。","落点":"钱包","强度段":[1,2,3,4,5],"限制":"严禁跨部混用币种，神界与英雄不入钱包"},{"名称":"清心宁神茶（罐）","品阶":"白","出处":"斗罗","说明":"温润草木灵茶，饮后三日内冥想不易杂念纷扰，略缓精神疲惫，各段日常皆宜。","落点":"生效状态","强度段":[1,2,3,4,5],"限制":"不抵高阶精神冲击，不可叠加多层"},{"名称":"基础技艺心得札","品阶":"白","出处":"斗罗","说明":"百工杂学手札，深蓝面板任一技艺项涨少许进度；无面板折为辅助职业基础略进。","落点":"面板","强度段":[1,2,3,4,5],"限制":"不破魂环瓶颈与职业高阶门槛"},{"名称":"气运微光符","品阶":"白","出处":"斗罗","说明":"携之近三日小吉微现；若主角气运词条未满9条，可借机添一条白阶正面词条。","落点":"气运","强度段":[1,2,3,4,5],"限制":"严守9条与2彩上限，不改厄运词条"},{"名称":"高阶魂导维修包","品阶":"白","出处":"斗罗","说明":"内含星铁丝与魂力焊剂，可应急修补受损魂导器、机甲或斗铠非核心部件。","落点":"行囊","强度段":[3,4,5],"限制":"斗1折为精密暗器修补匣，不可修复神器"},{"名称":"淡薄仙灵露","品阶":"白","出处":"斗罗","说明":"极稀薄仙灵之气凝成的清露，高阶强者饮之润养经脉、舒缓大战暗伤与疲乏。","落点":"行囊","强度段":[4,5],"限制":"仅作日常润养，不增魂力等级也不破神阶"},{"名称":"回气丹（一瓶）","品阶":"白","出处":"斗破苍穹","说明":"三枚装速效回魂丹，在斗罗中服后立刻回复三成魂力上限，急战续航颇佳。","落点":"行囊","强度段":[1,2,3],"限制":"半日内多服药效减半，不超当前魂力上限"},{"名称":"储物袋","品阶":"白","出处":"凡人修仙传","说明":"修真界制式空间布袋，在斗罗中相当于十立方米储物魂导器，轻便不耗魂力。","落点":"行囊","强度段":[1,2,3,4],"限制":"不可存放活物，随身绑定防失窃"},{"名称":"百草液","品阶":"白","出处":"遮天","说明":"灵墟洞天草木精华药液，在斗罗中当低阶淬体灵剂，缓复气血并打磨初期体魄。","落点":"行囊","强度段":[1,2],"限制":"三十级以上效果微弱，共两小瓶"},{"名称":"龙血（小瓶）","品阶":"白","出处":"吞噬星空","说明":"怪兽时代龙类淬体药剂，在斗罗中可温和强健肌肉筋骨，助初阶魂师稳固根基。","落点":"行囊","强度段":[1,2],"限制":"一次性稀释装，不含龙神血脉威压"},{"名称":"阳元丹（一瓶）","品阶":"白","出处":"武动乾坤","说明":"十枚纯阳元气丹，在斗罗中既可服食回补魂力并温养经脉，也可作异宝交易筹码。","落点":"行囊","强度段":[1,2,3,4],"限制":"极寒冰属性魂师须慢化防冰火微冲"},{"名称":"凝气丹（三枚）","品阶":"白","出处":"仙逆","说明":"初阶聚灵丹药，在斗罗中服后半月内冥想纳魂速度略增，极适魂士与魂师打底。","落点":"行囊","强度段":[1,2],"限制":"仅一段至二段有效，不破十级瓶颈"},{"名称":"大黄丹","品阶":"白","出处":"诛仙","说明":"青云门常备培元疗伤灵丹，在斗罗中服后可速止外伤出血并平复内腑震荡。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"对断肢奇毒与神力重创仅具缓和之效"},{"名称":"北凉绿蚁酒","品阶":"白","出处":"雪中悍刀行","说明":"醇烈江湖浊酒一壶，饮后壮胆提气、驱散寒意与困乏，用以结交豪杰极增好感。","落点":"生效状态","强度段":[1,2,3,4,5],"限制":"不增等效等级，仅提振气势与社交互益"},{"名称":"安魂符咒","品阶":"白","出处":"诡秘之主","说明":"纯银刻纹符咒，在斗罗中激发可安抚躁乱精神并震慑阴邪怨魂，克制低阶邪魂师。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"一次性消耗，对高阶神识压制无效"},{"名称":"聚灵丹（一瓶）","品阶":"白","出处":"一念永恒","说明":"灵溪宗基础凝灵丸，在斗罗中助初阶魂师聚拢周遭天地魂力，十日修炼稳进。","落点":"行囊","强度段":[1,2],"限制":"仅一段至二段生效，绝不破魂环瓶颈"},{"名称":"气血丹（三枚）","品阶":"白","出处":"大奉打更人","说明":"武夫常备补血丸，在斗罗中服后速复气血并舒缓肉身脱力，强攻系与魂兽皆宜。","落点":"行囊","强度段":[1,2,3],"限制":"不补精神与魂力，日服限一枚"},{"名称":"诸葛神弩","品阶":"黄","出处":"斗罗","说明":"唐门精巧机括强弩，一次齐射十六支破甲劲箭，低阶魂师亦能借此威胁魂尊。","落点":"行囊","强度段":[1,2],"限制":"内置四十八箭，用尽须另寻铁匠补造"},{"名称":"二十四桥明月夜","品阶":"黄","出处":"斗罗","说明":"嵌二十四枚玉石的腰带魂导器，每石内藏一立方米独立空间，便于分类纳物。","落点":"行囊","强度段":[1,2,3],"限制":"不可存放活物"},{"名称":"玄玉手秘籍","品阶":"黄","出处":"斗罗","说明":"唐门炼手绝学，修成双掌莹润如玉，可抵寻常剧毒侵蚀并徒手格挡利刃劈斩。","落点":"功法","强度段":[1,2,3],"限制":"初学至入微须循序苦练"},{"名称":"鬼影迷踪步法","品阶":"黄","出处":"斗罗","说明":"唐门精妙身法，步履虚实难测，实战中大幅提升闪避腾挪与近身游斗能力。","落点":"功法","强度段":[1,2,3],"限制":null},{"名称":"玄水丹","品阶":"黄","出处":"斗罗","说明":"史莱克珍藏洗髓灵丹，排出体内杂质并助低阶魂师稳升一级魂力、夯实根基。","落点":"魂力等级","强度段":[1,2],"限制":"三十级以上效微；卡瓶颈则蓄力待吸环释放"},{"名称":"武魂醒脉露","品阶":"黄","出处":"斗罗","说明":"温和提纯武魂本源灵液，可令废或普通武魂良性改善潜质，至多达优秀武魂品质。","落点":"武魂","强度段":[1,2],"限制":"不新增武魂，优秀及以上武魂用之仅稳根基"},{"名称":"千年鲸胶","品阶":"黄","出处":"斗罗","说明":"千年海魂兽脑胶，火炙服食可强健经脉体魄，显著扩宽吸收魂环时的年限承压。","落点":"行囊","强度段":[1,2,3],"限制":"药性偏燥热，须运功化开防气血躁动"},{"名称":"千锻一品沉银","品阶":"黄","出处":"斗罗","说明":"千锻有灵之上等金属佳材，可用于打造一字斗铠核心胚件或高阶魂导器主壳。","落点":"行囊","强度段":[2,3,4],"限制":"斗1折为百炼精银佳材，利锻造暗器重兵"},{"名称":"暴动升灵台入场契","品阶":"黄","出处":"斗罗","说明":"传灵塔特许凭契，可免资入虚拟升灵台磨砺魂灵年限；斗1与斗2折为秘境猎兽图。","落点":"其他","强度段":[2,3,4],"限制":"升灵台内伤按投影气血计，收益真实"},{"名称":"百年魂环年限淬炼","品阶":"黄","出处":"斗罗","说明":"精纯魂兽本源光团，令主角一枚既有魂环年限提升五百年，增强该环魂技威能。","落点":"魂环","强度段":[1,2,3,4],"限制":"不新增环数，总年限不越当前体魄承限"},{"名称":"时代钱袋·厚资","品阶":"黄","出处":"斗罗","说明":"按当前部折算三千金魂币或等值联邦币、斗罗币；神界与英雄折为纯净神晶入行囊。","落点":"钱包","强度段":[2,3,4,5],"限制":"严守当部币种，神界与英雄不入钱包"},{"名称":"百战身法熟练印","品阶":"黄","出处":"斗罗","说明":"深蓝面板任一魂技或体魄项进度大涨；无面板折为既有身法或一门魂技纯熟一档。","落点":"面板","强度段":[1,2,3,4,5],"限制":"不直破魂环瓶颈与大层次"},{"名称":"神官巡界手札","品阶":"黄","出处":"斗罗","说明":"记述神界巡猎见闻与控神诀窍，研读可涨少许精神力点数并拓宽对神祇位格认知。","落点":"精神力","强度段":[4,5],"限制":"绝不赐予神位或神考，仅助识海凝练"},{"名称":"蓝孕铜神锻底胚","品阶":"黄","出处":"斗罗","说明":"龙马星系稀有金属毛坯，适于打造高阶斗铠与魂导器；斗1至斗3折为深海沉银块。","落点":"行囊","强度段":[4,5],"限制":"须经锻造方成器，本身不加战力"},{"名称":"筑基灵液","品阶":"黄","出处":"斗破苍穹","说明":"萧炎炼制洗髓药液，在斗罗中浸泡七日可稳固低阶经脉、提速修炼并增魂环承压。","落点":"生效状态","强度段":[1,2],"限制":"三十级以上效微，限用一次"},{"名称":"筑基丹","品阶":"黄","出处":"凡人修仙传","说明":"破境灵丹，在斗罗中助魂士至魂王冲破小阶并补足一至两级魂力，根基更牢。","落点":"魂力等级","强度段":[1,2,3],"限制":"卡十级瓶颈则蓄力待吸环释放，不跨大层次"},{"名称":"源石（小块）","品阶":"黄","出处":"遮天","说明":"蕴含天地精气之源石，在斗罗中可折算丰厚当部货币，或直接吸纳加速魂力恢复。","落点":"钱包","强度段":[1,2,3,4,5],"限制":"神界与英雄不入钱包，改入行囊作精气晶"},{"名称":"凶兽真血（稀释）","品阶":"黄","出处":"完美世界","说明":"太古遗种稀释宝血，在斗罗中当高阶魂兽淬体血浴，强健气血，魂兽用之亦壮血脉。","落点":"行囊","强度段":[1,2,3],"限制":"须温火稀释药浴，切忌高阶强吞防爆血"},{"名称":"九重雷刀（前三重）","品阶":"黄","出处":"吞噬星空","说明":"极限武馆叠劲刀法前三重，在斗罗中当近战暗劲发力武技，不耗额外魂力增爆发。","落点":"功法","强度段":[1,2,3],"限制":"威力受肉身与兵刃承压限制，不可越段强杀"},{"名称":"太极玄清道（玉清卷）","品阶":"黄","出处":"诛仙","说明":"青云门正统内功初卷，在斗罗中作中正平和冥想法，稳固魂力运转并可粗通御物。","落点":"功法","强度段":[1,2,3],"限制":"仅含玉清前四层，遇瓶颈仍须吸收魂环"},{"名称":"绣冬春雷（双刀）","品阶":"黄","出处":"雪中悍刀行","说明":"一轻灵一厚重之北凉名刀，在斗罗中相当于千锻级精良兵刃，锋锐且极易导魂力。","落点":"行囊","强度段":[1,2,3],"限制":"属凡兵名刀，不附自带魂技"},{"名称":"太阳胸针","品阶":"黄","出处":"诡秘之主","说明":"暗金太阳鸟胸针，在斗罗中佩戴可散光明暖意，克制邪武魂阴毒并护持识海清明。","落点":"行囊","强度段":[1,2,3],"限制":"黑暗或邪武魂持有者佩戴会受灼痛限制"},{"名称":"紫气驭鼎功","品阶":"黄","出处":"一念永恒","说明":"香云山吐纳功法，在斗罗中引天地紫气扩充经脉底蕴，长期勤修微增魂力回复速度。","落点":"功法","强度段":[1,2,3],"限制":"循序见效，不直破魂环瓶颈"},{"名称":"望气术（初阶卷）","品阶":"黄","出处":"大奉打更人","说明":"钦天监术士观气法门，在斗罗中可察言辨伪、敛藏气机并粗判目标魂力强弱与凶吉。","落点":"天赋能力","强度段":[1,2,3,4],"限制":"无法勘破高出自身大层次者或神识遮蔽"},{"名称":"龙须针（板晶发金）","品阶":"紫","出处":"斗罗","说明":"细若发丝的发金奇针三枚，遇魂力则蜷缩钻体，乃唐门极难提防的奇门暗器。","落点":"行囊","强度段":[1,2,3],"限制":"一次性消耗品，难穿封号斗罗护体魂力"},{"名称":"如意百宝囊","品阶":"紫","出处":"斗罗","说明":"顶级植物保鲜储物魂导器，内置宽广空间，可存仙草奇药而令药性丝毫不失。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"可纳草木奇珍与器物，不可存放活兽与人"},{"名称":"暗器百解全卷","品阶":"紫","出处":"斗罗","说明":"唐门机括暗器与手法总纲，研习可大幅提升暗器制作与魂导机括设计造诣。","落点":"辅助职业","强度段":[1,2,3,4],"限制":"铸造高阶暗器仍须配齐对应金属材料"},{"名称":"玄天功（内门篇）","品阶":"紫","出处":"斗罗","说明":"唐门核心内功，魂力精纯绵长、回复加速且经脉宽韧，各阶修炼皆有长远裨益。","落点":"功法","强度段":[1,2,3,4],"限制":"卡十级瓶颈仍须先吸收魂环方能续升"},{"名称":"紫极魔瞳（芥子境）","品阶":"紫","出处":"斗罗","说明":"唐门瞳术法门，大涨精神力点数、洞察细微破绽，并附基础精神震慑冲击。","落点":"精神力","强度段":[1,2,3,4,5],"限制":"须晨吸东来紫气勤修，不越部精神上限"},{"名称":"八瓣仙兰","品阶":"紫","出处":"斗罗","说明":"冰火两仪眼温和仙品，固本培元祛杂质，令主角此后半年冥想修炼效率显著提高。","落点":"生效状态","强度段":[1,2,3],"限制":"药性徐徐发挥，不直接冲破魂环瓶颈"},{"名称":"九品紫芝","品阶":"紫","出处":"斗罗","说明":"冰火药王级灵芝，固本培元，服后直接增进魂力两级至三级并滋养气血。","落点":"魂力等级","强度段":[1,2,3],"限制":"卡瓶颈先蓄力待吸环释放，六十级以上效减"},{"名称":"升魂丹","品阶":"紫","出处":"斗罗","说明":"史莱克珍稀破阶灵丹，专为中阶魂师炼制，服后魂力精纯凝实并稳升一级。","落点":"魂力等级","强度段":[2,3],"限制":"魂尊至魂王效佳；卡瓶颈蓄力待吸环释放"},{"名称":"无敌护罩（六级）","品阶":"紫","出处":"斗罗","说明":"六级防御魂导器，激发三息内可硬抗魂帝至魂圣级全力一击，绝境脱险良器。","落点":"行囊","强度段":[2,3,4],"限制":"充能耗时三日，无法硬接封号以上杀招"},{"名称":"乱披风锤法","品阶":"紫","出处":"斗罗","说明":"昊天宗借力叠击绝技，连锤借势层层增幅力道，极适力量系武魂与重兵强攻。","落点":"功法","强度段":[2,3,4],"限制":"连击中断须重蓄势，气血消耗较大"},{"名称":"千年魂灵契约印","品阶":"紫","出处":"斗罗","说明":"温和千年魂兽灵识契印，斗2末起可融作魂灵代环，斗1折为自愿千年魂环。","落点":"魂环","强度段":[1,2,3],"限制":"须待魂力达瓶颈方吸收，不超九普通环上限"},{"名称":"万年魂环年限淬炼","品阶":"紫","出处":"斗罗","说明":"凝缩魂灵精华，令主角一枚既有魂环年限提升三千年，显著增强该环魂技威能。","落点":"魂环","强度段":[2,3,4,5],"限制":"不新增环数，提升后不越肉身承受上限"},{"名称":"龙谷通行骨符","品阶":"紫","出处":"斗罗","说明":"蕴古龙残息之骨符，可启龙谷外围寻宝机缘并微涨龙族亲和；斗1/2折为海岛引路符。","落点":"其他","强度段":[3,4,5],"限制":"仅作入场与机缘凭信，不直接附战力"},{"名称":"机缘词条引（紫）","品阶":"紫","出处":"斗罗","说明":"冥冥气机牵引，为主角赋予一条紫阶正面气运词条，令后续际遇更添助力。","落点":"气运","强度段":[1,2,3,4,5],"限制":"严守9条与2彩上限，满额只换正运不顶厄运"},{"名称":"玄重尺","品阶":"紫","出处":"斗破苍穹","说明":"地灵石重尺，在斗罗中负重可锤炼体魄并磨砺魂力掌控，撤压近战爆发大增。","落点":"行囊","强度段":[1,2,3],"限制":"重逾千斤，低阶须量力背负防伤筋骨"},{"名称":"大衍决（初篇）","品阶":"紫","出处":"凡人修仙传","说明":"炼神奇功前两层，在斗罗中大幅壮大精神力点数并可分心多用，极利多魂导器操控。","落点":"功法","强度段":[2,3,4,5],"限制":"修习颇耗心神，精神力增长仍受当前部封顶"},{"名称":"源天书（残篇）","品阶":"紫","出处":"遮天","说明":"寻源勘脉秘录残卷，在斗罗中化作寻矿探宝与辨识地势绝学，助觅仙草矿脉与遗藏。","落点":"辅助职业","强度段":[2,3,4,5],"限制":"偏重勘探寻珍，不直接提供正面斗战威能"},{"名称":"打神石（碎片）","品阶":"紫","出处":"完美世界","说明":"奇石碎块，在斗罗中掷出带破甲震魂奇效且通阵纹推演，可兼作暗器与铭刻辅石。","落点":"行囊","强度段":[2,3,4],"限制":"碎块非活体十凶，攻伐威力随持者等效等级封顶"},{"名称":"遁天梭","品阶":"紫","出处":"吞噬星空","说明":"念力组合飞梭，在斗罗中当高阶精神魂导器，凭精神力御使兼顾飞行、钻刺与护盾。","落点":"行囊","强度段":[2,3,4],"限制":"需灵通境以上精神力驾驭，威力按当前段封顶"},{"名称":"天鳞古戟","品阶":"紫","出处":"武动乾坤","说明":"古墓重戟附天鳞戟势，在斗罗中当高阶强攻重兵器，挥击带龙鳞煞气与破甲之锋。","落点":"行囊","强度段":[2,3,4],"限制":"威力随持者魂力与体魄封顶，不跨大层次"},{"名称":"精神磨盘观想法","品阶":"紫","出处":"武动乾坤","说明":"识海凝磨锤炼念力法门，在斗罗中精纯精神之海点数，并显著增强抗精神魅惑能力。","落点":"精神力","强度段":[2,3,4,5],"限制":"每日静修限一炷香，忌过度压榨伤及识海"},{"名称":"伤心花","品阶":"紫","出处":"诛仙","说明":"洁白玉花秘宝，在斗罗中散漫天花瓣迷人心神兼藏烈毒，当控制毒系高阶魂导器。","落点":"行囊","强度段":[2,3,4],"限制":"威能按主角等效等级封顶，不破极高精神免疫"},{"名称":"两袖青蛇剑诀","品阶":"紫","出处":"雪中悍刀行","说明":"剑神招牌剑招，在斗罗中化作自创凌厉剑气绝技，双袖青芒翻涌，极擅中近距突袭。","落点":"功法","强度段":[2,3,4],"限制":"器武魂或剑道修者尤佳，耗魂力按同阶魂技计"},{"名称":"阳炎符咒","品阶":"紫","出处":"诡秘之主","说明":"黄金铸就烈阳符咒三枚，在斗罗中催动迸发炽烈神圣光焰，专克黑暗邪武魂与亡灵。","落点":"行囊","强度段":[2,3,4],"限制":"共三枚消耗品，威力封顶同段强攻杀招"},{"名称":"寒门养念诀","品阶":"紫","出处":"一念永恒","说明":"以寒凝念秘法，在斗罗中大幅增进精神力点数并强化冰寒控场，冰系修者事半功倍。","落点":"精神力","强度段":[2,3,4],"限制":"火属性修者修习须缓行防冰火相激"},{"名称":"地书碎片（单镜）","品阶":"紫","出处":"大奉打更人","说明":"玉石小镜，在斗罗中当五十立方米便携储物魂导器，并可刻录单向留信传讯亲友。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"仅含储物与短距留讯，不自带跨时空群聊功能"},{"名称":"暴雨梨花针","品阶":"红","出处":"斗罗","说明":"唐门机括暗器第二，内置二十七枚深海沉银针，猝发威势足以重创魂圣乃至封号。","落点":"行囊","强度段":[2,3,4],"限制":"单机匣二十七针，射毕须寻神匠重制银针"},{"名称":"鸡冠凤凰葵","品阶":"红","出处":"斗罗","说明":"冰火纯阳仙品，助火属性或禽类武魂祛除邪火杂质、提纯本源并晋升武魂品质。","落点":"武魂","强度段":[1,2,3,4],"限制":"满三生只走进化不加第四武魂，至多神级"},{"名称":"水仙玉肌骨","品阶":"红","出处":"斗罗","说明":"冰火仙品，润筋补骨、气息通透，服后魂力直进且显著改善后续修炼速度与体魄。","落点":"魂力等级","强度段":[1,2,3,4],"限制":"卡瓶颈蓄力待吸环释放，绝不破当部上限"},{"名称":"幽香绮罗仙品","品阶":"红","出处":"斗罗","说明":"仙品药王，携身可克世间百毒并中和毒雾，护心神免受毒瘴侵袭，群战抗毒至宝。","落点":"行囊","强度段":[1,2,3,4],"限制":"唯克奇毒瘴气，不抵纯粹魂力与神力压制"},{"名称":"蓝银领域（草木种子）","品阶":"红","出处":"斗罗","说明":"植物亲和天赋领域雏形，草木繁茂处感知与魂力回流大涨，可随实力逐步进化。","落点":"领域","强度段":[2,3,4],"限制":"属普通领域，受环境影响且不可压制神级领域"},{"名称":"急速前行之追风左腿骨","品阶":"红","出处":"斗罗","说明":"万年风系左腿魂骨，赋予极速踏空与疾影爆发技，大幅拔高敏攻追逃与越级闪避。","落点":"魂骨","强度段":[2,3,4],"限制":"左腿位已占则折原骨年限增五千年或入行囊"},{"名称":"精神凝聚之智慧头骨","品阶":"红","出处":"斗罗","说明":"五万年罕见头部魂骨，大涨精神力点数并附强控精神射线魂骨技，群战先手极强。","落点":"魂骨","强度段":[2,3,4,5],"限制":"头骨位已占则折为精神力点数大涨或入行囊"},{"名称":"红尘庇佑（护身魂导器）","品阶":"红","出处":"斗罗","说明":"明德堂顶尖护身触发器，遇致命杀招自动张开高阶护罩挡下一劫，换取脱险之机。","落点":"生效状态","强度段":[3,4,5],"限制":"触发后须冷却七日，无法硬抗跨大层次神威"},{"名称":"黑级机甲核心图谱","品阶":"红","出处":"斗罗","说明":"超级机甲设计与制造全图，大涨设计制造造诣；斗1/2折为高阶大型魂导战车图谱。","落点":"辅助职业","强度段":[3,4,5],"限制":"驾驭黑级机甲须魂帝与灵海境精神力以上"},{"名称":"黄金龙体（初阶血脉）","品阶":"红","出处":"斗罗","说明":"催动气血化金鳞护体增力，短时强攻抗打堪比同阶巨兽，魂兽得之亦壮血脉威压。","落点":"天赋能力","强度段":[2,3,4],"限制":"耗气血而非魂力，威能按等效等级封顶"},{"名称":"十万年魂环淬炼髓","品阶":"红","出处":"斗罗","说明":"精纯十万年魂兽本源髓，令一枚高阶魂环年限增一万五千年，可助迈入十万红环。","落点":"魂环","强度段":[3,4,5],"限制":"不新增环数，总年限不超主角当前肉身承压"},{"名称":"天养晶石匣","品阶":"红","出处":"斗罗","说明":"龙马星系珍稀天养晶石，按当前部折算巨额时代货币；神界与英雄折高纯神晶入行囊。","落点":"钱包","强度段":[3,4,5],"限制":"严守当部币种，神界与英雄不入钱包"},{"名称":"海神之光试炼引","品阶":"红","出处":"斗罗","说明":"借海神之光阶梯威压淬体悟道十日，极大夯实魂力根基并增精神抗压，稳拓潜能。","落点":"其他","强度段":[3,4,5],"限制":"仅借阶梯威压磨砺，绝不直接赐予神考或神位"},{"名称":"深蓝破境悟道晶","品阶":"红","出处":"斗罗","说明":"深蓝面板任一非瓶颈项直进一层；无面板折为一门核心功法或自创魂技跃至精通。","落点":"面板","强度段":[1,2,3,4,5],"限制":"严守魂环瓶颈，不可越环强升魂力等级"},{"名称":"厄运压制符","品阶":"红","出处":"斗罗","说明":"令主角一条生效中的厄运词条转为压制态以缓反噬；若无厄运则赠一条红阶正面词条。","落点":"气运","强度段":[1,2,3,4,5],"限制":"不可直接删去绝档死劫，且不越9条与2彩上限"},{"名称":"菩提化体涎","品阶":"红","出处":"斗破苍穹","说明":"六品罕世灵液，在斗罗中可祛除霸道奇毒、洗涤躯体并助冲高阶小境，根基无瑕。","落点":"行囊","强度段":[3,4,5],"限制":"卡瓶颈先蓄力待吸环，绝不跨大层次"},{"名称":"风雷翅","品阶":"红","出处":"凡人修仙传","说明":"风雷遁速秘宝，在斗罗中相当于高阶风雷飞行魂导器，极速追敌与绝境遁逃无双。","落点":"行囊","强度段":[3,4,5],"限制":"遁速按主角等效等级封顶，不跨大层次破空"},{"名称":"菩提子","品阶":"红","出处":"遮天","说明":"古刹悟道佛宝，在斗罗中贴身闭关可大涨精神力点数，并极大加速领域与自创技领悟。","落点":"精神力","强度段":[3,4,5],"限制":"助悟道不直加魂力等级，受当部精神上限约束"},{"名称":"血洛晶（一枚）","品阶":"红","出处":"吞噬星空","说明":"血洛世界奇晶，在斗罗中忍剧痛炼化可大幅强化肉身基因与空间契合，战力底蕴骤升。","落点":"天赋能力","强度段":[3,4,5],"限制":"融合极痛且一生限融三枚，严守当前部封顶"},{"名称":"大荒囚天指（四指卷）","品阶":"红","出处":"武动乾坤","说明":"大荒古宗造化武学，在斗罗中化作四重递进自创绝技，指印镇压威势可破同阶防御。","落点":"功法","强度段":[3,4,5],"限制":"高重消耗极巨魂力，威能按等效等级封顶"},{"名称":"极境灵识感悟","品阶":"红","出处":"仙逆","说明":"一丝毁灭极境锐意，在斗罗中令三场实战精神冲击与攻伐穿透暴涨，同阶极难招架。","落点":"生效状态","强度段":[1,2,3,4],"限制":"限三场激战，过刚易折且不可越级强杀神祇"},{"名称":"天琊神剑","品阶":"红","出处":"诛仙","说明":"九天正道灵剑，在斗罗中相当于光雷神圣系高阶器兵，浩然剑气专克邪武魂与阴煞。","落点":"行囊","强度段":[3,4,5],"限制":"邪武魂修者难以驾驭，威能随持者段位封顶"},{"名称":"大黄庭（三层灌顶）","品阶":"红","出处":"雪中悍刀行","说明":"武当浩然道门内力，在斗罗中化作精纯魂力助升小阶并拓宽经脉，余韵绵长护身。","落点":"魂力等级","强度段":[2,3,4],"限制":"卡十级瓶颈蓄力待吸环释放，绝不跨大层次"},{"名称":"深红月冕","品阶":"红","出处":"诡秘之主","说明":"绯红奇饰，在斗罗中激发可展开绯红满月领域，大幅增幅遁速自愈并稳固识海防疯魔。","落点":"领域","强度段":[3,4,5],"限制":"属普通高阶领域，不可压制神级领域"},{"名称":"永夜伞","品阶":"红","出处":"一念永恒","说明":"黑光护体灵伞，在斗罗中撑开形成大范围防护结界并吸收能量冲击，群战防御极佳。","落点":"行囊","强度段":[3,4,5],"限制":"防御强度随持者魂力封顶，不挡跨大层次神击"},{"名称":"天地一刀斩（刀意篇）","品阶":"红","出处":"大奉打更人","说明":"蕴无前道韵之武夫刀法，在斗罗中化作高爆发自创绝技，蓄势一刀极擅破防斩阵。","落点":"功法","强度段":[3,4,5],"限制":"挥出后气血魂力骤耗，威力随等效等级封顶"},{"名称":"望穿秋水露","品阶":"金","出处":"斗罗","说明":"冰火仙品，助修瞳术并暴涨精神力点数，可堪破隐匿与幻象破绽，精神系至宝。","落点":"精神力","强度段":[1,2,3,4],"限制":"须静心冥想三日炼化，不越当部精神力上限"},{"名称":"奇茸通天菊","品阶":"金","出处":"斗罗","说明":"冰火中性仙品，食之气运四肢血通八脉，炼成金刚不坏体魄，魂环承压大增。","落点":"天赋能力","强度段":[1,2,3,4],"限制":"不破魂环瓶颈，体魄增幅随当前段合理封顶"},{"名称":"绮罗郁金香","品阶":"金","出处":"斗罗","说明":"冰火华贵仙品，引天地灵气助器武魂或植物武魂良性进化晋品，打破先天局限。","落点":"武魂","强度段":[1,2,3,4],"限制":"满三生只走进化不加第四武魂，至多神级"},{"名称":"冰火炼金身秘泉","品阶":"金","出处":"斗罗","说明":"借烈火杏娇疏与八角玄冰草调和泉力淬体，获冰火双抗与强横肉身底蕴。","落点":"生效状态","强度段":[1,2,3,4],"限制":"须咬牙共御冰火药力，严守当前段位封顶"},{"名称":"八蛛矛（幼态外附骨）","品阶":"金","出处":"斗罗","说明":"极罕见可成长外附魂骨，带剧毒锋芒与吞噬潜质，随主角魂力等级渐次进化。","落点":"魂骨","强度段":[1,2,3,4],"限制":"外附位已占则折为原外附骨淬炼或入行囊"},{"名称":"佛怒唐莲（单枚）","品阶":"金","出处":"斗罗","说明":"唐门机括暗器巅峰，单枚爆发威能足以重创乃至格杀封号斗罗，战略威慑极强。","落点":"行囊","强度段":[3,4,5],"限制":"一次性消耗，无法击穿持神位神祇大层次"},{"名称":"大须弥锤秘传","品阶":"金","出处":"斗罗","说明":"昊天宗至高秘法，将魂环炸裂化纯力爆发，换取短时极大越级威能，破敌绝境。","落点":"功法","强度段":[3,4,5],"限制":"炸环毕立刻陷入魂力枯竭与重虚，不跨大层次"},{"名称":"杀神领域（残印）","品阶":"金","出处":"斗罗","说明":"凝杀戮之都至烈杀气，展开削弱对手属性并增幅己身杀势，随实战血战可进化。","落点":"领域","强度段":[3,4,5],"限制":"属普通天赋领域，不可压制神级领域"},{"名称":"蓝银皇右腿骨","品阶":"金","出处":"斗罗","说明":"十万年生命右腿骨，附凌空飞行与春风吹又生超强断肢自愈双技，续航冠绝同阶。","落点":"魂骨","强度段":[3,4,5],"限制":"右腿位已占则折原骨年限大涨或入行囊"},{"名称":"泰坦巨猿左臂骨","品阶":"金","出处":"斗罗","说明":"十万年力量左臂骨，附泰坦苍穹破与重力泥沼双绝技，控场强攻皆具恐怖爆发。","落点":"魂骨","强度段":[4,5],"限制":"左臂位已占则折原骨年限增三万年或入行囊"},{"名称":"暗金恐爪熊右掌骨","品阶":"金","出处":"斗罗","说明":"罕世强攻右臂掌骨，附暗金恐爪撕裂绝技，锋锐无匹可破坚甲并具成长潜能。","落点":"魂骨","强度段":[2,3,4,5],"限制":"右臂位已占则折原骨年限提升或入行囊"},{"名称":"生灵守望之刃（刻刀）","品阶":"金","出处":"斗罗","说明":"噬灵刻刀融生灵之金所化列榜神刀，大涨魂导核心铭刻与斗铠法阵成率且带生机。","落点":"辅助职业","强度段":[2,3,4,5],"限制":"无噬灵反噬，成器阶位仍受主角当前段位封顶"},{"名称":"极致玄冰髓","品阶":"金","出处":"斗罗","说明":"极北冰极神晶所化寒髓，可令冰系武魂化出极致之冰属性，对普通冰火具强压制。","落点":"武魂","强度段":[2,3,4,5],"限制":"满三生只走进化不加第四武魂，非冰系改入行囊"},{"名称":"乾坤造化丹","品阶":"金","出处":"斗罗","说明":"冰火药灵所炼无上仙丹，令封号斗罗魂力大进并夯实极限底蕴，祛除高阶暗疾。","落点":"魂力等级","强度段":[4,5],"限制":"斗1至斗3凡间封顶99级，绝不直接成神"},{"名称":"天锻神匠手札与沉银锤","品阶":"金","出处":"斗罗","说明":"蕴引雷赋命奥义之锻造秘典与宝锤，大涨锻造造诣，助由宗匠稳步冲击神匠境。","落点":"辅助职业","强度段":[3,4,5],"限制":"成天锻神匠仍须自身魂力与精神力达标"},{"名称":"正运晋阶签","品阶":"金","出处":"斗罗","说明":"令主角一条红阶及以下正面气运词条直接晋阶一阶；若无可晋者则改赠金阶机缘。","落点":"气运","强度段":[1,2,3,4,5],"限制":"严守9条与2彩上限，不改变厄运词条"},{"名称":"万法通明悟道晶","品阶":"金","出处":"斗罗","说明":"深蓝面板任选两项非瓶颈技艺魂技直升一层；无面板折为两门功法熟练度跃升。","落点":"面板","强度段":[1,2,3,4,5],"限制":"严守魂环瓶颈，不可越环强加魂力等级"},{"名称":"鲲鹏宝术（残纹）","品阶":"金","出处":"完美世界","说明":"十凶阴阳极速宝术残篇，在斗罗中化作刚柔双极爆发与遁速秘能，兽身化本命技。","落点":"天赋能力","强度段":[3,4,5],"限制":"威能按主角等效等级封顶，严禁跨大层次"},{"名称":"柳神法（枝芽）","品阶":"金","出处":"完美世界","说明":"蕴枯荣生机之柳神法残韵，在斗罗中化治愈兼缠敌之领域雏形，随主角境界成长。","落点":"领域","强度段":[2,3,4,5],"限制":"属成长型普通领域，不可压制神级领域"},{"名称":"摩云藤（幼株）","品阶":"金","出处":"吞噬星空","说明":"宇宙植物生命幼藤，在斗罗中滴血认主作伴生护体灵植，随投喂灵材渐次成长。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"一生认主唯一，战力永不超越主角当前段位"},{"名称":"古神诀（一星炼体篇）","品阶":"金","出处":"仙逆","说明":"古神正统炼体功法，在斗罗中眉心凝星淬炼肉身气血与自愈力，大增越环承压。","落点":"功法","强度段":[2,3,4,5],"限制":"仅含初期星点篇，修习需海量气血灵材供养"},{"名称":"射神车（封灵态）","品阶":"金","出处":"仙逆","说明":"封雷兽兽魂之古战车，在斗罗中可轰出等同九级定装魂导炮弹之雷击，撼动封号。","落点":"行囊","强度段":[4,5],"限制":"每轰一次须充能三十日，不击穿神王大层次"},{"名称":"玄火鉴","品阶":"金","出处":"诛仙","说明":"焚香谷万火之祖古镜，在斗罗中大幅增幅火系魂技并御极寒，可引纯阳火龙破阵。","落点":"行囊","强度段":[3,4,5],"限制":"威力按主角等效等级封顶，绝不赐予神位"},{"名称":"一剑开天门剑意","品阶":"金","出处":"雪中悍刀行","说明":"封存陆地神仙一缕绝巅剑意，在斗罗中危局可借势挥出惊天一剑，破阵逆转战局。","落点":"生效状态","强度段":[4,5],"限制":"一次性杀招，威力封顶当前大层次不斩神王"},{"名称":"太平刀（封印态）","品阶":"金","出处":"大奉打更人","说明":"监正所赠破法神兵，在斗罗中锋芒可斩裂同阶领域与魂技束缚，随境界渐解封。","落点":"行囊","强度段":[2,3,4,5],"限制":"封印态仅破同段规则，绝不跨大层次斩神"},{"名称":"相思断肠红","品阶":"彩","出处":"斗罗","说明":"仙品之王，须赤诚滴血认主，携身护心脉避奇厄、掩魂兽气息并助脱胎换骨。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"心念不诚则花落拒主；依段封顶不直破瓶颈"},{"名称":"生灵之金（本源块）","品阶":"彩","出处":"斗罗","说明":"罕世生命金属本源，壮大精神之海并滋养绵长生机，随主角境界渐次炼化吸收。","落点":"精神力","强度段":[1,2,3,4,5],"限制":"随当前段位渐解效用，绝不越当前部大层次"},{"名称":"自然之种（永恒树芽）","品阶":"彩","出处":"斗罗","说明":"永恒之树生命幼种，润养气血魂核并亲和天地生命能量，人类魂师与魂兽皆宜。","落点":"天赋能力","强度段":[1,2,3,4,5],"限制":"成长型本源，按当前部封顶绝不赐予神位"},{"名称":"瀚海乾坤罩（认主态）","品阶":"彩","出处":"斗罗","说明":"含隐身、防护与乾坤定神之效，内蕴海神亲和微光，危局护身控敌皆属绝品。","落点":"行囊","强度段":[2,3,4,5],"限制":"按当前段封顶，仅作亲和引路绝不直接赐神位"},{"名称":"黄金龙枪（九重封印）","品阶":"彩","出处":"斗罗","说明":"金龙王本源神枪，刺敌可吞噬能量反哺持者气血，随主角等效等级逐重解封。","落点":"行囊","强度段":[2,3,4,5],"限制":"封印态按当前段封顶，绝不跨大层次吞神"},{"名称":"冰碧帝皇蝎躯干骨","品阶":"彩","出处":"斗罗","说明":"极北凶兽所遗极致之冰躯干骨，附双绝技并大幅增冰系抗压，躯干珍宝之巅。","落点":"魂骨","强度段":[3,4,5],"限制":"躯干位已占则折原躯干骨提年限或入行囊"},{"名称":"神赐魂环（至尊）","品阶":"彩","出处":"斗罗","说明":"依吸收者体魄极限凝出最契合顶格魂环，无视猎杀年限上限且必配极品魂技。","落点":"魂环","强度段":[3,4,5],"限制":"须达十级魂环瓶颈方吸收，不超九普通环上限，未成神绝不赐神级魂环"},{"名称":"龙神核心残鳞","品阶":"彩","出处":"斗罗","说明":"蕴龙神本源威压，助龙类或顶级武魂良性进化晋品；五段神王机缘可引超神进化。","落点":"武魂","强度段":[3,4,5],"限制":"满三生只走进化不加第四武魂；四段及下至多神级"},{"名称":"极冰天域核心（残）","品阶":"彩","出处":"斗罗","说明":"冰神之心残片凝成的寒冰领域，展开冰封压制同阶强敌并极大增幅冰属性威能。","落点":"领域","强度段":[4,5],"限制":"按当前段封顶，四段属凡间绝巅领域不赐神位"},{"名称":"阴阳互补双魂核手札","品阶":"彩","出处":"斗罗","说明":"至高双魂核凝结秘典，修成令魂力生生不息、战力底蕴暴涨，堪比极限绝巅根基。","落点":"功法","强度段":[4,5],"限制":"须封号斗罗以上启修，绝不凭空破百级成神"},{"名称":"三界审判剑意残痕","品阶":"彩","出处":"斗罗","说明":"封存五大神王权杖合铸之一缕剑韵，危局可化绝世破阵杀招，涤荡同阶强敌。","落点":"生效状态","强度段":[4,5],"限制":"仅可激发一次，威力封顶当前大层次不赐神位"},{"名称":"逆命改运金简","品阶":"彩","出处":"斗罗","说明":"令主角一条金阶正运晋阶彩阶，或大幅压制一条厄运；已满2彩则改赠金阶机缘。","落点":"气运","强度段":[1,2,3,4,5],"限制":"严守9条与2彩上限，绝档死劫仍须亲付代价化解"},{"名称":"焚诀","品阶":"彩","出处":"斗破苍穹","说明":"成长型奇功，在斗罗中初阶仅微增火魂力，吞噬火系奇珍可逐阶进化，潜力无穷。","落点":"功法","强度段":[1,2,3,4,5],"限制":"须循序吞炼火系奇珍，严守当部上限与魂环瓶颈"},{"名称":"掌天瓶","品阶":"彩","出处":"凡人修仙传","说明":"凝月华生绿液的神秘小瓶，在斗罗中可催熟仙草灵药，极大缓解奇珍匮乏之困。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"所催药龄随当前段位封顶，绝不催生超阶神药"},{"名称":"九秘·者字秘（残印）","品阶":"彩","出处":"遮天","说明":"极尽疗伤古秘，在斗罗中耗魂力可急速愈合重伤断骨，随主角境界渐解奥义。","落点":"天赋能力","强度段":[2,3,4,5],"限制":"重创愈合极耗魂力，不能令已死复生或跨大层次"},{"名称":"原始真解（神引篇）","品阶":"彩","出处":"完美世界","说明":"万法符文初篇，在斗罗中深蓝面板多项领悟与技艺齐进；无面板折为功法洞察大涨。","落点":"面板","强度段":[1,2,3,4,5],"限制":"仅含神引初篇，不破魂环瓶颈且不赐神位"},{"名称":"神秘石符（祖石）","品阶":"彩","出处":"武动乾坤","说明":"内藏演武静室与灵液提纯之能，在斗罗中助推演魂技、滋养识海并渐次解封。","落点":"行囊","强度段":[1,2,3,4],"限制":"仅作演武与提纯辅器，严守当部大层次上限"},{"名称":"天逆珠（五行初封）","品阶":"彩","出处":"仙逆","说明":"聚五行灵气与闭关静室秘宝，在斗罗中低段提纯魂力并微调修炼节奏，随境解封。","落点":"行囊","强度段":[1,2,3,4,5],"限制":"时间流速与威能随段位封顶，绝不破瓶颈成神"},{"名称":"源堡灰雾碎片","品阶":"彩","出处":"诡秘之主","说明":"灵界奇诡庇护印记，在斗罗中隔绝外敌窥伺、抵御精神侵蚀并稳固精神之海。","落点":"精神力","强度段":[2,3,4,5],"限制":"庇护强度随精神力境界解封，不涉神位与攻伐"},{"名称":"龟纹锅","品阶":"彩","出处":"一念永恒","说明":"奇异炼灵黑锅，在斗罗中可将兵刃、魂导器或斗铠部件逐次炼灵提质，妙用无穷。","落点":"辅助职业","强度段":[1,2,3,4],"限制":"炼灵次数与成器上限随主角当前段位严格封顶"},{"名称":"一乐拉面·大盛叉烧碗","品阶":"白","出处":"火影忍者","类别":"丹药饮食","落点":"行囊","说明":"木叶老店秘熬豚骨拉面，温养脾胃并舒缓实战后的精神紧绷与魂力疲乏。"},{"名称":"木叶制式手里剑忍具包","品阶":"白","出处":"火影忍者","类别":"器物","落点":"行囊","说明":"精锻黑铁四角手里剑与钢丝组，可灌注微弱魂力投掷牵制敌方走位。"},{"名称":"秋道秘制兵粮丸·小袋","品阶":"白","出处":"火影忍者","类别":"丹药饮食","落点":"行囊","说明":"糅合药草与谷物精粉的忍界干粮，服下后平缓填补三成日常消耗魂力。"},{"名称":"起爆符·朱砂封印成沓","品阶":"白","出处":"火影忍者","类别":"秘卷图纸","落点":"行囊","说明":"封存火行暴烈能量的符纸，以魂力引燃可炸开相当于大魂师一击的火浪。"},{"名称":"木叶清凉薄荷醒神膏","品阶":"白","出处":"火影忍者","类别":"丹药饮食","落点":"行囊","说明":"医疗班常备草本药膏，涂抹太阳穴可驱散低阶精神幻象与冥想困倦。"},{"名称":"查克拉踩水凝足心得","品阶":"白","出处":"火影忍者","类别":"修行记忆","落点":"功法","说明":"下忍爬树踩水的控能窍门，折算为足底魂力精密吸附与水面疾行技巧。"},{"名称":"三色丸子·红豆茶歇串","品阶":"白","出处":"火影忍者","类别":"丹药饮食","落点":"生效状态","说明":"甜糯糯米丸配清苦绿茶，食后令心神澄明，小幅加快冥想入定速度。"},{"名称":"忍猫肉球情报拓印笺","品阶":"白","出处":"火影忍者","类别":"奇物","落点":"行囊","说明":"空区忍猫留下的气味追踪纸，滴入目标气息可辅助辨识百丈内行踪。"},{"名称":"火之国银两兑换银票","品阶":"白","出处":"火影忍者","类别":"器物","落点":"钱包","说明":"忍界大名府流通银票，经规则折算为斗罗大陆金魂币以供日常采买。"},{"名称":"烟雾弹·紫障遮影丸","品阶":"白","出处":"火影忍者","类别":"器物","落点":"行囊","说明":"掷地迸发浓密紫烟并混有刺鼻胡椒粉，短暂遮蔽视线与浅层气息感知。"},{"名称":"阿斯玛·飞燕查克拉刃","品阶":"黄","出处":"火影忍者","类别":"器物","落点":"行囊","说明":"特殊导能金属打造的指虎短刃，注入魂力可延伸半尺锋锐风芒破甲。"},{"名称":"瞬身术·落叶残影秘传","品阶":"黄","出处":"火影忍者","类别":"功法","落点":"功法","说明":"足底瞬间爆发魂力的短距高速挪移法，借落叶遮眼拉开或欺近身位。"},{"名称":"雾隐无声杀人术残忆","品阶":"黄","出处":"火影忍者","类别":"修行记忆","落点":"天赋能力","说明":"再不斩于浓雾中听声辨位、收敛杀气的暗杀经验，提升夜战敛息水准。"},{"名称":"妙木山虫食清露小瓮","品阶":"黄","出处":"火影忍者","类别":"天材地宝","落点":"行囊","说明":"蛤蟆秘境采集的晨露草汁，饮用可洗涤经脉杂气并微幅温润精神之海。"},{"名称":"傀儡机关·乌鸦暗器匣","品阶":"黄","出处":"火影忍者","类别":"器物","落点":"辅助职业","说明":"砂隐赤砂一脉的基础机巧图解与关节件，可拆解融入机括类暗器锻造。"},{"名称":"日向柔拳·点穴截脉篇","品阶":"黄","出处":"火影忍者","类别":"功法","落点":"功法","说明":"掌指吐露细缕魂力震荡敌方经脉节点的近战掌法，迟滞对手魂技运转。"},{"名称":"四紫炎阵·联结阵旗卷","品阶":"黄","出处":"火影忍者","类别":"秘卷图纸","落点":"行囊","说明":"刻有火紫色结界术式的四枚阵钉，插地激发可隔绝内外魂力冲击片刻。"},{"名称":"纲手·怪力精密蓄发诀","品阶":"黄","出处":"火影忍者","类别":"修行记忆","落点":"功法","说明":"将全身魂力压缩于拳脚一点轰然释放的发力技巧，显著拔高重击破坏力。"},{"名称":"通灵契约卷·忍犬嗅迹","品阶":"黄","出处":"火影忍者","类别":"奇物","落点":"其他","说明":"帕克一族的临时气味协查印记，激发后凝聚灵犬虚影辅助搜寻失物线索。"},{"名称":"白·魔镜冰晶折光残卷","品阶":"黄","出处":"火影忍者","类别":"秘卷图纸","落点":"行囊","说明":"水与风交织凝镜的控能手札，研读可提升冰水类武魂的折射变向灵巧度。"},{"名称":"飞雷神苦无·术式铭刻枚","品阶":"紫","出处":"火影忍者","类别":"法宝","落点":"行囊","说明":"柄部铭刻波风水门空间道标的三叉苦无，可感应百丈内道标作短距闪现。"},{"名称":"螺旋丸·无印乱旋转凝诀","品阶":"紫","出处":"火影忍者","类别":"功法","落点":"功法","说明":"掌心高速无序压缩魂力成球的战技，贴身轰击可产生螺旋撕扯暗劲。"},{"名称":"斩首大刀·汲铁自愈重刃","品阶":"紫","出处":"火影忍者","类别":"法宝","落点":"行囊","说明":"雾隐七刀之一，刃口崩裂后可汲取战场血气与铁质微粒缓慢弥合缺口。"},{"名称":"三勾玉写轮眼·洞察精粹","品阶":"紫","出处":"火影忍者","类别":"血脉精粹","落点":"精神力","说明":"宇智波一族成熟瞳力凝华，融汇双眸可强化动态视力并预判敌方起手轨迹。"},{"名称":"千鸟·雷切突刺战忆","品阶":"紫","出处":"火影忍者","类别":"修行记忆","落点":"功法","说明":"卡卡西将雷霆凝于掌心极速直线突刺的实战记忆，增幅雷系与敏攻穿透力。"},{"名称":"秋道三色秘药·蝶化金丹","品阶":"紫","出处":"火影忍者","类别":"丹药饮食","落点":"行囊","说明":"菠菜、咖喱、辣椒三丸合一的秘药，燃尽气血脂肪令魂力短期暴涨一截。"},{"名称":"尸鬼封尽·灵魂束缚残拓","品阶":"紫","出处":"火影忍者","类别":"秘卷图纸","落点":"精神力","说明":"漩涡一族封印学残篇，化作精神锁链秘术以压制敌方武魂真身与灵魂躁动。"},{"名称":"我爱罗·砂之绝对防御印","品阶":"紫","出处":"火影忍者","类别":"奇物","落点":"生效状态","说明":"蕴含母爱守护执念的灵砂护身印，遇袭时自动涌出细密黄砂替身卸力。"},{"名称":"湿骨林蛞蝓分裂疗愈息","品阶":"紫","出处":"火影忍者","类别":"天材地宝","落点":"辅助职业","说明":"仙家蛞蝓蜕下的莹白粘液精粹，融入治疗系魂技可分摊伤势并加速愈合。"},{"名称":"鬼鲛·鲛肌噬能鳞片甲","品阶":"紫","出处":"火影忍者","类别":"法宝","落点":"行囊","说明":"取大刀鲛肌脱落活鳞编织的护腕，格挡魂技时可啃食一缕逸散魂力反哺自身。"},{"名称":"八门遁甲·惊门气血真解","品阶":"红","出处":"火影忍者","类别":"功法","落点":"功法","说明":"迈特凯冲破经脉限界、蒸腾苍蓝汗气的体术奥义，大幅解放肉身爆发极速。"},{"名称":"千手柱间·木遁生机细胞","品阶":"红","出处":"火影忍者","类别":"血脉精粹","落点":"魂骨","说明":"阿修罗查克拉温养的常青木质活性因子，淬炼躯干骨骼并赋予强悍气血自愈。"},{"名称":"宇智波鼬·月读精神构筑忆","品阶":"红","出处":"火影忍者","类别":"修行记忆","落点":"精神力","说明":"瞬息拉长感官错觉的高阶幻术造诣记忆，大幅拔升精神冲击与幻境编织水准。"},{"名称":"妙木山自然仙术·蛙组手卷","品阶":"红","出处":"火影忍者","类别":"秘卷图纸","落点":"行囊","说明":"引纳天地游离元气调和自身魂力的仙家图卷，令拳脚附带无形气场延展打击。"},{"名称":"猿飞·金刚如意棒器魂胚","品阶":"红","出处":"火影忍者","类别":"法宝","落点":"武魂","说明":"坚若金刚且能随心伸缩粗细的战棍器魂，可融入棍棒或器武魂增幅刚猛韧性。"},{"名称":"尘遁·原界剥离分子残悟","品阶":"红","出处":"火影忍者","类别":"修行记忆","落点":"天赋能力","说明":"大野木融汇风火土三性粉碎物质的限界感悟，强化多属性融合魂技瓦解力。"},{"名称":"阴封印·百豪之术额印谱","品阶":"红","出处":"火影忍者","类别":"秘卷图纸","落点":"天赋能力","说明":"日常将闲置魂力点滴储于眉心菱印，危急时解开印记倾泻澎湃魂力与再生力。"},{"名称":"雷影·雷遁查克拉活化铠","品阶":"红","出处":"火影忍者","类别":"功法","落点":"生效状态","说明":"以狂暴雷霆包裹周身刺激神经反射的炼体战法，兼具高额移速与雷电麻痹护体。"},{"名称":"万花筒·须佐能乎肋骨凝印","品阶":"金","出处":"火影忍者","类别":"血脉精粹","落点":"武魂","说明":"极致瞳力具现半身战神虚影的血脉源印，危急时在体表撑起森然灵力骨铠御敌。"},{"名称":"波风水门·飞雷神二段战忆","品阶":"金","出处":"火影忍者","类别":"修行记忆","落点":"天赋能力","说明":"金色闪光于电光石火间投掷变向、瞬身斩首的巅峰空间战技记忆，大增身法灵觉。"},{"名称":"宇智波斑·破军体术无双忆","品阶":"金","出处":"火影忍者","类别":"修行记忆","落点":"功法","说明":"斑独步忍界群战突围的武道节奏、借力卸力与压迫气势，融会贯通近战搏杀技艺。"},{"名称":"宇智波团扇·焰返神木宝扇","品阶":"金","出处":"火影忍者","类别":"法宝","落点":"行囊","说明":"神树枝干雕琢的勾玉古扇，格挡敌方能量魂技时可将其转化成炽烈暴风反弹。"},{"名称":"十拳剑·酒刈太刀封印葫","品阶":"金","出处":"火影忍者","类别":"法宝","落点":"行囊","说明":"寄宿封印灵液的草薙神剑分支，液态剑锋刺中目标可短暂禁锢其魂技与神念运转。"},{"名称":"九喇嘛·阳属性尾兽本源息","品阶":"金","出处":"火影忍者","类别":"天材地宝","落点":"魂环","说明":"九尾狐温驯纯粹的赤金生命源气，可淬炼魂环年限韧性并赋予蓬勃生机气场。"},{"名称":"六道求道玉·阴阳五行残丸","品阶":"彩","出处":"火影忍者","类别":"法宝","落点":"领域","说明":"森罗万象之力凝成的黑曜浮球，环绕周身演化攻防一体的小型五行泯灭力场。"},{"名称":"轮回眼·天手力空间源髓","品阶":"彩","出处":"火影忍者","类别":"血脉精粹","落点":"天赋能力","说明":"仙人眼高阶空间置换本源，视野内可将自身与指定器物瞬间互换位置以逆转战局。"},{"名称":"神树查克拉果实·初源凝露","品阶":"彩","出处":"火影忍者","类别":"天材地宝","落点":"武魂","说明":"星球灵脉万年凝结的一滴神树源浆，深度洗礼武魂本源品质并拓宽经脉魂海。"},{"名称":"千手柱间·真数千手慈悲境","品阶":"彩","出处":"火影忍者","类别":"修行记忆","落点":"领域","说明":"忍者之神俯瞰众生、千臂叠掌镇压山河的至高武道意境，助推自创领域蜕变升华。"},{"名称":"义魂丸·恰比兔糖果罐","品阶":"白","出处":"死神","类别":"奇物","落点":"行囊","说明":"浦原商店售卖的灵魂糖丸，含服后滋养浅层精神疲惫并令心绪轻快活泼。"},{"名称":"死霸装·静灵廷灵子内衬","品阶":"白","出处":"死神","类别":"器物","落点":"行囊","说明":"真央灵术院制式黑衣内衬，贴身穿着可微幅顺畅体表魂力流转并防尘耐刮。"},{"名称":"传令神机·地狱蝶信笺","品阶":"白","出处":"死神","类别":"奇物","落点":"行囊","说明":"折纸与灵子封存的漆黑灵蝶，注入神念可向百里内熟识同伴传递简短讯息。"},{"名称":"四番队止血回道药膏","品阶":"白","出处":"死神","类别":"丹药饮食","落点":"行囊","说明":"综合救护诘所调配的翠绿灵药膏，外敷皮肉刀伤可迅速收口止血并消减灼痛。"},{"名称":"浅打·无名锻魂白鞘刀","品阶":"白","出处":"死神","类别":"器物","落点":"行囊","说明":"未曾觉醒真名的制式灵子长刀，刀身通透易导魂力，适合初阶剑道磨砺。"},{"名称":"流魂街甘露烤红薯干","品阶":"白","出处":"死神","类别":"丹药饮食","落点":"行囊","说明":"饱含纯净灵子土壤种出的甜糯薯干，嚼食可温和补充旅途体力与微末魂力。"},{"名称":"破道之四·白雷指诀笺","品阶":"白","出处":"死神","类别":"秘卷图纸","落点":"行囊","说明":"鬼道入门图谱，教导将魂力聚于指尖射出一道凝练白芒远距点刺目标。"},{"名称":"灭却师银筒·微灵子管","品阶":"白","出处":"死神","类别":"器物","落点":"行囊","说明":"封存浓缩游离灵子的细银管，捏碎后借灵子震荡织成一道半丈宽阻拦光网。"},{"名称":"草鹿区特酿清冽灵米酒","品阶":"白","出处":"死神","类别":"丹药饮食","落点":"生效状态","说明":"静灵廷酒馆烈酿，饮下一盏令气血微沸、胆魄昂扬，小幅抵御阴寒气息侵袭。"},{"名称":"静灵廷通行净灵银章","品阶":"白","出处":"死神","类别":"器物","落点":"钱包","说明":"尸魂界贵族赏赐的纯银纹章，经规则折算为斗罗大陆通用金魂币补贴行囊。"},{"名称":"瞬步·四枫院轻身步谱","品阶":"黄","出处":"死神","类别":"功法","落点":"功法","说明":"以极少步伐迈出远距残影的灵子步法，显著提升敏攻闪避与切入后排效率。"},{"名称":"缚道之六十一·六杖光牢卷","品阶":"黄","出处":"死神","类别":"秘卷图纸","落点":"行囊","说明":"舍弃咏唱亦可激发的六片金色光刃束缚术，从腰际锁死目标双臂与身形腾挪。"},{"名称":"蛇尾丸·蛇腹连刃剑匣","品阶":"黄","出处":"死神","类别":"法宝","落点":"行囊","说明":"恋次始解形态仿制连节重刃，以魂力牵引钢索可如鞭如刀作中距横扫抽击。"},{"名称":"灰猫·散雾旋刃控诀","品阶":"黄","出处":"死神","类别":"修行记忆","落点":"功法","说明":"松本乱菊将刀锋化作烟灰微粒借风切割的控刃技巧，启发散射类魂技微操。"},{"名称":"十二番队超人药·稀释滴","品阶":"黄","出处":"死神","类别":"丹药饮食","落点":"行囊","说明":"涅茧利改良的安全稀释版感官药剂，滴入眼耳可在一刻钟内倍增慢动作捕捉力。"},{"名称":"侘助·倍重钩刃短铁","品阶":"黄","出处":"死神","类别":"法宝","落点":"行囊","说明":"吉良伊鹤始解特性折算的奇异弯钩铁器，每次与敌兵刃交击令对方手感渐沉。"},{"名称":"穿界门·定界拘流护符","品阶":"黄","出处":"死神","类别":"奇物","落点":"行囊","说明":"刻有断界拘流稳固纹路的木牌，身处混乱空间裂隙或重力沼泽时稳固自身重心。"},{"名称":"灭却十字·灵弓凝弦戒","品阶":"黄","出处":"死神","类别":"器物","落点":"辅助职业","说明":"石田一族聚拢外界游离能量化箭的银戒，供远程魂师借鉴凝气成矢的省力结构。"},{"名称":"卯之花烈·温润回道手札","品阶":"黄","出处":"死神","类别":"秘卷图纸","落点":"辅助职业","说明":"详述先排异种残余魂力、再续接生机的医道笔录，显著精进治疗类魂技效率。"},{"名称":"风死·双镰锁链凶战忆","品阶":"黄","出处":"死神","类别":"修行记忆","落点":"功法","说明":"桧佐木修兵对畏惧死亡与双刃回旋锁链的领悟，提升险境反击韧性与链刃准度。"},{"名称":"袖白雪·初舞月白霜华刃","品阶":"紫","出处":"死神","类别":"法宝","落点":"行囊","说明":"纯白秀美的冰雪系名刀，挥斩间划地成霜圈，冻结踏入圈内敌人的足底与下盘。"},{"名称":"千本樱·散落樱瓣剑意忆","品阶":"紫","出处":"死神","类别":"修行记忆","落点":"武魂","说明":"朽木白哉将剑芒拆解为千百细刃借光折射围剿的剑意，赋能器武魂群攻微操。"},{"名称":"破面钢皮·铁壁灵子骨髓","品阶":"紫","出处":"死神","类别":"血脉精粹","落点":"魂骨","说明":"十刃阶层高密度灵子硬化体表的血脉精粹，淬炼四肢骨骼并提升裸身抗斩击力。"},{"名称":"瞬哄·雷神战形背印诀","品阶":"紫","出处":"死神","类别":"功法","落点":"功法","说明":"夜一融汇白打体术与狂暴鬼道于肩背炸裂的战法，令近身拳脚兼具高速与爆破劲。"},{"名称":"天锁斩月·月牙天冲剑卷","品阶":"紫","出处":"死神","类别":"秘卷图纸","落点":"行囊","说明":"将高浓度魂力压入刃锋劈出漆黑新月斩波的刚猛剑诀，远近皆具凌厉破防之威。"},{"名称":"虚闪·王虚赤黑凝光晶","品阶":"紫","出处":"死神","类别":"天材地宝","落点":"行囊","说明":"大虚本源凝结的暗红灵晶，捏碎可向前方倾泻一道狂暴浓缩的纯能量轰击光束。"},{"名称":"斩月大叔·雨夜止血战意","品阶":"紫","出处":"死神","类别":"修行记忆","落点":"精神力","说明":"克服内心迷惘、与自身力量并肩而战的灵魂共鸣体悟，大幅强化武魂亲和与心志。"},{"名称":"义骸技术·灵子潜匿斗篷","品阶":"紫","出处":"死神","类别":"奇物","落点":"行囊","说明":"浦原喜助编织的遮断灵压披风，披上后在非战斗态可隐匿魂环气息与魂力波动。"},{"名称":"神枪·百段极速刺击残痕","品阶":"紫","出处":"死神","类别":"修行记忆","落点":"天赋能力","说明":"市丸银于谈笑间冷血出刀、瞬息伸缩致命一刺的节奏精髓，强化突刺类魂技隐蔽性。"},{"名称":"冰轮丸·千年冰龙魄晶","品阶":"红","出处":"死神","类别":"天材地宝","落点":"武魂","说明":"尸魂界最强冰雪系刀魂凝结的寒髓，融入武魂可召唤霜龙气象并牵引天象降雪助战。"},{"名称":"更木剑八·野晒双手剑道忆","品阶":"红","出处":"死神","类别":"修行记忆","落点":"功法","说明":"撕裂繁复技巧、纯粹以双手握刀劈碎阻碍的狂野战意与重剑发力法，无视浅层护盾。"},{"名称":"黑棺·九十号重曲界秘卷","品阶":"红","出处":"死神","类别":"秘卷图纸","落点":"领域","说明":"高阶鬼道漆黑方盒结界图谱，以磅礴精神力构筑重力黑匣压制并切割匣内强敌。"},{"名称":"乌尔奇奥拉·黑翼超速再生髓","品阶":"红","出处":"死神","类别":"血脉精粹","落点":"魂骨","说明":"二段归刃蝠翼破面的翠绿再生血髓，化作背部外附骨源质，大幅增进外伤愈合与滑翔。"},{"名称":"花天狂骨·崭鬼童戏域印","品阶":"红","出处":"死神","类别":"法宝","落点":"领域","说明":"京乐春水双刀规则投影印记，展开局部博弈力场，登高或择色交锋时顺势增幅斩击。"},{"名称":"灭却师完圣体·灵子圣翼羽","品阶":"红","出处":"死神","类别":"天材地宝","落点":"生效状态","说明":"纯血灭却师凝聚的光之羽翼结晶，激活后强制鲸吞周遭天地元气补满干涸魂力池。"},{"名称":"卯之花八千流·皆尽血刃意","品阶":"红","出处":"死神","类别":"修行记忆","落点":"精神力","说明":"初代剑八历经千战沉淀的极致杀伐剑心与医杀一体洞察，精准看破对手气息转换节点。"},{"名称":"王键·灵王宫零番离殿骨片","品阶":"红","出处":"死神","类别":"奇物","落点":"魂骨","说明":"浸染高维灵脉气息的温润白玉骨片，融入魂骨可拓宽魂力压缩密度与高空威压抗性。"},{"名称":"流刃若火·封印浅打残胚","品阶":"金","出处":"死神","类别":"法宝","落点":"武魂","说明":"封存炎热系至古剑魄的焦黑刀胚，共鸣武魂后令火芒凝练如阳炎，焚灼敌方护体罡气。"},{"名称":"镜花水月·五感错位水镜印","品阶":"金","出处":"死神","类别":"法宝","落点":"精神力","说明":"蓝染惣右介催眠雾光凝成的虚幻镜印，对视出招瞬间可偏转敌方半息五感落点判断。"},{"名称":"零番队·二枚屋王悦锻刀忆","品阶":"金","出处":"死神","类别":"修行记忆","落点":"辅助职业","说明":"刀神千锤百炼倾听器魂呼吸的无上锻造记忆，大幅拔升锻造师与器武魂塑形造诣。"},{"名称":"麒麟寺·白骨地狱温泉神水","品阶":"金","出处":"死神","类别":"天材地宝","落点":"魂力等级","说明":"零番离殿排淤换血的秘泉宝液，沐浴吸收可洗尽暗伤沉疴并夯实当前魂力晋升瓶颈。"},{"名称":"白帝剑·朽木终景凝翼卷","品阶":"金","出处":"死神","类别":"秘卷图纸","落点":"行囊","说明":"摒弃漫天繁花、将全部剑意凝成耀白双翼一剑决胜的极意剑谱，赋予决死单体爆发。"},{"名称":"崩玉·休眠心愿共鸣微核","品阶":"彩","出处":"死神","类别":"奇物","落点":"武魂","说明":"沉睡态的蓝紫多面体结晶微核，感应宿主执着求强之心，在生死磨砺后微幅催化武魂进化。"},{"名称":"山本元柳斋·残火太刀战忆","品阶":"彩","出处":"死神","类别":"修行记忆","落点":"领域","说明":"总队长将漫天烈焰尽数敛入刀锋一点的至高控火境界，助火系或器武魂演化焚烬领域。"},{"名称":"兵主部一兵卫·真名墨砚宝毫","品阶":"彩","出处":"死神","类别":"法宝","落点":"行囊","说明":"眼和尚沾染命名玄机的古朴毛笔，挥毫落墨可短暂削弱被墨迹命中器物的三分灵性锋芒。"},{"名称":"斩月与白一护·死虚同源真髓","品阶":"彩","出处":"死神","类别":"血脉精粹","落点":"天赋能力","说明":"纯粹守护剑心与狂野本能完美交融的阴阳双生源质，赋予双形态魂力切换与逆境韧性。"},{"名称":"水水肉·七水之都熏烤腿","品阶":"白","出处":"海贼王","类别":"丹药饮食","落点":"行囊","说明":"肥美多汁的巨兽带骨烤肉，大口咀嚼可快速填补饥饿并恢复长途奔袭损耗的气力。"},{"名称":"记录指针·伟大航路腕表","品阶":"白","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"玻璃球内悬磁针的航海奇物，折算为锁定秘境磁场与魂兽聚居地灵脉方位的指南针。"},{"名称":"悬赏令草帽行囊零钱袋","品阶":"白","出处":"海贼王","类别":"器物","落点":"钱包","说明":"东海商船流通的沉甸甸贝利铜银币袋，经规则自动折算为斗罗大陆金魂币。"},{"名称":"空岛音贝·留声海螺壳","品阶":"白","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"白白海特产旋纹贝壳，按下螺尖可完整录存并重放一段话语或音波类魂技余韵。"},{"名称":"乌索普特制辣星弹丸袋","品阶":"白","出处":"海贼王","类别":"器物","落点":"行囊","说明":"浓缩魔鬼辣椒汁的脆皮弹丸，弹弓击碎可令对手涕泪横流、中断蓄力吟唱一息。"},{"名称":"可可亚西村蜜橘鲜酿饮","品阶":"白","出处":"海贼王","类别":"丹药饮食","落点":"生效状态","说明":"娜美故乡阳光蜜橘榨取的清甜果饮，祛除瘴气湿毒并令航海或远行疲惫一扫而空。"},{"名称":"山治·红脚踢技热身操","品阶":"白","出处":"海贼王","类别":"修行记忆","落点":"功法","说明":"海上餐厅护手用腿的基础倒立旋转踢法，强化下肢柔韧度与连续横扫出腿连贯性。"},{"名称":"风贝·空岛储风白螺","品阶":"白","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"封存清新上升海风的扁圆贝壳，轻按可喷出柔劲气流助推滑翔、扬帆或吹散毒雾。"},{"名称":"乔巴配制樱花退热药散","品阶":"白","出处":"海贼王","类别":"丹药饮食","落点":"行囊","说明":"磁鼓岛医道调和的粉白药散，温水送服可平复风寒高热与越阶吸收魂环后的轻微虚火。"},{"名称":"生命卡·不灭牵引纸片","品阶":"白","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"水火不侵的奇异白纸，掺入同伴一缕指甲气息后撕开互持，纸尖会缓缓指向彼此方位。"},{"名称":"海军六式·剃之十踏步谱","品阶":"黄","出处":"海贼王","类别":"功法","落点":"功法","说明":"刹那间连续踏地十余次爆发反冲极速的体术秘谱，适合强攻与敏攻魂师短距突进。"},{"名称":"海军六式·月步踏空诀","品阶":"黄","出处":"海贼王","类别":"功法","落点":"功法","说明":"在半空迅猛蹬击压缩空气借力滞空的身法，令未达魂圣修为者亦能短暂踏空周旋。"},{"名称":"冲击贝·反震掌心绑带","品阶":"黄","出处":"海贼王","类别":"法宝","落点":"行囊","说明":"空岛战鬼常用的吸能螺贝绑带，贴合掌心承受一次钝击后可将其动能贴身轰回敌胸。"},{"名称":"雪走·黑漆太刀良快刀","品阶":"黄","出处":"海贼王","类别":"法宝","落点":"行囊","说明":"罗格镇刀铺镇店轻盈名刀，刀身重心极佳，挥砍轻灵省力且导引风刃魂力格外顺畅。"},{"名称":"天候棒·冷热气泡机关杖","品阶":"黄","出处":"海贼王","类别":"器物","落点":"辅助职业","说明":"融汇空岛贝改造的三节蓝色长杖，摇晃可吐出冷热微泡在数丈内制造迷雾或小股雷云。"},{"名称":"蓝波球·三分钟变形糖丸","品阶":"黄","出处":"海贼王","类别":"丹药饮食","落点":"行囊","说明":"扰乱兽系波长潜能的金黄糖球，兽武魂魂师服下可在一刻钟内临时强化扑击或厚毛防御。"},{"名称":"宾克斯美酒·伙伴合唱乐谱","品阶":"黄","出处":"海贼王","类别":"秘卷图纸","落点":"辅助职业","说明":"布鲁克手抄的欢快航海琴谱，音律系魂师弹奏可振奋全队士气并驱散阴森恐惧负面状态。"},{"名称":"海楼石微粒·锁魂细链护腕","品阶":"黄","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"镶嵌微量海楼石碎砂的精钢锁链，缠绕目标手腕可令其体表魂力流转滞涩如陷海水。"},{"名称":"山治·深海空运海鲜烩饭","品阶":"黄","出处":"海贼王","类别":"丹药饮食","落点":"生效状态","说明":"精选深海鱼虾焖制的黄金烩饭，食后通体暖洋洋，半日内气血恢复与抗寒能力双双上扬。"},{"名称":"铁块·刚体气血凝练篇","品阶":"黄","出处":"海贼王","类别":"功法","落点":"功法","说明":"瞬间绷紧全身肌肉如精铁铸造的防御体术，硬抗同阶刀剑劈砍与中低阶冲击魂技。"},{"名称":"秋水·黑刀大快刀二十一工","品阶":"紫","出处":"海贼王","类别":"法宝","落点":"行囊","说明":"和之国剑豪龙马佩刀，黑紫乱刃重若千钧，劈出的剑气凝练厚重且极难崩口折断。"},{"名称":"武装色霸气·硬化黑铠悟","品阶":"紫","出处":"海贼王","类别":"修行记忆","落点":"功法","说明":"雷利传授的无形气魄硬化法门，将精神意志与气血覆于拳刃，有效克制虚化与元素态敌手。"},{"名称":"见闻色霸气·气息倾听感","品阶":"紫","出处":"海贼王","类别":"修行记忆","落点":"精神力","说明":"闭目感知四周生灵杀意、情绪起伏与攻击落点的心眼训练感悟，显著提升闪避先机。"},{"名称":"鱼人空手道·唐草瓦正拳谱","品阶":"紫","出处":"海贼王","类别":"功法","落点":"功法","说明":"甚平一脉借拳风震荡大气与敌体内水分的刚猛拳法，隔山打牛造成沉闷内腑震荡。"},{"名称":"恶魔风脚·炽炎回旋踢忆","品阶":"紫","出处":"海贼王","类别":"修行记忆","落点":"功法","说明":"高速旋转摩擦结合炽烈战意点燃小腿的火焰腿技，踢击附带穿透护甲的灼热焦痕。"},{"名称":"弗兰奇·宝树亚当木工图集","品阶":"紫","出处":"海贼王","类别":"秘卷图纸","落点":"辅助职业","说明":"船匠一脉利用韧木与可乐风压动力打造重装护盾的工程蓝图，启发魂导盾甲与载具制作。"},{"名称":"烧烧果实·阳炎余烬精粹","品阶":"紫","出处":"海贼王","类别":"天材地宝","落点":"武魂","说明":"螺旋纹赤橙果肉析出的一缕纯粹橘炎源火，融入火系或器武魂可增幅火焰灵动性与抗火度。"},{"名称":"月光莫利亚·影箱替身剪","品阶":"紫","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"幽灵岛奇异黑铁长剪，剪下自身地面影子凝成一道漆黑影偶，可在十丈内协防挡刀一次。"},{"名称":"罗·手术空间屠宰场手札","品阶":"紫","出处":"海贼王","类别":"秘卷图纸","落点":"辅助职业","说明":"以圆球力场精准剥离病灶毒刺而不伤肌理的外科控能笔记，大幅提升精细解毒与拔除暗器水准。"},{"名称":"海王类炙烤龙骨精髓汤","品阶":"紫","出处":"海贼王","类别":"丹药饮食","落点":"魂骨","说明":"无风带巨型海王类脊髓慢炖三昼夜的浓白宝汤，滋补全身骨骼密度并微幅温养魂骨契合度。"},{"名称":"阎魔·炼狱吸魂名刀","品阶":"红","出处":"海贼王","类别":"法宝","落点":"行囊","说明":"曾斩伤四皇凯多的紫鞘名刀，挥刀时强行鲸吞持刀者魂力化作撕裂大地的磅礴紫黑剑罡。"},{"名称":"霸王色霸气·威压震慑源魄","品阶":"红","出处":"海贼王","类别":"血脉精粹","落点":"精神力","说明":"百万人中无一的王者气魄结晶，融入精神之海可释放无形皇者威压，震慑低阶敌群心神。"},{"名称":"流樱·内部破坏气劲真传","品阶":"红","出处":"海贼王","类别":"修行记忆","落点":"功法","说明":"和之国高阶外放气劲法门，将魂力隔空注入敌方坚甲或鳞片内部引爆，专克重装防御系。"},{"名称":"卡塔库栗·预见未来片刻忆","品阶":"红","出处":"海贼王","类别":"修行记忆","落点":"精神力","说明":"将见闻色锤炼至极境、提前窥见一息后招式走向的实战直觉记忆，赋予惊险毫厘闪避。"},{"名称":"马尔科·不死鸟苍炎羽髓","品阶":"红","出处":"海贼王","类别":"天材地宝","落点":"生效状态","说明":"幻兽种青金再生之炎凝结的翎羽，佩戴胸前在重创时燃起温润苍炎抚平伤口却不灼伤外物。"},{"名称":"震震果实·大气裂纹球晶","品阶":"红","出处":"海贼王","类别":"天材地宝","落点":"天赋能力","说明":"封存白胡子一拳震碎大气余波的透明晶球，炼化后令重击魂技附带高频空间震荡波纹。"},{"名称":"冥王战舰·主炮聚能残图","品阶":"红","出处":"海贼王","类别":"秘卷图纸","落点":"辅助职业","说明":"古代兵器遗留的局部能量导流与重甲铆接残卷，可作高阶定装魂导器研发的核心结构参考。"},{"名称":"凯多·青龙雷鸣八卦战魄","品阶":"红","出处":"海贼王","类别":"血脉精粹","落点":"魂骨","说明":"百兽之王强横龙鳞体魄与缠绕黑雷重击的狂暴血气，淬炼躯干与右臂骨之抗揍与爆发力。"},{"名称":"无上大快刀·夜之黑十字刃","品阶":"金","出处":"海贼王","类别":"法宝","落点":"行囊","说明":"鹰眼米霍克背负的世界最强黑刀投影真器，刚柔并济，顺劈可斩开澎湃苍翠剑压断浪裂石。"},{"名称":"罗杰·神避霸缠一刀战忆","品阶":"金","出处":"海贼王","类别":"修行记忆","落点":"功法","说明":"海贼王豪迈一笑、将满腔霸气缠绕刀身正面轰飞强敌的巅峰斩击记忆，启发自创决胜魂技。"},{"名称":"青龙果实·幻兽焰云神珠","品阶":"金","出处":"海贼王","类别":"天材地宝","落点":"武魂","说明":"鱼鱼果实幻兽种本源龙珠，滋养兽武魂或鳞甲类武魂蜕变龙威，并凝出焰云托举踏空而行。"},{"名称":"红发香克斯·止战霸王剑心","品阶":"金","出处":"海贼王","类别":"修行记忆","落点":"领域","说明":"单剑格挡岩浆、眼神逼退群雄的凝练霸王气场感悟，助推自身威压领域凝成实质刀意压制。"},{"名称":"响雷果实·万雷心纲电核","品阶":"金","出处":"海贼王","类别":"血脉精粹","落点":"天赋能力","说明":"轰雷本源凝结的湛蓝电浆心核，赋予雷系亲和、电波扩音感知以及心脏停跳时一次电击复苏。"},{"名称":"纯金·奥尔嘉永恒生机戒","品阶":"金","出处":"海贼王","类别":"奇物","落点":"行囊","说明":"炼金岛传说中散逸柔和金芒的古戒，常年佩戴可稳固气血生机不衰并温和提纯日常冥想魂力。"},{"名称":"尼卡鼓点·解放之心源韵","品阶":"彩","出处":"海贼王","类别":"血脉精粹","落点":"天赋能力","说明":"咚咚作响的自由心跳神韵，绝境中引动纯粹欢笑生机，大幅赋予身体柔韧卸力与奇思变招空间。"},{"名称":"白胡子·丛云切震世武魂忆","品阶":"彩","出处":"海贼王","类别":"修行记忆","落点":"武魂","说明":"守护家人背不留痕的巨人脊梁与薙刀碎空战意，深度升华长柄或强攻武魂的气魄与破界重击。"},{"名称":"鹰眼米霍克·见众生无上剑境","品阶":"彩","出处":"海贼王","类别":"修行记忆","落点":"领域","说明":"立于剑道绝巅俯瞰万物呼吸斩铁断钢的无上剑理，从握小刀破招到黑刀裂天逐层点拨剑修之路。"},{"名称":"宝树亚当与阳树夏娃双生枝","品阶":"彩","出处":"海贼王","类别":"天材地宝","落点":"魂环","说明":"历经万载战火不倒的圣木与传导深海阳光的神根交缠枝，大幅拔升魂环年限承压与光明韧性。"},{"名称":"万能胶囊·单人野营居所","品阶":"白","出处":"龙珠","类别":"器物","落点":"行囊","说明":"胶囊公司研发的空间折叠拇指胶囊，按动抛投可展开含床铺厨具的防风圆顶屋。"},{"名称":"龟仙屋特训百斤牛奶箱","品阶":"白","出处":"龙珠","类别":"器物","落点":"行囊","说明":"龟仙流清晨送奶负重木箱，背负翻山奔跑可扎实锤炼初期腰腿筋骨与下盘耐力。"},{"名称":"卡林塔仙豆碎屑·单瓣装","品阶":"白","出处":"龙珠","类别":"丹药饮食","落点":"行囊","说明":"猫仙人陶罐底筛出的翠绿豆瓣碎屑，嚼服可迅速消除腹饥并恢复两成损耗体力。"},{"名称":"布尔玛便携野外净水胶囊","品阶":"白","出处":"龙珠","类别":"器物","落点":"行囊","说明":"内置精密滤芯的迷你水站胶囊，可将沼泽浊水净化为甘冽饮水以备秘境远行。"},{"名称":"琪琪家常猛牛炖肉便当","品阶":"白","出处":"龙珠","类别":"丹药饮食","落点":"行囊","说明":"包子山食材慢炖的多层大份便当，食后气血充盈，小幅提升两个时辰内抗疲劳度。"},{"名称":"天下第一武道会纪念金券","品阶":"白","出处":"龙珠","类别":"器物","落点":"钱包","说明":"木瓜岛武道盛会颁发的优胜消费金券，经规则自动折算为斗罗大陆通用金魂币。"},{"名称":"鹤仙流·太阳拳致盲诀","品阶":"白","出处":"龙珠","类别":"秘卷图纸","落点":"行囊","说明":"双手置额将魂力化作刺目强光迸发的奇招图谱，瞬间致盲直视者双目以利脱身。"},{"名称":"普尔变身树叶·拟态书签","品阶":"白","出处":"龙珠","类别":"奇物","落点":"行囊","说明":"南部变身幼稚园结业纪念叶签，贴于衣领可幻化寻常路人衣装遮掩外貌半刻钟。"},{"名称":"亚奇洛贝烤怪鱼椒盐串","品阶":"白","出处":"龙珠","类别":"丹药饮食","落点":"生效状态","说明":"荒原巨河鲜果木炭烤制的焦香鱼串，食之暖胃提神并微幅加快浅层皮肉擦伤愈合。"},{"名称":"龟派气功·掌心聚气初解","品阶":"黄","出处":"龙珠","类别":"功法","落点":"功法","说明":"武天老师开创的聚气法门，收拢周身魂力于双掌花萼间压缩轰出凝练蔚蓝气波。"},{"名称":"舞空术·全身气劲悬浮谱","品阶":"黄","出处":"龙珠","类别":"秘卷图纸","落点":"行囊","说明":"以魂力均匀包裹体表抵抗地心引力的控气秘卷，令中阶魂师亦可凭空悬浮滑行。"},{"名称":"弗利萨军团单兵侦测眼镜","品阶":"黄","出处":"龙珠","类别":"奇物","落点":"行囊","说明":"绿镜片单耳佩戴式能量观测仪，可量化评估百丈内生灵气血与显露魂力强弱。"},{"名称":"残像拳·高速虚影步法忆","品阶":"黄","出处":"龙珠","类别":"修行记忆","落点":"功法","说明":"武道会赛场借爆发折返在原地留下逼真视觉残影的步法经验，诱敌挥空露出空门。"},{"名称":"筋斗云·纯心金云团哨","品阶":"黄","出处":"龙珠","类别":"奇物","落点":"行囊","说明":"卡林塔分出的一朵金黄祥云，吹哨唤来可贴地疾驰代步，速度堪比敏攻魂宗。"},{"名称":"克林·气圆斩旋刃凝练诀","品阶":"黄","出处":"龙珠","类别":"秘卷图纸","落点":"行囊","说明":"单手高举将魂力极致压缩成高速旋转薄光盘的秘谱，具备锋锐异常的切割破甲力。"},{"名称":"比克负重披风·沉铁练功服","品阶":"黄","出处":"龙珠","类别":"器物","落点":"行囊","说明":"那美克星战士常穿的白领重压披风，日常压制两成移速以磨砺体魄，卸下身轻如燕。"},{"名称":"万能胶囊·山地疾驰机车","品阶":"黄","出处":"龙珠","类别":"器物","落点":"行囊","说明":"收纳轻便越野单车的金属胶囊，注入微量魂力即可驱动轮胎在崎岖荒原日行千里。"},{"名称":"魔封波·电饭煲封禁阵贴","品阶":"黄","出处":"龙珠","类别":"秘卷图纸","落点":"行囊","说明":"武泰斗改良的无损封困漩涡图录配贴符小罐，可牵引残魂或失控凶兽虚影困入罐中。"},{"名称":"卡林塔仙豆·三粒翠玉袋","品阶":"紫","出处":"龙珠","类别":"丹药饮食","落点":"行囊","说明":"猫仙人悉心浇灌的饱满仙豆，服下一粒可迅速愈合非致命外伤并回满当前大半魂力。"},{"名称":"如意棒·连接神殿赤红棍","品阶":"紫","出处":"龙珠","类别":"法宝","落点":"行囊","说明":"孙悟空早年随身的不坏红棍，心念催动可瞬间笔直伸长十余丈顶飞或横扫中距强敌。"},{"名称":"北界王·三倍界王拳秘传","品阶":"紫","出处":"龙珠","类别":"功法","落点":"功法","说明":"瞬间将体内魂力与气血心跳倍增引爆的赤红战气法门，令攻防与速度短暂跃升一截。"},{"名称":"那美克星断肢再生绿髓","品阶":"紫","出处":"龙珠","类别":"血脉精粹","落点":"魂骨","说明":"战斗型那美克星人的高活性细胞精粹，融入四肢魂骨可在损耗过半魂力下催生伤创愈合。"},{"名称":"医疗治疗舱·高浓修复原液","品阶":"紫","出处":"龙珠","类别":"丹药饮食","落点":"行囊","说明":"宇宙飞船急救舱提取的莹绿营养修复液，浸泡或涂敷重伤躯体可大幅缩短卧床养伤期。"},{"名称":"天津饭·新气功炮压制战忆","品阶":"紫","出处":"龙珠","类别":"修行记忆","落点":"功法","说明":"双手搭成菱形取景框倾泻方形重压冲击波的决死战忆，可连续轰击压制强敌起身。"},{"名称":"龙珠雷达·灵脉波动探针","品阶":"紫","出处":"龙珠","类别":"奇物","落点":"辅助职业","说明":"精密绿屏圆盘探测器，经法则改造后可精准捕捉十里内无主仙草与高灵韵矿石方位。"},{"名称":"芭蕉扇·火焰山飓风宝扇","品阶":"紫","出处":"龙珠","类别":"法宝","落点":"行囊","说明":"牛魔王珍藏的阔叶灵扇，一扇兴风、二扇聚云、三扇倾盆大雨，压制火系环境场地。"},{"名称":"超神水·冰迷宫潜能圣泉","品阶":"红","出处":"龙珠","类别":"天材地宝","落点":"行囊","说明":"黑暗冰迷宫取回的剔透灵泉，饮下后熬过剧烈痛楚可激发身体潜藏气血与魂环契合度。"},{"名称":"赛亚人·濒死复苏战血精粹","品阶":"红","出处":"龙珠","类别":"血脉精粹","落点":"天赋能力","说明":"战斗民族越挫越勇的沸腾血脉因子，每次从重伤濒危彻底康复后微幅夯实肉身与魂力根基。"},{"名称":"亚德拉特·瞬间移动气感忆","品阶":"红","出处":"龙珠","类别":"修行记忆","落点":"天赋能力","说明":"食指点额搜寻熟识魂力信标、跨越空间障碍瞬息抵达的玄妙控气记忆，极利驰援撤离。"},{"名称":"勇者塔皮欧·幻魔剑笛声鞘","品阶":"红","出处":"龙珠","类别":"法宝","落点":"行囊","说明":"配带圣洁陶笛的银白长剑，吹笛可筑起无形音障削弱狂暴兽吼，拔剑斩击破邪断障。"},{"名称":"精神时光屋·纯白重力沙漏","品阶":"红","出处":"龙珠","类别":"奇物","落点":"行囊","说明":"封存十倍重力与稀薄空气模拟场的琉璃沙漏，倒置开启可供闭关苦修锤炼体魄抗压。"},{"名称":"元气弹·草木微光聚气法","品阶":"红","出处":"龙珠","类别":"秘卷图纸","落点":"行囊","说明":"高举双手向山川草木诚心借取微缕生机凝成耀眼光球的秘法，对邪祟阴暗属性克制显著。"},{"名称":"魔人布欧·粉红柔韧橡皮脂","品阶":"红","出处":"龙珠","类别":"天材地宝","落点":"生效状态","说明":"无邪气的奇异弹性生命凝脂，炼化为一重护体状态，大幅缓冲钝器重锤与震荡内伤。"},{"名称":"超级赛亚人·怒雷金焰血核","品阶":"金","出处":"龙珠","类别":"血脉精粹","落点":"武魂","说明":"温和心性与极致愤怒交织觉醒的金发苍瞳战血，开启时周身燃起金色气焰全方位增幅战力。"},{"名称":"界王神剑·沉重封印圣铁胎","品阶":"金","出处":"龙珠","类别":"法宝","落点":"行囊","说明":"圣域岩峰拔出的万钧神铁古剑，日常挥舞可极速打磨神力体魄，实战横扫势若崩山。"},{"名称":"老界王神·潜能解放仪式印","品阶":"金","出处":"龙珠","类别":"奇物","落点":"魂力等级","说明":"十五代前老界王神滑稽起舞留下的玄奥金印，静坐参悟可梳理淤塞经脉并冲刷当前瓶颈。"},{"名称":"坡塔拉耳环·单枚聚灵翠珠","品阶":"金","出处":"龙珠","类别":"法宝","落点":"行囊","说明":"界王神珍藏的单枚碧绿球形耳坠，佩戴左耳可大幅稳固武魂融合技默契并提纯魂力运转。"},{"名称":"贝吉塔·王族骄傲碎星战忆","品阶":"金","出处":"龙珠","类别":"修行记忆","落点":"精神力","说明":"宁折不弯的赛亚王子在百倍重力下苦修突围的钢铁意志与终极闪光蓄力法，淬炼不屈道心。"},{"名称":"自在极意·空明闪避初兆忆","品阶":"彩","出处":"龙珠","类别":"修行记忆","落点":"天赋能力","说明":"抛却杂念令四肢百骸先于意识自然避让的至高武学初兆，赋予银芒缭绕的精妙卸力身法。"},{"名称":"波仑伽·那美克星许愿龙鳞","品阶":"彩","出处":"龙珠","类别":"天材地宝","落点":"魂环","说明":"梦之神龙褪下的一片璀璨星纹碧鳞，融入魂环可拔高年限承压并赋予磅礴生命恢复底蕴。"},{"名称":"维斯权杖·天使时流微尘环","品阶":"彩","出处":"龙珠","类别":"奇物","落点":"领域","说明":"神侍权杖顶端逸散的一圈澄澈光环，展开三丈定心领域，令域内己方洞悉敌招轨迹如慢放。"},{"名称":"孙悟空·武痴百战破限拳心","品阶":"彩","出处":"龙珠","类别":"修行记忆","落点":"精神力","说明":"面对强敌愈发纯粹欣喜、于绝境交锋中不断领悟新招的赤子武道本心，助推自创魂技升华。"},{"名称":"猎人执照·不记名黑金典当卡","品阶":"白","出处":"全职猎人","类别":"器物","落点":"钱包","说明":"猎人协会发行的防伪磁条执照副卡，经规则典当折算为一笔丰厚的斗罗金魂币启动资金。"},{"名称":"鲸鱼岛米特阿姨药草烘饼","品阶":"白","出处":"全职猎人","类别":"丹药饮食","落点":"行囊","说明":"海岛森林野生甜草与麦粉烘焙的酥脆圆饼，耐储藏且嚼食后温和抚平林间瘴湿寒气。"},{"名称":"小杰竹制精钢海钓长竿","品阶":"白","出处":"全职猎人","类别":"器物","落点":"行囊","说明":"柔韧老竹包覆细钢丝的特制鱼竿，甩钩准头奇佳，可隔空卷取五丈内器物或缠绕敌腕。"},{"名称":"奇犽珍藏酒心巧克力礼盒","品阶":"白","出处":"全职猎人","类别":"丹药饮食","落点":"行囊","说明":"甜美浓郁的球形糖果礼盒，迅速补充脑力消耗糖分，缓解长时间精神外放后的太阳穴胀痛。"},{"名称":"水见式·叶浮甘露测念杯","品阶":"白","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"盛满清泉并浮有一片绿叶的玻璃高脚杯，双手环握注入魂力可通过水味叶动自查经脉偏属。"},{"名称":"雷欧力随身外科急救皮箱","品阶":"白","出处":"全职猎人","类别":"器物","落点":"行囊","说明":"装有消毒酒精、缝合银针与止痛药片的黑皮箱，无治疗魂师同行时可妥善包扎外伤止血。"},{"名称":"揍敌客百斤合金推门护腕","品阶":"白","出处":"全职猎人","类别":"器物","落点":"行囊","说明":"枯枯戮山仆役练力用的铅芯护腕，日常穿戴挥拳可稳步扎实双臂肌肉与出拳稳定度。"},{"名称":"天空竞技场两百层入场徽章","品阶":"白","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"浸染无数格斗家斗志的赤铜徽章，佩于衣襟可在擂台切磋或一对一决斗时微幅提振专注度。"},{"名称":"芭蕉俳句燃烧符纸短册","品阶":"白","出处":"全职猎人","类别":"秘卷图纸","落点":"行囊","说明":"题写火焰短句的念力纸笺，撕开掷出即燃起一团粘附油脂烈火，适合引燃营火或阻路。"},{"名称":"四大行·缠与绝敛息真解","品阶":"黄","出处":"全职猎人","类别":"功法","落点":"功法","说明":"心源流基础修念法门，以缠稳固魂力护体延缓精力流失，以绝彻底收拢气息潜行匿踪。"},{"名称":"奇犽·肢曲幻影错步残忆","品阶":"黄","出处":"全职猎人","类别":"修行记忆","落点":"功法","说明":"暗杀世家缓急交错的无声猫步技巧，行走间令对手产生多个错位虚影难辨真身方位。"},{"名称":"西索·伸缩自在爱念力扑克","品阶":"黄","出处":"全职猎人","类别":"器物","落点":"行囊","说明":"灌注柔韧附着魂力的锋利纸牌一叠，甩出如飞刀切肤，亦可粘连暗器作隐蔽回拉偷袭。"},{"名称":"贪婪之岛·风险骰子吊坠","品阶":"黄","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"二十面小巧红白骨骰，采集寻宝前轻掷顺风面可微增手气，若掷出凶面则立刻碎裂自毁。"},{"名称":"凝·眼部魂力破隐观测诀","品阶":"黄","出处":"全职猎人","类别":"秘卷图纸","落点":"精神力","说明":"将魂力快速集中于双眸的侦察秘法，可识破隐形魂技残留轨迹与潜藏地面陷阱的能量丝。"},{"名称":"奇犽五十公斤钨钢溜溜球","品阶":"黄","出处":"全职猎人","类别":"器物","落点":"行囊","说明":"特制高密度重合金双圆盘配强韧钢丝，灌注魂力甩动砸击兼具重锤钝伤与灵活绕树变向。"},{"名称":"门淇三星美食·豪猪脆皮寿司","品阶":"黄","出处":"全职猎人","类别":"丹药饮食","落点":"生效状态","说明":"美食猎人苛刻刀工捏制的珍味寿司，入口鲜甜弹牙，半日内提升魂力自然回气速率两成。"},{"名称":"信长·四米圆居合拔刀手札","品阶":"黄","出处":"全职猎人","类别":"秘卷图纸","落点":"行囊","说明":"幻影旅团特攻手压低身姿、锁定周身丈二范围瞬息拔刀迎斩的实战笔记，专克贴身突袭。"},{"名称":"旋律·旷野春风安魂长笛谱","品阶":"黄","出处":"全职猎人","类别":"秘卷图纸","落点":"辅助职业","说明":"蕴含绿茵花海意象的温柔笛曲乐谱，吹奏可抚平队友狂躁杀意并缓解精神震荡余痛。"},{"名称":"酷拉皮卡·痊愈拇指圣链坠","品阶":"紫","出处":"全职猎人","类别":"法宝","落点":"行囊","说明":"尾端垂挂十字架的银白指链，激发强化治愈之力可在三息内接续骨折并封合中度撕裂伤。"},{"名称":"贪婪之岛·大天使气息卡片","品阶":"紫","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"封存洁白圣洁羽翼虚影的珍稀咒语卡，喊出解放口令可吹出温和白光驱散重度内伤与剧毒。"},{"名称":"比司吉·魔法美容师舒缓精油","品阶":"紫","出处":"全职猎人","类别":"丹药饮食","落点":"行囊","说明":"曲奇小姐姐按摩调配的玫瑰灵露，睡前涂抹可令半个时辰浅眠抵得上整夜深度冥想修养。"},{"名称":"神速·疾风迅雷神经反射诀","品阶":"紫","出处":"全职猎人","类别":"功法","落点":"功法","说明":"以微量电芒绕开大脑迟滞、直接刺激肌肉神经完成条件反射闪击的秘法，先手截击奇快。"},{"名称":"硬与流·攻防念气瞬移战忆","品阶":"紫","出处":"全职猎人","类别":"修行记忆","落点":"功法","说明":"高阶念能力者在交手刹那按比例调配全身魂力护盾厚薄的实战微操，以最小损耗接下重击。"},{"名称":"库洛洛·盗贼极意空白书签","品阶":"紫","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"夹于典籍中的绯红神秘书签，拓印自身一门常用自创战技后，可在双手持器时瞬发该技巧。"},{"名称":"火红眼·窟卢塔情绪燃血髓","品阶":"紫","出处":"全职猎人","类别":"血脉精粹","落点":"精神力","说明":"世界七大美色之一的绯红瞳血精粹，悲愤激昂时双眸染赤，令全属性魂技发挥更为饱满。"},{"名称":"贪婪之岛·一坪海岸线水石","品阶":"紫","出处":"全职猎人","类别":"天材地宝","落点":"行囊","说明":"浓缩蔚蓝澄澈海湾气息的湿润海纹石，置于修炼室可源源散发精纯水雾滋养水冰系魂师。"},{"名称":"圆·五十米无死角感知域悟","品阶":"红","出处":"全职猎人","类别":"修行记忆","落点":"领域","说明":"将魂力如薄雾均匀外放笼罩周身十五丈的领域雏形感悟，闭目亦能纤毫毕现捕捉落叶暗器。"},{"名称":"嵌合蚁王护卫·外骨骼甲壳髓","品阶":"红","出处":"全职猎人","类别":"血脉精粹","落点":"魂骨","说明":"皇家护卫级嵌合蚁坚不可摧的生物甲壳精粹，淬炼躯干与四肢魂骨，大幅强化物理抗打击力。"},{"名称":"凯特·疯狂小丑九号轮盘杖","品阶":"红","出处":"全职猎人","类别":"法宝","落点":"行囊","说明":"顶端饰有小丑头像的奇异金属短杖，遇敌随机幻化死神巨镰或静音魔杖等精良战斗形态。"},{"名称":"诺布·四次元公寓门钥印","品阶":"红","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"刻有方形框纹的银黑指环，贴地画框可开启一间独立静修密室存放重物或供伤员暂避一刻钟。"},{"名称":"制约与誓约·决死凝念卷轴","品阶":"红","出处":"全职猎人","类别":"秘卷图纸","落点":"天赋能力","说明":"自设严苛使用条件以换取单一魂技威力跃升的精神秘契，如限定仅对特定凶兽出招时破防倍增。"},{"名称":"杰诺·龙头戏画纯念凝龙诀","品阶":"红","出处":"全职猎人","类别":"功法","落点":"功法","说明":"揍敌客当代老家主将浑厚魂力外放凝成蜿蜒光龙扑噬或散作流星群雨的远程控气绝学。"},{"名称":"尼特罗·音速感谢正拳战忆","品阶":"金","出处":"全职猎人","类别":"修行记忆","落点":"功法","说明":"雪山万次合掌祈祷锤炼出的超越思维极限出拳记忆，令起手合十蓄势动作快若惊雷残光。"},{"名称":"百式观音·零之掌慈悲金印","品阶":"金","出处":"全职猎人","类别":"法宝","落点":"武魂","说明":"心源流巅峰武道凝成的金色掌印护符，激发可显现尊贵千手金影合拢双掌喷薄璀璨光流。"},{"名称":"黑暗大陆·无尽石发电矿晶","品阶":"金","出处":"全职猎人","类别":"天材地宝","落点":"行囊","说明":"浸入水中即可源源不断释放洁净雷电灵能的深蓝奇矿，既是雷系至宝亦是顶级魂导核心。"},{"名称":"黑暗大陆·究极长寿米金穗","品阶":"金","出处":"全职猎人","类别":"天材地宝","落点":"行囊","说明":"沼泽秘境孕育的黄金谷穗，熬粥服食可深层固本培元、弥补早年透支亏空并温养气血生机。"},{"名称":"金·富力士仿拟念技通透忆","品阶":"金","出处":"全职猎人","类别":"修行记忆","落点":"精神力","说明":"世界五大念能力者之一洞悉能量流转本质的惊世悟性，挨过一次打击类招式即可拆解其发力理路。"},{"名称":"梅路艾姆·博弈统帅王之脑髓","品阶":"彩","出处":"全职猎人","类别":"血脉精粹","落点":"精神力","说明":"穷尽军仪棋千万变化、瞬间洞穿对手呼吸节拍破绽的超凡思维源质，大幅跃升精神推演力。"},{"名称":"尼特罗·百式观音金色领域境","品阶":"彩","出处":"全职猎人","类别":"修行记忆","落点":"领域","说明":"武道家毕生虔诚与凌厉杀伐融为一体的无漏掌域意境，域内万掌交织封死一切突进死角。"},{"名称":"拿尼加·温和治愈祈愿发带","品阶":"彩","出处":"全职猎人","类别":"奇物","落点":"行囊","说明":"缀有粉白玩偶纹饰的柔软丝带，唯有以纯粹善意轻抚伤者双手，方可洗净沉重伤痛与诅咒。"},{"名称":"浦饭幽助·灵丸指尖聚气笺","品阶":"白","出处":"幽游白书","类别":"秘卷图纸","落点":"行囊","说明":"竖起食指如扣扳机般将魂力凝成亮蓝光弹射出的手绘秘笺，简洁直接且穿透力颇佳。"},{"名称":"幻海师范寺院清苦草药汤","品阶":"白","出处":"幽游白书","类别":"丹药饮食","落点":"行囊","说明":"深山道场熬制的墨绿苦口药汤，饮后疏通剧烈体术搏杀后的淤血酸胀并稳固浅层气息。"},{"名称":"小阎王安抚奶嘴·储灵仿制品","品阶":"白","出处":"幽游白书","类别":"奇物","落点":"行囊","说明":"灵界工坊出品的小巧挂坠，平日空闲可滴入微量溢散魂力储存，急用时捏碎回补一成。"},{"名称":"桑原和真·热血木刀剑鞘","品阶":"白","出处":"幽游白书","类别":"器物","落点":"行囊","说明":"浸染不良少年满腔义气与灵气波动的布卷剑袋，收纳刀剑类器物可微幅温养器身锋锐感。"},{"名称":"灵界侦探放大镜·微尘追踪镜","品阶":"白","出处":"幽游白书","类别":"器物","落点":"行囊","说明":"七大灵具入门款黄铜单柄镜，透过镜片可看清半个时辰内残留在地面器物上的魂力指印。"},{"名称":"牡丹船桨·轻灵御风柳木桨","品阶":"白","出处":"幽游白书","类别":"器物","落点":"行囊","说明":"灵界引路少女同款轻木长桨，注入魂力横跨可离地三尺低空滑翔赶路，省却翻山跋涉。"},{"名称":"暗黑武术会优胜奖金黑卡","品阶":"白","出处":"幽游白书","类别":"器物","落点":"钱包","说明":"里世界富豪俱乐部结算的纯金筹码卡，经规则自动兑换为斗罗大陆等值金魂币。"},{"名称":"雪菜冰泪石·微凉碎晶坠","品阶":"白","出处":"幽游白书","类别":"天材地宝","落点":"行囊","说明":"冰女眼泪凝成的剔透细碎珠链，贴胸佩戴可令心境清凉宁静，暑热火毒环境下不易烦躁。"},{"名称":"藏马·蔷薇棘鞭催生花种袋","品阶":"黄","出处":"幽游白书","类别":"天材地宝","落点":"行囊","说明":"浸润妖狐灵气的红蔷薇花种一囊，灌注魂力可瞬间抽芽化作柔韧带刺花藤挥舞切金断石。"},{"名称":"飞影·残像疾风剑步手札","品阶":"黄","出处":"幽游白书","类别":"秘卷图纸","落点":"行囊","说明":"魔界快剑手直线折返突袭的轻身剑谱，讲究不留花哨架势、于擦身刹那连划数道薄刃。"},{"名称":"灵光波动拳·散弹灵丸诀","品阶":"黄","出处":"幽游白书","类别":"功法","落点":"功法","说明":"握拳蓄力后一拳轰出十余颗密集光弹的群攻战技，专克分身幻影与隐匿草丛的敏攻敌手。"},{"名称":"鸦·支配者追踪炸药微尘匣","品阶":"黄","出处":"幽游白书","类别":"器物","落点":"行囊","说明":"暗藏十枚蝙蝠形微型导能爆弹的黑铁盒，抛出后借微弱热源牵引贴近目标轰然引爆。"},{"名称":"阵·修罗旋风拳御风战忆","品阶":"黄","出处":"幽游白书","类别":"修行记忆","落点":"功法","说明":"风之使者双臂高速回旋卷起护腕风钻的爽朗战忆，令出拳破空偏转敌方正面射来的箭矢。"},{"名称":"死死若丸·魔哭冥狱剑仿刃","品阶":"黄","出处":"幽游白书","类别":"法宝","落点":"行囊","说明":"镶嵌鬼首锷护的暗紫长剑，劈斩间发出凄厉鬼啸声波扰乱对手心神并炸开阴冷紫芒。"},{"名称":"海藤优·禁语领域文字书签","品阶":"黄","出处":"幽游白书","类别":"奇物","落点":"行囊","说明":"铭刻文字规则的银白书签，激发后在书房营帐内设下静音禁喧界，防止交谈机密外泄。"},{"名称":"酎·醉拳炼妖壶醇酿烈酒","品阶":"黄","出处":"幽游白书","类别":"丹药饮食","落点":"生效状态","说明":"魔界豪杰私藏的琥珀药酒，痛饮一口步履摇晃难测，近战闪避灵巧度与出拳蛮力双增。"},{"名称":"降魔之剑·净炎黑柄短刀","品阶":"紫","出处":"幽游白书","类别":"法宝","落点":"行囊","说明":"魔界三大秘宝之一仿炼短刃，注入魂力燃起幽黑净炎覆于刀身，仅灼烧敌体而不毁器物。"},{"名称":"风华圆舞阵·花瓣旋刃秘谱","品阶":"紫","出处":"幽游白书","类别":"秘卷图纸","落点":"行囊","说明":"藏马引动旋风裹挟漫天锋利花瓣护身绞杀的优美战技，攻守兼备且姿态飘逸难寻破绽。"},{"名称":"前世果实·逆转生机金珀饮","品阶":"紫","出处":"幽游白书","类别":"丹药饮食","落点":"行囊","说明":"逆向时光花香萃取的金黄果露，饮下可短暂回溯肌肉最佳充盈态，驱散力竭酸软重焕战力。"},{"名称":"邪眼·千里灵视洞察晶核","品阶":"紫","出处":"幽游白书","类别":"奇物","落点":"精神力","说明":"时雨医术淬炼的紫晶灵核，融于眉心精神海可远眺数里外微动并增强精神控物精细度。"},{"名称":"户愚吕弟·八成肌肉制御法","品阶":"紫","出处":"幽游白书","类别":"功法","落点":"功法","说明":"精准调控浑身肌纤维膨胀收缩的刚猛炼体诀，爆发时拳风鼓荡空气即可震裂周遭砖石。"},{"名称":"魔界吸血植物·树灵妖种囊","品阶":"紫","出处":"幽游白书","类别":"天材地宝","落点":"行囊","说明":"栖息凶猛食气藤的密封骨囊，抛入战场可生根缠缚对手双足并汲取微量散逸魂力化盾。"},{"名称":"仙水忍·裂蹴红球腿技战忆","品阶":"紫","出处":"幽游白书","类别":"修行记忆","落点":"功法","说明":"灵界奇才将双臂解放不用、纯凭精密华丽腿功踢出压缩气球的武术记忆，极擅以寡敌众。"},{"名称":"邪王炎杀黑龙波·冥火秘卷","品阶":"红","出处":"幽游白书","类别":"秘卷图纸","落点":"行囊","说明":"右臂缠绕忌咒绷带召唤漆黑炎龙咆哮扑敌、乃至吞食黑龙倍增自身火劲的霸道秘术。"},{"名称":"妖狐藏马·千年银发血脉精粹","品阶":"红","出处":"幽游白书","类别":"血脉精粹","落点":"天赋能力","说明":"魔界极道银狐的睿智冷冽血脉源质，大幅提升草木类魂技亲和催生力与临危算计冷静度。"},{"名称":"桑原·次元刀裂空剑意凝晶","品阶":"红","出处":"幽游白书","类别":"天材地宝","落点":"武魂","说明":"纯粹热血意志升华出的切裂空间结界剑芒结晶，融入器武魂可大幅增强破除防御罩之锋锐。"},{"名称":"灵光玉·幻海毕生纯灵传承珠","品阶":"红","出处":"幽游白书","类别":"天材地宝","落点":"魂力等级","说明":"武术宗师提纯数十年苦修凝就的澄澈金白光球，需以强健体魄分批炼化以厚植魂力底蕴。"},{"名称":"魔封环·小阎王防御结界戒","品阶":"红","出处":"幽游白书","类别":"法宝","落点":"行囊","说明":"凝聚数百年纯净灵力的古朴金环，投掷展开圆形守护光幕，抵御一次致命范围能量轰炸。"},{"名称":"仙水·圣光气纯粹黄金战衣忆","品阶":"红","出处":"幽游白书","类别":"修行记忆","落点":"生效状态","说明":"超越凡俗灵气质感、将体内魂力提纯凝成耀金气甲贴身流转的高阶行气记忆，万邪难侵。"},{"名称":"斗神雷禅·饥饿霸王战血髓","品阶":"金","出处":"幽游白书","类别":"血脉精粹","落点":"魂骨","说明":"魔界最强斗神蛰伏数百年亦威震天下的霸道骨髓精粹，淬炼躯干魂骨赋予恐怖肉搏力量。"},{"名称":"躯·三维切割空间指痕战忆","品阶":"金","出处":"幽游白书","类别":"修行记忆","落点":"天赋能力","说明":"魔界三巨头躯信手挥指划出无形空间切痕的巅峰战忆，可偏折敌方远程魂技或封堵追兵。"},{"名称":"黄泉·魔古忌流炼妖壁领域图","品阶":"金","出处":"幽游白书","类别":"秘卷图纸","落点":"领域","说明":"失明霸主倾听万物脉动、筑起吞吸能量球壁的防御领域秘图，将轰向己身的魂技卸力化解。"},{"名称":"魔界极寒地脉·冰女始祖泪珠","品阶":"金","出处":"幽游白书","类别":"天材地宝","落点":"行囊","说明":"百年方凝一滴的极寒圣洁蓝宝珠，含服或镶嵌器物可令冰系魂技附带冻结魂力流转之寒意。"},{"名称":"雷禅·旷世拳豪一击破界忆","品阶":"彩","出处":"幽游白书","类别":"修行记忆","落点":"功法","说明":"斗神全盛时期纵横魔界、化繁为简一拳定乾坤的纯粹武道真意，直指强攻系力量本源极境。"},{"名称":"幽助·灵魔双气交融金红源核","品阶":"彩","出处":"幽游白书","类别":"血脉精粹","落点":"武魂","说明":"浩然澄澈灵气与狂野深邃魔气圆融共生的圣魔源核，助力双属性或变异武魂消除冲突圆满进化。"},{"名称":"灵界许愿镜·暗黑暗抚慈悲镜","品阶":"彩","出处":"幽游白书","类别":"法宝","落点":"行囊","说明":"满月时泛起柔和银辉的古老灵镜，照映重创濒危同伴可分担其一半伤势以保住性命本源。"},{"名称":"枫婆婆除邪破魔灵符沓","品阶":"白","出处":"犬夜叉","类别":"秘卷图纸","落点":"行囊","说明":"武藏国古神社朱砂手绘的净灵纸符，贴于门楣或掷向怨灵可驱散浅层阴煞瘴气。"},{"名称":"阿篱跨界单车便携食篮","品阶":"白","出处":"犬夜叉","类别":"丹药饮食","落点":"行囊","说明":"装满现代风味炸薯片与饭团的藤编竹篮，旅途分食可迅速驱散饥乏并愉悦紧绷心神。"},{"名称":"驱魔师除妖药粉防毒囊","品阶":"白","出处":"犬夜叉","类别":"丹药饮食","落点":"行囊","说明":"退治屋以草药妖骨研磨的灰白香囊，系于腰间可阻隔山林毒虫叮咬与稀薄毒瘴吸入。"},{"名称":"弥勒法师化缘金砂钵盂","品阶":"白","出处":"犬夜叉","类别":"器物","落点":"钱包","说明":"战国城主供奉的一钵河滩金砂与银判，经位面规则自动熔铸折算为斗罗金魂币。"},{"名称":"七宝狐火·幻叶戏法团","品阶":"白","出处":"犬夜叉","类别":"奇物","落点":"行囊","说明":"小狐妖凝聚的暖蓝无害狐火球配橡树叶，激发可幻化粉红大蘑菇缓冲一次高空坠落。"},{"名称":"冥加跳蚤·解毒吸淤银针","品阶":"白","出处":"犬夜叉","类别":"器物","落点":"行囊","说明":"仿冥加爷爷口器锻造的纤细中空银针，刺入伤口边缘可吸出残余麻痹兽毒与淤血。"},{"名称":"战国神社白羽破魔长箭筒","品阶":"白","出处":"犬夜叉","类别":"器物","落点":"行囊","说明":"浸过清泉祈福的十二支白羽桦木箭，灌注魂力射出对邪魂师护体黑雾具额外穿透力。"},{"名称":"骨食井·古木静心木牌","品阶":"白","出处":"犬夜叉","类别":"奇物","落点":"行囊","说明":"御神木枝桠削成的古朴木护符，握于掌心冥想可平息吸收魂环后的杂念躁动。"},{"名称":"火鼠裘·绯红防火羽织袍","品阶":"黄","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"火鼠毛皮织就的宽袖红衣，水火难侵且具一定自动织补韧性，显著减免火焰魂技灼伤。"},{"名称":"飞来骨·千年妖骨回旋镖","品阶":"黄","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"珊瑚家传巨型炼骨回旋重兵，灌注魂力全力掷出可横扫弧线路径强敌并自动飞回掌中。"},{"名称":"散魂铁爪·犬妖锐爪战忆","品阶":"黄","出处":"犬夜叉","类别":"修行记忆","落点":"功法","说明":"半妖少年将凶悍血气聚于五指撕裂敌阵的扑击记忆，大幅提升利爪类兽武魂近战凶性。"},{"名称":"神乐·风刃之舞折扇谱","品阶":"黄","出处":"犬夜叉","类别":"秘卷图纸","落点":"行囊","说明":"风之使者轻摇羽扇掀起密集镰鼬风刃的控风图谱，适合远程风系魂师铺设扇形弹幕。"},{"名称":"药老毒仙·百草融毒仙酒","品阶":"黄","出处":"犬夜叉","类别":"丹药饮食","落点":"行囊","说明":"深山药仙酿造的碧绿奇酒，既可小口抿饮提升体内毒抗，亦可涂抹兵刃附加腐蚀麻痹。"},{"名称":"弥勒·破魔金刚锡杖","品阶":"黄","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"顶端缀有六枚铜环的沉铁禅杖，振杖清音可震散低阶怨念迷雾，横砸亦具不俗破邪钝伤。"},{"名称":"云母·双尾炎猫铃铛坠","品阶":"黄","出处":"犬夜叉","类别":"奇物","落点":"行囊","说明":"浸染灵猫温驯妖力的黄铜铃铛，摇响可安抚狂躁魂兽情绪并凝出一团足底焰云助推纵跃。"},{"名称":"桔梗·死魂虫聚灵灯笼","品阶":"黄","出处":"犬夜叉","类别":"奇物","落点":"行囊","说明":"封存一缕温和荧光灵韵的白纸提灯，夜间点亮可汇聚林间游离魂力微幅加快打坐恢复。"},{"名称":"铁碎牙·风之伤妖穴剑卷","品阶":"紫","出处":"犬夜叉","类别":"秘卷图纸","落点":"行囊","说明":"嗅探两股魂力碰撞缝隙一刀挥出百道黄色撕裂罡风的剑道秘录，群战清场威力惊人。"},{"名称":"杀生丸·毒华爪熔岩髓","品阶":"紫","出处":"犬夜叉","类别":"血脉精粹","落点":"魂骨","说明":"大妖怪指尖迸发剧毒浓酸的纯血妖力凝粹，融入前肢魂骨令抓击附带蚀甲破防绿芒。"},{"名称":"刀刀斋·鬼火炉猛火锤","品阶":"紫","出处":"犬夜叉","类别":"器物","落点":"辅助职业","说明":"妖怪刀匠喷吐炉火敲打妖骨灵铁的矮脚铁锤，敲击金属胚料时可大幅剔除杂质促成灵性。"},{"名称":"爆流破·逆卷妖气反击忆","品阶":"紫","出处":"犬夜叉","类别":"修行记忆","落点":"功法","说明":"以自身剑压卷住敌方轰来的狂暴能量魂技、化作数条龙卷倒卷吞没对手的绝地反击剑忆。"},{"名称":"珊瑚·飞来骨融毒重铸篇","品阶":"紫","出处":"犬夜叉","类别":"秘卷图纸","落点":"行囊","说明":"以百种药毒淬炼骨质兵刃使其兼具破邪裂魂之效的秘传古卷，适合骨类武魂或器武魂温养。"},{"名称":"苍龙破·雷电妖气凝龙印","品阶":"紫","出处":"犬夜叉","类别":"奇物","落点":"行囊","说明":"斗鬼神与紫电交鸣留下的苍蓝龙纹印章，激发可引动一缕苍蓝雷龙剑气横扫十丈。"},{"名称":"神无·无色吸光白镜盘","品阶":"紫","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"白衣少女所持不染尘埃的古白圆镜，正面举镜可吸收并折射一次光火类远程魂技射线。"},{"名称":"龙鳞铁碎牙·截脉吸能鳞","品阶":"紫","出处":"犬夜叉","类别":"天材地宝","落点":"行囊","说明":"夺鬼大妖龙鳞锻打的一枚银青刀鳞，镶嵌兵刃可帮持器者看穿敌方护体魂力枢纽节点。"},{"名称":"金刚枪破·宝仙鬼晶枪髓","品阶":"红","出处":"犬夜叉","类别":"天材地宝","落点":"武魂","说明":"大宝石妖宝仙鬼遗留的不灭金刚碎晶，融入器武魂可迸射无视同阶护盾的璀璨晶石枪雨。"},{"名称":"桔梗·白灵山圣洁破魔心","品阶":"红","出处":"犬夜叉","类别":"修行记忆","落点":"精神力","说明":"巫女一生清冷悲悯、心如明镜张弓搭箭的无垢灵力修持记忆，大幅洗练精神力与净化威能。"},{"名称":"风穴·掌心微缩吸力阵纹","品阶":"红","出处":"犬夜叉","类别":"奇物","落点":"天赋能力","说明":"剥离必死反噬诅咒的掌心佛珠封印纹，解开珠串五息内可产生强劲飓风漩涡牵扯敌群重心。"},{"名称":"红色铁碎牙·血玉珊瑚碎结界刃","品阶":"红","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"浸染百鬼蝙蝠血玉珊瑚灵血的赤红刀穗，系于兵刃上可令斩击专破乌龟壳式的防御系魂技。"},{"名称":"丛云牙·狱龙破镇封剑匣","品阶":"红","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"三重注连绳严密镇封的霸道古剑匣，危急开匣一寸可释放咆哮黑紫旋风轰退四方围敌。"},{"名称":"犬大将·西国皇者妖血精粹","品阶":"红","出处":"犬夜叉","类别":"血脉精粹","落点":"魂骨","说明":"统御西国群妖的巨犬始祖皇血凝华，深度强健全身骨骼气血并赋予威严凛然的百兽震慑感。"},{"名称":"爆碎牙·超越父辈独立妖刀胎","品阶":"金","出处":"犬夜叉","类别":"法宝","落点":"行囊","说明":"摆脱先辈余荫自血肉觉醒的苍翠雷光妖刀，斩中目标护甲会引发持续蔓延瓦解的连锁碎裂。"},{"名称":"天生牙·慈悲治愈初生剑印","品阶":"金","出处":"犬夜叉","类别":"法宝","落点":"武魂","说明":"不斩活物专救苍生的温柔银白刀印，挥动间斩断缠绕濒危同伴周身的死气溃败状态重燃生机。"},{"名称":"冥道残月破·满月空间斩图","品阶":"金","出处":"犬夜叉","类别":"秘卷图纸","落点":"行囊","说明":"以磅礴刀意划出漆黑浑圆月弧吞没周遭暗器与能量余波的奥义剑图，兼具霸道清场与破封之威。"},{"名称":"杀生丸·孤高圆满大妖心境","品阶":"金","出处":"犬夜叉","类别":"修行记忆","落点":"精神力","说明":"斩断执念、兼具冷冽霸气与隐忍慈悲的贵公子蜕变记忆，令精神之海坚如磐石不受心魔蛊惑。"},{"名称":"四魂之玉·翠子净涤半枚晶","品阶":"金","出处":"犬夜叉","类别":"天材地宝","落点":"行囊","说明":"经大巫女翠子彻底涤除曲灵恶念的粉莹半玉，嵌入护甲可稳幅拔高全属性魂力输出与恢复。"},{"名称":"四魂之玉·直灵圆满无垢宝珠","品阶":"彩","出处":"犬夜叉","类别":"奇物","落点":"魂环","说明":"勇、亲、爱、智四魂圆融如一的澄澈粉白宝珠，温养识海与魂环本源，令魂力生生不息流转。"},{"名称":"铁碎牙与天生牙·天地双牙剑域","品阶":"彩","出处":"犬夜叉","类别":"修行记忆","落点":"领域","说明":"一刃护世破万军、一刃慈悲渡生机的阴阳双剑合璧意境，演化攻守救赎一体的无双剑道领域。"},{"名称":"御神木·跨越百载生机源心","品阶":"彩","出处":"犬夜叉","类别":"天材地宝","落点":"武魂","说明":"镇守时代变迁的千年神树核心琥珀木髓，炼化可铸就不朽生机气血并洗涤武魂先天暗疵。"},{"名称":"马格诺利亚公会鲜酿麦酒桶","品阶":"白","出处":"妖精的尾巴","类别":"丹药饮食","落点":"行囊","说明":"卡娜日常豪饮的橡木小桶金黄麦酒，痛饮后驱散风雪寒意并令团队篝火休整士气高涨。"},{"名称":"魔导通讯水球·掌心传音珠","品阶":"白","出处":"妖精的尾巴","类别":"奇物","落点":"行囊","说明":"菲奥雷王国普及的剔透水晶圆球，注入一丝魂力即可与持有配对副珠的同伴百里视讯。"},{"名称":"露西·星河伸缩魔导皮鞭","品阶":"白","出处":"妖精的尾巴","类别":"器物","落点":"行囊","说明":"波江座星灵赠予的柔韧魔力光鞭，随心念自由卷曲缠绕梁柱荡跃或抽落对手手中兵刃。"},{"名称":"哈比珍藏鲜甜青鱼干鱼篓","品阶":"白","出处":"妖精的尾巴","类别":"丹药饮食","落点":"行囊","说明":"晒制得恰到好处的咸香海鱼干一篓，耐嚼顶饿，旅途喂食灵宠或自食皆可迅速回气。"},{"名称":"菲奥雷S级讨伐悬赏金袋","品阶":"白","出处":"妖精的尾巴","类别":"器物","落点":"钱包","说明":"魔导士公会任务栏结算的J币重革钱袋，经位面规则自动折算为斗罗大陆金魂币。"},{"名称":"变色魔导风衣·四季恒温氅","品阶":"白","出处":"妖精的尾巴","类别":"器物","落点":"行囊","说明":"时尚魔导商店热销的轻便旅人披风，可根据冷暖调节内衬室温并随心切换七种衣襟色泽。"},{"名称":"小犬座普鲁·暖萌陪伴鼻铃","品阶":"白","出处":"妖精的尾巴","类别":"奇物","落点":"行囊","说明":"白绒星灵同款胡萝卜鼻造型小挂件，佩戴身侧散发柔和暖意，夜间守夜不易受惊魇梦。"},{"名称":"立体文字·地面软绵绵阵卡","品阶":"白","出处":"妖精的尾巴","类别":"秘卷图纸","落点":"行囊","说明":"蕾比书写的趣味立体魔文卡片，抛落地面将两丈方圆泥石短暂化作弹性软垫卸去摔伤。"},{"名称":"格雷·冰之造型盾锤图解","品阶":"黄","出处":"妖精的尾巴","类别":"秘卷图纸","落点":"行囊","说明":"乌璐一脉静心塑冰手札，教导冰系魂师以最小魂力瞬息凝出冰盾、冰锤或滑行冰轨。"},{"名称":"温蒂·天空治愈清风手札","品阶":"黄","出处":"妖精的尾巴","类别":"功法","落点":"辅助职业","说明":"借洁净微风梳理同伴紊乱气息、缓解晕车眩晕与浅中度疲劳的温和辅助控风法门。"},{"名称":"卡娜·魔导元素卡牌整副","品阶":"黄","出处":"妖精的尾巴","类别":"器物","落点":"行囊","说明":"绘有风火雷水纹样的五十二张硬质魔导卡，组合甩出可激发小型元素连环爆破阻敌。"},{"名称":"换装魔法·便携储甲折叠箱","品阶":"黄","出处":"妖精的尾巴","类别":"器物","落点":"行囊","说明":"模仿骑士换装原理打造的折叠手提皮箱，绑定两套贴身护甲与兵刃后可一念瞬间换装。"},{"名称":"伽吉鲁·铁龙棍刃硬化诀","品阶":"黄","出处":"妖精的尾巴","类别":"功法","落点":"功法","说明":"将小臂表面魂力凝作乌黑精铁棍柱或锯齿重刃招架反击的近战功法，坚韧耐砸。"},{"名称":"魔导四轮车·魔能驱动核芯","品阶":"黄","出处":"妖精的尾巴","类别":"器物","落点":"辅助职业","说明":"镶嵌导能手环的紫晶动力核，装入马车底盘后手握导环灌输魂力即可飙出骏马三倍极速。"},{"名称":"朱比亚·水流拘束柔泡泡瓶","品阶":"黄","出处":"妖精的尾巴","类别":"奇物","落点":"行囊","说明":"封存柔韧漩涡水球的蓝琉璃瓶，拔塞掷出可化作韧性水球困住目标三息或供水下换气。"},{"名称":"弗里德·术式结界羽毛笔","品阶":"黄","出处":"妖精的尾巴","类别":"器物","落点":"行囊","说明":"暗黑文字魔导士同款翠绿鹅毛笔，蘸取魂力在山洞营门书写简单禁制可预警闯入者。"},{"名称":"纳兹·火龙咆哮炎肺精粹","品阶":"紫","出处":"妖精的尾巴","类别":"血脉精粹","落点":"天赋能力","说明":"灭龙魔导士灼热龙肺活性因子，赋予吞食无主凡火恢复少许魂力并喷吐炽烈炎柱之能。"},{"名称":"艾露莎·天轮之铠飞剑匣","品阶":"紫","出处":"妖精的尾巴","类别":"法宝","落点":"行囊","说明":"收纳十二柄轻灵白银长剑的羽翼纹剑匣，以精神力牵引可围绕周身盘旋飞射编织剑网。"},{"名称":"黄道十二宫·狮子座雷欧金钥","品阶":"紫","出处":"妖精的尾巴","类别":"法宝","落点":"行囊","说明":"雕刻狮首纹章的璀璨金钥匙，注入三成魂力可唤来绅士光狮虚影轰出一记耀眼王光拳后归去。"},{"名称":"拉克萨斯·狂雷魔水晶核","品阶":"紫","出处":"妖精的尾巴","类别":"天材地宝","落点":"武魂","说明":"第二代灭龙魔导士镶嵌体内的金黄雷晶，炼化可大幅强化雷电抗性并令魂技缠绕暴烈电弧。"},{"名称":"米拉杰·撒旦之魂刚猛战忆","品阶":"紫","出处":"妖精的尾巴","类别":"修行记忆","落点":"功法","说明":"温柔笑颜下瞬间切换狂暴近身搏杀姿态的战斗节奏记忆，大幅增强贴身空手夺白刃与爆发力。"},{"名称":"乌璐缇雅·弧线修复时晶露","品阶":"紫","出处":"妖精的尾巴","类别":"奇物","落点":"行囊","说明":"封存时间之弧微光的银色水滴瓶，滴于断裂碎损的非生命兵刃防具上可令其裂痕弥合如初。"},{"名称":"基尔达斯·粉碎卸力拳意忆","品阶":"紫","出处":"妖精的尾巴","类别":"修行记忆","落点":"功法","说明":"妖尾最强魔导士将袭来巨石与能量块轰成细小方块散开的拳意感悟，专破大型范围投掷技。"},{"名称":"红樱之刀·舍防决死太刀","品阶":"紫","出处":"妖精的尾巴","类别":"法宝","落点":"行囊","说明":"刀锷绘有绯红樱瓣的锋利太刀，握刀时主动散去半数护体魂力灌入刃锋，换取惊艳破甲一斩。"},{"名称":"妖精三大魔法·妖精光辉秘卷","品阶":"红","出处":"妖精的尾巴","类别":"秘卷图纸","落点":"行囊","说明":"汇聚日月星辰纯粹白光凝于右臂轰碎邪恶壁垒的光明奥义卷轴，对暗影邪祟威力倍增。"},{"名称":"妖精之球·绝对守护琥珀印","品阶":"红","出处":"妖精的尾巴","类别":"法宝","落点":"行囊","说明":"初代会长梅比斯凝聚伙伴信念的金色球形护印，危急捏碎可撑起维持三息的无瑕金光圆罩。"},{"名称":"杰拉尔·七星剑天体流光谱","品阶":"红","出处":"妖精的尾巴","类别":"功法","落点":"功法","说明":"步踏北斗七星轨迹借星辉加速身法、凌空降下七道璀璨陨星光柱轰击敌阵的高阶秘法。"},{"名称":"伊古尼尔·炎龙王逆鳞火种","品阶":"红","出处":"妖精的尾巴","类别":"天材地宝","落点":"魂骨","说明":"炎龙王护在心口的赤金温热龙鳞片，融于躯干魂骨或火武魂可赋予至高龙威与霸道炎抗。"},{"名称":"梅比斯·妖精军师神算战忆","品阶":"红","出处":"妖精的尾巴","类别":"修行记忆","落点":"精神力","说明":"初代会长瞬息推演百种战场阵型调度、精准预判敌群薄弱翼侧的统筹记忆，极利团战指挥。"},{"名称":"第二魔法源·双丹田拓脉灵泉","品阶":"红","出处":"妖精的尾巴","类别":"丹药饮食","落点":"魂力等级","说明":"乌璐缇雅秘法催开的剔透魔力原浆，服下静修三日可在丹田旁开辟一处小型备用魂力气旋。"},{"名称":"妖精的法律·惩恶圣光金典","品阶":"金","出处":"妖精的尾巴","类别":"秘卷图纸","落点":"领域","说明":"马卡洛夫镇会神圣裁决宝典，绽放温暖浩瀚金光洗涤十丈战场，仅震伤心怀敌意者而丝毫不伤友军。"},{"名称":"星灵王·银河断崖裁决剑印","品阶":"金","出处":"妖精的尾巴","类别":"法宝","落点":"行囊","说明":"统领八十八星座的星灵王留下的璀璨星夜纹章，激发可挥落一道满缀星辉的浩大净化剑芒。"},{"名称":"纳兹·雷炎龙双生共鸣晶","品阶":"金","出处":"妖精的尾巴","类别":"天材地宝","落点":"魂环","说明":"狂暴金雷与炽烈红莲完美螺旋交融的双色龙晶，辅助异属性武魂或魂环达成刚猛共鸣爆发。"},{"名称":"艾琳·高位附加锻魔秘典","品阶":"金","出处":"妖精的尾巴","类别":"秘卷图纸","落点":"辅助职业","说明":"绯色绝望毕生钻研的器物附魔真解，可将自身属性魂力临时附着于同伴兵刃上协同破敌。"},{"名称":"梅尔蒂·感官连结同心腕环","品阶":"金","出处":"妖精的尾巴","类别":"奇物","落点":"行囊","说明":"雕有粉翼心纹的一对白金手环，双人佩戴可心意相通共享视野并平摊承受致命重击伤害。"},{"名称":"魔导精灵力·以太纳诺天光柱晶","品阶":"彩","出处":"妖精的尾巴","类别":"奇物","落点":"领域","说明":"评议院终极魔导结晶缩影，展开纯净苍蓝多元元素矩阵领域，大幅压制敌阵并增幅己方全系魂技。"},{"名称":"阿库诺洛基亚·噬魔龙翼源骨","品阶":"彩","出处":"妖精的尾巴","类别":"血脉精粹","落点":"魂骨","说明":"黑龙苍蓝图腾羽翼的一缕不灭源骨精粹，化为外附背翼骨底蕴，大幅减免纯元素能量轰击伤害。"},{"名称":"流明星辉·妖精心脏永动源泉","品阶":"彩","出处":"妖精的尾巴","类别":"天材地宝","落点":"生效状态","说明":"公会地下守护百年的温暖金色魔力源露，洗礼丹田识海，赋予绵延悠长的魂力回涌速度。"},{"名称":"猪帽子亭·班特制鲜烤野味派","品阶":"白","出处":"七大罪","类别":"丹药饮食","落点":"行囊","说明":"贪婪之班亲手掌勺的酥皮浓汁肉派，绝非团长黑暗料理，食后暖胃强身且迅速消除行军酸痛。"},{"名称":"巴尼亚村·清泉琥珀精酿麦酒","品阶":"白","出处":"七大罪","类别":"丹药饮食","落点":"行囊","说明":"圣剑拔出后甘泉酿造的醇美麦酒，小酌一杯令人心怀坦荡、忘却阴霾并微幅舒缓精神紧绷。"},{"名称":"里昂妮丝圣骑士制式银剑鞘","品阶":"白","出处":"七大罪","类别":"器物","落点":"行囊","说明":"王国工匠铺内衬鹿皮磨砂石的雕花剑鞘，长剑入鞘行走间可自动擦拭血污并保持刃口清亮。"},{"名称":"霍克妈妈·草皮露营野餐毯","品阶":"白","出处":"七大罪","类别":"器物","落点":"行囊","说明":"沾染巨型绿猪背部清新青草气息的厚绒圆毯，铺于潮湿石地隔绝寒湿且睡卧格外香甜。"},{"名称":"布里塔尼亚王室悬赏金币囊","品阶":"白","出处":"七大罪","类别":"器物","落点":"钱包","说明":"印有狮纹徽记的沉甸甸古金币皮袋，经位面规则等值兑换为斗罗大陆流通金魂币。"},{"名称":"梅利奥达斯·断刃绿柄短剑","品阶":"白","出处":"七大罪","类别":"器物","落点":"行囊","说明":"看似残缺半截的龙首绿柄铁剑，实则剑脊极其厚实坚韧，导引魂力招架重劈丝毫不崩。"},{"名称":"妖精森林·晨曦花蜜软糖盒","品阶":"白","出处":"七大罪","类别":"丹药饮食","落点":"行囊","说明":"小妖精采集树冠朝露花蜜凝成的晶莹糖粒，含服口齿留香，快速平复过度用眼与神思倦怠。"},{"名称":"巴罗尔魔眼·轻便猪耳探查环","品阶":"白","出处":"七大罪","类别":"奇物","落点":"行囊","说明":"玛琳仿造的粉晶单耳饰环，轻敲耳垂可粗略感知十丈内目标显露于体表的气血旺盛程度。"},{"名称":"吉尔桑达·雷帝疾风刺剑","品阶":"黄","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"金刚阶圣骑士佩用的导雷细剑，挥刺迅捷如电，灌注魂力可引出一道跳跃电弧麻痹敌腕。"},{"名称":"豪泽尔·上升龙卷御风枪","品阶":"黄","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"枪尖刻有螺旋风槽的银白骑枪，旋枪上挑可卷起小型旋风吹飞贴身围攻的轻甲敌手。"},{"名称":"古利亚莫尔·球形障壁护身珠","品阶":"黄","出处":"七大罪","类别":"奇物","落点":"行囊","说明":"封存柔韧紫晶护壁的圆润吊坠，遇偷袭自动张开两秒弹性圆罩弹开暗器飞矢。"},{"名称":"杰莉卡·神速拔刀连斩谱","品阶":"黄","出处":"七大罪","类别":"功法","落点":"功法","说明":"眨眼间踏步欺近连挥十余道密集细密剑网的疾风剑技，令同阶对手应接不暇难以结印。"},{"名称":"黛安·大地重锤碎岩战靴","品阶":"黄","出处":"七大罪","类别":"器物","落点":"行囊","说明":"融汇巨人族控土纹路的沉稳皮靴，踏地发力时借大地反震使下盘稳如磐石并震裂脚下碎石。"},{"名称":"高瑟·双弓哈里特光矢弦","品阶":"黄","出处":"七大罪","类别":"器物","落点":"行囊","说明":"无需实体箭壶的粉色双生光弦护腕，拉开光弦射出的箭矢命中眉心可令对手短暂走神发怔。"},{"名称":"德鲁伊圣地·琥珀封魔小坠","品阶":"黄","出处":"七大罪","类别":"奇物","落点":"行囊","说明":"伊丝塔尔修炼窟祭司赐予的黄珀挂坠，吸收山林暴虐兽魂魂环时可微幅柔化狂躁怨气。"},{"名称":"班·强夺卸力巧手抓诀","品阶":"黄","出处":"七大罪","类别":"功法","落点":"功法","说明":"隔空五步牵引巧劲拽歪敌方出招重心或顺手夺过无主坠落器物的奇诡擒拿手法。"},{"名称":"灵枪洁希德·翠绿抱枕枪胚","品阶":"紫","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"神树嫩枝锻造的奇特浮空法器，闲时化作柔软绿纹圆枕安眠，战时化作灵巧飞枪穿梭攒刺。"},{"名称":"战锤基德翁·引雷重铁巨锤","品阶":"紫","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"按人族体型等比精缩的棕金重锤神器，挥砸沉猛裂地，锤柄尾端更可导引散逸雷火入地卸伤。"},{"名称":"全反击·魔力折返剑诀","品阶":"紫","出处":"七大罪","类别":"功法","落点":"功法","说明":"精准把握敌方纯能量射线及火球飞抵刃面的毫厘时机，一剑挥斩将其原路偏折轰回的绝技。"},{"名称":"伊丽莎白·女神圣柜净光泪","品阶":"紫","出处":"七大罪","类别":"天材地宝","落点":"辅助职业","说明":"最高神一脉澄澈温柔的治愈光滴，融入治疗或光系魂技可大幅加快伤口生肌并驱散负面诅咒。"},{"名称":"玛琳·瞬间传送定位魔球","品阶":"紫","出处":"七大罪","类别":"奇物","落点":"行囊","说明":"暴食魔导师炼制的紫雾水晶球，预先在安全营地留下印记，遇险激活可携一人折返十里外。"},{"名称":"妖精王森林·生命之泉凝露","品阶":"紫","出处":"七大罪","类别":"丹药饮食","落点":"生效状态","说明":"圣女守护的黄金圣杯溢出一滴晶莹泉露，服下可充盈干涸气血、焕发生机并延缓高强度战损。"},{"名称":"十诫·伽蓝刚猛跳跃腿骨髓","品阶":"紫","出处":"七大罪","类别":"血脉精粹","落点":"魂骨","说明":"远古赤甲武者单凭肉身一跃数里、挥戟斩山的力量骨髓精粹，淬炼双腿魂骨爆发蹬踏巨力。"},{"名称":"神器失落灾厄·分身弯刀","品阶":"红","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"刀背整齐排列五个圆孔的精良绿黑弯刀，灌注魂力可凝出一至两道实体残影协同夹击。"},{"名称":"神斧利塔·储阳金黄单手斧","品阶":"红","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"少女之名命名的华美半月金斧，白昼沐浴日光积蓄炙热阳炎，夜间挥斩亦可倾泻辉煌热浪。"},{"名称":"金·真灵枪花粒园守护印","品阶":"红","出处":"七大罪","类别":"秘卷图纸","落点":"领域","说明":"历代妖精王盛开翅膀后散落金色花粉筑成治愈防壁的秘图，令护盾内伤员缓慢止血回神。"},{"名称":"炼狱魔神族·暗黑再生血纹","品阶":"红","出处":"七大罪","类别":"血脉精粹","落点":"天赋能力","说明":"上位魔神凝练漆黑气纹连接伤创与飞翔的血脉精粹，危急时凝成黑雾羽翼并加速外伤收口。"},{"名称":"流德雪尔·闪光迅雷身法忆","品阶":"红","出处":"七大罪","类别":"修行记忆","落点":"功法","说明":"四大天使之首化作耀眼金白流光穿梭战场的极速身法记忆，大幅拔升光系与敏攻切入速度。"},{"名称":"班·炼狱千载淬体不屈忆","品阶":"红","出处":"七大罪","类别":"修行记忆","落点":"精神力","说明":"在酷寒烈火毒瘴交加的炼狱荒原磨砺出的钢铁韧性记忆，大幅提升冰火毒三系环境耐受力。"},{"名称":"太阳恩宠·正午微芒圣印","品阶":"金","出处":"七大罪","类别":"血脉精粹","落点":"天赋能力","说明":"傲慢之罪承载的一缕至阳恩宠金芒，随日头升高渐次拔升气血魂力威势，正午时刻刚猛无俦。"},{"名称":"明星阿尔丹·魔力恒存宝珠","品阶":"金","出处":"七大罪","类别":"法宝","落点":"行囊","说明":"悬浮掌心的璀璨微缩星辰魔导珠，辅助魂师精细维持持续型护盾魂技，大幅削减维持损耗。"},{"名称":"大海与龙卷·双生圣域纹章","品阶":"金","出处":"七大罪","类别":"奇物","落点":"领域","说明":"沙利叶与塔米叶恩宠交织的蓝青羽纹章，激活展开风浪环流场，迟滞突进强敌并绞碎飞矢。"},{"名称":"艾斯卡诺·天上天下傲慢战心","品阶":"金","出处":"七大罪","类别":"修行记忆","落点":"精神力","说明":"伫立烈日之下俯视强敌、不为任何恐惧动摇分毫的极致自信战意，无视同阶及高一阶威压。"},{"名称":"神树精髓·真灵枪百态本源枝","品阶":"彩","出处":"七大罪","类别":"天材地宝","落点":"武魂","说明":"妖精界神树万年垂赐的一截鎏金翠枝，深度洗礼器武魂或植物武魂，赋予灵动多变攻防形态。"},{"名称":"光暗同契·混沌初开调和源晶","品阶":"彩","出处":"七大罪","类别":"天材地宝","落点":"魂环","说明":"光明圣洁与深邃暗影在星辰摇篮达致平衡的绚丽源晶，完美化解双生武魂或异种魂骨排异。"},{"名称":"艾斯卡诺·燃尽正午一指残晖","品阶":"彩","出处":"七大罪","类别":"修行记忆","落点":"功法","说明":"傲慢雄狮守护伙伴、将满腔骄傲化作耀眼天日一指破暗的绝唱战忆，催化自创至阳魂技大成。"},{"名称":"哈吉村教堂炭烤诺莫薯篮","品阶":"白","出处":"黑色五叶草","类别":"丹药饮食","落点":"行囊","说明":"边境贫民窟特产紫皮块茎烘烤的热腾腾薯块，饱腹顶饿并温和舒缓负重苦练后的肌肉酸胀。"},{"名称":"阿斯塔特调魔草苦味蔬菜汁","品阶":"白","出处":"黑色五叶草","类别":"丹药饮食","落点":"行囊","说明":"莫格罗树叶鲜榨的深绿浓汁，入口苦涩回甘，长期每日一饮可微幅强健肌腱韧带耐受力。"},{"名称":"魔法骑士团制式飞天魔导扫帚","品阶":"白","出处":"黑色五叶草","类别":"器物","落点":"行囊","说明":"三叶草王国普及的柳枝导能扫帚，骑乘灌注微弱魂力即可离地两丈平稳低空代步巡逻。"},{"名称":"黑色暴牛团金星奖俸钱袋","品阶":"白","出处":"黑色五叶草","类别":"器物","落点":"钱包","说明":"魔法帝嘉奖骑士团功绩拨发的尤尔金币皮囊，经规则自动折算为斗罗大陆通用金魂币。"},{"名称":"黑色暴牛金线刺绣护肩披肩","品阶":"白","出处":"黑色五叶草","类别":"器物","落点":"行囊","说明":"魔兽皮革鞣制的短款黑色半身披肩，防风抗雨且能抵挡寻常林间荆棘刮擦与火星溅射。"},{"名称":"戈休·反射魔镜便携圆镜","品阶":"白","出处":"黑色五叶草","类别":"奇物","落点":"行囊","说明":"镶嵌银框的亮面小圆镜，注入一缕魂力可偏折细束强光照射暗角或折射一道微弱光矢。"},{"名称":"恰米·绵羊厨师松软奶油糕","品阶":"白","出处":"黑色五叶草","类别":"丹药饮食","落点":"行囊","说明":"棉花绵羊端出的香甜草莓松糕，食下一块可平顺回补两成消耗魂力并令心情愉悦满足。"},{"名称":"魔导书塔·空白聚灵羊皮卷","品阶":"白","出处":"黑色五叶草","类别":"秘卷图纸","落点":"行囊","说明":"三叶草书塔裁剪的上好导能羊皮纸，供魂师誊写自创招式心得或绘制初级魂导阵纹。"},{"名称":"拉克·迅雷魔导感应战靴","品阶":"黄","出处":"黑色五叶草","类别":"法宝","落点":"行囊","说明":"狂战少年同款缠雷轻皮靴，激发电芒包裹双足，大幅提升蹬墙折返跳与捕捉周围魂力波动灵敏度。"},{"名称":"玛格那·爆杀散弹火球棒球棍","品阶":"黄","出处":"黑色五叶草","类别":"器物","落点":"行囊","说明":"铭刻赤炎纹路的铁木击球短棒，挥棒可将自身凝聚的小团火系魂力抽打成高速旋转爆裂火弹。"},{"名称":"诺艾尔·海龙摇篮水膜球符","品阶":"黄","出处":"黑色五叶草","类别":"秘卷图纸","落点":"行囊","说明":"王族水创成防御阵图，撕开可唤起旋转高密度水球包裹小队，抵御高温烈火或潜入深水。"},{"名称":"凡妮莎·红线牵引缓冲线轴","品阶":"黄","出处":"黑色五叶草","类别":"器物","落点":"行囊","说明":"魔女之森纺出的韧性红丝线轴，暗中牵拉队友衣角可在千钧一发际扯偏身位避开背刺。"},{"名称":"夜见·读气听风冥想心得","品阶":"黄","出处":"黑色五叶草","类别":"修行记忆","落点":"精神力","说明":"异乡剑客结合呼吸声、肌肉紧绷与空气流向预判杀招的读气法门，弥补无精神探测时的盲区。"},{"名称":"芬拉尔·定点空间回城魔石","品阶":"黄","出处":"黑色五叶草","类别":"奇物","落点":"行囊","说明":"刻有椭圆空间门纹的青灰鹅卵石，仅能跃迁回亲眼去过且提前设标的一处百里内落脚点。"},{"名称":"魔力皮肤·体表抗压覆膜诀","品阶":"黄","出处":"黑色五叶草","类别":"功法","落点":"功法","说明":"王撰骑士团必修控能技巧，将魂力凝作均匀薄衣紧贴全身，抵消强魔秘境威压与酷暑严寒。"},{"名称":"米莫萨·魔花导标地形花盆","品阶":"黄","出处":"黑色五叶草","类别":"奇物","落点":"辅助职业","说明":"金色的黎明培育的发光小花苗，灌注魂力绽放花瓣，凌空投射出方圆三里起伏地形沙盘微影。"},{"名称":"断魔之剑·沉铁阔刃重剑胚","品阶":"紫","出处":"黑色五叶草","类别":"法宝","落点":"行囊","说明":"漆黑斑驳的无锋宽背铁巨剑，剑脊拍击可震散同阶远程能量弹，刃缘横斩带有一缕破魔滞涩感。"},{"名称":"由诺·四叶草疾风圣灵冠羽","品阶":"紫","出处":"黑色五叶草","类别":"天材地宝","落点":"行囊","说明":"风精灵贝尔嬉戏留下的璀璨青翠光羽，炼化或佩饰可大幅拔升风系魂力凝练度与滞空灵巧。"},{"名称":"梅列欧雷奥娜·灼热魔力带拳谱","品阶":"紫","出处":"黑色五叶草","类别":"功法","落点":"功法","说明":"无冕母狮借周遭天地游离火气在半空踏火借力、连轰炽烈崩拳的霸道近战格斗秘谱。"},{"名称":"红心王国·自然灵言阵纹图","品阶":"紫","出处":"黑色五叶草","类别":"秘卷图纸","落点":"辅助职业","说明":"借天地自然水木雷风灵韵描绘几何圆阵的增幅秘卷，拓宽元素类魂技射程与持久度两成。"},{"名称":"夜见·暗缠无明一刀流战忆","品阶":"紫","出处":"黑色五叶草","类别":"修行记忆","落点":"功法","说明":"将深沉暗属性魂力缠绕武士刀身吸收光线余波、拔刀瞬斩飞翔黑刃的凌厉实战记忆。"},{"名称":"精灵族转生·白光魔石吊坠","品阶":"紫","出处":"黑色五叶草","类别":"奇物","落点":"行囊","说明":"远古精灵族遗留的菱形澄澈魔石，佩戴胸前可增幅日常冥想汲取天地元气速率并提纯魂力。"},{"名称":"诺艾尔·海神战乙女羽衣诀","品阶":"紫","出处":"黑色五叶草","类别":"功法","落点":"生效状态","说明":"将水系魂力精密编织成贴身银蓝流线水铠与水枪的战法，穿行敌阵滑溜卸力且突刺迅猛。"},{"名称":"宿魔之剑·吸能释波古银剑","品阶":"红","出处":"黑色五叶草","类别":"法宝","落点":"行囊","说明":"古代遗迹出土的第二柄修长纹剑，可吸纳同伴自愿渡入的一缕属性魂力并挥斩出同属性剑弧。"},{"名称":"夜见·次元斩彼岸拔刀秘卷","品阶":"红","出处":"黑色五叶草","类别":"秘卷图纸","落点":"行囊","说明":"超越极限将暗劲压缩于刀尖一线、连顽固结界壁障一并整齐切开的绝顶居合奥义。"},{"名称":"魔力领域·天地同频控域悟","品阶":"红","出处":"黑色五叶草","类别":"修行记忆","落点":"领域","说明":"掌控周身十丈游离天地元气为己所用、从敌方背后盲区瞬发魂技的领域进阶体悟。"},{"名称":"魔女女王·猩红魔血疗愈泉","品阶":"红","出处":"黑色五叶草","类别":"丹药饮食","落点":"行囊","说明":"统御魔女之森百年秘炼的赤晶药露，滴服可解除双臂经脉瘀死顽疾并重塑气血活力。"},{"名称":"初代魔法帝·光剑晨曦记忆","品阶":"红","出处":"黑色五叶草","类别":"修行记忆","落点":"精神力","说明":"路米艾尔驾驭璀璨光辉化剑疾驰、守护苍生的博爱胸怀与光系极速微操记忆。"},{"名称":"但丁·重力压制黑岩骨髓","品阶":"红","出处":"黑色五叶草","类别":"血脉精粹","落点":"魂骨","说明":"黑桃王座霸道重力体质析出的沉凝骨髓，融入躯干或双腿魂骨可释放五丈沉肩重力场。"},{"名称":"尤里乌斯·时停怀表凝瞬珠","品阶":"金","出处":"黑色五叶草","类别":"法宝","落点":"行囊","说明":"魔法帝珍藏的无指针蓝金怀表珠，激发可凝出直径三尺的迟缓时间泡困滞扑面杀招一息。"},{"名称":"五叶魔导书·反魔黑芒残页","品阶":"金","出处":"黑色五叶草","类别":"奇物","落点":"武魂","说明":"焦黑古老的五叶草书页残片，贴附器武魂或拳套可在交击瞬间削散敌方两成护体魂力。"},{"名称":"利希特·宿魔万剑归宗剑心","品阶":"金","出处":"黑色五叶草","类别":"修行记忆","落点":"天赋能力","说明":"精灵族长人剑合一、统御漫天光剑纵横交织而纤毫不伤同伴的无上剑道统御记忆。"},{"名称":"红心秘传·究极魔法铭文圣卷","品阶":"金","出处":"黑色五叶草","类别":"秘卷图纸","落点":"行囊","说明":"精灵族压箱底的本源铭文真解，将自身全部魂环灵韵短暂汇聚为一记返璞归真的本命绝招。"},{"名称":"阿斯塔与利贝·同契反魔黑翼源","品阶":"彩","出处":"黑色五叶草","类别":"血脉精粹","落点":"天赋能力","说明":"绝不放弃的凡人铁躯与平等伙伴契约交融的黑翼源力，赋予高额能量魂技豁免与破障冲锋。"},{"名称":"四叶与五叶·光暗双生魔导古卷","品阶":"彩","出处":"黑色五叶草","类别":"法宝","落点":"精神力","说明":"承载希望幸运与逆境抗争信念的璀璨古书器魂，温养精神海并令所有自创魂技衔接圆融无瑕。"},{"名称":"魔法帝·覆国守护星辰时域印","品阶":"彩","出处":"黑色五叶草","类别":"奇物","落点":"领域","说明":"守护举国百姓免受流星雨涂炭的温柔金色时域印，展开守护领域大幅迟滞轰入域内的敌方魂技。"},{"名称":"酒豪群岛·琥珀麦芽泉清酿","品阶":"白","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"天然发酵涌泉舀取的清冽果香麦酒，饮下满口甘爽，舒缓狩猎魂兽后的肌肉紧绷与口渴。"},{"名称":"汉克里拉岛·爆浆培根树叶卷","品阶":"白","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"自带烟熏咸香油脂的宽厚植物叶片，火烤三息即脆嫩流油，迅速补充高强度奔袭热量。"},{"名称":"甜点大陆·巧克力喷泉脆饼盒","品阶":"白","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"蘸满天然浓醇可可浆的黄金威化脆饼，迅速安抚精神力透支引发的烦躁与眩晕感。"},{"名称":"点穴麻醉枪·气针导引筒","品阶":"白","出处":"美食的俘虏","类别":"器物","落点":"行囊","说明":"美食猎人学徒练习点穴用的圆头气针筒，贴近低阶魂兽颈侧激发可令其全身酥软安睡。"},{"名称":"IGO美食批发市场黑金结算卡","品阶":"白","出处":"美食的俘虏","类别":"器物","落点":"钱包","说明":"国际美食机构食材拍卖结算余款卡，经位面规则自动折算为一笔斗罗大陆金魂币。"},{"名称":"烤全猪兽·焦糖脆皮切片餐","品阶":"白","出处":"美食的俘虏","类别":"丹药饮食","落点":"生效状态","说明":"捕获等级初阶的肥嫩烤猪切片，外皮酥脆内里鲜汁四溢，大快朵颐后气血暖流遍布四肢。"},{"名称":"美食橱窗·便携真空保鲜盒","品阶":"白","出处":"美食的俘虏","类别":"器物","落点":"行囊","说明":"小松随身携带的恒温锁鲜料理盒，存放采摘的珍奇药草或鲜肉可保百日灵气汁水不散。"},{"名称":"BB爆米花·火山岩烤巨粒桶","品阶":"白","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"美食金字塔周边粒粒如拳头大的香脆玉米花，嚼食一粒即顶半日饥寒并温和滋补脾胃。"},{"名称":"惊吓苹果·微表情果香鲜果","品阶":"白","出处":"美食的俘虏","类别":"天材地宝","落点":"行囊","说明":"受气势威吓会露出滑稽鬼脸浓缩糖分的奇果，用来练习精准释放自身杀气与威压分寸极佳。"},{"名称":"彩虹果实·七彩幻变果冻盅","品阶":"黄","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"随室温折射七重醇厚果香的梦境甜品，服下一盅令周身毛孔舒张、大幅加快魂力冥想回流。"},{"名称":"河豚鲸·去毒黄金薄切刺身","品阶":"黄","出处":"美食的俘虏","类别":"丹药饮食","落点":"生效状态","说明":"经名厨完美摘除毒袋的深海珍味薄片，入口即化如沐金光，洗涤经脉暗淤并温润五感灵觉。"},{"名称":"阿虏·五连钉拳叠劲拳谱","品阶":"黄","出处":"美食的俘虏","类别":"功法","落点":"功法","说明":"犹如连续敲入木桩的铁钉般、一拳命中瞬间体内连震五重暗劲的刚猛发力法，专破厚甲凶兽。"},{"名称":"刀叉手刀·凝气切割掌诀","品阶":"黄","出处":"美食的俘虏","类别":"功法","落点":"功法","说明":"左掌并指如餐叉穿刺定身、右掌削平如餐刀切裂护甲的实用近战魂力塑形掌法。"},{"名称":"臭氧草·蔬菜天空双人鲜叶","品阶":"黄","出处":"美食的俘虏","类别":"天材地宝","落点":"行囊","说明":"云端菜园生长的清脆卷心鲜叶，需与信任伙伴同时咬下叶片两端，瞬间涤荡肺腑浊气回神。"},{"名称":"萨尼·万缕触觉发丝控诀","品阶":"黄","出处":"美食的俘虏","类别":"秘卷图纸","落点":"行囊","说明":"将细微魂力注入发梢或丝线感知冷暖震动并柔劲拨偏暗器的奇巧微操秘录。"},{"名称":"可可·毒膜中和抗体手札","品阶":"黄","出处":"美食的俘虏","类别":"秘卷图纸","落点":"辅助职业","说明":"美食四天王毒理大师总结的百毒辨识与以微毒催生体内抗体的调理笔记，惠及毒系与医师。"},{"名称":"梅尔克星尘·微光磨刀砥石","品阶":"黄","出处":"美食的俘虏","类别":"器物","落点":"辅助职业","说明":"初代梅尔克采自深渊矿脉的银砂磨石，打磨刀剑器物半刻钟可令刃口顺滑切肉断骨不沾血。"},{"名称":"泽布拉·回音地图声呐吼诀","品阶":"黄","出处":"美食的俘虏","类别":"秘卷图纸","落点":"行囊","说明":"向地面或溶洞深处发出一声低沉魂力闷吼，借声波反射在脑海勾勒十里迷宫走向的探路法。"},{"名称":"宝石之肉·猛犸象璀璨里脊","品阶":"紫","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"利加鲁猛犸体内兼具各部位精华的闪耀宝肉，炙烤食用可显著强化全身肌骨密度与气血总量。"},{"名称":"世纪浓汤·极光冰原琥珀盅","品阶":"紫","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"融汇冰之大陆百种珍兽鲜髓的剔透浓汤，饮之情不自禁展露幸福笑颜，回满魂力并抚平暗伤。"},{"名称":"二代梅尔克·碎星龙牙厨刀","品阶":"紫","出处":"美食的俘虏","类别":"法宝","落点":"行囊","说明":"龙王碎牙千锤百炼的纤薄名厨刀，既能完美解剖万年魂兽筋膜灵材，挥斩亦射出凌厉真空刃。"},{"名称":"食义·感恩省力行气真传","品阶":"紫","出处":"美食的俘虏","类别":"功法","落点":"功法","说明":"云隐餐馆珍镇镇师范亲授礼仪心法，端正杂念减少无谓溢散动作，令魂技魂力损耗降低两成五。"},{"名称":"美食细胞·初生红蓝食欲晶","品阶":"紫","出处":"美食的俘虏","类别":"血脉精粹","落点":"天赋能力","说明":"深海幻彩水母提取的高适应性活性细胞精粹，融入体魄令每次品尝灵食仙草时的吸收率提升三成。"},{"名称":"气泡水果·食林寺甘露脆桃","品阶":"紫","出处":"美食的俘虏","类别":"天材地宝","落点":"行囊","说明":"浮泡泡之路尽头挂满晶莹气泡的奇果，吞服一颗大幅扩充丹田储气韧性并耐受高原缺氧。"},{"名称":"次郎·微缩点穴定身指套","品阶":"紫","出处":"美食的俘虏","类别":"法宝","落点":"行囊","说明":"仿点穴大师指法打造的金丝指套，近身点中同阶对手肩井穴可令其半边手臂酥麻迟滞两息。"},{"名称":"闪耀丝足鱼·莫尔斯油炸珍馐","品阶":"紫","出处":"美食的俘虏","类别":"丹药饮食","落点":"精神力","说明":"死亡瀑布潭底金光熠熠的圣鱼配纯正莫尔斯油酥炸，食后双目清明如炬，显著增益精神洞察力。"},{"名称":"陨石大蒜·甘甜黄金元气瓣","品阶":"红","出处":"美食的俘虏","类别":"天材地宝","落点":"行囊","说明":"汲取地脉流星精华长成的金黄蒜瓣，生嚼一瓣浑身蒸腾澎湃热气，耐力与气血上限双双跃升。"},{"名称":"食没·储能厚积养生秘卷","品阶":"红","出处":"美食的俘虏","类别":"秘卷图纸","落点":"行囊","说明":"食义高阶应用秘传，平日将富余气血营养深藏五脏细胞，面临持久苦战时源源转化为充沛魂力。"},{"名称":"一龙会长·筷子夹刃卸力战忆","品阶":"红","出处":"美食的俘虏","类别":"修行记忆","落点":"功法","说明":"IGO老会长谈笑间凝魂力化木箸轻轻夹停凌厉劈砍的返璞归真战忆，精进空手接刃与控劲入微。"},{"名称":"节乃婆婆·气压定鼎料理锅","品阶":"红","出处":"美食的俘虏","类别":"法宝","落点":"辅助职业","说明":"美食人间国宝常用的厚重黑铁汤锅，熬煮仙草兽肉可锁住十成药效，挥锅扣挡亦可气压卸冲击。"},{"名称":"八王之牙·狼王孤影威压骨","品阶":"红","出处":"美食的俘虏","类别":"血脉精粹","落点":"魂骨","说明":"斗狼一族桀骜王者的白银齿骨精粹，淬炼头部或四肢魂骨，对万兽类武魂及凶兽释放本能威慑。"},{"名称":"亿万鸟·金黄流心温润灵蛋","品阶":"红","出处":"美食的俘虏","类别":"天材地宝","落点":"行囊","说明":"受惊叹赞美而产下的温和金壳灵蛋，水煮服食可抚平越阶吸收魂环留下的灵魂裂痕与经脉暗伤。"},{"名称":"全套菜单·AIR巨果呼吸源露","品阶":"金","出处":"美食的俘虏","类别":"天材地宝","落点":"天赋能力","说明":"慢雨丘陵孕育的醇厚大气源浆一滴，炼化后令一呼一吸皆如深度冥想，大幅抬升魂力回转效率。"},{"名称":"全套菜单·PAIR双生调和神汤","品阶":"金","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"猿王秘境表里交融的晶莹宝汤，饮下一勺可调和体内刚柔阴阳冲突，令双武魂切换浑然一体。"},{"名称":"次郎·大地止震点穴宗师忆","品阶":"金","出处":"美食的俘虏","类别":"修行记忆","落点":"功法","说明":"麻醉大师洞悉生灵与山岳脉络节点、一指轻叩截停狂暴兽潮冲击的惊世指法记忆。"},{"名称":"三虎·镜面舌模仿味觉源髓","品阶":"金","出处":"美食的俘虏","类别":"血脉精粹","落点":"生效状态","说明":"美食会首领尝遍百味复刻能量结构的奇异感官精粹，品味丹药或挨受元素魂技后提升对应抗性。"},{"名称":"小松·倾听食材之声金厨刀","品阶":"金","出处":"美食的俘虏","类别":"法宝","落点":"辅助职业","说明":"顺应天材地宝纹理自然滑落不伤一丝药气的传奇金纹厨刀，处理灵草魂骨辅材品质稳升一筹。"},{"名称":"食宝GOD·万味归源金珀晶","品阶":"彩","出处":"美食的俘虏","类别":"天材地宝","落点":"魂环","说明":"汇聚世间千百美味记忆凝结的一缕黄金源脂，洗礼全身细胞与武魂根骨，大幅拓宽魂环年限上限。"},{"名称":"全套菜单·CENTER生命源泉滴","品阶":"彩","出处":"美食的俘虏","类别":"丹药饮食","落点":"行囊","说明":"美食界最深处涌出的澄澈初生泉滴，生死一线含服可重焕枯竭气血本源并洗净沉重法则创伤。"},{"名称":"阿卡西亚与弗洛泽·食神合璧忆","品阶":"彩","出处":"美食的俘虏","类别":"修行记忆","落点":"领域","说明":"传奇猎人与神之料理人联手开拓未知秘境、将万物灵气烹调化为护世神力的至高食道领域体悟。"},{"名称":"发奋丘温泉·红豆艾草馒头盒","品阶":"白","出处":"通灵王","类别":"丹药饮食","落点":"行囊","说明":"安娜严格特训后赏赐的松软热腾腾温泉馒头，食后熨帖五脏六腑并缓解苦修后的精神紧绷。"},{"名称":"麻仓叶·橙色随身听静心耳机","品阶":"白","出处":"通灵王","类别":"奇物","落点":"行囊","说明":"印有爪印徽记的复古轻便头戴耳机，戴上后流淌慵懒轻歌，隔绝外界嘈杂挑衅以保心平气和。"},{"名称":"木刀之龙·飞机头定型护额木刀","品阶":"白","出处":"通灵王","类别":"器物","落点":"行囊","说明":"梅宫龙之介精心打蜡的硬橡木重长刀，握感扎实趁手，适合初阶剑修演练劈砍发力。"},{"名称":"帕契族大赛·食宿通行银币袋","品阶":"白","出处":"通灵王","类别":"器物","落点":"钱包","说明":"通灵王大赛主办方发放的选手生活津贴袋，经位面规则自动折算为斗罗大陆金魂币。"},{"名称":"轰隆轰隆·阿伊努防寒滑雪板","品阶":"白","出处":"通灵王","类别":"器物","落点":"行囊","说明":"镌刻北国冰纹的蓝白双扣木滑板，踩踏于积雪冰面或沙坡可顺势高速滑行并灵巧腾跃。"},{"名称":"小山田万太·博学灵异词典","品阶":"白","出处":"通灵王","类别":"器物","落点":"行囊","说明":"厚如砖头的随身百科工具书，经本土化转译收录常见魂兽习性与奇异草木辨识要点，危急还能挡脸。"},{"名称":"道家五雷驱邪黄纸符袋","品阶":"白","出处":"通灵王","类别":"秘卷图纸","落点":"行囊","说明":"贵州道家分支绘制的轻便惊雷纸符，掷出炸响清脆电火花，驱散尸气迷雾并惊退毒蛇蝙蝠。"},{"名称":"可乐乐·蜂斗菜露水清凉饮","品阶":"白","出处":"通灵王","类别":"丹药饮食","落点":"行囊","说明":"大地小精灵采集阔叶晨露调制的清甜碧饮，润泽干渴咽喉并小幅加快风霜冻伤回暖。"},{"名称":"名刀春雨·阿弥陀丸古打刀","品阶":"黄","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"丧助千锤百炼赠予挚友的六百年前名刀，刃光清亮通透，传导魂力与武魂剑意毫无滞涩。"},{"名称":"恐山安娜·一零八零烦恼念珠","品阶":"黄","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"串联千余颗白骨菩提珠的修长念珠链，甩动缠绕可锁死狂暴怨魂波动并抽散中低阶精神幻术。"},{"名称":"道莲·马孙黄金中华斩马刀","品阶":"黄","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"雕饰龙纹吞口的沉重长柄大刀，策马或助跑冲锋挥劈势大力沉，可连轰乱舞刀芒压制正前方。"},{"名称":"帕契族·神谕呼叫器预警腕表","品阶":"黄","出处":"通灵王","类别":"奇物","落点":"行囊","说明":"十祭司发放的图腾电子护腕，当十丈内有敌意魂师悄然凝聚高能杀招时会微震亮光示警。"},{"名称":"阿弥陀流·后光刃双斩剑谱","品阶":"黄","出处":"通灵王","类别":"功法","落点":"功法","说明":"背对阳光跃起、借错位刀光一瞬间劈出十字交叠真空斩的经典武士剑技，刚猛利落。"},{"名称":"法斯特八世·骨骼接续绷带箱","品阶":"黄","出处":"通灵王","类别":"器物","落点":"辅助职业","说明":"深情医者改良的导能夹板与药浸白绷带，战后包扎骨裂错位伤患可令愈合期缩短一半。"},{"名称":"李白龙·导引气功弹腿秘传","品阶":"黄","出处":"通灵王","类别":"功法","落点":"功法","说明":"功夫巨星千锤百炼的寸劲拳脚与腾空连环飞踢法门，贴身短打节奏紧凑如暴风骤雨。"},{"名称":"马尔科·大天使光束眼镜框","品阶":"黄","出处":"通灵王","类别":"奇物","落点":"行囊","说明":"X律团干部风格的折光金丝镜框，注入光属性或精神力可看破一层障眼烟雾并校准射击准星。"},{"名称":"布都御魂之剑·古石灵媒短剑","品阶":"紫","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"麻仓家世代供奉的古朴双刃石剑，配合长刀双持可大幅凝练器武魂附着密度，化繁为简凝出剑魄。"},{"名称":"超灵体·器魂凝甲合璧诀","品阶":"紫","出处":"通灵王","类别":"功法","落点":"功法","说明":"摒弃庞大笨重外放虚影、将全部魂力高密度压缩进兵刃一点的控能秘诀，破防锋锐度倍增。"},{"名称":"麻仓叶·船到桥头自然直心印","品阶":"紫","出处":"通灵王","类别":"修行记忆","落点":"精神力","说明":"泰山崩于前而悠然微笑、在暗黑洞穴闭关磨出的澄明松弛心境，令魂技受干扰打断率大降。"},{"名称":"宝雷剑·道家引雷九节金鞭","品阶":"紫","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"道家传世神兵仿炼金光宝剑，剑脊分节吞吐紫电，直刺劈落可引动晴空落雷轰麻重甲敌手。"},{"名称":"超占事略决·阴阳五行调息篇","品阶":"紫","出处":"通灵王","类别":"秘卷图纸","落点":"行囊","说明":"大阴阳师麻仓叶王早年撰写的木火土金水生克行气残卷，研习可理顺多属性魂环流转冲突。"},{"名称":"巧克力爱情·美洲豹疾风爪套","品阶":"紫","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"寄宿狂风笑意与黑豹敏捷灵韵的利爪护手，挥爪如狂风吹散乌云，显著提升敏攻闪击频率。"},{"名称":"梅登贞德·圣少女纯银祈祷怀表","品阶":"紫","出处":"通灵王","类别":"奇物","落点":"辅助职业","说明":"浸染虔诚悲悯巫力的银白雕花怀表，握持祈祷可驱散队友身中恶毒蚀骨诅咒与梦魇侵袭。"},{"名称":"甲缚式超灵体·白鹄光甲秘卷","品阶":"红","出处":"通灵王","类别":"秘卷图纸","落点":"武魂","说明":"将高纯度魂力与武魂真意紧密披挂成白鹤羽翼轻甲的巅峰控灵秘卷，兼具高速滑翔与净光斩。"},{"名称":"五大精灵·红莲火灵源核碎片","品阶":"红","出处":"通灵王","类别":"天材地宝","落点":"魂环","说明":"地心原始火焰精灵洒落的一枚赤金火种晶，融入火系魂环或武魂可焚灭散逸毒瘴与阴邪魂力。"},{"名称":"麻仓叶王·观星读心灵视残忆","品阶":"红","出处":"通灵王","类别":"修行记忆","落点":"精神力","说明":"千年阴阳师洞察人心波澜与五行气机流转的深邃灵视记忆，交手前即可看穿对手虚晃假动作。"},{"名称":"五大精灵·雷电震鸣紫晶鼓槌","品阶":"红","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"凝聚九霄奔雷灵韵的紫玉短槌，敲击空气可震出连环雷鸣冲击波，贯穿重盾并麻痹敌群。"},{"名称":"恐山会面·猫又全宗千载护心铃","品阶":"红","出处":"通灵王","类别":"奇物","落点":"生效状态","说明":"见证凄美羁绊并消弭千年心魔的古铜小铃，系于腰间可替主人挡下一次致命灵魂冲击或背刺。"},{"名称":"萨蒂·大日慈悲拔苦掌印悟","品阶":"红","出处":"通灵王","类别":"修行记忆","落点":"天赋能力","说明":"ガンダーラ首领轻拍胸口缓解众生苦痛、柔劲卸开狂暴杀招的佛门慈悲体术记忆。"},{"名称":"超占事略决·一零八式全本真解","品阶":"金","出处":"通灵王","类别":"秘卷图纸","落点":"行囊","说明":"阴阳宗师集大成之五行流转与护身结界宝典，令魂师掌握风雨雷火生克转化，自创魂技事半功倍。"},{"名称":"五大精灵·大地重力琥珀源髓","品阶":"金","出处":"通灵王","类别":"血脉精粹","落点":"魂骨","说明":"星辰地脉厚重核心孕育的玄黄源髓，淬炼躯干与下肢魂骨，双足踏地时源源不断汲取大地护盾。"},{"名称":"帕契十祭司·黄金星辰歌谣笛","品阶":"金","出处":"通灵王","类别":"法宝","落点":"辅助职业","说明":"传承万年古老部落守护歌谣的纯金骨笛，吹奏可洗净十丈内狂暴煞气并稳幅增幅同伴全属性一成五。"},{"名称":"布都御魂·剑之精魂万岳斩意","品阶":"金","出处":"通灵王","类别":"修行记忆","落点":"武魂","说明":"麻仓叶融合大地厚重剑势、一剑挥出无声抚平万钧狂澜的圆融剑道极意，直指器武魂返璞归真境。"},{"名称":"伟大精神·万灵星河微光种子","品阶":"彩","出处":"通灵王","类别":"奇物","落点":"精神力","说明":"灵魂星海赐予的一点温暖金色星芒，融入精神之海铸就浩瀚澄澈识海，万般精神魅惑难撼分毫。"},{"名称":"五大自然源灵·五行共鸣圣环印","品阶":"彩","出处":"通灵王","类别":"天材地宝","落点":"领域","说明":"火风雨水土五缕纯净自然源灵交织的彩环圣印，展开生生不息的五行流转领域大幅增幅魂技威势。"},{"名称":"麻仓双子·阴阳和合太极本源玉","品阶":"彩","出处":"通灵王","类别":"法宝","落点":"行囊","说明":"化解千年宿命对立、将狂烈阳炎与恬淡清风融为一炉的温润太极双鱼玉，随身温养魂力圆融无漏。"},{"名称":"奈奈妈妈·爱心汉堡排便当","品阶":"白","出处":"家庭教师","类别":"丹药饮食","落点":"行囊","说明":"并盛町温暖家常煎制的肉汁汉堡排配米饭，食后抚慰挫败低落情绪并恢复两成体力。"},{"名称":"竹寿司·特选金枪鱼握寿司盘","品阶":"白","出处":"家庭教师","类别":"丹药饮食","落点":"行囊","说明":"山本刚店长清晨手握的新鲜海鱼寿司，清爽可口，迅速消除挥剑晨练后的手腕酸麻。"},{"名称":"并盛风纪委员·红底袖章","品阶":"白","出处":"家庭教师","类别":"器物","落点":"行囊","说明":"绣有风纪二字的笔挺红袖章，佩戴于左臂可在巡守驻地时微幅提升警觉性与凌厉气势。"},{"名称":"彭格列暗部·行动经费支票匣","品阶":"白","出处":"家庭教师","类别":"器物","落点":"钱包","说明":"西西里家族后勤拨付的欧陆金币汇票匣，经位面规则自动兑换为斗罗大陆金魂币。"},{"名称":"蓝波·波维诺十枚装手雷糖罐","品阶":"白","出处":"家庭教师","类别":"丹药饮食","落点":"行囊","说明":"做成迷你玩具手雷造型的葡萄味跳跳糖，含服在舌尖噼啪微跳，瞬间驱散冥想打瞌睡。"},{"名称":"风太·星象优劣速查笔记本","品阶":"白","出处":"家庭教师","类别":"奇物","落点":"行囊","说明":"记录晴雨地势利弊的轻巧手账本，战前翻阅可辅助判断当前场地对风火水系魂师的小幅宜忌。"},{"名称":"笹川了平·极限拳击缠手绷带","品阶":"白","出处":"家庭教师","类别":"器物","落点":"行囊","说明":"浸过药酒晒干的洁白棉质拳击护手带，紧密缠绕指掌关节可防止全力出拳时挫伤指骨。"},{"名称":"一平·饺子拳蒜香醒脑蒸笼","品阶":"白","出处":"家庭教师","类别":"丹药饮食","落点":"行囊","说明":"散发浓郁奇特蒜香的热气小笼饺，嗅闻或食用可冲散迷魂花香类低阶麻痹毒素。"},{"名称":"里包恩·死气弹爆发体验丸","品阶":"黄","出处":"家庭教师","类别":"丹药饮食","落点":"行囊","说明":"将拼死一搏意念封入糖衣的橘色药丸，捏碎吸入令额头燃起橙焰，五息内解除肌肉出力限制。"},{"名称":"列恩·形状记忆变色虫丝团","品阶":"黄","出处":"家庭教师","类别":"天材地宝","落点":"行囊","说明":"绿色变色龙吐出的奇异导能韧丝，织入软甲或武器握柄可完美记忆主人魂力频率防脱手。"},{"名称":"斯帕纳·死气瞄准战术隐形镜","品阶":"黄","出处":"家庭教师","类别":"器物","落点":"辅助职业","说明":"天才机械师研制的薄片导能护目镜，实时平衡左右手远程魂技释放对称度以防威力偏斜。"},{"名称":"狱寺隼人·二倍赤炎矢炸药匣","品阶":"黄","出处":"家庭教师","类别":"器物","落点":"行囊","说明":"改良瞬燃引线的银管导能爆弹十支，夹于指缝灌注魂力折射抛出可封锁对手左右闪避路线。"},{"名称":"山本武·时雨金时拟态竹刀","品阶":"黄","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"平日看似温润无害的剑道练习竹刀，唯施展凌厉水系或剑道战技瞬间方显露寒光真铁刃。"},{"名称":"彭格列特制·死气防弹黑西装","品阶":"黄","出处":"家庭教师","类别":"器物","落点":"行囊","说明":"掺入列恩韧丝纺织的修身黑西服，体面挺括且能耐受自身狂暴魂力外放灼烧而不破损。"},{"名称":"巴吉尔·死气丸柔炎回旋刃","品阶":"黄","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"门外顾问少年惯用的弧月形双持导炎手刃，附着雨属性柔滑魂力波动削弱敌方格挡力道。"},{"名称":"十年火箭筒·缓冲避险紫晶塞","品阶":"黄","出处":"家庭教师","类别":"奇物","落点":"行囊","说明":"波维诺家族奇异炮筒拆下的紫晶安全阀，捏碎可在原地留下一团粉紫浓烟并将自身弹退三丈。"},{"名称":"时雨苍燕流·攻防八式剑谱","品阶":"紫","出处":"家庭教师","类别":"功法","落点":"行囊","说明":"传承自战国杀阵的实战水月剑法秘录，含车轴雨突刺与筱突雨横削，招式洗练一气呵成。"},{"名称":"云雀恭弥·浮萍拐增殖铁拐对","品阶":"紫","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"乌黑冷冽的精钢T字双拐，注入紫炎般增殖魂力可弹出尖刺铁球锁链横扫中近距围攻者。"},{"名称":"毛线手套·X手套柔炎点火匣","品阶":"紫","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"印有罗马数字十的白绒织手套，催动魂力瞬间化为黑铁护手，掌心喷射橘金推进火流助空战。"},{"名称":"晴之匣·袋鼠汉我流急救拳袋","品阶":"紫","出处":"家庭教师","类别":"奇物","落点":"行囊","说明":"铭刻晴日徽记的黄铜方匣，注入魂力跃出光影袋鼠抛出一副活化护腕，加快伤口结痂与出拳频次。"},{"名称":"岚之匣·赤豹瓜分解怒爪印","品阶":"紫","出处":"家庭教师","类别":"奇物","落点":"行囊","说明":"铭刻飓风徽记的绯红方匣，唤出暴躁红纹小猫扑抓目标护体光罩，附带持续剥蚀分解劲。"},{"名称":"斯库瓦罗·剑帝百战喂招手札","品阶":"紫","出处":"家庭教师","类别":"秘卷图纸","落点":"行囊","说明":"瓦利亚作战队长击破百种流派长短兵刃记录的破招铁卷，详述看穿各系器武魂起手死角之法。"},{"名称":"零地点突破·初代凝冰手诀","品阶":"紫","出处":"家庭教师","类别":"功法","落点":"功法","说明":"进入沉静负状态将双手触碰到的异种狂暴火毒能量瞬间冻结成永不融化灵晶的逆转秘技。"},{"名称":"雨燕小次郎·镇静涤炎羽翎","品阶":"紫","出处":"家庭教师","类别":"天材地宝","落点":"行囊","说明":"雨属性匣兵器留下的湛蓝灵羽，嵌于衣襟或兵刃可洒下镇静细雨，迟滞敌方狂化燃血类增幅。"},{"名称":"零地点突破·改之吸能掌谱","品阶":"红","出处":"家庭教师","类别":"功法","落点":"行囊","说明":"泽田纲吉于实战创出的柔和接引掌法，迎着敌方纯能量魂技探掌缓冲并将其化作自身补充魂力。"},{"名称":"六道骸·六道轮回幻眸精粹","品阶":"红","出处":"家庭教师","类别":"血脉精粹","落点":"精神力","说明":"右眼浮现数字纹路的异色瞳力精粹，可在幻境编织、体术预判与斗志激发间轮转切换增幅。"},{"名称":"云之匣·针山球笼刺猬秘匣","品阶":"红","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"孤高浮云徽记紫黑匣，激发滚出密布尖刺的紫晶球壁封堵隘口或困锁对手，越挣扎球壁越厚。"},{"名称":"大空狮虎·纳兹石化解封匣","品阶":"红","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"橙金光芒跃动的大空纹章匣，唤出金鬃幼狮长啸调和异种能量，化作大氅披风硬抗并石化余波。"},{"名称":"X燃烧器·刚柔双炎对冲炮谱","品阶":"红","出处":"家庭教师","类别":"秘卷图纸","落点":"行囊","说明":"一手向后喷射柔炎稳固后坐重心、一手向前倾泻刚炎炽烈洪流的精密双掌平衡炮击奥义。"},{"名称":"西蒙家族·大地重力红炎晶","品阶":"红","出处":"家庭教师","类别":"天材地宝","落点":"魂骨","说明":"古里炎真一脉沉凝如山岳的地心赤晶，融入魂骨或土系武魂可生成高密度局部重力球牵制强敌。"},{"名称":"彭格列大空指环·原石觉醒戒","品阶":"金","出处":"家庭教师","类别":"法宝","落点":"行囊","说明":"镌刻初代首领包容意志的橙金羽翼指环，调和全身各属性魂环圆融贯通并唤醒超直感危机预知。"},{"名称":"里包恩·世界第一杀手特训忆","品阶":"金","出处":"家庭教师","类别":"修行记忆","落点":"天赋能力","说明":"彩虹之子在枪林弹雨中毫厘侧身、借地形死角一击制敌的宗师级临战反应与心理博弈记忆。"},{"名称":"彭格列初代·披风守护火炎印","品阶":"金","出处":"家庭教师","类别":"奇物","落点":"生效状态","说明":"乔托守护同伴信念凝结的漆黑金边披风纹章，危急张开包裹己身净化负面诅咒并卸去五成冲击。"},{"名称":"彩虹之子·澄澈七彩奶嘴仿晶","品阶":"金","出处":"家庭教师","类别":"天材地宝","落点":"魂环","说明":"剥离短命诅咒、汇聚晴雷岚雨雾云大空七色温和灵光的宝晶，深度洗练魂环纯度与属性协调。"},{"名称":"威尔帝·匣兵器微型能量构图","品阶":"金","出处":"家庭教师","类别":"秘卷图纸","落点":"辅助职业","说明":"疯狂科学家毕生钻研的将属性魂力封存入方寸指环方匣的精密蓝图，魂导师研习可获惊艳突破。"},{"名称":"死气终极零境界·超直感天心","品阶":"彩","出处":"家庭教师","类别":"修行记忆","落点":"精神力","说明":"心如晴空包容万物、看破一切伪装幻象与杀机源头的初代大空至高心境，令精神海澄明无漏。"},{"名称":"纵横时空之基石·三七同鸣圣徽","品阶":"彩","出处":"家庭教师","类别":"奇物","落点":"领域","说明":"指环、匣印与七彩灵韵三者平衡共鸣的璀璨圣徽，展开大空包容领域稳固全队气血并增幅合击。"},{"名称":"大空与大地·誓约之炎融合核","品阶":"彩","出处":"家庭教师","类别":"血脉精粹","落点":"武魂","说明":"苍穹包容橙炎与大地厚重赤炎跨越恩怨交融的双极源核，赋予武魂浮空推进与万钧重压双特性。"},{"名称":"黑色教团·食堂杰瑞特制甜派","品阶":"白","出处":"驱魔少年","类别":"丹药饮食","落点":"行囊","说明":"总部大厨杰瑞为亚连烘烤的热腾腾苹果肉桂派，驱散阴冷雨夜寒气并快速补充消耗体能。"},{"名称":"考姆伊室长·浓苦提神黑咖啡壶","品阶":"白","出处":"驱魔少年","类别":"丹药饮食","落点":"行囊","说明":"科学班熬夜赶工常备的特浓热咖啡保温壶，抿饮两口强效驱散连夜苦修或赶路的昏沉睡意。"},{"名称":"驱魔师制式·银十字防风黑长衣","品阶":"白","出处":"驱魔少年","类别":"器物","落点":"行囊","说明":"黑色教团裁缝部缝制的银扣立领长风衣，布料浸过净水药剂，耐脏防雨且微抗死气侵蚀。"},{"名称":"教团探索部队·差旅金镑皮夹","品阶":"白","出处":"驱魔少年","类别":"器物","落点":"钱包","说明":"玫瑰十字本部签发的远征食宿金镑袋，经位面规则自动兑换为斗罗大陆流通金魂币。"},{"名称":"无线魔偶·黑色球翼传声筒","品阶":"白","出处":"驱魔少年","类别":"器物","落点":"行囊","说明":"头生小黑翼的圆球通讯器一对，注入微量魂力可在十里范围内与持副机同伴清晰语音通话。"},{"名称":"神田优·清心荞麦冷面竹屉","品阶":"白","出处":"驱魔少年","类别":"丹药饮食","落点":"行囊","说明":"配清爽昆布酱汁的手打冷荞麦面，食后压下心头无名火气，适合剑修战前冷静收心。"},{"名称":"书翁一脉·速记火漆封印羽笔","品阶":"白","出处":"驱魔少年","类别":"器物","落点":"行囊","说明":"拉比随身做记录的墨绿羽毛笔，注入一丝精神力可在纸册上飞速誊录见闻图谱而不洇墨。"},{"名称":"恶魔血液中和·圣水白瓷喷瓶","品阶":"白","出处":"驱魔少年","类别":"丹药饮食","落点":"行囊","说明":"教团医疗班调配的洁净清泉喷剂，喷洒皮外浅伤可中和腥臭尸毒并防止伤口化脓感染。"},{"名称":"蒂姆恰比·金十字飞翼留影球","品阶":"黄","出处":"驱魔少年","类别":"奇物","落点":"行囊","说明":"克劳斯元帅留下的长尾巴金色圆球魔偶，温顺灵巧，可飞高十丈替主人俯瞰记录前方路况影像。"},{"名称":"拉比·大槌小槌伸缩铁印锤","品阶":"黄","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"镌刻火判纹章的便携短柄铁锤，喊出口令注入魂力可使锤头胀大如水缸轰砸地面震飞群敌。"},{"名称":"李娜丽·黑靴音速踏空足环","品阶":"黄","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"模仿装备型黑靴打造的暗银脚踝环，注入魂力踏击空气产生凝实音爆波，大幅强化腾跃踢技。"},{"名称":"亚连·十字架墓碑光盾护手","品阶":"黄","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"银白机械风十字纹护臂，左臂横架灌注魂力可撑开一面十字银光盾牌格挡利爪与毒弹。"},{"名称":"斯曼·风之守护气旋披肩","品阶":"黄","出处":"驱魔少年","类别":"器物","落点":"行囊","说明":"封存温和回旋气流的白银肩扣披肩，从高崖跌落或被重锤击飞时自动卷起风垫稳住身姿。"},{"名称":"库洛里·赤红强化咬合披风扣","品阶":"黄","出处":"驱魔少年","类别":"奇物","落点":"生效状态","说明":"古堡伯爵同款蝙蝠银胸扣，激活五息内气血沸腾提升两成扑击蛮力，但极耗体能易口渴。"},{"名称":"科学班·团服活性纤维修补匣","品阶":"黄","出处":"驱魔少年","类别":"器物","落点":"辅助职业","说明":"强尼研制的便携银丝喷雾匣，喷涂破损皮甲魂导衣可迅速编织修补缺口恢复八成防护度。"},{"名称":"书翁秘传·过目不忘心宫记忆法","品阶":"黄","出处":"驱魔少年","类别":"功法","落点":"精神力","说明":"将繁杂卷轴阵图分门别类归档于脑海书架的冥想记忆法，大幅加快研习新魂技与图纸速度。"},{"名称":"六幻·界虫一幻居合银太刀","品阶":"紫","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"神田优佩用的无锷黑鞘修长太刀，拔刀绿芒闪动间释放数道密集白色灵虫状气刃撕咬强敌。"},{"名称":"退魔之剑·白银大剑净化胎","品阶":"紫","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"镌刻十字圣纹的宽刃白银巨剑，劈中对手时剑光专涤邪秽怨毒魂力而温和绕过受胁迫人质。"},{"名称":"克劳斯·断罪者导魔转轮银枪","品阶":"紫","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"元帅惯用的华丽雕花白银长管手枪，填入自身魂力凝成必中追踪银光弹，连射六发破邪碎盾。"},{"名称":"米兰达·时之吸盘暂缓怀表盘","品阶":"紫","出处":"驱魔少年","类别":"奇物","落点":"行囊","说明":"铭刻齿轮时针的古铜圆盘，对重伤流血同伴展开十息停滞光圈，暂时止住恶化以待治疗魂师施救。"},{"名称":"神田·莲华生机不凋沙漏花","品阶":"紫","出处":"驱魔少年","类别":"天材地宝","落点":"行囊","说明":"玻璃罩内静静盛开的莹白圣洁莲花，置于行囊可感应主人气血亏空，危急时散落花瓣温补生机。"},{"名称":"拉比·火判天鼓乱打阵卷","品阶":"紫","出处":"驱魔少年","类别":"秘卷图纸","落点":"行囊","说明":"融合火印与雷印敲击虚空的范围战阵图卷，瞬间降下赤红火蛇与轰鸣雷光清扫五丈敌群。"},{"名称":"亚连·破灭之爪左眼洞察印","品阶":"紫","出处":"驱魔少年","类别":"奇物","落点":"行囊","说明":"化作齿轮十字微光的银色护目单片镜，戴上可清晰锁定藏匿黑雾中的邪魂怨灵弱点核心。"},{"名称":"神之道化·白衣圣洁披风冠","品阶":"红","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"纯白兜帽披风与银爪面具化成的灵巧轻铠，披肩可射出柔韧光丝摆荡高速位移并编织防御网。"},{"名称":"李娜丽·结晶型音枷血色铁环","品阶":"红","出处":"驱魔少年","类别":"血脉精粹","落点":"魂骨","说明":"驱魔师以自身鲜血与圣洁结晶凝练的赤晶踝骨源质，融入双腿魂骨赋予凌波踏海与暴风旋踢。"},{"名称":"诺亚方舟·第十四任奏者银键谱","品阶":"红","出处":"驱魔少年","类别":"秘卷图纸","落点":"领域","说明":"古老钢琴黑白琴键谱写的优美空间共鸣乐章，弹奏或吟唱可平定暴乱空间涟漪并构筑净白音域。"},{"名称":"缇奇·万物择取穿影手套","品阶":"红","出处":"驱魔少年","类别":"奇物","落点":"行囊","说明":"优雅白礼服绅士同款黑丝绒手套，激活一息内手掌可穿过薄层非魂导木石墙体探取对侧器物。"},{"名称":"克劳斯元帅·双圣洁统御战忆","品阶":"红","出处":"驱魔少年","类别":"修行记忆","落点":"天赋能力","说明":"传奇元帅从容同时驾驭两件迥异法器协同攻防的分神绝技记忆，大幅拔高双生武魂或左右互搏造诣。"},{"名称":"圣洁原石·翠绿十字立方碎晶","品阶":"红","出处":"驱魔少年","类别":"天材地宝","落点":"行囊","说明":"远古文明遗留的璀璨绿芒圣洁结晶块，镶嵌器武魂或锻入魂导器可赋予神圣破邪属性与灵性共鸣。"},{"名称":"圣洁之核·白翼光辉源初结晶","品阶":"金","出处":"驱魔少年","类别":"天材地宝","落点":"武魂","说明":"散发柔和圣歌清音的无瑕十字光晶，融入武魂本源使其进化出一重神圣涤荡光晕与越战越韧同步率。"},{"名称":"罗德·梦幻庭院安眠紫烛台","品阶":"金","出处":"驱魔少年","类别":"奇物","落点":"行囊","说明":"铭刻星月童话纹饰的银紫小烛台，宿营点亮可在意识中辟出静谧书屋深度磨练招式而肉身酣眠。"},{"名称":"奏者摇篮曲·灵魂镇魂白金怀表","品阶":"金","出处":"驱魔少年","类别":"法宝","落点":"精神力","说明":"流淌悠扬温柔钢琴八音盒旋律的白金怀表，掀盖奏响可平息狂暴兽魂反噬并抚慰重度精神创伤。"},{"名称":"赫布拉丝卡·预言圣洁温养茧露","品阶":"金","出处":"驱魔少年","类别":"丹药饮食","落点":"魂力等级","说明":"总部深渊守护圣女垂赐的纯白丝茧灵液，服下洗刷全身经脉杂质并将当前魂力推向瓶颈圆满。"},{"名称":"千年伯爵·黑伞星纹剑盾礼杖","品阶":"金","出处":"驱魔少年","类别":"法宝","落点":"行囊","说明":"顶端饰南瓜小偶的华贵漆黑长柄绅士伞，撑伞可卸开漫天箭雨能量波，拔出伞中细剑凌厉破甲。"},{"名称":"临界突破·百一同步神圣冠冕印","品阶":"彩","出处":"驱魔少年","类别":"修行记忆","落点":"武魂","说明":"驱魔师跨越生死考验与自身器魂达致人器如一、绽放璀璨十字光翼的无上同步境界体悟。"},{"名称":"纯白方舟·圣洁奏鸣净世域章","品阶":"彩","出处":"驱魔少年","类别":"奇物","落点":"领域","说明":"纯白圣城方舟凝缩的一枚八角白玉音徽，展开圣歌回荡领域，持续洗涤负面状态并稳固己方护盾。"},{"名称":"亚连沃克·左右双极救赎战心","品阶":"彩","出处":"驱魔少年","类别":"修行记忆","落点":"精神力","说明":"左手破魔护人、右手悲悯渡魂，哪怕遍体鳞伤亦绝不停下脚步的纯粹温柔剑心，升华精神本源。"},{"名称":"宇治银时丼·红豆盖饭特盛碗","品阶":"白","出处":"银魂","类别":"丹药饮食","落点":"行囊","说明":"热米饭堆成小山淋满甜腻蜜红豆的奇葩甜食，高糖热量瞬间冲散精神萎靡与战后低血糖手抖。"},{"名称":"坂田银时·冰镇草莓牛奶整箱","品阶":"白","出处":"银魂","类别":"丹药饮食","落点":"行囊","说明":"万事屋冰箱常备的粉白纸盒果味甜奶十二盒，畅饮一盒清甜顺滑，迅速安抚焦躁火气与疲乏。"},{"名称":"神乐·纸盒装酸爽醋昆布袋","品阶":"白","出处":"银魂","类别":"丹药饮食","落点":"行囊","说明":"夜兔少女随身嚼个不停的酸咸海带片，生津止渴且能防止长途行军晕船呕吐与口干舌燥。"},{"名称":"土方十四郎·狗粮特浓蛋黄酱瓶","品阶":"白","出处":"银魂","类别":"丹药饮食","落点":"行囊","说明":"真选组副长随身挤满菜肴的鹅黄高脂浓酱，淋于干硬行军干粮上可快速补充双倍油脂耐寒热量。"},{"名称":"万事屋委托·歌舞伎町银币罐","品阶":"白","出处":"银魂","类别":"器物","落点":"钱包","说明":"登势婆婆酒馆柜台攒下抵房租的江户小判金银币罐，经规则自动折算为斗罗大陆金魂币。"},{"名称":"冲田总悟·红眼珠补眠遮光眼罩","品阶":"白","出处":"银魂","类别":"器物","落点":"行囊","说明":"画着一双睁大红眼睛的搞笑丝绒睡眠眼罩，戴上小憩一刻钟即可深度放松酸涩双眸与紧绷神经。"},{"名称":"志村新八·本体黑框防碎眼镜","品阶":"白","出处":"银魂","类别":"奇物","落点":"行囊","说明":"存在感高达九成五的朴素黑框平光镜，戴上后目光清明冷静，不易被浮夸花哨的障眼虚招唬住。"},{"名称":"伊丽莎白·白木速写传讯举牌","品阶":"白","出处":"银魂","类别":"器物","落点":"行囊","说明":"桂小太郎挚友常用的翻页白木板一叠，在禁音结界或深水潜伏中无需开口即可清晰挥牌战术沟通。"},{"名称":"洞爷湖·电视购物星碎铁木刀","品阶":"黄","出处":"银魂","类别":"法宝","落点":"行囊","说明":"刀柄刻有洞爷湖三字的万年金刚树芯木刀，坚硬胜过凡间精钢，重劈碎石断铁而不伤敌性命。"},{"名称":"神乐·夜兔防晒铁骨紫阳伞","品阶":"黄","出处":"银魂","类别":"法宝","落点":"行囊","说明":"外覆防弹合金绸布的精巧紫伞，撑开可格挡箭雨烈日，伞尖灌注魂力更可连射密集凝气光弹。"},{"名称":"桂小太郎·攘夷畅快爆弹球袋","品阶":"黄","出处":"银魂","类别":"器物","落点":"行囊","说明":"圆滚滚画着引信的黑铁爆弹丸八枚，随手一抛炸开轰鸣气浪与浓密白烟，专司断后撤退与破墙。"},{"名称":"菊一文字RX·留声清锋打刀","品阶":"黄","出处":"银魂","类别":"法宝","落点":"行囊","说明":"真选组一番队队长佩用的锋利名刀，刀身轻快吹毛断发，刀柄暗扣轻按还能播放清脆战歌。"},{"名称":"服部全藏·摩利支天隐身苦无囊","品阶":"黄","出处":"银魂","类别":"器物","落点":"行囊","说明":"御庭番众首领调配的消光黑苦无与木遁伪装布卷，贴墙披覆可完美融入屋檐林影避开肉眼巡视。"},{"名称":"月咏·百华烟管银针暗器袋","品阶":"黄","出处":"银魂","类别":"器物","落点":"行囊","说明":"吉原护卫首领惯用的修长银烟管配三匣纤细飞针，吹吐清烟扰敌视线同时指缝连甩精准飞针。"},{"名称":"平贺源外·江户第一万能扳手箱","品阶":"黄","出处":"银魂","类别":"器物","落点":"辅助职业","说明":"歌舞伎町老技师倾囊相授的机巧工具箱，加装酱油润滑槽，拆修魂导器与机括暗器速度倍增。"},{"名称":"志村妙·微笑焦黑震慑暗物质饼","品阶":"黄","出处":"银魂","类别":"奇物","落点":"行囊","说明":"表面散发马赛克紫黑微光的恐怖煎蛋饼，绝不可自行吞食，抛掷碎裂散发奇味令凶兽头晕退避。"},{"名称":"白夜叉·尸山血海野战剑意忆","品阶":"紫","出处":"银魂","类别":"修行记忆","落点":"功法","说明":"毫无名门剑谱套路、纯粹在万军泥泞中滚爬磨砺出的刁钻变招与求生本能，极擅混战绝境翻盘。"},{"名称":"夜兔族·战鬼狂力红伞血髓","品阶":"紫","出处":"银魂","类别":"血脉精粹","落点":"行囊","说明":"宇宙最强战斗民族天生神力的气血凝粹，大幅强化拳脚抓掷力量与阴雨夜间体能恢复速率。"},{"名称":"妖刀村麻纱·宅魂燃志太刀","品阶":"紫","出处":"银魂","类别":"法宝","落点":"行囊","说明":"土方偶得的锋锐无匹黑柄名刀，已洗去让人变废宅的滑稽怨念，唯留守护同伴时刀芒暴涨三分。"},{"名称":"小玉·芙蓉女仆机巧核心晶","品阶":"紫","出处":"银魂","类别":"奇物","落点":"辅助职业","说明":"流淌温柔翠绿光芒的精密齿轮晶核，嵌入傀儡或定装魂导器可赋予流畅辅助瞄准与过热保护。"},{"名称":"高杉晋助·紫蝶三味线杀伐琴拨","品阶":"紫","出处":"银魂","类别":"法宝","落点":"行囊","说明":"象牙雕琢染紫的锋利琴拨，既可拨动琴弦释放凄艳音波震慑心神，亦可夹于指间化作近身暗刃。"},{"名称":"柳生九兵卫·神速一刀流眼罩谱","品阶":"紫","出处":"银魂","类别":"秘卷图纸","落点":"行囊","说明":"名门柳生家神速拔刀连斩秘传剑卷，教你屏息凝神在眨眼间挥出肉眼难辨的扇形密集刀光。"},{"名称":"阿音百音·狛犬守护净灵铃","品阶":"紫","出处":"银魂","类别":"奇物","落点":"行囊","说明":"镇守龙脉祭坛双子巫女祈福的白玉铜铃，摇响可安抚定春般狂暴巨兽戾气并稳固周遭地脉灵气。"},{"名称":"星海坊主·弑神猎人崩山掌忆","品阶":"红","出处":"银魂","类别":"修行记忆","落点":"行囊","说明":"宇宙最强异形猎人赤手空拳搏杀遮天巨兽的发力记忆，教你精准轰击庞然大物关节薄弱重心。"},{"名称":"定春·犬神觉醒白毛护心玉","品阶":"红","出处":"银魂","类别":"天材地宝","落点":"行囊","说明":"巨大白犬守护神褪下绒毛与纯净龙脉凝成的暖白玉佩，危急时浮现白犬光影咆哮震退四方扑击。"},{"名称":"神威·明王春雨狂笑连击拳谱","品阶":"红","出处":"银魂","类别":"功法","落点":"行囊","说明":"春雨第七师团长不避锋芒、贴身顶着冲击连轰百拳击穿重甲的狂傲近战体术，越战气势越凶。"},{"名称":"泥水次郎长·侠客居合瞬拔战忆","品阶":"红","出处":"银魂","类别":"修行记忆","落点":"天赋能力","说明":"歌舞伎町大侠看似佝偻漫步、实则在擦肩一刹那风雷拔刀震断对手兵刃的巅峰老辣刀意。"},{"名称":"天导众·黑绳龙脉导能锡杖","品阶":"红","出处":"银魂","类别":"法宝","落点":"行囊","说明":"奈落首领胧惯用的暗金禅杖，杖底顿地可借一缕脚下大地灵脉震荡经脉穴位并射出破空钢针。"},{"名称":"冲田三叶·微辣仙贝温情护符袋","品阶":"红","出处":"银魂","类别":"奇物","落点":"精神力","说明":"封存温柔姐弟羁绊的绯红御守锦囊，濒临走火入魔或精神崩溃边缘时唤醒理智并回涌三成魂力。"},{"名称":"吉田松阳·松下村塾护心剑道讲义","品阶":"金","出处":"银魂","类别":"秘卷图纸","落点":"精神力","说明":"恩师手书关于立身护己、寻觅自己武士之道的泛黄剑理册页，深度升华器武魂剑心与道心韧性。"},{"名称":"阿尔塔纳·星球龙脉翠绿晶簇","品阶":"金","出处":"银魂","类别":"天材地宝","落点":"行囊","说明":"星球地脉奔涌凝结的璀璨翠绿能源晶簇，既可作顶阶魂导核心，贴身炼化亦大幅加快气血恢复。"},{"名称":"虚之影·八咫乌残影点穴剑忆","品阶":"金","出处":"银魂","类别":"修行记忆","落点":"行囊","说明":"活过五百载岁月的至高剑豪精准截断敌方发力经络、万军丛中鬼魅腾挪的无漏死角剑术记忆。"},{"名称":"源外老爹·黄金机巧龙脉重炮图","品阶":"金","出处":"银魂","类别":"秘卷图纸","落点":"辅助职业","说明":"融合江户木工机巧与高能晶石导流的巨型聚能炮结构图卷，供高阶魂导师研习定装炮台精髓。"},{"名称":"定春与狛子·天地双神龙脉玉髓","品阶":"金","出处":"银魂","类别":"血脉精粹","落点":"魂骨","说明":"司掌攻伐与守护的一对神犬本源玉髓，淬炼躯干魂骨与兽武魂，赋予铜皮铁骨与澎湃气血耐力。"},{"名称":"坂田银时·护佑日常不折银之魂","品阶":"彩","出处":"银魂","类别":"修行记忆","落点":"武魂","说明":"纵使手握凡木亦敢迎斩漫天神魔、拼尽一切守住身边灯火的璀璨银色剑魂，令武魂迸发破限锋芒。"},{"名称":"阿尔塔纳源泉·生生不息龙脉之心","品阶":"彩","出处":"银魂","类别":"天材地宝","落点":"魂环","说明":"星球大地脉动孕育的一滴温润碧金源露，重塑干涸受损根骨经脉，赋予深厚绵长的气血再生活力。"},{"名称":"万事屋旗帜·羁绊同心守护域印","品阶":"彩","出处":"银魂","类别":"奇物","落点":"领域","说明":"染有风霜糖香与欢声笑语的黑白书字旗印，展开热血不屈领域，域内全队免疫恐惧且韧性大增。"},{"名称":"漩涡一族·金刚封锁生命血髓","品阶":"紫","出处":"火影忍者","类别":"血脉精粹","落点":"天赋能力","说明":"漩涡族人磅礴耐力与金色封魔锁链血脉因子，拓宽气血续航并可凝出光链束缚凶兽。"},{"名称":"白打·四枫院贴身寸劲拳谱","品阶":"黄","出处":"死神","类别":"功法","落点":"行囊","说明":"隐秘机动部队徒手卸兵与贴身短打体术册页，适合器武魂离手时近身反制周旋。"},{"名称":"露娜利亚·背火刚躯血统因子","品阶":"红","出处":"海贼王","类别":"血脉精粹","落点":"生效状态","说明":"红土大陆远古炎灾种族血脉精粹，背后燃起赤焰时高额减免伤势，熄焰时爆发极速。"},{"名称":"鹤仙流·排球拳连环抛击谱","品阶":"白","出处":"龙珠","类别":"功法","落点":"行囊","说明":"武道会趣味近战连击拳谱，将对手挑浮半空后借垫球托举节奏连轰三记重扣砸地。"},{"名称":"揍敌客·百毒淬血暗步精粹","品阶":"紫","出处":"全职猎人","类别":"血脉精粹","落点":"天赋能力","说明":"杀手家族世代浸药磨砺的抗毒电抗血脉凝露，炼化可显著减轻神经麻痹与虫蛇奇毒。"},{"名称":"魔界修罗·赤纹狂战血精瓶","品阶":"紫","出处":"幽游白书","类别":"血脉精粹","落点":"行囊","说明":"魔界上位斗士凝炼的赤红战血精粹，服下淬体可在激战浮现暗红气纹增幅近战抗击打。"},{"名称":"钢牙·妖狼族疾风腿血精粹","品阶":"黄","出处":"犬夜叉","类别":"血脉精粹","落点":"行囊","说明":"东国妖狼少主迅捷如旋风的腿部妖血精华，可涂抹炼化以拔升奔袭耐力与蹬跃步速。"},{"名称":"白影双龙·光暗圣影龙鳞髓","品阶":"红","出处":"妖精的尾巴","类别":"血脉精粹","落点":"行囊","说明":"剑咬之虎双龙交融的白光与黑影灭龙精粹，辅助光暗属性魂师施展潜影突袭与圣白吐息。"},{"名称":"巨人族·大地共鸣厚土血髓","品阶":"紫","出处":"七大罪","类别":"血脉精粹","落点":"魂骨","说明":"古老大地种族与岩层亲和共鸣的琥珀骨髓，融入魂骨可令土石系防御魂技更为厚重凝实。"},{"名称":"佐拉·灰烬反击陷阱阵法诀","品阶":"黄","出处":"黑色五叶草","类别":"功法","落点":"行囊","说明":"平民骑士钻研的地面隐蔽刻阵法门，耗费少许时间布下延时反弹阵，阴人防偷袭奇效。"},{"名称":"猿武·百兆细胞同频发力诀","品阶":"金","出处":"美食的俘虏","类别":"功法","落点":"功法","说明":"百兽之王马王秘境传承的全身细胞整齐划一震颤卸力与轰拳圣典，令每分魂力零损耗爆发。"},{"名称":"麻仓家·巫门修验静坐呼吸法","品阶":"白","出处":"通灵王","类别":"功法","落点":"行囊","说明":"出云古世家观想自然山风吐纳的入门呼吸谱，温和理顺夜间冥想气息并减少走神。"},{"名称":"瓦利亚·暗杀部队敛息步法谱","品阶":"黄","出处":"家庭教师","类别":"功法","落点":"行囊","说明":"独立暗杀部队黑衣干部夜行潜入的无声落地步谱，消除靴底踏叶声响并收敛杀机。"},{"名称":"诺亚一族·暗纹共鸣守护血晶","品阶":"紫","出处":"驱魔少年","类别":"血脉精粹","落点":"其他","说明":"剥离憎恶本能后封存的暗金圣痕血晶，结下同伴守护印记后可在十丈内感知挚友安危。"},{"名称":"远坂家魔力红茶罐","品阶":"白","出处":"Fate/型月","类别":"丹药饮食","落点":"行囊","说明":"优雅锡罐红茶，在斗罗中饮后半日内舒缓冥想疲惫并微顺经脉魂力运转。"},{"名称":"言峰教会激辛麻婆豆腐","品阶":"白","出处":"Fate/型月","类别":"丹药饮食","落点":"生效状态","说明":"滚烫辛辣料理，在斗罗中食之激发气血燥热，短时微涨近战抗寒与痛觉耐受。"},{"名称":"冬木圣堂黑键（一束）","品阶":"白","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"代行者投掷钢剑，注入魂力即凝成三尺锋刃，宜初阶魂师当作破邪暗器连投。"},{"名称":"迦勒底量化QP钱袋","品阶":"白","出处":"Fate/型月","类别":"奇物","落点":"钱包","说明":"概念结晶灵子袋，按斗罗当前部自动折算两百金魂币或等值联邦币、斗罗币。"},{"名称":"卫宫宅邸竹刀习练具","品阶":"白","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"重心极稳的剑道竹刀，初阶魂师晨练挥劈可矫正发力姿态并稳固下盘根基。"},{"名称":"种火微晶（银辉簇）","品阶":"白","出处":"Fate/型月","类别":"天材地宝","落点":"魂力等级","说明":"迦勒底经验灵火结晶，在斗罗中捏碎吸纳可省却数日苦修，微增自身魂力积蓄。"},{"名称":"魔术回路启蒙导引图","品阶":"白","出处":"Fate/型月","类别":"秘卷图纸","落点":"行囊","说明":"时钟塔基础冥想图谱，在斗罗中助初学者梳理细微经络，略减行功走岔风险。"},{"名称":"藤丸立香应急礼装绷带","品阶":"白","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"附有基础止血术式的医用布带，战后包扎可速止皮肉外伤并微缓魂力溃散。"},{"名称":"愚者之锁灵铁链","品阶":"白","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"浸透灵气的灰黑锁链段，在斗罗中可熔入暗器或百锻兵刃以提升韧性与缠绕力。"},{"名称":"库·丘林卢恩避矢石","品阶":"黄","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"刻有北欧原初符文的鹅卵石，佩于腰间可微增对远程暗器与飞行魂技的闪避直觉。"},{"名称":"远坂凛五色宝石匣","品阶":"黄","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"封存精纯元素魔力的五枚宝石，在斗罗中掷出可瞬发堪比魂尊一击的五行爆破。"},{"名称":"干将·莫邪双剑仿胚","品阶":"黄","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"红A常用黑白阴阳双短剑，在斗罗中双持对敌具磁石般互引卸力与招架回旋之妙。"},{"名称":"圣骸布护腕残片","品阶":"黄","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"赤红圣布裁成的护腕，在斗罗中可缠缚暴走魂力或邪气侵蚀，稳固受伤经脉。"},{"名称":"美狄亚高速神言抄页","品阶":"黄","出处":"Fate/型月","类别":"秘卷图纸","落点":"行囊","说明":"神代魔女音节手札，在斗罗中研习后可缩短复杂魂技或魂导法阵的前置蓄力间隙。"},{"名称":"卫宫家冬日暖胃竹笋饭","品阶":"黄","出处":"Fate/型月","类别":"丹药饮食","落点":"生效状态","说明":"卫宫大厨匠心家常菜，在斗罗中食后温养脾胃气血，整日赶路与苦修体力充沛。"},{"名称":"混沌之爪兽骨尖","品阶":"黄","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"幻想种奇美拉利爪，在斗罗中适合嵌作近战拳套或千锻利刃锋尖，附撕裂流血效用。"},{"名称":"李书文八极无二打拳忆","品阶":"黄","出处":"Fate/型月","类别":"修行记忆","落点":"功法","说明":"神枪宗师刚猛寸劲记忆，在斗罗中贴身短打可凭震脚崩拳穿透敌方浅层护体魂力。"},{"名称":"阿特拉斯院防尘炼金服","品阶":"黄","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"织入轻量化魔术纤维的制服，在斗罗中兼具抗酸毒、隔微火与敏捷闪避之便。"},{"名称":"万符必应破戒短匕","品阶":"紫","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"曲刃背刺魔匕，在斗罗中刺中敌身不造重创，但可强行解除其一层增幅魂技或护盾。"},{"名称":"卫宫士郎·投影锻造记忆","品阶":"紫","出处":"Fate/型月","类别":"修行记忆","落点":"辅助职业","说明":"解析兵刃构造与历史之感悟，在斗罗中大幅精进锻造锤感，亦可耗魂力凝临时虚刃。"},{"名称":"刺穿死棘之枪（投掷仿枪）","品阶":"紫","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"赤红魔枪残制，在斗罗中耗魂力突刺时枪尖带诡折追踪之势，令同阶对手极难招架。"},{"名称":"宝石魔术·元素转换秘册","品阶":"紫","出处":"Fate/型月","类别":"秘卷图纸","落点":"辅助职业","说明":"埃德菲尔特与远坂流储魔术，在斗罗中可将平日盈余魂力封入玉石，战时瞬发调用。"},{"名称":"龙牙兵召唤骨哨","品阶":"紫","出处":"Fate/型月","类别":"奇物","落点":"行囊","说明":"镶嵌古龙碎牙的骨哨，吹响并注魂力可从泥土唤出四具相当于大魂师至魂尊的骨卫。"},{"名称":"黄金律·财源聚敛纹章","品阶":"紫","出处":"Fate/型月","类别":"奇物","落点":"钱包","说明":"英雄王逸散的一缕财运灵印，按斗罗当部折算两千金魂币等值资产并增商贸顺遂感。"},{"名称":"齐格飞恶龙心血滴","品阶":"紫","出处":"Fate/型月","类别":"血脉精粹","落点":"魂骨","说明":"法夫纳龙血稀释晶滴，在斗罗中炼化后体表生坚韧龙气膜，提升躯干抗击与火抗。"},{"名称":"虚数魔术·影袋礼装","品阶":"紫","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"间桐樱系虚数口袋手帕，在斗罗中折为十立方稳固储物魂导器，更可短暂潜影匿踪。"},{"名称":"三划令咒刻印（残印）","品阶":"红","出处":"Fate/型月","类别":"秘卷图纸","落点":"生效状态","说明":"手背赤红圣痕，在斗罗中每耗一划可令自身魂力瞬间暴涨或强行瞬移脱出同阶死局。"},{"名称":"无限剑制·心象剑冢残印","品阶":"红","出处":"Fate/型月","类别":"修行记忆","落点":"领域","说明":"荒原齿轮心象投影，在斗罗中化作器武魂专属剑域，域内百刃齐鸣增幅剑系攻速。"},{"名称":"无毁的湖光圣剑","品阶":"红","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"精灵锻造的骑士长剑，在斗罗中永不卷刃，注入魂力可激发水光剑芒并小幅强健体魄。"},{"名称":"苍崎青子魔弹回旋记忆","品阶":"红","出处":"Fate/型月","类别":"修行记忆","落点":"功法","说明":"魔道破坏者高密度魔力轰击术，在斗罗中可将普通无属性魂力压缩成极速破甲光弹。"},{"名称":"天之锁·恩奇都残链","品阶":"红","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"黄金锁链截段，在斗罗中对携神圣、天使、龙族或高血脉威压之敌束缚力显著倍增。"},{"名称":"海伦娜灵子圣杯微滴","品阶":"红","出处":"Fate/型月","类别":"天材地宝","落点":"魂力等级","说明":"高纯度以太凝露，在斗罗中服食可涤荡暗伤并夯实魂力根基，推动当前等级稳步跃升。"},{"名称":"黑枪·黑之枪管仿制铳","品阶":"紫","出处":"Fate/型月","类别":"器物","落点":"行囊","说明":"阿特拉斯院第五真说概念狙击器，在斗罗中折为破魔定装魂导枪，专穿高浓魂力护罩。"},{"名称":"斯卡哈·影之国枪术真传","品阶":"红","出处":"Fate/型月","类别":"修行记忆","落点":"功法","说明":"弑神枪师千锤百炼武艺结晶，在斗罗中令长柄武魂枪法臻至入微并附凌厉杀伐气势。"},{"名称":"梅林·阿瓦隆花庭幻梦杖","品阶":"金","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"梦魇半魔花之权杖，在斗罗中展开繁花幻境滋养己方全队精神与魂力，并惑乱敌方视听。"},{"名称":"王之财宝·黄金涟漪匙","品阶":"金","出处":"Fate/型月","类别":"法宝","落点":"天赋能力","说明":"赤金钥匙纹章，在斗罗中开辟百立方金色涟漪宝库，并可将库内收藏兵刃化光雨齐射。"},{"名称":"十二试炼·不屈石肤骨印","品阶":"金","出处":"Fate/型月","类别":"血脉精粹","落点":"魂骨","说明":"大英雄赫拉克勒斯神性残髓，在斗罗中融入躯干魂骨位，受同种属性重击后抗性递增。"},{"名称":"炽天覆七重圆环（投影盾）","品阶":"金","出处":"Fate/型月","类别":"法宝","落点":"领域","说明":"七瓣紫红花形光盾，在斗罗中层层叠御远程魂导炮与爆裂魂技，每碎一瓣卸去巨力。"},{"名称":"玛修·雪花之壁圆盾","品阶":"红","出处":"Fate/型月","类别":"器物","落点":"武魂","说明":"亚从者十字重盾，在斗罗中唯有守护信念越盛盾防越坚，为身后同伴分担精神与魂技冲击。"},{"名称":"魔道元帅·平行演算手札","品阶":"金","出处":"Fate/型月","类别":"秘卷图纸","落点":"精神力","说明":"泽尔里奇批注的晶石魔导卷，在斗罗中拓展精神之海多线推演能力，魂导与斗铠设计大进。"},{"名称":"红龙心脏·不列颠炉芯","品阶":"金","出处":"Fate/型月","类别":"血脉精粹","落点":"武魂","说明":"亚瑟王魔力炉心精粹，在斗罗中化作体内澎湃龙血气旋，大幅提升魂力上限与爆发纯度。"},{"名称":"迦勒底圣晶石璀璨簇","品阶":"红","出处":"Fate/型月","类别":"天材地宝","落点":"魂环","说明":"浓缩可能性之七彩晶簇，在斗罗中炼化可纯化一枚魂环的驳杂魂力并微升其契合年限。"},{"名称":"宝石翁·第二法碎晶","品阶":"彩","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"折射万华镜光辉的宝石碎片，在斗罗中借平行星辉快速回充魂力，并可偏折一次必杀锁定。"},{"名称":"遗世独立的理想乡（初封鞘）","品阶":"彩","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"金蓝妖精剑鞘，在斗罗中温养气血快速愈伤，危急时展开一息隔绝同阶攻伐的净土光障。"},{"名称":"誓约胜利之剑（风王封态）","品阶":"彩","出处":"Fate/型月","类别":"法宝","落点":"行囊","说明":"缠绕无形风王结界的圣剑，在斗罗中随境界逐道解封，极致解放可斩出涤荡邪祟的黄金光洪。"},{"名称":"乖离剑·初源断层剑纹","品阶":"彩","出处":"Fate/型月","类别":"法宝","落点":"武魂","说明":"三段赤黑旋转圆柱奇剑仿体，在斗罗中高速旋切空间气流，可撕裂同阶领域与复合护罩。"},{"名称":"冠位灵基·星辰冠冕印","品阶":"彩","出处":"Fate/型月","类别":"修行记忆","落点":"精神力","说明":"人理守护者的璀璨灵基烙印，在斗罗中全方位锤炼精神之海与武魂本源，逆境战意愈炽。"},{"名称":"第三法·天之杯灵魂凝露","品阶":"金","出处":"Fate/型月","类别":"丹药饮食","落点":"精神力","说明":"灵魂物质化圣露微滴，在斗罗中饮后令精神之海凝练如晶，大幅降低魂核凝聚与反噬风险。"},{"名称":"伽蓝之堂清心煎茶","品阶":"白","出处":"空之境界","类别":"丹药饮食","落点":"行囊","说明":"苍崎橙子事务所常备苦茶，在斗罗中饮之澄澈杂念，微减夜战困倦与低阶幻象干扰。"},{"名称":"两仪家道场奉纳竹刀","品阶":"白","出处":"空之境界","类别":"器物","落点":"行囊","说明":"古流剑术修习竹剑，在斗罗中握持演武有助于磨砺轻灵步法与贴身收放的刃感。"},{"名称":"黑桐干也街巷寻踪札","品阶":"白","出处":"空之境界","类别":"修行记忆","落点":"其他","说明":"如常人般细致入微的搜集习惯，在斗罗城镇打探宗门秘闻与拍卖线索时极易寻得盲点。"},{"名称":"草莓哈根达斯冷饮盒","品阶":"白","出处":"空之境界","类别":"丹药饮食","落点":"生效状态","说明":"两仪式偏爱的冰甜冷食，在斗罗中食后平复杀伐躁郁心绪，微缓精神力透支后的刺痛。"},{"名称":"观布子母水晶占球","品阶":"黄","出处":"空之境界","类别":"奇物","落点":"行囊","说明":"小巷占卜师的澄澈水晶球，在斗罗中注精神力凝视可模糊感应近期潜藏杀机之方位。"},{"名称":"巫条雾绘浮游俯瞰符","品阶":"黄","出处":"空之境界","类别":"功法","落点":"精神力","说明":"二重存在视觉灵符，在斗罗中激发可将一缕视觉升至十丈高空俯瞰地形与伏兵动向。"},{"名称":"红衣俯瞰短夹克","品阶":"黄","出处":"空之境界","类别":"器物","落点":"行囊","说明":"绯红牛皮短外套，内衬轻韧魔术丝，在斗罗夜行巷战中轻便防割且丝毫不滞腾挪身法。"},{"名称":"黑桐鲜花发火手套","品阶":"黄","出处":"空之境界","类别":"器物","落点":"行囊","说明":"见习魔术师打火皮手套，在斗罗中响指注入少许魂力即可引燃近身火束，专克藤蔓蛛网。"},{"名称":"九字兼定·退魔短刀","品阶":"紫","出处":"空之境界","类别":"器物","落点":"行囊","说明":"两仪式随身古铭短刃，在斗罗中对怨灵、邪魂师障气及虚幻分身具备敏锐切裂之效。"},{"名称":"浅上藤乃·痛觉螺旋印","品阶":"紫","出处":"空之境界","类别":"血脉精粹","落点":"精神力","说明":"左旋右拧的念动异能，在斗罗中以双目锁定目标可远程拧曲细窄器物或扰乱敌肢发力。"},{"名称":"臙条巴·疾驰逃生靴","品阶":"黄","出处":"空之境界","类别":"器物","落点":"行囊","说明":"烙有短跑执念的轻便布鞋，在斗罗中危急撤离时双腿爆发速增三成，利于脱离合围。"},{"名称":"玄雾皋月·伪神记忆晶","品阶":"黄","出处":"空之境界","类别":"天材地宝","落点":"行囊","说明":"统一语言的催眠暗示晶石，在斗罗中捏碎可令周围心神薄弱者一息恍惚遗忘刚才动作。"},{"名称":"荒耶宗莲·六道境界阵图","品阶":"红","出处":"空之境界","类别":"秘卷图纸","落点":"行囊","说明":"止境、灭境复合结界卷轴，在斗罗中布设于驻地可迟滞闯入者身法并削弱其魂力感知。"},{"名称":"苍崎橙子·卢恩人偶躯壳","品阶":"红","出处":"空之境界","类别":"法宝","落点":"行囊","说明":"最高位人偶师精制替身偶，在斗罗中滴血温养后可替本体承受一次致命重创而代碎。"},{"名称":"白纯里绪·兽化血晶散","品阶":"紫","出处":"空之境界","类别":"丹药饮食","落点":"生效状态","说明":"起源唤醒的狂化红晶，在斗罗中绝境吞服可激发凶悍兽性，攀爬、扑咬与痛觉麻木大涨。"},{"名称":"久远寺有珠·童话魔兽匣","品阶":"紫","出处":"空之境界","类别":"奇物","落点":"行囊","说明":"传承自魔女的玻璃小匣，在斗罗中注魂力可放出迷雾知更鸟探路或化棘藤阻敌追击。"},{"名称":"两仪织·杀人考察剑忆","品阶":"红","出处":"空之境界","类别":"修行记忆","落点":"功法","说明":"阳之人格纯粹利落的斩击经验，在斗罗中令刀剑近战招式洗尽铅华，专寻破绽一击断势。"},{"名称":"橙子封印指定·吞噬魔眼盒","品阶":"红","出处":"空之境界","类别":"法宝","落点":"行囊","说明":"黑框眼镜压制的古老魔兽匣，在斗罗中掀盖一瞥可吞噬前方一道同阶能量型飞行魂技。"},{"名称":"直死之魔眼·死线观想印","品阶":"彩","出处":"空之境界","类别":"血脉精粹","落点":"精神力","说明":"窥探万物结构裂隙的虹彩瞳印，在斗罗中随精神力解封，看破敌方护罩与魂技流转死点。"},{"名称":"根源之涡·肉体剑极真意","品阶":"金","出处":"空之境界","类别":"修行记忆","落点":"天赋能力","说明":"「　」之虚无剑境残韵，在斗罗中持真刀进入空明无我之态，大幅无视幻术与精神威压并增斩威。"},{"名称":"喜久水庵毛豆生奶油大福","品阶":"白","出处":"咒术回战","类别":"丹药饮食","落点":"行囊","说明":"五条悟力荐仙台甜点，在斗罗中食后迅速补充脑力糖分，舒缓精神之海推演后的酸胀。"},{"名称":"狗卷家特调润喉清音露","品阶":"白","出处":"咒术回战","类别":"丹药饮食","落点":"行囊","说明":"咒言师随身护嗓药剂，在斗罗中饮下可清润咽喉经脉，连发音波类魂技不易嘶哑反伤。"},{"名称":"屠坐魔·附咒短猎刀","品阶":"白","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"浸染稳固咒力的四级猎刀，在斗罗中无需注入过多魂力即可切裂低阶幽魂与百年魂兽皮。"},{"名称":"高专黑框防窥咒力镜","品阶":"白","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"禅院真希同款特制眼镜，在斗罗中佩戴可清晰辨识隐逸怨气、残余魂力轨迹与暗处陷阱。"},{"名称":"夜蛾正道咒骸棉偶芯","品阶":"白","出处":"咒术回战","类别":"奇物","落点":"行囊","说明":"注入自主律动的布偶内核，在斗罗中置入木偶可做陪练沙包，磨炼初阶魂师拳脚反应。"},{"名称":"帐·暗幕遮蔽符钉","品阶":"白","出处":"咒术回战","类别":"秘卷图纸","落点":"行囊","说明":"由外而暗的黑幕简符，在斗罗中插地激发可笼罩百步小院，遮蔽凡人与低阶魂师视线。"},{"名称":"七海建人·十划缠布钝刀","品阶":"黄","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"缠满麻布的宽背短砍刀，在斗罗中配合三七分点位劈斩，可对敌方防具薄弱处造暴击重创。"},{"名称":"钉崎野蔷薇·刍灵铁钉匣","品阶":"黄","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"配铁锤与二十四枚咒钉，在斗罗中以魂力震锤射钉，命中敌体后响指即可引爆滞留魂力。"},{"名称":"新阴流·简易领域心得","品阶":"黄","出处":"咒术回战","类别":"功法","落点":"领域","说明":"弱者自保的拔刀圆阵，在斗罗中立定双足张开两丈气圈，可削弱敌方领域压制并迎击近敌。"},{"名称":"东堂葵·不义游戏拍手忆","品阶":"黄","出处":"咒术回战","类别":"修行记忆","落点":"天赋能力","说明":"清脆拍掌换位战技感悟，在斗罗团战中耗魂力拍手可与十丈内灌注魂力的石块或队友互换身位。"},{"名称":"冥冥乌鸦共视黑羽","品阶":"黄","出处":"咒术回战","类别":"天材地宝","落点":"行囊","说明":"炼制过的漆黑鸦羽，在斗罗中贴于额角可与附近飞鸟短暂共享视野，侦察密林兽踪。"},{"名称":"家入硝子·微光止血烟糖","品阶":"黄","出处":"咒术回战","类别":"丹药饮食","落点":"行囊","说明":"反转医师随手调配薄荷糖，在斗罗中含服可加速浅层刀剑创口收拢并驱散阴寒尸毒。"},{"名称":"黑闪·空间扭曲拳意记忆","品阶":"紫","出处":"咒术回战","类别":"修行记忆","落点":"功法","说明":"打击与魂力百万分之一秒同步的顿悟，在斗罗近战中偶发黑红电闪重击，并短暂进入高专注态。"},{"名称":"游云·特级三节棍","品阶":"紫","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"纯粹强化膂力的赤漆三节棍，在斗罗中持握者肉身气血越强，挥扫出的破甲刚猛劲道越恐怖。"},{"名称":"机械丸·傀儡浓缩炮核心","品阶":"紫","出处":"咒术回战","类别":"秘卷图纸","落点":"行囊","说明":"与幸吉积蓄式机关图核，在斗罗中可改造魂导护臂，将平日积攒魂力化作炽热掌心光炮。"},{"名称":"米格尔·黑绳一截","品阶":"紫","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"海外咒术师编织数十年之黑索，在斗罗中抽击可扰乱敌方魂技凝形并短暂撕开能量屏障。"},{"名称":"赤血操术·百敛凝血晶","品阶":"紫","出处":"咒术回战","类别":"血脉精粹","落点":"天赋能力","说明":"加茂与九相图凝血精髓，在斗罗中炼化后可精细操控自身气血流速，止血抗毒或凝血箭劲射。"},{"名称":"万里锁·无尽铁链残卷","品阶":"黄","出处":"咒术回战","类别":"器物","落点":"行囊","说明":"末端遮蔽即可无限延伸的奇异铁链，在斗罗中藏柄于袖袋便可跨越数十丈远距甩击或捆缚。"},{"名称":"天逆鉾（断法短刃）","品阶":"红","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"叉形异状特级短戈，在斗罗中刃锋触及正在维持的防御魂技、增幅光环或护罩时可强行切散。"},{"名称":"释魂刀·破甲斩魄太刀","品阶":"红","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"毛领护手宽刃大太刀，在斗罗中唯有精神洞察入微者可发挥其忽略部分甲胄硬度直震神魂之效。"},{"名称":"十种影法术·玉犬浑契卷","品阶":"红","出处":"咒术回战","类别":"奇物","落点":"天赋能力","说明":"禅院祖传影兽秘契，在斗罗中以自身影子加魂力可唤出黑白双影犬协战索敌，随主境界成长。"},{"名称":"天与咒缚·零咒极躯骨髓","品阶":"红","出处":"咒术回战","类别":"血脉精粹","落点":"魂骨","说明":"甚尔与真希极致肉身精髓，在斗罗中大幅锤炼五感、动态视力与纯粹蛮力，踏空借力灵敏异常。"},{"名称":"反转术式·生得疗愈秘印","品阶":"红","出处":"咒术回战","类别":"功法","落点":"天赋能力","说明":"负负得正的生命逆转法，在斗罗中以双倍魂力对冲凝出白光，急速愈合贯穿伤与骨裂创口。"},{"名称":"神武解·雷鸣金刚杵","品阶":"紫","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"宿傩昔年所持双头雷杵，在斗罗中催动魂力即可降下狂暴紫电轰击，麻痹敌方经脉运转。"},{"名称":"两面宿傩·封蜡干枯指节","品阶":"金","出处":"咒术回战","类别":"天材地宝","落点":"魂环","说明":"镇封凶戾残魂的蜡封指骨，在斗罗中以秘法隔空炼取其纯粹凶煞本源，锤炼魂环年限与杀气。"},{"名称":"乙骨忧太·纯爱模摹指环","品阶":"金","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"承载深挚羁绊的银戒，在斗罗中擦亮佩戴五分钟内，可复刻施展一次近期亲眼见过的同阶魂技。"},{"名称":"狱门疆·源信封印方匣","品阶":"金","出处":"咒术回战","类别":"法宝","落点":"行囊","说明":"生满眼眸的活体佛门封匣，在斗罗中开门令强敌于四丈内驻足一分钟，即可将其短期镇封。"},{"名称":"鹿紫云·幻兽琥珀雷髓","品阶":"红","出处":"咒术回战","类别":"血脉精粹","落点":"武魂","说明":"雷神武痴化电精粹，在斗罗中激发出超越神经极限的雷电反应速率与高频电磁音爆轰击。"},{"名称":"六眼·微观魂力洞察瞳印","品阶":"彩","出处":"咒术回战","类别":"血脉精粹","落点":"精神力","说明":"苍天之瞳本源烙印，在斗罗中令魂力操控精细入微、施技损耗锐减，一眼洞悉敌方魂技构造。"},{"名称":"无下限术式·苍赫推演典","品阶":"彩","出处":"咒术回战","类别":"功法","落点":"天赋能力","说明":"收敛与发散的空间引力秘典，在斗罗中随境界渐修迟滞护罩、引力吸扯与斥力冲击诸式。"},{"名称":"伏魔御厨子·解捌斩意碑","品阶":"彩","出处":"咒术回战","类别":"修行记忆","落点":"领域","说明":"无形斩击至高武学碑拓，在斗罗中领悟随敌防御自适应调节的凌厉斩气，大成可展斩击领域。"},{"名称":"九十九由基·星之怒质量核","品阶":"金","出处":"咒术回战","类别":"奇物","落点":"武魂","说明":"赋予假想质量的星浆奇核，在斗罗中令拳脚或器武魂不失灵巧却挟万钧重岳之势轰碎重甲。"},{"名称":"紫藤花驱邪香囊","品阶":"白","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"鬼杀队常备干花锦囊，在斗罗中佩挂可驱避毒虫瘴蝇，并令低阶邪祟阴魂略感刺鼻不适。"},{"名称":"蝶屋全集中药汤葫芦","品阶":"白","出处":"鬼灭之刃","类别":"丹药饮食","落点":"行囊","说明":"用于吹爆练习的特坚大药瓢与壮肺汤，在斗罗中饮汤练气可拓宽初阶魂师肺活量与绵长气息。"},{"名称":"鳞泷左近次·消灾狐面","品阶":"白","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"手雕祈福白木狐面，在斗罗中戴之入星斗或密林猎魂可安抚怯意，微增林间夜行专注。"},{"名称":"鬼杀队灭字抗爪队服","品阶":"白","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"特殊纤维织就的黑色诘襟制服，在斗罗中透气防水，能挡百年以下魂兽爪牙撕咬而不破。"},{"名称":"炭治郎·花札日轮耳饰","品阶":"白","出处":"鬼灭之刃","类别":"奇物","落点":"行囊","说明":"传承温暖心意的旭日花牌耳饰，在斗罗中佩之使火属性与阳刚功法冥想时心境格外平和。"},{"名称":"炼狱杏寿郎·牛锅便当盒","品阶":"白","出处":"鬼灭之刃","类别":"丹药饮食","落点":"行囊","说明":"甜咸入味的牛肉大盛便当，在斗罗中食后令人豪气倍增、饥寒顿消，短时回复大量体能。"},{"名称":"猩猩绯砂铁原矿锭","品阶":"黄","出处":"鬼灭之刃","类别":"天材地宝","落点":"行囊","说明":"沐浴日光山巅采掘的赤砂铁锭，在斗罗中锻入刀剑可令兵刃自带微弱破邪暖阳气韵。"},{"名称":"水之呼吸·十型剑谱手卷","品阶":"黄","出处":"鬼灭之刃","类别":"功法","落点":"功法","说明":"刚柔并济的流水剑术与呼吸法，在斗罗中无论顺逆境皆可借势卸力，并凝水纹柔劲连斩。"},{"名称":"我妻善逸·霹雳一闪剑忆","品阶":"黄","出处":"鬼灭之刃","类别":"修行记忆","落点":"功法","说明":"登峰造极的拔刀突进呼吸记忆，在斗罗中蓄力蹬地可化雷光一线瞬斩十丈内对手。"},{"名称":"嘴平伊之助·空间触觉感官","品阶":"黄","出处":"鬼灭之刃","类别":"修行记忆","落点":"精神力","说明":"深山野兽般敏锐皮肤触觉，在斗罗中凝神张开感知可捕捉周身空气微颤与暗处杀意视线。"},{"名称":"蝴蝶忍·百足紫藤毒鞘刀","品阶":"黄","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"仅留尖刺的轻巧日轮细剑，刀鞘内设调毒机括，在斗罗中高速连刺可注入麻痹神经花毒。"},{"名称":"珠世·愈史郎隐身视线符","品阶":"黄","出处":"鬼灭之刃","类别":"秘卷图纸","落点":"行囊","说明":"血鬼术改良的红眼纸符，在斗罗中贴于胸前可折射视线隐匿身形，或借眼穿墙窥视。"},{"名称":"全集中·常中吐纳总纲","品阶":"紫","出处":"鬼灭之刃","类别":"功法","落点":"功法","说明":"昼夜不息维持全集中呼吸的炼气法，在斗罗中令心肺气血时刻沸腾，体能与魂力回转常驻加快。"},{"名称":"炎之呼吸·炼狱奥义剑卷","品阶":"紫","出处":"鬼灭之刃","类别":"功法","落点":"功法","说明":"烈火般堂皇刚猛的九型剑术，在斗罗中蓄尽全身气血与魂力突进，可斩出咆哮炎龙剑势。"},{"名称":"宇髓天元·谱面解析耳坠","品阶":"紫","出处":"鬼灭之刃","类别":"奇物","落点":"精神力","说明":"音柱华丽金饰，在斗罗中久战聆听敌方攻击节奏与魂力律动，可将其招式拆解如乐谱预判。"},{"名称":"甘露寺蜜璃·柔韧缎带日轮刀","品阶":"紫","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"薄如体操彩带的奇异软剑，在斗罗中挥舞速度超越音障，如漫天绯红鞭影绞碎四方暗器。"},{"名称":"祢豆子·爆血净炎精血滴","品阶":"紫","出处":"鬼灭之刃","类别":"血脉精粹","落点":"生效状态","说明":"克服阳光的粉红鬼血晶滴，在斗罗中炼化可得一缕净血温焰，专焚体内奇毒、麻痹与阴寒负面。"},{"名称":"钢铁冢萤·百炼磨刀砥石","品阶":"黄","出处":"鬼灭之刃","类别":"器物","落点":"辅助职业","说明":"刀匠村秘传水磨青砥，在斗罗中战前打磨实体刀剑或器武魂刃口，半日内锋锐破甲提升两成。"},{"名称":"斑纹觉醒·炽血燃命秘印","品阶":"红","出处":"鬼灭之刃","类别":"血脉精粹","落点":"生效状态","说明":"心跳逾两百、体温灼热的焰纹印，在斗罗中开启时气血、移速与魂技爆发力全面跃升一截。"},{"名称":"赫刀·灼铁断生握法记忆","品阶":"红","出处":"鬼灭之刃","类别":"修行记忆","落点":"功法","说明":"万钧握力或双刃摩撞染红刀身的秘技，在斗罗中令剑锋附着炽烈灼伤，压制敌方自愈与回血魂技。"},{"名称":"月之呼吸·黑死牟残月剑谱","品阶":"红","出处":"鬼灭之刃","类别":"秘卷图纸","落点":"行囊","说明":"交织大小圆月刃风的诡谲剑道卷，在斗罗中每次挥斩皆伴随不规则弧月剑气封锁闪避空间。"},{"名称":"青色彼岸花（干封灵株）","品阶":"红","出处":"鬼灭之刃","类别":"天材地宝","落点":"魂力等级","说明":"仅白昼绽放片刻的奇异蓝花仙株，在斗罗中折为顶级固本仙草，大幅洗练肉身暗疾与阳光亲和。"},{"名称":"悲鸣屿行冥·赤砂流星铁球斧","品阶":"紫","出处":"鬼灭之刃","类别":"器物","落点":"行囊","说明":"岩柱高纯度绯砂铁锁链阔斧与铁球，在斗罗中听声辨位挥舞如山崩雷鸣，刚猛压制同阶强攻魂师。"},{"名称":"通透世界·内视无暇觉知印","品阶":"金","出处":"鬼灭之刃","类别":"修行记忆","落点":"精神力","说明":"洞穿皮相直视肌肉骨骼与魂力流向的至高视界，在斗罗中提前预判敌招起手并敛尽自身斗气。"},{"名称":"鬼舞辻无惨·稀血细胞晶髓","品阶":"金","出处":"鬼灭之刃","类别":"血脉精粹","落点":"魂骨","说明":"剥离诅咒与畏光缺陷的始祖生机血髓，在斗罗中赋予超速肉体再生与气血形变韧性。"},{"名称":"猗窝座·破坏杀罗针阵印","品阶":"红","出处":"鬼灭之刃","类别":"功法","落点":"领域","说明":"足下展开十二角雪花罗针气阵，在斗罗中敌方斗气与杀意越盛，己方拳脚迎击吸附越准越快。"},{"名称":"日之呼吸·十三型剑忆","品阶":"彩","出处":"鬼灭之刃","类别":"修行记忆","落点":"功法","说明":"万呼之祖圆舞至炎舞循环不息剑忆，在斗罗中随境界化大日剑意涤荡邪魂，连绵十二型无懈可击。"},{"名称":"继国缘一·神赐剑心残韵","品阶":"彩","出处":"鬼灭之刃","类别":"修行记忆","落点":"武魂","说明":"超越凡俗极限的澄澈剑道天赋印记，在斗罗中令剑系武魂品质蜕变，出剑兼具至柔慈悲与至烈锋芒。"},{"名称":"常盘台呱太限定徽章","品阶":"白","出处":"魔法禁书目录","类别":"奇物","落点":"行囊","说明":"御坂美琴痴迷的绿色青蛙扭蛋章，在斗罗中佩戴可微缓雷电属性修炼时的焦躁麻痒感。"},{"名称":"学园都市游戏中心代币袋","品阶":"白","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"五十枚匀称不锈钢游戏币，在斗罗中极适合电磁或弹指暗器手法当作低成本投射飞币。"},{"名称":"茵蒂克丝特大号修道餐包","品阶":"白","出处":"魔法禁书目录","类别":"丹药饮食","落点":"行囊","说明":"塞满培根炒面的松软餐包，在斗罗中食后极速填饱饥肠，恢复赶路与冥想消耗的日常体力。"},{"名称":"妹妹们军用夜视护目镜","品阶":"白","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"量产型观测微光与电磁纹路的战术目镜，在斗罗夜战中可看清百步内幽暗地形与魂导波动。"},{"名称":"风纪委员便携防暴电击棒","品阶":"白","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"白井黑子同僚标配防身短棍，在斗罗中捅刺可释放高压麻痹电流，制服低阶魂师或野兽。"},{"名称":"上条当麻·特价超市零钱包","品阶":"白","出处":"魔法禁书目录","类别":"奇物","落点":"钱包","说明":"塞满折扣券与零钞的旧皮夹，按斗罗当部折算一百五十金魂币或等值联邦币，买菜易遇打折。"},{"名称":"芙兰达特制氮气微爆玩偶","品阶":"黄","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"拉线布偶造型暗器，在斗罗中掷出引爆可掀起高压气浪与烟尘，逼退魂尊级近身追兵。"},{"名称":"土御门元春·阴阳肉体再生符","品阶":"黄","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"行囊","说明":"临时缝合血管筋膜的应急灵符，在斗罗中重伤时贴附胸口可强撑一刻钟不倒，维持战力。"},{"名称":"白井黑子·大腿金属箭矢带","品阶":"黄","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"环绑腿侧的精钢扁针套装，在斗罗中配合空间类或暗器投掷手法可钉锁敌方衣摆关节。"},{"名称":"佐天泪子·都市传说幸运御守","品阶":"白","出处":"魔法禁书目录","类别":"奇物","落点":"行囊","说明":"无能力者少女搜罗的灵验布符，在斗罗中携之搜寻低中阶药草或遗落小物件时略增眼缘。"},{"名称":"史提尔·猎杀魔女炎符帖","品阶":"黄","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"行囊","说明":"二十四张防水卢恩火符，在斗罗中贴满周遭引燃可唤出一尊三千度炽热火焰巨人助战五息。"},{"名称":"固法美伟·透视视觉解析诀","品阶":"黄","出处":"魔法禁书目录","类别":"功法","落点":"精神力","说明":"推算遮蔽物后方轮廓的目力技巧，在斗罗中凝注精神力可看穿薄木墙、烟雾弹与暗器匣构造。"},{"名称":"刺突杭剑·圣乔治破龙短枪","品阶":"紫","出处":"魔法禁书目录","类别":"法宝","落点":"行囊","说明":"无需贴身挥刺的概念圣礼装，在斗罗中指向百步内亚龙或爬行类魂兽与武魂可发无形穿刺震击。"},{"名称":"移动教会·绝对防御修道服","品阶":"紫","出处":"魔法禁书目录","类别":"法宝","落点":"行囊","说明":"织满结界金丝的纯白修女袍，在斗罗中可均匀卸散四方袭来的魂宗至魂王级元素与利刃攻击。"},{"名称":"御坂美琴·超电磁炮演算记忆","品阶":"紫","出处":"魔法禁书目录","类别":"修行记忆","落点":"功法","说明":"弗莱明左手法则与磁轨加速推演记忆，在斗罗中雷系或魂导师可用魂力将铁丸加速至三倍音速轰射。"},{"名称":"驱动铠·外骨骼魂导构装图","品阶":"紫","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"行囊","说明":"学园都市动力装甲图纸，在斗罗中折为近战魂导外骨骼蓝图，大幅提升穿戴者奔跑与负重格斗力。"},{"名称":"麦野沈利·原子崩坏凝束镜","品阶":"紫","出处":"魔法禁书目录","类别":"器物","落点":"行囊","说明":"粒机波形高速炮辅助扩散晶片，在斗罗中嵌入攻击魂导器可将光束收束为极高穿透的绿白射线。"},{"名称":"食蜂操祈·星眸精神遥控器","品阶":"紫","出处":"魔法禁书目录","类别":"奇物","落点":"行囊","说明":"镶金边古董遥控器，在斗罗中辅助释放精神暗示、安抚狂暴魂兽或短暂迷乱低心志敌手。"},{"名称":"神裂火织·七天七刀唯闪谱","品阶":"红","出处":"魔法禁书目录","类别":"功法","落点":"功法","说明":"圣人拔刀术与七根钢丝操刃绝技，在斗罗中瞬拔两米野太刀可爆发出跨越属性克制的裂风斩击。"},{"名称":"削板军霸·超根性霸道拳忆","品阶":"红","出处":"魔法禁书目录","类别":"修行记忆","落点":"天赋能力","说明":"原石强者莫名其妙的纯粹气魄拳意，在斗罗中凭一腔热血怒吼挥拳可震散幻境并轰出彩色冲击波。"},{"名称":"树形图设计者·残损核心片","品阶":"红","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"辅助职业","说明":"轨道超算坠落晶片，在斗罗中融入精神之海或高阶魂导台，大幅加快复杂阵纹与弹道气象推演。"},{"名称":"后方之水·圣母慈悲卸力徽","品阶":"紫","出处":"魔法禁书目录","类别":"法宝","落点":"行囊","说明":"神之右席水之圣徽，在斗罗中佩戴可缓解严苛秘法与越级吸收魂环带来的经脉撕裂反噬。"},{"名称":"垣根帝督·未元物质白翼骨","品阶":"红","出处":"魔法禁书目录","类别":"血脉精粹","落点":"魂骨","说明":"异质白光粒子凝成的翼骨晶，在斗罗中化作外附背翼魂骨，振翅兼具高速滑翔与折射光风刃之能。"},{"名称":"茵蒂克丝·十万三千魔导断章","品阶":"金","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"精神力","说明":"禁书目录安全转录秘页，在斗罗中参悟可识破诸般异种魂技罩门，并学会构筑多重复合结界。"},{"名称":"一方通行·矢量反射演算印","品阶":"金","出处":"魔法禁书目录","类别":"功法","落点":"天赋能力","说明":"操控皮肤表层运动方向的演算烙印，在斗罗中消耗精神与魂力可偏折同阶投射物与冲击劲力。"},{"名称":"亚雷斯塔·冲击之杖仿制核","品阶":"红","出处":"魔法禁书目录","类别":"法宝","落点":"行囊","说明":"将敌方预估威能十倍放大恐吓并实增三成魂技威力的魔杖核，在斗罗中专破强敌战意防线。"},{"名称":"圣日耳曼·炭疽繁衍伪神晶","品阶":"红","出处":"魔法禁书目录","类别":"丹药饮食","落点":"生效状态","说明":"金色药丸状魔术结晶，在斗罗中吞炼可强化全身细胞协作与感官同步，短时共享分身视线。"},{"名称":"天使坠落·星辰错位阵盘","品阶":"红","出处":"魔法禁书目录","类别":"法宝","落点":"领域","说明":"缩微风水星象金盘，在斗罗中激发可短暂打乱敌阵魂技锁定目标，令其范围魂技误伤友军。"},{"名称":"幻想杀手·断魔右腕印记","品阶":"彩","出处":"魔法禁书目录","类别":"血脉精粹","落点":"天赋能力","说明":"寄宿右掌的破妄异能，在斗罗中右拳实打实触碰异种能量魂技、诅咒或幻阵时可强行抹消。"},{"名称":"欧提努斯·主神之枪微缩锋","品阶":"金","出处":"魔法禁书目录","类别":"法宝","落点":"行囊","说明":"独眼魔神投枪的一缕锋芒凝影，在斗罗中投出化作扭曲气流的必杀金色流光，重创同阶强敌。"},{"名称":"御坂网络·万念共鸣星核","品阶":"彩","出处":"魔法禁书目录","类别":"秘卷图纸","落点":"精神力","说明":"汇聚万千脑波演算的璀璨精神核，在斗罗中镇守精神之海分担海量推演负荷，免疫同阶精神混乱。"},{"名称":"龙王之颚·右腕潜龙精魄","品阶":"彩","出处":"魔法禁书目录","类别":"血脉精粹","落点":"魂骨","说明":"断腕深处蛰伏的澄澈晶龙魄，在斗罗中融入右臂魂骨或龙系武魂，绝境迸发吞噬能量攻击的龙吟。"},{"名称":"典明院花京院蜜渍樱桃盅","品阶":"白","出处":"JOJO的奇妙冒险","类别":"丹药饮食","落点":"生效状态","说明":"红艳饱满的冰镇甜樱桃，在斗罗中食之生津止渴、提振眼神专注，舌尖滚果颇具悠然风度。"},{"名称":"西撒·特制肥皂水护目瓶","品阶":"白","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"高张力植物皂液与防风镜套装，在斗罗中注入少许魂力可吹出数十枚折射强光的浮空泡沫障眼。"},{"名称":"乔瑟夫·精钢波纹克拉克球","品阶":"白","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"系绳双钢球玩具改制的奇门暗器，在斗罗中高速旋甩碰撞可传导震荡魂力绕过盾牌敲击敌背。"},{"名称":"杜王町龟友百货金券册","品阶":"白","出处":"JOJO的奇妙冒险","类别":"奇物","落点":"钱包","说明":"印章集满的礼券小册，在斗罗城镇商铺自动折算一百八十金魂币或等值联邦币流通物资。"},{"名称":"阿帕基·清晨温热花草茶壶","品阶":"白","出处":"JOJO的奇妙冒险","类别":"丹药饮食","落点":"生效状态","说明":"正经冲泡的黄金色洋甘菊热茶，在斗罗中饮后暖胃凝神，缓解雨夜潜伏时的寒意与紧绷。"},{"名称":"承太郎·百裂防风学生帽","品阶":"白","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"后檐似与发丝融为一体的黑色硬挺军帽，在斗罗狂风骤雨或气浪冲击下亦稳戴头顶增添冷峻气场。"},{"名称":"托尼欧·珍珠果酱水牛芝士盘","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"丹药饮食","落点":"生效状态","说明":"杜王町神奇意式前菜，在斗罗中食后以夸张爆皮排汗方式褪去肩颈酸痛、失眠与体内积淤。"},{"名称":"丽莎丽莎·艾莉娜蚕丝围巾","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"特殊甲虫吐丝织就的百折长巾，在斗罗中百分百无损传导魂力与气血震荡，更能感知背后微风偷袭。"},{"名称":"米斯达·左轮导轨弹巢暗器","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"附微灵偏折铭文的六发短铳，在斗罗中射出魂力铅弹后可于半空折转一次角度绕射掩体后之敌。"},{"名称":"乔斯达家传·疾跑战略心得","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"修行记忆","落点":"功法","说明":"看准时机大喊快逃的绝妙撤退直觉，在斗罗遭遇高阶魂兽或强敌围堵时转身后撤移速激增三成。"},{"名称":"DIO·夜行精钢飞刀束","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"二十四柄重心精准的厨房宽刃飞刀，在斗罗中单手一扬即可成扇面封锁敌方上下左右闪避死角。"},{"名称":"史比特瓦根·财团勘探怀表","品阶":"白","出处":"JOJO的奇妙冒险","类别":"奇物","落点":"行囊","说明":"老牌绅士财团定制精密金表，在斗罗荒野可测地磁矿脉异常，变卖或典当亦值不菲金魂币。"},{"名称":"仙道波纹气功·呼吸总纲","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"功法","落点":"功法","说明":"模拟太阳光波律动的血液呼吸法，在斗罗中令肉身驻颜强健，掌劲附炽阳涟漪专克阴邪死灵武魂。"},{"名称":"杰洛·那不勒斯回旋铁球对","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"器物","落点":"行囊","说明":"刻有沟槽的双绿钢球，在斗罗中配合回旋投掷手法可穿透皮甲麻痹敌方半侧肢体经络。"},{"名称":"石鬼面·骨针潜能拓片","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"秘卷图纸","落点":"行囊","说明":"阿兹特克石面穴位刺激图谱，在斗罗中改良为安全银针激潜术，短时解放脑域爆发三成体魄蛮力。"},{"名称":"布加拉提·钢链拉链缝合扣","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"奇物","落点":"行囊","说明":"金色大号金属拉链扣，在斗罗中贴于墙壁地面注魂力可拉开五尺夹层供藏身，或应急拉合伤口止血。"},{"名称":"乔斯达·星形胎记血脉精粹","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"血脉精粹","落点":"武魂","说明":"世代传承黄金精神的炙热英杰血印，在斗罗中于左肩凝星纹，面对邪恶压迫时意志与魂力韧性高涨。"},{"名称":"徐伦·石之自由丝线凝戒","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"行囊","说明":"绿蝶银戒，在斗罗中可将自身魂力延展为百米坚韧细丝用于窃听、高空摆荡或编网卸力。"},{"名称":"艾哲红石·完美聚光棱晶","品阶":"红","出处":"JOJO的奇妙冒险","类别":"天材地宝","落点":"行囊","说明":"亿万次折射倍增光能的无瑕巨型红宝石，在斗罗中嵌于光火类魂导器或武魂可射出炙烈穿云光束。"},{"名称":"疯狂钻石·温柔修复拳印","品阶":"红","出处":"JOJO的奇妙冒险","类别":"功法","落点":"天赋能力","说明":"东方仗助回溯器物与血肉创口的拳印，在斗罗中耗魂力挥拳触碰同伴或受损兵刃可迅速复原伤势。"},{"名称":"岸边露伴·天堂之门羽毛笔","品阶":"红","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"行囊","说明":"漫画家执念化成的绿玉钢笔，在斗罗中触及昏迷或无防备目标额头可读其浅层记忆或设一条禁攻诫令。"},{"名称":"虫箭·陨石病毒醒魂残簇","品阶":"红","出处":"JOJO的奇妙冒险","类别":"天材地宝","落点":"武魂","说明":"格陵兰天外陨铁锻造的甲虫金箭尖，在斗罗中划破指尖炼化可激发武魂深层良性变异或觉醒新天赋。"},{"名称":"卡兹·柱之男流光辉彩刀骨","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"血脉精粹","落点":"魂骨","说明":"远古暗夜一族高速锯齿骨刃精髓，在斗罗中融入前臂魂骨可弹出折射耀光的高频切金骨刀。"},{"名称":"吉良吉影·第一炸弹触碰印","品阶":"紫","出处":"JOJO的奇妙冒险","类别":"功法","落点":"天赋能力","说明":"拇指按压引爆印记，在斗罗中可将一枚魂力注入的石子或暗器化为遥控定时爆弹，炸后不留残烟。"},{"名称":"黄金体验·生命赋生瓢虫胸针","品阶":"金","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"行囊","说明":"乔鲁诺金色瓢虫饰章，在斗罗中注魂力可催生藤木探路，或将小石块化作血肉组织填补断损创口。"},{"名称":"黄金回旋·无限比例骑乘谱","品阶":"金","出处":"JOJO的奇妙冒险","类别":"功法","落点":"功法","说明":"观自然黄金长方形参透的至高回旋秘法，在斗罗中令螺旋魂技穿透空间屏障与多层防御龟壳。"},{"名称":"绯红之王·墓志铭预知额印","品阶":"金","出处":"JOJO的奇妙冒险","类别":"修行记忆","落点":"精神力","说明":"额前浮现绯红幻影的预知烙印，在斗罗中耗精神力可提前窥见未来三息内针对自身的致命杀招画面。"},{"名称":"天气预报·大气虹霞控制徽","品阶":"红","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"领域","说明":"云朵羽帽银徽，在斗罗中展开三十丈微气象领域，凝云障目、唤顺风加速或降暴风雪迟滞敌阵。"},{"名称":"瓦伦泰·次元夹缝星条披风","品阶":"金","出处":"JOJO的奇妙冒险","类别":"奇物","落点":"行囊","说明":"大总统洁白礼装披风，在斗罗中把自己夹于披风与墙地之间可短暂潜入空间夹缝躲避一轮集火。"},{"名称":"白金之星·时停瞬影记忆","品阶":"彩","出处":"JOJO的奇妙冒险","类别":"修行记忆","落点":"天赋能力","说明":"超越光速般极致精密豪快拳意与刹那凝滞感，在斗罗中燃烧巨量魂力可令周身时间感凝滞一瞬。"},{"名称":"镇魂曲之箭·灵魂升华金簇","品阶":"彩","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"武魂","说明":"镌刻圣甲虫纹的完整秘箭，在斗罗中于生死大劫共鸣可令本命武魂与第六至第九魂技迎来蜕变升华。"},{"名称":"天堂制造·星轨加速怀表","品阶":"彩","出处":"JOJO的奇妙冒险","类别":"奇物","落点":"行囊","说明":"引动局部引力流转的白金马首表，在斗罗中开启后自身行动与魂技蓄发速率在敌眼中快若流光。"},{"名称":"遗体圣骨·奇迹偏折左眼印","品阶":"彩","出处":"JOJO的奇妙冒险","类别":"血脉精粹","落点":"精神力","说明":"荒漠圣人左眼神圣印记，在斗罗中化作头骨与精神守护本源，将袭向要害的厄毒暗算偏折至次要处。"},{"名称":"奇迹于你·厄流阻滞绅士杖","品阶":"金","出处":"JOJO的奇妙冒险","类别":"法宝","落点":"行囊","说明":"黑礼帽院长手杖，在斗罗中拄杖背身撤离时，恶意追击者极易踩空绊石或被流矢障碍阻缓脚步。"},{"名称":"利布尔山高钙鲜羊奶罐","品阶":"白","出处":"钢之炼金术师","类别":"丹药饮食","落点":"行囊","说明":"温莉督促爱德华饮用的香浓牧场鲜奶，在斗罗中少年期常饮可滋养骨骼发育，强健牙骨。"},{"名称":"温莉·洛克贝尔银扳手工具卷","品阶":"白","出处":"钢之炼金术师","类别":"器物","落点":"行囊","说明":"手感极佳的铬钒钢维修扳手组，在斗罗中拆装精密暗器、魂导器与机甲关节时效率提升两成。"},{"名称":"国家炼金术师银怀表壳","品阶":"白","出处":"钢之炼金术师","类别":"奇物","落点":"行囊","说明":"刻有双翼蛇十字徽的精纯白银表壳（无贤者石），在斗罗中内侧铭记初心格言，宁定冥想杂念。"},{"名称":"中央市炼金术入门粉笔盒","品阶":"白","出处":"钢之炼金术师","类别":"器物","落点":"行囊","说明":"掺入微量银粉与石灰的特制绘图笔，在斗罗中于砖石泥地疾速勾勒聚能魂导法阵不留断点。"},{"名称":"兰芳·新国皇室瞬身苦无囊","品阶":"白","出处":"钢之炼金术师","类别":"器物","落点":"行囊","说明":"配闪光硝粉丸与轻巧柳叶飞刀，在斗罗中适合敏攻系初阶魂师掩护撤退与近距扰敌。"},{"名称":"罗伊·马斯坦点火布手套","品阶":"黄","出处":"钢之炼金术师","类别":"器物","落点":"行囊","说明":"发火布绣有火焰阵纹的白手套，在斗罗中弹响手指注入火系魂力可精准引爆前方氧气团化作烈焰。"},{"名称":"阿姆斯特朗·世代相传体术谱","品阶":"黄","出处":"钢之炼金术师","类别":"功法","落点":"功法","说明":"豪腕少佐兼具肌肉美感与碎石刚劲的拳谱，在斗罗中可将碎石用拳劲轰成漫天高速石锥攒射。"},{"名称":"北方布里格兹·抗寒机械铠图","品阶":"黄","出处":"钢之炼金术师","类别":"秘卷图纸","落点":"行囊","说明":"碳素纤维与轻质合金义肢图纸，在斗罗中可融入斗铠护臂或机甲关节，极北严寒下绝不冻裂。"},{"名称":"伊兹米·一即是全荒岛生存忆","品阶":"黄","出处":"钢之炼金术师","类别":"修行记忆","落点":"功法","说明":"一月绝境领悟生态循环的格斗与求生记忆，在斗罗星斗森林断粮苦修时能迅速顺应自然借力搏杀。"},{"名称":"张梅·新国龙脉气感罗盘","品阶":"黄","出处":"钢之炼金术师","类别":"奇物","落点":"行囊","说明":"感应地壳流淌生气的玉制小盘，在斗罗中可寻觅天材地宝灵脉汇聚点，亦可察觉地底钻行魂兽。"},{"名称":"爱德华·免阵拍手炼成记忆","品阶":"紫","出处":"钢之炼金术师","类别":"修行记忆","落点":"辅助职业","说明":"以自身躯体为圆环瞬构法阵的巧思，在斗罗中拍掌按地即可瞬起土石壁障或重塑手中金属兵刃形态。"},{"名称":"古利德·碳素同素异形最硬印","品阶":"紫","出处":"钢之炼金术师","类别":"血脉精粹","落点":"天赋能力","说明":"重组表皮碳元素排列的硬化秘印，在斗罗中耗魂力令手足覆盖乌黑金刚石般硬壳，徒手硬接刀剑。"},{"名称":"斯卡·分解再构筑双臂阵纹","品阶":"紫","出处":"钢之炼金术师","类别":"秘卷图纸","落点":"辅助职业","说明":"伊修瓦尔兄长遗留的炼丹与炼金复合臂纹，在斗罗中左手拍击可崩裂非神级矿甲，右手重塑器胚。"},{"名称":"阿尔冯斯·血印固魂铭文谱","品阶":"紫","出处":"钢之炼金术师","类别":"秘卷图纸","落点":"辅助职业","说明":"将灵识锚定于金属甲胄的古老血纹，在斗罗中可用于强化魂灵契约稳固度或祭炼有灵性的斗铠。"},{"名称":"拉斯特·最强之矛指刃骨晶","品阶":"黄","出处":"钢之炼金术师","类别":"血脉精粹","落点":"魂骨","说明":"十指瞬间延伸如黑钢长茅的锐化精晶，在斗罗中融入掌指魂骨或近战武魂，中距十指齐刺凌厉难防。"},{"名称":"新国炼丹术·远程疗伤阵卷","品阶":"红","出处":"钢之炼金术师","类别":"功法","落点":"功法","说明":"借大地龙脉生气跨越阻隔导引魂力的医道秘法，在斗罗团战中投掷飞苦无定阵即可远距为队友续命。"},{"名称":"金·布拉德雷·愤怒极致动态眼","品阶":"红","出处":"钢之炼金术师","类别":"血脉精粹","落点":"精神力","说明":"看穿弹雨缝隙与最优选斩杀路径的蛇纹左眼印，在斗罗中持双剑突阵如同行云流水踏破千军。"},{"名称":"普莱德·影刃潜渊披肩","品阶":"紫","出处":"钢之炼金术师","类别":"法宝","落点":"行囊","说明":"寄宿森森眼齿暗影的黑绒披肩，在斗罗有光有影处可延展出数条锋锐黑影触手绞杀或格挡。"},{"名称":"霍恩海姆·不老金光血露滴","品阶":"红","出处":"钢之炼金术师","类别":"丹药饮食","落点":"魂力等级","说明":"西之贤者净化后的纯粹生命原液一滴，在斗罗中服下可滋补亏空寿元暗伤并大幅扩充气血本源。"},{"名称":"罗伊·精准眼球灼烧火阵谱","品阶":"红","出处":"钢之炼金术师","类别":"功法","落点":"功法","说明":"压缩爆炎密度至针尖一点的极境控火术，在斗罗中令火系魂技摆脱粗放轰炸，瞬发连环高温点爆。"},{"名称":"克赛尔克赛斯·天球仪炼成盘","品阶":"金","出处":"钢之炼金术师","类别":"法宝","落点":"辅助职业","说明":"古王国青金石星象炼成圆盘，在斗罗中主持大型魂导核心铭刻与天材地宝提纯时成功率跃升三成。"},{"名称":"瓶中小人·七宗罪分魂镜","品阶":"红","出处":"钢之炼金术师","类别":"法宝","落点":"精神力","说明":"剔除心中杂念的古铜圆镜，在斗罗中闭关观照可斩去心魔躁火，令精神之海澄净度跃升一个台阶。"},{"名称":"贤者之石·无垢赤晶核","品阶":"彩","出处":"钢之炼金术师","类别":"天材地宝","落点":"行囊","说明":"纯粹天地元气凝结的无怨魂深红晶石，在斗罗中可海量抵扣魂技与锻造的魂力损耗，随境界回生。"},{"名称":"真理之门·森罗万象残扉印","品阶":"彩","出处":"钢之炼金术师","类别":"修行记忆","落点":"精神力","说明":"镌刻生命之树的纯白石门观想印，在斗罗中洞悉物质与能量转化本质，自创魂技与百工悟性绝伦。"},{"名称":"芙莉莲·搜寻花田魔导书","品阶":"白","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"行囊","说明":"伏拉梅与勇者皆喜爱的民间魔法书，在斗罗中耗一丝魂力可催开脚下无毒鲜花并微辨四周灵草气息。"},{"名称":"去除青铜器绿锈魔导书","品阶":"白","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"行囊","说明":"矮人与旅人常用的日常清洁魔法卷，在斗罗中一拂即可净除古旧兵刃、铠甲与魂导零件表面锈蚀。"},{"名称":"酸葡萄变甜葡萄魔导书","品阶":"白","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"行囊","说明":"艾泽偏爱的小法术手抄本，在斗罗荒野采食苦涩野果或煎煮苦药时施展可化苦酸为清甜回甘。"},{"名称":"北方诸国特大号汉堡排餐盘","品阶":"白","出处":"葬送的芙莉莲","类别":"丹药饮食","落点":"生效状态","说明":"犒劳战士生日的厚切肉汁牛排餐，在斗罗中食后大补气血热量，驱散极寒行军疲惫并振奋斗志。"},{"名称":"宝箱怪鉴别卷发护符","品阶":"白","出处":"葬送的芙莉莲","类别":"奇物","落点":"行囊","说明":"准确率九成九的探宝小吊坠，在斗罗遗迹开箱或采摘拟态魂兽旁药草时微震警示潜伏伪装。"},{"名称":"菲伦·紫蝶发饰新木魔杖","品阶":"白","出处":"葬送的芙莉莲","类别":"器物","落点":"行囊","说明":"海塔所赠导魔流畅的修长木杖，在斗罗中极其适合初阶远程魂师快速汇聚并连发光束类小魂技。"},{"名称":"捕获飞鸟的静谧手诀","品阶":"黄","出处":"葬送的芙莉莲","类别":"功法","落点":"功法","说明":"一指收束风压束缚小兽的技巧，在斗罗中贴近三尺内激发可无伤定住百年以下敏攻魂兽一息。"},{"名称":"修塔尔克·额疤坚毅战斧","品阶":"黄","出处":"葬送的芙莉莲","类别":"器物","落点":"行囊","说明":"艾泽亲授战技匹配的厚刃双手长斧，在斗罗中哪怕双腿战栗亦能凭本能劈开岩石与重甲魂兽。"},{"名称":"镜莲华·久远之爱银指环","品阶":"黄","出处":"葬送的芙莉莲","类别":"奇物","落点":"行囊","说明":"辛美尔相赠的镜莲华雕纹银戒，在斗罗中佩戴可稳固本心记忆，抵御低中阶魅惑与遗忘类精神魂技。"},{"名称":"邓肯·老宫廷魔导肉搏心得","品阶":"黄","出处":"葬送的芙莉莲","类别":"修行记忆","落点":"功法","说明":"魔力枯竭时干脆抡拳互殴的老辣经验，在斗罗中魂力耗尽之际拳脚贴身搏击技巧与抗揍韧性陡增。"},{"名称":"一般攻击魔法·凝练射击谱","品阶":"紫","出处":"葬送的芙莉莲","类别":"功法","落点":"功法","说明":"腐败贤者杀人魔法改良的极简光束与六角防御盾术，在斗罗中化繁为简实现低耗高频魂力射线对轰。"},{"名称":"芙莉莲·千年魔力限制隐匿诀","品阶":"紫","出处":"葬送的芙莉莲","类别":"功法","落点":"精神力","说明":"常年将外显气息压至十分之一的苦修秘法，在斗罗中完美伪装低阶魂力波动，令骄狂强敌严重误判。"},{"名称":"拉比涅·康涅冰水联携魔导卷","品阶":"紫","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"行囊","说明":"引环境水源瞬凝冰锥与水球冲击的战法卷，在斗罗湖泊暴雨地界施展冰水魂技威力倍增且耗能减半。"},{"名称":"赞恩·旅途僧侣解咒圣典","品阶":"紫","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"行囊","说明":"女神圣典祈祷抄本，在斗罗中研读可高效驱散同伴所中昏睡妖雾、寒毒麻痹及低中阶诅咒状态。"},{"名称":"威亚贝尔·束缚魔法索眼印","品阶":"黄","出处":"葬送的芙莉莲","类别":"功法","落点":"精神力","说明":"北部魔法队长的视线锁敌印记，在斗罗中只要将对手全身纳入视野一息，即可缠上封锁魂力的无形缚索。"},{"名称":"辛美尔·勇者疾风残影剑忆","品阶":"红","出处":"葬送的芙莉莲","类别":"修行记忆","落点":"功法","说明":"未拔真勇者剑却凭信念斩破群魔的剑速记忆，在斗罗中闭目听风亦能以超绝突刺破开幻境直取敌首。"},{"名称":"尤贝尔·大体切直觉剪影印","品阶":"红","出处":"葬送的芙莉莲","类别":"功法","落点":"天赋能力","说明":"只要心底认定能剪断便锋利无比的感性刃印，在斗罗中对布帛、长发、藤蔓与轻甲防具具备极强无视防御斩效。"},{"名称":"阿乌拉·服从天平残损金秤","品阶":"紫","出处":"葬送的芙莉莲","类别":"法宝","落点":"行囊","说明":"断头台大魔族的灵魂铜秤残件，在斗罗中对敌放上双方一缕魂力，魂力总量高出一筹者可压制对方三成行动。"},{"名称":"冉则·不动外套织丝披风","品阶":"紫","出处":"葬送的芙莉莲","类别":"法宝","落点":"行囊","说明":"一缕不漏贯注精密防御术式的茶褐大衣，在斗罗中披挂可硬扛同阶狂轰滥炸而衣角不损，更可甩发化刃。"},{"名称":"伏拉梅·千年大结界阵枢图","品阶":"金","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"领域","说明":"人类大魔法使守护城邦的光树结界阵图，在斗罗中可为宗门或营地构筑隔绝邪瘴、防空袭的宏大护罩。"},{"名称":"马哈特·黄金乡石化金粉晶","品阶":"红","出处":"葬送的芙莉莲","类别":"天材地宝","落点":"辅助职业","说明":"不灭黄金褪去诅咒后的奇异炼金晶粉，在斗罗中融入器武魂或四字斗铠可大幅赋予不朽金性与抗腐蚀力。"},{"名称":"南之勇者·七剑破局先知忆","品阶":"金","出处":"葬送的芙莉莲","类别":"修行记忆","落点":"精神力","说明":"明知必死仍为后世踏平前路的双剑血战记忆，在斗罗以一敌众绝境中提前洞察敌方合击衔接并悍然换伤破局。"},{"名称":"赛丽艾·神话时代活魔导圣典","品阶":"彩","出处":"葬送的芙莉莲","类别":"秘卷图纸","落点":"功法","说明":"大魔法使直觉传承的光辉秘典，在斗罗中按当前境界赐悟一门最契合自身武魂属性的攻防自创魂技并反诅咒。"},{"名称":"魔法高深之境·无形心象震击印","品阶":"金","出处":"葬送的芙莉莲","类别":"功法","落点":"天赋能力","说明":"芙莉莲压箱底无法被感知轨迹的纯粹魔力凝视震击，在斗罗中双目一凝即可无声震飞重创同阶突袭强敌。"},{"名称":"希波库特生机药草束","品阶":"白","出处":"转生史莱姆","类别":"天材地宝","落点":"行囊","说明":"封印洞窟魔素滋养的碧绿灵草，在斗罗中捣烂外敷可迅速止血收敛皮肉创口，亦可入炉炼药。"},{"名称":"魔国联邦蜂蜜松饼礼盒","品阶":"白","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"浇满矮人国果蜜的松软甜饼，在斗罗中食后瞬消旅途饥乏，连挑剔幼兽与魂灵都极为喜爱。"},{"名称":"哥布塔·潜影逃生短靴","品阶":"白","出处":"转生史莱姆","类别":"器物","落点":"行囊","说明":"狼骑队长常穿的软底皮靴，在斗罗夜间树影或石缝间窜行几乎无声，微增林地闪避灵巧度。"},{"名称":"粘钢丝·韧性捆仙线轴","品阶":"白","出处":"转生史莱姆","类别":"器物","落点":"行囊","说明":"史莱姆粘丝与钢丝混纺细线，在斗罗中布置林间绊索可黏缚百年至千年敏攻魂兽四肢。"},{"名称":"魔矿石粗炼黑锭","品阶":"白","出处":"转生史莱姆","类别":"天材地宝","落点":"行囊","说明":"蕴含天然魔素的矿洞铁锭，在斗罗中百锻锤炼时魂力导通率极佳，适合新手锻造师练手。"},{"名称":"开国祭特制冰果酒壶","品阶":"白","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"坦派斯特果园酿制的清冽低度果酒，在斗罗中浅酌可活络微寒经络并舒缓紧绷心弦。"},{"名称":"利姆鲁·九成九完全回复药水","品阶":"黄","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"体内解析精炼的澄澈蓝药水，在斗罗中内服或泼洒伤口可快速愈合深可见骨的战创。"},{"名称":"希兹·抗魔裂纹白假面","品阶":"黄","出处":"转生史莱姆","类别":"器物","落点":"行囊","说明":"爆炎支配者传承的收敛面具，在斗罗中佩戴可完美隐去自身魂力波动与武魂异象气息。"},{"名称":"矮人王凯金·魔钢锻造手记","品阶":"黄","出处":"转生史莱姆","类别":"秘卷图纸","落点":"行囊","说明":"矮人国首席匠师熔铸合金心得，在斗罗中研读可掌握令金属自适应贴合主人魂力的千锻诀窍。"},{"名称":"树妖精托蕾妮·翠木灵薯片","品阶":"黄","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"精灵守护者钟爱的烘焙灵蔬脆片，在斗罗中食后亲和草木气息，减少森林植物系魂兽敌意。"},{"名称":"苍影·操丝万缚暗杀诀","品阶":"黄","出处":"转生史莱姆","类别":"功法","落点":"功法","说明":"隐密首领将妖丝化锋刃与探测网的技艺，在斗罗中适合器武魂丝线或唐门手法悄然割喉锁敌。"},{"名称":"岚牙·黑雷狼毫斗篷","品阶":"紫","出处":"转生史莱姆","类别":"器物","落点":"行囊","说明":"黑岚星狼褪换颈毛编织的披风，在斗罗中疾驰如御狂风，被近身抓咬时更会迸发黑电反麻对手。"},{"名称":"红丸·黑炎狱凝练剑印","品阶":"紫","出处":"转生史莱姆","类别":"功法","落点":"功法","说明":"大鬼族大将军压缩漆黑火焰覆刃秘法，在斗罗中令火属性斩击凝聚成半球炎牢焚穿同阶重盾。"},{"名称":"白老·胧流霞斩剑意记忆","品阶":"紫","出处":"转生史莱姆","类别":"修行记忆","落点":"功法","说明":"剑鬼数百年磨一剑的无声步法与水雾斩忆，在斗罗中以弱胜强借巧劲切入重装魂师甲缝要害。"},{"名称":"加维鲁·龙鳞涡枪战戟","品阶":"黄","出处":"转生史莱姆","类别":"器物","落点":"行囊","说明":"龙人族水龙鳞锻造的三叉长戟，在斗罗江河湖海作战时挥舞可掀起高压水流漩涡搅乱敌阵。"},{"名称":"米莉姆·龙星百花蜜罐","品阶":"紫","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"蕴含温和龙气结晶的金色浓蜜，在斗罗中每次舔食一勺可温补气血亏损并加速魂力冥想回转。"},{"名称":"日向·七彩终焉刺击细剑","品阶":"红","出处":"转生史莱姆","类别":"法宝","落点":"行囊","说明":"圣教会首领月光细剑仿品，在斗罗中连续七刺命中同一目标时，第七剑将迸发穿透护罩的虹光。"},{"名称":"紫苑·扭曲食盒与大太刀刚力印","品阶":"红","出处":"转生史莱姆","类别":"奇物","落点":"天赋能力","说明":"刚力丸怪力与必定美味的奇妙调和印，在斗罗中令重武器挥斩势若崩山，且手制料理俱成美味药膳。"},{"名称":"暴风大妖涡·高浓魔素结晶核","品阶":"红","出处":"转生史莱姆","类别":"天材地宝","落点":"魂力等级","说明":"天空巨兽核心提纯的翠蓝风晶，在斗罗中闭关炼化可大幅夯实风、水系魂力并提升魂环契合度。"},{"名称":"神之怒·水透镜太阳聚光阵图","品阶":"紫","出处":"转生史莱姆","类别":"秘卷图纸","落点":"行囊","说明":"高空凝结水滴凸透镜折射日光的高温射线阵，在斗罗晴空白昼布设可降下极低魂力消耗的穿甲热光。"},{"名称":"维鲁德拉·暴风龙气血脉精粹","品阶":"金","出处":"转生史莱姆","类别":"血脉精粹","落点":"武魂","说明":"天灾级暴风龙逸散的一缕真龙气魄，在斗罗中淬炼武魂与筋骨，赋予浩瀚风雷抗性与龙威震慑。"},{"名称":"迪亚波罗·诱惑世界幻境魔典","品阶":"金","出处":"转生史莱姆","类别":"秘卷图纸","落点":"领域","说明":"原初之黑执事黑金魔导书，在斗罗中展开精神幻界令心志动摇之敌深陷绝望错觉，攻防节奏大乱。"},{"名称":"鲁米纳斯·生杀与夺昼夜圣杯","品阶":"金","出处":"转生史莱姆","类别":"法宝","落点":"行囊","说明":"夜魔女王镶红钻银杯，在斗罗中盛入自身少许气血魂力赐饮垂危队友，可逆转生机吊住心脉。"},{"名称":"红莲之绊·狱炎龙核魂环印","品阶":"红","出处":"转生史莱姆","类别":"天材地宝","落点":"魂环","说明":"高度凝聚的赤金炎核烙印，在斗罗中熔铸于任一攻击魂环之上，使该魂技附带粘附灼魂的赤黑龙炎。"},{"名称":"大贤者·万物解析演算心印","品阶":"彩","出处":"转生史莱姆","类别":"秘卷图纸","落点":"精神力","说明":"冷静清脆的识海辅助推演灵印，在斗罗中高速解析未知药草、矿材、敌招破绽并优化行功路线。"},{"名称":"暴食之王·胃袋炼化空间印","品阶":"彩","出处":"转生史莱姆","类别":"奇物","落点":"天赋能力","说明":"兼具百立方保鲜收纳与残余能量分解的本源印，在斗罗中可缓慢炼化无主兽晶毒瘴反哺自身魂力。"},{"名称":"库洛艾·无限牢笼银翼怀表","品阶":"金","出处":"转生史莱姆","类别":"法宝","落点":"行囊","说明":"勇者跨越轮回守护的银翼表，在斗罗中危急时凝出空间折光屏障困锁同阶追兵或护佑自身三息无伤。"},{"名称":"誓约之王·绝对防壁光环纹","品阶":"彩","出处":"转生史莱姆","类别":"法宝","落点":"领域","说明":"多重空间断层编织的圣洁光纹，在斗罗中常驻减免属性溅射，主动撑开可硬撼封号至极限级狂轰。"},{"名称":"耶·兰提尔冒险者赤红药水","品阶":"白","出处":"Overlord","类别":"丹药饮食","落点":"行囊","说明":"安兹改良不腐配方的红玻璃瓶药剂，在斗罗中长期存放不坏，饮下可迅速止血愈合轻度撕裂伤。"},{"名称":"纳萨力克古金币钱袋","品阶":"白","出处":"Overlord","类别":"奇物","落点":"钱包","说明":"印有异界古神纹的高纯度大金币十枚，按斗罗当部含金量折算两百五十金魂币或等值联邦币。"},{"名称":"无饥无渴青玉小戒","品阶":"白","出处":"Overlord","类别":"器物","落点":"行囊","说明":"大坟墓量产下位魔法道具，在斗罗中佩戴闭关或深入荒漠时，三日内大幅减缓饥渴与体能流失。"},{"名称":"森林贤王仓助松果口粮包","品阶":"白","出处":"Overlord","类别":"丹药饮食","落点":"行囊","说明":"魔兽仓鼠珍藏的饱满灵松子仁，在斗罗中嚼食香脆回甘，可安抚低阶兽武魂躁动或投喂魂灵。"},{"名称":"阳光圣典封魔水晶微粒","品阶":"白","出处":"Overlord","类别":"天材地宝","落点":"行囊","说明":"斯连教国封印一阶照明与烟幕术的一次性晶石，在斗罗中捏碎可瞬发强光照明或浓雾遮眼。"},{"名称":"佩罗罗奇诺·鸟人神射目镜","品阶":"黄","出处":"Overlord","类别":"器物","落点":"行囊","说明":"至尊射手留下的远望瞄准镜片，在斗罗中配合弓弩、唐门机括或定装魂导枪可修正两百步风偏。"},{"名称":"安莉·哥布林小队旧号角","品阶":"黄","出处":"Overlord","类别":"奇物","落点":"行囊","说明":"质朴兽角短号，在斗罗中注入魂力吹响可唤出五名持盾刀的精锐绿皮斥候虚影协防一刻钟。"},{"名称":"矮人国卢恩铭文刻刀","品阶":"黄","出处":"Overlord","类别":"器物","落点":"辅助职业","说明":"镌刻古老矮人音节的硬合金雕刀，在斗罗中为千锻兵刃或魂导外壳铭纹时减少魂力逸散一成。"},{"名称":"葛杰夫·剃刀之刃长剑","品阶":"黄","出处":"Overlord","类别":"器物","落点":"行囊","说明":"王国战士长佩剑仿制精品，在斗罗中剑锋附常驻锐利破甲词条，挥劈百年至千年铁甲兽皮如切革。"},{"名称":"昂宿星团·女仆下午茶点篮","品阶":"黄","出处":"Overlord","类别":"丹药饮食","落点":"生效状态","说明":"纳萨力克第九层精致司康饼与魔草茶，在斗罗中战后享用可快速平复魂力震荡并恢复两成精神力。"},{"名称":"布莱恩·神闪领域拔刀忆","品阶":"黄","出处":"Overlord","类别":"修行记忆","落点":"功法","说明":"立圆三步内凝神瞬拔四连斩的苦修剑忆，在斗罗中极擅迎面截断扑身刺客与高速暗器。"},{"名称":"科塞特斯·冻牙之痛冰太刀","品阶":"紫","出处":"Overlord","类别":"器物","落点":"行囊","说明":"第五层守护者寒气佩刀之一，在斗罗中每次斩中对手皆会叠积刺骨寒霜，迟滞其关节与魂力运转。"},{"名称":"强制冷静·不死族心镜印","品阶":"紫","出处":"Overlord","类别":"功法","落点":"精神力","说明":"翠光一闪压下剧烈情绪波动的精神被动印，在斗罗中遭遇惊悚威压、狂怒挑衅或魅惑时瞬归冷静。"},{"名称":"苍蔷薇·灭国黑死毒砂囊","品阶":"黄","出处":"Overlord","类别":"器物","落点":"行囊","说明":"伊维尔哀结晶魔法炼制的晶砂暗器袋，在斗罗中扬洒可蚀穿岩石树障与低中阶植物武魂藤墙。"},{"名称":"塞巴斯·钢铁执事龙气刚拳谱","品阶":"紫","出处":"Overlord","类别":"功法","落点":"功法","说明":"优雅站姿下凝聚周身刚气于拳掌的气功谱，在斗罗中令本体或强攻魂师掌劲沉凝内敛，隔甲震脏。"},{"名称":"漆黑盛典·神人血脉洗髓晶","品阶":"紫","出处":"Overlord","类别":"血脉精粹","落点":"武魂","说明":"六大神后裔提纯的觉醒晶髓，在斗罗中炼化可提升先天体魄韧性与全属性魂力亲和度。"},{"名称":"夏提雅·滴管长枪汲血仿锋","品阶":"红","出处":"Overlord","类别":"法宝","落点":"行囊","说明":"深红螺旋骑枪，在斗罗近战突刺造成实打实血肉创伤时，可将部分逸散生机回流修补持枪者外伤。"},{"名称":"雅儿贝德·赫尔墨斯三重大黑盾","品阶":"红","出处":"Overlord","类别":"法宝","落点":"行囊","说明":"守护者总管漆黑重装鸢盾，在斗罗中内蕴三层嵌套壳甲，可替主人硬吃并卸散三次同阶必杀重炮。"},{"名称":"迪米乌哥斯·支配咒言魔音徽","品阶":"紫","出处":"Overlord","类别":"奇物","落点":"精神力","说明":"镶嵌恶魔晶石的领针，在斗罗中灌注精神力发声可令修为显著低于自身的杂兵魂兽短时俯首僵立。"},{"名称":"马雷·大灾厄地脉震裂木杖","品阶":"红","出处":"Overlord","类别":"法宝","落点":"行囊","说明":"世界树虬枝弯曲魔杖，在斗罗中顿地注入魂力可引发三十丈地面剧烈塌陷与土刺翻涌，专破步阵。"},{"名称":"超位魔法·天空坠落星阵卷","品阶":"红","出处":"Overlord","类别":"秘卷图纸","落点":"行囊","说明":"浮现华丽多层金色转轮的光辉阵卷，在斗罗中长吟十息蓄满魂力可降下净化邪祟的炽白通天光柱。"},{"名称":"安兹乌尔恭·流星许愿银戒","品阶":"金","出处":"Overlord","类别":"奇物","落点":"行囊","说明":"镶嵌三颗流星碎钻的质朴银戒，在斗罗中耗费一颗星光可无损耗瞬发一次自身最强魂技或破除异常。"},{"名称":"塔其·米·世界冠军破空剑意","品阶":"金","出处":"Overlord","类别":"修行记忆","落点":"功法","说明":"正义骑士极致攻守一体剑技与次元斩感悟，在斗罗中持剑隔空一劈可撕出无视寻常盾防的空间裂刃。"},{"名称":"潘朵拉·千面百变拟态骨印","品阶":"红","出处":"Overlord","类别":"血脉精粹","落点":"魂骨","说明":"宝物殿守护者高阶二重幻影本源，在斗罗中可精细拟态熟识之人的容貌气息并模拟其八成基础魂技。"},{"名称":"山河社稷图·幻界封困画卷","品阶":"彩","出处":"Overlord","类别":"秘卷图纸","落点":"领域","说明":"二十世界道具衍化的流光卷轴，在斗罗中展开可将同阶对手拖入百变地形结界，主场压制其两成战力。"},{"名称":"贪婪与无欲·灵蕴储炼双护手","品阶":"彩","出处":"Overlord","类别":"法宝","落点":"行囊","说明":"一龙首一恶魔之成对重铠护手，在斗罗中平时吸纳天地逸散魂力封存，冲击瓶颈或苦修时倾注提纯。"},{"名称":"倾城倾国·万念统御凤纹裳","品阶":"金","出处":"Overlord","类别":"法宝","落点":"行囊","说明":"绣金丝白绸高领华裳，在斗罗中大幅增幅精神力威慑与魅惑抗性，凝神一喝可令同阶单敌心神剧震失守。"},{"名称":"安兹乌尔恭·七曜蛇纹公会杖","品阶":"彩","出处":"Overlord","类别":"法宝","落点":"武魂","说明":"七条金蛇吐握七色神石的至高权杖仿体，在斗罗中轮流激发火水风地光暗雷七系领域级增幅与元素轰击。"},{"名称":"王都苹果摊红润流年果篮","品阶":"白","出处":"Re:从零开始","类别":"丹药饮食","落点":"行囊","说明":"卡德蒙大叔摊位脆甜多汁的异界苹果，在斗罗中啃食一颗令人神清气爽，平复惊悸冷汗。"},{"名称":"罗兹瓦尔宅邸蛋黄酱烤薯盅","品阶":"白","出处":"Re:从零开始","类别":"丹药饮食","落点":"生效状态","说明":"菜月昴与雷姆复刻的浓郁蛋黄酱蒸土豆，在斗罗中食后热量充盈，快速恢复晨练劳作体能。"},{"名称":"微精灵亲和萤火琥珀坠","品阶":"白","出处":"Re:从零开始","类别":"天材地宝","落点":"行囊","说明":"凝聚自然光点的小琥珀，在斗罗森林溪畔冥想时可引来柔和天地元气环绕，夜间更可充作暖灯。"},{"名称":"奥托·言灵通兽草编哨","品阶":"白","出处":"Re:从零开始","类别":"奇物","落点":"行囊","说明":"行商人加护气韵浸染的青草哨，在斗罗中吹响可大致听懂普通驮兽、飞禽与温顺十年魂兽的简单情绪。"},{"名称":"地龙帕特拉修·疾风软皮鞍","品阶":"黄","出处":"Re:从零开始","类别":"器物","落点":"行囊","说明":"黑地龙专用减震骑乘鞍具，在斗罗中装于坐骑或飞行魂兽背上可令颠簸归零并微增坐骑奔行耐力。"},{"名称":"雷姆·晨星精铁链球","品阶":"黄","出处":"Re:从零开始","类别":"器物","落点":"行囊","说明":"看似娇柔女仆挥舞的带刺重铁球锁链，在斗罗中旋甩破风沉重刚猛，一击可砸凹魂尊级重盾。"},{"名称":"拉姆·千里眼共鸣风符","品阶":"黄","出处":"Re:从零开始","类别":"秘卷图纸","落点":"精神力","说明":"红发鬼族少女清风灵符，在斗罗中可与波长契合的同伴或魂灵连接视野，隔山瞭望三里外敌情。"},{"名称":"艾尔莎·猎肠弯刃双匕","品阶":"黄","出处":"Re:从零开始","类别":"器物","落点":"行囊","说明":"藏于披风下的弧形淬冷双刀，在斗罗近身缠斗中专走诡钻刁角挑割腰腹防具接缝。"},{"名称":"阴魔法·纱幕暗雾诀","品阶":"黄","出处":"Re:从零开始","类别":"功法","落点":"功法","说明":"阻断视觉与听觉的基础阴系术，在斗罗中仅耗微末魂力便可吐出黑雾团迷住敌眼两息供脱身。"},{"名称":"菲利斯·青之治愈水灵露","品阶":"紫","出处":"Re:从零开始","类别":"丹药饮食","落点":"行囊","说明":"王国首席水系治愈师凝炼的碧蓝露珠，在斗罗中服下可温和疏通受损经脉、接续断筋并净化血毒。"},{"名称":"威尔海姆·剑鬼八连斩剑忆","品阶":"紫","出处":"Re:从零开始","类别":"修行记忆","落点":"功法","说明":"凡人之躯苦练超越天赋的凌厉双剑疾斩记忆，在斗罗中对巨型飞行魂兽与坚厚兽皮尤为致命。"},{"名称":"艾米莉亚·银白冰晶契约坠","品阶":"紫","出处":"Re:从零开始","类别":"法宝","落点":"行囊","说明":"纯净绿宝石冰华吊坠，在斗罗中大幅提升冰属性魂技凝结速度，并可瞬筑数面菱形冰镜折射光线。"},{"名称":"加菲尔·地灵护体虎魄印","品阶":"紫","出处":"Re:从零开始","类别":"血脉精粹","落点":"魂骨","说明":"圣域之盾大地加护兽血印，在斗罗中只要双脚实踏泥土大地，体能恢复与下盘抗击退能力显著提升。"},{"名称":"艾姬多娜·强欲求知红茶盏","品阶":"紫","出处":"Re:从零开始","类别":"丹药饮食","落点":"精神力","说明":"墓所茶会澄清思绪的神秘温茶，在斗罗中饮下后一个时辰内参悟晦涩功法、魂导图纸效率翻倍。"},{"名称":"碧翠丝·机遇门空间书签","品阶":"红","出处":"Re:从零开始","类别":"奇物","落点":"行囊","说明":"禁书库管理员的粉钻书签，在斗罗中事先于一扇房门贴上副签，危急推开任意门扉可单向传回一次。"},{"名称":"罗兹瓦尔·六色同调魔导手札","品阶":"红","出处":"Re:从零开始","类别":"秘卷图纸","落点":"行囊","说明":"宫廷首席魔导师多重属性叠施秘录，在斗罗中助双生或多属性魂师融合火风冰土发出绚烂复合魂技。"},{"名称":"怠惰权能·不可视暗手残印","品阶":"红","出处":"Re:从零开始","类别":"功法","落点":"天赋能力","说明":"净化疯癫杂念后的无形黑手烙印，在斗罗中可从背后探出两只三丈无形魂力手掌助战擒拿或挡刀。"},{"名称":"特蕾西亚·死神创伤红花剑佩","品阶":"紫","出处":"Re:从零开始","类别":"奇物","落点":"行囊","说明":"初代剑圣黄花剑穗，在斗罗中系于剑柄可令斩出的伤口在一炷香内难以被敌方普通治疗魂技愈合。"},{"名称":"帕克·终焉之兽永冻星晶","品阶":"金","出处":"Re:从零开始","类别":"天材地宝","落点":"武魂","说明":"司掌火焰逆夺热量的极寒星晶，在斗罗中炼入冰系武魂或魂环可使其向极致之冰品质迈进半步。"},{"名称":"雷古勒斯·狮心静止银怀表","品阶":"金","出处":"Re:从零开始","类别":"奇物","落点":"行囊","说明":"强欲司教权能残化银表，在斗罗中屏住呼吸期间可令自身衣甲凝滞两息，完全免疫同阶冲击与灼冻。"},{"名称":"愤怒魔女·治愈重锤共感环","品阶":"红","出处":"Re:从零开始","类别":"奇物","落点":"行囊","说明":"密涅瓦怪异慈悲指环，在斗罗中对重伤友军全力挥拳反能抽取四周天地元气瞬间灌成澎湃治愈白光。"},{"名称":"莱茵哈鲁特·剑圣迎风加护印","品阶":"彩","出处":"Re:从零开始","类别":"血脉精粹","落点":"天赋能力","说明":"受天地剑气钟爱的璀璨纹印，在斗罗中令初见与再见飞矢暗器自动偏斜，拔剑一挥尽聚周遭天地元气。"},{"名称":"死亡回归·破劫危机预演锚","品阶":"彩","出处":"Re:从零开始","类别":"修行记忆","落点":"精神力","说明":"暗影手掌轻抚心口的执念烙印，在斗罗踏入必死陷阱前三息于脑海闪回惨死幻景，助主角险之又险改道。"},{"名称":"龙剑雷德·择主白玉剑鞘","品阶":"彩","出处":"Re:从零开始","类别":"法宝","落点":"行囊","说明":"唯有面对相配劲敌方肯出鞘寸许的绝世白剑，在斗罗中不出鞘亦可镇压邪气，出鞘一斩荡平同阶强敌。"},{"名称":"亚丝娜·杂烩兔奶油炖肉盅","品阶":"白","出处":"刀剑神域","类别":"丹药饮食","落点":"行囊","说明":"S级幻想食材慢炖的浓郁白汁鲜肉，在斗罗中食后舌尖融化般鲜美，持续半日微增体能与抗寒。"},{"名称":"艾恩葛朗特·解麻绿水晶簇","品阶":"白","出处":"刀剑神域","类别":"天材地宝","落点":"行囊","说明":"八角棱柱翠绿小晶石，在斗罗中被蛛网麻毒、蝎尾神经毒或雷麻命中时捏碎可立即舒解肢体僵麻。"},{"名称":"风林火山·阵型协战护腕","品阶":"白","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"克莱因公会标配赤红护腕，在斗罗小队前后换位掩护（Switch）时微增彼此默契与换防衔接速度。"},{"名称":"午夜黑猫·清音八音盒","品阶":"白","出处":"刀剑神域","类别":"奇物","落点":"行囊","说明":"流淌温柔雪橇铃声的水晶小盒，在斗罗中睡前旋响可安抚噩梦心魔，让精神之海安稳沉眠。"},{"名称":"莉兹贝特·精铸陨铁小锤","品阶":"黄","出处":"刀剑神域","类别":"器物","落点":"辅助职业","说明":"少女铁匠铺趁手轻锤，在斗罗百锻与千锻敲击收尾时能听清金属清脆回音，减少暗裂瑕疵。"},{"名称":"西莉卡·羽翼龙疗愈轻羽","品阶":"白","出处":"刀剑神域","类别":"天材地宝","落点":"行囊","说明":"小龙毕娜洒落的淡蓝柔羽，在斗罗中夹于胸襟可吐出清凉水汽，缓慢抚平灼烧擦伤与眼部酸涩。"},{"名称":"闪烁之光·秘银突刺细剑","品阶":"黄","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"亚丝娜成名轻灵银白细剑，在斗罗中剑身轻若无物，注入魂力瞬发四连星屑突刺快得难辨剑影。"},{"名称":"艾基尔·巨斧破盾旋斩谱","品阶":"黄","出处":"刀剑神域","类别":"功法","落点":"功法","说明":"重装双手斧蓄光劈砍战技，在斗罗中借腰胯旋劲下劈可震开同阶防御系魂师的盾牌架势。"},{"名称":"潜行冥想·神经同步头环","品阶":"黄","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"AmuSphere安全改良冥想环，在斗罗静室佩戴入定可隔绝外界声光烦扰，于识海安全演练魂技连招。"},{"名称":"阐释者·黑曜魔钢单手剑","品阶":"紫","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"黑衣剑士标志性漆黑厚重长剑，在斗罗中剑身沉稳吸光，连续挥斩剑技时魂力衔接如行云流水。"},{"名称":"逐暗者·结晶白银轻长剑","品阶":"紫","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"白龙矿晶千锤百炼的青白长剑，在斗罗中与黑剑或副手兵刃双持时剑锋带清越龙吟与破风迅捷。"},{"名称":"诗乃·黑卡蒂远距魂导狙镜","品阶":"紫","出处":"刀剑神域","类别":"器物","落点":"行囊","说明":"冰之狙击手冷静心魄浸润的瞄准导轨器，在斗罗中装于远程魂导枪或诸葛神弩上大幅凝缩预测弹道线。"},{"名称":"回廊水晶·百步定点传送石","品阶":"紫","出处":"刀剑神域","类别":"天材地宝","落点":"行囊","说明":"湛蓝六棱转移水晶，在斗罗中提前于安全屋刻下坐标，高呼转移捏碎即可化蓝光脱离险境一次。"},{"名称":"茅场晶彦·剑技系统构架图","品阶":"紫","出处":"刀剑神域","类别":"秘卷图纸","落点":"行囊","说明":"将武技起手动作固定化引导能量加速的理论卷，在斗罗中助器武魂魂师开创流光轨迹自创魂技。"},{"名称":"星爆气流斩·二刀流十六连忆","品阶":"红","出处":"刀剑神域","类别":"修行记忆","落点":"功法","说明":"生死一线双剑狂飙十六连击的巅峰肌肉记忆，在斗罗中双持利刃爆发苍蓝剑光风暴倾泻海量斩击。"},{"名称":"绝剑有纪·圣母圣咏十一连忆","品阶":"红","出处":"刀剑神域","类别":"修行记忆","落点":"功法","说明":"燃烧生命绽放紫罗兰光翼的绝世十一连刺记忆，在斗罗中令单手细剑突破音速屏障贯破同阶重防。"},{"名称":"希兹克利夫·神圣十字团长盾","品阶":"紫","出处":"刀剑神域","类别":"法宝","落点":"行囊","说明":"血盟骑士团不败十字重剑盾套装，在斗罗中盾立如不灭壁垒，攻防一体切换自如绝无破绽死角。"},{"名称":"尤吉欧·青蔷薇永冻圣剑","品阶":"金","出处":"刀剑神域","类别":"法宝","落点":"行囊","说明":"北境永恒冰块与白蔷薇铸就的神器级纯白长剑，在斗罗中武装完全支配展开冰藤花圃冻结群敌魂力。"},{"名称":"爱丽丝·金木樨灿金圣剑","品阶":"金","出处":"刀剑神域","类别":"法宝","落点":"行囊","说明":"不朽金桂大树凝成的黄金长剑，在斗罗中解放剑身化作万千锋利金桂花瓣洪流，可攻可守席卷四方。"},{"名称":"贝尔库利·时穿剑斩空刀意","品阶":"红","出处":"刀剑神域","类别":"修行记忆","落点":"功法","说明":"整合骑士长斩断刚才与稍后轨迹的豪迈刀意，在斗罗中预判对手十息前踏过的旧位留下一记隐形延迟斩。"},{"名称":"夜空之剑·星穹汲能黑神剑","品阶":"彩","出处":"刀剑神域","类别":"法宝","落点":"武魂","说明":"魔树树梢饮尽星光的漆黑长剑，在斗罗中可吸纳周遭战场逸散的天地元气与祈愿心念化作璀璨星光一击。"},{"名称":"心意技·突破系统限界心印","品阶":"彩","出处":"刀剑神域","类别":"功法","落点":"精神力","说明":"Underworld以强烈想象力凌驾规则的心意烙印，在斗罗绝境中凭不屈意志小幅突破魂技定式与控制封锁。"},{"名称":"世界种子·微缩演武幻境核","品阶":"金","出处":"刀剑神域","类别":"天材地宝","落点":"精神力","说明":"发光晶种形态的意识演武奇物，在斗罗中睡梦间可携队友共入拟真幻境无限切磋磨合阵型而不伤真身。"},{"名称":"创世神史提西亚·地形塑抚辉印","品阶":"金","出处":"刀剑神域","类别":"奇物","落点":"领域","说明":"虹光羽翼轻抚大地的神圣地形印，在斗罗中耗魂力可抚平崩裂战壕、隆起石墙掩体并赋予柔光庇护。"},{"名称":"葛城美里·冰镇麦芽啤酒箱","品阶":"白","出处":"EVA","类别":"丹药饮食","落点":"行囊","说明":"作战部长冰箱常备畅爽冰饮，在斗罗大战凯旋后痛饮一罐可驱散紧绷焦虑，微舒经络疲乏。"},{"名称":"加持良治·第三新东京甜西瓜","品阶":"白","出处":"EVA","类别":"丹药饮食","落点":"行囊","说明":"乱世菜园悉心浇灌的沙瓤大西瓜，在斗罗酷暑苦修或火系冥想后分食可清热生津、平复燥火。"},{"名称":"温泉企鹅彭彭·保温背囊箱","品阶":"白","出处":"EVA","类别":"器物","落点":"行囊","说明":"印有NERV标牌的银灰恒温箱，在斗罗荒野可长久冷藏珍贵药液、兽血或热汤而不失药效。"},{"名称":"碇真嗣·随身磁带静心耳麦","品阶":"白","出处":"EVA","类别":"奇物","落点":"行囊","说明":"老式循环播放轻柔弦乐的随身听，在斗罗嘈杂闹市佩戴可隔绝纷扰杂音，辅助入定收敛心神。"},{"名称":"赤木律子·白大褂便携数据板","品阶":"白","出处":"EVA","类别":"秘卷图纸","落点":"行囊","说明":"记录实验波形的轻薄魂导算板，在斗罗中方便魂导师与药师实时记录魂力频谱与配比误差。"},{"名称":"插入栓·神经同步紧身作战服","品阶":"黄","出处":"EVA","类别":"器物","落点":"行囊","说明":"贴合全身肌理的高弹感应战衣，在斗罗中穿于内衬可令机甲、斗铠与外附魂骨操控延迟降低两成。"},{"名称":"高振动粒子短刀（折叠刃）","品阶":"黄","出处":"EVA","类别":"器物","落点":"行囊","说明":"肩甲收纳式高频微震美工型单手刀，在斗罗中注入魂力嗡鸣震颤，可轻松切入千年龟甲魂兽硬壳。"},{"名称":"NERV高纯度LCL琥珀营养液","品阶":"黄","出处":"EVA","类别":"丹药饮食","落点":"行囊","说明":"略带血腥气却富含供氧生机的橙色原液，在斗罗深海潜行或重伤窒息时含服可水下呼吸并护心肺。"},{"名称":"葛城美里·银十字战术指挥坠","品阶":"黄","出处":"EVA","类别":"奇物","落点":"行囊","说明":"承载孤注一掷决断魄力的银十字链，在斗罗团队攻坚战中令发号施令更具信服力并稳住全队阵脚。"},{"名称":"明日香·贰号机双刃空战记忆","品阶":"紫","出处":"EVA","类别":"修行记忆","落点":"功法","说明":"天才少女凌空翻跃连斩量产强敌的凌厉体术记忆，在斗罗中大幅提升腾空借力劈砍与多目标格架技巧。"},{"名称":"绫波丽·零之心镜澄明印","品阶":"紫","出处":"EVA","类别":"修行记忆","落点":"精神力","说明":"澄净无波的冰蓝心海印记，在斗罗中大幅提升防护类魂导器与同伴合击技的精神同调率。"},{"名称":"屋岛作战·阳电子聚能导轨图","品阶":"紫","出处":"EVA","类别":"秘卷图纸","落点":"行囊","说明":"汇聚全城电力一击贯敌的超远狙击蓝图，在斗罗中可改造成多座聚能阵串联供能的定装破城魂导炮。"},{"名称":"MAGI·三贤人多维逻辑芯","品阶":"紫","出处":"EVA","类别":"秘卷图纸","落点":"辅助职业","说明":"学者、母亲与女性三视角表决演算晶核，在斗罗中嵌入高阶机甲或宗门阵枢可规避九成决策盲点。"},{"名称":"雷天使·加粒子正八面棱晶","品阶":"黄","出处":"EVA","类别":"天材地宝","落点":"行囊","说明":"湛蓝几何晶体残片，在斗罗中悬浮身侧注满魂力后，遇敌闯入射程即自动轰出高温光束反击。"},{"名称":"AT力场·心之壁八角光障印","品阶":"红","出处":"EVA","类别":"功法","落点":"领域","说明":"排斥外物侵扰的橙金八角多层光壁，在斗罗中凭坚定自我意识撑开，正面阻挡同阶冲击并撕裂敌盾。"},{"名称":"拒绝型使徒·薄片百折纸刃卷","品阶":"紫","出处":"EVA","类别":"法宝","落点":"行囊","说明":"薄如蝉翼却刚柔伸缩的银灰折叠带刃，在斗罗中随臂横扫可一击断岩削甲，收卷仅如护腕大小。"},{"名称":"死海文书·远古秘仪残羊皮卷","品阶":"红","出处":"EVA","类别":"秘卷图纸","落点":"行囊","说明":"记载生命与灵魂共鸣规律的古奥残卷，在斗罗中参悟可提升武魂融合技契合推演与上古遗迹破译力。"},{"名称":"渚薰·自由旋律圣歌魂印","品阶":"金","出处":"EVA","类别":"血脉精粹","落点":"天赋能力","说明":"自由控制悬浮与心壁共鸣的优雅灵韵，在斗罗中赋予无翼轻灵浮空能力，并对精神威压泰然处之。"},{"名称":"S2机关·螺旋半永动炉芯晶","品阶":"金","出处":"EVA","类别":"天材地宝","落点":"魂力等级","说明":"赤红双螺旋能量晶体，在斗罗中融合凝练魂核或嵌入红级机甲胸口，大幅加快持久战魂力续航。"},{"名称":"初号机·暴走狂岚觉醒骨印","品阶":"金","出处":"EVA","类别":"血脉精粹","落点":"魂骨","说明":"紫绿兽性咆哮与光环重生的护主骨纹，在斗罗重伤濒危时激发狂野战力，短时强行接续断臂反扑。"},{"名称":"朗基努斯之枪·破壁螺旋红锋","品阶":"彩","出处":"EVA","类别":"法宝","落点":"行囊","说明":"暗红双股螺旋凝缩圣枪，在斗罗中投掷时自动拧合螺旋穿透同阶一切能量护罩、无敌金身余韵与领域。"},{"名称":"卡西乌斯之枪·希望重铸金纹枪","品阶":"彩","出处":"EVA","类别":"法宝","落点":"武魂","说明":"嵌碧玉红刃的新生希望长枪，在斗罗中既具凌厉破障枪威，更能平息走火入魔暴走、稳固识海心神。"},{"名称":"哈罗·圆滚滚智能伴侣球","品阶":"白","出处":"高达","类别":"奇物","落点":"行囊","说明":"扇动小耳蹦跳报时的绿壳机械球，在斗罗中可帮看守营帐预警生人靠近，并收纳简单魂导图册。"},{"名称":"布莱特·铁血修正清醒护手","品阶":"白","出处":"高达","类别":"奇物","落点":"行囊","说明":"白色基地舰长风范皮手套，在斗罗中一记清脆耳光拍向陷入恐慌或低阶迷幻的队友可助其瞬间清醒。"},{"名称":"米诺夫斯基·扰频烟幕弹匣","品阶":"白","出处":"高达","类别":"器物","落点":"行囊","说明":"散布干扰电磁微粒的战术铁罐，在斗罗中拉开投掷可令百步内远程魂导锁定雷达短暂雪花失灵。"},{"名称":"铁华团火星椰枣营养棒袋","品阶":"白","出处":"高达","类别":"丹药饮食","落点":"行囊","说明":"三日月随身咀嚼的耐储高能甜果干，在斗罗边战边退时单手塞入口中即可快速补充血糖体力。"},{"名称":"联邦军标准太空抗压内衬服","品阶":"白","出处":"高达","类别":"器物","落点":"行囊","说明":"白色轻便密封作战底衣，在斗罗高空寒风飞行或深水潜渡时维持恒温供氧一炷香。"},{"名称":"夏亚·赤色彗星三倍速喷口","品阶":"黄","出处":"高达","类别":"器物","落点":"行囊","说明":"涂满骚包鲜红漆面的矢量推进器组件，在斗罗中装于飞行魂导器或斗铠背部可短时爆发三倍突进推力。"},{"名称":"光束军刀·米氏粒子剑柄","品阶":"黄","出处":"高达","类别":"器物","落点":"行囊","说明":"圆筒金属短柄，在斗罗中注入魂力即喷吐三尺粉红高温离子光刃，削切寻常百锻铁盾如热刀切脂。"},{"名称":"高达尼姆合金精炼银锭","品阶":"黄","出处":"高达","类别":"天材地宝","落点":"行囊","说明":"月神钛轻量化高强合金锭，在斗罗中熔铸盾牌或一二字斗铠部件兼具极轻重量与抗冲击减震之妙。"},{"名称":"巴巴托斯·超硬钢锤矛重杵","品阶":"黄","出处":"高达","类别":"器物","落点":"行囊","说明":"铁血恶魔缩小至人形双手握持的棱锥重锤矛，在斗罗中无花哨能量全凭蛮横冲撞砸扁重甲并弹出尖桩。"},{"名称":"基拉·不杀缴械精准瞄准忆","品阶":"黄","出处":"高达","类别":"修行记忆","落点":"功法","说明":"专挑敌方武器握柄、摄像头与腿膝关节射击的仁慈神准记忆，在斗罗切磋比武与活捉要犯时妙用无穷。"},{"名称":"新人类NT·空间闪电直觉印","品阶":"紫","出处":"高达","类别":"血脉精粹","落点":"精神力","说明":"眉心划过清脆闪光音的第六感共鸣印，在斗罗混战中提前半息感应背后恶意锁定与暗器破空方位。"},{"名称":"ν高达·精神感应浮游翼匣","品阶":"紫","出处":"高达","类别":"法宝","落点":"行囊","说明":"六枚微缩折叠白金飞翼板，在斗罗中以精神力御使环绕齐射光束，或首尾拼接成金字塔光盾护身。"},{"名称":"阿赖耶识·脊柱感官直连印","品阶":"紫","出处":"高达","类别":"血脉精粹","落点":"魂骨","说明":"纳米神经空间认知扩展印，在斗罗中将外附魂骨、机甲与兵刃化作自身手足延伸，反应超越常人极限。"},{"名称":"百式·抗光束黄金镀层液","品阶":"黄","出处":"高达","类别":"天材地宝","落点":"辅助职业","说明":"闪耀夺目的乳胶金涂装液，在斗罗中涂刷于盾甲或斗铠表面可大幅反射削弱光、火、激光类魂技伤害。"},{"名称":"SEED·爆种基因潜能晶核","品阶":"紫","出处":"高达","类别":"血脉精粹","落点":"天赋能力","说明":"琥珀色基因弹裂晶种，在斗罗激战紧要关头凝神碎晶意象，短时大幅提升多目标处理速度与身法协调。"},{"名称":"希罗·零式系统战术推演盘","品阶":"红","出处":"高达","类别":"秘卷图纸","落点":"精神力","说明":"飞翼零式胸前碧绿圆球核心，在斗罗中冷酷剔除杂念向脑海灌注百种胜率分支路线，助绝境觅一线生机。"},{"名称":"Trans-Am·三倍红霞增幅印","品阶":"红","出处":"高达","类别":"功法","落点":"生效状态","说明":"释放高浓度压缩粒子的绯红光晕印，在斗罗中开启十息内移速、残影闪避与魂力出力激增一大截。"},{"名称":"东方不败·流派石破天惊拳谱","品阶":"红","出处":"高达","类别":"功法","落点":"功法","说明":"徒手拆机甲的武道巅峰拳法，在斗罗中将满腔浩然斗气凝成金色王者风雷气弹，正面轰碎钢铁洪流。"},{"名称":"强袭自由·龙骑兵金脊翼图","品阶":"红","出处":"高达","类别":"秘卷图纸","落点":"行囊","说明":"八枚金色光翼浮游炮与高能齐射构装图，在斗罗中可铸造顶级三四字斗铠背翼或联动攻击魂导阵列。"},{"名称":"命运高达·光之翼残影推进核","品阶":"紫","出处":"高达","类别":"器物","落点":"行囊","说明":"喷吐绚丽粉红光翼的推进器核心，在斗罗中展开光翼高速机动时会拉出多道混淆精神与肉眼的光学残像。"},{"名称":"GN太阳炉·半永动绿光锥核","品阶":"金","出处":"高达","类别":"法宝","落点":"行囊","说明":"圆锥形纯净绿粒子发生炉，在斗罗中悬浮背后源源不断转化天地元气反哺魂力并赋予反重力轻身。"},{"名称":"明镜止水·黄金武道澄心印","品阶":"金","出处":"高达","类别":"修行记忆","落点":"功法","说明":"超越怒火狂暴直达澄澈金光的至高武学心境，在斗罗中令全身与器武魂绽放不垢金辉，拳剑圆融无瑕。"},{"名称":"量子型00·粒子虚化跃迁环","品阶":"红","出处":"高达","类别":"法宝","落点":"行囊","说明":"双炉同步共鸣青光胸环，在斗罗中危急时可令躯体半息化作青色灵光粒子穿墙或规避致命横斩。"},{"名称":"独角兽·精神感应绿光骨框","品阶":"彩","出处":"高达","类别":"法宝","落点":"魂骨","说明":"流淌温暖虹绿辉光的全身内骨骼纹，在斗罗中与躯干魂骨交融，将守护心念化为奇异斥力推开同阶毁灭炮火。"},{"名称":"倒A高达·月光蝶虹彩鳞翼印","品阶":"彩","出处":"高达","类别":"奇物","落点":"领域","说明":"背后舒展梦幻七彩蝶翼的纳米光纹，在斗罗中洒下鳞粉专门剥蚀瓦解敌方无生命外甲、暗器与魂导器护盾。"},{"名称":"阿姆罗·虹光推石奇迹共鸣印","品阶":"彩","出处":"高达","类别":"修行记忆","落点":"精神力","说明":"汇聚同伴心念化作温暖绿虹的精神火种，在斗罗团战绝境中串联全队精神与魂力共鸣，筑起不屈守护奇迹。"},{"名称":"掉毛飞翼·双联破坏炮天使翼","品阶":"金","出处":"高达","类别":"法宝","落点":"行囊","说明":"六片洁白吸震羽翼配双管聚能铳，在斗罗中白翼裹身可耐熔岩大气灼烧，双铳合握轰出贯穿战阵的炽光。"},{"名称":"Els金属·活性银液拟态核","品阶":"金","出处":"高达","类别":"天材地宝","落点":"武魂","说明":"达成理解后温顺共生的液态银晶，在斗罗中融入本命器武魂或斗铠，使其具备破损自愈与随心微调形态之能。"},{"名称":"C.C.挚爱必胜芝士厚底披萨","品阶":"白","出处":"鲁路修","类别":"丹药饮食","落点":"生效状态","说明":"拉丝浓郁金黄芝士的刚出炉大披萨，在斗罗中食后饱腹感十足，迅速缓解长途跋涉与熬夜谋划的饥乏。"},{"名称":"阿什弗德学园国际象棋黑王","品阶":"白","出处":"鲁路修","类别":"奇物","落点":"行囊","说明":"鲁路修指尖常转的黑檀木国王棋子，在斗罗沙盘推演军阵或宗门博弈时把玩可助思绪条理分明。"},{"名称":"不列颠尼亚贵族金票匣","品阶":"白","出处":"鲁路修","类别":"奇物","落点":"钱包","说明":"帝国银行高信用金箔兑票，按斗罗当前部自动折算两百二十金魂币或等值联邦币现钞。"},{"名称":"飞燕爪牙·钩索弹射腕轮","品阶":"白","出处":"鲁路修","类别":"器物","落点":"行囊","说明":"Knightmare机甲同理缩小单兵钢索爪，在斗罗巷战峭壁间可高速射钩攀援屋脊或绊倒轻骑。"},{"名称":"富士山高纯度樱石原晶","品阶":"黄","出处":"鲁路修","类别":"天材地宝","落点":"行囊","说明":"淡粉半透明超导能源矿石，在斗罗中乃是锻造定装魂导器供能回路与储魂奶瓶的上佳替用晶材。"},{"名称":"ZERO·紫黑棱镜战术假面","品阶":"黄","出处":"鲁路修","类别":"奇物","落点":"行囊","说明":"内置变声器与左眼滑盖的神秘头盔，在斗罗黑市拍卖或隐秘行动中彻底遮掩真容嗓音并增枭雄气势。"},{"名称":"咲世子·筱崎流百花飞镖袖","品阶":"黄","出处":"鲁路修","类别":"器物","落点":"行囊","说明":"女仆忍者藏于袖底的多角度回旋手里剑匣，在斗罗中腾空翻跃间洒出三十枚薄镖封锁追敌视线。"},{"名称":"兰斯洛特·MVS高频振动双剑","品阶":"黄","出处":"鲁路修","类别":"器物","落点":"行囊","说明":"剑刃通电泛起赤红高频粒子光的双长剑，在斗罗中双持突刺可融切同阶普通金属盾甲。"},{"名称":"罗洛·体感停滞心率怀表","品阶":"紫","出处":"鲁路修","类别":"奇物","落点":"行囊","说明":"缀有粉紫挂坠的银怀表，在斗罗中激发可令周身五丈内生灵体感认知停滞一息，供悄然绕背或脱身。"},{"名称":"红莲二式·辐射波动右铁爪","品阶":"紫","出处":"鲁路修","类别":"器物","落点":"行囊","说明":"卡莲爱机微缩化五指赤红护臂爪，在斗罗中扣住敌方铁盾或魂导外壳可灌入高频微波由内震爆。"},{"名称":"毛·表层读心喧嚣耳机印","品阶":"紫","出处":"鲁路修","类别":"功法","落点":"精神力","说明":"倾听十丈内浅层闪念的精神印记，在斗罗近战与谈判中能捕捉对手下一瞬欲出左拳抑或右腿之念。"},{"名称":"高文·强子炮双肩聚能阵图","品阶":"紫","出处":"鲁路修","类别":"秘卷图纸","落点":"行囊","说明":"黑金重甲双肩收束粒子重炮蓝图，在斗罗中可改造肩部斗铠或魂导炮台，轰出贯穿林海的红黑光束。"},{"名称":"枢木朱雀·活下去极限求生印","品阶":"红","出处":"鲁路修","类别":"修行记忆","落点":"天赋能力","说明":"绝境求生本能突破人体极限的飞鸟红印，在斗罗生命垂危之际身体自动爆发惊世柔韧回旋踢与闪避。"},{"名称":"杰雷米亚·忠义消除旋钮左瞳","品阶":"红","出处":"鲁路修","类别":"奇物","落点":"精神力","说明":"橘子卿机械左眼蓝光旋钮仿件，在斗罗中开启蓝光圆环可净除友军所受魅惑、催眠、混乱及精神暗示。"},{"名称":"蜃气楼·绝对守护棱镜演算图","品阶":"红","出处":"鲁路修","类别":"秘卷图纸","落点":"领域","说明":"将防御壁集中计算布置于受击点的六棱光盾阵图，在斗罗中以三成魂力即可精准格挡同阶集火点。"},{"名称":"俾斯麦·未来一瞥骑士剑忆","品阶":"紫","出处":"鲁路修","类别":"修行记忆","落点":"功法","说明":"第一圆桌骑士读取敌方肌肉微动预判落剑的宗师剑忆，在斗罗单挑对决中剑架滴水不漏后发先至。"},{"名称":"阿尔比昂·纯白光翼能量翼骨","品阶":"红","出处":"鲁路修","类别":"血脉精粹","落点":"魂骨","说明":"第九世代翠绿四片光翼凝结的外附翼骨晶，在斗罗中赋予凌空极速折返飞行与漫天翠绿光羽攒射。"},{"名称":"C.C.·魔女不朽生机额纹","品阶":"金","出处":"鲁路修","类别":"血脉精粹","落点":"天赋能力","说明":"额间若隐若现的V字赤纹，在斗罗中大幅提升寿元活力、毒素抗性与重伤后的缓慢组织自愈力。"},{"名称":"鲁路修·绝对遵守飞鸟目印","品阶":"彩","出处":"鲁路修","类别":"血脉精粹","落点":"精神力","说明":"双眸浮现赤红飞鸟的精神敕令印，在斗罗中与不高于自身精神境的目标四目直视可下一道短暂敕令。"},{"名称":"思考升降机·集体潜意识星碑","品阶":"金","出处":"鲁路修","类别":"奇物","落点":"精神力","说明":"神根岛连接人心海洋的双石门缩影印，在斗罗中大幅拓展精神之海浩瀚度并抵御邪神恶念侵蚀。"},{"名称":"黑瞳·行军甜曲奇饼干袋","品阶":"白","出处":"斩赤红之瞳","类别":"丹药饮食","落点":"行囊","说明":"剔除透支毒药后的纯正香脆黄油甜饼袋，在斗罗夜袭蹲守时嚼食可迅速补充热量并安抚饥肠。"},{"名称":"赤瞳·炭烤巨兽肉串大盘","品阶":"白","出处":"斩赤红之瞳","类别":"丹药饮食","落点":"生效状态","说明":"取百年强健兽腿炙烤得滋滋冒油的大肉串，在斗罗中大口啖食可快速填补体魄训练亏空的气血。"},{"名称":"夜袭基地·警戒感知银丝线","品阶":"白","出处":"斩赤红之瞳","类别":"器物","落点":"行囊","说明":"近乎透明的韧性合金细线卷，在斗罗露营四周缠树布设，有魂兽或刺客触线即向指端传微颤。"},{"名称":"莎悠·青风长弓猎羽箭囊","品阶":"白","出处":"斩赤红之瞳","类别":"器物","落点":"行囊","说明":"边境猎手打磨匀称的白羽钢簇箭三十支，在斗罗初阶丛林猎魂时弹道平直，适合远距射目。"},{"名称":"五视万能·观察者单额宝镜","品阶":"黄","出处":"斩赤红之瞳","类别":"奇物","落点":"行囊","说明":"戴于前额的翼饰目镜帝具，在斗罗中轮换洞视、远视与未来肌肉微动预判，看穿伪装与近战假动作。"},{"名称":"千变万化·交叉之尾云龙丝手套","品阶":"黄","出处":"斩赤红之瞳","类别":"器物","落点":"行囊","说明":"拉伯克同款东方云龙强韧毛丝指套，在斗罗中既可编织贴身护心软甲，又能甩出切肉铁线设伏。"},{"名称":"万物两断·销魂大剪刀仿兵","品阶":"黄","出处":"斩赤红之瞳","类别":"器物","落点":"行囊","说明":"希尔所持巨型精钢双刃大剪，在斗罗中表面极其光滑坚硬，合剪巨力可剪断寻常精铁刀枪与藤蔓。"},{"名称":"盖伊·幻影易容变身膏匣","品阶":"黄","出处":"斩赤红之瞳","类别":"器物","落点":"行囊","说明":"提取拟态危险种油脂调制的易容泥，在斗罗潜入敌营时可细腻改换五官骨相轮廓维持两个时辰。"},{"名称":"水龙凭依·黑马林控水指环","品阶":"黄","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"栖宿水栖危险种核的蓝晶戒，在斗罗近水或空气湿润处可唤高压水龙弹轰击，无水则耗自身血汗。"},{"名称":"万里飞翔·莫斯提马白翼装","品阶":"紫","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"兰所持双片洁白机械羽翼帝具，在斗罗中注入魂力即可灵巧腾空悬停，并射出密集锋锐硬羽还击。"},{"名称":"百兽王化·狮子王兽魂腰带","品阶":"紫","出处":"斩赤红之瞳","类别":"奇物","落点":"行囊","说明":"雷欧奈金狮扣腰带，在斗罗中激发后生出狮耳兽爪，五感嗅觉、跳跃爆发与皮肉愈合力显著狂涨。"},{"名称":"浪漫炮台·南瓜危机狙击铳","品阶":"紫","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"玛茵粉色变形精神能量炮，在斗罗中佩戴者处境越危急、守护执念越盛，轰出的粉红冲击光束越猛。"},{"名称":"赤瞳·无杀气葬送拔刀剑忆","品阶":"紫","出处":"斩赤红之瞳","类别":"修行记忆","落点":"功法","说明":"帝国精锐暗杀术洗尽杀意融入风声的快刀记忆，在斗罗奇袭交错瞬间专挑颈腕护气薄弱处轻划破防。"},{"名称":"一斩必杀·村雨咒毒太刀","品阶":"红","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"赤黑妖异修长太刀，在斗罗中只要割破同阶血肉生灵油皮，便有蔓延全经脉的蚀魂黑纹重创生机。"},{"名称":"次元方阵·香格里拉传送阵盘","品阶":"红","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"席拉镌刻六芒纹的空间圆环缩件，在斗罗中提前埋设子印后可耗巨量魂力瞬移撤往二十里内标记点。"},{"名称":"布德大将军·亚得米勒雷公铠","品阶":"紫","出处":"斩赤红之瞳","类别":"法宝","落点":"行囊","说明":"帝国最强武官金色重装雷电手甲肩铠，在斗罗中轰拳可唤落狂暴雷柱与浮空电磁球压制整片战团。"},{"名称":"电光石火·须佐之男武神勾玉","品阶":"红","出处":"斩赤红之瞳","类别":"血脉精粹","落点":"武魂","说明":"生物型帝具胸口勾玉灵核，在斗罗中既赋予精湛家务厨艺，战时更可解放祸魂赤纹大幅增幅枪戟武技。"},{"名称":"恶鬼缠身·泰兰德透明龙鳞骨","品阶":"金","出处":"斩赤红之瞳","类别":"血脉精粹","落点":"魂骨","说明":"适应环境不断进化的超级危险种龙血铠髓，在斗罗中融入躯干魂骨可覆白银龙甲并短暂光学隐形。"},{"名称":"神之御手·完美者巧匠指套","品阶":"红","出处":"斩赤红之瞳","类别":"法宝","落点":"辅助职业","说明":"令双手手指速度与精密度暴涨百倍的银丝手套，在斗罗组装高阶魂导核心、缝合创口与拆机括时堪称神技。"},{"名称":"至高王座·护国机神核晶图","品阶":"金","出处":"斩赤红之瞳","类别":"秘卷图纸","落点":"行囊","说明":"始皇帝遗留的巨型镇国机神构造总图，在斗罗中折为红级至神级巨型魂导机甲的肃清光炮与装甲蓝图。"},{"名称":"魔神显现·恶魔之粹冰神精血","品阶":"彩","出处":"斩赤红之瞳","类别":"血脉精粹","落点":"天赋能力","说明":"艾斯德斯降伏北方超危种的冰蓝圣杯血髓，在斗罗中赐予极致之冰亲和，极境可凝冰岚冻结周遭一瞬时空感。"},{"名称":"小比·狂暴化不坏白骨战躯印","品阶":"金","出处":"斩赤红之瞳","类别":"血脉精粹","落点":"武魂","说明":"百战忠犬生物核心淬炼的守护战印，在斗罗中赋予身体惊人抗打击韧性与双臂巨化崩山拳力，护主不退。"},{"名称":"电次·豪华五种果酱涂吐司盘","品阶":"白","出处":"电锯人","类别":"丹药饮食","落点":"生效状态","说明":"叠涂黄油、草莓酱、蜂蜜与肉桂的梦想早餐吐司，在斗罗苦寒清晨咬下一口幸福感爆棚并速回体力。"},{"名称":"波奇塔·橙色小狗绒毛玩偶","品阶":"白","出处":"电锯人","类别":"奇物","落点":"行囊","说明":"额顶带小塑料链锯与尾巴拉环的暖绒布偶，在斗罗孤身夜宿荒山时抱睡可驱散孤独魇梦、稳固心神。"},{"名称":"公安对魔特异四课黑西装","品阶":"白","出处":"电锯人","类别":"器物","落点":"行囊","说明":"防泼溅血污且剪裁利落的深黑制服套装，在斗罗城镇巡逻或近战厮杀时耐扯耐磨、便于拔刀。"},{"名称":"早川家·热腾腾咖喱乌冬面碗","品阶":"白","出处":"电锯人","类别":"丹药饮食","落点":"生效状态","说明":"早川秋系着围裙熬煮的家常浓汤乌冬，在斗罗血战归来后连汤喝尽可暖透四肢百骸、舒缓紧绷神经。"},{"名称":"荒井·公安制式止血急救包","品阶":"白","出处":"电锯人","类别":"器物","落点":"行囊","说明":"内置强效凝血粉与缝合夹的便携黑盒，在斗罗缺乏治疗系队友时可自救包扎较深撕裂血口。"},{"名称":"帕瓦·凝血猩红大战锤","品阶":"黄","出处":"电锯人","类别":"器物","落点":"行囊","说明":"以精纯气血结晶铸就的暗红巨锤，在斗罗中注入少许自身气血与魂力即可变大重砸，碎裂时迸血刺伤敌。"},{"名称":"姬野·幽灵无形右抓握护符","品阶":"黄","出处":"电锯人","类别":"奇物","落点":"行囊","说明":"绣有小百合一叶的黑眼罩护符，在斗罗中耗魂力可唤出一只两丈外隐形魂力鬼手掐握或拽扯敌人脚踝。"},{"名称":"小小红·绝境尖叫闪避步忆","品阶":"黄","出处":"电锯人","类别":"修行记忆","落点":"功法","说明":"边哭喊边爆发出匪夷所思柔韧体操翻滚的求生本能，在斗罗遭围攻刺杀时连滚带爬闪避率高得离谱。"},{"名称":"毕姆·鲨鱼潜地游弋鳍印","品阶":"黄","出处":"电锯人","类别":"功法","落点":"天赋能力","说明":"鲨鱼魔人钻墙入地的滑溜水波印，在斗罗松软泥土或砖石墙面注入魂力可如游鱼般贴地半潜突进五丈。"},{"名称":"早川秋·未来恶魔右眼契印","品阶":"紫","出处":"电锯人","类别":"血脉精粹","落点":"精神力","说明":"右瞳映出两秒后残影的诡谲契印，在斗罗白刃格斗与躲避暗器时总能快出对手半拍侧身迎斩。"},{"名称":"岸边·最强恶魔猎人断刃酒壶","品阶":"紫","出处":"电锯人","类别":"修行记忆","落点":"功法","说明":"伤痕老猎人脑子缺根弦般狠辣利落的短刀格斗记忆，在斗罗面对体型数倍于己的凶悍魂兽时刀刀封喉。"},{"名称":"蕾塞·炸弹插销爆破颈环","品阶":"紫","出处":"电锯人","类别":"法宝","落点":"行囊","说明":"带金属拉环的黑丝颈圈，在斗罗中轻扯拉环注入火暴魂力，拳脚踢击皆伴随绚烂烈性火花连环爆破。"},{"名称":"天使恶魔·辉光凝刃头环","品阶":"紫","出处":"电锯人","类别":"法宝","落点":"行囊","说明":"悬于头顶的澄澈白金光圈，在斗罗中可将平日冥想封存的精纯魂力抽成一柄锋锐破邪光剑掷出。"},{"名称":"光熙·原初箭魔连弩瞬斩忆","品阶":"红","出处":"电锯人","类别":"修行记忆","落点":"功法","说明":"超越视网膜捕捉极限的疾奔拔刀与箭雨倾泻记忆，在斗罗中敏攻突袭可瞬间清扫一片同阶脆皮阵线。"},{"名称":"吉田博己·章鱼墨幕触手戒","品阶":"紫","出处":"电锯人","类别":"法宝","落点":"行囊","说明":"乌黑银章鱼指环，在斗罗中瞬召巨大魂力触手格挡重击、扫飞杂兵，并喷吐隔绝精神探测的浓黑墨雾。"},{"名称":"电次·狂乱永动锯齿战意印","品阶":"红","出处":"电锯人","类别":"修行记忆","落点":"精神力","说明":"摒弃套路专攻下三路与痛觉疯狂反扑的战意印，在斗罗对决读心或预判型魂师时令敌完全算不准路数。"},{"名称":"战争恶魔·珍视化兵脊骨剑印","品阶":"金","出处":"电锯人","类别":"奇物","落点":"天赋能力","说明":"夜之螺旋红眼纹章，在斗罗中可将一件亲手温养许久的旧佩器临时升华重铸，越不舍其碎裂锋芒越盛。"},{"名称":"枪之恶魔·陨铜弹片破甲晶","品阶":"红","出处":"电锯人","类别":"天材地宝","落点":"武魂","说明":"散落大地蕴含恐怖动能法则的冰冷弹片晶，在斗罗中熔入远程定装魂导器或暗器武魂，射速与贯穿倍增。"},{"名称":"玛奇玛·黄圈支配锁链瞳印","品阶":"彩","出处":"电锯人","类别":"血脉精粹","落点":"精神力","说明":"一圈圈金黄同心圆瞳印，在斗罗中对气势彻底臣服于己的魂兽或手下延伸精神锁链，共享并增幅其魂技。"},{"名称":"波奇塔·黑锯破魔轰鸣炉心","品阶":"彩","出处":"电锯人","类别":"血脉精粹","落点":"魂骨","说明":"胸口带启动拉环的炽热引擎心核，在斗罗中拉响轰鸣化生黑铁锯刃外骨，狂暴绞碎同阶邪祟障壁与再生技。"},{"名称":"灵幻新隆·特等食盐驱邪袋","品阶":"白","出处":"灵能百分百","类别":"器物","落点":"行囊","说明":"便利店精制细白盐灌装布袋，在斗罗中注入一丝正气猛力洒出，可惊退低阶怨影并给烤肉调味。"},{"名称":"影山茂夫·纸盒鲜牛奶整提","品阶":"白","出处":"灵能百分百","类别":"丹药饮食","落点":"行囊","说明":"龙套每日坚持饮用的清甜冰牛奶，在斗罗中常饮可温和强健少年魂师骨骼并平复超负荷后的燥郁。"},{"名称":"相谈所·肩颈推拿精油瓶","品阶":"白","出处":"灵能百分百","类别":"丹药饮食","落点":"行囊","说明":"灵幻大师招牌除灵按摩药油，在斗罗中配合推拿手法涂抹背部，瞬间缓解苦修僵硬肌肉与落枕。"},{"名称":"调味市章鱼烧热气纸船","品阶":"白","出处":"灵能百分百","类别":"丹药饮食","落点":"生效状态","说明":"灵幻请客笼络小酒窝与徒弟的滚烫章鱼丸子，在斗罗中食后暖心饱腹，微增魂灵亲密度。"},{"名称":"肉体改造部·热血强肌哑铃谱","品阶":"黄","出处":"灵能百分百","类别":"功法","落点":"功法","说明":"乡田部长纯粹阳光的科学深蹲与慢跑锻炼法，在斗罗中弥补精神系或控制系魂师体能孱弱短板。"},{"名称":"灵幻大师·正当防卫忽悠话典","品阶":"黄","出处":"灵能百分百","类别":"修行记忆","落点":"其他","说明":"西装革履面不改色瞎掰震慑强敌的心理博弈记忆，在斗罗狐假虎威谈判或冷不防偷袭时奇效迭出。"},{"名称":"花泽辉气·超能金光气鞭诀","品阶":"黄","出处":"灵能百分百","类别":"功法","落点":"精神力","说明":"将外放精神念力拧成两条灵活金光长鞭的战技，在斗罗中适合精神系魂师中距抽击与卷夺敌兵。"},{"名称":"暗田留·脑感电波寻人天线帽","品阶":"白","出处":"灵能百分百","类别":"器物","落点":"行囊","说明":"社长手作铝箔猫耳感应帽，在斗罗城镇或密林激发可微弱感应三里内精神力特异波动之人。"},{"名称":"芹泽克也·念动重防黑洋伞","品阶":"紫","出处":"灵能百分百","类别":"器物","落点":"行囊","说明":"灌注浑厚超能屏障的朴素长柄黑伞，在斗罗中撑开伞面可挡魂王级正面轰击，合拢挥劈亦如重锤。"},{"名称":"影山律·觉醒螺旋念动护罩","品阶":"紫","出处":"灵能百分百","类别":"功法","落点":"精神力","说明":"弟弟习得的圆球精神偏折护体法，在斗罗中于体表尺许维持淡蓝旋转念壁，滑开近身爪刃与流矢。"},{"名称":"小酒窝·翠绿附体潜能解放玉","品阶":"紫","出处":"灵能百分百","类别":"奇物","落点":"生效状态","说明":"抹去夺舍恶念的红腮绿魂玉，在斗罗中贴附眉心可精细代控全身每一块肌肉潜能，动作矫健如飞。"},{"名称":"岛崎亮·空间瞬步读招眼罩","品阶":"紫","出处":"灵能百分百","类别":"器物","落点":"行囊","说明":"五超之一专注气息预判的蒙眼黑带，在斗罗中封去杂乱视觉单凭精神感知，十步内短距闪现如鬼魅。"},{"名称":"神树西兰花·翠玉生命嫩芽","品阶":"红","出处":"灵能百分百","类别":"天材地宝","落点":"魂力等级","说明":"吸纳整城灵能长成参天巨树的顶端嫩花球，在斗罗中炖食或炼化可暴涨一截精纯魂力与木系生机。"},{"名称":"铃木统一郎·二十年蓄能手环","品阶":"红","出处":"灵能百分百","类别":"法宝","落点":"行囊","说明":"爪组织首领压缩逸散能量的黑金腕环，在斗罗中平日点滴蓄存闲置魂力，大战时分档倾泻增幅魂技。"},{"名称":"最上启示·精神冥界磨砺石","品阶":"红","出处":"灵能百分百","类别":"天材地宝","落点":"精神力","说明":"封存严酷幻境试炼的暗紫灵石，在斗罗中握石入定可锤炼不屈道心，令精神之海坚韧度与抗压大涨。"},{"名称":"柴田宏·狂化肌肉增幅背心","品阶":"紫","出处":"灵能百分百","类别":"器物","落点":"行囊","说明":"超能刺激肌肉纤维暴涨数圈的战斗背心，在斗罗中穿戴激发可令肉身横冲直撞撞碎城墙石障。"},{"名称":"峰根植木·草木疯长催熟种囊","品阶":"金","出处":"灵能百分百","类别":"法宝","落点":"武魂","说明":"五超植物使的青藤布袋，在斗罗中灌入魂力撒种可瞬息催发巨藤森林困锁强敌，亦助蓝银植物武魂进化。"},{"名称":"灵幻1000%·师徒托付护体虹印","品阶":"金","出处":"灵能百分百","类别":"奇物","落点":"生效状态","说明":"消除徒弟心理负担时流转的纯粹防护虹光，在斗罗中替同伴挺身挡枪时生成一面反弹恶意魂技的光壁。"},{"名称":"影山茂夫·100%温柔执念心印","品阶":"彩","出处":"灵能百分百","类别":"功法","落点":"精神力","说明":"接纳真实自我后的圆满彩色灵能印，在斗罗中随情绪共鸣令精神力与魂力圆融合一，念动御物撼天动地。"},{"名称":"宇宙瞬移·岛崎超感空间髓","品阶":"金","出处":"灵能百分百","类别":"血脉精粹","落点":"魂骨","说明":"纯粹超能力凝成的银白空间骨髓，在斗罗中融入头骨或腿骨，赋予全神贯注下连续无声折跃闪击之能。"},{"名称":"弦神岛特调冰镇草莓牛奶瓶","品阶":"白","出处":"噬血狂袭","类别":"丹药饮食","落点":"行囊","说明":"姬柊雪菜与凪沙逛街爱喝的粉甜鲜乳饮，在斗罗炎夏巡街后饮用可解渴消暑、平缓躁动气血。"},{"名称":"彩海学园攻魔师制服外套","品阶":"白","出处":"噬血狂袭","类别":"器物","落点":"行囊","说明":"内绣微型护身卢恩纹的深蓝学生装，在斗罗学院切磋时可微弱缓冲擦伤与静电余波。"},{"名称":"南宫那月·蕾丝哥特黑阳伞","品阶":"白","出处":"噬血狂袭","类别":"器物","落点":"行囊","说明":"空隙魔女日常遮阳黑边华丽洋伞，在斗罗烈日沙漠赶路时伞下清凉如秋，适合暗属性魂师遮光养神。"},{"名称":"人工魔导特区通兑黑卡","品阶":"白","出处":"噬血狂袭","类别":"奇物","落点":"钱包","说明":"弦神岛高额信用结算晶片，按斗罗当前部自动折算两百金魂币或等值联邦币、斗罗币。"},{"名称":"叶濑夏音·白银慈爱祈祷胸针","品阶":"黄","出处":"噬血狂袭","类别":"奇物","落点":"行囊","说明":"修女服纯银羽翼胸饰，在斗罗中佩戴可安抚周遭受惊幼兽与魂灵，微增光明与治愈魂技柔和度。"},{"名称":"蓝羽浅葱·电子女帝算力耳麦","品阶":"黄","出处":"噬血狂袭","类别":"器物","落点":"辅助职业","说明":"高速解析密码与阵纹回路的红黑单耳麦，在斗罗破解遗迹机关锁与魂导联动频率时极快定位节点。"},{"名称":"拉·芙利亚·咒式魔弹左轮铳","品阶":"黄","出处":"噬血狂袭","类别":"器物","落点":"行囊","说明":"阿尔迪基亚王女防身华丽银铳，在斗罗中装填冰火属性魂力晶丸可瞬发破除低阶结界的爆裂弹。"},{"名称":"狮子王机关·舞威媛剑舞步谱","品阶":"黄","出处":"噬血狂袭","类别":"功法","落点":"功法","说明":"融神乐巫女舞步于高速突刺的轻灵枪剑术，在斗罗中借旋身卸开重锤巨力并顺势刺入敌肋。"},{"名称":"煌坂纱矢华·煌华麟破魔银弓","品阶":"紫","出处":"噬血狂袭","类别":"法宝","落点":"行囊","说明":"六式重装降魔弓，亦可拆作双刃大剑近战，在斗罗中远射银光雷矢可撕开同阶空间屏障与诅咒雾。"},{"名称":"那月·黄金空间戒律锁链","品阶":"紫","出处":"噬血狂袭","类别":"法宝","落点":"行囊","说明":"从虚空涟漪中哗啦刺出的四条金光锁链，在斗罗中可凭精神锁定缠缚半空扑击之敌或拉筑铁链盾墙。"},{"名称":"水神白奈·龙脉净愈灵泉露","品阶":"紫","出处":"噬血狂袭","类别":"丹药饮食","落点":"行囊","说明":"白巫女以纯净灵力洗练的清泉玉瓶，在斗罗中饮下可涤除邪火魔障、抚平越级战斗留下的经络灼裂。"},{"名称":"瓦托拉·摩那斯双蛇水龙剑意","品阶":"紫","出处":"噬血狂袭","类别":"修行记忆","落点":"功法","说明":"战王领域大公狂热优雅的西洋细剑与眷兽控水记忆，在斗罗中令剑气如怒海狂蛇纠缠绞杀强敌。"},{"名称":"阿古罗拉·第十二原初极光晶","品阶":"红","出处":"噬血狂袭","类别":"天材地宝","落点":"魂力等级","说明":"妖姬封印魔力凝成的绚烂极光棱晶，在斗罗中吸收可大幅精纯冰、光双系魂力并壮大本源气海。"},{"名称":"雪霞狼·神格振动破魔银枪","品阶":"红","出处":"噬血狂袭","类别":"法宝","落点":"行囊","说明":"七式突击降魔机枪折叠银锋，在斗罗中枪尖泛起高频破魔银波，一刺可令敌方护体魂力与领域局部失灵。"},{"名称":"狮子的黄金·雷光狮魂环印","品阶":"红","出处":"噬血狂袭","类别":"血脉精粹","落点":"魂环","说明":"第五眷兽暴烈黄金雷霆本源印，在斗罗中烙入攻击魂环，释放时化咆哮金雷雄狮横扫战团。"},{"名称":"监狱结界·相位折叠阵钥坠","品阶":"红","出处":"噬血狂袭","类别":"法宝","落点":"领域","说明":"银制古典牢门钥匙坠，在斗罗中激发可撑开十丈半透明空间隔断障，困阻同阶凶徒五息不得越雷池。"},{"名称":"双角之深绯·振动大剑轰雷印","品阶":"金","出处":"噬血狂袭","类别":"血脉精粹","落点":"武魂","说明":"第七眷兽赤红绯雷与崩裂震波纹章，在斗罗中赋予重武器劈地引爆百米绯红落雷与震碎地脉之威。"},{"名称":"甲壳之银雾·虚化雾散护身印","品阶":"金","出处":"噬血狂袭","类别":"血脉精粹","落点":"天赋能力","说明":"第四眷兽银色浓雾化印记，在斗罗中遭受致命物理斩击瞬间可将半截躯体化作银雾滑开刀锋。"},{"名称":"冥姬之虹炎·因果净火灵羽","品阶":"金","出处":"噬血狂袭","类别":"天材地宝","落点":"行囊","说明":"第十一眷兽七彩水鸟华羽，在斗罗中挥扇洒出虹色圣火，专焚邪魂怨毒、异种吞噬能量而不伤友军。"},{"名称":"第四真祖·不死血气涅槃核","品阶":"彩","出处":"噬血狂袭","类别":"血脉精粹","落点":"魂骨","说明":"剥离吸血渴求的原初真祖纯血晶核，在斗罗中赋予磅礴浩瀚血气魂力池与重创雾化重组体魄之能。"},{"名称":"龙蛇的水银·吞空次元双头印","品阶":"金","出处":"噬血狂袭","类别":"血脉精粹","落点":"武魂","说明":"第九眷兽银色水银双头龙纹，在斗罗中啃噬撕裂同阶空间封锁与能量大阵，洞穿防御壁垒如入无人之境。"},{"名称":"米兰赤铜黑十字骑士红茶匣","品阶":"白","出处":"弑神者","类别":"丹药饮食","落点":"行囊","说明":"艾丽卡随身携带的意大利佛手柑香红茶，在斗罗露营歇脚时冲饮可提振优雅气度并微清精神倦意。"},{"名称":"正史编纂委员会清心折扇","品阶":"白","出处":"弑神者","类别":"器物","落点":"行囊","说明":"绘有大和松鹤纹的白檀纸扇，在斗罗中轻摇可散清幽檀香安抚杂念，合扇点穴亦可防身。"},{"名称":"萨丁岛古老神殿羊皮拓图","品阶":"白","出处":"弑神者","类别":"秘卷图纸","落点":"行囊","说明":"记录地中海古祭祀方位与星辰符号的拓纸，在斗罗探寻上古遗迹石碑时可辅助辨识阵眼走向。"},{"名称":"草薙家棒球少年护腕对","品阶":"白","出处":"弑神者","类别":"器物","落点":"行囊","说明":"吸汗厚棉运动护腕，在斗罗投掷飞石暗器或挥棒发力时稳固手腕筋腱，减少脱臼扭伤。"},{"名称":"万里谷祐理·媛巫女灵视清眸诀","品阶":"黄","出处":"弑神者","类别":"功法","落点":"精神力","说明":"武藏野巫女观气辨源的静心瞳术，在斗罗中凝望对手三息可看清其武魂五行本源偏向与残余病灶。"},{"名称":"艾丽卡·狮王之心变形细剑","品阶":"黄","出处":"弑神者","类别":"器物","落点":"行囊","说明":"红宝石剑柄精钢魔剑，在斗罗中随注入魂力可自由在灵巧刺剑与十丈铁蛇软鞭间切换自如。"},{"名称":"莉莉亚娜·妖精飞翔银斗篷","品阶":"黄","出处":"弑神者","类别":"器物","落点":"行囊","说明":"青铜黑十字女骑士藏蓝披风，在斗罗中念动风诀即可御风滑翔百丈高空，夜色下更添隐蔽。"},{"名称":"甘粕冬马·油滑保命交涉录","品阶":"黄","出处":"弑神者","类别":"修行记忆","落点":"其他","说明":"周旋于暴君强者间全身而退的笑面虎话术心得，在斗罗面对高阶强者盘问时极大降低起冲突概率。"},{"名称":"天丛云剑·断钢神速风刃卷","品阶":"紫","出处":"弑神者","类别":"秘卷图纸","落点":"行囊","说明":"素盏鸣尊神具衍化的御风剑气谱，在斗罗中挥剑可卷起黑色暴风刃切开铁甲，亦能召阴云细雨。"},{"名称":"萨尔瓦托雷·碎铁化钢魔术手记","品阶":"紫","出处":"弑神者","类别":"秘卷图纸","落点":"行囊","说明":"剑之王将自身骨骼皮肤锤炼如百炼精钢的魔导炼体术，在斗罗中令双臂硬接利刃铮铮作响火花四溅。"},{"名称":"公山羊化身·雷电共鸣权杖","品阶":"紫","出处":"弑神者","类别":"法宝","落点":"行囊","说明":"东方军神十化身公山羊纹木杖，在斗罗中倾听同伴激昂斗志可引落金色守护惊雷劈退围攻群敌。"},{"名称":"骆驼化身·荒漠重踢护胫甲","品阶":"黄","出处":"弑神者","类别":"器物","落点":"行囊","说明":"刻有狂暴战驼纹的铜护腿，在斗罗中双腿踢击力量暴涨且痛觉钝化，越是负伤腿风越发凶猛。"},{"名称":"山猪化身·巨兽粉碎冲撞骨印","品阶":"红","出处":"弑神者","类别":"血脉精粹","落点":"魂骨","说明":"一往无前撞塌巨型建筑的神兽野猪气魄印，在斗罗中针对城门、巨盾阵与超大型兽武魂真身冲撞增伤极巨。"},{"名称":"沃班侯爵·贪婪黑狼召唤骨哨","品阶":"红","出处":"弑神者","类别":"法宝","落点":"行囊","说明":"苍老狼王森白獠牙雕哨，在斗罗月夜吹响可凝出八头疾风黑影巨狼扑杀合围，撕扯敌方护体罡气。"},{"名称":"罗濠教主·飞凤十二神掌真传","品阶":"红","出处":"弑神者","类别":"功法","落点":"功法","说明":"五狱圣教武学巅峰掌法与大力金刚神功合一谱，在斗罗中双掌翻飞气劲如狂飙龙卷，刚柔无双。"},{"名称":"少年化身·疾风言灵银护符","品阶":"紫","出处":"弑神者","类别":"奇物","落点":"行囊","说明":"狂风守护银牌，在斗罗中被锁链、蛛网、冰封或重力泥沼困缚时念诵风言，可化清风挣脱束缚。"},{"名称":"白马化身·烈阳神焰圣徽","品阶":"金","出处":"弑神者","类别":"法宝","落点":"行囊","说明":"驾驭太阳战车金白骏马纹章，在斗罗对决强横凶兽或邪恶大敌时唤落一轮浓缩金日烈焰涤荡全场。"},{"名称":"雄羊化身·黄金羊毛复苏披肩","品阶":"金","出处":"弑神者","类别":"法宝","落点":"生效状态","说明":"闪耀柔和金芒的神话羊毛护肩，在斗罗遭受濒死重创倒地时，耗尽储备金辉令心脉重跳伤势愈合大半。"},{"名称":"雅典娜·冥府猫头鹰睿智金羽","品阶":"金","出处":"弑神者","类别":"天材地宝","落点":"精神力","说明":"三位一体女神赐下的暗金知性之羽，在斗罗中洞悉大地幽冥法则，令暗、土、精神三系魂技圆融贯通。"},{"名称":"战士化身·弑神黄金断法剑印","品阶":"彩","出处":"弑神者","类别":"功法","落点":"天赋能力","说明":"看穿敌方武魂本源来历并铸成克制黄金剑气的至高印记，在斗罗中对已知根脚强敌具备极强斩破属性克制。"},{"名称":"潘多拉·篡夺升华黑金火盆","品阶":"金","出处":"弑神者","类别":"法宝","落点":"魂环","说明":"魔女主持转生秘仪的古铜圣火小盆，在斗罗猎杀吸收万年或十万年魂环时可完美炼去凶兽怨念并择优升华魂技。"},{"名称":"史蒂芬妮·艾尔奇亚王室茶点盘","品阶":"白","出处":"游戏人生","类别":"丹药饮食","落点":"生效状态","说明":"朵拉公爵千金亲手烤制的精致曲奇与果酱松饼，在斗罗议事苦思后食用香甜可口、迅速回补脑力。"},{"名称":"人类种白玉国王国际象棋","品阶":"白","出处":"游戏人生","类别":"奇物","落点":"行囊","说明":"戴着小皇冠的温润白玉王棋，在斗罗面对天赋远胜己身的强敌时紧握掌心，提振以智破力的镇定勇气。"},{"名称":"艾尔奇亚金货筹码钱袋","品阶":"白","出处":"游戏人生","类别":"奇物","落点":"钱包","说明":"赌场流通高纯度金银筹码一袋，按斗罗当前部折算一百九十金魂币或等值联邦币、斗罗币。"},{"名称":"里克·防黑灰迷彩护目风镜","品阶":"白","出处":"游戏人生","类别":"器物","落点":"行囊","说明":"大战时代幽灵小队遮挡毒灰灼风的皮质护目镜，在斗罗火山灰霾、毒瘴沙暴中保双目视野清晰。"},{"名称":"初濑伊纲·兽人种五感锐化散","品阶":"黄","出处":"游戏人生","类别":"丹药饮食","落点":"行囊","说明":"东部联合调配激发耳鼻直觉的清香药粉，在斗罗中嗅服半个时辰内可听心跳声辨敌测谎与听风捉影。"},{"名称":"菲尔·尼尔巴连六重编织手札","品阶":"黄","出处":"游戏人生","类别":"秘卷图纸","落点":"行囊","说明":"森精种名门多重复合术式编织笔记，在斗罗中助控制与辅助魂师将两道低阶魂导阵叠合顺畅触发。"},{"名称":"克拉米·森精花纹心灵共感巾","品阶":"黄","出处":"游戏人生","类别":"器物","落点":"行囊","说明":"织入精灵回廊丝线的柔白手帕，在斗罗中与搭档各执一角默念，可在一刻钟内无声交换战术思绪。"},{"名称":"东部联合电子游戏投影掌机","品阶":"白","出处":"游戏人生","类别":"器物","落点":"行囊","说明":"太阳能微充像素棋牌练脑机，在斗罗闭关闲暇操练手眼极限反应与棋路算计，微锻分心控制。"},{"名称":"白·超算几何弹道预判记忆","品阶":"紫","出处":"游戏人生","类别":"修行记忆","落点":"精神力","说明":"将万千暗器跳弹夹角化作纯粹几何网格的恐怖心算记忆，在斗罗中射击死角折射命中率臻至神乎其技。"},{"名称":"空·百面人心诱导博弈记忆","品阶":"紫","出处":"游戏人生","类别":"修行记忆","落点":"精神力","说明":"洞穿对手微表情与底牌恐惧的布局大师记忆，在斗罗擂台赛前心理战与诱敌踩陷阱时算无遗策。"},{"名称":"普拉姆·吸血种雾隐魅影斗篷","品阶":"黄","出处":"游戏人生","类别":"器物","落点":"行囊","说明":"夜魔暗紫软绒披风，在斗罗夜间月阴之下可将自身气息拟作寻常夜蝠飞虫，规避高阶魂兽领地感知。"},{"名称":"地精种·髓爆反应炉微缩芯","品阶":"紫","出处":"游戏人生","类别":"秘卷图纸","落点":"行囊","说明":"压缩精灵回廊能量的高危爆破图纸，在斗罗中改良为高爆定装魂导炮弹内胆图，爆炸威力跃升四成。"},{"名称":"血坏·兽人种猩红限界纹印","品阶":"红","出处":"游戏人生","类别":"血脉精粹","落点":"生效状态","说明":"烧灼体表浮现赤红血脉纹路的极限突破秘印，在斗罗中五息内完全解放肉身肌肉枷锁，速度拳威暴涨。"},{"名称":"休比·通行管制偏折光环戒","品阶":"红","出处":"游戏人生","类别":"奇物","落点":"行囊","说明":"机凯种解析黑灰遗留的无名银戒，在斗罗中解析过一次敌方能量魂技后，再遇同招可偏折五成余威。"},{"名称":"帆楼·老神种神髓灵韵画轴","品阶":"红","出处":"游戏人生","类别":"秘卷图纸","落点":"领域","说明":"寄宿狐耳机神歌舞灵韵的古画卷，在斗罗中展开起舞可为全队加持双倍回气与轻灵踏空状态。"},{"名称":"阿兹莉尔·天翼种拟似空间羽","品阶":"红","出处":"游戏人生","类别":"天材地宝","落点":"魂骨","说明":"闪耀虹白光晕的天翼种翼羽，在斗罗中炼入飞行魂骨或腰带可习得三十丈内无蓄力短距空间闪烁。"},{"名称":"吉普莉尔·天击凝束光轮印","品阶":"金","出处":"游戏人生","类别":"血脉精粹","落点":"天赋能力","说明":"头顶光环高悬压缩大气与天地元气的毁灭光束印，在斗罗中倾尽全数魂力轰出犁地穿云的炽白巨炮。"},{"名称":"向盟约宣誓·公平决斗双王棋","品阶":"金","出处":"游戏人生","类别":"奇物","落点":"领域","说明":"镌刻十条盟约余韵的黑白双棋，在斗罗双方自愿拍掌立约单挑时，结界内隔绝一切外人插手暗算。"},{"名称":"虚空第零加护·无声潜行灰披风","品阶":"金","出处":"游戏人生","类别":"法宝","落点":"行囊","说明":"里克率领人类于神战夹缝求生的灰烬斗篷，在斗罗不主动外放杀气与魂力时，连封号神识亦极易忽略。"},{"名称":"机凯种·全连结战术演算星核","品阶":"金","出处":"游戏人生","类别":"秘卷图纸","落点":"精神力","说明":"汇聚无数机械心智结晶的璀璨几何星核，在斗罗中赋予精神之海瞬息拆解复刻同阶能量运行轨迹之神算。"},{"名称":"星杯微缩仿影·潜能破限金杯","品阶":"彩","出处":"游戏人生","类别":"法宝","落点":"武魂","说明":"游戏之神特图把玩的七彩圣杯投影，在斗罗中温养本源打破武魂先天劣等桎梏，令废武魂亦绽放顶级光彩。"},{"名称":"驹王学园超自然研究部红茶具","品阶":"白","出处":"恶魔高校","类别":"器物","落点":"行囊","说明":"姬岛朱乃温婉冲泡红茶的白瓷描金茶具，在斗罗营帐品茗畅谈时微舒疲惫并增进同伴雅致氛围。"},{"名称":"冥界吉蒙里领特产魔果篮","品阶":"白","出处":"恶魔高校","类别":"丹药饮食","落点":"行囊","说明":"紫红晶莹如宝石的异界甜浆果，在斗罗中食之甘美生津，可微补熬夜修炼损耗的精力。"},{"名称":"圣十字教会驱邪圣水小瓶","品阶":"白","出处":"恶魔高校","类别":"器物","落点":"行囊","说明":"经虔诚祝祷的澄澈玻璃瓶圣水，在斗罗中泼洒可灼痛低阶阴魂怨灵并净化腐尸恶臭。"},{"名称":"搭档召唤魔法阵传讯符纸","品阶":"白","出处":"恶魔高校","类别":"秘卷图纸","落点":"行囊","说明":"印有吉蒙里红发家徽的便携小纸符，在斗罗百里内捏碎可向约定同伴发出一缕蝙蝠光影报信。"},{"名称":"爱莎·圣母的微笑翠绿指环","品阶":"黄","出处":"恶魔高校","类别":"法宝","落点":"行囊","说明":"金发修女温柔治愈神器的共鸣绿戒，在斗罗中注入魂力散柔和绿光，迅速止住同伴外伤鲜血与痛楚。"},{"名称":"洁诺薇亚·破坏大剑刚猛斩谱","品阶":"黄","出处":"恶魔高校","类别":"功法","落点":"功法","说明":"毫不讲花巧全凭纯粹怪力与圣气正面硬劈的重剑法，在斗罗中令重型剑锤武魂破盾冲击力涨两成。"},{"名称":"伊莉娜·拟态天使光丝软剑","品阶":"黄","出处":"恶魔高校","类别":"器物","落点":"行囊","说明":"圣剑碎片祝福过的洁白丝带软刃，在斗罗中可缠腕如绸带，挥甩化锋锐白光切割邪瘴。"},{"名称":"洛丝维亚瑟·北欧全元素防御谱","品阶":"黄","出处":"恶魔高校","类别":"秘卷图纸","落点":"行囊","说明":"女武神严谨教科书式的多棱元素盾阵图，在斗罗中可构筑兼抗冰火风雷的均衡六角魂力障。"},{"名称":"木场佑斗·圣魔剑创成双极印","品阶":"紫","出处":"恶魔高校","类别":"奇物","落点":"武魂","说明":"调和光圣与暗魔相反气息的剑士纹章，在斗罗中助剑系或双属性魂师凝出冰火光暗交融的奇异副剑。"},{"名称":"塔城小猫·白音仙术气血吐纳法","品阶":"紫","出处":"恶魔高校","类别":"功法","落点":"功法","说明":"猫又一族感通自然流动的仙术炼气诀，在斗罗中以娇小体格迸发千钧寸劲，更能净化体内浊气狂躁。"},{"名称":"姬岛朱乃·堕天圣雷勾玉坠","品阶":"紫","出处":"恶魔高校","类别":"法宝","落点":"行囊","说明":"融合光辉与紫黑雷霆的朱红勾玉，在斗罗中令雷电类魂技染上神圣净化金辉，对邪魂师杀伤倍增。"},{"名称":"加斯帕·停止世界邪眼怀表","品阶":"紫","出处":"恶魔高校","类别":"奇物","落点":"行囊","说明":"封印半吸血鬼视线凝滞力的暗银表，在斗罗中掀盖直视十丈内单个对手可令其僵立凝滞一息。"},{"名称":"菲尼克斯·不死鸟之泪琉璃瓶","品阶":"红","出处":"恶魔高校","类别":"丹药饮食","落点":"行囊","说明":"冥界名门千金难求的金色火鸟灵泪，在斗罗中无论内外重伤断骨，滴服一瓶即可浴暖光瞬间完好如初。"},{"名称":"莉雅丝·红发灭杀魔力凝核","品阶":"红","出处":"恶魔高校","类别":"血脉精粹","落点":"魂环","说明":"巴力与吉蒙里纯血毁灭红黑魔球本源，在斗罗中融入攻击魂环使魂技附带强烈侵蚀瓦解护盾之威。"},{"名称":"阿萨谢尔·堕天总督人工神器图","品阶":"红","出处":"恶魔高校","类别":"秘卷图纸","落点":"辅助职业","说明":"研究狂总督黄金龙甲与宝珠构装总谱，在斗罗中大幅拔升魂导斗铠一体化设计与元素封存工艺。"},{"名称":"恶魔棋子·国王升变潜能纹章","品阶":"红","出处":"恶魔高校","类别":"奇物","落点":"生效状态","说明":"深红士兵棋升变纹印，在斗罗突入敌阵腹地孤军攻坚时，可临时切换战车刚防、骑士极速或主教灵魔。"},{"名称":"塞拉芙尔·魔王冰姬魔杖","品阶":"红","出处":"恶魔高校","类别":"法宝","落点":"行囊","说明":"粉红双马尾魔王爱用的华丽星月冰杖，在斗罗中挥洒漫天绚烂冰晶冻结湖海与敌方火系领域。"},{"名称":"黑歌·仙魔雾隐灵猫玉佩","品阶":"金","出处":"恶魔高校","类别":"法宝","落点":"领域","说明":"最上级猫又仙术与空间迷雾交织的黑玉佩，在斗罗中展开紫雾迷阵大幅削弱敌群感知并增幅己方体术。"},{"名称":"曹操·黄昏圣枪破神枪意忆","品阶":"金","出处":"恶魔高校","类别":"修行记忆","落点":"功法","说明":"英雄派首领以凡躯极技驾驭至高长枪的七宝妙招记忆，在斗罗中令枪类武魂突刺诡变莫测专破高血脉护体。"},{"名称":"杜拉尔·煌天雷狱黄金龙晶","品阶":"金","出处":"恶魔高校","类别":"天材地宝","落点":"武魂","说明":"黄金龙君雷火气象结晶，在斗罗中炼化可令龙系或雷火武魂血脉纯化，周身盘绕霸道金雷龙气。"},{"名称":"赤龙帝之笼手·倍增红玉甲","品阶":"彩","出处":"恶魔高校","类别":"法宝","落点":"行囊","说明":"宿有赤龙帝德莱格威能的赤金左臂手甲，在斗罗中每十息蓄力一次层层倍增魂力爆发，亦可转让增幅队友。"},{"名称":"白龙皇之光翼·减半银蓝翼骨","品阶":"彩","出处":"恶魔高校","类别":"血脉精粹","落点":"魂骨","说明":"宿有白龙皇阿鲁比昂本源的八片银蓝光翼骨，在斗罗中振翅高速翱翔，并可削减触及能量魂技四成威能反哺己身。"},{"名称":"奥菲斯·无限寂静黑蛇鳞印","品阶":"彩","出处":"恶魔高校","类别":"血脉精粹","落点":"魂力等级","说明":"无限龙神衔尾蛇一缕静谧本源印，在斗罗中极大拓宽双魂核与气海容纳极限，令狂暴魂力温顺如渊。"},{"名称":"迦勒底·世界树之种灵仁","品阶":"白","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"蕴含温和大地生机的翠褐色树种，在斗罗中埋于药圃或随身温养可微增植物系武魂亲和。"},{"名称":"八连双晶·魔偶动力矿簇","品阶":"黄","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"戈尔工迷宫产出的对称八角黄晶，在斗罗中镶嵌魂导傀儡或近战护腕可稳定提供均衡魂力回路。"},{"名称":"凶骨·古战场怨煞碎骨","品阶":"白","出处":"Fate/型月","类别":"天材地宝","落点":"行囊","说明":"浸染古战煞气的灰白兽骨片，在斗罗中磨粉淬入百锻暗器锋尖可附一丝阴寒刺痛感。"},{"名称":"葛木宗一郎·蛇道奇袭拳谱","品阶":"紫","出处":"Fate/型月","类别":"功法","落点":"功法","说明":"暗杀拳宗师令双臂轨迹如毒蛇扭折难测的初见杀格斗术，在斗罗首次交锋三合内极难被看破架招。"},{"名称":"两仪式·伽蓝自显流拔刀诀","品阶":"黄","出处":"空之境界","类别":"功法","落点":"功法","说明":"轻灵迅疾如寒鸦掠水的古流短刀步法，在斗罗狭巷夜战中借擦肩错身之机划破敌方护身气罩。"},{"名称":"五条家·落花之情护身剑诀","品阶":"紫","出处":"咒术回战","类别":"功法","落点":"功法","说明":"御三家秘传自动反击气韵法，在斗罗敌方必中领域袭身瞬间自动激出细密魂力剑芒抵消杀招。"},{"名称":"虎杖悠仁·径庭拳双重劲忆","品阶":"白","出处":"咒术回战","类别":"修行记忆","落点":"行囊","说明":"肉体快过魂力半拍造成一拳二重冲击的少年实战记忆，在斗罗初阶格斗中极易打乱对手防御节奏。"},{"名称":"禅院家·投射咒法廿四帧步谱","品阶":"紫","出处":"咒术回战","类别":"功法","落点":"功法","说明":"将一秒动作预设拆分为二十四格残影疾奔的奇异身法，在斗罗叠加奔行时速度不断攀升快若疾风。"},{"名称":"珠世·紫藤破鬼凝血药签","品阶":"白","出处":"鬼灭之刃","类别":"天材地宝","落点":"行囊","说明":"百年老紫藤树心提炼的淡紫药晶签，在斗罗中配置解毒散或压制嗜血邪气时药效温润持久。"},{"名称":"霞之呼吸·时透无一郎迷雾步","品阶":"紫","出处":"鬼灭之刃","类别":"功法","落点":"功法","说明":"忽快忽慢如山岚云雾遮蔽身形的七型剑步，在斗罗宽松衣袍配合下令对手精神锁定频频落空。"},{"名称":"风之呼吸·不死川暴岚裂刃诀","品阶":"黄","出处":"鬼灭之刃","类别":"功法","落点":"功法","说明":"狂暴连绵似飓风镰鼬割裂一切的进攻型呼吸剑法，在斗罗中风系或刀剑武魂挥砍自带青色旋风刃。"},{"名称":"不死川实弥·稀血醉魔香晶","品阶":"黄","出处":"鬼灭之刃","类别":"血脉精粹","落点":"行囊","说明":"封存奇异芳香气血的红玉小珠，在斗罗中捏碎散味可令嗅觉灵敏的凶残魂兽微醺恍惚半息。"},{"名称":"学园都市·高纯度体晶实验砂","品阶":"黄","出处":"魔法禁书目录","类别":"天材地宝","落点":"行囊","说明":"剔除暴走隐患的淡粉微晶粉末，在斗罗中仅可外敷融入魂导增幅器以短时催高两成输出功率。"},{"名称":"上条当麻·街头预判闪避记忆","品阶":"白","出处":"魔法禁书目录","类别":"修行记忆","落点":"行囊","说明":"历经无数次不幸围堵练就的半步侧闪经验，在斗罗面对远程密集轰击时总能狼狈擦边躲开要害。"},{"名称":"柱之男·沉睡岩壁古生石髓","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"天材地宝","落点":"行囊","说明":"罗马地下遗迹剥落的温润红纹石髓，在斗罗中握持药浴可大幅增强关节柔韧度与缩骨脱困技巧。"},{"名称":"乔纳森·山吹色波纹疾走拳谱","品阶":"黄","出处":"JOJO的奇妙冒险","类别":"功法","落点":"功法","说明":"初代绅士堂堂正正贯注暖阳生机的连打拳谱，在斗罗中隔着石墙或水面亦能将阳刚魂力震入敌身。"},{"名称":"发火布·焰之炼成阵织造卷","品阶":"白","出处":"钢之炼金术师","类别":"秘卷图纸","落点":"行囊","说明":"霍克艾家族背负的控火基础纺织配比残抄，在斗罗中可缝制耐磨耐火的火系魂师专用控温护手。"},{"名称":"布里格兹·黑熊兽脂耐寒铁矿","品阶":"白","出处":"钢之炼金术师","类别":"天材地宝","落点":"行囊","说明":"北方雪山深井伴生乌铁矿块，在斗罗极北冰原锻打成器绝不因零下严寒发脆崩口。"},{"名称":"艾泽·矮人无伤坠落硬气功","品阶":"黄","出处":"葬送的芙莉莲","类别":"功法","落点":"功法","说明":"重装矮人战士从百丈高崖砸落拍尘起身的卸力硬功，在斗罗中大幅减免高空击落与钝器重砸内伤。"},{"名称":"红镜龙·反魔角质赤鳞片","品阶":"黄","出处":"葬送的芙莉莲","类别":"天材地宝","落点":"行囊","说明":"栖息巢穴偏折魔法光束的赤红龙鳞两枚，在斗罗中镶于护心镜可弹开一道魂尊至魂宗级射线魂技。"},{"名称":"封印洞窟·魔钢精粹亮银块","品阶":"黄","出处":"转生史莱姆","类别":"天材地宝","落点":"行囊","说明":"高浓度暴风魔素浸透百年的银亮金属团，在斗罗中乃是灵锻兵刃与二字斗铠极佳的自成长母材。"},{"名称":"猪头帝·饥饿再生血髓珠","品阶":"黄","出处":"转生史莱姆","类别":"血脉精粹","落点":"行囊","说明":"净化狂乱饥饿后的坚韧兽人血晶，在斗罗中炼化可提升胃腑消化药力效率与皮肉耐挨打韧性。"},{"名称":"掘土兽王·白金刚毛皮卷","品阶":"白","出处":"Overlord","类别":"天材地宝","落点":"行囊","说明":"矮人山脉掘土兽首领褪下的坚韧白皮毛，在斗罗中裁作内衬护腰可抵御乱石刮擦与阴湿寒气。"},{"名称":"克莱门汀·疾风突刺短剑步","品阶":"白","出处":"Overlord","类别":"功法","落点":"功法","说明":"前漆黑盛典狂女鬼魅抢攻步法，在斗罗初阶近身缠斗中借脚尖连点变向专刺对手双眼与咽喉。"},{"名称":"鬼族双角·白夜狂化血晶屑","品阶":"白","出处":"Re:从零开始","类别":"血脉精粹","落点":"行囊","说明":"鬼村遗留的一丝温润白晶血髓，在斗罗中吸收后额心微热，汲取外界天地元气回充体力的速率略涨。"},{"名称":"艾恩葛朗特·结晶石英白龙矿","品阶":"黄","出处":"刀剑神域","类别":"天材地宝","落点":"行囊","说明":"五十五层冰山巨龙巢穴特产澄白矿晶，在斗罗中锻入剑类器武魂伴生剑鞘可温养锋锐寒芒。"},{"名称":"使徒核心·高密赤晶碎块","品阶":"黄","出处":"EVA","类别":"天材地宝","落点":"行囊","说明":"失去活性后依旧蕴藏精纯能量的酒红晶块，在斗罗中可切割成高阶聚能魂导器的稳定储能芯。"},{"名称":"月面冯·布朗稀有氦三储罐","品阶":"白","出处":"高达","类别":"天材地宝","落点":"行囊","说明":"高纯度热核聚变辅材小钢瓶，在斗罗中可供高阶魂导熔炉或飞空推进器增添澎湃洁净火能。"},{"名称":"危险种·泰兰德龙血淬体液","品阶":"白","出处":"斩赤红之瞳","类别":"血脉精粹","落点":"行囊","说明":"高度稀释百倍的透明古龙药浴液，在斗罗初阶魂师温水泡浴时可强健心脉、拓宽魂环承受韧性。"},{"名称":"森精种·花冠冥想导气花露","品阶":"白","出处":"游戏人生","类别":"天材地宝","落点":"行囊","说明":"黄金树林晨曦凝聚的精灵回廊花露，在斗罗中滴于眉心冥想可微升自然元素感知与定力。"},{"名称":"卢布朗风味冬木咖啡豆罐","品阶":"白","出处":"Fate/型月","类别":"丹药饮食","落点":"行囊","说明":"阿赖耶识代行者偏爱的深烘苦咖啡豆，在斗罗中研磨热饮可驱散整夜冥想困意并清澈目力。"},{"名称":"蝴蝶屋·紫藤甘草解毒丸匣","品阶":"黄","出处":"鬼灭之刃","类别":"丹药饮食","落点":"行囊","说明":"神崎葵协助分装的便携清毒草药丸，在斗罗中吞服可中和千年以下蛇蛛类魂兽毒液蔓延。"},{"名称":"休比·森精果干高能营养糕","品阶":"白","出处":"游戏人生","类别":"丹药饮食","落点":"行囊","说明":"里克据点配发的压缩果仁行军糕，在斗罗废墟潜伏不便生火时嚼食一块可顶半日饥寒。"},{"名称":"魔国联邦·紫苏梅子饭团盒","品阶":"白","出处":"转生史莱姆","类别":"丹药饮食","落点":"行囊","说明":"利姆鲁怀念故乡培育大米捏制的酸爽饭团，在斗罗长途行军食之开胃生津、快速回补体力。"},{"名称":"黄龙丹（一瓶）","品阶":"白","出处":"凡人修仙传","类别":"丹药饮食","落点":"行囊","说明":"修真界凡武培元灵丸，在斗罗中可温和壮大初阶魂师气血并缓复体能暗伤。"},{"名称":"金髓丸","品阶":"白","出处":"凡人修仙传","类别":"丹药饮食","落点":"生效状态","说明":"黄枫谷低阶练气灵丹，在斗罗中服后十日内冥想纳魂速度小幅提升，宜打底。"},{"名称":"青叶飞行法器","品阶":"白","出处":"凡人修仙传","类别":"器物","落点":"行囊","说明":"翠绿竹叶状代步法器，在斗罗中折算低阶滑翔飞行魂导器，省力赶路渡涧。"},{"名称":"甲马神行符（三张）","品阶":"白","出处":"凡人修仙传","类别":"奇物","落点":"行囊","说明":"制式轻身灵符，在斗罗中贴腿激发可令奔行速度骤增三成，各段日常赶路皆宜。"},{"名称":"罗烟步残谱","品阶":"白","出处":"凡人修仙传","类别":"功法","落点":"功法","说明":"七玄门轻功身法秘籍，在斗罗中作近身闪避步法修习，不耗魂力即可灵巧腾挪。"},{"名称":"血色禁地采药图","品阶":"白","出处":"凡人修仙传","类别":"秘卷图纸","落点":"辅助职业","说明":"标注险地灵草习性的羊皮卷，在斗罗中研读可增进森林辨药与规避毒瘴经验。"},{"名称":"韩立·敛息避祸微言","品阶":"白","出处":"凡人修仙传","类别":"修行记忆","落点":"天赋能力","说明":"谨慎散修的藏拙经验记忆，在斗罗中助主角收敛魂力波动并敏锐察觉恶意窥探。"},{"名称":"恒岳派剑气葫芦","品阶":"白","出处":"仙逆","类别":"器物","落点":"行囊","说明":"赵国修真小派储剑木葫，在斗罗中拔塞可放三道锐利剑气防身，充注魂力可复用。"},{"名称":"黄泉寒露酒（一坛）","品阶":"白","出处":"仙逆","类别":"丹药饮食","落点":"生效状态","说明":"王林游历红尘所酿清冽灵酒，在斗罗中饮后平复焦躁并微润精神之海，各段静思皆宜。"},{"名称":"修魔海驱兽香囊","品阶":"白","出处":"仙逆","类别":"器物","落点":"行囊","说明":"掺入海兽胆粉的皮囊，在斗罗中佩于腰间可驱散百年以下毒虫蛇蚁，露宿极实用。"},{"名称":"引力术基础手札","品阶":"白","出处":"仙逆","类别":"功法","落点":"功法","说明":"凝气期隔空摄物法门，在斗罗中修成可十步内牵引暗器落叶或干扰同阶下盘重心。"},{"名称":"四派会武基础阵旗","品阶":"白","出处":"仙逆","类别":"秘卷图纸","落点":"行囊","说明":"附简明布阵图的四杆小旗，在斗罗中插地可成十丈警戒圈，外人踏入立生警兆。"},{"名称":"藤家城外敛息黑袍","品阶":"白","出处":"仙逆","类别":"器物","落点":"行囊","说明":"阴蚕丝织就的夜行宽袍，在斗罗中披挂可隔绝寻常热感与低阶精神探查，利潜行。"},{"名称":"王林·木雕静心感悟","品阶":"白","出处":"仙逆","类别":"修行记忆","落点":"辅助职业","说明":"化凡岁月一刀一木雕琢心境的记忆，在斗罗中磨砺道心定力並提升刻刀操控手稳。"},{"名称":"乌山部火蛮骨刀","品阶":"白","出处":"求魔","类别":"器物","落点":"行囊","说明":"蛮族猎兽兽骨磨制的厚背弯刀，在斗罗中坚韧嗜血，宜初阶强攻魂师近身劈砍搏杀。"},{"名称":"寒月草止血药散","品阶":"白","出处":"求魔","类别":"丹药饮食","落点":"行囊","说明":"乌山草药研磨的清凉药粉，在斗罗中敷于创口可迅速止血镇痛并祛除微弱火毒。"},{"名称":"黑山部淬毒骨箭囊","品阶":"白","出处":"求魔","类别":"器物","落点":"行囊","说明":"涂抹麻痹草汁的十二支骨箭，在斗罗中配合猎弓远射可令大魂师以下目标肢体酸麻。"},{"名称":"蛮纹刻骨玄铁锥","品阶":"白","出处":"求魔","类别":"器物","落点":"辅助职业","说明":"蛮师铭刻图腾用的尖锐骨锥，在斗罗中可作基础魂导阵纹刻刀练手，手感沉稳。"},{"名称":"火蛮烈血酒（皮囊）","品阶":"白","出处":"求魔","类别":"丹药饮食","落点":"生效状态","说明":"蛮族火草酿造的辛辣烈酒，在斗罗中饮下一口浑身燥热御严寒，微激气血勇悍之气。"},{"名称":"宿命草干叶（三片）","品阶":"白","出处":"求魔","类别":"天材地宝","落点":"生效状态","说明":"阴死之地边缘奇草干叶，在斗罗中焚香静嗅可令心湖古井无波，助高段强者排遣杂念。"},{"名称":"苏铭·乌山采药辨毒录","品阶":"白","出处":"求魔","类别":"修行记忆","落点":"辅助职业","说明":"少年苏铭攀爬悬崖采药配药的扎实记忆，在斗罗中提升草木药性混搭与攀援身手。"},{"名称":"靠山宗制式木胎飞剑","品阶":"白","出处":"我欲封天","类别":"器物","落点":"行囊","说明":"赵国靠山宗外门铁木飞剑，在斗罗中轻巧锋利易导魂力，适合初阶器武魂或剑修练手。"},{"名称":"许清师姐·清香辟谷丹","品阶":"白","出处":"我欲封天","类别":"丹药饮食","落点":"行囊","说明":"清冷师姐相赠的一瓶辟谷丸，在斗罗中服下一枚三日不饥且精力充沛，远行闭关常备。"},{"名称":"内门云蚕护身软甲","品阶":"白","出处":"我欲封天","类别":"器物","落点":"行囊","说明":"天骄弟子贴身穿着的轻薄软甲，在斗罗中可卸去寻常刀剑暗器劈刺，贴身舒适不碍行动。"},{"名称":"大青山猎妖牛角弓","品阶":"白","出处":"我欲封天","类别":"器物","落点":"行囊","说明":"大青山猎户劲弓配精铁羽箭，在斗罗中拉满可贯石穿木，助初阶魂师远距偷袭风筝。"},{"名称":"南域百兽化灵散","品阶":"白","出处":"我欲封天","类别":"丹药饮食","落点":"行囊","说明":"温和驯养灵兽的药散，在斗罗中喂食魂灵或伴生兽类可平复暴躁并微增亲密度。"},{"名称":"靠山宗凝气吐纳篇","品阶":"白","出处":"我欲封天","类别":"功法","落点":"功法","说明":"紫气东来基础吐纳口诀，在斗罗中晨起修习可微幅梳理浮躁魂力，稳扎初阶根基。"},{"名称":"孟浩·账目精算心得札","品阶":"白","出处":"我欲封天","类别":"秘卷图纸","落点":"其他","说明":"大儒之子精打细算的经营手札，在斗罗中交易拍卖鉴宝时极擅压价辨伪，免受奸商蒙骗。"},{"名称":"火灶房灵米锅巴","品阶":"白","出处":"一念永恒","类别":"丹药饮食","落点":"行囊","说明":"白小纯拿手铁锅焖出的焦香灵米锅巴，在斗罗中食之暖胃饱腹、快速恢复日常体能疲乏。"},{"名称":"灵溪宗翠竹木剑","品阶":"白","出处":"一念永恒","类别":"器物","落点":"行囊","说明":"外门弟子习练控物的灵竹木剑，在斗罗中轻灵坚韧带草木清气，适合初阶剑武魂磨砺剑招。"},{"名称":"落陈山脉驱毒药粉","品阶":"白","出处":"一念永恒","类别":"丹药饮食","落点":"行囊","说明":"灵溪宗外出历练配发的解毒散，在斗罗中可中和百年毒蛛蝎尾麻毒并清创消肿。"},{"名称":"香云山草木初解五卷","品阶":"白","出处":"一念永恒","类别":"秘卷图纸","落点":"辅助职业","说明":"灵溪宗药徒入门石碑拓本，在斗罗中通读可掌握数千种凡草灵花辨识与基础提汁手法。"},{"名称":"白小纯·惜命厚背铁甲","品阶":"白","出处":"一念永恒","类别":"器物","落点":"行囊","说明":"叠了三层精铁片的内衬护心甲，在斗罗中虽略显笨重却极耐钝器暗箭偷袭，保命实在。"},{"名称":"通天河凝露水珠","品阶":"白","出处":"一念永恒","类别":"奇物","落点":"行囊","说明":"通天河畔富含生机的金水灵珠，在斗罗中浇灌灵植可促长势，随身把玩亦润泽皮肤经脉。"},{"名称":"香云山引雷避灾铁针","品阶":"白","出处":"一念永恒","类别":"器物","落点":"行囊","说明":"炸炉狂魔常备的导雷接地长针，在斗罗中插于身侧可分导部分散溢雷电余波，防麻痹误伤。"},{"名称":"灵墟玉蛇兰（一株）","品阶":"白","出处":"遮天","类别":"天材地宝","落点":"行囊","说明":"东荒洞天常见洁白灵兰，在斗罗中嚼服或泡浴可温和滋润初阶经脉并微增十日冥想效率。"},{"名称":"灵墟洞天青木灵剑","品阶":"白","出处":"遮天","类别":"器物","落点":"行囊","说明":"铁木浸百草液祭炼的入门器物，在斗罗中轻便导魂，适合魂士与魂师日常习剑防身。"},{"名称":"荒古禁地外围苦泉水","品阶":"白","出处":"遮天","类别":"丹药饮食","落点":"生效状态","说明":"神泉稀释流淌出的微苦山泉一壶，在斗罗中饮之清心洗尘、驱散旅途瘴气与精神倦怠。"},{"名称":"段德·考古探穴精铁铲","品阶":"白","出处":"遮天","类别":"器物","落点":"行囊","说明":"无良道士同款破土窄铲，在斗罗中掘土破石省力无声，野外挖掘魂骨矿脉与筑营极顺手。"},{"名称":"太玄拙峰落叶拓片","品阶":"白","出处":"遮天","类别":"奇物","落点":"精神力","说明":"拓印拙峰草木自然纹路的石片，在斗罗中静观可平复急功近利之心，微益自然系冥想。"},{"名称":"燕国百炼玄铁重盾","品阶":"白","出处":"遮天","类别":"器物","落点":"行囊","说明":"六大洞天修士防身铁盾，在斗罗中折算百锻沉银级手持盾牌，助防御系抵挡箭雨劈斩。"},{"名称":"黑皇·阵纹咬痕兽骨片","品阶":"白","出处":"遮天","类别":"秘卷图纸","落点":"辅助职业","说明":"大黑狗磨牙留下的基础阵角骨片，在斗罗中临摹可学会简易隐匿气机小阵纹，防低阶窥探。"},{"名称":"石村百兽灵奶（罐）","品阶":"白","出处":"完美世界","类别":"丹药饮食","落点":"行囊","说明":"幼年荒天帝最爱的百兽醇香兽奶，在斗罗中饮之温和滋补幼年期魂师气血骨骼。"},{"名称":"青鳞鹰铁羽长箭","品阶":"白","出处":"完美世界","类别":"器物","落点":"行囊","说明":"大荒青鳞鹰脱落铁羽制成的利箭十支，在斗罗中破风锋锐，百步穿杨可破初阶护甲。"},{"名称":"大荒独角兽白骨矛","品阶":"白","出处":"完美世界","类别":"器物","落点":"行囊","说明":"坚硬兽骨打磨而成的投掷短矛，在斗罗中沉重带微弱圣洁气息，适合初阶力量型魂师。"},{"名称":"石林虎筋角弓","品阶":"白","出处":"完美世界","类别":"器物","落点":"行囊","说明":"石村猎人以凶兽大筋绷紧的强弓，在斗罗中弓力惊人，助远程魂师省魂力精准狙击。"},{"名称":"补天阁清心草灵露","品阶":"白","出处":"完美世界","类别":"丹药饮食","落点":"生效状态","说明":"上古净土晨间采集的草木清露，在斗罗中滴眼或饮用可明目醒脑、舒缓各段精神疲乏。"},{"名称":"炭烤黄金狮王肉脯","品阶":"白","出处":"完美世界","类别":"丹药饮食","落点":"行囊","说明":"吃货石昊秘制烤制的异兽干粮，在斗罗中嚼食大补体力气血，行军历练数日不饥。"},{"名称":"石云峰·黑鼎熬药手记","品阶":"白","出处":"完美世界","类别":"修行记忆","落点":"辅助职业","说明":"石村老族长以兽血毒虫配伍百草的熬药记忆，在斗罗中增进淬体药浴调配造诣。"},{"名称":"太行山银白异果松子","品阶":"白","出处":"圣墟","类别":"丹药饮食","落点":"行囊","说明":"天地异变后老松结出的银白松子一捧，在斗罗中磕食清香甘甜，助魂士强健筋骨扩体魄。"},{"名称":"大力牛魔拳·莽牛初式","品阶":"白","出处":"圣墟","类别":"功法","落点":"功法","说明":"黄牛传授的基础锻体拳架，在斗罗中每日演练可打磨浑身肌肉韧性，近身冲撞力道扎实。"},{"名称":"雷音呼吸法·节拍入门谱","品阶":"白","出处":"圣墟","类别":"秘卷图纸","落点":"功法","说明":"记载口鼻呼吸长短节律的手绘纸页，在斗罗中配合冥想吐纳可微带腹腔雷鸣震散淤血。"},{"名称":"昆仑山脚荧光醒神草","品阶":"白","出处":"圣墟","类别":"天材地宝","落点":"生效状态","说明":"灵气复苏山麓摇曳的蓝光小草，在斗罗中泡水饮用可驱散彻夜赶路困倦，各段皆宜。"},{"名称":"顺风耳·合金保温晨露壶","品阶":"白","出处":"圣墟","类别":"器物","落点":"行囊","说明":"折叠空间之后现代特种合金水壶，在斗罗中坚固耐摔且封存灵茶药汤七日药效不散。"},{"名称":"牛神王·跑路登山战靴","品阶":"白","出处":"圣墟","类别":"器物","落点":"行囊","说明":"异兽牛皮缝制的耐磨轻便战靴，在斗罗中翻山越岭抓地极稳，减少双足荆棘划伤。"},{"名称":"三尺石盒外溢清气团","品阶":"白","出处":"圣墟","类别":"奇物","落点":"生效状态","说明":"神秘石盒缝隙偶泄的一丝微弱清气，在斗罗中吸入肺腑顿觉神清气爽，暗伤隐痛微缓。"},{"名称":"昆仑山脚玉虚清灵茶","品阶":"白","出处":"洪荒封神","类别":"丹药饮食","落点":"生效状态","说明":"昆仑外围仙鹤衔种的云雾灵茶，在斗罗中沸水冲泡茶香涤尘，助各段修者宁心静气冥想。"},{"名称":"朝歌摘星楼辟火玉佩","品阶":"白","出处":"洪荒封神","类别":"器物","落点":"行囊","说明":"商汤王室宫廷温凉寒玉佩，在斗罗中佩戴可隔绝酷暑闷热并减免初阶火焰灼烧刺痛。"},{"名称":"西岐军阵缚妖金丝索","品阶":"白","出处":"洪荒封神","类别":"器物","落点":"行囊","说明":"阐教门人仿捆仙绳编制的牛筋金丝索，在斗罗中手法纯熟掷出可捆缚大魂师级对手手足。"},{"名称":"陈塘关巡海分水钢叉","品阶":"白","出处":"洪荒封神","类别":"器物","落点":"行囊","说明":"东海海滨水师精炼分水三股叉，在斗罗中水中挥舞阻力极小，适合初阶海魂师近战防身。"},{"名称":"终南山炼气士踏云履","品阶":"白","出处":"洪荒封神","类别":"器物","落点":"行囊","说明":"云中子门下童子穿的轻灵麻布鞋，在斗罗中足底生风步履轻快，长途跋涉不生水泡酸痛。"},{"名称":"黄巾力士搬山气血散","品阶":"白","出处":"洪荒封神","类别":"丹药饮食","落点":"行囊","说明":"道门护法力士壮筋骨的粗犷药散，在斗罗中冲服可快速缓解重物搬运与锻造抡锤肌肉酸痛。"},{"名称":"姜尚·渭水直钩垂钓录","品阶":"白","出处":"洪荒封神","类别":"修行记忆","落点":"精神力","说明":"飞熊入梦前数十载寒江独钓的养气记忆，在斗罗中极度磨砺耐心定力，潜伏蹲守绝不露气机。"},{"名称":"花果山紫芝猴儿果酒","品阶":"白","出处":"西游神话","类别":"丹药饮食","落点":"生效状态","说明":"水帘洞群猴采仙山瑶草酿造的甜酒，在斗罗中饮之通体暖畅、身手矫健轻快半日。"},{"名称":"斜月三星洞云雾松针茶","品阶":"白","出处":"西游神话","类别":"丹药饮食","落点":"生效状态","说明":"灵台方寸山道童日常扫采的古松茶，在斗罗中冲饮涤除凡尘浮躁，微益冥想专注度。"},{"名称":"乌巢禅师·多心经手抄卷","品阶":"白","出处":"西游神话","类别":"秘卷图纸","落点":"精神力","说明":"浮屠山禅师传唐僧的静心经文抄本，在斗罗中夜宿诵读可平复惊惧恶梦并微避阴魂骚扰。"},{"名称":"流沙河不沉鹅毛木牌","品阶":"白","出处":"西游神话","类别":"奇物","落点":"行囊","说明":"渡过弱水浮沙的奇异浮木腰牌，在斗罗中佩身落入泥沼深水绝不沉底，涉水行船稳妥。"},{"名称":"高老庄百炼九齿铁耙","品阶":"白","出处":"西游神话","类别":"器物","落点":"行囊","说明":"凡间巧匠仿上宝沁金钯打造的沉重铁耙，在斗罗中既可垦荒筑垒又可当重兵筑防格挡。"},{"名称":"白虎岭辟邪雷击桃木簪","品阶":"白","出处":"西游神话","类别":"器物","落点":"行囊","说明":"百年桃木芯雕成的古朴发簪，在斗罗中遇低阶幻术画皮伪装会微微发烫示警。"},{"名称":"翠云山清凉小芭蕉扇","品阶":"白","出处":"西游神话","类别":"器物","落点":"行囊","说明":"翠云山普通芭蕉叶编制的蒲扇，在斗罗中轻摇生清凉微风祛暑散烟，沙漠火山行路舒适。"},{"名称":"大竹峰后山竹叶青酒","品阶":"白","出处":"诛仙","类别":"丹药饮食","落点":"生效状态","说明":"张小凡以山泉黑竹叶酿制的清酒，在斗罗中温饮微醺散寒、舒缓练功疲惫，师门小聚佳品。"},{"名称":"大竹峰三年黑节竹柴刀","品阶":"白","出处":"诛仙","类别":"器物","落点":"行囊","说明":"专门砍伐坚韧黑节竹的厚背铁柴刀，在斗罗中刃口扎实耐劈砍，初阶磨炼臂力砍伐良具。"},{"名称":"小池镇满月古井清泉","品阶":"白","出处":"诛仙","类别":"丹药饮食","落点":"精神力","说明":"映照心底眷恋的清澈古井水一瓶，在斗罗中饮之清心明志，缓解思乡迷惘与精神躁动。"},{"名称":"山海苑清炖碧水银鱼羹","品阶":"白","出处":"诛仙","类别":"丹药饮食","落点":"行囊","说明":"河阳城名楼招牌鲜美鱼羹，在斗罗中温热食尽滋阴补气、快速恢复旅途奔波体能消耗。"},{"名称":"青云制式仿六合铜镜","品阶":"白","出处":"诛仙","类别":"器物","落点":"行囊","说明":"青云年轻弟子历练佩带的护心圆铜镜，在斗罗中注入魂力可弹开寻常冷箭或微弱火球一次。"},{"名称":"天音寺百年静心檀珠","品阶":"白","出处":"诛仙","类别":"器物","落点":"行囊","说明":"须弥山古檀木车成的十八颗手串，在斗罗中腕间盘玩散发淡淡檀香，防初阶邪气惊扰。"},{"名称":"周一仙·仙人指路竹卦签","品阶":"白","出处":"诛仙","类别":"奇物","落点":"其他","说明":"江湖老骗子暗藏玄机的算命竹筒，在斗罗中迷路岔道摇出一签，大概率指向安全生路。"},{"名称":"峨眉凝碧崖云雾仙茗","品阶":"白","出处":"蜀山剑侠传","类别":"丹药饮食","落点":"生效状态","说明":"峨眉仙山灵泉灌溉的清香嫩茶，在斗罗中品饮舌底生津、涤除体内烟火浊气，各段静修皆宜。"},{"名称":"百蛮山辟蛊雄黄药囊","品阶":"白","出处":"蜀山剑侠传","类别":"丹药饮食","落点":"行囊","说明":"南疆剑客防备毒蛊瘴疠的随身药囊，在斗罗中佩挂可驱避森林低阶噬魂毒蚊与腐尸虫。"},{"名称":"青城派松纹百炼长剑","品阶":"白","出处":"蜀山剑侠传","类别":"器物","落点":"行囊","说明":"蜀山旁支入室弟子佩剑，在斗罗中剑脊镌松纹导魂顺畅，适合初阶剑修演练剑术防身。"},{"名称":"白眉禅师·紫檀静心木鱼","品阶":"白","出处":"蜀山剑侠传","类别":"器物","落点":"行囊","说明":"小巧温润的紫檀木鱼，在斗罗中营地轻叩笃笃清音可安抚全队焦躁情绪并稳固浅层冥想。"},{"名称":"玄门正宗筑基吐纳诀","品阶":"白","出处":"蜀山剑侠传","类别":"功法","落点":"功法","说明":"剑仙门派打熬丹田真气的平和功诀，在斗罗中修得清纯绵长魂力底子，绝无走火入魔之虞。"},{"名称":"东海紫云宫珠贝储物匣","品阶":"白","出处":"蜀山剑侠传","类别":"器物","落点":"行囊","说明":"深海五彩珠贝镶嵌的空间小匣，在斗罗中内置五立方米干燥储物空间，防水防潮极精致。"},{"名称":"醉道人·莽苍朱果百花酿","品阶":"白","出处":"蜀山剑侠传","类别":"丹药饮食","落点":"行囊","说明":"游戏风尘的散仙所酿美酒一葫芦，在斗罗中饮一口唇齿留香、驱寒解乏并微复一成魂力。"},{"名称":"翼蛇湖白水泽鲜鱼汤","品阶":"白","出处":"莽荒纪","类别":"丹药饮食","落点":"行囊","说明":"燕山纪氏领地湖鲜慢炖的乳白鱼汤，在斗罗中饮之滋补初阶魂师气血并舒缓经脉寒气。"},{"名称":"纪氏部落莽荒兽皮观想图","品阶":"白","出处":"莽荒纪","类别":"秘卷图纸","落点":"精神力","说明":"描绘大荒凶兽扑击神态的古老兽皮画，在斗罗中每日注视半刻可微磨胆魄与精神专注。"},{"名称":"燕山矿脉稀释元液露","品阶":"白","出处":"莽荒纪","类别":"天材地宝","落点":"生效状态","说明":"天地灵气液化后再稀释十倍的清灵露，在斗罗中服后三日内魂力运转轻灵顺畅。"},{"名称":"安澶城黑白学宫清茗饼","品阶":"白","出处":"莽荒纪","类别":"丹药饮食","落点":"生效状态","说明":"学宫弟子论道常备的清苦灵茶砖，在斗罗中煮饮可驱散推演法阵后的头昏脑涨。"},{"名称":"翼蛇湖青鳞水蟒蜕皮精","品阶":"白","出处":"莽荒纪","类别":"血脉精粹","落点":"行囊","说明":"百年寒水大蟒蜕下的柔韧蛇皮髓粉，在斗罗中调膏涂身可微增水下闭气时长与皮肤滑腻度。"},{"名称":"纪一川·滴水快剑启蒙录","品阶":"白","出处":"莽荒纪","类别":"修行记忆","落点":"功法","说明":"滴水剑纪一川严苛教导基础出剑角度的记忆，在斗罗中矫正挥剑发力冗余，出招更迅捷。"},{"名称":"云雾山庄温脉药浴包","品阶":"白","出处":"星辰变","类别":"丹药饮食","落点":"行囊","说明":"东岚山温泉配制的舒筋活络草药包，在斗罗中极限体能苦修后浸泡可速消肌肉撕裂酸痛。"},{"名称":"赵云兴·玄铁负重绑腿套","品阶":"白","出处":"星辰变","类别":"器物","落点":"行囊","说明":"可调节铅铁插片的贴身负重护腕护腿，在斗罗中日常穿戴打磨肉身速度，卸下瞬时身轻如燕。"},{"名称":"风玉子·散仙辟谷杂谈录","品阶":"白","出处":"星辰变","类别":"修行记忆","落点":"其他","说明":"海外修真者游历名山采集灵气的见闻记忆，在斗罗中助主角快速寻得灵气充沛的风水宝地冥想。"},{"名称":"潜龙大陆通脉紫兰草","品阶":"白","出处":"星辰变","类别":"天材地宝","落点":"行囊","说明":"疏通细微闭塞支脉的温和紫叶兰，在斗罗中煎汤服下可令初阶魂力流转更顺畅一分。"},{"名称":"洪荒铁爪苍鹰精髓液","品阶":"白","出处":"星辰变","类别":"血脉精粹","落点":"行囊","说明":"潜龙洪荒猛禽爪骨提炼的药髓，在斗罗中涂抹十指可令指骨坚硬锋锐，利鹰爪虎爪类搏击。"},{"名称":"流星暗杀飞刀发力图","品阶":"白","出处":"星辰变","类别":"秘卷图纸","落点":"功法","说明":"杀手流星总结的腰腹寸劲掷刀图解，在斗罗中配合唐门暗器手法可令飞刀隐蔽无声。"},{"名称":"乌山镇巴鲁克赤血果酒","品阶":"白","出处":"盘龙","类别":"丹药饮食","落点":"生效状态","说明":"玉兰大陆贵族庄园窖藏红果酒，在斗罗中饮之活血暖身、舒缓石雕与挥剑后的手臂酸麻。"},{"名称":"恩斯特学院蓝心冥想香","品阶":"白","出处":"盘龙","类别":"丹药饮食","落点":"行囊","说明":"魔法学徒静室常点的淡蓝线香一盒，在斗罗中点燃助元素系魂师快速收束杂念感应游离魂力。"},{"名称":"魔兽山脉铁甲龙胸鳞髓","品阶":"白","出处":"盘龙","类别":"血脉精粹","落点":"行囊","说明":"六级亚龙魔兽胸口硬鳞提炼的骨胶髓，在斗罗中调药服食可微增初阶防御魂师皮膜抗斩力。"},{"名称":"普昂大师·平刀流石雕图谱","品阶":"白","出处":"盘龙","类别":"秘卷图纸","落点":"辅助职业","说明":"芬莱城石雕宗师直刀刻石的手法图册，在斗罗中苦练可打磨手腕寸劲稳度，奠定魂导铭刻根基。"},{"名称":"迅猛龙疾风腿腱精血","品阶":"白","出处":"盘龙","类别":"血脉精粹","落点":"生效状态","说明":"丛林善奔魔兽腿部精血药剂，在斗罗中涂擦双腿经络可小幅提升百米冲刺爆发速度。"},{"名称":"霍格·古老家族隐忍家训录","品阶":"白","出处":"盘龙","类别":"修行记忆","落点":"精神力","说明":"没落龙血家族卧薪尝胆的沉稳心性记忆，在斗罗中受辱遇挫时心志愈坚，防止急躁走火。"},{"名称":"玉京太学院龙麝静心墨","品阶":"白","出处":"阳神","类别":"器物","落点":"辅助职业","说明":"大乾书生研墨读书用的安神香墨一锭，在斗罗中绘制符图或研读典籍时嗅之头脑清明明晰。"},{"名称":"武温侯府壮骨药膳汤（盅）","品阶":"白","出处":"阳神","类别":"丹药饮食","落点":"行囊","说明":"世家子弟打熬武道筋膜的老参鹿骨浓汤，在斗罗中热饮大补气血亏空，极宜初阶体修魂师。"},{"名称":"牛魔大力拳·抻筋拔骨图","品阶":"白","出处":"阳神","类别":"秘卷图纸","落点":"功法","说明":"武道筑基拉长脊柱大筋的九幅行功图，在斗罗中晨昏演练可矫健体态并微增近身出拳爆发。"},{"名称":"道术夜游·月夜阴风感应力","品阶":"白","出处":"阳神","类别":"修行记忆","落点":"精神力","说明":"初通神魂感应风吹草动的奇妙体验记忆，在斗罗中夜间感知半径微扩五丈，减少暗处遇袭。"},{"名称":"大乾神机营破甲三棱箭谱","品阶":"白","出处":"阳神","类别":"秘卷图纸","落点":"辅助职业","说明":"专破重骑铁甲的血槽三棱箭头锻造图纸，在斗罗中可供铁匠改进诸葛神弩箭簇穿透力。"},{"名称":"玉京西山通灵白狐心血","品阶":"白","出处":"阳神","类别":"血脉精粹","落点":"行囊","说明":"拜月白狐褪凡时留下的灵慧精血，在斗罗中调药服下可微提初阶精神系或狐武魂灵动感。"},{"名称":"羽化外门仙鹤轻身白翎","品阶":"白","出处":"永生","类别":"奇物","落点":"行囊","说明":"羽化门灵鹤换羽落下的洁白长翎三支，在斗罗中插于冠带或炼制羽箭可微增风系轻灵之气。"},{"名称":"方府马场龙血烈马壮筋散","品阶":"白","出处":"永生","类别":"丹药饮食","落点":"行囊","说明":"打磨肉身境武者筋骨的烈性药散，在斗罗中沸水冲服气血翻涌，助初阶强攻魂师壮大臂力。"},{"名称":"羽化灵药园百花晨露饮","品阶":"白","出处":"永生","类别":"天材地宝","落点":"生效状态","说明":"仙道大派药园采集百草花露调成的玉液，在斗罗中饮之润泽喉肺经脉，各段日常解渴回气。"},{"名称":"黄泉图外溢·净水黑陶罐","品阶":"白","出处":"永生","类别":"奇物","落点":"行囊","说明":"浸染一丝极淡灵水气息的古朴陶罐，在斗罗中盛装山泉泥水半刻即滤为甘冽净水，野外实用。"},{"名称":"紫电阴雷刀·真气外放图解","品阶":"白","出处":"永生","类别":"秘卷图纸","落点":"功法","说明":"方家秘藏神通秘境前的刚猛雷电刀法图，在斗罗中以掌代刀劈出微弱紫电劲气，克制藤蔓木盾。"},{"名称":"方寒·马奴隐忍磨剑记忆","品阶":"白","出处":"永生","类别":"修行记忆","落点":"精神力","说明":"出身卑微却于风雪夜苦练不辍的坚韧心志记忆，在斗罗中大幅减少枯燥冥想与锻造时的倦怠感。"},{"名称":"青城山老道九蒸黄精糕","品阶":"白","出处":"佛本是道","类别":"丹药饮食","落点":"行囊","说明":"末法时代道人古法九蒸九晒的乌黑灵糕，在斗罗中食之填腹生津、温和补益初阶魂师脾胃元气。"},{"名称":"昆仑外山温润避煞青玉璜","品阶":"白","出处":"佛本是道","类别":"奇物","落点":"行囊","说明":"浸染地仙界外围灵气的古玉佩，在斗罗中佩戴可隔绝乱葬岗阴寒湿气，夜宿山庙心安神宁。"},{"名称":"地仙界百年朱果核念珠","品阶":"白","出处":"佛本是道","类别":"奇物","落点":"行囊","说明":"火红灵果果核穿成的温热手串，在斗罗中冬日握持指掌温暖灵活，微助火系初阶魂师静心。"},{"名称":"南瞻部洲铁脊苍狼王精血","品阶":"白","出处":"佛本是道","类别":"血脉精粹","落点":"生效状态","说明":"深山通灵狼王的一瓶赤红心血，在斗罗中供狼类或敏攻初阶魂师药浴，微增夜视与扑咬凶劲。"},{"名称":"旁门左道寻龙点穴罗盘图","品阶":"白","出处":"佛本是道","类别":"秘卷图纸","落点":"辅助职业","说明":"人间炼气士勘察山川地脉流向的堪舆图册，在斗罗中助寻觅深山隐秘矿洞与古魂师遗迹入口。"},{"名称":"周青·末法独行求道记忆","品阶":"白","出处":"佛本是道","类别":"修行记忆","落点":"精神力","说明":"灵气枯竭年代孤身寻觅仙踪的果决记忆，在斗罗中身陷荒野绝境时极擅冷静自救与果断取舍。"},{"名称":"乌龙夺","品阶":"黄","出处":"凡人修仙传","类别":"器物","落点":"行囊","说明":"乌黑蛟首钩锁顶阶法器，在斗罗中折算精良束缚破甲魂导器，缠敌锁喉极刁钻。"},{"名称":"金蚨子母刃","品阶":"黄","出处":"凡人修仙传","类别":"法宝","落点":"行囊","说明":"一母八子成套锋锐飞刃，在斗罗中凭精神力联控齐射，密集切割堪比高阶暗器。"},{"名称":"天眼术修习玉简","品阶":"黄","出处":"凡人修仙传","类别":"功法","落点":"精神力","说明":"修真界实用灵目小术，在斗罗中运魂力注双目可看破基础幻术迷雾与气机流向。"},{"名称":"定灵丸（两枚）","品阶":"黄","出处":"凡人修仙传","类别":"丹药饮食","落点":"行囊","说明":"稳固神魂清心佳丹，在斗罗中可化解精神震荡余波并防吸收魂环时怨念反噬。"},{"名称":"黄枫谷制符初解","品阶":"黄","出处":"凡人修仙传","类别":"秘卷图纸","落点":"辅助职业","说明":"修真符箓勾勒总纲，在斗罗中折算魂导法阵微雕技艺，提升铭刻成功率与稳定性。"},{"名称":"墨居仁·医毒杂学手记","品阶":"黄","出处":"凡人修仙传","类别":"修行记忆","落点":"辅助职业","说明":"凡俗神医毕生经脉用药记忆，在斗罗中显著提升调配药浴、解寻常奇毒与接骨医术。"},{"名称":"伴妖草（鲜株）","品阶":"黄","出处":"凡人修仙传","类别":"天材地宝","落点":"行囊","说明":"乱星海诱妖奇草，在斗罗中携入魂兽森林可微引契合属性魂兽靠近，利猎环寻兽。"},{"名称":"夺基灵丹","品阶":"黄","出处":"仙逆","类别":"丹药饮食","落点":"魂力等级","说明":"赵国霸道凝脉灵丹，在斗罗中助低中阶魂师强行冲开郁结经脉并稳升一级魂力。"},{"名称":"千幻无形面具","品阶":"黄","出处":"仙逆","类别":"器物","落点":"行囊","说明":"修魔海易容奇宝，在斗罗中注入少许魂力即可改换容貌嗓音，闯荡拍卖场隐身份。"},{"名称":"火焚国赤火晶匣","品阶":"黄","出处":"仙逆","类别":"器物","落点":"钱包","说明":"盛满精纯火灵石的石匣，在斗罗中按当部折算丰厚货币，火系魂师亦可吸纳回魂。"},{"名称":"百魂游魂幡","品阶":"黄","出处":"仙逆","类别":"法宝","落点":"行囊","说明":"炼魂宗制式黑幡，在斗罗中挥动放出阴寒雾气迟滞对手神思，折算中阶控制魂导器。"},{"名称":"云天宗丹药百草谱","品阶":"黄","出处":"仙逆","类别":"秘卷图纸","落点":"辅助职业","说明":"李慕婉早年手书灵草配伍卷，在斗罗中研读可显著提高药理提纯与温火控丹造诣。"},{"名称":"天离丹（一枚）","品阶":"黄","出处":"仙逆","类别":"丹药饮食","落点":"行囊","说明":"四品护脉疗伤古丹，在斗罗中重创濒危服下可迅速锁住生机心脉并恢复五成魂力。"},{"名称":"修魔海阵禁拆解手记","品阶":"黄","出处":"仙逆","类别":"修行记忆","落点":"辅助职业","说明":"古修洞府破禁寻宝的实战记忆，在斗罗中提升勘破魂导陷阱与遗迹机关的敏锐度。"},{"名称":"蛮族沸血狂化散","品阶":"黄","出处":"求魔","类别":"丹药饮食","落点":"行囊","说明":"激发蛮血潜能的秘药，在斗罗中服后百息内肉身力量暴涨三成，搏命破局颇具奇效。"},{"名称":"九峰蛮器锻铸图卷","品阶":"黄","出处":"求魔","类别":"秘卷图纸","落点":"辅助职业","说明":"以兽血兽骨融铁的蛮荒铸器图，在斗罗中启发魂兽骨材与金属混锻之法，增锻造感悟。"},{"名称":"风巫踏雪无痕步","品阶":"黄","出处":"求魔","类别":"功法","落点":"功法","说明":"风山部落轻灵步法，在斗罗中借风势卸力滑行，雪地丛林追逃大幅减少魂力消耗。"},{"名称":"百兽寒潭淬骨灵液","品阶":"黄","出处":"求魔","类别":"丹药饮食","落点":"生效状态","说明":"蛮族寒潭浸炼百兽骨髓之液，在斗罗中涂抹药浴可强健骨骼密度并微增魂环承压。"},{"名称":"阿公·慈悲护犊神念印","品阶":"黄","出处":"求魔","类别":"修行记忆","落点":"精神力","说明":"乌山大长老温暖守护的一缕神念，在斗罗中温养识海，危急时替主角抵挡一次精神惊骇。"},{"名称":"阴死漩涡纯净魂晶","品阶":"黄","出处":"求魔","类别":"奇物","落点":"钱包","说明":"暗红雾海凝结的洁净魂力结晶，在斗罗中可折算当部货币或捏碎快速回补精神疲乏。"},{"名称":"赤火异驹心头精血","品阶":"黄","出处":"求魔","类别":"血脉精粹","落点":"天赋能力","说明":"蛮荒奔行异兽精血，在斗罗中炼化可微幅提升火属性亲和与双腿奔袭耐力。"},{"名称":"紫运宗赤铜炼丹炉","品阶":"黄","出处":"我欲封天","类别":"器物","落点":"辅助职业","说明":"紫运宗丹徒标准双耳铜炉，在斗罗中导热均匀控火稳当，炼制中低阶灵药极少炸炉。"},{"名称":"九叠风刃术玉简","品阶":"黄","出处":"我欲封天","类别":"功法","落点":"功法","说明":"瞬发叠击的风系小术，在斗罗中化作低耗魂力的远程切割战技，连绵破除薄弱护盾。"},{"名称":"雷蛤本命辟毒珠","品阶":"黄","出处":"我欲封天","类别":"血脉精粹","落点":"天赋能力","说明":"孟浩早期雷蛤吐炼的毒雷内珠，在斗罗中含服炼化可获寻常瘴毒抗性并微带雷麻反震。"},{"名称":"南域灵石钱庄兑票","品阶":"黄","出处":"我欲封天","类别":"奇物","落点":"钱包","说明":"跨宗门通用的灵石晶卡，在斗罗中按当前部折算一笔可观金魂币或联邦币，置装无忧。"},{"名称":"草木十万卷·东土篇","品阶":"黄","出处":"我欲封天","类别":"秘卷图纸","落点":"辅助职业","说明":"紫运宗药童必背草木奇书，在斗罗中打牢仙草毒药相生相克理论，大幅提升药师素养。"},{"名称":"血仙教护体血珠","品阶":"黄","出处":"我欲封天","类别":"法宝","落点":"行囊","说明":"赤红晶莹的防御法珠，在斗罗中遇袭激发血色光幕抵挡魂宗级重击，并微补气血亏空。"},{"名称":"因果讨债纸鹤符","品阶":"黄","出处":"我欲封天","类别":"奇物","落点":"行囊","说明":"沾染对方气息即可百里寻踪的奇异纸鹤，在斗罗中专用于追踪逃敌或寻回失窃财物。"},{"名称":"改良震慑异香丸（三枚）","品阶":"黄","出处":"一念永恒","类别":"丹药饮食","落点":"行囊","说明":"白小纯怪丹去芜存菁后的奇香药丸，在斗罗中掷碎散异香令周围魂兽躁乱互斗，趁乱脱身。"},{"名称":"举重若轻控物秘诀","品阶":"黄","出处":"一念永恒","类别":"功法","落点":"功法","说明":"灵溪宗引气御物巧劲法门，在斗罗中令暗器投掷与飞行魂导器转向灵巧倍增且省魂力。"},{"名称":"血溪宗凝血气丸","品阶":"黄","出处":"一念永恒","类别":"丹药饮食","落点":"行囊","说明":"草木精血炼制的赤红药丸，在斗罗中快速补充大战亏损气血并助强攻系微壮筋膜。"},{"名称":"灵尾鸡大补老汤（盅）","品阶":"黄","出处":"一念永恒","类别":"丹药饮食","落点":"生效状态","说明":"慢火炖煮灵禽的鲜美药膳，在斗罗中饮尽通体舒泰、伤势愈合加速且三日魂力活跃。"},{"名称":"周心琪·草木推演笔记","品阶":"黄","出处":"一念永恒","类别":"修行记忆","落点":"辅助职业","说明":"香云山天骄严谨的药性变化推演记忆，在斗罗中大幅减少试药损耗并提升炼药控温精度。"},{"名称":"逆河宗灵石军饷袋","品阶":"黄","出处":"一念永恒","类别":"器物","落点":"钱包","说明":"通天战舟修士配发的标准灵石袋，在斗罗中按当前部折算丰厚时代货币，充实日常行资。"},{"名称":"陨剑深渊试炼拓碑","品阶":"黄","出处":"一念永恒","类别":"奇物","落点":"精神力","说明":"残留锋锐剑气的古碑拓石，在斗罗中静坐参详三日可微涨精神意志与器武魂锋芒感。"},{"名称":"道经·轮海卷初篇","品阶":"黄","出处":"遮天","类别":"功法","落点":"功法","说明":"道门最正统筑基古经初卷，在斗罗中作丹田魂力温养法门，令魂力根基浑厚圆融无暗疾。"},{"名称":"仿制七彩离火铜炉","品阶":"黄","出处":"遮天","类别":"器物","落点":"辅助职业","说明":"姜家恒宇炉样式的炼器火炉，在斗罗中可聚拢地火或火魂力，提升锻造提纯与炼药效率。"},{"名称":"北域纯净源块匣","品阶":"黄","出处":"遮天","类别":"器物","落点":"钱包","说明":"圣城赌石切出的十斤纯净源块，在斗罗中可折算优渥时代钱款，或供高段日常布阵回魂。"},{"名称":"姬家大虚空手印初式","品阶":"黄","出处":"遮天","类别":"功法","落点":"功法","说明":"荒古姬家掌印武学初式，在斗罗中拍出带微弱空间错位暗劲，令对手格挡卸力失准。"},{"名称":"醉仙阙百年猴儿灵酒","品阶":"黄","出处":"遮天","类别":"丹药饮食","落点":"生效状态","说明":"百果发酵的醇香灵酿，在斗罗中痛饮一杯魂力活泼流转、祛除寒湿暗伤，宴请豪杰绝佳。"},{"名称":"涂飞·破甲乌金飞梭","品阶":"黄","出处":"遮天","类别":"器物","落点":"行囊","说明":"北域大寇惯用的阴损乌金梭三枚，在斗罗中注入魂力暗掷专破护体光罩薄弱节点。"},{"名称":"中州奇士府试炼玉牌","品阶":"黄","出处":"遮天","类别":"奇物","落点":"其他","说明":"汇聚五域英杰的古府信物，在斗罗中折算顶级学府或斗魂特席凭帖，开启切磋历练机缘。"},{"名称":"狻猊宝术·电弧初纹","品阶":"黄","出处":"完美世界","类别":"功法","落点":"功法","说明":"石村祖传雷道宝术初篇骨纹，在斗罗中掌心凝聚灿烂电弧击敌，麻痹同阶对手经脉。"},{"名称":"不老泉底灵泥（一撮）","品阶":"黄","出处":"完美世界","类别":"天材地宝","落点":"辅助职业","说明":"浸染不老神泉气息的湿润金沙，在斗罗中混入花土培育灵草可大幅提升仙品成活率。"},{"名称":"百断山百果猴儿浆","品阶":"黄","出处":"完美世界","类别":"丹药饮食","落点":"魂力等级","说明":"小世界群猴采百种灵果酿成的玉浆，在斗罗中饮后魂力微涨半级并通体芳香通透。"},{"名称":"补天阁藤纹养灵葫","品阶":"黄","出处":"完美世界","类别":"器物","落点":"行囊","说明":"神藤枯枝掏空炼制的宝葫芦，在斗罗中盛装丹药泉水可久存灵性并微幅温养药力。"},{"名称":"虚神界通道引信玉","品阶":"黄","出处":"完美世界","类别":"奇物","落点":"其他","说明":"精神意识投影磨砺的奇玉，在斗罗中入睡握持可于梦境演武场锤炼实战招式不伤本体。"},{"名称":"雨族重水法旨灵符","品阶":"黄","出处":"完美世界","类别":"秘卷图纸","落点":"行囊","说明":"荒域雨族符纸法旨，在斗罗中撕开降下一片沉重灵雨，迟滞二十丈内敌方敏攻身法。"},{"名称":"朱厌·暴猿六式拳谱","品阶":"黄","出处":"完美世界","类别":"功法","落点":"功法","说明":"太古魔猿肉身搏杀拳术初解，在斗罗中双臂发力节节贯通，大增兽武魂近身锤砸威势。"},{"名称":"太行紫金松果（一枚）","品阶":"黄","出处":"圣墟","类别":"天材地宝","落点":"魂力等级","说明":"异变松树王结出的紫金果实，在斗罗中服食令低中阶魂师体表腾紫霞并稳升一级魂力。"},{"名称":"仿金刚琢·雪亮白银镯","品阶":"黄","出处":"圣墟","类别":"法宝","落点":"行囊","说明":"白银异金打造的坚硬圆环，在斗罗中灌注魂力掷出砸击破盾，旋转回飞顺手防身。"},{"名称":"龙虎山道门导引呼吸诀","品阶":"黄","出处":"圣墟","类别":"功法","落点":"功法","说明":"道教祖庭流传的温和呼吸法，在斗罗中调理五脏生机平衡，长期修习增强毒瘴免疫力。"},{"名称":"楚风·场域磁铁小阵旗","品阶":"黄","出处":"圣墟","类别":"秘卷图纸","落点":"行囊","说明":"刻有场域符号的八块磁石阵旗，在斗罗中依托地势布下可偏转同阶金属暗器与魂导射线。"},{"名称":"楚魔王·蜜汁碳烤兽王肉","品阶":"黄","出处":"圣墟","类别":"丹药饮食","落点":"生效状态","说明":"撒满秘制香料炙烤的金黄禽王腿肉，在斗罗中食后迅速回满体能气血并振奋三成士气。"},{"名称":"菩提基因高纯进化液","品阶":"黄","出处":"圣墟","类别":"丹药饮食","落点":"天赋能力","说明":"财阀提炼异花花粉制成的基因药剂，在斗罗中注射或饮服可改善低阶魂师先天体弱缺陷。"},{"名称":"九幽祇·石棺敛气装死诀","品阶":"黄","出处":"圣墟","类别":"修行记忆","落点":"天赋能力","说明":"老妖怪躲在石棺装死避祸的独门记忆，在斗罗中可将心跳魂力敛如顽石，躲避强敌搜山。"},{"名称":"邓婵玉·五色五光石囊","品阶":"黄","出处":"洪荒封神","类别":"器物","落点":"行囊","说明":"散闪五彩豪光的奇门飞石十枚，在斗罗中迎面掷出强光刺目迷眼，专打敌方面门破蓄力。"},{"名称":"惧留孙门下·地行潜土诀","品阶":"黄","出处":"洪荒封神","类别":"功法","落点":"功法","说明":"土行孙地行术简化步法，在斗罗中土属性或敏攻魂师可借松软泥土短距潜伏突袭或脱身。"},{"名称":"仿落魂钟·摇魂青铜铃","品阶":"黄","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"仿广成子落魂钟炼制的手摇铜铃，在斗罗中急摇三声令十丈内低中阶对手头晕目眩失神。"},{"名称":"终南山风雷仙杏果脯","品阶":"黄","出处":"洪荒封神","类别":"丹药饮食","落点":"生效状态","说明":"风雷二杏枝头次果晒制的灵脯两枚，在斗罗中食之赋予半日风雷轻身状态，微提风雷亲和。"},{"名称":"闻太师·雌雄双鞭战阵谱","品阶":"黄","出处":"洪荒封神","类别":"秘卷图纸","落点":"功法","说明":"殷商太师沙场统兵与双鞭刚猛招式图卷，在斗罗中提升重兵器招架反击与小队合击指挥力。"},{"名称":"碧游宫外门上清剑诀","品阶":"黄","出处":"洪荒封神","类别":"功法","落点":"功法","说明":"东海金鳌岛外门潇洒御剑术，在斗罗中令剑类或器武魂魂力流转灵动凌厉，出剑快上三分。"},{"名称":"首阳山玄都培元百草丹","品阶":"黄","出处":"洪荒封神","类别":"丹药饮食","落点":"魂力等级","说明":"人教外门温和纯正的筑基古丹，在斗罗中清净根骨杂质并助四十级以下魂师稳升一级魂力。"},{"名称":"兜率废炉紫金铁丸（五枚）","品阶":"黄","出处":"西游神话","类别":"器物","落点":"行囊","说明":"八卦炉底炉渣淘炼出的沉重金属弹丸，在斗罗中既可作暗器破甲，亦可融铸千锻兵刃添火性。"},{"名称":"腾云借风纵跃步","品阶":"黄","出处":"西游神话","类别":"功法","落点":"功法","说明":"筋斗云筑基前的借风纵跃小术，在斗罗中拔地腾空高逾十丈并踏风滑翔，敏攻登高极灵便。"},{"名称":"御马监天河火龙草丸","品阶":"黄","出处":"西游神话","类别":"丹药饮食","落点":"行囊","说明":"弼马温喂养天马的上等灵草饲料丸，在斗罗中喂食兽类魂灵或坐骑魂兽可大壮气血神骏。"},{"名称":"西梁女国驻颜温润珠","品阶":"黄","出处":"西游神话","类别":"奇物","落点":"钱包","说明":"女儿国王室珍藏的润肤养颜宝珠，在斗罗中贴身佩戴气色莹润并可折算高额贵族饰品钱资。"},{"名称":"黑风山点钢黑缨枪谱","品阶":"黄","出处":"西游神话","类别":"功法","落点":"功法","说明":"黑熊精与大圣酣战数十合的精湛枪法，在斗罗中化作绵密沉稳的攻防一体长枪战技。"},{"名称":"金银童子·紫金扇火诀","品阶":"黄","出处":"西游神话","类别":"秘卷图纸","落点":"辅助职业","说明":"兜率宫看炉童子文武火交替控温图诀，在斗罗中令炼药师与锻造师控火分毫不差，省魂力。"},{"名称":"落伽山紫竹甘露（一滴）","品阶":"黄","出处":"西游神话","类别":"丹药饮食","落点":"行囊","说明":"紫竹林竹叶晨凝的清净甘露，在斗罗中服下立刻涤除体内寻常热毒并恢复七成损耗魂力。"},{"名称":"田灵儿·琥珀朱绫赤霞带","品阶":"黄","出处":"诛仙","类别":"法宝","落点":"行囊","说明":"浸染赤霞光华的柔韧红绸法宝，在斗罗中折算中阶控制兼防护魂导器，缠敌卷物轻灵如意。"},{"名称":"杜必书·神木骰奇门木匣","品阶":"黄","出处":"诛仙","类别":"器物","落点":"行囊","说明":"老六亲手雕琢的三枚灵木骰子，在斗罗中掷出可随机激发土墙、木刺或风旋小魂导术。"},{"名称":"合欢派斩相思双刃短匕","品阶":"黄","出处":"诛仙","类别":"器物","落点":"行囊","说明":"幽冷诡谲的弧形贴身短匕，在斗罗中极适合敏攻系暗影背刺，刃槽带轻微破气流血效果。"},{"名称":"万毒门改制腐骨麻痹散","品阶":"黄","出处":"诛仙","类别":"丹药饮食","落点":"行囊","说明":"剔除夺命剧毒后的奇门药散，在斗罗中涂抹暗器命中可令魂尊以下目标半身麻木魂力滞涩。"},{"名称":"东海流波山夔牛皮战鼓","品阶":"黄","出处":"诛仙","类别":"器物","落点":"行囊","说明":"沾染海兽雷息的坚韧兽皮小鼓，在斗罗中擂响鼓声振奋全队气血并微弱震慑低阶水兽。"},{"名称":"天音寺大梵般若筑基卷","品阶":"黄","出处":"诛仙","类别":"功法","落点":"功法","说明":"佛门至高内功起始强身篇，在斗罗中修得浑厚祥和佛门魂力底子，体魄抗击与内伤自愈略增。"},{"名称":"河阳山海苑秘藏金叶子匣","品阶":"黄","出处":"诛仙","类别":"奇物","落点":"钱包","说明":"魔教各派行走世俗备用的足金玉珠匣，在斗罗中按当前部折算丰厚金魂币或联邦币。"},{"名称":"太乙分光剑·分影剑诀","品阶":"黄","出处":"蜀山剑侠传","类别":"功法","落点":"功法","说明":"峨眉入门上乘御剑术，在斗罗中一剑刺出幻化七道虚实剑影迷惑对手，敏攻快剑极佳。"},{"名称":"天残神功·护脉锻筋篇","品阶":"黄","出处":"蜀山剑侠传","类别":"功法","落点":"功法","说明":"旁门苦修保命内功改良篇，在斗罗中强韧全身经脉韧度，受重掌震击时大幅减少内出血。"},{"名称":"火云洞赤铜养剑背匣","品阶":"黄","出处":"蜀山剑侠传","类别":"器物","落点":"行囊","说明":"内蕴温热火煞的背负剑匣，在斗罗中存放刀剑器物可日常温养锋锐，拔剑第一击附带火芒。"},{"名称":"百蛮山金蚕玉丝囊","品阶":"黄","出处":"蜀山剑侠传","类别":"天材地宝","落点":"辅助职业","说明":"净除蛊毒的金蚕吐出的坚韧金丝，在斗罗中是缝制高阶防刺内甲或缠绕斗铠接缝的良材。"},{"名称":"峨眉万里飞剑传书金符","品阶":"黄","出处":"蜀山剑侠传","类别":"奇物","落点":"行囊","说明":"剑仙联络同门的流光剑形金符三枚，在斗罗中折算超远距高速传讯魂导符，危急求援必达。"},{"名称":"幻波池小五行迷踪阵盘","品阶":"黄","出处":"蜀山剑侠传","类别":"秘卷图纸","落点":"行囊","说明":"圣姑仙府外围五行云雾阵盘及图解，在斗罗中布设可生五色迷雾困阻魂宗以下追兵一刻钟。"},{"名称":"餐霞大师·斩魔澄心手札","品阶":"黄","出处":"蜀山剑侠传","类别":"修行记忆","落点":"精神力","说明":"黄山女剑仙除魔卫道的清正心境记忆，在斗罗中助女性或正道魂师凝练精神定力抗邪魂侵扰。"},{"名称":"赤明九天图·太阴太阳初纹","品阶":"黄","出处":"莽荒纪","类别":"秘卷图纸","落点":"功法","说明":"神魔炼体法门前两重行气经络图谱，在斗罗中引日月微光锤炼皮肉，增强冰火双系耐受。"},{"名称":"百微精金子母飞剑匣","品阶":"黄","出处":"莽荒纪","类别":"器物","落点":"行囊","说明":"紫府修士常用的九柄轻灵细剑配背匣，在斗罗中折算千锻级成套念力飞刀，攒射密集。"},{"名称":"狱山大荒泽毒龙蜥胆血","品阶":"黄","出处":"莽荒纪","类别":"血脉精粹","落点":"天赋能力","说明":"荒泽凶悍亚龙兽胆汁融合的心血，在斗罗中炼化可提升爬行兽武魂凶悍气血与酸毒抗性。"},{"名称":"纯阳元液（玉瓶十滴）","品阶":"黄","出处":"莽荒纪","类别":"天材地宝","落点":"钱包","说明":"大夏王朝流通的天地灵液，在斗罗中既可折算丰厚当部货币，亦可战时吞服瞬回五成魂力。"},{"名称":"风翼流光遁步诀","品阶":"黄","出处":"莽荒纪","类别":"功法","落点":"功法","说明":"借助周遭气流滑翔折转的修真身法，在斗罗中大幅提升敏攻系空中变向灵巧度。"},{"名称":"尉迟雪·梅花九曲步战忆","品阶":"黄","出处":"莽荒纪","类别":"修行记忆","落点":"功法","说明":"雪龙山慈母灵动飘逸的贴身游斗记忆，在斗罗中面对体型庞大魂兽或重兵时极擅绕背卸力。"},{"名称":"通天图·第一块碎步阵图","品阶":"黄","出处":"星辰变","类别":"秘卷图纸","落点":"功法","说明":"绘有奇异步伐轨迹的金属薄片，在斗罗中依图演练可悟得一套高深莫测的近身闪避迷踪步。"},{"名称":"炽火铁精百炼锻造图","品阶":"黄","出处":"星辰变","类别":"秘卷图纸","落点":"辅助职业","说明":"修真界熔炼海底火铁去杂提纯的火候图谱，在斗罗中有效提升百锻至千锻有灵的锻造熟练度。"},{"名称":"变异黑雕·风雷翎羽精血","品阶":"黄","出处":"星辰变","类别":"血脉精粹","落点":"天赋能力","说明":"小黑渡劫蜕变时留下的风雷雕血，在斗罗中炼化可提升飞行兽武魂俯冲爆发与抗风阻能力。"},{"名称":"无边海域极品晶石袋","品阶":"黄","出处":"星辰变","类别":"奇物","落点":"钱包","说明":"海底修真者交易通用的璀璨海灵晶，在斗罗中可折算优厚当部币种，或供水系魂导器充能。"},{"名称":"九剑仙府避水破禁玉符","品阶":"黄","出处":"星辰变","类别":"奇物","落点":"行囊","说明":"逆央前哨仙府的青玉信物，在斗罗中携身入水自动撑开三尺气泡供呼吸，并微感周围暗门。"},{"名称":"秦羽·内家极限苦修记忆","品阶":"黄","出处":"星辰变","类别":"修行记忆","落点":"精神力","说明":"丹田先天不足却以汗水锤炼每一丝肌肉的坚韧记忆，在斗罗中大幅增强肉身控制力与抗痛意志。"},{"名称":"林雷·石雕入微心境感悟","品阶":"黄","出处":"盘龙","类别":"修行记忆","落点":"辅助职业","说明":"借雕刻顽石踏入天人合一门槛的顿悟记忆，在斗罗中令精神力凝聚如丝，核心法阵铭刻大进。"},{"名称":"迷雾山谷六棱紫晶袋","品阶":"黄","出处":"盘龙","类别":"奇物","落点":"钱包","说明":"蕴含纯净灵魂雾气的紫色晶石一袋，在斗罗中可折算大笔时代货币，或吸收微补精神损耗。"},{"名称":"大地脉动·一重波纹发力图","品阶":"黄","出处":"盘龙","类别":"秘卷图纸","落点":"功法","说明":"将劲力化震荡暗波透甲伤敌的重剑发力图谱，在斗罗中令重锤重剑魂师隔盾震伤同阶对手。"},{"名称":"贝鲁特·乌黑风系护身徽章","品阶":"黄","出处":"盘龙","类别":"奇物","落点":"行囊","说明":"黑暗之森守护者随手炼制的黑铁徽章，在斗罗中遇袭自动弹开一道青风护罩挡下魂尊级偷袭。"},{"名称":"迷雾山谷安神白雾兰","品阶":"黄","出处":"盘龙","类别":"天材地宝","落点":"精神力","说明":"山谷深处汲取灵魂白雾生长的奇花，在斗罗中服食温和滋补精神识海并稳固初阶魂灵灵智。"},{"名称":"九级魔兽铁背苍熊精血","品阶":"黄","出处":"盘龙","类别":"血脉精粹","落点":"天赋能力","说明":"大地系顶阶魔兽心头厚重精血，在斗罗中炼化可增强熊类或土系防御武魂气血厚度与站桩稳度。"},{"名称":"虎魔炼骨拳·形意锻骨全图","品阶":"黄","出处":"阳神","类别":"秘卷图纸","落点":"功法","说明":"模仿猛虎扑杀震动骨髓的精妙武学图谱，在斗罗中修成骨骼坚密如铁，显著扩宽百年千年环承压。"},{"名称":"桃神道千年雷击桃木枝","品阶":"黄","出处":"阳神","类别":"天材地宝","落点":"行囊","说明":"渡过春雷生机内敛的灵桃枝，在斗罗中既可雕琢辟邪剑胎，亦可助植物系魂师微纯木雷亲和。"},{"名称":"渡劫清心护魂丹（两枚）","品阶":"黄","出处":"阳神","类别":"丹药饮食","落点":"行囊","说明":"道门修士凝练阴神防阴风吹散的宝丹，在斗罗中受精神冲击头疼欲裂时服下可立稳识海。"},{"名称":"太上道·忘情澄心古琴谱","品阶":"黄","出处":"阳神","类别":"秘卷图纸","落点":"辅助职业","说明":"梦冰云抚奏的空灵清冷琴曲谱，在斗罗中乐器武魂或音律修者习之可弹奏静心破躁辅助光环。"},{"名称":"南海千年灵龟胎息髓血","品阶":"黄","出处":"阳神","类别":"血脉精粹","落点":"天赋能力","说明":"深海玄龟绵长胎息精髓，在斗罗中炼化可大幅延长水下闭气时间并微增龟盾类防御韧性。"},{"名称":"洪易·寒窗易理格物手记","品阶":"黄","出处":"阳神","类别":"修行记忆","落点":"精神力","说明":"于微末逆境读书明理、洞察事物规律的智慧记忆，在斗罗中显著加快魂导理论与功法研读效率。"},{"名称":"白帝金皇斩·庚金锐气初篇","品阶":"黄","出处":"永生","类别":"功法","落点":"功法","说明":"五帝大魔神通之白帝金系初篇，在斗罗中凝练凌厉白金剑气附着兵刃武魂，破甲锋芒大涨。"},{"名称":"羽化门白阳丹（十枚装）","品阶":"黄","出处":"永生","类别":"丹药饮食","落点":"钱包","说明":"玄黄大世界仙门硬通货纯阳药丸，在斗罗中既可服食回补魂力，亦可按当部折算丰厚货币。"},{"名称":"域外星空净魔晶石匣","品阶":"黄","出处":"永生","类别":"奇物","落点":"行囊","说明":"天魔战场净化掉魔念的漆黑能量晶石，在斗罗中可供高耗能魂导炮或聚能法阵稳定充能。"},{"名称":"五狱王鼎·地火引流炉图","品阶":"黄","出处":"永生","类别":"秘卷图纸","落点":"辅助职业","说明":"道器五狱王鼎底部的五重控火风道图纸，在斗罗中改造锻造炉或药鼎可节省三成火魂力消耗。"},{"名称":"飞天夜叉王·紫翼骨髓血","品阶":"黄","出处":"永生","类别":"血脉精粹","落点":"天赋能力","说明":"地底深渊夜叉统领的强健骨血，在斗罗中洗练双肩背脊经脉，增强跳跃滑翔力与暗毒抗性。"},{"名称":"方清雪·电母天君控雷随笔","品阶":"黄","出处":"永生","类别":"修行记忆","落点":"功法","说明":"羽化第一天骄清冷精准的雷电微操记忆，在斗罗中令雷系魂技收发由心，绝不散溢浪费魂力。"},{"名称":"玄门天仙正法·紫府温养图","品阶":"黄","出处":"佛本是道","类别":"秘卷图纸","落点":"精神力","说明":"道门正宗温养上丹田泥丸宫的内景图谱，在斗罗中稳扎稳打扩充精神识海容量，预防精神透支。"},{"名称":"洪荒异种六翅金蝉蜕壳粉","品阶":"黄","出处":"佛本是道","类别":"天材地宝","落点":"辅助职业","说明":"上古奇虫首次蜕变遗留的淡金甲粉，在斗罗中掺入金属锻造或涂抹皮甲可显著增强防割裂韧性。"},{"名称":"北俱芦洲寒原妖兽炙髓膏","品阶":"黄","出处":"佛本是道","类别":"丹药饮食","落点":"魂力等级","说明":"苦寒妖域大妖骨髓熬制的琥珀药膏，在斗罗中挖取一勺化水服下，大壮体魄并助低阶升一级魂力。"},{"名称":"神霄派五雷破邪银符匣","品阶":"黄","出处":"佛本是道","类别":"秘卷图纸","落点":"行囊","说明":"内附画符笔法图与三枚银箔雷符的法匣，在斗罗中激发银符劈落掌心雷击退魂尊级阴邪对手。"},{"名称":"鸿荒蚊道人·敛息破禁手记","品阶":"黄","出处":"佛本是道","类别":"修行记忆","落点":"天赋能力","说明":"潜入大阵悄无声息噬破阵眼节点的隐秘记忆，在斗罗中大幅提升潜行破拆魂导护罩薄弱点技巧。"},{"名称":"妖帅计蒙·呼风唤雨龙鳞血","品阶":"黄","出处":"佛本是道","类别":"血脉精粹","落点":"天赋能力","说明":"天庭妖帅麾下水龙裔稀释精血，在斗罗中炼化可提升水风双属性亲和，雨天作战魂力微增。"},{"名称":"青竹蜂云剑·单口剑胎","品阶":"紫","出处":"凡人修仙传","类别":"法宝","落点":"行囊","说明":"金雷竹炼制的木雷双系飞剑，在斗罗中折算魂锻级灵剑，附辟邪微雷克制阴邪。"},{"名称":"颠倒五行阵盘","品阶":"紫","出处":"凡人修仙传","类别":"器物","落点":"行囊","说明":"便携幻困防护阵具，在斗罗中布设于营地可幻化迷雾隔绝窥探并抵御同阶突袭。"},{"名称":"万年雪灵水","品阶":"紫","出处":"凡人修仙传","类别":"天材地宝","落点":"魂力等级","说明":"虚天殿冰寒圣药，在斗罗中可洗涤经脉沉积暗伤，并助冰水属性魂师稳升一级。"},{"名称":"噬金虫·初熟虫卵","品阶":"紫","出处":"凡人修仙传","类别":"奇物","落点":"行囊","说明":"奇虫榜灵虫三枚虫卵，在斗罗中滴血孵化可啃噬敌方护盾与暗器金属，凶悍难防。"},{"名称":"血玉蜘蛛本命丝囊","品阶":"紫","出处":"凡人修仙传","类别":"血脉精粹","落点":"武魂","说明":"上古异虫丝腺精粹，在斗罗中炼化可赋予蛛类或控制武魂极韧白丝束缚天赋。"},{"名称":"大衍神君·机关傀儡图","品阶":"紫","出处":"凡人修仙传","类别":"秘卷图纸","落点":"辅助职业","说明":"千竹教顶阶傀儡构造秘图，在斗罗中折算高阶人形魂导机甲关节与分神操控图谱。"},{"名称":"禁幡·三魂残页","品阶":"紫","出处":"仙逆","类别":"法宝","落点":"行囊","说明":"以千万禁制叠炼的奇幡，在斗罗中祭出化无数禁制丝线封锁敌方魂技释放与走位。"},{"名称":"蚊兽·初生口器精血","品阶":"紫","出处":"仙逆","类别":"血脉精粹","落点":"武魂","说明":"星空奇兽蚊王幼年期精血，在斗罗中炼化赋予武魂或外附骨锐利破甲与噬能反哺特性。"},{"名称":"雨之仙界避水灵珠","品阶":"紫","出处":"仙逆","类别":"奇物","落点":"行囊","说明":"仙界遗迹奇珠，在斗罗中含于口内可于深海畅行无阻并大幅增幅水冰系魂技亲和。"},{"名称":"化神岁月木雕意境","品阶":"紫","出处":"仙逆","类别":"修行记忆","落点":"精神力","说明":"观四季枯荣悟化神的一段道境，在斗罗中洗练精神之海，大幅提升领域雏形领悟率。"},{"名称":"朱雀国离火灵果","品阶":"紫","出处":"仙逆","类别":"天材地宝","落点":"魂环","说明":"千年火脉结出的赤红灵果，在斗罗中服食可提纯火系魂力品质并提升一枚魂环千年年限。"},{"名称":"叱虎·奔雷战意拳谱","品阶":"紫","出处":"仙逆","类别":"功法","落点":"功法","说明":"巨魔族少主刚猛战技，在斗罗中化作蓄势叠拳的自创强攻魂技，拳出风雷震荡脏腑。"},{"名称":"白素·画魂入梦残卷","品阶":"紫","出处":"求魔","类别":"秘卷图纸","落点":"行囊","说明":"以心念作画困敌入幻的奇异画卷，在斗罗中折算精神幻境类魂导器，控敌三息失神。"},{"名称":"憨山钟·仿制镇魂铜铃","品阶":"紫","出处":"求魔","类别":"法宝","落点":"行囊","说明":"仿第九山至宝铸造的古朴铜铃，在斗罗中摇动音波震散同阶蓄力魂技并护持己方心神。"},{"名称":"九阴死地幽冥草","品阶":"紫","出处":"求魔","类别":"天材地宝","落点":"魂力等级","说明":"极阴之地生长的奇异灵草，在斗罗中暗影或亡灵系魂师服之可精纯魂力并稳升一级。"},{"名称":"火烈云纹炼药蛮鼎","品阶":"紫","出处":"求魔","类别":"器物","落点":"辅助职业","说明":"刻满火蛮图腾的厚重药鼎，在斗罗中炼制气血丹药与淬体膏方时成丹率与药效涨三成。"},{"名称":"太古吞魂木截根","品阶":"紫","出处":"求魔","类别":"天材地宝","落点":"武魂","说明":"喜食游散魂力的奇木根须，在斗罗中助植物系武魂良性进化，附轻微汲取敌方魂力特性。"},{"名称":"天寒宗万里冰封诀","品阶":"紫","出处":"求魔","类别":"功法","落点":"功法","说明":"南晨天寒宗镇派寒冰道法，在斗罗中化作大范围冰霜减速与寒冰护甲自创魂技。"},{"名称":"神秘铜镜·凝灵残片","品阶":"紫","出处":"我欲封天","类别":"奇物","落点":"行囊","说明":"鹦鹉所化古铜镜的一角残片，在斗罗中每日可凝一团精纯魂力结晶供吸收或充能魂导器。"},{"名称":"三色彼岸花毒瓣","品阶":"紫","出处":"我欲封天","类别":"天材地宝","落点":"武魂","说明":"南域奇诡妖花花瓣，在斗罗中融入毒系或植物武魂可赋予幻毒侵魂特性，诡谲难防。"},{"名称":"血色面具·血祖煞影","品阶":"紫","出处":"我欲封天","类别":"法宝","落点":"行囊","说明":"血仙传承古面具仿品，在斗罗中佩戴可隐匿真容并散发滔天血煞威压，震慑低阶魂兽。"},{"名称":"丹鬼大师·草木万化录","品阶":"紫","出处":"我欲封天","类别":"修行记忆","落点":"辅助职业","说明":"一代丹道宗师炼丹悟道记忆，在斗罗中掌握一草多用与异种药力调和绝技，丹成上品。"},{"名称":"墨土定空天机盘","品阶":"紫","出处":"我欲封天","类别":"器物","落点":"辅助职业","说明":"墨土阵师推演方位的罗盘，在斗罗中可测算秘境生门吉凶并稳定短距空间传送坐标。"},{"名称":"封妖古玉·第八代初印","品阶":"紫","出处":"我欲封天","类别":"法宝","落点":"行囊","说明":"封妖一脉温润古玉，在斗罗中对魂兽与兽武魂具天然封禁压制力，令其魂技滞涩一拍。"},{"名称":"不死长生功·不死皮篇","品阶":"紫","出处":"一念永恒","类别":"功法","落点":"功法","说明":"白小纯看家炼体初卷，在斗罗中修成周身皮膜坚韧如千年犀革，大幅减免同阶利刃切割伤。"},{"名称":"碎喉锁·近身擒拿技","品阶":"紫","出处":"一念永恒","类别":"功法","落点":"功法","说明":"快准狠的血溪宗近战锁喉绝技，在斗罗中近身猝发指力如铁钳锁敌咽喉，打断吟唱蓄力。"},{"名称":"迷魂致幻奇雾丹","品阶":"紫","出处":"一念永恒","类别":"丹药饮食","落点":"行囊","说明":"投出即爆开彩雾的奇特灵丹，在斗罗中令方圆十丈同阶对手视线错乱、魂技准头大失。"},{"名称":"逆河战舟阵骨微模","品阶":"紫","出处":"一念永恒","类别":"器物","落点":"辅助职业","说明":"逆河宗大型浮空战舟阵法模型，在斗罗中拆解研究可大涨大型飞行魂导舰船设计造诣。"},{"名称":"鬼牙·幽冥快剑心得","品阶":"紫","出处":"一念永恒","类别":"修行记忆","落点":"天赋能力","说明":"灵溪天骄鬼牙冷冽诡疾的剑道记忆，在斗罗中提升敏攻突刺速度与阴影切入时机把握。"},{"名称":"血溪老祖·本源血晶","品阶":"紫","出处":"一念永恒","类别":"血脉精粹","落点":"天赋能力","说明":"通天河血祖体内凝结的生机血晶，在斗罗中吸收可大幅增强气血旺盛度与断骨愈合速度。"},{"名称":"玄黄万物母气·细缕","品阶":"紫","出处":"遮天","类别":"天材地宝","落点":"武魂","说明":"轻若鸿毛又重若山岳的一丝玄黄母气，在斗罗中融入器武魂或斗铠主件可大幅增重增坚。"},{"名称":"神痕紫金矿砂（一撮）","品阶":"紫","出处":"遮天","类别":"天材地宝","落点":"行囊","说明":"感道留痕的九大仙金细砂，在斗罗中掺入核心斗铠或本命刻刀可令魂技导通增幅两成。"},{"名称":"瑶池蟠桃核护心雕","品阶":"紫","出处":"遮天","类别":"奇物","落点":"生效状态","说明":"不死蟠桃树旧核雕成的平安佩，在斗罗中贴身佩戴散逸祥和生机，稳固识海并微增恢复。"},{"名称":"人王印·抱山印秘术","品阶":"紫","出处":"遮天","类别":"功法","落点":"功法","说明":"摇光圣地绝学大印，在斗罗中双掌结印幻化山岳虚影当头镇落，势大力沉克制敏攻闪避。"},{"名称":"神蚕岭九变蜕凡散","品阶":"紫","出处":"遮天","类别":"丹药饮食","落点":"魂力等级","说明":"参详神蚕蜕变调配的灵药，在斗罗中服后蜕去老废角质暗伤，令中阶魂师魂力稳升一级。"},{"名称":"庞博·妖帝九斩战意录","品阶":"紫","出处":"遮天","类别":"修行记忆","落点":"功法","说明":"青帝传承前几斩的凌厉攻伐记忆，在斗罗中领悟化刃斩击技巧，大增兽武魂或强攻爆发力。"},{"名称":"青月焰·一缕冷月火种","品阶":"紫","出处":"完美世界","类别":"天材地宝","落点":"武魂","说明":"补天教清冷纯净的异火火种，在斗罗中炼化可助火系炼药控温或赋予武魂清冷灵炎。"},{"名称":"上古重瞳·洞微眸光印","品阶":"紫","出处":"完美世界","类别":"奇物","落点":"精神力","说明":"重瞳者放慢敌方轨迹的一丝瞳印，在斗罗中大涨精神目力，看穿高速敏攻破绽与魂力节点。"},{"名称":"黄金狮子·无畏吼骨纹","品阶":"紫","出处":"完美世界","类别":"血脉精粹","落点":"天赋能力","说明":"九头黄金狮子一脉音波符文骨血，在斗罗中化作佛门音波咆哮自创魂技，震碎同阶护盾。"},{"名称":"不灭金身战衣（残甲）","品阶":"紫","出处":"完美世界","类别":"法宝","落点":"行囊","说明":"西方教暗金护胸残甲，在斗罗中折算高阶护心斗铠部件，承受重击可反震三成物理劲力。"},{"名称":"太一真水（封装一滴）","品阶":"紫","出处":"完美世界","类别":"天材地宝","落点":"魂力等级","说明":"孕育生机的珍贵神液一滴，在斗罗中调药服下可洗髓伐毛并令中阶魂师魂力稳进两级。"},{"名称":"小红鸟·朱雀涅槃火羽","品阶":"紫","出处":"完美世界","类别":"血脉精粹","落点":"行囊","说明":"四灵朱雀后裔褪下的赤红宝羽，在斗罗中可助禽火武魂提纯血脉，或危急燃羽回补五成气血。"},{"名称":"盗引呼吸法·初醒雷引","品阶":"紫","出处":"圣墟","类别":"功法","落点":"功法","说明":"究极呼吸法残缺起始篇，在斗罗中呼吸间盗取雷霆生机淬炼五脏，大幅提升魂力恢复与雷抗。"},{"名称":"大雷音古弓（半损态）","品阶":"紫","出处":"圣墟","类别":"器物","落点":"行囊","说明":"不灭山流传的沉重雷音大弓，在斗罗中以魂力凝箭射出伴梵音轰鸣，折算高阶远程强攻兵刃。"},{"名称":"阳间紫竹林清心仙茗","品阶":"紫","出处":"圣墟","类别":"丹药饮食","落点":"精神力","说明":"阳间名山灵竹嫩叶炒制的仙茶，在斗罗中冲泡饮用可增长精神力点数并涤荡狂躁杀念。"},{"名称":"场域天书·寻龙定磁卷","品阶":"紫","出处":"圣墟","类别":"秘卷图纸","落点":"辅助职业","说明":"引山川地磁化杀阵的场域真解，在斗罗中大涨大型护宗魂导大阵与矿脉勘探布设造诣。"},{"名称":"赤红飞刀·斩魂短刃","品阶":"紫","出处":"圣墟","类别":"法宝","落点":"行囊","说明":"地球昆仑遗迹出土的赤霞短刀，在斗罗中以精神力御使专伤敌方精神识海，防不胜防。"},{"名称":"阳间金翅大鹏血精","品阶":"紫","出处":"圣墟","类别":"血脉精粹","落点":"武魂","说明":"阳间禽王凝练的一滴灿金血精，在斗罗中助禽类或风系武魂良性进化，大幅拔高俯冲极速。"},{"名称":"哪吒火尖枪·三昧火枪缨","品阶":"紫","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"缠绕不灭灵火的一束赤红枪缨，在斗罗中系于长兵或融入火武魂可附带灼甲焚脉烈焰。"},{"名称":"打神鞭·一缕封禁金芒","品阶":"紫","出处":"洪荒封神","类别":"奇物","落点":"生效状态","说明":"元始赐姜尚木鞭上的一丝封神金光，在斗罗中激发可短暂打散敌方元素凝聚或武魂虚影。"},{"名称":"乾坤圈·缩微镇压金环","品阶":"紫","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"乾坤宫传宝的仿炼纯金重环，在斗罗中折算魂锻级投掷重兵器，刚猛无俦专砸坚盾硬甲。"},{"名称":"玉鼎真人·八九玄功初篇","品阶":"紫","出处":"洪荒封神","类别":"功法","落点":"功法","说明":"阐教护教肉身成圣玄功起始篇，在斗罗中锤炼铜皮铁骨与敛息易形之妙，抗击打能力大增。"},{"名称":"三仙岛·九曲黄河阵解图","品阶":"紫","出处":"洪荒封神","类别":"秘卷图纸","落点":"辅助职业","说明":"云霄娘娘阵道空间折曲原理图谱，在斗罗中大涨迷宫困阵与魂导护城结界的设计铭刻造诣。"},{"名称":"闻仲坐骑·墨麒麟瑞血","品阶":"紫","出处":"洪荒封神","类别":"血脉精粹","落点":"武魂","说明":"须弥山风雷墨麒麟一滴精血，在斗罗中炼化可壮大瑞兽或兽武魂血脉威压并增风雷步速。"},{"名称":"大圣毫毛·幻化熟铁棍","品阶":"紫","出处":"西游神话","类别":"法宝","落点":"行囊","说明":"猴毛幻化固化的镔铁齐眉棍，在斗罗中可随心意长短微调，重逾数千斤，横扫强攻极畅快。"},{"名称":"平顶山·收音紫金仿葫","品阶":"紫","出处":"西游神话","类别":"法宝","落点":"行囊","说明":"仿太上紫金红葫芦炼制的空间困宝，在斗罗中对敌呼名应答可将其吸扯失衡并封困一息。"},{"名称":"六耳猕猴·善聆音耳识印","品阶":"紫","出处":"西游神话","类别":"修行记忆","落点":"精神力","说明":"混世四猴聆音察理的敏锐听觉天赋记忆，在斗罗中方圆数里风吹草动与暗器破空皆了然于胸。"},{"名称":"号山火云洞·三昧火精石","品阶":"紫","出处":"西游神话","类别":"天材地宝","落点":"武魂","说明":"红孩儿苦修三百年留下的赤红火石，在斗罗中助火系武魂提纯烈焰品质，凡水难灭其火。"},{"名称":"瑶池盛会琼浆玉液（盏）","品阶":"紫","出处":"西游神话","类别":"丹药饮食","落点":"魂力等级","说明":"天宫仙宴溢香美酒一玉盏，在斗罗中饮后洗涤凡胎晦气，中阶魂师魂力直进一级且精神饱满。"},{"名称":"积雷山牛魔王·大力魔血","品阶":"紫","出处":"西游神话","类别":"血脉精粹","落点":"天赋能力","说明":"平天大圣白牛真身一滴精血，在斗罗中炼化令牛类或力量型魂师气血如雷，抗击力大增。"},{"名称":"噬血珠·净煞汲元红珠","品阶":"紫","出处":"诛仙","类别":"法宝","落点":"行囊","说明":"黑心老人遗宝涤去乱心凶煞后的青红圆珠，在斗罗中近战攻击可微汲敌方散溢气血反补己身。"},{"名称":"金铃夫人·合欢护魂金铃","品阶":"紫","出处":"诛仙","类别":"法宝","落点":"精神力","说明":"清脆悦耳的奇门金铃，在斗罗中摇动可稳固自身与队友精神识海，抵御同阶精神魅惑与惊啸。"},{"名称":"斩龙剑·万剑一浩然剑意","品阶":"紫","出处":"诛仙","类别":"修行记忆","落点":"功法","说明":"白衣惊艳蛮荒的一段无畏剑道记忆，在斗罗中令剑武魂或强攻招式浩然正气凛冽，克制阴邪。"},{"名称":"小池镇玄火坛·九凝寒冰刺","品阶":"紫","出处":"诛仙","类别":"奇物","落点":"行囊","说明":"六尾白狐守护的极寒奇石棱刺，在斗罗中既可压制体内邪火躁动，亦可激发冰锥暗袭强敌。"},{"名称":"南疆七里峒巫族骨杖","品阶":"紫","出处":"诛仙","类别":"器物","落点":"行囊","说明":"南疆大巫沟通自然火灵的图腾骨杖，在斗罗中折算元素增幅法杖魂导器，提升火土魂技两成。"},{"名称":"神剑御雷真诀·引雷初式","品阶":"紫","出处":"诛仙","类别":"功法","落点":"功法","说明":"九天玄刹化为神雷的道门绝学初式，在斗罗中以兵刃引落煌煌天雷劈敌，爆发威势惊人。"},{"名称":"南明离火·纯阳剑气珠","品阶":"紫","出处":"蜀山剑侠传","类别":"奇物","落点":"行囊","说明":"达摩祖师真火剑意封存的赤玉珠，在斗罗中激发化一道西方纯阳火虹，专破阴毒瘴气与邪障。"},{"名称":"两仪微尘阵·生死幻门图","品阶":"紫","出处":"蜀山剑侠传","类别":"秘卷图纸","落点":"辅助职业","说明":"混元祖师绝阵的一角变化图谱，在斗罗中研习可大幅提升大型防御幻阵与核心法阵铭刻造诣。"},{"名称":"莽苍山万年温玉莲台","品阶":"紫","出处":"蜀山剑侠传","类别":"器物","落点":"行囊","说明":"暖玉天然生成的打坐蒲团，在斗罗中盘坐其上冥想修炼速度提升两成，且寒毒不侵心脉。"},{"名称":"金光烈火剑（仙侠飞剑）","品阶":"紫","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"黄山一脉朱文佩带的赤金飞剑，在斗罗中折算高阶精神御使火系飞剑魂导器，剑化金虹迅捷。"},{"名称":"北极玄冰魄晶髓","品阶":"紫","出处":"蜀山剑侠传","类别":"天材地宝","落点":"魂环","说明":"陷空岛极寒深渊凝结的万载冰精，在斗罗中助冰属性魂师稳升一级魂力并提升一枚魂环千年。"},{"名称":"天蒙禅师·佛门金刚狮子吼","品阶":"紫","出处":"蜀山剑侠传","类别":"功法","落点":"功法","说明":"雪山高僧音波降魔绝学，在斗罗中运足魂力大喝震散漫天毒雾暗器，令同阶群敌耳鸣眩晕。"},{"名称":"女娲观想图·神魂临摹卷","品阶":"紫","出处":"莽荒纪","类别":"秘卷图纸","落点":"精神力","说明":"蕴一丝慈悲造化韵味的黑白学宫镇宫临摹图，在斗罗中每晚观想可稳步壮大精神之海点数。"},{"名称":"小千剑阵·百剑联动阵图","品阶":"紫","出处":"莽荒纪","类别":"秘卷图纸","落点":"辅助职业","说明":"以少驭多构建剑雨绞杀网的剑阵图谱，在斗罗中大涨成套飞行魂导器或剑武魂群攻造诣。"},{"名称":"水火莲花·本命护体道种","品阶":"紫","出处":"莽荒纪","类别":"奇物","落点":"生效状态","说明":"水火相济旋转不休的黑白道韵莲种，在斗罗中环绕体表形成自转水火护盾，卸力并灼冻来敌。"},{"名称":"神兽空青蛇·水隐本源血","品阶":"紫","出处":"莽荒纪","类别":"血脉精粹","落点":"武魂","说明":"纪宁护道灵兽空青蛇的一滴精血，在斗罗中助蛇类或水冰武魂良性进化，水雾中隐匿无踪。"},{"名称":"北冥府百果琼浆仙酿","品阶":"紫","出处":"莽荒纪","类别":"丹药饮食","落点":"魂力等级","说明":"北冥剑仙洞府珍藏的陈年仙果酒，在斗罗中饮下一杯洗涤经脉沉疴并助中阶魂师稳升一级。"},{"名称":"殿才仙人·快慢阴阳剑手札","品阶":"紫","出处":"莽荒纪","类别":"修行记忆","落点":"功法","说明":"黑白学宫剑仙极快与极慢剑势切换的感悟，在斗罗中令对手节奏错乱胸闷吐血，极难招架。"},{"名称":"寂灭寒渊万年玄冰髓","品阶":"紫","出处":"莽荒纪","类别":"天材地宝","落点":"魂环","说明":"极寒矿脉核心孕育的蓝色晶髓，在斗罗中可作三字斗铠冰系主材，或提升一枚冰魂环两千年。"},{"名称":"星辰变·星云期引星诀","品阶":"紫","出处":"星辰变","类别":"功法","落点":"功法","说明":"雷卫所创奇功起始卷，在斗罗中夜间引星辰之力旋成丹田星云，魂力压缩精纯度远超同侪。"},{"名称":"流光剑阵·极速穿刺图谱","品阶":"紫","出处":"星辰变","类别":"秘卷图纸","落点":"辅助职业","说明":"舍弃花哨唯求极致穿透的光系飞剑阵图，在斗罗中可铭刻于飞行魂导器或剑武魂，破防极快。"},{"名称":"火睛水猿·狂暴棍战精血","品阶":"紫","出处":"星辰变","类别":"血脉精粹","落点":"武魂","说明":"超级神兽侯费少年期一滴本源精血，在斗罗中助猿类或水火强攻武魂进化，双臂千钧神力。"},{"名称":"青禹仙府·九转培元暗金丹","品阶":"紫","出处":"星辰变","类别":"丹药饮食","落点":"魂力等级","说明":"上仙洞府玉匣封存的暗金宝丹，在斗罗中服下温和扩充经脉容量并令中阶魂师魂力连进两级。"},{"名称":"焱玄之戒（认主储物护戒）","品阶":"紫","出处":"星辰变","类别":"法宝","落点":"行囊","说明":"澜叔所赠仙品储物防御古戒，在斗罗中内藏百立方米稳固空间，并可激发一层暗红火焰护盾。"},{"名称":"紫焰魔狱·白玄净火火种","品阶":"紫","出处":"星辰变","类别":"天材地宝","落点":"辅助职业","说明":"魔狱深处提炼的一朵炽白仙火，在斗罗中供锻造魂锻金属或融入火系武魂，温度霸烈纯净。"},{"名称":"澜叔·空间折叠阵纹随笔","品阶":"紫","出处":"星辰变","类别":"修行记忆","落点":"辅助职业","说明":"神王姜澜随手点拨空间阵理的一段记忆，在斗罗中大涨储物魂导器扩容与短距折跃铭刻造诣。"},{"名称":"盘龙之戒·青龙护魂古戒","品阶":"紫","出处":"盘龙","类别":"法宝","落点":"精神力","说明":"雕盘绕青龙的古朴木纹戒，在斗罗中大幅削弱针对佩戴者的精神灵魂冲击，保护识海不失守。"},{"名称":"紫血软剑·妖异虹影剑","品阶":"紫","出处":"盘龙","类别":"法宝","落点":"行囊","说明":"柔韧如腰带却嗜血锋锐的紫光软剑，在斗罗中折算魂锻级敏攻奇门利刃，抽击角度刁钻诡秘。"},{"名称":"黑钰重剑·重力挥斩剑谱","品阶":"紫","出处":"盘龙","类别":"秘卷图纸","落点":"辅助职业","说明":"先重剑无锋再举重若轻的奇特锻造与剑术合卷，在斗罗中提升重武器配重锻造与重剑连击造诣。"},{"名称":"众神墓地圣域皇冠果","品阶":"紫","出处":"盘龙","类别":"天材地宝","落点":"魂力等级","说明":"形如金色皇冠的奇异法则灵果，在斗罗中服之涤荡浑身杂质，令中阶魂师魂力精纯连进两级。"},{"名称":"水系法则·迷雾幻身手札","品阶":"紫","出处":"盘龙","类别":"修行记忆","落点":"功法","说明":"圣域强者将身躯化入水雾免疫钝击的玄奥感悟，在斗罗中化作水冰系保命卸力自创闪避魂技。"},{"名称":"圣域棘背铁甲龙王兽核血","品阶":"紫","出处":"盘龙","类别":"血脉精粹","落点":"武魂","说明":"地系亚龙王魔核伴生精血，在斗罗中助地龙或防御系兽武魂良性进化，体表凝厚重土黄龙鳞。"},{"名称":"灵魂金珠（纯净三颗装）","品阶":"紫","出处":"盘龙","类别":"奇物","落点":"精神力","说明":"众神大战筛滤掉记忆杂质的纯净金珠，在斗罗中吸收可显著增长精神之海点数并凝练识海。"},{"名称":"过去弥陀经·不动禅印卷","品阶":"紫","出处":"阳神","类别":"功法","落点":"精神力","说明":"大禅寺三世佛经之过去篇初卷，在斗罗中观想过去不动佛陀稳坐识海，精神防御如金刚磐石。"},{"名称":"大禅寺·武圣龙象精元珠","品阶":"紫","出处":"阳神","类别":"奇物","落点":"魂力等级","说明":"大禅寺历代武僧气血愿力凝成的暗金圆珠，在斗罗中炼化令中阶魂师体魄大进并稳升一级魂力。"},{"名称":"大罗派孔雀王·五色翎血","品阶":"紫","出处":"阳神","类别":"血脉精粹","落点":"武魂","说明":"妖仙孔雀王尾翎一滴绚丽宝血，在斗罗中助禽类或五元素武魂良性进化，挥洒迷离五色霞光。"},{"名称":"天外星河蜕凡星辰草","品阶":"紫","出处":"阳神","类别":"天材地宝","落点":"魂环","说明":"雷池之外汲取星光生长的银叶仙草，在斗罗中服食可洗练穴窍杂质，令一枚既有魂环增两千年。"},{"名称":"冠军侯·铁血兵家杀伐战忆","品阶":"紫","出处":"阳神","类别":"修行记忆","落点":"功法","说明":"少年统帅纵横沙场一往无前的凌厉枪戟战忆，在斗罗中大幅提升军团冲锋气势与长兵破阵杀力。"},{"名称":"造化之舟·龙骨舰体结构图","品阶":"紫","出处":"阳神","类别":"秘卷图纸","落点":"辅助职业","说明":"神器之王局部舱体抗压阵纹拓图，在斗罗中大涨超大型魂导战舰与深空星际护盾设计造诣。"},{"名称":"青帝木皇功·长生青气卷","品阶":"紫","出处":"永生","类别":"功法","落点":"功法","说明":"汲取草木乙木生机的皇道功法中卷，在斗罗中持续滋养五脏经脉，战斗回血回魂速度显著提升。"},{"名称":"黄泉圣水·一元重水凝珠","品阶":"紫","出处":"永生","类别":"天材地宝","落点":"武魂","说明":"一滴重达千钧的乌黑玄水宝珠，在斗罗中水系魂师炼化可令水魂技附带恐怖沉重砸击钝伤。"},{"名称":"羽化仙宫·九窍金丹副丸","品阶":"紫","出处":"永生","类别":"丹药饮食","落点":"魂力等级","说明":"金丹高手元气结合百草炼成的紫金丹药，在斗罗中服后冲开周身郁结，中阶魂师魂力连升两级。"},{"名称":"太一门·风火大劫阵纹拓图","品阶":"紫","出处":"永生","类别":"秘卷图纸","落点":"辅助职业","说明":"玄黄第一大派护山风火阵的一角拓片，在斗罗中大幅提升高阶攻击型魂导射线与联动火阵造诣。"},{"名称":"远古阿修罗王·不屈战血","品阶":"紫","出处":"永生","类别":"血脉精粹","落点":"天赋能力","说明":"地底修罗皇族提纯的一滴赤金战血，在斗罗中淬体赋予狂热近战气魄与强横抗晕眩体质。"},{"名称":"黄泉大帝·万水统御残忆","品阶":"紫","出处":"永生","类别":"修行记忆","落点":"精神力","说明":"魔门大帝统御江河水脉的一缕精神记忆，在斗罗中大涨水海环境作战感知与精神控水精度。"},{"名称":"蛟伏黄泉图·外围水脉阵盘","品阶":"紫","出处":"永生","类别":"法宝","落点":"行囊","说明":"仿绝品道器炼制的玄黑罗盘法宝，在斗罗中催动召唤黑水蛟影缠绕锁敌并吸纳水系魂力攻击。"},{"名称":"钉头七箭·气机锁定追踪图","品阶":"紫","出处":"佛本是道","类别":"秘卷图纸","落点":"辅助职业","说明":"剥离恶毒咒杀之法、仅留遥距气机锁定的阵纹图，在斗罗中铭刻于远程魂导炮可大幅提高命中率。"},{"名称":"明王孔宣·五色尾羽分光晶","品阶":"紫","出处":"佛本是道","类别":"奇物","落点":"行囊","说明":"封存一缕绚烂五色毫光的棱晶，在斗罗中嵌于护腕可刷偏同阶五行元素类飞射魂技一次。"},{"名称":"东海汤谷·扶桑神木火叶","品阶":"紫","出处":"佛本是道","类别":"天材地宝","落点":"魂力等级","说明":"栖息金乌的扶桑树飘落的一片赤金树叶，在斗罗中火系魂师炼化可稳升一级魂力并纯化阳火。"},{"名称":"幽冥血海·血影瞬身步谱","品阶":"紫","出处":"佛本是道","类别":"功法","落点":"功法","说明":"冥河一脉化血光虚影规避斩击的诡奇身法，在斗罗中耗少许气血魂力留残影真身横移三丈避杀招。"},{"名称":"妖圣英招·巡天风翼神骏血","品阶":"紫","出处":"佛本是道","类别":"血脉精粹","落点":"武魂","说明":"人面马身鸟翼妖圣后裔的一滴风精血，在斗罗中助风系或飞行兽武魂良性进化，巡空耐力倍增。"},{"名称":"太上忘情水·澄明斩妄记忆","品阶":"紫","出处":"佛本是道","类别":"修行记忆","落点":"精神力","说明":"勘破虚妄执迷而本心愈明的一段清净记忆，在斗罗中免疫魅惑乱神魂技并令精神之海澄澈大涨。"},{"名称":"武夷山落宝金钱·卸力铜徽","品阶":"紫","出处":"佛本是道","类别":"奇物","落点":"行囊","说明":"萧升曹宝古钱仿制的双翅铜钱徽章，在斗罗中激发铜光可令飞来的同阶暗器或投掷魂导器动能骤失。"},{"名称":"虚天鼎·乾蓝冰焰子火","品阶":"红","出处":"凡人修仙传","类别":"天材地宝","落点":"武魂","说明":"极寒冰焰分出一缕子火，在斗罗中炼化可赋武魂极致寒炎特性，冰封焚魂双绝。"},{"名称":"青元剑诀·春黎剑阵篇","品阶":"红","出处":"凡人修仙传","类别":"功法","落点":"领域","说明":"青元子剑道核心阵篇，在斗罗中化作自创剑影结界领域，攻守兼备绞杀入阵之敌。"},{"名称":"天雷竹·养魂木芯","品阶":"红","出处":"凡人修仙传","类别":"天材地宝","落点":"精神力","说明":"滋养元神之罕世奇木，在斗罗中贴身温养可大涨精神力点数并修补识海重创裂痕。"},{"名称":"啼魂兽·镇鬼噬魂精魄","品阶":"红","出处":"凡人修仙传","类别":"血脉精粹","落点":"魂环","说明":"冥界异兽本源精魄，在斗罗中达瓶颈吸收可化克制一切邪魂师与怨灵的强控魂环。"},{"名称":"韩立·百艺制符避劫心得","品阶":"红","出处":"凡人修仙传","类别":"修行记忆","落点":"辅助职业","说明":"韩天尊历劫求生与丹符阵百艺融会记忆，在斗罗中大幅拔高副职造诣与绝境脱身意识。"},{"名称":"十亿尊魂幡·紫金子幡","品阶":"红","出处":"仙逆","类别":"法宝","落点":"行囊","说明":"炼魂部落镇族子幡，在斗罗中展开黑雾遮天迷魂锁敌，折算高阶精神控制类魂导器。"},{"名称":"雨界青霜仙剑（残灵）","品阶":"红","出处":"仙逆","类别":"法宝","落点":"行囊","说明":"上古仙人遗留残损仙剑，在斗罗中锋芒凌厉无比，催动一剑霜寒可破同阶坚甲护盾。"},{"名称":"极品仙玉灵髓匣","品阶":"红","出处":"仙逆","类别":"器物","落点":"钱包","说明":"仙界遗迹高纯度仙玉，在斗罗中可折算巨额时代货币，或闭关吸纳加速高阶魂力凝练。"},{"名称":"司徒南·寂灭自在道韵","品阶":"红","出处":"仙逆","类别":"修行记忆","落点":"精神力","说明":"二代朱雀子潇洒狂放的斗战记忆，在斗罗中豁达心境破除心魔，并凝练霸道破防掌意。"},{"名称":"雷仙殿太古雷龙精血","品阶":"红","出处":"仙逆","类别":"血脉精粹","落点":"天赋能力","说明":"仙界雷池孕育的雷龙宝血，在斗罗中淬体可获雷霆麻痹免疫与强横雷属性气血爆发。"},{"名称":"修罗战戟·残煞戟刃","品阶":"红","出处":"求魔","类别":"法宝","落点":"行囊","说明":"染尽星空古战血煞的断戟重铸，在斗罗中挥动带撕裂血海煞气，折算顶阶强攻凶兵。"},{"名称":"死海龙鲸本源精血","品阶":"红","出处":"求魔","类别":"血脉精粹","落点":"天赋能力","说明":"蛮荒死海霸主巨兽精血，在斗罗中炼化令肉身气血浩瀚如海，并拓宽万年魂环承压上限。"},{"名称":"大叶仙宗枯荣涅槃丹","品阶":"红","出处":"求魔","类别":"丹药饮食","落点":"魂力等级","说明":"草木枯荣生机凝成的仙宗古丹，在斗罗中可修复受损本源经脉并令高阶魂力精进两级。"},{"名称":"苏铭·塑冥三月执念印","品阶":"红","出处":"求魔","类别":"修行记忆","落点":"精神力","说明":"逆塑故人岁月而不悔的极致执念记忆，在斗罗中使精神之海坚不可摧，免疫同阶魅惑心魔。"},{"名称":"道晨真界呼风唤雨符诏","品阶":"红","出处":"求魔","类别":"秘卷图纸","落点":"领域","说明":"古真界天象阵法金页，在斗罗中激发可改换方圆十里雷雨风雪天象，大幅增幅对应武魂。"},{"名称":"岁字诀·枯荣流年篇","品阶":"红","出处":"我欲封天","类别":"功法","落点":"功法","说明":"妖仙古宗岁月秘术，在斗罗中挥袖带沧桑腐朽劲气侵蚀敌方护盾与魂力活性，极难化解。"},{"名称":"雷雾闪电矛","品阶":"红","出处":"我欲封天","类别":"法宝","落点":"行囊","说明":"天劫雷雾凝聚的银电长矛，在斗罗中掷出化奔雷贯敌并麻痹周身经脉，折算高阶雷系神兵。"},{"名称":"护主血獒·凶魂精血","品阶":"红","出处":"我欲封天","类别":"血脉精粹","落点":"魂环","说明":"随孟浩征战的血獒本源精血，在斗罗中达瓶颈可凝作狂暴嗜血强攻魂环或高阶战兽魂灵。"},{"名称":"九海神界定海妖珠","品阶":"红","出处":"我欲封天","类别":"天材地宝","落点":"魂力等级","说明":"第九海万年大妖内丹灵珠，在斗罗中展开瀚海重水力场压制敌速，水属性魂师炼化升两级。"},{"名称":"楚玉嫣·涅槃丹道全图","品阶":"红","出处":"我欲封天","类别":"秘卷图纸","落点":"辅助职业","说明":"丹鬼关门真传九卷丹方图谱，在斗罗中涵括洗髓、破障与续命灵丹炼法，药道宗师至宝。"},{"名称":"人山诀·撼山肉身印","品阶":"红","出处":"一念永恒","类别":"功法","落点":"功法","说明":"血溪宗镇宗神通，在斗罗中化作身化巨岳横冲直撞的自创强攻绝技，力量与霸体暴涨。"},{"名称":"蛮荒万魂聚魂丹","品阶":"红","出处":"一念永恒","类别":"丹药饮食","落点":"精神力","说明":"白小纯名震蛮荒的上品魂药，在斗罗中服后大幅壮大精神之海点数并稳固魂灵契约本源。"},{"名称":"天人月亮花·寒月蕊","品阶":"红","出处":"一念永恒","类别":"天材地宝","落点":"魂力等级","说明":"汲月华而生的天人灵药，在斗罗中服之洗练阴柔经脉，令魂师直进两级魂力并增月华亲和。"},{"名称":"通天法眼·一缕金芒","品阶":"红","出处":"一念永恒","类别":"奇物","落点":"精神力","说明":"通天岛守陵一脉法眼金光，在斗罗中融入双眸化破妄金瞳天赋，看穿伪装并射出定身金芒。"},{"名称":"巨鬼王·无常轮回手札","品阶":"红","出处":"一念永恒","类别":"修行记忆","落点":"天赋能力","说明":"蛮荒半神巨鬼王纵横捭阖的斗战与敛命感悟，在斗罗中赋予假死脱壳秘技与老辣战局眼光。"},{"名称":"无始经·镇压道韵残篇","品阶":"红","出处":"遮天","类别":"功法","落点":"功法","说明":"仙路尽头谁为峰的无上经文残韵，在斗罗中修得浑厚镇压气场，同阶对拼魂力雄浑压人一头。"},{"名称":"荒塔·绿铜塔基仿印","品阶":"红","出处":"遮天","类别":"法宝","落点":"行囊","说明":"仿仙器荒塔铸就的九层铜塔魂导器，在斗罗中悬顶垂落青光护体并镇压同阶兽魂躁动。"},{"名称":"荒古圣体·金色苦海精血","品阶":"红","出处":"遮天","类别":"血脉精粹","落点":"天赋能力","说明":"大成圣体稀释的一滴金色宝血，在斗罗中淬炼体魄可获万邪不侵阳刚气血与金色战气护体。"},{"名称":"九秘·皆字秘触发古符","品阶":"红","出处":"遮天","类别":"秘卷图纸","落点":"生效状态","说明":"封存拙峰皆字秘道纹的玉符，在斗罗中激发有概率令下一记魂技威力翻倍爆发，逆转乾坤。"},{"名称":"盖九幽·渡劫仙曲残谱","品阶":"红","出处":"遮天","类别":"修行记忆","落点":"精神力","说明":"人族准帝抚琴抗天命的悲壮乐道记忆，在斗罗中化作音波精神震慑绝技，鼓舞友军破敌胆。"},{"名称":"柳神·涅槃生机枝叶","品阶":"红","出处":"完美世界","类别":"天材地宝","落点":"生效状态","说明":"祖祭灵焦黑树体抽出的嫩绿柳叶，在斗罗中携身持续散逸磅礴生命力，重伤濒死可吊命续脉。"},{"名称":"真凰宝术·浴火残卷","品阶":"红","出处":"完美世界","类别":"功法","落点":"功法","说明":"十凶真凰不死符文残篇，在斗罗中化作赤凰冲霄攻伐与浴火疗伤双效自创绝技。"},{"名称":"重瞳女·上古补天阵图","品阶":"红","出处":"完美世界","类别":"秘卷图纸","落点":"辅助职业","说明":"修补残缺器物与法阵的无上秘图，在斗罗中可完美修复破碎斗铠魂导器并补全残缺武魂本源。"},{"名称":"雷帝宝术·天劫电芒印","品阶":"红","出处":"完美世界","类别":"功法","落点":"天赋能力","说明":"十凶雷帝掌御天罚的狂暴宝术残印，在斗罗中引浩瀚雷池轰击群敌，毁灭穿透力惊世。"},{"名称":"天生至尊骨·轮回碎光","品阶":"红","出处":"完美世界","类别":"血脉精粹","落点":"魂骨","说明":"石昊至尊骨涅槃褪下的符文碎骨，在斗罗中折算罕世成长型胸骨魂骨，附圣光破灭冲击技。"},{"名称":"七宝妙术·阴阳二气篇","品阶":"红","出处":"圣墟","类别":"功法","落点":"功法","说明":"融合五行阴阳神光的攻伐妙术初篇，在斗罗中挥手刷出彩光削弱敌方魂导器灵性与护盾。"},{"名称":"轮回路·净滤忘忧清露","品阶":"红","出处":"圣墟","类别":"丹药饮食","落点":"精神力","说明":"轮回古路畔剔除失忆副作用的奇露，在斗罗中斩断心魔梦魇纠缠并使精神之海凝实升华。"},{"名称":"阳间天蚕九变护身衣","品阶":"红","出处":"圣墟","类别":"法宝","落点":"行囊","说明":"阳间神蚕吐丝织就的贴身软宝衣，在斗罗中水火难侵并大幅缓冲魂圣至封号级钝击震伤。"},{"名称":"妖妖·星空绝代画卷剑意","品阶":"红","出处":"圣墟","类别":"修行记忆","落点":"功法","说明":"星空下第一天骄风华绝代的战斗感悟，在斗罗中化作飘逸凌厉的飞仙剑气与越阶斗战从容感。"},{"名称":"金刚母金·龙纹震荡手环","品阶":"红","出处":"圣墟","类别":"法宝","落点":"行囊","说明":"掺有母金碎屑的雪白手环，在斗罗中贴身佩戴增幅双拳震荡破甲之力，亦可投掷砸裂阵眼。"},{"名称":"诛仙古剑·一缕戮仙剑气","品阶":"红","出处":"洪荒封神","类别":"奇物","落点":"行囊","说明":"通天教主非铜非铁凶剑逸散的一丝剑煞，在斗罗中封于剑匣，出匣瞬斩同阶最强防御护罩。"},{"名称":"广成子·番天印半山仿印","品阶":"红","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"撷不周山碎石祭炼的覆手方印，在斗罗中迎风化百丈石峰当头砸落，霸道绝伦难闪避。"},{"名称":"昆仑三光神水·月华清露","品阶":"红","出处":"洪荒封神","类别":"天材地宝","落点":"魂力等级","说明":"柔和银白月光神水稀释露，在斗罗中生死人肉白骨，瞬间治愈重创断肢并稳升两级魂力。"},{"名称":"大巫刑天·干戚战意左臂骨","品阶":"红","出处":"洪荒封神","类别":"血脉精粹","落点":"魂骨","说明":"猛志固常在的巫族战骨精粹，在斗罗中折算高年限狂战左臂魂骨，受伤越重劈斩力道越猛。"},{"名称":"陆压道人·锁气红葫芦仿件","品阶":"红","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"内藏白光飞刃的赤金小葫，在斗罗中锁定敌方精神气机射出必中流光斩，专克敏攻闪避。"},{"名称":"铁扇公主·太阴芭蕉扇骨","品阶":"红","出处":"西游神话","类别":"法宝","落点":"行囊","说明":"昆仑灵叶一片副脉炼成的宝扇，在斗罗中一扇狂风卷飞同阶强敌，再扇阴风压制熊熊烈火。"},{"名称":"万寿山五庄观·草还果肉片","品阶":"红","出处":"西游神话","类别":"天材地宝","落点":"魂力等级","说明":"地仙之祖人参果切下的一瓣果肉，在斗罗中闻之醒神、食之固本培元并令魂力直升两级。"},{"名称":"美猴王·救命毫毛（三根）","品阶":"红","出处":"西游神话","类别":"奇物","落点":"行囊","说明":"大圣脑后吹气成兵的黄金毫毛，在斗罗中嚼碎吹出可化三尊自身七成战力分身助战十息。"},{"名称":"狮驼岭大鹏·扶摇双翎骨","品阶":"红","出处":"西游神话","类别":"血脉精粹","落点":"魂骨","说明":"云程万里鹏褪下的灿金翅骨，在斗罗中折算高年限敏攻外附翅骨，双翅一展瞬息掠空追敌。"},{"名称":"三星洞·地煞七十二变初解","品阶":"红","出处":"西游神话","类别":"功法","落点":"天赋能力","说明":"菩提秘传躲三灾的变化法门初解，在斗罗中可拟态万物气息身形，并灵活规避致命锁定技。"},{"名称":"噬魂烧火棍·玄铁短棒","品阶":"红","出处":"诛仙","类别":"法宝","落点":"行囊","说明":"摄魂棒与噬血珠血炼天成的乌黑短棍，在斗罗中凶威震魂，重击附带摄魂恍惚与汲血双特效。"},{"名称":"太极玄清道·上清御天篇","品阶":"红","出处":"诛仙","类别":"功法","落点":"功法","说明":"青云首座级核心上清心法，在斗罗中与天地元素共鸣，魂力浩瀚绵长且可借天地大势御敌。"},{"名称":"黑水玄蛇·太古蛇胆精血","品阶":"红","出处":"诛仙","类别":"血脉精粹","落点":"魂力等级","说明":"死灵渊万年凶兽蛇胆本源，在斗罗中服之百毒辟易、体魄暴涨，并助高阶魂师直进两级魂力。"},{"名称":"碧瑶·痴情无悔护心印","品阶":"红","出处":"诛仙","类别":"奇物","落点":"生效状态","说明":"九幽阴灵化作的一抹碧绿温柔守护印记，在斗罗中遭遇必死重创时自动张开碧光替挡一劫。"},{"名称":"万剑一·鬼神斩绝巅感悟","品阶":"红","出处":"诛仙","类别":"修行记忆","落点":"功法","说明":"祠堂扫地老人孤傲决绝的巅峰一剑记忆，在斗罗中凝成舍身破阵自创剑技，专破乌龟壳防御。"},{"名称":"紫郢青索·双剑合璧剑意","品阶":"红","出处":"蜀山剑侠传","类别":"修行记忆","落点":"天赋能力","说明":"紫青双剑心意相通诛邪的绝顶剑道记忆，在斗罗中大幅增强双生器武魂协同或双人武魂融合默契。"},{"名称":"九天十地辟魔神梭","品阶":"红","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"女娲遗材炼制的破障金梭，在斗罗中化无形锐芒洞穿同阶无敌护罩类结界，专克邪魂魔障。"},{"名称":"八景宫太清护身紫符","品阶":"红","出处":"蜀山剑侠传","类别":"秘卷图纸","落点":"生效状态","说明":"峨眉掌教赐徒渡劫的紫气神符，在斗罗中遭遇致命雷火或杀招时自动绽放太清紫霞抵消重创。"},{"名称":"邓隐·净炼九天血神精粹","品阶":"红","出处":"蜀山剑侠传","类别":"血脉精粹","落点":"天赋能力","说明":"洗尽魔道凶戾的纯粹不灭气血精元，在斗罗中赋予超强断肢再生潜质并拓宽十万年魂环承压。"},{"名称":"玄牝凝神诀·元神分念法","品阶":"红","出处":"蜀山剑侠传","类别":"功法","落点":"精神力","说明":"上乘剑仙凝练元神一气双分之法，在斗罗中大涨精神力点数并可一心二用同时释放双魂技。"},{"名称":"三尺剑·大巧不工雨水剑意","品阶":"红","出处":"莽荒纪","类别":"修行记忆","落点":"领域","说明":"菩提门下三尺剑演化的绵密雨水剑域感悟，在斗罗中展开细雨剑丝领域，层层迟滞切割强敌。"},{"名称":"摘星手·第一转星辰巨掌篇","品阶":"红","出处":"莽荒纪","类别":"功法","落点":"功法","说明":"菩提老祖亲传大神通首转，在斗罗中凝聚气血魂力化数丈璀璨金掌凌空抓摄碾压同阶对手。"},{"名称":"先天金乌·太阳真火翎血","品阶":"红","出处":"莽荒纪","类别":"血脉精粹","落点":"武魂","说明":"上古十日金乌遗骸提炼的一滴炽金宝血，在斗罗中赋予火或禽武魂极致阳火特性，焚邪破暗。"},{"名称":"方寸山·斜月三星定心珠","品阶":"红","出处":"莽荒纪","类别":"奇物","落点":"精神力","说明":"映照三星冷月光华的澄澈宝珠，在斗罗中镇守精神之海，大幅提升精神力点数并反弹幻术。"},{"名称":"大夏赤卫·仙阶流银软甲","品阶":"红","出处":"莽荒纪","类别":"法宝","落点":"行囊","说明":"大夏皇族亲卫制式流银贴身战甲，在斗罗中自动贴合身形，抵消五成同阶物理与元素冲击。"},{"名称":"黑焱君之戒·万钧重力领域环","品阶":"红","出处":"星辰变","类别":"法宝","落点":"领域","说明":"逆央仙帝珍藏重力奇戒，在斗罗中张开百倍重力压制领域，令踏入其中的同阶对手寸步难行。"},{"名称":"万兽谱·第一层金眼雕妖魄","品阶":"红","出处":"星辰变","类别":"奇物","落点":"魂环","说明":"万兽谱首层温养的忠诚高阶禽妖精魄，在斗罗中达瓶颈可融作顶级飞行强攻魂灵并肩作战。"},{"名称":"紫瞳牛魔王·撼天力魔精血","品阶":"红","出处":"星辰变","类别":"血脉精粹","落点":"天赋能力","说明":"暗星界超级神兽本源牛魔血，在斗罗中淬体可获紫色震慑瞳光与撼山裂地的恐怖肉身爆发。"},{"名称":"屋蓝·一点破面枪剑真意","品阶":"红","出处":"星辰变","类别":"修行记忆","落点":"功法","说明":"神界黑羽虫皇将全身力量凝聚针尖一点的发力记忆，在斗罗中大幅提升单体破防魂技穿透力。"},{"名称":"神界北极飘雪城·冰魄神髓","品阶":"红","出处":"星辰变","类别":"天材地宝","落点":"魂力等级","说明":"飘雪城万年寒脉结晶，在斗罗中令冰水属性魂师魂力直进两级，并净化体内一切燥火暗伤。"},{"名称":"龙血战士·青龙神兽延寿血","品阶":"红","出处":"盘龙","类别":"血脉精粹","落点":"天赋能力","说明":"四神兽青龙一脉精纯神血，在斗罗中激活青鳞龙化战体天赋，力量速度飙升且减缓敌方流速。"},{"名称":"噬神鼠贝贝·碎金本命牙髓","品阶":"红","出处":"盘龙","类别":"血脉精粹","落点":"武魂","说明":"连神器皆可啃噬的噬神鼠换牙骨髓，在斗罗中融入武魂或暗器可赋恐怖破甲碎兵锋锐特性。"},{"名称":"大祭司与武神·守护战意录","品阶":"红","出处":"盘龙","类别":"修行记忆","落点":"功法","说明":"玉兰双圣守护位面数千年的浩瀚斗气魔法双修记忆，在斗罗中大幅加速魔武双核协调与控场。"},{"名称":"冥界幽冥山·七彩壮魂果","品阶":"红","出处":"盘龙","类别":"天材地宝","落点":"精神力","说明":"幽冥果树结出的灵魂圣果，在斗罗中服食令精神之海实质化蜕变，助冲破灵渊或灵域小瓶颈。"},{"名称":"风系法则·快慢玄奥融合图","品阶":"红","出处":"盘龙","类别":"秘卷图纸","落点":"辅助职业","说明":"疾风与慢风两种法则交织的玄奥轨迹图卷，在斗罗中参透可创出乱影极速斩绝技并铭刻风翼。"},{"名称":"现在如来经·肉身诸天篇","品阶":"红","出处":"阳神","类别":"功法","落点":"功法","说明":"大禅寺淬炼现在肉身无敌的无上宝经，在斗罗中周身气血烘炉自转，近战拳脚重若山岳镇魔。"},{"名称":"人仙武道·拳意实质金髓血","品阶":"红","出处":"阳神","类别":"血脉精粹","落点":"天赋能力","说明":"千变万化人仙巅峰凝练的一滴金红脊髓血，在斗罗中激活滴血护体生机并赋予隔空拳意冲击。"},{"名称":"天外空桑仙界·虚空凝露莲","品阶":"红","出处":"阳神","类别":"天材地宝","落点":"魂力等级","说明":"游离虚空夹缝汲取清气的透明雪莲，在斗罗中服之精神与魂力双双精纯洗练，稳进两级魂力。"},{"名称":"洪玄机·诸天生死轮拳意谱","品阶":"红","出处":"阳神","类别":"秘卷图纸","落点":"功法","说明":"大乾太师刚柔并济统摄生死的霸道拳道总图，在斗罗中化作黑白生死双轮碾压同阶的自创绝技。"},{"名称":"冰海神女·元磁极光控御录","品阶":"红","出处":"阳神","类别":"修行记忆","落点":"领域","说明":"北极冰原驾驭极光磁暴的玄妙神魂记忆，在斗罗中展开绚丽极光磁域，偏转射线并增幅冰雷技。"},{"名称":"黑帝水皇拳·瀚海叠浪篇","品阶":"红","出处":"永生","类别":"功法","落点":"功法","说明":"五帝大魔神通水皇绝学，在斗罗中拳出如九重沧海怒涛连绵轰击，兼顾卸力吞劲与刚猛破防。"},{"名称":"玄黄世界树·嫩绿分枝叶","品阶":"红","出处":"永生","类别":"天材地宝","落点":"魂力等级","说明":"撑天世界之树幼苗修剪下的一片翠叶，在斗罗中含服令魂力总量上限凝厚三成并直进两级。"},{"名称":"太古冥界魔龙·熔岩心头血","品阶":"红","出处":"永生","类别":"血脉精粹","落点":"魂环","说明":"八部浮屠镇压的太古火魔龙精血，在斗罗中达瓶颈可凝作狂暴暗金火龙魂环或促兽武魂进化。"},{"名称":"玲珑仙尊·大五行破灭阵图","品阶":"红","出处":"永生","类别":"秘卷图纸","落点":"辅助职业","说明":"玲珑福地五行流转生克绝阵全图，在斗罗中可铭刻为高阶斗铠五行循环核心，大幅减少魂技消耗。"},{"名称":"风白羽·诸天逍遥化劫战录","品阶":"红","出处":"永生","类别":"修行记忆","落点":"天赋能力","说明":"羽化老祖谈笑间化解围攻杀局的巅峰战斗记忆，在斗罗中赋予超凡身法预判与群战借力打力意识。"},{"名称":"十二都天神煞·战旗聚力阵图","品阶":"红","出处":"佛本是道","类别":"秘卷图纸","落点":"辅助职业","说明":"巫族汇聚群战气血煞气的古老战旗阵图，在斗罗中可铸成战队七人合击阵旗，集全队气血轰敌。"},{"名称":"北冥妖师鲲鹏·吞海妖神血","品阶":"红","出处":"佛本是道","类别":"血脉精粹","落点":"武魂","说明":"北冥深渊妖师一滴幽蓝精血，在斗罗中赋予武魂北冥寒水与飓风双修潜质，水风切换如意。"},{"名称":"西方须弥山·八宝功德池莲子","品阶":"红","出处":"佛本是道","类别":"天材地宝","落点":"魂力等级","说明":"八宝金池孕育的金色饱满莲子一枚，在斗罗中服食大涨精神之海点数并稳固提升两级魂力。"},{"名称":"妖皇太一·周天星辰统御忆","品阶":"红","出处":"佛本是道","类别":"修行记忆","落点":"领域","说明":"远古天庭俯瞰周天星斗运转的皇者气魄记忆，在斗罗中展开璀璨星光威压领域，增幅星火类魂技。"},{"名称":"元屠阿鼻·止杀护道双剑匣","品阶":"红","出处":"佛本是道","类别":"法宝","落点":"行囊","说明":"仿冥河杀人不沾因果双剑炼制的暗红剑匣，在斗罗中双剑齐出剑气森寒破甲，且杀伐不留业障心魔。"},{"名称":"辟邪神雷·金雷竹髓","品阶":"金","出处":"凡人修仙传","类别":"天材地宝","落点":"天赋能力","说明":"万年雷竹核心金髓，在斗罗中炼化赋予雷系破邪神芒天赋，专破护体魔气与邪域。"},{"名称":"梵圣真魔功·金身法相篇","品阶":"金","出处":"凡人修仙传","类别":"功法","落点":"功法","说明":"佛魔双修炼体圣功，在斗罗中凝三头六臂金身虚影，近战肉身力量与抗击暴涨。"},{"名称":"真灵天凤·涅槃翎血","品阶":"金","出处":"凡人修仙传","类别":"血脉精粹","落点":"武魂","说明":"灵界真灵天凤一滴本源翎血，在斗罗中促成禽类或火系武魂向神级凤凰品质进化。"},{"名称":"元合五极山·单座磁峰","品阶":"金","出处":"凡人修仙传","类别":"法宝","落点":"行囊","说明":"五行元磁神山之一，在斗罗中祭出形成恐怖重力元磁压制场，专克金属器武魂与机甲。"},{"名称":"杀戮仙诀·百杀道印","品阶":"金","出处":"仙逆","类别":"功法","落点":"功法","说明":"杀戮仙君绝世攻伐秘术，在斗罗中凝杀气幻化百道分身合击，同阶群战杀伐无匹。"},{"名称":"黄泉升窍古丹","品阶":"金","出处":"仙逆","类别":"丹药饮食","落点":"魂力等级","说明":"仙罡古方破障神丹，在斗罗中服之贯通周身奇经八脉，令高阶魂师连升两级并固魂核。"},{"名称":"太古雷兽·本源雷骨","品阶":"金","出处":"仙逆","类别":"血脉精粹","落点":"魂骨","说明":"星空雷兽脊背战骨，在斗罗中折算十万年雷霆躯干魂骨，附雷瞬闪烁与天雷轰顶双技。"},{"名称":"山崩道术·古拓秘卷","品阶":"金","出处":"仙逆","类别":"秘卷图纸","落点":"功法","说明":"引大地山脉重势崩塌的仙术秘卷，在斗罗中化作大范围重力震荡自创绝技，破阵奇威。"},{"名称":"魔劫红月·一缕月华本源","品阶":"金","出处":"求魔","类别":"奇物","落点":"领域","说明":"厄苍红月净滤凶戾后的妖异本源，在斗罗中展开猩红月域削弱群敌防御并增幅暗影爆发。"},{"名称":"秃毛鹤·先民虚空阵图","品阶":"金","出处":"求魔","类别":"秘卷图纸","落点":"辅助职业","说明":"大泽先民穿梭界域的古老阵纹全卷，在斗罗中大涨空间魂导传送阵与斗铠虚空铭刻造诣。"},{"名称":"天岚梦境·岁月轮回镜片","品阶":"金","出处":"求魔","类别":"法宝","落点":"行囊","说明":"映照梦境虚实的古镜残片，在斗罗中折射敌方精神攻击并使其陷入刹那百世幻梦迟滞。"},{"名称":"古葬国蛮神右臂战骨","品阶":"金","出处":"求魔","类别":"血脉精粹","落点":"魂骨","说明":"先民蛮神遗留的不屈金骨，在斗罗中折算十万年强攻右臂魂骨，附碎空蛮拳霸道绝技。"},{"名称":"封妖八禁·山海禁残纹","品阶":"金","出处":"我欲封天","类别":"功法","落点":"天赋能力","说明":"封妖宗至高禁法残纹，在斗罗中指划虚空凝封禁大阵，强行封锁同阶对手一个核心魂技。"},{"名称":"鲲鹏妖尊·扶摇双翼骨","品阶":"金","出处":"我欲封天","类别":"血脉精粹","落点":"魂骨","说明":"古妖尊遗蜕翼骨精粹，在斗罗中折算极品飞行外附魂骨，双翼一振风雷极速冠绝同侪。"},{"名称":"造化红尘悟道丹","品阶":"金","出处":"我欲封天","类别":"丹药饮食","落点":"精神力","说明":"蕴红尘百态道韵的无上仙丹，在斗罗中服后精神之海蜕变跃升并稳进两级高阶魂力。"},{"名称":"李主·岁月沧桑悟道帖","品阶":"金","出处":"我欲封天","类别":"修行记忆","落点":"功法","说明":"山海界先贤俯瞰纪元的悟道字帖记忆，在斗罗中参透可凝结稳固魂核并自创镇压型魂技。"},{"名称":"不死金刚卷·金骨本源","品阶":"金","出处":"一念永恒","类别":"功法","落点":"功法","说明":"不死卷大成金骨篇，在斗罗中淬得全身骨骼暗金璀璨，获得超强物理抗暴与撼天巨力。"},{"名称":"魁皇战车·破阵灵轮","品阶":"金","出处":"一念永恒","类别":"法宝","落点":"行囊","说明":"大天师魁皇战车核心车轮部件，在斗罗中祭出碾碎同阶防御结界，亦可嵌入斗铠增幅冲锋。"},{"名称":"世界蝶·空间磷粉精粹","品阶":"金","出处":"一念永恒","类别":"血脉精粹","落点":"武魂","说明":"永恒仙域奇蝶翅粉精粹，在斗罗中炼化可令武魂染上空间闪烁属性，或大幅提纯空间武魂。"},{"名称":"白小纯·十色火炼灵图","品阶":"金","出处":"一念永恒","类别":"秘卷图纸","落点":"辅助职业","说明":"多色灵火叠炼器物的独门秘图，在斗罗中大涨魂锻天锻控火与装备词条赋灵造诣。"},{"名称":"不死神药·悟道古茶叶","品阶":"金","出处":"遮天","类别":"天材地宝","落点":"精神力","说明":"不死山每年仅结百片的悟道仙茶一片，在斗罗中泡饮顿悟法则奥义，精神力与自创技大进。"},{"名称":"吞天魔罐·罐盖道纹拓图","品阶":"金","出处":"遮天","类别":"秘卷图纸","落点":"辅助职业","说明":"狠人帝兵魔盖上的吞纳法则拓印图，在斗罗中参透可铸造吞噬敌方能量反补己身的斗铠核心。"},{"名称":"九秘·行字秘极速真意","品阶":"金","出处":"遮天","类别":"功法","落点":"功法","说明":"世间极速古秘残缺真意，在斗罗中修成步踏虚空缩地成寸，同阶敏攻追逃几近无解。"},{"名称":"大夏太皇剑·攻伐龙骨","品阶":"金","出处":"遮天","类别":"血脉精粹","落点":"魂骨","说明":"沾染太皇杀伐龙气的十万年古龙右臂骨，在斗罗中吸收获皇道龙气斩绝技，攻伐霸烈。"},{"名称":"大罗剑胎·折剑仙金胚","品阶":"金","出处":"完美世界","类别":"法宝","落点":"行囊","说明":"灰扑扑却饮尽仙血的诡异古剑胎，在斗罗中出鞘剑气横扫同阶无匹，亦可重铸超神胚剑。"},{"名称":"十凶真龙·搏龙散手","品阶":"金","出处":"完美世界","类别":"功法","落点":"功法","说明":"天下第一攻伐真龙宝术散手篇，在斗罗中龙吟震天、翻掌裂甲，对龙族武魂更具血脉压制。"},{"名称":"仙古九凰炉·药道母炉","品阶":"金","出处":"完美世界","类别":"器物","落点":"辅助职业","说明":"雕九只神凰的仙古炼丹宝炉，在斗罗中炼制仙草神丹必出丹纹极品，且可收摄异火护身。"},{"名称":"孟天正·以身为种悟道录","品阶":"金","出处":"完美世界","类别":"修行记忆","落点":"精神力","说明":"大长老打破天地枷锁自开人体秘境的记忆，在斗罗中大涨精神意志并使魂核根基凝练极致。"},{"名称":"大宇奇花·无瑕进化花粉露","品阶":"金","出处":"圣墟","类别":"天材地宝","落点":"武魂","说明":"涤净诡异污染的璀璨花粉灵露，在斗罗中促成武魂良性跃迁进化并稳升两级高阶魂力。"},{"名称":"武疯子·七死身破限秘谱","品阶":"金","出处":"圣墟","类别":"功法","落点":"天赋能力","说明":"阳间武道霸主以战养战的狂暴炼体法，在斗罗中濒危破而后立，肉身强度与魂力爆发骤涨。"},{"名称":"阳间洛神花·悟道仙蕊","品阶":"金","出处":"圣墟","类别":"天材地宝","落点":"领域","说明":"生长于名山绝巅的璀璨仙葩花蕊，在斗罗中炼化大涨精神境界并赋予光火双系亲和领域雏形。"},{"名称":"黎龘·拳碎虚空右臂战骨","品阶":"金","出处":"圣墟","类别":"血脉精粹","落点":"魂骨","说明":"史前大黑手遗留的刚猛战骨气韵，在斗罗中折算十万年力量空间双系右臂骨，拳出裂空。"},{"名称":"十二品功德金莲·护身瓣","品阶":"金","出处":"洪荒封神","类别":"天材地宝","落点":"生效状态","说明":"接引圣人金莲脱落的一片金瓣，在斗罗中化金莲虚影自动护主，万邪不侵并净化诅咒邪火。"},{"名称":"混沌钟·镇压鸿蒙钟声印","品阶":"金","出处":"洪荒封神","类别":"奇物","落点":"领域","说明":"妖皇东皇太一钟声烙印，在斗罗中展开金钟镇空领域，凝固领域内敌方空间移动与攻势。"},{"名称":"祖巫祝融·南明都天神火血","品阶":"金","出处":"洪荒封神","类别":"血脉精粹","落点":"武魂","说明":"火之祖巫稀释至纯的一滴巫血，在斗罗中赋予武魂极致真火进化，并铸就强悍火神战体。"},{"名称":"金鳌岛十绝阵·阵道真解","品阶":"金","出处":"洪荒封神","类别":"秘卷图纸","落点":"辅助职业","说明":"截教十天君演化地水火风雷的绝阵总图，在斗罗中令魂导阵法与斗铠群战联阵造诣登峰造极。"},{"名称":"兜率宫九转金丹·丹气丸","品阶":"金","出处":"西游神话","类别":"丹药饮食","落点":"魂力等级","说明":"五葫金丹溢散丹气凝成的紫金宝丸，在斗罗中洗尽凡躯暗疾，令高阶魂师魂力与体魄双跃升。"},{"名称":"太上金刚琢·收兵道纹图","品阶":"金","出处":"西游神话","类别":"秘卷图纸","落点":"辅助职业","说明":"青牛精横扫漫天兵刃的圆环道纹图谱，在斗罗中铭刻于盾牌斗铠可偏转缴械同阶暗器与飞剑。"},{"名称":"八卦炉火眼金睛·破妄瞳火","品阶":"金","出处":"西游神话","类别":"修行记忆","落点":"精神力","说明":"巽宫风烟锤炼四十九日的金睛神通，在斗罗中大涨精神瞳力，勘破一切妖邪幻境并射金芒。"},{"名称":"灌江口显圣真君·天眼裂空印","品阶":"金","出处":"西游神话","类别":"奇物","落点":"天赋能力","说明":"二郎神额间竖眼的一道银白神威烙印，在斗罗中眉心开阖射出贯穿射线，重创同阶强敌。"},{"名称":"天书第一卷·滴血洞总纲","品阶":"金","出处":"诛仙","类别":"功法","落点":"功法","说明":"直指修真本源的无字石壁第一卷，在斗罗中打破门派属性壁垒，令冰火佛魔异种魂力圆融共生。"},{"名称":"焚香谷八凶玄火阵全图","品阶":"金","出处":"诛仙","类别":"秘卷图纸","落点":"辅助职业","说明":"召唤八荒火龙焚天煮海的镇谷古阵图，在斗罗中可铭刻为顶级火系护宗大阵或斗铠火龙领域纹。"},{"名称":"蛮荒圣殿·黄鸟烛龙双灵骨","品阶":"金","出处":"诛仙","类别":"血脉精粹","落点":"魂骨","说明":"上古神鸟与烛龙遗留的共生雷火魂骨，在斗罗中折算十万年左腿骨，附雷翼闪与烛阴炎双技。"},{"名称":"鬼王宗伏龙鼎·四灵镇压鼎","品阶":"金","出处":"诛仙","类别":"法宝","落点":"行囊","说明":"铭刻上古巫文的暗金巨鼎，在斗罗中无需血祭即可镇压十万年凶兽煞气并展开重力困敌结界。"},{"名称":"紫青仙剑·南明炼魔双剑胎","品阶":"金","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"昆仑仙铁融合离火精金的一对本命剑胎，在斗罗中紫电青霜双虹绞杀，折算准神级成套飞剑。"},{"名称":"太乙五烟罗·五色护身云帕","品阶":"金","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"峨眉镇派至宝五色轻纱，在斗罗中展起五行祥云托身护主，免疫同阶元素轰击并可裹人飞遁。"},{"名称":"六阳神火鉴·纯阳焚邪宝镜","品阶":"金","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"内蕴六道纯阳真火的古宝铜镜，在斗罗中镜光照射定住同阶暗影强敌并喷吐纯阳火柱焚敌。"},{"名称":"长眉真人·峨眉九天剑典","品阶":"金","出处":"蜀山剑侠传","类别":"功法","落点":"功法","说明":"飞升祖师留下的剑仙无上总纲，在斗罗中修成剑心通明、人剑合一，器武魂攻伐杀力倍增。"},{"名称":"后羿射日·落日神箭铭纹图","品阶":"金","出处":"莽荒纪","类别":"秘卷图纸","落点":"辅助职业","说明":"上古神箭手贯穿天地的螺旋破空道纹全图，在斗罗中铭刻于定装魂导炮或弓武魂，穿透无双。"},{"名称":"北冥道君·一剑生灭终极忆","品阶":"金","出处":"莽荒纪","类别":"修行记忆","落点":"功法","说明":"创生与寂灭交融的一缕无上剑道记忆，在斗罗中化作破尽万法的自创绝学，器武魂杀力惊天。"},{"名称":"混沌奇石·第四阶心力胚胎","品阶":"金","出处":"莽荒纪","类别":"奇物","落点":"精神力","说明":"觉醒凡尘至高心力的温润奇石，在斗罗中令意念无视物理甲胄直击敌方魂核识海，玄奇莫测。"},{"名称":"混沌烛龙·晦明时光头骨","品阶":"金","出处":"莽荒纪","类别":"血脉精粹","落点":"魂骨","说明":"开眼为昼闭眼为夜的烛龙眉骨精粹，在斗罗中折算十万年光暗双系头部魂骨，附昼夜剥夺技。"},{"名称":"残雪神枪·破灭寒星枪尖","品阶":"金","出处":"星辰变","类别":"法宝","落点":"行囊","说明":"上品天神器残雪枪的锋锐枪尖重铸兵，在斗罗中刺出寒星一点无视同阶常规护体斗铠防御。"},{"名称":"龙皇傲无虚·五爪金龙逆鳞血","品阶":"金","出处":"星辰变","类别":"血脉精粹","落点":"武魂","说明":"仙魔妖界五爪金龙皇一滴逆鳞尊血，在斗罗中促成龙类武魂向神级真龙进化并压制万兽。"},{"名称":"车侯辕·迷神图卷阵道母图","品阶":"金","出处":"星辰变","类别":"秘卷图纸","落点":"辅助职业","说明":"匠神车侯辕毕生心血阵器总纲初卷，在斗罗中令魂导器设计、神匠天锻与阵法造诣脱胎换骨。"},{"名称":"生命主神·碧绿生命神水","品阶":"金","出处":"盘龙","类别":"天材地宝","落点":"魂力等级","说明":"至高神界活死人肉白骨的翡翠神液一滴，在斗罗中重塑濒死残躯、断肢瞬生并稳升两级魂力。"},{"名称":"四神兽朱雀·涅槃火冠头骨","品阶":"金","出处":"盘龙","类别":"血脉精粹","落点":"魂骨","说明":"天界四神兽朱雀遗留的赤金冠骨，在斗罗中折算十万年火系头部魂骨，附焚天火环与浴火护魂技。"},{"名称":"林雷·地水火风鸿蒙剑意录","品阶":"金","出处":"盘龙","类别":"修行记忆","落点":"天赋能力","说明":"四大元素法则圆融归一的一缕灰色剑意记忆，在斗罗中令多元素武魂或魂技融合威力倍增。"},{"名称":"未来无生经·祈愿借力真印","品阶":"金","出处":"阳神","类别":"奇物","落点":"生效状态","说明":"三世佛经未来篇凝成的璀璨佛印，在斗罗中绝境向未来己身借取一击巅峰魂力，破尽危局。"},{"名称":"远古龙墓·太古圣皇龙脊椎","品阶":"金","出处":"阳神","类别":"血脉精粹","落点":"魂骨","说明":"太古神龙圣皇遗骸的一截璀璨金脊骨，在斗罗中折算十万年龙威躯干魂骨，附皇极护体神光。"},{"名称":"易子圣人·诸子百家人道书忆","品阶":"金","出处":"阳神","类别":"修行记忆","落点":"精神力","说明":"开启民智编撰易经的浩瀚圣贤智慧记忆，在斗罗中使精神境界圆融通透，推演万般魂技触类旁通。"},{"名称":"三千大道·大普度禅光圣印","品阶":"金","出处":"永生","类别":"奇物","落点":"领域","说明":"剥离强行度化奴役之性的金色净世佛印，在斗罗中展开金霞领域净化一切邪魂怨毒并增幅友军。"},{"名称":"八部浮屠·远古天龙脊髓骨","品阶":"金","出处":"永生","类别":"血脉精粹","落点":"魂骨","说明":"佛门天龙八部护法圣龙遗骨，在斗罗中折算十万年神圣龙威右腿骨，附天龙八音踏空绝技。"},{"名称":"造化仙王·万古丹界圣丹谱","品阶":"金","出处":"永生","类别":"秘卷图纸","落点":"辅助职业","说明":"三十三天造化丹界流传的无上炼丹总纲，在斗罗中令炼药师直达当世巅峰丹道宗师水准。"},{"名称":"盘武仙尊·大力开天战体忆","品阶":"金","出处":"永生","类别":"修行记忆","落点":"功法","说明":"盘武大力神通锤炼肉身至极致的远古记忆，在斗罗中令每一寸血肉蕴藏巨象奔腾之力，霸绝同阶。"},{"名称":"天庭周天星斗·三百星幡总图","品阶":"金","出处":"佛本是道","类别":"秘卷图纸","落点":"辅助职业","说明":"上古妖族接引漫天星力的至高阵道秘图，在斗罗中可铭刻为神级斗铠星力核心或学院护宗星辰大阵。"},{"名称":"空间祖巫帝江·裂空六翼神骨","品阶":"金","出处":"佛本是道","类别":"血脉精粹","落点":"魂骨","说明":"混沌空间祖巫遗留的一截赤红翼骨本源，在斗罗中折算极品空间外附翅骨，振翅空间折跃极速。"},{"名称":"灵山圣人·七宝妙树刷物悟道录","品阶":"金","出处":"佛本是道","类别":"修行记忆","落点":"功法","说明":"金银琉璃七宝合一破万法的圣人讲道残忆，在斗罗中参透可创七彩破魔掌光，瓦解同阶护盾结界。"},{"名称":"玄天斩灵剑·先天残刃","品阶":"彩","出处":"凡人修仙传","类别":"法宝","落点":"行囊","说明":"混沌万灵榜首残刃，在斗罗中蕴破界斩法则锋芒，随主角境界逐重解封护主攻伐。"},{"名称":"虚天鼎·九封乾坤仿鼎","品阶":"彩","出处":"凡人修仙传","类别":"法宝","落点":"行囊","说明":"通天灵宝级镇压宝鼎，在斗罗中兼纳物、炼药与乾坤收摄防御，随实力逐层启封。"},{"名称":"时间晶粒·幻世道韵印","品阶":"彩","出处":"凡人修仙传","类别":"奇物","落点":"天赋能力","说明":"时间道祖法则微晶，在斗罗中化作瞬息迟滞敌方动作的本命天赋印记，玄妙绝伦。"},{"名称":"定界罗盘·九封盘心","品阶":"彩","出处":"仙逆","类别":"法宝","落点":"行囊","说明":"界内外穿梭定空至宝，在斗罗中可镇封周遭空间禁敌瞬移并作保命虚空挪移，随境解封。"},{"名称":"生死轮回画轴（残韵）","品阶":"彩","出处":"仙逆","类别":"奇物","落点":"领域","说明":"蕴王林生死极境本源的古画，在斗罗中展开化枯荣生死领域，压制敌方生机并护己不灭。"},{"名称":"王林·三神一体破厄真解","品阶":"彩","出处":"仙逆","类别":"修行记忆","落点":"天赋能力","说明":"古神魔妖三修合一的逆天感悟，在斗罗中令肉身、魂力与精神三核完美圆融，底蕴大涨。"},{"名称":"桑相混沌骨·本源髓光","品阶":"彩","出处":"求魔","类别":"血脉精粹","落点":"天赋能力","说明":"界外桑相一缕本源骨髓，在斗罗中洗礼全身骨骼与武魂潜质，随境界渐获混沌万法抗性。"},{"名称":"苏铭·掀翻宿命魔意种","品阶":"彩","出处":"求魔","类别":"修行记忆","落点":"生效状态","说明":"若天压我劈开那天的无上魔意种子，在斗罗中绝境濒危时燃起不屈战意，全属性极限突破。"},{"名称":"玄葬蝶·振翅破界奇印","品阶":"彩","出处":"求魔","类别":"奇物","落点":"魂骨","说明":"承载真界因果的蝶翼道印，在斗罗中赋予背后幻蝶外附骨虚影，兼具极速闪避与卸力化伤。"},{"名称":"罗天一指·封印劫指印","品阶":"彩","出处":"我欲封天","类别":"奇物","落点":"生效状态","说明":"苍茫星空罗天仙威缩影，在斗罗中化作本命破灭指印，危局点出可崩碎同大层次最强防御。"},{"名称":"山海镜·初醒器灵古镜","品阶":"彩","出处":"我欲封天","类别":"法宝","落点":"行囊","说明":"承载山海界本源的镇界古镜，在斗罗中可吞纳反射能量洪流并庇护识海，随境界逐重苏醒。"},{"名称":"九封至尊·封天本源道种","品阶":"彩","出处":"我欲封天","类别":"功法","落点":"领域","说明":"我命如妖欲封天的至尊道种，在斗罗中展开我意即天意领域，全面压制领域内敌方全属性。"},{"名称":"水泽国度·本命兽魂古印","品阶":"彩","出处":"一念永恒","类别":"奇物","落点":"领域","说明":"唤水泽巨兽踏浪护主的无上道印，在斗罗中展开沧溟水泽领域，巨兽虚影镇压同阶万敌。"},{"名称":"北脉通天大剑·残尖","品阶":"彩","出处":"一念永恒","类别":"法宝","落点":"行囊","说明":"天尊世界之剑崩落的一小截剑尖，在斗罗中蕴不朽锋锐与磅礴生机，随境界解封斩破强敌。"},{"名称":"永恒之花·不灭花瓣","品阶":"彩","出处":"一念永恒","类别":"天材地宝","落点":"天赋能力","说明":"永恒母神孕育的生机花瓣，在斗罗中融于心脉赋予滴血自愈般的顽强生命力与魂力续航。"},{"名称":"万物母气鼎·初凝胚胎","品阶":"彩","出处":"遮天","类别":"法宝","落点":"行囊","说明":"叶天帝证道器雏形，在斗罗中悬顶万法难侵、砸落重逾万钧，随主角等效等级逐阶成长。"},{"名称":"凤血赤金·仙泪绿金双生髓","品阶":"彩","出处":"遮天","类别":"天材地宝","落点":"武魂","说明":"涅槃再生与化悲为力的双仙金本源，在斗罗中促成器武魂超凡进化或铸造四字神装斗铠。"},{"名称":"狠人大帝·一念花开道种","品阶":"彩","出处":"遮天","类别":"奇物","落点":"领域","说明":"一念花开君临天下的无上异象种子，在斗罗中展开漫天仙葩领域，万瓣化剑涤荡同阶强敌。"},{"名称":"他化自在法·初悟道痕","品阶":"彩","出处":"完美世界","类别":"功法","落点":"天赋能力","说明":"万古无双帝法的一缕道痕，在斗罗中危局可化出一尊同阶巅峰道身并肩作战三息。"},{"名称":"葬地万物土（本源一撮）","品阶":"彩","出处":"完美世界","类别":"天材地宝","落点":"行囊","说明":"可葬仙亦可活仙药的至高神土，在斗罗中贴身可化大地厚德护盾，育种则令灵植蜕变。"},{"名称":"荒天帝·炽盛帝血印记","品阶":"彩","出处":"完美世界","类别":"血脉精粹","落点":"武魂","说明":"独断万古的一丝温热金血印记，在斗罗中全面洗礼气血、精神与武魂潜能，铸就绝世根骨。"},{"名称":"三颗种子·山海生机嫩芽","品阶":"彩","出处":"圣墟","类别":"天材地宝","落点":"武魂","说明":"石盒内无上道种分化的一株翠绿嫩芽，在斗罗中扎根丹田润养武魂本源，万邪不染生机绵绝。"},{"名称":"三尺石罐·遮天机本源印","品阶":"彩","出处":"圣墟","类别":"奇物","落点":"精神力","说明":"天帝石罐烙在识海的庇护道印，在斗罗中隔绝一切命运诅咒推算并豁免致命精神夺舍。"},{"名称":"诸天盗引·终极雷火场域篇","品阶":"彩","出处":"圣墟","类别":"功法","落点":"领域","说明":"呼吸法与大场域合一的至高传承初卷，在斗罗中一呼一吸化雷火领域，碾压同阶群敌气机。"},{"名称":"三十六品混沌青莲·莲芯","品阶":"彩","出处":"洪荒封神","类别":"天材地宝","落点":"天赋能力","说明":"孕育盘古的创世青莲一粒残芯，在斗罗中重塑无垢混沌道体，全属性抗性与回魂生生不息。"},{"名称":"太清太极图·阴阳金桥影","品阶":"彩","出处":"洪荒封神","类别":"法宝","落点":"行囊","说明":"开天至宝的一道阴阳道韵投影，在斗罗中化白玉金桥平定狂暴能量冲击并瞬息横渡险境。"},{"名称":"盘古开天·力之法则髓韵","品阶":"彩","出处":"洪荒封神","类别":"修行记忆","落点":"精神力","说明":"斧劈混沌的一丝极致力道神韵，在斗罗中融于精神与百骸，令每一击皆携以力破巧无上威势。"},{"名称":"瑶池九千年紫纹蟠桃果肉","品阶":"彩","出处":"西游神话","类别":"天材地宝","落点":"生效状态","说明":"紫纹缃核的无上仙果一瓣，在斗罗中重塑先天灵体本源，寿元绵长且全段修炼速度暴涨。"},{"名称":"如意金箍棒·神铁定海髓","品阶":"彩","出处":"西游神话","类别":"法宝","落点":"行囊","说明":"大禹定海一万三千五百斤神珍铁芯髓，在斗罗中化可大可小本命重器，一棒崩天裂地。"},{"名称":"齐天大圣·踏碎凌霄战魂印","品阶":"彩","出处":"西游神话","类别":"修行记忆","落点":"领域","说明":"十万天兵莫能当的无畏斗战圣意，在斗罗中展开齐天战域，敌众我寡时战力与霸体成倍激增。"},{"名称":"古剑诛仙·青云七峰剑灵","品阶":"彩","出处":"诛仙","类别":"法宝","落点":"领域","说明":"汇聚七脉地脉剑气的石剑之王，在斗罗中引漫天七彩剑雨化诛仙剑域，无坚不摧涤荡群邪。"},{"名称":"五卷天书·自然无为道果","品阶":"彩","出处":"诛仙","类别":"功法","落点":"精神力","说明":"集齐五卷天书参透的返璞归真道境，在斗罗中使精神之海与天地法则相融，魂核自生生机不竭。"},{"名称":"巫女玲珑·八荒火龙本源魄","品阶":"彩","出处":"诛仙","类别":"血脉精粹","落点":"魂环","说明":"南疆创世级神圣火龙精魄，在斗罗中达瓶颈可融作极致神圣之火顶配魂灵或促使火武魂超凡进化。"},{"名称":"两仪微尘·混元一气剑域","品阶":"彩","出处":"蜀山剑侠传","类别":"奇物","落点":"领域","说明":"须弥纳芥子的蜀山第一奇阵本源印，在斗罗中展开生死幻灭微尘领域，困杀强敌护己周全。"},{"名称":"峨眉昊天镜·悬空照魔古宝","品阶":"彩","出处":"蜀山剑侠传","类别":"法宝","落点":"行囊","说明":"长眉飞升前镇压魔劫的无上仙镜，在斗罗中悬空洞彻一切隐匿虚妄并降昊天白光裁决强敌。"},{"名称":"万年玉芝仙草·金丹道胎髓","品阶":"彩","出处":"蜀山剑侠传","类别":"天材地宝","落点":"魂力等级","说明":"仙府孕育万载的通灵玉芝本源，在斗罗中洗礼全身化无漏剑仙道胎，魂力连进并促武魂进化。"},{"名称":"莽荒女娲图·神魂不灭真印","品阶":"彩","出处":"莽荒纪","类别":"秘卷图纸","落点":"精神力","说明":"三界第一观想神图烙印于识海的真韵，在斗罗中精神之海生生不息，重创亦能极速涅槃重聚。"},{"名称":"终极剑道·永恒剑心道果","品阶":"彩","出处":"莽荒纪","类别":"修行记忆","落点":"天赋能力","说明":"纪宁合道前的无瑕剑心本源，在斗罗中万法唯剑、心念通达，全属性攻伐穿透与悟性臻至绝巅。"},{"名称":"姜澜界·三层时间塔心印","品阶":"彩","出处":"星辰变","类别":"法宝","落点":"行囊","说明":"剑仙傀儡与静修秘境合一的青色古塔印，在斗罗中大幅加速日常冥想消化效率并护持闭关安全。"},{"名称":"流星泪·生命神王本源泪","品阶":"彩","出处":"星辰变","类别":"奇物","落点":"天赋能力","说明":"左秋眉陨落凝成的暗红星泪，在斗罗中融于心房使灵魂与肉身恢复速度冠绝天下，绝境不死。"},{"名称":"鸿蒙金榜·星辰开辟道韵忆","品阶":"彩","出处":"星辰变","类别":"修行记忆","落点":"精神力","说明":"体内星辰演化宇宙雏形的一缕超脱记忆，在斗罗中令双魂核如恒星运转不息，底蕴深不可测。"},{"名称":"鸿蒙空间·灵根紫气嫩叶","品阶":"彩","出处":"盘龙","类别":"天材地宝","落点":"武魂","说明":"鸿蒙金榜空间伴生灵木的一片紫气仙叶，在斗罗中融于武魂本源，赋予万法亲和与超凡进化潜质。"},{"名称":"大地主神·厚土戌帕守护印","品阶":"彩","出处":"盘龙","类别":"奇物","落点":"领域","说明":"剥离神位意志的一道纯粹大地主神之力护印，在斗罗中展开玄黄重力神域雏形，防御万钧难撼。"},{"名称":"四神兽家族·四象合击神阵图","品阶":"彩","出处":"盘龙","类别":"秘卷图纸","落点":"辅助职业","说明":"青龙白虎朱雀玄武气机合一的镇族至高阵图，在斗罗中令多人武魂融合或四字斗铠联阵威震寰宇。"},{"名称":"彼岸起源·粉碎真空拳意种","品阶":"彩","出处":"阳神","类别":"修行记忆","落点":"天赋能力","说明":"打破虚空桎梏见真我的至高武道种子，在斗罗中肉身与精神完美合一，举手投足破灭同阶法则。"},{"名称":"元气神·因果不沾如来袈裟","品阶":"彩","出处":"阳神","类别":"法宝","落点":"行囊","说明":"大禅寺至高神器金缕佛衣，在斗罗中披身万法滑落、诅咒不沾，并持续回补纯净精神与魂力。"},{"名称":"三十三天至宝·造化母阵图","品阶":"彩","出处":"永生","类别":"秘卷图纸","落点":"辅助职业","说明":"造化仙王统合三十三件至宝的终极阵器母图，在斗罗中使斗铠、机甲与魂导阵法达到神匠造化境。"},{"名称":"永生之门·一缕仙界鸿蒙气","品阶":"彩","出处":"永生","类别":"天材地宝","落点":"武魂","说明":"神秘石门喷薄出的一丝万法起源仙气，在斗罗中洗礼全身化仙灵道躯，武魂与精神力同步超凡进化。"},{"名称":"造化玉碟·三千大道法则残片","品阶":"彩","出处":"佛本是道","类别":"奇物","落点":"精神力","说明":"记载洪荒天地至理的莹白玉碟一角微尘，在斗罗中镇守识海使悟性逆天，万般属性法则一点即透。"},{"名称":"紫霄宫三讲·玄门混元听道忆","品阶":"彩","出处":"佛本是道","类别":"修行记忆","落点":"天赋能力","说明":"混沌紫霄宫蒲团旁聆听道祖讲道的万古道韵记忆，在斗罗中铸就混元无漏根基，全段修炼无心魔。"},{"名称":"夜香草宁神精油","品阶":"白","出处":"诡秘之主","类别":"丹药饮食","落点":"生效状态","说明":"黑夜教会调配的草本灵性精油，涂抹太阳穴后冥想可平复魂力躁动并提升两成入定效率。"},{"名称":"鲁恩金镑钱匣","品阶":"白","出处":"诡秘之主","类别":"器物","落点":"钱包","说明":"印有国王头像的精铸金币一匣，按斗罗当前部折算百五十枚金魂币或等值联邦币。"},{"名称":"苏尼亚血酒（单瓶）","品阶":"白","出处":"诡秘之主","类别":"丹药饮食","落点":"行囊","说明":"精灵风味暗红佳酿，小酌一杯可微幅激发气血活性并驱散极寒环境带来的肢体僵硬。"},{"名称":"纯银占卜灵摆","品阶":"白","出处":"诡秘之主","类别":"器物","落点":"行囊","说明":"悬垂黄水晶的纯银链摆，注入微弱精神力即可粗略测算前路吉凶与秘境毒障方位。"},{"名称":"除秽圣水水晶瓶","品阶":"白","出处":"诡秘之主","类别":"奇物","落点":"行囊","说明":"经神圣仪式祝圣的清澈灵水，泼洒可灼伤低阶怨灵、驱散尸毒阴瘴并净化邪魂污染。"},{"名称":"罗塞尔神秘学随笔页","品阶":"白","出处":"诡秘之主","类别":"秘卷图纸","落点":"辅助职业","说明":"写满异界汉字密码的泛黄残页，研读其改良巧思可启发魂导机括或暗器结构微调灵感。"},{"名称":"丧钟左轮与猎魔银弹","品阶":"黄","出处":"诡秘之主","类别":"器物","落点":"行囊","说明":"刻满繁复铭文的修长左轮配六枚猎魔弹，在斗罗中堪比精良定装魂导手枪，破护体魂力极凶。"},{"名称":"占卜家灵视魔药折算液","品阶":"黄","出处":"诡秘之主","类别":"丹药饮食","落点":"天赋能力","说明":"祛除疯狂污染的序列九改良灵液，服之永久开启灵视天赋，可观他人气场盛衰与健康情绪。"},{"名称":"小丑身体掌控心得","品阶":"黄","出处":"诡秘之主","类别":"修行记忆","落点":"功法","说明":"烙印小丑平衡与柔韧格斗技巧的记忆光团，吸收后大幅强化闪避腾挪、表情管理与暗器投准。"},{"名称":"观众微表情读心手札","品阶":"黄","出处":"诡秘之主","类别":"秘卷图纸","落点":"精神力","说明":"心理炼金会入门观察笔记，研习后小幅提升精神力感知，交涉与对战时易预判对手出招意图。"},{"名称":"3-0782变异太阳圣徽","品阶":"黄","出处":"诡秘之主","类别":"法宝","落点":"行囊","说明":"温和放光的暗金圣徽，握持可散出净化圣水气息并缓慢驱散体内阴寒暗伤，克制鬼魅武魂。"},{"名称":"黄金梦想号探险海图","品阶":"黄","出处":"诡秘之主","类别":"秘卷图纸","落点":"其他","说明":"绘有迷雾航线与风暴洋暗礁的羊皮海图，在斗罗出海远航可精准规避海魂兽兽潮与涡流。"},{"名称":"蠕动的饥饿（净化态手套）","品阶":"紫","出处":"诡秘之主","类别":"法宝","落点":"行囊","说明":"人皮质感的轻薄左掌手套，可拓印并切换释放三种曾击败同阶魂师的招牌魂技，诡谲难防。"},{"名称":"阿兹克古铜哨","品阶":"紫","出处":"诡秘之主","类别":"奇物","落点":"行囊","说明":"古老精致的神秘铜哨，在斗罗中吹响可唤出一具堪比同阶魂王至魂圣的白骨信使协战三息。"},{"名称":"克莱恩·扮演法守心感悟","品阶":"紫","出处":"诡秘之主","类别":"修行记忆","落点":"精神力","说明":"愚者坚守人性锚点的心灵体悟，大涨精神之海稳固度，吸收万年凶戾魂环时极难走火入魔。"},{"名称":"2-049安提哥努斯木偶","品阶":"紫","出处":"诡秘之主","类别":"法宝","落点":"行囊","说明":"关节涂黑的古典布偶，在斗罗中展开隐形灵体之线迟滞强敌动作，使其思维与出招日趋僵硬。"},{"名称":"格尔曼·斯帕罗猎杀记忆","品阶":"紫","出处":"诡秘之主","类别":"修行记忆","落点":"功法","说明":"疯狂冒险家的冷酷狩猎本能与战前筹备经验，显著提升暗杀突袭、弱点锁定与道具联动效率。"},{"名称":"美人鱼魅惑歌声海螺","品阶":"紫","出处":"诡秘之主","类别":"天材地宝","落点":"行囊","说明":"封存深海人鱼空灵歌韵的彩螺，注入魂力吹奏可令周遭敌群陷入恍惚迷醉，打断合击阵型。"},{"名称":"海神权杖（白骨投影）","品阶":"红","出处":"诡秘之主","类别":"法宝","落点":"行囊","说明":"镶嵌青蓝宝石的白骨短杖，在斗罗中可引动狂暴雷暴、飓风与海啸威能，水雷双系杀伤惊人。"},{"名称":"阿蒙·单片眼镜欺诈残影","品阶":"红","出处":"诡秘之主","类别":"奇物","落点":"天赋能力","说明":"水晶打磨的右眼单片镜，佩戴后赋予窃取天赋，可短暂盗走同阶对手一项非核心魂技为己用。"},{"名称":"命运木马幸运金币","品阶":"红","出处":"诡秘之主","类别":"奇物","落点":"生效状态","说明":"沾染水银之蛇气息的古金币，抛掷消耗可令接下来三息内敌方必出次级失误、己方暴击必中。"},{"名称":"梅林·赫尔墨斯奇迹八音盒","品阶":"红","出处":"诡秘之主","类别":"法宝","落点":"行囊","说明":"流浪魔术师遗留的星光八音盒，拧动发条可许下一个符合当前段位上限的位移、替身或疗伤小奇迹。"},{"名称":"暗天使鸦羽斗篷","品阶":"红","出处":"诡秘之主","类别":"器物","落点":"行囊","说明":"黑羽编织的隐秘披风，披挂可抹去魂力波动与命运卜算痕迹，连封号斗罗神念亦难轻易锁定。"},{"名称":"0-08阿勒苏霍德之笔残羽","品阶":"金","出处":"诡秘之主","类别":"奇物","落点":"行囊","说明":"禁忌羽毛笔脱落的一根染墨羽管，书写合理巧合即可在斗罗实战中引动环境剧变暗助己方破局。"},{"名称":"黑皇帝扭曲律令刻章","品阶":"金","出处":"诡秘之主","类别":"法宝","落点":"领域","说明":"暗金冕旒印章，激发后张开秩序扭曲领域，将敌方攻击轨迹偏折并放大己方控制魂技时长。"},{"名称":"门先生星界漫游水晶","品阶":"金","出处":"诡秘之主","类别":"天材地宝","落点":"天赋能力","说明":"层叠球体闪烁的透明星晶，炼化入识海可赋予极高空间亲和与闪烁挪移天赋，保命突袭绝顶。"},{"名称":"巨人王庭黄昏凝血","品阶":"金","出处":"诡秘之主","类别":"血脉精粹","落点":"武魂","说明":"橘红近褐的古神稀释神血，融合后赋予体魄衰败抗性与巨力加持，重击附带迟暮破防奇效。"},{"名称":"永暗之河死寂滴水（九封）","品阶":"彩","出处":"诡秘之主","类别":"奇物","落点":"精神力","说明":"灰白安眠源质凝成的一滴虚幻河水，随修为解封，赋予灵魂不灭韧性与涤荡邪祟的永眠剑意。"},{"名称":"混沌海全知白银石板（残角）","品阶":"彩","出处":"诡秘之主","类别":"法宝","落点":"天赋能力","说明":"亵渎石板一角残片，助持者洞悉风火水雷光暗元素排列奥秘，令全系魂技威力暴涨、消耗骤减。"},{"名称":"科尔杜村苦艾酒","品阶":"白","出处":"宿命之环","类别":"丹药饮食","落点":"生效状态","说明":"绿莹辛辣的因蒂斯烈酒，痛饮一口可迅速麻痹浅层皮肉痛楚并振奋近战搏杀胆魄。"},{"名称":"因蒂斯金费尔德钱袋","品阶":"白","出处":"宿命之环","类别":"器物","落点":"钱包","说明":"特里尔流通的亮黄金币袋，按斗罗当前部折算百二十枚金魂币或等值联邦通用币。"},{"名称":"地下特里尔防毒炭罩","品阶":"白","出处":"宿命之环","类别":"器物","落点":"行囊","说明":"填充炼金药炭的鸟喙皮面罩，深入毒瘴沼泽或地底魂兽巢穴时可过滤九成寻常毒雾。"},{"名称":"舞者柔术舒筋膏","品阶":"白","出处":"宿命之环","类别":"丹药饮食","落点":"行囊","说明":"吉普赛流浪舞者秘制花油膏，涂抹关节可大幅提升腰腿柔韧度并消除高强度练功酸痛。"},{"名称":"猎人陷阱布置图册","品阶":"白","出处":"宿命之环","类别":"秘卷图纸","落点":"辅助职业","说明":"详载丛林绊索、毒刺坑与诱饵气味调配的实战手册，助初阶魂师在猎魂森林以弱胜强。"},{"名称":"奥萝尔现代美食菜谱集","品阶":"白","出处":"宿命之环","类别":"秘卷图纸","落点":"辅助职业","说明":"巫师奥萝尔手绘的家常甜点与炖肉秘方，依方烹调魂兽食材可微增气血消化率与同伴好感。"},{"名称":"挑衅者嘲讽话术与身法","品阶":"黄","出处":"宿命之环","类别":"修行记忆","落点":"功法","说明":"猎人途径挑衅精髓，一言一瞥即可激怒对手令其魂技蓄力失准，适合防御或敏攻魂师拉仇恨。"},{"名称":"契约人灵界借力符纸","品阶":"黄","出处":"宿命之环","类别":"奇物","落点":"行囊","说明":"绘有微弱契约印纹的黄纸三张，燃之可临时借来荆棘缠绕或鬼火飞弹一项小术应敌。"},{"名称":"纵火家凝火呼吸法","品阶":"黄","出处":"宿命之环","类别":"功法","落点":"功法","说明":"引燃周身气血化作灼热火劲的吐纳术，火系魂师修之魂技温度升华，非火系亦能拳带烈焰。"},{"名称":"黑蝎帮刺客袖剑","品阶":"黄","出处":"宿命之环","类别":"器物","落点":"行囊","说明":"因蒂斯黑帮改装的静音弹簧袖剑，淬有麻痹草毒，近身突刺可破中低阶护体魂力。"},{"名称":"施布拉格谎言胸针","品阶":"黄","出处":"宿命之环","类别":"法宝","落点":"行囊","说明":"镶嵌假钻的黄铜胸针，佩戴可微调面部骨相轮廓实现基础易容，混入敌对宗门极难穿帮。"},{"名称":"苦修士耐痛鞭痕印","品阶":"黄","出处":"宿命之环","类别":"血脉精粹","落点":"天赋能力","说明":"凝聚苦修意志的淡红气血烙印，融入体魄可大幅削弱痛觉干扰并提升两成受击韧性。"},{"名称":"宿命剪刀（铁黑残刃）","品阶":"紫","出处":"宿命之环","类别":"法宝","落点":"行囊","说明":"沾染宿命丝线的锈蚀铁剪，剪断空气可斩断敌方持续性增幅魂技或武魂融合牵引气机。"},{"名称":"卢米安·街头绝境搏杀记忆","品阶":"紫","出处":"宿命之环","类别":"修行记忆","落点":"功法","说明":"恶作剧之王在绝境中利用地形、心理盲区与狠辣搏命的战斗记忆，极大幅提升越阶周旋胜算。"},{"名称":"阴谋家连环设局推演录","品阶":"紫","出处":"宿命之环","类别":"修行记忆","落点":"精神力","说明":"猎人中序列智慧结晶，大幅增强精神推演与战场全局洞察，团战指挥与设伏算无遗策。"},{"名称":"旅店老板皮箱（次元隔层）","品阶":"紫","出处":"宿命之环","类别":"器物","落点":"行囊","说明":"老旧牛皮手提箱，打开内含一间八平米恒温静室空间，既可储藏百宝亦可容持者短暂藏身避祸。"},{"名称":"绝望魔女瘟疫黑丝帕","品阶":"紫","出处":"宿命之环","类别":"奇物","落点":"行囊","说明":"绣有紫黑花纹的丝绸手帕，抖动散出虚弱病气雾霭，持续削减范围内敌群三成魂力回复与体力。"},{"名称":"太阳神鸟金羽灰烬","品阶":"紫","出处":"宿命之环","类别":"天材地宝","落点":"武魂","说明":"蕴含炽白净世余温的金色羽灰，火或光明禽类武魂吸收后可淬纯属性并附带破邪灼烧特效。"},{"名称":"铁血骑士战争战旗（残面）","品阶":"红","出处":"宿命之环","类别":"法宝","落点":"领域","说明":"染血赤红残旗，立旗展开铁血共鸣领域，将全队七人魂力与防御连为一体分摊伤害并凝集火矛。"},{"名称":"芙兰卡·魔女魔镜替身印","品阶":"红","出处":"宿命之环","类别":"奇物","落点":"生效状态","说明":"烙印于识海的幽暗镜面符印，遭遇必死重击时瞬间碎裂镜影替死并借附近光滑反光面挪移脱身。"},{"名称":"不老魔女魅影青春露","品阶":"红","出处":"宿命之环","类别":"丹药饮食","落点":"魂力等级","说明":"晶莹魅紫的生命灵露，服之生机焕发、修复经脉陈年暗疾，并稳步提升魂力一至两级。"},{"名称":"天气术士雷云磁暴瓶","品阶":"红","出处":"宿命之环","类别":"法宝","落点":"行囊","说明":"封印微型飓风雷暴的蓝晶窄口瓶，拔塞可召唤百米浓雾冰雹雷击天象，彻底改写主场环境。"},{"名称":"红祭司征服之剑（锈封态）","品阶":"金","出处":"宿命之环","类别":"器物","落点":"行囊","说明":"缠绕赤铁锁链的古朴双手剑，斩中强敌可压制其斗志令其魂技萎靡，威能随持者等级渐解。"},{"名称":"罪人昔日巅峰回溯怀表","品阶":"金","出处":"宿命之环","类别":"奇物","落点":"行囊","说明":"无指针的黄铜古表，按动表冠可令自身状态瞬间回溯至开战前满魂力无伤之刻，逆转绝局。"},{"名称":"灾祸之城冰火悖论结晶","品阶":"金","出处":"宿命之环","类别":"血脉精粹","落点":"天赋能力","说明":"极寒黑冰包裹赤红烈焰的奇异晶核，炼化后赋予阴阳冰火调和体质，冰火系魂技威力暴涨。"},{"名称":"宿命之环·莫比乌斯银戒","品阶":"彩","出处":"宿命之环","类别":"法宝","落点":"行囊","说明":"首尾相衔的银灰宿命圆环，认主后可将承受的致命伤害记入环内延迟分期化解，随境解封。"},{"名称":"毁灭天灾阴阳源血（封印滴）","品阶":"彩","出处":"宿命之环","类别":"血脉精粹","落点":"武魂","说明":"统御战争与灾祸的至高血脉微滴，助武魂朝毁灭与极致双属性蜕变，同阶攻伐威压无匹。"},{"名称":"光之钥命运锚点星砂","品阶":"彩","出处":"宿命之环","类别":"天材地宝","落点":"精神力","说明":"闪烁水银光泽的命运星砂，融入识海令精神之海固若金汤，免疫同阶因果诅咒并加速悟道。"},{"名称":"清风观安神素斋饼","品阶":"白","出处":"道诡异仙","类别":"丹药饮食","落点":"行囊","说明":"丹阳子道观日常果腹杂粮药饼，食之耐饥御寒并略微平复心神惊悸，荒野赶路极为实用。"},{"名称":"大梁王朝碎银铜钱串","品阶":"白","出处":"道诡异仙","类别":"器物","落点":"钱包","说明":"麻绳穿起的古旧铜钱与碎银锭，按斗罗当前部自动折算九十枚金魂币或等值联邦币。"},{"名称":"傩戏辟邪红木面具","品阶":"白","出处":"道诡异仙","类别":"器物","落点":"行囊","说明":"涂满朱砂油彩的狰狞木雕傩面，戴上可遮蔽本来面目与气息，对低阶怨灵野兽有惊吓之效。"},{"名称":"白家萨满跳神铜铃","品阶":"白","出处":"道诡异仙","类别":"器物","落点":"行囊","说明":"系着红布条的清脆手摇铜铃，摇动铃音可唤醒陷入浅层幻境或迷魂花粉中的同伴。"},{"名称":"黑太岁边缘无害肉干","品阶":"白","出处":"道诡异仙","类别":"丹药饮食","落点":"行囊","说明":"经烈火反复炙烤祛除异变的黑色菌肉干，嚼食后加快皮外割伤结痂并快速补充肉身力气。"},{"名称":"监天司量天铜尺","品阶":"白","出处":"道诡异仙","类别":"器物","落点":"辅助职业","说明":"大梁监天司制式测绘短尺，能精准感应方圆百步内异常空间褶皱与邪魂阵法残留气机。"},{"名称":"李火旺·铜钱面罩与紫穗剑胚","品阶":"黄","出处":"道诡异仙","类别":"器物","落点":"行囊","说明":"红线编织铜钱面罩配古朴长剑胚，面罩可挡一次暗毒飞针与精神窥视，长剑对阴邪有破甲加成。"},{"名称":"袄景教以痛换力秘术卷","品阶":"黄","出处":"道诡异仙","类别":"功法","落点":"功法","说明":"去除了腐烂畸变的改良燃血法，主动承受剧烈皮肉刺痛即可在十息内换取三成魂力与力量爆发。"},{"名称":"诸葛渊·博闻强识书生折扇","品阶":"黄","出处":"道诡异仙","类别":"法宝","落点":"辅助职业","说明":"竹骨白纸君子折扇，执扇挥洒带清风儒意，研读典籍与推演魂导阵纹速度显著提升。"},{"名称":"腊月十八剪纸替身小人","品阶":"黄","出处":"道诡异仙","类别":"奇物","落点":"行囊","说明":"白纸剪成的诡异小人两枚，滴血贴于衣内可替持者承受一次不超过魂王级的毒咒或暗器偷袭。"},{"名称":"安慈庵静心木鱼槌","品阶":"黄","出处":"道诡异仙","类别":"器物","落点":"精神力","说明":"包浆温润的枣木短槌，凌空轻敲可荡开音波涟漪，抚平吸收魂环时的兽魂戾气反扑。"},{"名称":"坐忘道红中欺天骰子","品阶":"黄","出处":"道诡异仙","类别":"奇物","落点":"生效状态","说明":"刻着红中字样的骨骰，掷出后三十息内令自身魂环颜色与魂力波动在敌人感知中随机伪装。"},{"名称":"李火旺·大千录痛觉感悟","品阶":"紫","出处":"道诡异仙","类别":"修行记忆","落点":"精神力","说明":"心素在无尽苦痛与虚实撕裂中淬炼出的钢铁意志，精神抗压暴涨，幻境与魅惑魂技触之即溃。"},{"名称":"黑太岁活性再生母肉（净封）","品阶":"紫","出处":"道诡异仙","类别":"天材地宝","落点":"行囊","说明":"封印于玉瓮中的乌黑蠕动菌太岁，割取少许吞服可在战时高速愈合贯穿伤与断筋重创。"},{"名称":"四齐天道清风游步","品阶":"紫","出处":"道诡异仙","类别":"功法","落点":"功法","说明":"借天地游离风气托举身形的诡逸步法，施展时衣袂飘举无声无息，极擅密林穿行与贴身绕后。"},{"名称":"红中·真假虚实辩才记忆","品阶":"紫","出处":"道诡异仙","类别":"修行记忆","落点":"天赋能力","说明":"坐忘道大掌柜颠倒黑白的语言艺术与心理博弈经验，可凭三寸不烂之舌动摇强敌道心战意。"},{"名称":"大梁龙脉镇邪赤金锏","品阶":"紫","出处":"道诡异仙","类别":"器物","落点":"行囊","说明":"重逾八百斤的四棱赤金短锏，挥砸间自带沉浑破魔震劲，专破护体骨甲与阴邪障壁。"},{"名称":"紫穗剑·削肉断邪锋（净炼态）","品阶":"红","出处":"道诡异仙","类别":"法宝","落点":"行囊","说明":"经异界法则净炼的赤红软穗古剑，灌注气血魂力可延展剑芒，斩破同阶防御魂技并附撕裂流血。"},{"名称":"巴虺凝视·恐惧威压之瞳","品阶":"红","出处":"道诡异仙","类别":"血脉精粹","落点":"天赋能力","说明":"剥离污染的一丝苍蜣登阶威压精粹，融于双眸可释放恐怖凝视，令同阶对手心胆俱裂僵直失神。"},{"名称":"心素迷惘移花领域（雏形）","品阶":"红","出处":"道诡异仙","类别":"奇物","落点":"领域","说明":"扭曲五感认知的诡秘灰雾领域，令踏入其中的敌人方向错乱、左右颠倒，极易误伤自家同伴。"},{"名称":"白灵淼·白莲圣母祈福丝绦","品阶":"红","出处":"道诡异仙","类别":"法宝","落点":"生效状态","说明":"洁白无瑕的丝绸腕带，危急关头激发可张开柔韧白莲护盾并瞬间驱散全身负面诅咒与奇毒。"},{"名称":"天陈国太岁培元金丹","品阶":"红","出处":"道诡异仙","类别":"丹药饮食","落点":"魂力等级","说明":"百草中和岁肉精华炼成的赤金宝丹，吞服后壮大五脏气血并直接推动魂力修为稳进一至两级。"},{"名称":"大千录·血骨祭剑篇（改良卷）","品阶":"金","出处":"道诡异仙","类别":"功法","落点":"功法","说明":"化自残为淬骨锋芒的至凶秘典，可临时抽调全身骨骼气血凝成无坚不摧的骨剑虚影破开绝阵。"},{"名称":"修真功法·幻真凝虚气核","品阶":"金","出处":"道诡异仙","类别":"奇物","落点":"天赋能力","说明":"诸葛渊浩然正气与心素之力交融的气核，助魂师将溢出幻象化为半实体分身协战，虚实难辨。"},{"名称":"无生老母白玉净瓶（投影）","品阶":"金","出处":"道诡异仙","类别":"法宝","落点":"行囊","说明":"垂落乳白霞光的羊脂小瓶，倾倒霞光可大范围治愈己方友军重伤并大幅增幅光明与生命魂技。"},{"名称":"脊骨剑外附魂骨（净煞态）","品阶":"金","出处":"道诡异仙","类别":"血脉精粹","落点":"魂骨","说明":"大千录精义凝结的赤白脊椎外附魂骨，赋予反震近战伤害与抽骨化剑绝技，随修为渐次进化。"},{"名称":"心蟠本源·虚实锚定道果（封）","品阶":"彩","出处":"道诡异仙","类别":"奇物","落点":"精神力","说明":"季灾剥离疯魔留下的澄澈道韵结晶，认主后随境解封，可无视同阶精神幻术并短暂虚化免疫物伤。"},{"名称":"白玉京天道拓片·福生玄黄","品阶":"彩","出处":"道诡异仙","类别":"秘卷图纸","落点":"武魂","说明":"镌刻玄黄正统道韵的白玉残简，参悟可洗练武魂本源向神圣天道蜕变，并凝练浩瀚护体罡气。"},{"名称":"教坊司浮香桂花酿","品阶":"白","出处":"大奉打更人","类别":"丹药饮食","落点":"生效状态","说明":"京城教坊司珍藏温甜花酒，饮之舒筋活血、消解旅途烦闷，赠予风雅人士极易拉近关系。"},{"名称":"大奉户部官银银票匣","品阶":"白","出处":"大奉打更人","类别":"器物","落点":"钱包","说明":"盖有户部朱印的官银与宝钞匣，按斗罗当前部折算百三十枚金魂币或等值联邦流通币。"},{"名称":"司天监恒温避暑寒玉佩","品阶":"白","出处":"大奉打更人","类别":"器物","落点":"行囊","说明":"术士铭刻微缩阵纹的青白玉佩，贴身佩戴冬暖夏凉，在火山或沙漠地带可防暑气侵体。"},{"名称":"打更人百炼黑金制式刀","品阶":"白","出处":"大奉打更人","类别":"器物","落点":"行囊","说明":"司天监熔炼乌钢打造的窄刃长刀，刀脊厚重刃口锋锐，导引初阶魂力顺畅且极难卷刃。"},{"名称":"许玲月手制润脉药膳盅","品阶":"白","出处":"大奉打更人","类别":"丹药饮食","落点":"行囊","说明":"以老参灵禽慢炖的温补药膳，食用后半日内体力充沛，微幅加快初阶魂师冥想回魂速度。"},{"名称":"云鹿书院蒙学静心字帖","品阶":"白","出处":"大奉打更人","类别":"秘卷图纸","落点":"精神力","说明":"蕴含微弱浩然书气的楷书字帖，每日临摹一页可磨砺急躁心性，令魂力操控更显细腻平稳。"},{"名称":"打更人铜锣·震魂音","品阶":"黄","出处":"大奉打更人","类别":"法宝","落点":"行囊","说明":"刻有镇邪阵纹的黄铜手锣，灌注魂力重槌敲击可迸发无形音浪，震散敌方蓄力并惊退群兽。"},{"名称":"杨千幻·短距缩地阵纹手稿","品阶":"黄","出处":"大奉打更人","类别":"秘卷图纸","落点":"辅助职业","说明":"刻满张扬批注的术士传送阵图，研习后可制作十米闪现挪移阵盘，极利魂导师拉开身位（后脑勺朝敌需慎）。"},{"名称":"巫神教控灵引魂骨铃","品阶":"黄","出处":"大奉打更人","类别":"器物","落点":"行囊","说明":"打磨圆润的兽骨风铃，摇动可安抚暴躁魂兽情绪，在星斗大森林捕获或契约魂灵时更易成功。"},{"名称":"南疆力蛊刚猛粹血液","品阶":"黄","出处":"大奉打更人","类别":"血脉精粹","落点":"天赋能力","说明":"提纯力蛊本源气血的琥珀药液，炼化后双臂膂力与筋骨密度大涨，重兵器武魂挥击倍添沉猛。"},{"名称":"宋卿·炼金生物构装图谱","品阶":"黄","出处":"大奉打更人","类别":"秘卷图纸","落点":"辅助职业","说明":"司天监炼金疯子的机关兽与义肢联动笔记，在斗罗中可大幅精进傀儡魂导器与机甲关节设计。"},{"名称":"道门天宗太上忘情静心香","品阶":"黄","出处":"大奉打更人","类别":"丹药饮食","落点":"生效状态","说明":"清冷如霜的线香一盒，点燃后百步内情欲杂念尽消，大幅削弱魅惑类武魂粉红瘴气的侵蚀。"},{"名称":"魏渊·沙场兵法布局记忆","品阶":"紫","出处":"大奉打更人","类别":"修行记忆","落点":"精神力","说明":"大奉军神一生统兵谋略与山海关死战智慧，吸收后团战调度、地形借势与破绽捕捉臻至化境。"},{"名称":"南疆暗蛊潜影黑斗篷","品阶":"紫","出处":"大奉打更人","类别":"法宝","落点":"行囊","说明":"融入暗蛊甲壳丝线的夜行披风，贴靠阴影即可遁入半透明潜行态，敏攻魂师斥候潜伏神装。"},{"名称":"佛门金刚不败金漆秘录","品阶":"紫","出处":"大奉打更人","类别":"功法","落点":"功法","说明":"西域佛门护法横练绝学，运功时体表浮现暗金禅光，大幅抵消物理劈砍与毒火侵袭。"},{"名称":"钟璃·替劫草编小偶","品阶":"紫","出处":"大奉打更人","类别":"奇物","落点":"行囊","说明":"五师姐编织的灰扑扑草人，置于行囊可吸纳一次致命暗算或必中控制魂技，化作枯草替劫。"},{"名称":"心蛊灵犀百兽契印","品阶":"紫","出处":"大奉打更人","类别":"奇物","落点":"天赋能力","说明":"温和的心蛊本源灵纹，烙入眉心可与坐骑魂兽或伴生魂灵心意互通，指挥如臂使指增合击默契。"},{"名称":"许七安·胸中一点浩然气","品阶":"红","出处":"大奉打更人","类别":"修行记忆","落点":"生效状态","说明":"前无古人后无来者的绝世剑意与不屈信念烙印，守护弱小或逆境血战时全属性与破防锐气大涨。"},{"名称":"亚圣儒冠（清气护顶）","品阶":"红","出处":"大奉打更人","类别":"法宝","落点":"精神力","说明":"云鹿书院传承的青玉儒冠，戴冠冥想精神力纯度倍增，战时可吐出一字“定”或“退”言出法随。"},{"名称":"洛玉衡·红尘七情剑气丸","品阶":"红","出处":"大奉打更人","类别":"奇物","落点":"行囊","说明":"大奉国师封存喜怒哀惧七情道韵的剑丸，捏碎化漫天绚烂情丝剑雨，乱敌心神兼破强横护罩。"},{"名称":"金丹九品脱胎洗髓丸","品阶":"红","出处":"大奉打更人","类别":"丹药饮食","落点":"魂力等级","说明":"人宗道首以紫金丹炉精炼的宝丹，服后涤荡浑身浊气，直接提升魂力两级并扩宽经脉韧度。"},{"名称":"浮屠宝塔·七宝镇魔微影","品阶":"红","出处":"大奉打更人","类别":"法宝","落点":"领域","说明":"佛门至宝的一缕黄金塔影，祭出化作佛光镇压领域，大幅压制敌群速度与邪暗系魂技威能。"},{"名称":"镇国剑·大奉皇室龙气剑韵","品阶":"金","出处":"大奉打更人","类别":"器物","落点":"行囊","说明":"吞纳万民龙气的青铜古剑仿灵体，在斗罗中对一切邪魂师与凶兽具煌煌帝道压制，锋芒惊世。"},{"名称":"神殊·半步武神不灭气血印","品阶":"金","出处":"大奉打更人","类别":"血脉精粹","落点":"天赋能力","说明":"修罗王神殊温和封存的一滴金色武道真血，融入体魄赋予断骨速合与狂暴近战拳罡，体魄绝伦。"},{"名称":"监正·天命观星白玉盘","品阶":"金","出处":"大奉打更人","类别":"法宝","落点":"辅助职业","说明":"大奉监正手泽留存的星轨罗盘，执盘可屏蔽天机推算、洞察秘境核心机缘并预判战场死劫。"},{"名称":"儒圣刻刀·浩然正气本源（封）","品阶":"彩","出处":"大奉打更人","类别":"器物","落点":"辅助职业","说明":"至圣先师遗留的文道刻刀九封态，既为斗罗无上魂导铭刻神刀，亦可挥洒儒道规则抹消同阶魂技。"},{"名称":"天蛊老人·七绝本命仙芯（幼）","品阶":"彩","出处":"大奉打更人","类别":"奇物","落点":"武魂","说明":"融汇力、心、暗、毒、移、尸、情七脉微缩蛊源，助武魂全面良性进化并赋予多变蛊术天赋。"},{"名称":"九州灵蕴龙脉紫金髓","品阶":"彩","出处":"大奉打更人","类别":"天材地宝","落点":"魂力等级","说明":"大奉九州陆沉重塑时凝结的一缕天地龙髓，服之夯实无瑕双魂核根基并令魂力稳步跃升。"},{"名称":"青茅山翠竹清酒","品阶":"白","出处":"蛊真人","类别":"丹药饮食","落点":"生效状态","说明":"南疆青茅山特产清香竹筒酒，饮后温润脾胃并加快一成低阶冥想回气速度，山野露宿佳酿。"},{"名称":"南疆元石碎块袋","品阶":"白","出处":"蛊真人","类别":"天材地宝","落点":"钱包","说明":"蕴含温和天地真元的灰白石块一袋，按斗罗当前部折算百枚金魂币或直接手握微补魂力。"},{"名称":"月光蛊·一转青辉印","品阶":"白","出处":"蛊真人","类别":"奇物","落点":"天赋能力","说明":"古月山寨标志蛊虫化作的掌心青月印，催动可劈出三尺半月魂力刃，瞬发迅捷堪比百年魂技。"},{"名称":"白豕蛊·一豕增力纹","品阶":"白","出处":"蛊真人","类别":"血脉精粹","落点":"天赋能力","说明":"粉白圆润力道凡蛊凝成的兽纹，融入肌肤永久增添一头成年野猪的纯粹肉身角力。"},{"名称":"饭袋草便携储粮囊","品阶":"白","出处":"蛊真人","类别":"器物","落点":"行囊","说明":"形如碧绿布袋的草系凡蛊器皿，内置数立方米保鲜储食空间，干粮熟肉久放数月仍温热如初。"},{"名称":"酒虫·提纯魂力微酿","品阶":"白","出处":"蛊真人","类别":"奇物","落点":"生效状态","说明":"通体雪白喜食美酒的珍稀一转蛊，寄居丹田可缓慢过滤杂驳魂力，令初阶魂力凝实一筹。"},{"名称":"玉皮蛊·温润护体光","品阶":"黄","出处":"蛊真人","类别":"法宝","落点":"行囊","说明":"二转防御佳蛊，催动后周身肌肤化作温润白玉质感，显著削减刀剑劈砍与火毒灼烧伤害。"},{"名称":"悄步草蛊·无声鞋垫","品阶":"黄","出处":"蛊真人","类别":"器物","落点":"行囊","说明":"草叶编织的灵巧蛊垫，嵌于战靴内可完全消去奔跑落地脚步声，暗夜奇袭与侦察妙品。"},{"名称":"电眼蛊·勘破幻雾瞳","品阶":"黄","出处":"蛊真人","类别":"奇物","落点":"精神力","说明":"三转侦察蛊化作的双瞳电芒，激发时目射微弱雷光，可看穿浓雾伪装与中低阶幻象魂技。"},{"名称":"骨枪蛊·螺旋白骨刺","品阶":"黄","出处":"蛊真人","类别":"器物","落点":"行囊","说明":"白骨山脉特产骨道蛊器，灌注魂力从掌骨猝然射出螺旋骨枪，穿透铁甲盾牌犀利非常。"},{"名称":"人祖传·规矩方圆寓言卷","品阶":"黄","出处":"蛊真人","类别":"秘卷图纸","落点":"精神力","说明":"记载人祖与规矩二蛊周旋的古老兽皮卷，参悟其中智道哲理可涨精神力并助创控场自创技。"},{"名称":"合手必成·炼道控温图","品阶":"黄","出处":"蛊真人","类别":"秘卷图纸","落点":"辅助职业","说明":"北原炼道大师总结的材料融合火候手诀，在斗罗中大幅降低魂导核心组装与炼药炸炉率。"},{"名称":"青铜与生铁舍利蛊（双枚）","品阶":"紫","出处":"蛊真人","类别":"丹药饮食","落点":"魂力等级","说明":"天然凝聚修为精粹的圆球奇蛊，在斗罗中吞服炼化可直接推动魂士至魂宗稳升两级魂力。"},{"名称":"天元宝莲·日产元露株","品阶":"紫","出处":"蛊真人","类别":"天材地宝","落点":"生效状态","说明":"蓝白相间的三转灵莲，养于气海每日自然凝出精纯元露，令日常魂力续航与回复速度暴涨。"},{"名称":"骨肉团圆蛊·同生玉环","品阶":"紫","出处":"蛊真人","类别":"法宝","落点":"行囊","说明":"灰红交织的奇特双子骨环，主副佩戴者心血相连，可将一方所受致命重创平摊并增合击威力。"},{"名称":"移动骨翼外附魂骨（白骨翼）","品阶":"紫","出处":"蛊真人","类别":"血脉精粹","落点":"魂骨","说明":"黑骨翼蛊与斗罗法则融合衍生的背部外附骨，展开惨白骨翼赋予滑翔腾空与骨羽攒射技。"},{"名称":"智道叠念草·百思印","品阶":"紫","出处":"蛊真人","类别":"奇物","落点":"精神力","说明":"识海生出百缕清凉智念，助魂导师一心多用同步操控多件定装魂导炮，计算弹道毫厘不爽。"},{"名称":"兽力胎衣·拟态千年魂灵印","品阶":"紫","出处":"蛊真人","类别":"奇物","落点":"魂环","说明":"封存百兽王刚猛战魂的琥珀蛊衣，在斗罗达瓶颈时可融为强攻系千年魂环或护主兽魂灵。"},{"名称":"方源·五百年魔道搏杀记忆","品阶":"红","出处":"蛊真人","类别":"修行记忆","落点":"功法","说明":"剥离私念仅留冷酷算计、飞行大师级腾挪与生死搏杀经验的记忆晶，绝境求生与心理战无懈可击。"},{"名称":"定仙游·翡翠蝴蝶挪移印","品阶":"红","出处":"蛊真人","类别":"奇物","落点":"天赋能力","说明":"通体碧绿如翡翠的六转空间奇印，脑海清晰构想曾亲身踏足之地，三息蓄力即可跨百里挪移脱险。"},{"名称":"态度蛊·无瑕伪装假面","品阶":"红","出处":"蛊真人","类别":"法宝","落点":"行囊","说明":"薄若蝉翼的心形半面具，佩戴后散发赤诚善意伪装，连封号斗罗神念探查亦难辨敌我真伪。"},{"名称":"白银黄金舍利凝晶","品阶":"红","出处":"蛊真人","类别":"丹药饮食","落点":"魂力等级","说明":"四五转舍利蛊合炼的璀璨晶丸，中阶至高阶魂师服之稳固魂核雏形并直接跃升魂力一至两级。"},{"名称":"荡魂山·胆识石髓匣","品阶":"红","出处":"蛊真人","类别":"天材地宝","落点":"精神力","说明":"荡魂山粉色奇石中孕育的壮魂宝髓三枚，捏碎吸收直接壮大灵魂本源，令精神之海阔张一圈。"},{"名称":"逆流护身印·反伤玄衣","品阶":"金","出处":"蛊真人","类别":"功法","落点":"功法","说明":"效仿逆流河道韵创出的绝世防御秘技，周身流淌洁白水光，将同阶对手轰来的四成攻击原路奉还。"},{"名称":"春秋蝉·一缕光阴蜕壳","品阶":"金","出处":"蛊真人","类别":"奇物","落点":"行囊","说明":"光阴长河冲刷过的枯黄蝉蜕，危局激发可令周身十丈时光流速凝滞一息，助持者绝地反杀或避死。"},{"名称":"智慧蛊·九转微缩灵光种","品阶":"金","出处":"蛊真人","类别":"奇物","落点":"辅助职业","说明":"温和剥离折寿代价的一缕七彩智慧光晕，沐浴光晕推演自创魂技、斗铠核心与破局之策如有神助。"},{"名称":"万我杀招·虚实力道领域","品阶":"金","出处":"蛊真人","类别":"功法","落点":"领域","说明":"力道与奴道融合的巅峰战域，展开后凝聚数十道自身气血虚影围殴强敌，重拳叠浪破尽坚甲。"},{"名称":"至尊仙胎·混元无垢道晶（封）","品阶":"彩","出处":"蛊真人","类别":"血脉精粹","落点":"武魂","说明":"道痕互不排斥的无上体质结晶，认主后消除多武魂或多属性冲突，令武魂潜质随境向极致蜕变。"},{"名称":"宿命蛊·破网自由残丝","品阶":"彩","出处":"蛊真人","类别":"奇物","落点":"天赋能力","说明":"红莲与方源斩碎宿命留下的璀璨银白断丝，融入灵魂彻底免疫必中锁定技与因果咒杀，潜力无垠。"},{"名称":"少林秘制小还膏贴","品阶":"白","出处":"一世之尊","类别":"丹药饮食","落点":"行囊","说明":"少林药局熬制的黑褐活血膏药五贴，外敷跌打扭伤与刀剑浅创可半日消肿止痛，初阶历练常备。"},{"名称":"六道轮回善功折算玉符","品阶":"白","出处":"一世之尊","类别":"奇物","落点":"钱包","说明":"六道轮回之主散落的乳白善功碎符，在斗罗世界自动折算百四十枚金魂币或等值联邦币。"},{"名称":"塞外大晋羊皮马奶烈酒","品阶":"白","出处":"一世之尊","类别":"丹药饮食","落点":"生效状态","说明":"草原牧民发酵的醇厚烈性奶酒，极北雪原历练饮上一口顿觉丹田火热，抗寒耐力小幅提升。"},{"名称":"江东百炼雁翎单刀","品阶":"白","出处":"一世之尊","类别":"器物","落点":"行囊","说明":"名匠反复折叠锻打的轻捷腰刀，刀身重心匀称且韧性极佳，适合初阶器武魂或敏攻魂师防身。"},{"名称":"清心普善安魂曲谱","品阶":"白","出处":"一世之尊","类别":"秘卷图纸","落点":"辅助职业","说明":"温和平正的古琴箫曲乐谱，吹弹聆听可抚平队友修炼焦躁并加快精神疲惫恢复，全阶段皆宜。"},{"名称":"公输家精铜望远镜筒","品阶":"白","出处":"一世之尊","类别":"器物","落点":"行囊","说明":"镶嵌打磨水晶镜片的折叠铜筒，登高远眺可清晰观察五里外魂兽习性与敌营岗哨布防。"},{"名称":"金钟罩（前五关横练卷）","品阶":"黄","出处":"一世之尊","类别":"功法","落点":"功法","说明":"少林护体硬功秘籍，配合魂力鼓荡周身皮膜，体表隐现金漆钟影，硬抗同阶拳脚刀剑不伤分毫。"},{"名称":"牛魔大力拳真意桩图","品阶":"黄","出处":"一世之尊","类别":"功法","落点":"功法","说明":"上古妖圣筑基拳架，站桩行拳如蛮牛犁地，锤炼筋骨大筋，令近战出拳自带沉雄破甲震劲。"},{"名称":"落红尘·吹毛断发短剑","品阶":"黄","出处":"一世之尊","类别":"器物","落点":"行囊","说明":"剑身如一泓秋水的精致利器短剑，藏于袖中拔剑无声，锋锐度堪比斗罗千锻有灵级极品暗兵。"},{"名称":"天聪丸与明目丹合匣","品阶":"黄","出处":"一世之尊","类别":"丹药饮食","落点":"天赋能力","说明":"开窍辅修灵丸各一枚，服后打通耳目细微经络，显著增强听风辨位与夜间微光视物本领。"},{"名称":"千面魔君易容人皮面具","品阶":"黄","出处":"一世之尊","类别":"器物","落点":"行囊","说明":"天蚕丝与灵胶糅制的轻薄面具，贴脸浑若天成且透气自然，潜入拍卖场或敌国都城毫无破绽。"},{"名称":"顾小桑·罗教虚空步留影","品阶":"黄","出处":"一世之尊","类别":"修行记忆","落点":"功法","说明":"白莲圣女灵动狡黠的步法残影记忆，融入身法后宛如踏莲凌波，闪避锁定的直刺魂技游刃有余。"},{"名称":"阿难破戒刀法·断业初篇","品阶":"紫","出处":"一世之尊","类别":"功法","落点":"功法","说明":"佛门弃徒惊世快刀前两式，出刀自带禅意悲鸣乱敌心防，刀光如电专寻魂技衔接旧力已尽之隙。"},{"名称":"天帝玉册·内景冥想篇","品阶":"紫","出处":"一世之尊","类别":"秘卷图纸","落点":"精神力","说明":"紫微星主正统筑基导引篇，在斗罗中化作顶级中正冥想法，凝练魂核与壮大识海效率提升三成。"},{"名称":"八九玄功·肉身九转筑基卷","品阶":"紫","出处":"一世之尊","类别":"功法","落点":"天赋能力","说明":"阐教护教神功初卷，淬炼五脏骨髓生机勃勃，大幅拓宽越年限吸收魂环的肉身承压并能缩骨敛息。"},{"名称":"天之伤·雷痕古刀胚","品阶":"紫","出处":"一世之尊","类别":"器物","落点":"行囊","说明":"饱饮天雷精气铸就的暗紫长刀，挥斩间引动天威雷弧麻痹强敌，雷属性魂师执之如虎添翼。"},{"名称":"苏孟·狂刀少年锐气印","品阶":"紫","出处":"一世之尊","类别":"修行记忆","落点":"生效状态","说明":"外景宗师拔刀争锋的一往无前战意记忆，面对魂力高于自身半阶的强敌时丝毫不怯且暴击率大增。"},{"名称":"白泽妖圣博闻灵血滴","品阶":"紫","出处":"一世之尊","类别":"血脉精粹","落点":"辅助职业","说明":"瑞兽白泽稀释后的一滴通灵宝血，吸收后过目不忘并能敏锐辨析陌生魂兽年限弱点与药草毒性。"},{"名称":"如来神掌·迎佛西天掌印","品阶":"红","出处":"一世之尊","类别":"功法","落点":"功法","说明":"佛门至高神掌第一式真意，凌空拍出煌煌金色万字巨掌，光明神圣威压重创同阶强敌与邪魂师。"},{"名称":"元始九印·翻天印纹章","品阶":"红","出处":"一世之尊","类别":"奇物","落点":"天赋能力","说明":"玉虚宫镇教手印凝成的混沌玄纹，融入右掌魂骨或双掌，砸落时挟山岳崩摧之势粉碎护体魂技。"},{"名称":"东皇钟·一缕混沌镇域音","品阶":"红","出处":"一世之尊","类别":"法宝","落点":"领域","说明":"太古天帝至宝残存的古铜小钟影，祭出钟鸣荡开时空凝滞领域，大幅压制敌群飞行与瞬移魂技。"},{"名称":"九转玄功培元紫金丹","品阶":"红","出处":"一世之尊","类别":"丹药饮食","落点":"魂力等级","说明":"兜率宫丹方简炼的培元宝丹，服之固本洗髓、凝练气血烘炉，令魂力修为稳步晋升两级。"},{"名称":"孟奇·诸果之因布局记忆","品阶":"金","出处":"一世之尊","类别":"修行记忆","落点":"精神力","说明":"元始天尊落子无悔的因果推演与战局把控智慧，大幅拔高精神境界，令敌方每步应对皆入己方算中。"},{"名称":"截天七剑·一线生机剑丸","品阶":"金","出处":"一世之尊","类别":"法宝","落点":"行囊","说明":"灵宝天尊剑道精髓凝成的青萍剑丸，绝境催动可于必死杀局中硬生生劈开一条破阵逃生或反击通道。"},{"名称":"菩提古树·清净证道金叶","品阶":"金","出处":"一世之尊","类别":"天材地宝","落点":"武魂","说明":"净土古树飘落的一片金色脉络树叶，贴眉心闭关可洗尽武魂暗伤杂质，助顶级武魂向极致品质跃迁。"},{"名称":"元始金章·无极开天页（封）","品阶":"彩","出处":"一世之尊","类别":"功法","落点":"功法","说明":"诸天至高总纲开篇一缕道纹，认主随修为解封，可包容转化万般属性魂力并赋予开天辟地自创绝技。"},{"名称":"凤凰不灭妖圣源血（九封）","品阶":"彩","出处":"一世之尊","类别":"血脉精粹","落点":"魂骨","说明":"上古妖皇涅槃真血九封微滴，融合后化作涅槃火翼外附魂骨或提纯火禽血脉，濒死可浴火重塑伤躯。"},{"名称":"诛仙四剑·杀阵微缩阵图","品阶":"彩","出处":"一世之尊","类别":"秘卷图纸","落点":"领域","说明":"非铜非铁四柄凶剑演化的绝世剑域阵图，展开化作四门戮魂剑域，同阶群敌入阵如陷修罗泥沼。"},{"名称":"大墟青牛醇厚灵乳","品阶":"白","出处":"牧神记","类别":"丹药饮食","落点":"行囊","说明":"残老村青牛产出的温热雪白灵奶一壶，初阶少年魂师饮之壮骨长力、滋养气血，口感甘甜。"},{"名称":"延康大康龙币钱囊","品阶":"白","出处":"牧神记","类别":"器物","落点":"钱包","说明":"延康国铸造的紫铜赤金龙纹钱币一囊，按斗罗当前部自动折算百十枚金魂币或等值联邦币。"},{"名称":"残老村驱暗兽油骨灯","品阶":"白","出处":"牧神记","类别":"器物","落点":"行囊","说明":"大墟石像意蕴加持的兽脂小灯，夜间点燃暖黄灯火可驱散十丈内低阶毒虫与噬魂蝙蝠。"},{"名称":"药师百毒辟瘴香包","品阶":"白","出处":"牧神记","类别":"丹药饮食","落点":"生效状态","说明":"残老村药师以数十种毒草以毒攻毒配制的锦囊，佩于腰间可免疫寻常蚊虫叮咬与沼泽腐毒。"},{"名称":"哑巴铁匠百锻玄铁刀胚","品阶":"白","出处":"牧神记","类别":"天材地宝","落点":"行囊","说明":"哑巴千锤百炼去除杂质的乌亮铁锭，质地紧密纯正，乃锻造师练手冲千锻或打制重刀的良材。"},{"名称":"太学院算学几何手札","品阶":"白","出处":"牧神记","类别":"秘卷图纸","落点":"辅助职业","说明":"延康变法基础算经残卷，研读可理顺空间角度与能量配比逻辑，微幅提升魂导核心铭刻精度。"},{"名称":"屠夫·杀猪刀法上半身篇","品阶":"黄","出处":"牧神记","类别":"功法","落点":"功法","说明":"狂放霸烈的快刀武技如星河倾泻，舍弃繁琐防守倾力猛劈，近战强攻压迫感十足。"},{"名称":"马爷·大雷音八式拳谱","品阶":"黄","出处":"牧神记","类别":"功法","落点":"功法","说明":"大雷音寺弃徒刚猛拳法，拳出如春雷炸响，魂力凝作雷音暗劲穿透护甲震伤敌方筋脉。"},{"名称":"瘸子·偷天换日疾行靴","品阶":"黄","出处":"牧神记","类别":"器物","落点":"行囊","说明":"缝有风系异兽筋络的轻便布靴，注入魂力双腿摆动残影连连，短途爆发逃逸与探囊取物极快。"},{"名称":"瞎子·听风竹杖与心眼诀","品阶":"黄","出处":"牧神记","类别":"修行记忆","落点":"精神力","说明":"枪神瞎子闭目练心的感知法门配青竹杖，提升精神感知盲区洞察力，致盲或黑夜环境中战力不减。"},{"名称":"司婆婆·天魔银针造化录","品阶":"黄","出处":"牧神记","类别":"秘卷图纸","落点":"辅助职业","说明":"记载飞针引线缝合伤口与裁剪兽皮宝衣的巧技，战后可急速缝合外伤止血并自制轻型护甲。"},{"名称":"龙麒麟嗜睡赤火灵丹囊","品阶":"黄","出处":"牧神记","类别":"丹药饮食","落点":"行囊","说明":"秦牧哄喂龙胖子的香脆火属性饲灵丸十粒，火系魂师含服微补魂力，投喂火系魂兽魂灵大增亲密度。"},{"名称":"霸体三丹功·导引总纲","品阶":"紫","出处":"牧神记","类别":"功法","落点":"功法","说明":"村长编织善意谎言却练出真奇迹的潜力内功，全面均衡打磨气血、魂力与精神三宝，根基浑厚无匹。"},{"名称":"少保剑·八千流竹剑囊","品阶":"紫","出处":"牧神记","类别":"法宝","落点":"行囊","说明":"延康国师体系改良的组合飞剑匣，内置百枚细小精钢子剑，御剑分化剑鱼洪流切割破阵。"},{"名称":"聋子·画道水墨困兽图","品阶":"紫","出处":"牧神记","类别":"奇物","落点":"行囊","说明":"画圣聋子挥毫泼墨的山水卷轴，迎风抖开可将一名同阶对手或万年魂兽卷入水墨幻阵困锁五息。"},{"名称":"赤明神子三头六臂神藏印","品阶":"紫","出处":"牧神记","类别":"血脉精粹","落点":"天赋能力","说明":"赤明时代观想肉身潜能的气血战印，激发时背后凝聚两对虚幻魂力巨臂协同挥拳格挡，近战凶悍。"},{"名称":"延康灵能对迁微缩阵盘","品阶":"紫","出处":"牧神记","类别":"秘卷图纸","落点":"辅助职业","说明":"变法科技与阵纹结合的双子空间圆盘，提前布置子盘后可在十里内实现物资或单人应急对向传送。"},{"名称":"开皇·无忧乡一剑破万法剑意","品阶":"红","出处":"牧神记","类别":"修行记忆","落点":"功法","说明":"秦业横推一个时代的剑道革新感悟，助剑系或器武魂魂师看穿敌方魂技结构节点，一剑直刺破绽。"},{"名称":"造物主太初原石眉心晶","品阶":"红","出处":"牧神记","类别":"天材地宝","落点":"精神力","说明":"太古造物主观想万物所用的赤红神石碎块，镶嵌额前大幅增幅精神力点数并可将精神力具象化凝物。"},{"名称":"九狱台·道心锤炼黑煞域","品阶":"红","出处":"牧神记","类别":"奇物","落点":"领域","说明":"十天尊之一创立的磨心煞域雏形，展开黑煞藤蔓领域拷问敌方道心恐惧，削弱敌群两成攻防并壮己势。"},{"名称":"朱雀古神南明离火羽髓","品阶":"红","出处":"牧神记","类别":"丹药饮食","落点":"魂力等级","说明":"蕴含神火生机的赤金髓液，炼化后淬炼五脏心火，直接提升魂力两级并大幅增强火焰抗性。"},{"名称":"幽都土伯牛角镇魂契","品阶":"红","出处":"牧神记","类别":"奇物","落点":"生效状态","说明":"熔岩缠绕的微缩土伯弯角护符，守护灵魂不受搜魂夺舍与亡灵诅咒侵害，违约背叛者必遭业火反灼。"},{"名称":"琉璃青天幢·二十八重宝影","品阶":"金","出处":"牧神记","类别":"法宝","落点":"行囊","说明":"天下第一至宝的微缩华盖投影，撑开二十八重琉璃宝光层层叠防并增幅友军全属性，攻守兼备。"},{"名称":"屠夫·斩神玄刀天刀韵","品阶":"金","出处":"牧神记","类别":"修行记忆","落点":"功法","说明":"腰腹与上下半身合璧的无上刀道神韵，化作绝世自创刀技，刀光切开空间壁垒，同阶无物不斩。"},{"名称":"天公眉心白光裁决竖瞳印","品阶":"金","出处":"牧神记","类别":"血脉精粹","落点":"天赋能力","说明":"玄都天公一缕纯净天道神光烙印，融入头部魂骨或眉心，赋予洞察秋毫与炽白光束裁决天赋。"},{"名称":"太帝神识虚空烙印魂骨（头）","品阶":"金","出处":"牧神记","类别":"血脉精粹","落点":"魂骨","说明":"净化太帝邪念凝成的晶莹精神头骨，大涨精神力点数并附神识太初虚空风暴控场魂骨技。"},{"名称":"秦牧·混沌归墟道果种（九封）","品阶":"彩","出处":"牧神记","类别":"奇物","落点":"天赋能力","说明":"融合弥罗宫混沌与归墟生灭的本源道种，随境解封吞化敌方溢散魂力反哺己身，助凝完美魂核。"},{"名称":"太初古矿·五太先天神石芯","品阶":"彩","出处":"牧神记","类别":"天材地宝","落点":"武魂","说明":"宇宙开辟之初凝结的五色源石之心，洗礼武魂令其打破先天品质桎梏，向至高神兽或神器武魂进化。"},{"名称":"三千院红油火锅汤料盅","品阶":"白","出处":"大道朝天","类别":"丹药饮食","落点":"生效状态","说明":"井九与赵腊月偏爱的麻辣灵椒牛油底料，涮煮魂兽肉片鲜香入魂，迅速驱散风雪湿寒与疲乏。"},{"名称":"朝天大陆下品仙石碎袋","品阶":"白","出处":"大道朝天","类别":"天材地宝","落点":"钱包","说明":"温润泛光的灵气碎石一袋，按斗罗当前部自动折算百二十枚金魂币或等值斗罗联邦币。"},{"名称":"青山洗剑溪清冽晨露","品阶":"白","出处":"大道朝天","类别":"奇物","落点":"行囊","说明":"青山宗洗剑溪畔采集的清冷露水一瓶，擦拭刀剑器武魂或金属兵刃可除锈去污并微增一分锋芒。"},{"名称":"两忘峰青竹试炼剑","品阶":"白","出处":"大道朝天","类别":"器物","落点":"行囊","说明":"剑峰老竹削制的坚韧竹剑，柔中带刚不易伤及同门性命，初阶剑魂师磨炼基础剑招绝佳。"},{"名称":"一茅斋狼毫静心抄书笔","品阶":"白","出处":"大道朝天","类别":"器物","落点":"辅助职业","说明":"书生修行圣地一茅斋制式毛笔，蘸墨绘制低阶符箓或魂导设计草图时笔锋稳健不断墨。"},{"名称":"梅园寒腊醒神花瓣囊","品阶":"白","出处":"大道朝天","类别":"丹药饮食","落点":"行囊","说明":"神末峰旧梅园收集的干梅花瓣，泡茶或嗅闻可驱散熬夜研习的困意，保持头脑清冷理智。"},{"名称":"顾清·棋盘推演守山谱","品阶":"黄","出处":"大道朝天","类别":"秘卷图纸","落点":"辅助职业","说明":"神末峰大弟子整理的大阵守御与资源统筹心得，研读可提升宗门驻地防护阵纹布置与团战防守效率。"},{"名称":"柳词·两忘峰铁拳剑劲","品阶":"黄","出处":"大道朝天","类别":"功法","落点":"功法","说明":"青山掌门将剑意融入双拳的霸道近战法门，纵使兵刃脱手亦能以肉掌劈出凌厉破甲剑风。"},{"名称":"水月庵净水避波青珠","品阶":"黄","出处":"大道朝天","类别":"法宝","落点":"行囊","说明":"海畔尼庵温养的圆润青珠，含于口中入深海或暗河可分开三尺水流自由呼吸半个时辰。"},{"名称":"南忘·布阵紫铜铁算盘","品阶":"黄","出处":"大道朝天","类别":"器物","落点":"行囊","说明":"昔来峰峰主拨弄阵基的沉重铜算盘，既可辅助快速测算魂导法阵回路，近战砸人亦算珠飞溅如暗器。"},{"名称":"云台宗轻便御风窄剑舟","品阶":"黄","出处":"大道朝天","类别":"器物","落点":"行囊","说明":"形如柳叶的木质镶铁飞舟，注入魂力可离地三丈低空平飞代步，比徒步赶路节省五成体力。"},{"名称":"赵腊月·孤峰不折剑心印","品阶":"黄","出处":"大道朝天","类别":"修行记忆","落点":"精神力","说明":"神末峰女剑神清冷纯粹的求道意志，凝实精神之海锋芒，令自身出招果决干脆绝不拖泥带水。"},{"名称":"井九·手腕一缕红线剑丝","品阶":"紫","出处":"大道朝天","类别":"法宝","落点":"行囊","说明":"细若游丝却锋锐无俦的赤红剑线，缠于腕间悄无声息，二十步内弹指切割坚硬藤蔓与魂力护盾。"},{"名称":"弗思剑·千里流光剑影","品阶":"紫","出处":"大道朝天","类别":"器物","落点":"行囊","说明":"通体晶莹的灵性飞剑仿品，危机时无需主人口令便会自主跃出护主格挡暗箭，灵动异常。"},{"名称":"柳十岁·布衣金身铁骨髓","品阶":"紫","出处":"大道朝天","类别":"血脉精粹","落点":"天赋能力","说明":"历经井底暗无天日磨砺与荒原苦修的纯粹体魄精粹，大幅夯实肉身抗击打力与气血绵长度。"},{"名称":"冥部幽冥鬼火敛息牌","品阶":"紫","出处":"大道朝天","类别":"奇物","落点":"生效状态","说明":"冥师炼制的苍白骨牌，激发后体表温度与心跳降至冰点如死物，完美瞒过魂兽热感与生命探测。"},{"名称":"中州派皇室清露破境丸","品阶":"紫","出处":"大道朝天","类别":"丹药饮食","落点":"魂力等级","说明":"云梦山灵药精炼的澄澈丹丸，服之如沐朝露洗涤经脉滞涩，助魂尊至魂帝稳升一级魂力。"},{"名称":"雪国女皇·极北冰魄本源晶","品阶":"红","出处":"大道朝天","类别":"天材地宝","落点":"武魂","说明":"朝天大陆生命禁区极寒皇者遗落的一粒冰晶，助冰寒系武魂大幅提纯向极致之冰进化，冻彻心扉。"},{"名称":"景阳真人·无垠剑丸胚","品阶":"红","出处":"大道朝天","类别":"法宝","落点":"行囊","说明":"银白光滑如水银珠的剑丸雏形，温养于丹田可随心意化作长剑、剑盾或漫天细剑雨破敌。"},{"名称":"西海剑神·海天一色剑域帖","品阶":"红","出处":"大道朝天","类别":"奇物","落点":"领域","说明":"封存西海怒涛与苍穹剑势的残帖，激发张开蔚蓝剑气领域，领域内剑速倍增且如潮水连绵不绝。"},{"名称":"神末峰无字剑碑参悟魂环印","品阶":"红","出处":"大道朝天","类别":"奇物","落点":"魂环","说明":"凝聚青山历代剑修遗韵的无形剑气环印，令主角一枚既有魂环年限提升一万两千年并附锋锐特性。"},{"名称":"果成寺大日禅定金莲座（仿）","品阶":"红","出处":"大道朝天","类别":"器物","落点":"行囊","说明":"佛宗高僧坐关蒲团仿品，盘坐其上冥想可隔绝一切心魔外邪干扰，魂力与精神力同步高速回复。"},{"名称":"井九·看破生死懒散道心","品阶":"金","出处":"大道朝天","类别":"修行记忆","落点":"精神力","说明":"大道朝天万物寂然的至高心境体悟，精神之海澄澈如冰镜，无视同阶威压震慑并大幅加快剑理领悟。"},{"名称":"承天剑·青山镇岳巨剑影","品阶":"金","出处":"大道朝天","类别":"法宝","落点":"行囊","说明":"青山宗护山至宝承天巨剑的一缕煌煌剑魄，危局召唤百丈巨剑虚影从天镇落，粉碎敌阵防御。"},{"名称":"阴三·冥皇引魂长明青灯","品阶":"金","出处":"大道朝天","类别":"奇物","落点":"生效状态","说明":"燃烧幽绿冷焰的古老铜灯，灯火不灭则持者神魂不散，重伤濒死时可锁住最后生机稳退百里。"},{"名称":"万物一剑·宇宙锋芒本源（封）","品阶":"彩","出处":"大道朝天","类别":"功法","落点":"功法","说明":"井九飞升星海后化万物为剑的至高剑诀种子，草木光线魂力皆可成剑，随主角修为逐层解封。"},{"名称":"朝天火种·恒星聚变灵核","品阶":"彩","出处":"大道朝天","类别":"奇物","落点":"辅助职业","说明":"远古人类文明遗留的微观恒星能量源核，认主融入魂核或魂导中枢，提供近乎无穷的纯净光热魂力。"},{"名称":"米特尔紫金储值卡袋","品阶":"白","出处":"斗破苍穹","类别":"器物","落点":"钱包","说明":"加玛帝国米特尔拍卖行贵宾金币袋，按斗罗当前部折算百三十枚金魂币或等值联邦币。"},{"名称":"药老配方凝血散（一盒）","品阶":"白","出处":"斗破苍穹","类别":"丹药饮食","落点":"行囊","说明":"乌坦城热销的一品外伤灵药粉，撒于撕裂刀口三息止血生肌，初阶魂师猎兽常备救命药。"},{"名称":"吹火掌与吸掌合订谱","品阶":"白","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"萧家实用玄阶低级掌法，一推一拉形成气压旋风牵扯敌方重心，近身缠斗与控距颇为巧妙。"},{"名称":"清凉冰心丹（双枚瓶）","品阶":"白","出处":"斗破苍穹","类别":"丹药饮食","落点":"生效状态","说明":"散发淡雅寒香的二品静心丹，含服可压制邪火燥气与怒火攻心，令冥想与控火稳如磐石。"},{"名称":"魔兽山脉伴生火炎石","品阶":"白","出处":"斗破苍穹","类别":"天材地宝","落点":"辅助职业","说明":"赤红温热的天然火属性矿石，置于熔炉可恒定提升锻造炉温一成，亦可供火系魂师暖手温脉。"},{"名称":"炼药师灵魂感知测魂珠","品阶":"白","出处":"斗破苍穹","类别":"器物","落点":"行囊","说明":"炼药师公会测试灵魂强度的灰白水晶球，手抚球面即可精准量化自身当前精神力细微进境。"},{"名称":"骨白纳戒（低阶空间戒）","品阶":"黄","出处":"斗破苍穹","类别":"器物","落点":"行囊","说明":"嵌有纳石的古朴森白骨戒，在斗罗中化作八立方米隐蔽指环储物魂导器，意念存取迅捷无声。"},{"名称":"八极崩·八重暗劲拳谱","品阶":"黄","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"贴身短打玄阶高级斗技，拳劲内蕴八重层叠暗劲，练至大成透甲碎骨，爆发力堪比高阶万年魂技。"},{"名称":"紫云雕双翼飞行卷轴","品阶":"黄","出处":"斗破苍穹","类别":"奇物","落点":"天赋能力","说明":"黑紫雕翼炼制的飞行斗技卷轴，融入背部经络后灌注魂力可凝出紫黑羽翼滑翔低飞，弥补无翼短板。"},{"名称":"伴生紫晶源（玉瓶装）","品阶":"黄","出处":"斗破苍穹","类别":"天材地宝","落点":"魂力等级","说明":"紫晶翼狮王巢穴伴生的浓郁紫浆，温和服食可助低中阶魂师稳升一级魂力并令兽武魂体表泛紫晶护膜。"},{"名称":"狮虎碎金吟·音波斗技卷","品阶":"黄","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"狮虎齐啸的刚猛声波绝学，张口吐出金红音浪震慑群敌耳膜与识海，打断围攻合击奇效显著。"},{"名称":"三纹青灵丹（完美丹纹）","品阶":"黄","出处":"斗破苍穹","类别":"丹药饮食","落点":"魂力等级","说明":"环绕青白三色丹纹的四品破境良药，助大魂师至魂宗无视滞涩顺畅提升一级魂力，毫无丹毒隐患。"},{"名称":"焰分噬浪尺·地阶尺诀","品阶":"紫","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"劈山断浪的地阶低级重兵绝技，灌注魂力一尺劈出滔天火浪刀罡，正面强攻破坏力极其狂暴。"},{"名称":"三千雷动·风雷残影步","品阶":"紫","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"风雷阁镇阁身法秘典，脚踏雷弧瞬息拉出原地雷霆残影诱敌，本体鬼魅切入死角，敏攻神技。"},{"名称":"药尘·八品炼药控火记忆","品阶":"紫","出处":"斗破苍穹","类别":"修行记忆","落点":"辅助职业","说明":"药尊者毕生药理辨识与灵魂控火精微手法，大涨精神力微操精度，令斗罗炼丹与提纯金属造诣突飞猛进。"},{"名称":"黑魔鼎·万兽沉纹药炉","品阶":"紫","出处":"斗破苍穹","类别":"法宝","落点":"行囊","说明":"药鼎榜留名的漆黑重鼎，鼎壁万兽浮雕锁温聚灵，炼制高阶仙草灵丹或熔铸魂导金属成率大增。"},{"名称":"海心焰·深蓝瀚海子火苗","品阶":"紫","出处":"斗破苍穹","类别":"天材地宝","落点":"武魂","说明":"异火榜第十五海心焰分出的一缕柔和蓝火，水火相济可融于水或火武魂，令水浪带灼烧或火焰如海绵延。"},{"名称":"六品皇极丹与破障丹双匣","品阶":"紫","出处":"斗破苍穹","类别":"丹药饮食","落点":"魂力等级","说明":"中州世家渴求的两枚高品灵丹，服后洗涤经脉暗垢，直接提升魂王至魂圣一级至两级魂力。"},{"名称":"青莲地心火·本源火种","品阶":"红","出处":"斗破苍穹","类别":"天材地宝","落点":"武魂","说明":"地底岩浆孕育千年的碧青莲花火种，炼化后火武魂蜕变为大地青莲真火，一怒引动熔岩喷薄控场。"},{"名称":"陨落心炎·无形淬魂火苗","品阶":"红","出处":"斗破苍穹","类别":"奇物","落点":"生效状态","说明":"号称修炼作弊器的透明心火幼苗，盘踞气海日夜自动灼烧提纯魂力，令平日冥想修炼效率长久提升四成。"},{"名称":"天火三玄变·全三变秘卷","品阶":"红","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"焚炎谷镇谷增幅秘法，引体内火焰能量激荡经脉，短时令全属性与魂力爆发节节攀升，越小阶强战利器。"},{"名称":"天妖凰远古双翼外附魂骨","品阶":"红","出处":"斗破苍穹","类别":"血脉精粹","落点":"魂骨","说明":"远古天妖凰翼骨经斗罗法则转化而成的绚丽双翼外附骨，赋予极速振翼音爆与妖凰天啸血脉技。"},{"名称":"七品阴阳玄龙丹","品阶":"红","出处":"斗破苍穹","类别":"丹药饮食","落点":"生效状态","说明":"双龙魔核炼就的破后而立宝丹，赋予一次重伤濒死时潜能爆发涅槃愈合之机，并增强龙族气血亲和。"},{"名称":"骨灵冷火·极寒森白源火","品阶":"金","出处":"斗破苍穹","类别":"天材地宝","落点":"武魂","说明":"极寒与极热百年交融诞生的异火榜第十一奇火，令武魂兼具极致冰冻与焚魂双重特性，诡异莫测。"},{"名称":"佛怒火莲·双火融爆手印","品阶":"金","出处":"斗破苍穹","类别":"修行记忆","落点":"功法","说明":"萧炎独创将不同属性狂暴能量强行压缩成精致火莲的毁灭绝技，炸开时毁天灭地，重创同阶巅峰强敌。"},{"名称":"太虚古龙皇族紫金源血","品阶":"金","出处":"斗破苍穹","类别":"血脉精粹","落点":"天赋能力","说明":"魔兽界霸主紫妍一脉的纯正皇室龙血，炼化后体魄堪比十万年纯血幼龙并觉醒撕裂虚空穿梭天赋。"},{"名称":"帝印决·五印叠浪古卷","品阶":"金","出处":"斗破苍穹","类别":"功法","落点":"功法","说明":"远古古族天阶斗技，开山、翻海、覆地、湮天、古帝五印合一，金色手印层层叠加粉碎一切同阶防御。"},{"名称":"净莲妖火·梦魇净世火种（封）","品阶":"彩","出处":"斗破苍穹","类别":"奇物","落点":"领域","说明":"异火榜第三乳白粉红莲火九封本源，展开净世火域净化万般邪祟负面并构筑梦魇轮回，随修为渐解。"},{"名称":"陀舍古帝·本源帝气玉简（封）","品阶":"彩","出处":"斗破苍穹","类别":"奇物","落点":"精神力","说明":"古帝洞府遗留的一缕温和源气玉简，滋养识海与魂核生生不息，令全阶段突破小境水到渠成毫无滞碍。"},{"名称":"青阳镇赤参淬体药汤","品阶":"白","出处":"武动乾坤","类别":"丹药饮食","落点":"行囊","说明":"林家后山赤参熬煮的滚烫淬体浓汤三盅，初阶魂师拳脚苦练后饮用可速消青紫瘀伤并壮实皮膜。"},{"名称":"纯元丹交易锦囊（折算）","品阶":"白","出处":"武动乾坤","类别":"丹药饮食","落点":"钱包","说明":"大炎王朝流通的精纯元力白丸一袋，在斗罗世界自动折算百三十枚金魂币或留作应急微补魂力。"},{"名称":"通背拳·九响透劲拳谱","品阶":"白","出处":"武动乾坤","类别":"功法","落点":"功法","说明":"精妙基础发力拳法，筋骨齐鸣脆响九声，无需催动魂环即可令普通一拳打出倍增穿透力道。"},{"名称":"铁木庄凝血生肌铁木膏","品阶":"白","出处":"武动乾坤","类别":"丹药饮食","落点":"行囊","说明":"铁木树汁调制的清凉黑绿药膏，涂抹训练擦伤与灼伤可清火镇痛且愈后不留疤痕。"},{"名称":"符师公会泥丸启灵符","品阶":"白","出处":"武动乾坤","类别":"奇物","落点":"精神力","说明":"镌刻温和精神印记的淡银纸符，贴于眉心冥想三日可微幅开启泥丸宫感知，辅助职业入门更易。"},{"名称":"天都郡乌钢盘龙重枪","品阶":"白","出处":"武动乾坤","类别":"器物","落点":"行囊","说明":"混入少许赤铁精锻造的丈二长枪，枪杆坚韧弹抖有力，初阶强攻魂师横扫冲阵趁手兵刃。"},{"名称":"奇门印·精神灵阵初图","品阶":"黄","出处":"武动乾坤","类别":"秘卷图纸","落点":"辅助职业","说明":"三印符师攻防兼备的精神符阵图，研习后可以精神力凌空勾勒奇门光印弹飞暗器或震退近身敌。"},{"名称":"太清游天步·青烟身法","品阶":"黄","出处":"武动乾坤","类别":"功法","落点":"功法","说明":"九天太清宫飘逸灵动身法初卷，踏步间脚生青莲微风，腾挪借力轻若鸿毛，女子与敏攻尤契。"},{"名称":"涅槃丹玉囊（精纯元气丸）","品阶":"黄","出处":"武动乾坤","类别":"丹药饮食","落点":"行囊","说明":"远古战场硬通货金红丹丸五枚，在斗罗中吞服可迅速回满五成枯竭魂力并滋润干涸经脉。"},{"名称":"重狱峰·八极拳意石刻拓片","品阶":"黄","出处":"武动乾坤","类别":"修行记忆","落点":"功法","说明":"道宗重狱峰刚猛无俦的拳意拓印，参悟后拳脚招式附带沉岳压迫感，与力量型武魂相得益彰。"},{"名称":"万兽山脉赤鳞火蟒内甲","品阶":"黄","出处":"武动乾坤","类别":"器物","落点":"行囊","说明":"千年火蟒蜕下坚韧红鳞编织的贴身软甲，可抵挡中低阶利刃切割并削减三成火焰灼烧伤害。"},{"名称":"荒芜妖眼·淬体荒劲碎石","品阶":"黄","出处":"武动乾坤","类别":"天材地宝","落点":"生效状态","说明":"大荒郡古碑脱落的灰黄奇石，手握修炼可引一丝温和荒劲打磨肌肉纤维，拓宽魂环吸收年限。"},{"名称":"青天化龙诀·龙骨淬体篇","品阶":"紫","出处":"武动乾坤","类别":"功法","落点":"功法","说明":"青龙王所创顶尖炼体武学，修成体表凝现青色龙鳞光纹，防御与力量暴涨，肉身硬撼万年魂兽。"},{"名称":"大日雷体·凝雷铜身卷","品阶":"紫","出处":"武动乾坤","类别":"功法","落点":"天赋能力","说明":"引天地狂雷淬炼血肉的霸道秘法，修成浑身闪烁耀眼雷弧，近战麻痹对手且大幅免疫雷电魂技。"},{"名称":"天妖貂远古紫黑妖血精粹","品阶":"紫","出处":"武动乾坤","类别":"血脉精粹","落点":"武魂","说明":"小貂一族霸绝妖域的稀释精血，融合后大幅强化敏捷爆发与暗风双系亲和，兽武魂威压倍增。"},{"名称":"林动·百朝山巅血战记忆","品阶":"紫","出处":"武动乾坤","类别":"修行记忆","落点":"精神力","说明":"草莽少年一路血拼逆袭天骄的狠韧战意与武学融会经验，群战围攻中越战越勇、临阵变招如神。"},{"名称":"焚天鼎·赤红火山灵宝炉","品阶":"紫","出处":"武动乾坤","类别":"法宝","落点":"行囊","说明":"内蕴火山地火阵纹的赤红宝鼎，既可辅助高阶炼丹熔金，对敌祭出亦可喷吐炽热火柱轰砸强敌。"},{"名称":"黑瞳老人·乾坤古阵盘","品阶":"紫","出处":"武动乾坤","类别":"秘卷图纸","落点":"辅助职业","说明":"刻录远古守护灵阵的乌金阵盘，投入魂力晶石即可一键撑开百丈护山光幕，露营闭关安稳无忧。"},{"名称":"雷霆祖符·银龙雷源丝","品阶":"红","出处":"武动乾坤","类别":"奇物","落点":"武魂","说明":"八大祖符之一分出的一缕银白本源雷丝，融入武魂令雷属性晋入极致之雷范畴，审判邪祟势不可挡。"},{"名称":"远古天龙鹰银翼魂骨（外附）","品阶":"红","出处":"武动乾坤","类别":"血脉精粹","落点":"魂骨","说明":"流淌古龙与神鹰双血脉的银色金属质感翼骨，展开遮天蔽日，赋予极速穿云与万羽龙刃绝技。"},{"名称":"九品灵脉地心源髓晶","品阶":"红","出处":"武动乾坤","类别":"丹药饮食","落点":"魂力等级","说明":"大地灵脉历经万年凝结的乳白晶髓，炼化后魂力如江河奔涌直接跃升两级，并厚植魂核凝结底蕴。"},{"名称":"黑暗祖符·幽冥波纹镰影","品阶":"红","出处":"武动乾坤","类别":"奇物","落点":"领域","说明":"青檀执掌黑暗之力的深邃残影，展开幽冥暗域吞没光线与声响，大幅增幅暗影系魂技穿透与隐蔽。"},{"名称":"吞噬祖符·黑洞吞灵残印","品阶":"金","出处":"武动乾坤","类别":"奇物","落点":"天赋能力","说明":"神秘黑洞祖符一缕残印，掌心凝出微缩吞噬漩涡，可强行化解吸纳同阶远程能量魂技补充自身消耗。"},{"名称":"生死祖符·枯荣轮回玄光","品阶":"金","出处":"武动乾坤","类别":"奇物","落点":"天赋能力","说明":"黑白流转的生死本源光轮，白光普照极速治愈重创，黑光侵蚀剥夺敌方生机护罩，一念掌控枯荣。"},{"名称":"冰主应欢欢·冰魄神琴残响","品阶":"金","出处":"武动乾坤","类别":"法宝","落点":"行囊","说明":"远古冰主燃烧轮回留下的冰蓝古琴虚影，拨弦荡开绝对零度音波冰封百丈强敌，清冷凄绝。"},{"名称":"八大祖符·万象本源共鸣印（封）","品阶":"彩","出处":"武动乾坤","类别":"奇物","落点":"天赋能力","说明":"雷火冰暗空间吞噬生死洪荒八丝微芒交织的符印，随修为解封全系元素亲和与抗性，同阶万法难侵。"},{"名称":"天玄位面之胎·紫金赐福光","品阶":"彩","出处":"武动乾坤","类别":"天材地宝","落点":"武魂","说明":"一方天地本源馈赠的紫金灵光，洗礼全身令武魂与精神之海双双完美升华，吸收魂环必出极品魂技。"},{"名称":"武祖林动·一指碎乾坤武意","品阶":"彩","出处":"武动乾坤","类别":"修行记忆","落点":"生效状态","说明":"封存武祖横扫异魔皇时的一缕无敌破灭武道真意，绝境激发化惊世一指，涤荡同阶一切强敌壁垒。"},{"名称":"北苍灵院灵值折算晶牌","品阶":"白","出处":"大主宰","类别":"器物","落点":"钱包","说明":"五大院通用的黑曜灵值玉牌，在斗罗世界自动折算百二十枚金魂币或等值史莱克徽章积分与联邦币。"},{"名称":"灵路蜜汁烤麟兽肉排盒","品阶":"白","出处":"大主宰","类别":"丹药饮食","落点":"行囊","说明":"牧尘在灵路露营秘制的焦香灵兽烤肉，外焦里嫩蕴含温和灵力，食之迅速消除饥疲并微壮气血。"},{"名称":"唐芊儿赤红防身软绫鞭","品阶":"白","出处":"大主宰","类别":"器物","落点":"行囊","说明":"火蚕丝混金线编织的丈许红绫，柔韧难断可卷物缠敌，适合初阶敏攻或控制系女魂师防身。"},{"名称":"一级灵阵师朱砂灵墨盒","品阶":"白","出处":"大主宰","类别":"天材地宝","落点":"辅助职业","说明":"调入灵兽血粉的晶莹红墨，在斗罗中用于绘制符箓或魂导法阵底线时导魂流畅，减少一成断线率。"},{"名称":"谭青山壮骨虎烈药酒","品阶":"白","出处":"大主宰","类别":"丹药饮食","落点":"生效状态","说明":"北灵境猎户泡制的辛辣虎骨灵草酒，外擦内服可活血通络，缓解初阶体能极限特训后的肌肉痉挛。"},{"名称":"灵虫笛·驱蜂避虫竹哨","品阶":"白","出处":"大主宰","类别":"器物","落点":"行囊","说明":"北灵境猎人进山必备的无声高频竹哨，吹响可令十年百年普通毒蜂蚊蚋退避三舍。"},{"名称":"森罗死印·双纹死气指","品阶":"黄","出处":"大主宰","类别":"功法","落点":"功法","说明":"牧尘成名灵诀前两印，将魂力转化为霸道灰黑死气凝聚指尖，点中护罩侵蚀力极强且霸烈凶狠。"},{"名称":"龙腾术·游龙掠影步","品阶":"黄","出处":"大主宰","类别":"功法","落点":"功法","说明":"伴随低沉龙吟的高速腾挪身法，双腿魂力炸裂化作游龙残影，直线冲锋与战场折返迅若奔雷。"},{"名称":"洛神族清流润脉神露","品阶":"黄","出处":"大主宰","类别":"丹药饮食","落点":"生效状态","说明":"西天界洛神族珍藏的洛水精华清露，饮之温润经脉如春水化冻，水冰属性魂师魂力运转提速两成。"},{"名称":"九幽雀黑炎尾羽折扇","品阶":"黄","出处":"大主宰","类别":"器物","落点":"行囊","说明":"三根幼年期九幽雀脱落黑羽制成的铁骨扇，挥扇可扇出数道幽黑火鸦灼敌，轻便潇洒。"},{"名称":"聚灵玉盘（便携冥想阵）","品阶":"黄","出处":"大主宰","类别":"法宝","落点":"行囊","说明":"刻有三级聚灵灵阵的青玉圆盘，置于膝前冥想可聚拢方圆十丈游离魂力，修炼效率提升两成。"},{"名称":"温清璇·黄金战枪枪意帖","品阶":"黄","出处":"大主宰","类别":"修行记忆","落点":"功法","说明":"天骄少女凌厉骄傲的凰舞枪术感悟，吸收后长柄器武魂点刺挑杀精准刁钻，气势华丽夺人。"},{"名称":"心阵状态·灵阵师推演晶","品阶":"紫","出处":"大主宰","类别":"修行记忆","落点":"辅助职业","说明":"高阶灵阵宗师心如止水勾勒万千阵纹的识海状态，大幅壮大精神力点数并令魂导核心铭刻快若闪电。"},{"名称":"雷神体·九纹银雷炼体卷","品阶":"紫","出处":"大主宰","类别":"功法","落点":"功法","说明":"北苍灵院镇院炼体神诀，皮肤表面浮现九道银白雷纹，出拳奔雷滚滚且速度与防御同步飙升。"},{"名称":"至尊灵液白玉净瓶","品阶":"紫","出处":"大主宰","类别":"丹药饮食","落点":"魂力等级","说明":"大千世界无数强者垂涎的高纯液态灵力十滴，中阶魂师炼化后毫无杂质直升两级魂力，根基浑厚。"},{"名称":"九幽冥雀黑炎魂灵契印","品阶":"紫","出处":"大主宰","类别":"奇物","落点":"魂环","说明":"不死鸟下位进化形态的一缕温顺黑炎雀灵，在斗罗达瓶颈时可融为火暗双属万年魂灵或强力魂环。"},{"名称":"龙象般若远古巨兽血精","品阶":"紫","出处":"大主宰","类别":"血脉精粹","落点":"天赋能力","说明":"远古龙象精血提炼的赤金血珠，融入体魄赋予龙威象力，力量系或兽武魂魂师气血浑厚度暴涨。"},{"名称":"太古不死鸟·紫晶涅槃炎种","品阶":"红","出处":"大主宰","类别":"天材地宝","落点":"武魂","说明":"万兽录天榜神兽本源紫黑火种，助禽类或火属性武魂洗尽凡胎向神兽不死鸟品质进化，火焰生生不息。"},{"名称":"牧尘·灵路血祸杀伐记忆","品阶":"红","出处":"大主宰","类别":"修行记忆","落点":"精神力","说明":"少年牧尘微笑间掀起灵路血祸的决绝胆魄与多体系阵武联动记忆，逆境被围时战力发挥超越极限。"},{"名称":"洛神剑·万丈洛水剑域帖","品阶":"红","出处":"大主宰","类别":"奇物","落点":"领域","说明":"洛璃执剑斩天骄的洛水剑意凝帖，展开浩瀚蔚蓝剑河领域，柔水化绝命剑丝迟滞并绞杀领域内强敌。"},{"名称":"大日不灭身·九轮金阳图","品阶":"红","出处":"大主宰","类别":"功法","落点":"功法","说明":"原始法身筑基秘卷，催动魂力于身后凝出煌煌九轮金色骄阳法相，大幅强化光明火系攻防与护体气魄。"},{"名称":"上古天帝剑·白玉残魄印","品阶":"红","出处":"大主宰","类别":"法宝","落点":"行囊","说明":"上古天宫之主佩剑遗留的一道白玉剑影，危局祭出可斩断敌方领域封锁或重创同阶巅峰强敌。"},{"名称":"一气化三清·灵力道影初卷","品阶":"金","出处":"大主宰","类别":"功法","落点":"功法","说明":"三十六部绝世神通之首初篇，可耗半数魂力分化出一尊具本体七成战力的实体魂力道影并肩合击。"},{"名称":"无尽火域·炎帝护身帝炎符","品阶":"金","出处":"大主宰","类别":"奇物","落点":"生效状态","说明":"萧炎赠予晚辈的绚丽绚彩火莲玉符，遭遇致命杀劫自动激发帝炎火罩挡劫并反震灼退偷袭者。"},{"名称":"万古不朽身·不朽金页残篇","品阶":"金","出处":"大主宰","类别":"秘卷图纸","落点":"魂骨","说明":"五大原始法身之首的金页残纹，融于躯干魂骨或肉身，赋予不朽金纹减伤与强横生命恢复底蕴。"},{"名称":"圣浮屠塔·黑白水晶塔芯（封）","品阶":"彩","出处":"大主宰","类别":"法宝","落点":"行囊","说明":"浮屠古族至高脉象凝成的黑白双色晶塔九封态，认主随修为解封镇魔封印与净化提纯魂力神效。"},{"名称":"苍穹榜·真名烙印主宰微光","品阶":"彩","出处":"大主宰","类别":"奇物","落点":"精神力","说明":"大千世界至高规则苍穹榜垂落的一缕金紫神韵，洗练灵魂与双魂核潜质，令全系法则感悟突飞猛进。"},{"名称":"极限武馆生命营养恢复剂","品阶":"白","出处":"吞噬星空","类别":"丹药饮食","落点":"行囊","说明":"地球极限武馆配发的翠绿基因营养液两支，战后饮用迅速修复肌肉撕裂酸痛并补满体能热量。"},{"名称":"乾巫宇宙银行折算晶卡","品阶":"白","出处":"吞噬星空","类别":"器物","落点":"钱包","说明":"宇宙初级文明流通的半透明能量晶卡，按斗罗当前部自动折算百五十枚金魂币或等值联邦币。"},{"名称":"克罗合金六棱血影战刀","品阶":"白","出处":"吞噬星空","类别":"器物","落点":"行囊","说明":"罗峰武者时期钟爱的厚背六棱合金战刀，硬度媲美斗罗百锻巅峰精金，劈砍百年魂兽甲壳不崩口。"},{"名称":"精神念师钛金飞刀匣（十二柄）","品阶":"白","出处":"吞噬星空","类别":"器物","落点":"行囊","说明":"流线型薄刃飞刀十二枚配磁吸腿匣，既可作唐门手法甩手暗器，亦极适精神系魂师御物练手。"},{"名称":"江南基地市战术心率腕表","品阶":"白","出处":"吞噬星空","类别":"器物","落点":"辅助职业","说明":"太阳能微电驱动的三防战术腕表，内置电子罗盘、生命体征报警与地形测绘记录，荒野探险极佳。"},{"名称":"紫光露（稀释淬神饮）","品阶":"白","出处":"吞噬星空","类别":"丹药饮食","落点":"生效状态","说明":"雾岛流出的淡紫清香液体一小盅，饮后精神微振、耳聪目明，连续七日冥想专注度提升一成半。"},{"名称":"黑神套装·纳米拟态软甲","品阶":"黄","出处":"吞噬星空","类别":"器物","落点":"行囊","说明":"古文明遗迹黑色液态薄膜战衣，随心意变化日常衣衫款式并覆盖全身，削减七成同阶物理钝击切割。"},{"名称":"灭世枪法·极速暗劲卷","品阶":"黄","出处":"吞噬星空","类别":"功法","落点":"功法","说明":"馆主洪所创穿透枪术前三层，讲究腰胯合一极速旋刺，枪尖高频震颤瞬间钻破敌方护体魂力罩。"},{"名称":"草木之灵·千年柳木心","品阶":"黄","出处":"吞噬星空","类别":"天材地宝","落点":"魂力等级","说明":"千年柳树王凝聚的碧绿晶莹木心，服食后骨骼细胞活性暴涨、自愈力翻倍，并稳升一级初阶魂力。"},{"名称":"B6级聚能镭射魂导手枪","品阶":"黄","出处":"吞噬星空","类别":"器物","落点":"行囊","说明":"宇宙佣兵防身热熔光束枪，经斗罗法则适配可充注魂力激发灼热红光束，瞬发破防堪比四级魂导射线。"},{"名称":"虚拟宇宙实战模拟头盔（单机）","品阶":"黄","出处":"吞噬星空","类别":"奇物","落点":"辅助职业","说明":"离线版意识沉浸训练头盔，睡眠佩戴可在意识空间复刻对战过的强敌演练招式，实战技艺飞速纯熟。"},{"名称":"雷神·九重奔雷刀意手札","品阶":"黄","出处":"吞噬星空","类别":"修行记忆","落点":"功法","说明":"地球第二强者雷神狂放迅猛的身法与快刀感悟，吸收后移动与拔刀宛如电光石火，敏攻压制极强。"},{"名称":"弧刀盘·九刃念力飞轮","品阶":"紫","出处":"吞噬星空","类别":"法宝","落点":"行囊","说明":"内藏九片弯月薄刃的银灰圆盘魂导器，以精神力催动分化九道弧光绞杀切割，变幻轨迹防不胜防。"},{"名称":"衍神兵·幻剑第一重金剑","品阶":"紫","出处":"吞噬星空","类别":"法宝","落点":"行囊","说明":"精神念师至高兵器入门暗金母剑配秘册，将精神力与金系锋芒结合凝出璀璨剑罡，越阶破甲犀利。"},{"名称":"巴巴塔·辅助智能腕表芯片","品阶":"紫","出处":"吞噬星空","类别":"奇物","落点":"辅助职业","说明":"陨墨星剥离出的微型战术辅助AI芯片，融于魂导通讯器或斗铠头盔，自动辅助弹道锁定与弱点扫描。"},{"名称":"木伢晶（三颗芬芳装）","品阶":"紫","出处":"吞噬星空","类别":"天材地宝","落点":"魂力等级","说明":"散发迷人米香的白色半透明宇宙能源晶，人服稳升一至两级魂力，喂养伴生灵植或魂灵可大涨年限。"},{"名称":"洪·水墨光线心境画卷","品阶":"紫","出处":"吞噬星空","类别":"修行记忆","落点":"精神力","说明":"地球第一强者心如止水顿悟光线领域的意境画轴，参悟大涨精神境界并奠定光线或黑暗领域雏形。"},{"名称":"金角巨兽·吞金本源精血滴","品阶":"红","出处":"吞噬星空","类别":"血脉精粹","落点":"武魂","说明":"星空巅峰血统金角巨兽的一滴灿金原血，炼化后赋予吞噬稀有金属强化体魄或器武魂的逆天天赋。"},{"名称":"魔杀族·空间暗杀皮肤拓印","品阶":"红","出处":"吞噬星空","类别":"奇物","落点":"天赋能力","说明":"天生空间宠儿魔杀族的一缕黑金皮膜纹路，融入自身可完美模拟同阶目标气息并大幅增强瞬移隐匿。"},{"名称":"宇宙混沌碑·雨滴空间拓片","品阶":"红","出处":"吞噬星空","类别":"秘卷图纸","落点":"领域","说明":"混沌城五十二尊石碑之一前两幅雨滴图拓影，参悟后展开绵密细雨空间领域，困敌切防玄妙无穷。"},{"名称":"陨墨星《魂印》护魂金字塔诀","品阶":"红","出处":"吞噬星空","类别":"功法","落点":"精神力","说明":"呼延博压箱底灵魂防御秘法，将精神之海筑成多层晶钻金字塔，同阶精神幻术与灵魂震爆难伤分毫。"},{"名称":"万年玉髓破境琼浆","品阶":"红","出处":"吞噬星空","类别":"丹药饮食","落点":"魂力等级","说明":"大地地脉核心孕育的温润白玉琼浆，服之脱胎换骨强化基因潜力，并直接提升高阶魂师两级魂力。"},{"名称":"弑吴羽翼·银白空间翼骨（外附）","品阶":"金","出处":"吞噬星空","类别":"血脉精粹","落点":"魂骨","说明":"机械流空间至宝一缕银羽衍化的背部金属外附魂骨，双翼一振切裂空间壁障，极速挪移与斩击冠绝同阶。"},{"名称":"巨斧混沌碑·开天一斧意境","品阶":"金","出处":"吞噬星空","类别":"修行记忆","落点":"功法","说明":"人类族群巨斧创始者古朴霸道的一斧刻痕感悟，化作无视花哨技巧的至强破防自创绝技，力劈万法。"},{"名称":"虫族母皇·琉璃精神圣殿晶","品阶":"金","出处":"吞噬星空","类别":"天材地宝","落点":"精神力","说明":"虫族母皇纯粹无邪的灵魂本源晶钻，炼化后精神力点数暴涨一截，并大幅强化多魂灵协同作战指挥。"},{"名称":"星辰塔·九层镇封微缩金芒","品阶":"金","出处":"吞噬星空","类别":"法宝","落点":"行囊","说明":"神王至宝星辰塔投射的一缕暗金塔纹，激活释放恐怖百倍重力与镇压束缚光柱，令同阶强敌寸步难行。"},{"名称":"劫甲·兵甲源珠护体（九封）","品阶":"彩","出处":"吞噬星空","类别":"法宝","落点":"行囊","说明":"坐山客为罗峰炼制的巅峰成长型战甲源珠，认主融入体内或斗铠，随修为解封提供同阶至强能量物质双防。"},{"名称":"原始宇宙本源法则洗礼金光","品阶":"彩","出处":"吞噬星空","类别":"奇物","落点":"天赋能力","说明":"宇宙本源之地降下的一束金紫法则瑞光，全面蜕变武魂本源与法则契合度，令魂技进化出空间时间玄奥。"},{"名称":"坐山客·神王炼宝传承火种","品阶":"彩","出处":"吞噬星空","类别":"秘卷图纸","落点":"辅助职业","说明":"炼宝天下第一的坐山客基础炼器秘纹传承，在斗罗中将锻造与斗铠魂导设计推向神匠乃至超神匠极境。"},{"名称":"北凉王府金叶子锦囊","品阶":"白","出处":"雪中悍刀行","类别":"器物","落点":"钱包","说明":"徐凤年游历随手打赏的足赤金叶子一包，按斗罗当前部折算百四十枚金魂币或等值联邦币。"},{"名称":"剑九黄烤红薯与黄酒葫芦","品阶":"白","出处":"雪中悍刀行","类别":"丹药饮食","落点":"生效状态","说明":"老黄秘烤焦甜红薯配温热老黄酒，风餐露宿食之暖胃驱寒、舒缓旅途心神疲惫，满溢江湖烟火。"},{"名称":"武当山莲花峰云雾道茶","品阶":"白","出处":"雪中悍刀行","类别":"丹药饮食","落点":"行囊","说明":"洪洗象亲手采摘炒制的清香道茶一罐，沸水冲泡饮后杂念顿消，微幅提升半日冥想宁定度。"},{"名称":"大凉铁骑百炼破甲箭壶","品阶":"白","出处":"雪中悍刀行","类别":"器物","落点":"行囊","说明":"北凉军制式三棱透甲重箭二十四支，箭簇淬寒铁锋利沉重，配强弓劲弩可射穿百年魂兽硬皮。"},{"名称":"青州水师蛟皮防潮内甲","品阶":"白","出处":"雪中悍刀行","类别":"器物","落点":"行囊","说明":"水师精锐贴身穿着的轻韧鱼皮软甲，涉水渡江不沾湿气且能抵挡寻常短匕流矢划伤。"},{"名称":"听潮亭拓印松烟徽墨匣","品阶":"白","出处":"雪中悍刀行","类别":"器物","落点":"辅助职业","说明":"听潮阁抄录天下武评所用的极品古墨，在斗罗中用于绘制符纸或记录魂导图纸字迹千年不褪。"},{"名称":"青鸟·刹那枪寒芒枪谱","品阶":"黄","出处":"雪中悍刀行","类别":"功法","落点":"功法","说明":"枪仙王绣家传绝学精要，讲究静如处子动若雷霆，一枪刺出凝聚一点极寒锋芒直破护体气罩。"},{"名称":"温华·折木剑出江湖心境","品阶":"黄","出处":"雪中悍刀行","类别":"修行记忆","落点":"精神力","说明":"木剑游侠儿为兄弟折剑出江湖的赤诚无悔心境，重情重义者吸收后精神澄澈，永远不生背叛心魔。"},{"名称":"呵呵姑娘·向日葵潜杀金钗","品阶":"黄","出处":"雪中悍刀行","类别":"器物","落点":"行囊","说明":"看似寻常的赤金向日葵发钗，实为大雪坪刺客贴身奇兵，近身猝刺悄无声息且专破关节要害。"},{"名称":"胭脂评·敛息易容脂粉匣","品阶":"黄","出处":"雪中悍刀行","类别":"器物","落点":"行囊","说明":"江湖顶尖易容大师调配的花露香粉，涂抹可遮掩本来骨相与气血强弱，乔装潜伏极难被看破。"},{"名称":"龙虎山天师府紫金引雷符","品阶":"黄","出处":"雪中悍刀行","类别":"奇物","落点":"行囊","说明":"龙虎山高功道士手绘雷符三张，注入魂力激发落下一道煌煌天雷，麻痹强敌并重创阴邪武魂。"},{"名称":"徐骁·人屠沙场兵策手卷","品阶":"黄","出处":"雪中悍刀行","类别":"秘卷图纸","落点":"辅助职业","说明":"离阳人屠灭六国攒下的行军奇正兵书，研读后在魂师大赛团战或宗门攻防中调度指挥精妙狠辣。"},{"名称":"剑九黄·六千里剑匣残意","品阶":"紫","出处":"雪中悍刀行","类别":"修行记忆","落点":"功法","说明":"老黄坐死武帝城头留下的第九剑风流剑意，化作荡气回肠的自创剑技，逆境拔剑威势暴涨。"},{"名称":"南宫仆射·十九停白狐刀谱","品阶":"紫","出处":"雪中悍刀行","类别":"功法","落点":"功法","说明":"白狐儿脸阅尽听潮亭秘籍创出的极速蓄势刀法，每退一步或每停一拍刀势倍增，至多蓄至六停破敌。"},{"名称":"轩辕敬城·请老祖赴死儒雷印","品阶":"紫","出处":"雪中悍刀行","类别":"奇物","落点":"生效状态","说明":"徽山书生一生读书养出的浩然狂雷印记，激发时天降紫雷护体加持，三息内同阶强攻魂技大幅升华。"},{"名称":"徐凤年·六千里红尘炼心录","品阶":"紫","出处":"雪中悍刀行","类别":"修行记忆","落点":"精神力","说明":"世子殿下牵马缺门牙游历市井磨出的玲珑通透心，大涨精神韧性与人情洞察，骗术幻境难惑分毫。"},{"名称":"隋斜谷·吃剑老祖养剑诀","品阶":"紫","出处":"雪中悍刀行","类别":"功法","落点":"武魂","说明":"剑冢老祖吞纳金铁锋芒温养剑气的奇门秘术，器武魂或剑修可吞吸废弃百锻金属缓慢增强武魂锋锐。"},{"名称":"曹长卿·霸道转儒道珍珑棋谱","品阶":"紫","出处":"雪中悍刀行","类别":"秘卷图纸","落点":"精神力","说明":"青衣儒圣收官天下的国手棋谱，参悟后控场类魂师对全局节奏拿捏入微，封锁走位滴水不漏。"},{"名称":"邓太阿·桃花一枝剑气令","品阶":"红","出处":"雪中悍刀行","类别":"奇物","落点":"行囊","说明":"新剑神折下的鲜活桃花枝，拈枝轻挥即可扫出漫天粉白剑雨，谈笑间洞穿同阶魂斗罗乃至封号护罩。"},{"名称":"大凉龙雀·古剑匣兵魂","品阶":"红","出处":"雪中悍刀行","类别":"法宝","落点":"行囊","说明":"春秋名剑之首大凉龙雀古朴剑匣，开匣剑鸣铮铮震慑全场器武魂颤栗，出剑自带破甲帝王霸气。"},{"名称":"拓跋菩萨·军神金身粹血珠","品阶":"红","出处":"雪中悍刀行","类别":"血脉精粹","落点":"天赋能力","说明":"北莽军神千锤百炼的一滴古铜宝血，炼化后体魄气血磅礴如烘炉，大幅拔高肉身防御与魂环年限承压。"},{"名称":"洪洗象·骑鹤下江南红衣道果","品阶":"红","出处":"雪中悍刀行","类别":"丹药饮食","落点":"魂力等级","说明":"吕祖转世一步入天象凝落的无瑕紫气道丹，服之涤尽铅华稳升魂力两级，并令天地自然亲和倍增。"},{"名称":"李淳罡·剑来万剑共鸣剑域","品阶":"金","出处":"雪中悍刀行","类别":"奇物","落点":"领域","说明":"广陵江畔一声剑来借满城佩剑的绝代风华烙印，展开剑道领域强行牵引周遭金属兵刃倒戈化剑河。"},{"名称":"太阿十二飞剑·剑阵匣","品阶":"金","出处":"雪中悍刀行","类别":"法宝","落点":"行囊","说明":"吴家剑冠传承的十二柄寸许灵剑配乌木匣，精神力御使结成六合十二剑阵，攻防转换瞬息千变。"},{"名称":"高树露·大天人无垢躯干魂骨","品阶":"金","出处":"雪中悍刀行","类别":"血脉精粹","落点":"魂骨","说明":"四百年天人体魄本源经斗罗法则凝成的白玉躯干魂骨，赋予天人敛息驻颜与狂暴体术震天拳骨技。"},{"名称":"真武法相·玄武水火镇魔印","品阶":"金","出处":"雪中悍刀行","类别":"奇物","落点":"天赋能力","说明":"徐凤年前世真武大帝一缕龟蛇水火本源印记，护持心脉万邪不侵并可召唤玄武虚影硬抗必杀重击。"},{"名称":"北凉三十万铁骑·英魂战域（封）","品阶":"彩","出处":"雪中悍刀行","类别":"奇物","落点":"领域","说明":"凉州铁骑死战不退的煌煌军魂血旗领域，随修为解封，展开后万马奔腾煞气冲霄，碾碎同阶群敌阵势。"},{"名称":"天上剑仙三百万·剑道本源胎","品阶":"彩","出处":"雪中悍刀行","类别":"天材地宝","落点":"武魂","说明":"汇聚雪中千年剑道气运的一枚青莲剑胎，融入武魂令剑系或器武魂蜕变为至高剑仙神品，锋芒绝世。"},{"名称":"骊珠洞天雪花钱串袋","品阶":"白","出处":"剑来","类别":"奇物","落点":"钱包","说明":"大骊山上修士通用的灵气铜钱一串，按斗罗当前部自动折算百三十枚金魂币或等值斗罗联邦币。"},{"名称":"落魄山朱敛秘卤酱牛肉","品阶":"白","出处":"剑来","类别":"丹药饮食","落点":"行囊","说明":"落魄山大厨老朱文火慢卤的五香灵牛肉两斤，切片佐酒筋道醇香，食之温补气血并消解行军乏累。"},{"名称":"泥瓶巷老槐树平安木牌","品阶":"白","出处":"剑来","类别":"奇物","落点":"生效状态","说明":"刻有质朴纹路的温润老槐木小牌，佩于颈间睡梦安稳无魇，夜宿荒山野岭略减蚊虫阴风侵扰。"},{"名称":"陈平安手编行山草鞋绑腿","品阶":"白","出处":"剑来","类别":"器物","落点":"行囊","说明":"龙须韧草精编的结实草鞋与麻布绑腿，穿戴徒步翻越崇山峻岭脚底不生水泡，节省两成赶路体力。"},{"名称":"老龙城桂花岛陈年桂花酿","品阶":"白","出处":"剑来","类别":"丹药饮食","落点":"行囊","说明":"范家珍藏的琥珀色清甜灵酒，浅饮一杯唇齿留香，可温和疏通初阶魂师四肢百骸郁结之气。"},{"名称":"竹楼崔东山推算草稿纸叠","品阶":"白","出处":"剑来","类别":"秘卷图纸","落点":"辅助职业","说明":"写满密密麻麻阵道与账目算计的宣纸残叠，翻阅其刁钻巧思可启发魂导回路省料减重灵感。"},{"名称":"撼山拳·六步走桩拳谱","品阶":"黄","出处":"剑来","类别":"功法","落点":"功法","说明":"泥瓶巷少年日夜苦熬万遍的纯粹武夫筑基拳法，一步一桩凝聚全身整劲，拳出如山崩石裂扎实无比。"},{"名称":"朱红养剑葫（初阶温剑器）","品阶":"黄","出处":"剑来","类别":"法宝","落点":"行囊","说明":"油润朱红的掌中酒葫芦，倾入美酒与魂力可温养一柄随身短剑，拔剑首击锋芒与破甲提升三成。"},{"名称":"裴钱·疯魔行山杖法笔记","品阶":"黄","出处":"剑来","类别":"修行记忆","落点":"功法","说明":"开山大弟子裴钱琢磨出的棍杖连环敲闷棍巧劲，招路诡异刁钻又快又密，打得同阶对手晕头转向。"},{"名称":"大骊边军神臂破罡重弩","品阶":"黄","出处":"剑来","类别":"器物","落点":"行囊","说明":"大骊铁骑随军劲弩，弓弦掺入妖筋并铭刻破风符纹，单发冷箭在斗罗中足以威胁大魂师与魂尊。"},{"名称":"风雷园炼剑赤火金炭匣","品阶":"黄","出处":"剑来","类别":"天材地宝","落点":"辅助职业","说明":"风雷园铸剑炉特供的无烟雷纹火炭，投入锻造炉中可令火焰带微弱雷霆锻打力，大助千锻提纯。"},{"名称":"仙人抚我顶·剑气近竹签","品阶":"黄","出处":"剑来","类别":"奇物","落点":"行囊","说明":"刻有宁姚赠言的青翠竹签，危急时折断可激出一道纯粹凛冽的少年剑修剑气，逼退强敌救命。"},{"名称":"小暑钱与谷雨钱（破境灵币）","品阶":"紫","出处":"剑来","类别":"丹药饮食","落点":"魂力等级","说明":"浩然天下珍贵的高阶神仙钱各一枚，捏碎汲取其中纯粹灵气，助中阶魂师稳步提升两级魂力修为。"},{"名称":"宁姚·五彩天下第一快剑意","品阶":"紫","出处":"剑来","类别":"修行记忆","落点":"功法","说明":"剑气长城天之骄女纯粹无匹的出剑本能感悟，摒弃一切繁复假动作，令拔剑与突刺速度飙升四成。"},{"名称":"左右·大道直线一剑谱","品阶":"紫","出处":"剑来","类别":"功法","落点":"功法","说明":"君子剑左右“天底下哪有不直的剑气”精义，将全身魂力凝成笔直一线白虹，穿透力冠绝同阶。"},{"名称":"剑气长城城头刻字砖拓片","品阶":"紫","出处":"剑来","类别":"秘卷图纸","落点":"精神力","说明":"拓印历代战死剑修名讳刻字的灰青纸卷，悬于静室观想可壮大精神之海杀伐锐气，震慑心魔邪祟。"},{"名称":"初一与十五·双子飞剑胚","品阶":"紫","出处":"剑来","类别":"法宝","落点":"行囊","说明":"一青一白两枚寸许灵巧飞剑胚，以精神力温养认主后可绕身游走护体或百步外穿刺敌方破绽。"},{"名称":"藕花福地竹海春笋生机液","品阶":"紫","出处":"剑来","类别":"天材地宝","落点":"魂环","说明":"洞天福地浓缩的一瓶翠绿草木生机灵露，服之滋养五脏六腑并令枚既有千年魂环年限增两千五百年。"},{"名称":"阿良·猛字斗笠剑意徽","品阶":"红","出处":"剑来","类别":"奇物","落点":"生效状态","说明":"亚圣之子阿良潇洒不羁的一缕猛字剑气徽章，佩戴后破甲暴击率大增，危局可劈出一道开山剑罡。"},{"名称":"陈平安·剑气长城守城记忆","品阶":"红","出处":"剑来","类别":"修行记忆","落点":"精神力","说明":"隐官一人守一城、拳剑双绝死战万妖的坚韧意志与战斗智慧，群战续航、拳剑切换与抗压臻至绝巅。"},{"名称":"笼中雀与井中月·方寸域印","品阶":"红","出处":"剑来","类别":"奇物","落点":"领域","说明":"陈平安两大本命物道韵衍化的空间领域雏形，笼中雀咫尺天涯困敌，井中月镜花水月折射敌方魂技。"},{"名称":"金身碎瓷重塑神髓（武夫九境）","品阶":"红","出处":"剑来","类别":"血脉精粹","落点":"天赋能力","说明":"纯粹武夫锤炼金色琉璃体魄的气血神髓，融入骨骼令浑身筋骨泛淡金光泽，肉身防御与越环上限暴涨。"},{"名称":"大暑钱（仙家巅峰灵币匣）","品阶":"红","出处":"剑来","类别":"丹药饮食","落点":"魂力等级","说明":"金光内敛的顶级神仙钱一枚，在斗罗中炼化其浩瀚精纯元气，助高阶魂师直进两级魂力并凝实魂核。"},{"名称":"齐静春·春风化雨三山符","品阶":"金","出处":"剑来","类别":"奇物","落点":"生效状态","说明":"齐先生留赠后辈的温润儒家本命护身符，绝境遇袭自动化作三座青翠山岳虚影镇住必死杀劫并润养神魂。"},{"名称":"崔瀺·绣虎山河落子天机图","品阶":"金","出处":"剑来","类别":"秘卷图纸","落点":"精神力","说明":"大骊国师算尽天下的黑白棋局古卷，研习后精神推演与战略布局入神，团战指挥令全队战力发挥翻倍。"},{"名称":"陈清都·剑气长城万年魂环印","品阶":"金","出处":"剑来","类别":"奇物","落点":"魂环","说明":"老大剑仙赐下的一缕古朴苍凉剑气光环，令主角一枚既有魂环跃迁为十万年级别（或年限暴涨三万年）。"},{"名称":"陆沉·白玉京黄粱梦蝶印","品阶":"金","出处":"剑来","类别":"奇物","落点":"天赋能力","说明":"道祖三弟子陆沉散落的一枚梦蝶道纹，可在对手出招瞬间将其拉入一息庄周梦蝶幻境，控场先手无解。"},{"名称":"老剑条·远古剑灵锋芒核（封）","品阶":"彩","出处":"剑来","类别":"器物","落点":"行囊","说明":"至高神灵持剑者化作的古朴黑铁剑胎九封态，认主温养随修为解封，斩断同阶一切魂技屏障与邪祟。"},{"名称":"浩然文庙·礼圣规矩戒尺（影）","品阶":"彩","出处":"剑来","类别":"法宝","落点":"武魂","说明":"文庙礼圣制定天地规矩的紫檀戒尺投影，助武魂洗礼出神圣秩序属性，并可定住敌方越界违规狂暴技。"},{"名称":"阿林厄魔法塔醒神黑咖啡","品阶":"白","出处":"奥术神座","类别":"丹药饮食","落点":"生效状态","说明":"奥术师通宵撰写论文常备的苦涩醇香热咖啡一壶，饮后迅速驱散精神萎靡，两时辰内计算专注度微升。"},{"名称":"魔法议会费尔南多金塔勒袋","品阶":"白","出处":"奥术神座","类别":"器物","落点":"钱包","说明":"霍尔姆王国与魔法议会通用的精美金币一袋，按斗罗当前部折算百三十枚金魂币或等值联邦币。"},{"名称":"学徒级次声波驱兽银哨","品阶":"白","出处":"奥术神座","类别":"器物","落点":"行囊","说明":"基于声学频率打造的精巧银哨，吹出人耳难闻的次声波令周围低阶野兽与百年魂兽烦躁退避。"},{"名称":"炼金实验室防酸防爆护目镜","品阶":"白","出处":"奥术神座","类别":"器物","落点":"辅助职业","说明":"镶嵌双层钢化水晶的黄铜护目镜，在斗罗中进行魂导器焊接或毒药调配时可护双目免受强光毒液溅伤。"},{"名称":"阿尔托金色大厅交响曲谱集","品阶":"白","出处":"奥术神座","类别":"秘卷图纸","落点":"精神力","说明":"伊文斯抄录的古典钢琴与交响乐总谱，闲暇研习演奏可陶冶高雅气质并平复激战后的杀伐戾气。"},{"名称":"死灵系微弱止痛骨粉膏","品阶":"白","出处":"奥术神座","类别":"丹药饮食","落点":"行囊","说明":"汉特庄园女巫改良的无害灰白药膏，涂抹伤口可暂时阻断局部痛觉神经并抑菌消炎。"},{"名称":"法师之手·精神控物训练卷","品阶":"黄","出处":"奥术神座","类别":"功法","落点":"精神力","说明":"零环经典戏法深度解析卷，教导如何用最小精神力撬动无形力场隔空取物、拆解机关或偏折飞针。"},{"名称":"连发奥术飞弹魔导手镯","品阶":"黄","出处":"奥术神座","类别":"器物","落点":"行囊","说明":"镶嵌三枚蓝宝石的秘银手镯，注入魂力可瞬发三颗自动微调追踪的纯能量飞弹，补刀干扰极佳。"},{"名称":"次级光学折光隐形斗篷","品阶":"黄","出处":"奥术神座","类别":"器物","落点":"行囊","说明":"基于光线折射原理织就的灰银披风，静止或慢行时扭曲可见光实现视觉隐身，侦察摸哨利器。"},{"名称":"奥术基础·元素周期解析稿","品阶":"黄","出处":"奥术神座","类别":"秘卷图纸","落点":"辅助职业","说明":"颠覆神秘学认知的物质微观分类手稿，极大启发斗罗锻造师合金配比与魂导化学炸药改良思路。"},{"名称":"血族伯爵暗夜活性血珀饮","品阶":"黄","出处":"奥术神座","类别":"丹药饮食","落点":"生效状态","说明":"去除诅咒的不死生物生命精华红液，服之小幅强化暗夜视力与伤口愈合速度，气血亏空时急救良剂。"},{"名称":"银月女神清冷月华洗髓露","品阶":"黄","出处":"奥术神座","类别":"丹药饮食","落点":"魂力等级","说明":"汇聚银月潮汐魔力的澄澈灵露，初阶至中阶魂师夜间服食冥想，可直接提升一级魂力且气息清冽。"},{"名称":"路西恩·命运交响曲心灵洗礼","品阶":"紫","出处":"奥术神座","类别":"修行记忆","落点":"精神力","说明":"扼住命运咽喉的磅礴乐章记忆共鸣，激发灵魂不屈潜能，令精神之海豁然开朗并大涨抗威压韧性。"},{"名称":"高等数学·超远弹道建模录","品阶":"紫","出处":"奥术神座","类别":"秘卷图纸","落点":"辅助职业","说明":"魔法议会奥术师精密微积分弹道手札，令远程魂导师与暗器宗师预判移动靶命中率提升至恐怖境地。"},{"名称":"极寒冰霜射线蓝钻魔戒","品阶":"紫","出处":"奥术神座","类别":"法宝","落点":"行囊","说明":"恒定六环冰霜射线的高阶魔法戒指，注入魂力射出苍白极冻光束，瞬间冻结对手四肢与魂导炮口。"},{"名称":"变形术·碳基重塑护身徽章","品阶":"紫","出处":"奥术神座","类别":"奇物","落点":"行囊","说明":"刻录物质结构重组力场的银色徽章，可将袭向自身的毒液暗器瞬间转化为无害泥沙粉尘落于脚前。"},{"名称":"晨曦黄金骑士不朽圣血精","品阶":"紫","出处":"奥术神座","类别":"血脉精粹","落点":"天赋能力","说明":"真理教会传奇骑士提炼的灿金气血结晶，融合后激发斗气般炽热生命光辉，大幅强化体魄与光明抗性。"},{"名称":"风暴主宰·费尔南多咆哮雷球","品阶":"红","出处":"奥术神座","类别":"法宝","落点":"行囊","说明":"传奇大奥术师封印暴躁电磁等离子体的水晶球，掷出引爆毁灭雷暴磁场，瘫痪范围内机甲与魂导护罩。"},{"名称":"元素王座·纯白分解棱镜","品阶":"红","出处":"奥术神座","类别":"法宝","落点":"行囊","说明":"海瑟薇钟爱的八面透明奥术棱镜，悬于身前可将轰来的元素类魂技折射分解削弱五成威能。"},{"名称":"微观电磁力场·奥术领域印","品阶":"红","出处":"奥术神座","类别":"奇物","落点":"领域","说明":"解析四大基本力之电磁力构筑的奇特领域，操控磁力偏折金属兵刃、赋予雷光极速并干扰敌方神经电信号。"},{"名称":"伊文斯·恒星核聚变炽阳火种","品阶":"红","出处":"奥术神座","类别":"天材地宝","落点":"武魂","说明":"模拟微观氢氦聚变凝练的一点灿白微缩太阳火种，融入火或光武魂令其温度与爆发力产生质的飞跃。"},{"名称":"传奇魔药·迷锁智慧魔髓","品阶":"红","出处":"奥术神座","类别":"丹药饮食","落点":"魂力等级","说明":"精灵古树与星界魔晶萃炼的湛蓝魔药，服之扩充识海容量并直接推动中阶至高阶魂师提升两级魂力。"},{"名称":"时间停止·一秒铂金怀表","品阶":"金","出处":"奥术神座","类别":"法宝","落点":"行囊","说明":"铭刻九环时间停止法阵的精密铂金表，按动可令自身处于超高速相对时空一息，从容布置陷阱或避死。"},{"名称":"路西恩·认知世界唯物道心","品阶":"金","出处":"奥术神座","类别":"修行记忆","落点":"精神力","说明":"以理性科学剖析超凡本质的巅峰奥术思维，看穿对手魂技运行底层逻辑，即使面对神威亦绝不盲从崩溃。"},{"名称":"真理之门·星辰冥想精神头骨","品阶":"金","出处":"奥术神座","类别":"血脉精粹","落点":"魂骨","说明":"类神奥术师认知世界星辰投影凝结的璀璨头部魂骨，提供恐怖多线程算力与奥术解构射线魂骨技。"},{"名称":"灵魂图书馆·无尽知识源核（封）","品阶":"彩","出处":"奥术神座","类别":"奇物","落点":"精神力","说明":"路西恩脑海神秘图书馆的一缕纯净源核，认主识海免疫一切灵魂夺舍窥探，随修为解封推演万法奥秘。"},{"名称":"量子波动·不死概率替身印","品阶":"彩","出处":"奥术神座","类别":"奇物","落点":"天赋能力","说明":"基于微观波粒二象性与概率云凝成的至高保命奇印，遇必死攻击时坍缩至安全位置无伤闪避，玄妙绝伦。"},{"名称":"星际高浓缩果味行军营养膏","品阶":"白","出处":"超神机械师","类别":"丹药饮食","落点":"行囊","说明":"铝管封装的苹果味高能战术营养膏六支，挤食一支即可满足全天高强度战斗热量所需，轻便耐储。"},{"名称":"星海通用伊纳尔折算晶片","品阶":"白","出处":"超神机械师","类别":"器物","落点":"钱包","说明":"闪烁幽蓝微光的星际不记名储值芯片，按斗罗当前部自动折算百四十枚金魂币或等值联邦币。"},{"名称":"高周波微震战术折叠匕","品阶":"白","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"海蓝星特工标配合金折叠短匕，按下握柄开关刀刃高频微震，切割皮革藤蔓与低阶护甲省力异常。"},{"名称":"机械学徒多用磁力维修钳","品阶":"白","出处":"超神机械师","类别":"器物","落点":"辅助职业","说明":"集成激光水平仪与磁吸批头的精密组合工具，拆卸维修定装魂导器、诸葛神弩与机甲螺丝效率倍增。"},{"名称":"夜枭红外热成像单目镜","品阶":"白","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"挂耳式轻便热感应战术目镜，黑夜密林中可清晰捕捉百米内恒温魂兽与伏兵的橘红体温轮廓。"},{"名称":"蝮蛇改装魂导半自动手枪","品阶":"白","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"韩萧早期亲手打磨膛线的紧凑型手枪，适配魂力充能弹匣，十步内连发点射可威胁初阶大魂师。"},{"名称":"外骨骼轻型液压助力护腿","品阶":"黄","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"贴合小腿曲线的碳纤合金机械支架，提升三成奔跑跳跃爆发力并缓冲高处坠落冲击，辅助魂师福音。"},{"名称":"游骑兵双持滑膛速射铳","品阶":"黄","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"大口径双持近战霰弹魂导枪，近距离轰出密集破甲钢珠弹幕，对敏攻突脸魂师压制力极凶。"},{"名称":"自走蜘蛛侦察机械球（三枚）","品阶":"黄","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"拳头大小八足静音机械蜘蛛，遥控探入未知地穴迷宫传回实时画面，遇险还可引爆闪光弹致盲追兵。"},{"名称":"机械亲和·电磁感应指套","品阶":"黄","出处":"超神机械师","类别":"奇物","落点":"辅助职业","说明":"编入超导银丝的黑色半指手套，指尖释放微弱生物电磁场，操控金属飞刀与组装魂导零件得心应手。"},{"名称":"狂飙磁悬浮折叠战术滑板","品阶":"黄","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"离地半尺反重力磁浮滑板，注入魂力即可贴地疾驰日行千里，平原官道赶路与拉扯风筝极其实用。"},{"名称":"基因优化·初级潜能激发剂","品阶":"黄","出处":"超神机械师","类别":"丹药饮食","落点":"魂力等级","说明":"星际药剂师调配的蔚蓝温和基因液，饮下消除先天体弱隐患，提升神经反应速度并助升一级初阶魂力。"},{"名称":"韩萧·风筝流无伤拉扯记忆","品阶":"紫","出处":"超神机械师","类别":"修行记忆","落点":"功法","说明":"黑星军团长成名绝技：卡死攻击距离极限边退边射、铺设陷阱恶心近战对手的巅峰战术走位经验。"},{"名称":"毒液三代·纳米殖装轻甲箱","品阶":"紫","出处":"超神机械师","类别":"法宝","落点":"行囊","说明":"手提箱形态的漆黑流线纳米机械殖装，一秒覆甲全包全身，提供滑翔喷射、能量偏折护盾与腕刃。"},{"名称":"幽灵高斯电磁狙击魂导枪","品阶":"紫","出处":"超神机械师","类别":"器物","落点":"行囊","说明":"长达一米八的折叠电磁加速重狙，充注三成魂力悄无声息射出超音速钨芯弹，两里外重创同阶强敌。"},{"名称":"行军蚁纳米维修虫群盒","品阶":"紫","出处":"超神机械师","类别":"奇物","落点":"辅助职业","说明":"饲养银色机械微虫的金属方盒，战时释放可自动爬满受损斗铠、机甲或魂导炮进行应急焊接修补。"},{"名称":"虚空观测者·精神波频增幅器","品阶":"紫","出处":"超神机械师","类别":"奇物","落点":"精神力","说明":"贴于太阳穴的银白月牙神经贴片，稳定放大脑电波精神力外放距离三成，并阻断敌方噪音精神干扰。"},{"名称":"不灭体·高能气血生命囊印","品阶":"红","出处":"超神机械师","类别":"血脉精粹","落点":"天赋能力","说明":"韩萧“血牛黑星”招牌体质气血精粹，在体内构筑第二气血储备循环，令抗暴击与生命恢复力暴涨五成。"},{"名称":"量子虚拟分脑算力芯片","品阶":"红","出处":"超神机械师","类别":"奇物","落点":"精神力","说明":"天灾级机械师核心神技晶片，融入识海如开辟第二理性副脑，可同时微操百门魂导炮组成密集火力网。"},{"名称":"次级维度跃迁闪现信标","品阶":"红","出处":"超神机械师","类别":"法宝","落点":"行囊","说明":"棱柱形幽紫虚空信标，激活后短暂遁入浅层虚空免疫外界物理能量锁定两息，并向指定方向跃迁五十丈。"},{"名称":"泰坦神圣合金重装图谱","品阶":"红","出处":"超神机械师","类别":"秘卷图纸","落点":"辅助职业","说明":"星海顶尖机械军团主战机甲与力场护盾核心总图，助斗罗魂导机甲师直窥红级机甲与三字斗铠奥秘。"},{"名称":"星空王座·恒星源能破壁饮","品阶":"红","出处":"超神机械师","类别":"丹药饮食","落点":"魂力等级","说明":"超A级强者温养细胞的高纯金芒源能剂，服之拓展全身经脉能级上限，直接推动魂力修为稳升两级。"},{"名称":"械国降临·微缩机械领域核","品阶":"金","出处":"超神机械师","类别":"奇物","落点":"领域","说明":"展开蔚蓝幽能机械力场领域，领域内己方一切魂导器、暗器与金属武魂威力暴涨四成且充能减半。"},{"名称":"进化方块·完美基因辐射光","品阶":"金","出处":"超神机械师","类别":"奇物","落点":"武魂","说明":"三大宇宙奇物进化方块投射的一缕温和红芒，洗练主角血脉与武魂基因缺陷，助武魂实现良性跃迁进化。"},{"名称":"使徒机械龙翼外附魂骨","品阶":"金","出处":"超神机械师","类别":"血脉精粹","落点":"魂骨","说明":"金色品质机械使徒核心融合魂兽晶核衍生的流光龙翼外附骨，兼具超音速推进与浮游粒子炮齐射绝技。"},{"名称":"黑星军团·无限械力神座火种（封）","品阶":"彩","出处":"超神机械师","类别":"奇物","落点":"天赋能力","说明":"机械系至高神座一缕本源幽蓝火种，认主随修为解封，赋予点化万物机械亲和与无穷魂导能量回路。"},{"名称":"气力越限·不灭生命熔炉（封）","品阶":"彩","出处":"超神机械师","类别":"血脉精粹","落点":"生效状态","说明":"韩萧气血与机械完美交融的不灭体终极烙印，随修为解封，受到重创反激发生命潜能越战越强，续航无双。"},{"名称":"时空琥珀·高维封冻棱晶","品阶":"彩","出处":"超神机械师","类别":"法宝","落点":"行囊","说明":"宇宙终极文明封存的一枚金黄高维棱晶，危局激活将一名同阶强敌凝入琥珀静止空间强控三息，破局神器。"},{"名称":"轮回乐园储蓄折算黑卡","品阶":"白","出处":"轮回乐园","类别":"器物","落点":"钱包","说明":"烙印轮回纹章的黑色不记名乐园币卡，在斗罗世界自动折算百五十枚金魂币或等值联邦币。"},{"名称":"夏之餐厅特调鲜果冰沙","品阶":"白","出处":"轮回乐园","类别":"丹药饮食","落点":"生效状态","说明":"契约者夏亲手调制的清甜灵果冰沙，食之大饱口福、瞬间抚平生死搏杀后的紧绷神经与燥火。"},{"名称":"灵魂结晶（微光碎屑）","品阶":"白","出处":"轮回乐园","类别":"天材地宝","落点":"精神力","说明":"米粒大小晶莹剔透的灵魂碎屑五颗，捏碎吸收可温和滋补受损精神本源并微增几点精神力。"},{"名称":"苏晓·日常养刃青钢磨刀石","品阶":"白","出处":"轮回乐园","类别":"天材地宝","落点":"行囊","说明":"浸染淡蓝青钢微光的细腻矿石，战前打磨刀剑器武魂或实体利刃半刻钟，首战锋利度提升一成。"},{"名称":"炼金药剂学·止血秘药手稿","品阶":"白","出处":"轮回乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"记录基础植物提纯与催化配方的羊皮笔记，助斗罗药师以寻常草药调配出低成本速效止血水。"},{"名称":"特级炼金炸弹·微缩结构草图","品阶":"白","出处":"轮回乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"解析火药与魂力粉尘稳定封装原理的入门图纸，可辅助魂导师改良一次性爆裂火球弹威力。"},{"名称":"斩龙闪·初锻雪亮长刀","品阶":"黄","出处":"轮回乐园","类别":"器物","落点":"行囊","说明":"弧度凌厉修长的百炼太刀仿品，刀身极度坚韧且出鞘自带森寒杀气，极适敏攻与剑道魂师。"},{"名称":"灵魂结晶（完整小颗）","品阶":"黄","出处":"轮回乐园","类别":"天材地宝","落点":"精神力","说明":"鸡蛋大小纯净无瑕的透明灵魂宝石，直接吞服嚼碎可扎实壮大精神之海容量并增强技法悟性。"},{"名称":"布布汪·冰雪女神光环绒毛","品阶":"黄","出处":"轮回乐园","类别":"血脉精粹","落点":"天赋能力","说明":"二货雪橇犬褪下的一撮柔软白毛精粹，炼化后赋予温和生命恢复光环，并极易混入兽群不被敌视。"},{"名称":"噬蓝刀劲·消魔快斩诀","品阶":"黄","出处":"轮回乐园","类别":"功法","落点":"功法","说明":"将自身魂力凝于刀锋专门湮灭敌方护体魂力的近战刀诀，每次命中额外削减对手少许魂力储备。"},{"名称":"远古秘药·细胞活化调配卷","品阶":"黄","出处":"轮回乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"进阶炼金药剂学图谱，详述如何萃取万年魂兽血液精华调配无毒淬体秘药，大涨药理辅助造诣。"},{"名称":"试炼场·镜像实战模拟牌","品阶":"黄","出处":"轮回乐园","类别":"奇物","落点":"其他","说明":"刻有刀剑交叉纹路的铁牌，入睡握持可在梦境试炼场召唤自身镜像对练三局，飞速打磨战斗细节。"},{"名称":"苏晓·刀术宗师死寂快刀记忆","品阶":"紫","出处":"轮回乐园","类别":"修行记忆","落点":"功法","说明":"白夜千锤百炼至极致的纯粹刀术宗师技艺记忆，出刀角度狠辣决绝，同阶近战交锋招招直取咽喉要害。"},{"名称":"青钢影·燃魂破魔心法","品阶":"紫","出处":"轮回乐园","类别":"功法","落点":"功法","说明":"灭法之影核心能力折算功法，将魂力转化为淡蓝青钢影能量附着兵刃，撕裂敌方魂力并引动真实痛楚。"},{"名称":"灵魂结晶（璀璨中颗）","品阶":"紫","出处":"轮回乐园","类别":"天材地宝","落点":"精神力","说明":"拳头大小折射七彩灵魂辉光的珍稀晶石，吸收后精神力点数大幅跃升，并加快自创魂技领悟速度。"},{"名称":"巴哈·暗影穿梭毒舌羽精","品阶":"紫","出处":"轮回乐园","类别":"血脉精粹","落点":"天赋能力","说明":"魔鹰巴哈蕴含异空间之力的翠黑羽毛精血，融合后赋予短距次级空间闪避与精准嘲讽扰敌天赋。"},{"名称":"阿姆·凛冬牛头人冰脉臂骨","品阶":"紫","出处":"轮回乐园","类别":"血脉精粹","落点":"魂骨","说明":"寒冰战牛本源凝结的厚重左臂魂骨，大幅提升双臂抗击打巨力并附带寒冰重锤砸地减速魂骨技。"},{"名称":"太阳圣药·阿波罗微型配方卷","品阶":"紫","出处":"轮回乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"狂暴太阳火药剂与晶脂封装秘卷，助魂导师研制出等同七级定装魂导炮弹威力的炽白烈阳爆弹。"},{"名称":"黑王护臂·死寂不灭铁证","品阶":"红","出处":"轮回乐园","类别":"法宝","落点":"生效状态","说明":"死寂城黑王遗留的暗黑金属护臂，豁免一次同大层次必死绝杀重创，使持者在濒死边缘锁血反击五息。"},{"名称":"灵魂结晶（无瑕大颗）","品阶":"红","出处":"轮回乐园","类别":"天材地宝","落点":"精神力","说明":"宛如头颅大小完美切割的灵魂源晶，炼化后精神之海产生蜕变质变，助魂师冲击灵域境精神层次。"},{"名称":"吞噬之核·血气本源晶髓","品阶":"红","出处":"轮回乐园","类别":"血脉精粹","落点":"武魂","说明":"温和净化的暗金吞噬晶核，融入武魂后击败强横魂兽可额外汲取一缕纯粹生命精华淬炼武魂品质。"},{"名称":"血气宗师·百丈血枪杀招谱","品阶":"红","出处":"轮回乐园","类别":"功法","落点":"功法","说明":"凝聚自身磅礴杀气与气血化作实质暗红战枪投掷的绝世武技，无视寻常元素护盾直钉强敌心脉。"},{"名称":"古神源血·生命跃迁结晶","品阶":"红","出处":"轮回乐园","类别":"天材地宝","落点":"魂力等级","说明":"剥离疯狂呓语的纯净金红生命源晶，吞服炼化后体魄生命层次跃升，直接推动魂力修为提升两级。"},{"名称":"至尊锋刃·噬神锻兵秘图","品阶":"金","出处":"轮回乐园","类别":"秘卷图纸","落点":"武魂","说明":"灭法者温养本命刀剑吞噬稀有神金晋阶的无上秘法图卷，可令器武魂或随身主兵不断熔炼金属进化。"},{"名称":"黑枫树·深渊滋养单片魔叶","品阶":"金","出处":"轮回乐园","类别":"天材地宝","落点":"行囊","说明":"虚空至宝黑枫树飘落的一片漆黑枫叶，泡茶饮用或贴身参悟可大幅提升灵魂强度与空间元素亲和。"},{"名称":"灭法之影·元素寂灭剑域","品阶":"金","出处":"轮回乐园","类别":"功法","落点":"领域","说明":"展开遍布淡蓝电弧与黑血丝线的寂灭领域，压制领域内敌方三成元素魂技活性并强化自身斩击穿透。"},{"名称":"原初黑枫树·本源幼苗株（封）","品阶":"彩","出处":"轮回乐园","类别":"天材地宝","落点":"精神力","说明":"多元虚空梦寐以求的黑枫树九封幼苗，栽于精神之海或随身洞天，随修为解封产出珍稀悟道枫叶。"},{"名称":"灭法者·傲歌晶体防御源血（封）","品阶":"彩","出处":"轮回乐园","类别":"血脉精粹","落点":"天赋能力","说明":"苏晓青钢影终极形态傲歌精粹，随修为解封，心念一动瞬间在受击点凝结高密蓝晶护甲并反震破敌。"},{"名称":"深渊断魂影·十万年拟态魂环晶","品阶":"彩","出处":"轮回乐园","类别":"天材地宝","落点":"魂环","说明":"凝聚刀魔与灭法纯粹战魂的深邃暗金魂环晶，达瓶颈吸收可化作完美契合自身的顶配十万年红金魂环。"},{"名称":"主神空间奖励点折算金砖","品阶":"白","出处":"无限恐怖","类别":"器物","落点":"钱包","说明":"主神光球兑换出的高纯度足赤金砖两块，按斗罗当前部自动折算百三十枚金魂币或等值联邦币。"},{"名称":"纳尼亚传奇果味疗伤糖浆","品阶":"白","出处":"无限恐怖","类别":"天材地宝","落点":"行囊","说明":"火红花朵精粹提炼的一小水晶瓶甜美果汁，滴服两滴即可快速愈合轻中度穿刺伤与烫伤。"},{"名称":"主神高效止血喷雾配制图","品阶":"白","出处":"无限恐怖","类别":"秘卷图纸","落点":"辅助职业","说明":"解析纳米凝血酶与草本雾化罐工艺的实用图纸，助药师与魂导师批量自制战地急救止血喷雾。"},{"名称":"T病毒无害抗病免疫血清","品阶":"白","出处":"无限恐怖","类别":"血脉精粹","落点":"生效状态","说明":"楚轩彻底剥离丧尸突变隐患的温和免疫血清，注射后免疫风寒瘟疫并微幅提升一成细胞新陈代谢。"},{"名称":"红后逻辑思维防幻代码卷","品阶":"白","出处":"无限恐怖","类别":"秘卷图纸","落点":"精神力","说明":"人工智能严密二分法逻辑自检手册，熟读可在遭遇低阶幻象时快速凭借常识违和感识破虚假。"},{"名称":"无限弹容量机括供弹夹图纸","品阶":"白","出处":"无限恐怖","类别":"秘卷图纸","落点":"辅助职业","说明":"精巧莫比乌斯环折叠供弹结构草图，可用于改装诸葛神弩或低阶魂导连弩，令装弹量翻倍。"},{"名称":"楚轩·双持枪斗术几何谱","品阶":"黄","出处":"无限恐怖","类别":"功法","落点":"功法","说明":"基于敌方肌肉视线死角概率计算的近战射击体术，令暗器投掷与魂导手枪在贴身战中封死对手闪避。"},{"名称":"血族子爵暗夜血统精粹滴","品阶":"黄","出处":"无限恐怖","类别":"血脉精粹","落点":"天赋能力","说明":"温和改良的西幻血族子爵原血，融合后无需吸食人血，赋予超声波夜视与化作黑蝠群短距滑翔能力。"},{"名称":"银月狼人狂化战血结晶","品阶":"黄","出处":"无限恐怖","类别":"血脉精粹","落点":"天赋能力","说明":"蕴含野性生命力的赤红兽血晶，激发后肌肉膨胀毛发微竖，近战爪击速度、力量与自愈力提升三成。"},{"名称":"精神力控制者·心灵锁链卷","品阶":"黄","出处":"无限恐怖","类别":"功法","落点":"精神力","说明":"詹岚钻研的团队精神共享秘术，可在五百米内搭建小队无声心灵通话频道并共享视野盲区预警。"},{"名称":"绿魔反重力飞行滑板图纸","品阶":"黄","出处":"无限恐怖","类别":"秘卷图纸","落点":"辅助职业","说明":"中洲队早期主力代步飞行器全套魂导转化蓝图，造出后踏板腾空灵活转向，单兵机动侦察极佳。"},{"名称":"亡灵黑经·黄沙障壁残页","品阶":"黄","出处":"无限恐怖","类别":"秘卷图纸","落点":"行囊","说明":"古埃及神秘羊皮残页，注入魂力可操控地面泥沙瞬间筑起厚重沙墙挡箭，或化流沙陷住敌人双足。"},{"名称":"郑吒·爆炸毁灭搏杀记忆","品阶":"紫","出处":"无限恐怖","类别":"修行记忆","落点":"功法","说明":"中洲队队长守护伙伴绝不后退的热血战意与瞬间压缩能量爆发技巧，绝境正面硬撼强敌威势惊人。"},{"名称":"楚轩·凡人布局推演笔记","品阶":"紫","出处":"无限恐怖","类别":"修行记忆","落点":"精神力","说明":"冰冷理性到极致的战场情报搜集、心理诱导与多线布局思维记忆，大幅提升精神洞察与逆风翻盘率。"},{"名称":"零点·高斯狙击死点洞察印","品阶":"紫","出处":"无限恐怖","类别":"修行记忆","落点":"天赋能力","说明":"顶级杀手看穿物体结构脆弱节点的天赋眼力经验，令单体点射魂技或暗器破盾碎甲效果大幅提升。"},{"名称":"太阳真经·圣光净世金页","品阶":"紫","出处":"无限恐怖","类别":"秘卷图纸","落点":"行囊","说明":"镌刻古太阳神辉的纯金书页，诵读激发炽白生命圣光，既可群体驱散尸毒诅咒亦可重创邪魂师。"},{"名称":"少年红龙炽炎心核晶","品阶":"紫","出处":"无限恐怖","类别":"天材地宝","落点":"魂力等级","说明":"西幻巨龙巢穴产出的赤红温润龙晶，火属性或龙类武魂魂师炼化后直升两级魂力并强健心肺耐力。"},{"名称":"阿努比斯死神蝎尾外附骨","品阶":"紫","出处":"无限恐怖","类别":"血脉精粹","落点":"魂骨","说明":"沙漠魔蝎王统帅精华衍生的乌金倒钩尾骨，近身缠斗可从背后诡钻突刺并注入麻痹神经毒素。"},{"名称":"基因锁·三阶入微掌控感悟","品阶":"红","出处":"无限恐怖","类别":"修行记忆","落点":"天赋能力","说明":"解开生命潜能枷锁的入微级身体与模拟控制经验，可将每一丝魂力与肌肉力量发挥至百分百零浪费。"},{"名称":"虎魄刀·白虎凶煞魂环晶","品阶":"红","出处":"无限恐怖","类别":"天材地宝","落点":"魂环","说明":"封存神兵虎魄一缕庚金杀伐战魂的琥珀晶石，达瓶颈时可融为高年限强攻破甲魂环并附吞煞技。"},{"名称":"封神榜·天机因果遮蔽残卷","品阶":"红","出处":"无限恐怖","类别":"秘卷图纸","落点":"其他","说明":"科技与修真结合的奇异金属残卷，携身可屏蔽高阶强者命运预言锁定，并在秘境遗迹中获得先知提示。"},{"名称":"修真元婴翠玉蟠桃果","品阶":"红","出处":"无限恐怖","类别":"天材地宝","落点":"魂力等级","说明":"主神空间A级修真灵果，果肉晶莹清香扑鼻，服食后洗涤肉身杂质并直接提升魂力两级至三级。"},{"名称":"洪荒潜龙变·血龙圣体髓","品阶":"金","出处":"无限恐怖","类别":"血脉精粹","落点":"武魂","说明":"郑吒融合血族能量与真龙内丹蜕变的紫红龙髓，助武魂朝气血圣龙方向良性进化，兼具极速与狂暴。"},{"名称":"心灵之光·潜能具象化领域","品阶":"金","出处":"无限恐怖","类别":"奇物","落点":"领域","说明":"灵魂执念升华绽放的专属心灵之光雏形，展开契合自身本心的独特领域，大幅强化己身并扭曲敌方攻势。"},{"名称":"轩辕剑·人道圣威剑诀拓卷","品阶":"金","出处":"无限恐怖","类别":"秘卷图纸","落点":"功法","说明":"昊天赠予的人皇圣道剑法精义，剑光堂皇浩大无可匹敌，对一切邪魔外道与深渊生物具碾压克制。"},{"名称":"盘古血统·力之极境源血（封）","品阶":"彩","出处":"无限恐怖","类别":"血脉精粹","落点":"天赋能力","说明":"主神空间至高洪荒盘古血脉的一丝九封源血，随修为解封赋予一力破万法神威与无匹肉身不坏底蕴。"},{"名称":"四阶基因锁·入微心灵火种（封）","品阶":"彩","出处":"无限恐怖","类别":"修行记忆","落点":"精神力","说明":"洞察能量微观粒子运转的心灵进化火种，认主识海免疫心魔失控，令魂技控制入微至分子毫巅。"},{"名称":"主神构造·万物解析白晶核","品阶":"彩","出处":"无限恐怖","类别":"天材地宝","落点":"辅助职业","说明":"剥离自光球边角的一枚纯白法则解析晶核，触碰任何陌生魂导器、仙草或古阵即可解析优化图纸配方。"},{"名称":"兴欣网吧陈果暖心大麦茶","品阶":"白","出处":"全职高手","类别":"丹药饮食","落点":"生效状态","说明":"老板娘果果泡制的焦香热大麦茶一壶，熬夜冥想或制图后饮用暖胃生津、快速舒缓眼部干涩疲惫。"},{"名称":"荣耀神之领域金币折算卡","品阶":"白","出处":"全职高手","类别":"器物","落点":"钱包","说明":"印有荣耀双剑徽标的金卡，按斗罗当前部自动折算百二十枚金魂币或等值斗罗联邦币。"},{"名称":"冰霜森林稀有蓝晶矿石","品阶":"白","出处":"全职高手","类别":"天材地宝","落点":"行囊","说明":"散发柔和寒气的淡蓝晶簇两块，是锻造冰属性百锻兵刃或制作低阶寒冰魂导箭簇的良材。"},{"名称":"暗夜猫妖轻灵狼毫毛束","品阶":"白","出处":"全职高手","类别":"天材地宝","落点":"辅助职业","说明":"柔韧顺滑的暗灰兽毛一束，在斗罗中可制成上等制符画笔或编入战靴内衬微增一分落足轻巧。"},{"名称":"罗辑·拆解推算数学草稿册","品阶":"白","出处":"全职高手","类别":"秘卷图纸","落点":"辅助职业","说明":"名校数学天才罗辑推导技能判定框与受击角度的严谨笔记，研读可提升魂导阵列摆放科学性。"},{"名称":"包子入侵·跳脱闷砖偷袭谱","品阶":"白","出处":"全职高手","类别":"秘卷图纸","落点":"功法","说明":"星座流鬼才包荣兴毫无逻辑的抛沙拍砖偷袭小册，冷不丁绕后一记拍击常令死板对手思维短路。"},{"名称":"乔一帆·阵鬼全局策应图","品阶":"白","出处":"全职高手","类别":"秘卷图纸","落点":"其他","说明":"细心温和的大局观控场站位手绘草图，指引辅助与控制系魂师在七人团战中找到最安全高效的支点。"},{"名称":"叶修·Z字抖动与遮影步法","品阶":"黄","出处":"全职高手","类别":"功法","落点":"功法","说明":"荣耀斗神标志性折线变向闪避与卡视角盲区连击步法，近战缠斗中令同阶对手频频丢失锁定目标。"},{"名称":"苏沐橙·押枪借力飞退技巧","品阶":"黄","出处":"全职高手","类别":"修行记忆","落点":"功法","说明":"枪炮师利用射击后坐力凌空滞空位移与浮空连控敌人的精妙手感，远程魂导师风筝保命绝配。"},{"名称":"关榕飞·银武零件公差配比图","品阶":"黄","出处":"全职高手","类别":"秘卷图纸","落点":"辅助职业","说明":"狂热技术宅研究异种稀有材料兼容性的核心手稿，大幅降低多属性魂导器与机括暗器组装排斥率。"},{"名称":"黄少天·剑影步七残影剑诀","品阶":"黄","出处":"全职高手","类别":"功法","落点":"功法","说明":"剑圣高超高速变向拉出数道逼真残影惑敌的敏攻剑技，真假难辨切入后排，突袭辅助魂师极凶。"},{"名称":"张新杰·十秒精准战术怀表图","品阶":"黄","出处":"全职高手","类别":"秘卷图纸","落点":"精神力","说明":"四大战术大师石不转精确到毫厘的冷却计算与奶量分配法则，令治疗辅助魂师团战控魂滴水不漏。"},{"名称":"烈焰森林炎女巫火灵晶核","品阶":"黄","出处":"全职高手","类别":"天材地宝","落点":"魂力等级","说明":"首杀产出的纯净橘红火焰晶石，火属性大魂师至魂尊炼化后稳步提升一级魂力并增火焰掌控。"},{"名称":"罪恶之城暗夜蝙蝠翼膜骨","品阶":"黄","出处":"全职高手","类别":"天材地宝","落点":"行囊","说明":"轻若无物却坚韧隔音的暗紫翼膜骨材，可用于打造静音滑翔翼魂导器或敏攻系轻甲披风。"},{"名称":"千机伞·十二形态变形总图","品阶":"紫","出处":"全职高手","类别":"秘卷图纸","落点":"辅助职业","说明":"苏沐秋呕心沥血设计的枪剑盾矛伞多形态瞬切机括神图，堪称斗罗定制变形魂导器与暗器的无上宝典。"},{"名称":"伏龙翔天·龙抬头变轨枪意","品阶":"紫","出处":"全职高手","类别":"修行记忆","落点":"功法","说明":"叶修成名绝技龙抬头微操记忆，令本已擦肩射偏的龙头枪芒或锁定魂技在最后关头强行折向咬中强敌。"},{"名称":"韩文清·大漠孤烟一往无前拳意","品阶":"紫","出处":"全职高手","类别":"修行记忆","落点":"精神力","说明":"十年霸图拳皇绝不退缩半步的刚猛霸烈拳心，正面硬碰硬对轰时气势如虹，彻底免疫怯战动摇。"},{"名称":"王杰希·魔术师诡道飞行录","品阶":"紫","出处":"全职高手","类别":"修行记忆","落点":"功法","说明":"王不留行天马行空违反常理的高空急停变向飞行技巧，令飞行武魂或飞行魂导师在空战中滑不留手。"},{"名称":"野图霸主·红龙脊髓右臂骨","品阶":"紫","出处":"全职高手","类别":"天材地宝","落点":"魂骨","说明":"神之领域七十级巨龙精华经斗罗规则转化的赤红右臂魂骨，提升出招攻速三成并附烈焰龙牙突刺技。"},{"名称":"叶修·荣耀教科书全系精通记忆","品阶":"红","出处":"全职高手","类别":"修行记忆","落点":"天赋能力","说明":"通晓全职业技能破绽与衔接冷却的巅峰战术大脑，交手三招内即可看穿敌方魂环配置短板并精准克制。"},{"名称":"战矛却邪·斗神破阵黑金矛","品阶":"红","出处":"全职高手","类别":"法宝","落点":"行囊","说明":"一叶之秋招牌黑金战矛实体神兵，矛尖吞吐暗红斗气锋芒，连击叠势触发炫纹加速与霸碎破甲。"},{"名称":"夜雨声烦·剑定天下机会域","品阶":"红","出处":"全职高手","类别":"功法","落点":"领域","说明":"剑圣黄少天耐心潜伏一击必杀的凛冽剑域，展开后大幅掩盖自身杀机并在敌方露出破绽瞬间暴击倍增。"},{"名称":"繁花血景·光影狂剑合击谱","品阶":"红","出处":"全职高手","类别":"秘卷图纸","落点":"功法","说明":"百花双核绚烂光影爆破掩护狂暴重剑突进的传奇双人战法，两名魂师演练纯熟后堪比拟态武魂融合技。"},{"名称":"千机伞·天锻级全形态魂导器","品阶":"金","出处":"全职高手","类别":"器物","落点":"行囊","说明":"君莫笑本命银武经斗罗法则神匠级具现，一念切换战矛、重盾、忍刀、魂导炮与伞盾形态，千变万化。"},{"名称":"君莫笑·散人快打连击奥义","品阶":"金","出处":"全职高手","类别":"修行记忆","落点":"功法","说明":"以极快手速无缝衔接十余种低耗小招打出恐怖僵直控制的无解连招记忆，令同阶对手全程浮空憋屈落败。"},{"名称":"一枪穿云·荒火碎霜双射本能","品阶":"金","出处":"全职高手","类别":"修行记忆","落点":"天赋能力","说明":"枪王周泽楷华丽到极致的体术神射本能，双持远程魂导器或暗器时射速、准度与近身滑铲反击臻至化境。"},{"名称":"荣耀十冠·不灭斗神战魂印（封）","品阶":"彩","出处":"全职高手","类别":"修行记忆","落点":"精神力","说明":"从头再来亦登绝巅的传奇冠军意志火种，认主识海令精神境界无懈可击，全技能冷却衔接与破局顿悟暴涨。"},{"名称":"世界邀请赛·荣耀金杯源晶","品阶":"彩","出处":"全职高手","类别":"天材地宝","落点":"武魂","说明":"汇聚世界巅峰荣耀信仰的璀璨金晶，洗礼器武魂令其衍生全能多形态变化潜质，品质直追神级。"},{"名称":"惊悚乐园游戏币折算匣","品阶":"白","出处":"惊悚乐园","类别":"器物","落点":"钱包","说明":"印有滑稽鬼脸图案的金属筹码币一匣，按斗罗当前部自动折算百三十枚金魂币或等值联邦币。"},{"名称":"物理学圣剑·精钢羊角撬棍图","品阶":"白","出处":"惊悚乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"封不觉钟爱的红漆力学杠杆撬棍锻打图，依图打造的撬棍撬锁破门砸箱子省力无比，近战敲闷棍亦顺手。"},{"名称":"侦探社冰镇柠檬红茶罐","品阶":"白","出处":"惊悚乐园","类别":"丹药饮食","落点":"生效状态","说明":"酸甜冰爽的易拉罐柠檬茶六听，酷暑或地火秘境饮下一听顿觉透心清凉，迅速理清杂乱思绪。"},{"名称":"地精工程防漏绝缘黑胶带","品阶":"白","出处":"惊悚乐园","类别":"天材地宝","落点":"行囊","说明":"韧性惊人且隔绝微弱电流魂力外泄的橡胶卷材，应急缠绕漏能魂导器或包扎固定夹板极为好用。"},{"名称":"猫爷·混沌懒散安抚绒毛团","品阶":"白","出处":"惊悚乐园","类别":"血脉精粹","落点":"行囊","说明":"橘白胖猫随手抖落的柔软毛球，揣于怀中揉捏可令急躁情绪瞬间变得懒洋洋，防范走火入魔小有裨益。"},{"名称":"王叹之·莽夫护腕缝制图","品阶":"白","出处":"惊悚乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"厚牛皮镶嵌铜钉的实用护腕裁制图纸，制作穿戴后可保护手腕关节在全力挥拳时不致扭伤。"},{"名称":"封不觉·零恐惧思维体操录","品阶":"黄","出处":"惊悚乐园","类别":"修行记忆","落点":"精神力","说明":"神经病侦探面对恐怖鬼怪毫无波澜甚至想笑的脱敏心理记忆，大幅增强对恐惧威压与凶煞魂技的免疫力。"},{"名称":"扳手腕·蒸汽液压拳套图纸","品阶":"黄","出处":"惊悚乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"蒸汽朋克风重型冲击拳套结构图，魂导师依图打造后可在出拳瞬间喷气增压，轰碎同阶岩石盾牌。"},{"名称":"灵体显影紫晶单筒镜","品阶":"黄","出处":"惊悚乐园","类别":"天材地宝","落点":"行囊","说明":"天然通灵紫水晶打磨的晶石镜片，透过镜片可清晰看见隐形怨灵、透明毒虫及精神体魂兽踪迹。"},{"名称":"似雨若离·冷艳双剑连斩谱","品阶":"黄","出处":"惊悚乐园","类别":"功法","落点":"功法","说明":"巅峰女刺客干脆利落的双持短剑交叉绞杀剑术，攻速绵密且步伐轻灵，极适合敏攻系双持魂师。"},{"名称":"圣银驱魔十字剑气诀","品阶":"黄","出处":"惊悚乐园","类别":"功法","落点":"功法","说明":"猎魔人专克吸血鬼与恶灵的十字斩击法门，将魂力凝成银白十字光刃挥出，对邪魂师附加灼痛净化。"},{"名称":"怪谈协会秘境线索羊皮卷","品阶":"黄","出处":"惊悚乐园","类别":"秘卷图纸","落点":"其他","说明":"自动浮现墨迹的诡异羊皮卷，踏入斗罗未知古遗迹或迷宫时可浮现一两句隐晦打油诗提示机关生路。"},{"名称":"封不觉·绝境剧本推理记忆","品阶":"紫","出处":"惊悚乐园","类别":"修行记忆","落点":"精神力","说明":"在毫无线索死局中抽丝剥茧看穿阴谋黑幕的巅峰侦探推理智慧，识破伪装陷阱与战局盲点快如电光。"},{"名称":"天马流星拳·气势连打拳谱","品阶":"紫","出处":"惊悚乐园","类别":"功法","落点":"功法","说明":"觉哥魔改版高速幻影重拳，大喊招式名燃烧热血瞬间挥出数十记流星拳芒，声光气势与破防俱佳。"},{"名称":"小灵·战术弱点扫描眼镜图","品阶":"紫","出处":"惊悚乐园","类别":"秘卷图纸","落点":"辅助职业","说明":"高科技融合灵能回路的单边镜框魂导图纸，制成佩戴后可实时标注对手魂力流转薄弱处与能量余量。"},{"名称":"死神黑曜断魂镰矿石","品阶":"紫","出处":"惊悚乐园","类别":"天材地宝","落点":"行囊","说明":"地狱副本沉淀灵魂寒气的漆黑曜石大块，熔入兵刃或斗铠可令攻击附带撕裂精神护盾的阴冷寒芒。"},{"名称":"狂魔战血·越痛越强精粹瓶","品阶":"紫","出处":"惊悚乐园","类别":"血脉精粹","落点":"天赋能力","说明":"提纯自高阶恶魔领主的沸腾紫红血精，融合后生命值每损失两成则攻击速度与暴击力相应提升一成半。"},{"名称":"超人系折算·柔韧橡胶灵果","品阶":"紫","出处":"惊悚乐园","类别":"天材地宝","落点":"魂力等级","说明":"布满螺旋花纹的奇异紫色果实，食之令全身筋骨肌肉具惊人弹性减免钝器捶打，并稳升一级魂力。"},{"名称":"灵识聚变·疯人院破限魂火","品阶":"红","出处":"惊悚乐园","类别":"修行记忆","落点":"精神力","说明":"封不觉撕裂精神极限激发出的苍白灵识聚变状态感悟，十息内精神力与全魂技穿透力狂飙突进破尽强敌。"},{"名称":"吐槽役·滑稽因果律免控章","品阶":"红","出处":"惊悚乐园","类别":"奇物","落点":"生效状态","说明":"刻着死鱼眼表情的古铜徽章，当敌方释放庄严威压或魅惑控制时精准吐槽一句即可强行挣脱硬直一息。"},{"名称":"梦魇骑士·幽冥战马魂灵晶","品阶":"红","出处":"惊悚乐园","类别":"天材地宝","落点":"魂环","说明":"踏火而行的深渊梦魇兽本源魂晶，达瓶颈时可融为万年暗火双属速度型魂环或可骑乘幽冥战马魂灵。"},{"名称":"百鬼夜行·怪谈幻象领域图","品阶":"红","出处":"惊悚乐园","类别":"秘卷图纸","落点":"领域","说明":"绘满奇诡都市传说与魑魅魍魉的画卷，炼化展开幽暗怪谈领域，召唤千奇百怪幻象纠缠削弱敌群。"},{"名称":"封不觉·高维玩家破局直觉","品阶":"金","出处":"惊悚乐园","类别":"修行记忆","落点":"天赋能力","说明":"视生死危机如通关解谜的超然玩家视角本能，任何必死绝阵在你眼中皆会自动浮现至少一条隐藏生路。"},{"名称":"神圣天马座·星光翼外附魂骨","品阶":"金","出处":"惊悚乐园","类别":"血脉精粹","落点":"魂骨","说明":"燃烧小宇宙信念凝成的璀璨洁白星光双翼外附魂骨，赋予超高速星光闪避与天马彗星冲击绝技。"},{"名称":"伊甸禁果·数据重构金苹果","品阶":"金","出处":"惊悚乐园","类别":"天材地宝","落点":"魂力等级","说明":"流转金色法则符文的完美金苹果，咬食炼化可重塑洗练经脉暗伤，直接助高阶魂师跃升两至三级魂力。"},{"名称":"觉哥·无惧无怖绝对理智芯（封）","品阶":"彩","出处":"惊悚乐园","类别":"修行记忆","落点":"精神力","说明":"斩断恐惧本能却保留人性底线的至高精神核心，认主识海万邪不侵，同阶至高精神冲击与神威压迫如清风拂面。"},{"名称":"终焉长廊·叙事微调鹅毛笔（封）","品阶":"彩","出处":"惊悚乐园","类别":"法宝","落点":"行囊","说明":"触及世界底层规则的纯白羽毛笔九封态，随修为解封，可消耗海量魂力将敌方一项锁定魂技判定改写为偏斜擦伤。"},{"名称":"基金会外勤特工活动经费箱","品阶":"白","出处":"SCP基金会","类别":"奇物","落点":"钱包","说明":"用于各地潜伏调查的无痕金条与通行银币手提包，按当前部折算一百四十枚金魂币或等值联邦币入账。"},{"名称":"SCP-294出产的一杯完美清茶","品阶":"白","出处":"SCP基金会","类别":"丹药饮食","落点":"魂力等级","说明":"万能咖啡机纸杯盛装的一杯恰到好处温润灵气清茗，趁热饮尽顿觉丹田暖流微涌，夯实少许当前魂力修为底蕴。"},{"名称":"SCP-348·来自父亲的暖心热汤","品阶":"白","出处":"SCP基金会","类别":"丹药饮食","落点":"生效状态","说明":"青花浅瓷碗盛着的清甜蔬菜鸡汤，孤身游历负伤疲惫时喝完，碗底会浮现一行鼓励暖语，温和抚平小伤与思乡孤寂。"},{"名称":"B级记忆清除温和宁神喷雾","品阶":"白","出处":"SCP基金会","类别":"器物","落点":"行囊","说明":"灰色小喷罐，对准被吓破胆的普通人或低阶俘虏轻喷一下，可令其昏睡一觉并模糊遗忘近半刻钟内目睹主角底牌的画面。"},{"名称":"破碎之神教会·精密发条血晶","品阶":"白","出处":"SCP基金会","类别":"血脉精粹","落点":"魂环","说明":"无传染性的微缩金铜发条能量晶核，在十级初阶瓶颈时可化作精准控制型金属魂环，平日吸收则微增既有器武魂魂环年限。"},{"名称":"站点主管权限卡·禁制破锁器","品阶":"白","出处":"SCP基金会","类别":"器物","落点":"其他","说明":"印有基金会三箭头徽记的黑白磁卡，贴近低中阶机械门锁或简易魂导禁制锁孔三息，可共振弹开锁舌悄然潜入。"},{"名称":"哪都通快递特别奖金信封","品阶":"白","出处":"一人之下","类别":"奇物","落点":"钱包","说明":"徐四批条发放的厚实牛皮纸奖金袋，经系统合规兑换为当前部一百三十枚金魂币或等值联邦币；神界折作灵石入行囊。"},{"名称":"宝儿姐磨亮的冈本零点零一刀","品阶":"白","出处":"一人之下","类别":"器物","落点":"行囊","说明":"被砂轮磨得薄如蝉翼、吹毛断发的精钢菜刀，切肉削铁顺滑无比，随手揣在怀里出刀极快且毫不惹人起疑。"},{"名称":"龙虎山后山清茶配斋饼","品阶":"白","出处":"一人之下","类别":"丹药饮食","落点":"生效状态","说明":"田晋中老真人院里泡的清冽云雾山茶配素油酥饼，吃茶静坐半刻钟可涤除心浮气躁，令冥想入定快上三分。"},{"名称":"罗天大醮参赛纪念玉牌","品阶":"白","出处":"一人之下","类别":"奇物","落点":"其他","说明":"镌有太极云纹的温润岫玉腰牌，佩于腰间冬暖夏凉，与传统宗门或学院长辈交谈时易添几分名门好感。"},{"名称":"吕家明魂术·如意劲先天血脉","品阶":"白","出处":"一人之下","类别":"血脉精粹","落点":"魂力等级","说明":"四家之一吕氏稀薄温和的一丝先天异人血脉引子，初阶炼化可疏通经脉滞涩、夯实提升一级魂力修为。"},{"名称":"星舰地球冬眠时代储备金匣","品阶":"白","出处":"三体","类别":"奇物","落点":"钱包","说明":"危机纪元封存的足赤金砖条匣，经系统折算为当前部一百四十枚金魂币或等值联邦币；神界折作精金碎粒入行囊。"},{"名称":"太阳系舰队高能合成营养膏","品阶":"白","出处":"三体","类别":"丹药饮食","落点":"行囊","说明":"深空航行配发的牙膏管装全营养果味餐膏六支，单手一挤咽下即刻补齐人体所需盐分热量并缓回两成体力。"},{"名称":"丁仪·球状闪电观测手札","品阶":"白","出处":"三体","类别":"秘卷图纸","落点":"辅助职业","说明":"物理学家手绘球状雷电游走轨迹与绝缘诱导原理的小册，供雷属性魂师或魂导师翻阅微增控雷精准度。"},{"名称":"高能激光琴弦·防身切割丝","品阶":"白","出处":"三体","类别":"器物","落点":"行囊","说明":"收纳于金属指环内的一丈长坚韧细钢丝，两端配防割指套，野外锯断铁锁栅栏或绊马设伏干净利落。"},{"名称":"麦田守望·黄金时代陈酿威士忌","品阶":"白","出处":"三体","类别":"丹药饮食","落点":"生效状态","说明":"罗辑从海底打捞同款琥珀色陈年麦芽美酒一瓶，小抿一口橡木醇香满溢，平复大战前夜紧张心绪。"},{"名称":"博丽神社赛钱箱香火钱袋","品阶":"白","出处":"东方Project","类别":"奇物","落点":"钱包","说明":"难得塞满一袋铜钱碎银的巫女私房钱囊，经系统大方凑整折算为当前部一百一十枚金魂币或等值联邦币。"},{"名称":"夜雀食堂·米斯蒂娅烤八目鳗","品阶":"白","出处":"东方Project","类别":"丹药饮食","落点":"生效状态","说明":"刷满浓郁秘制酱汁炭烤的喷香鳗鱼串，趁热吃下不仅明目解乏，更能立即驱散夜盲与低阶致盲烟雾影响。"},{"名称":"雾之湖琪露诺冻青蛙冰晶","品阶":"白","出处":"东方Project","类别":"天材地宝","落点":"行囊","说明":"冰之妖精随手凝结却久置不化的纯澈小冰块，不含真青蛙，夏日含服或贴额可瞬间降温清心、缓解火毒燥热。"},{"名称":"人间之里红茶配竹笋烧麦","品阶":"白","出处":"东方Project","类别":"丹药饮食","落点":"行囊","说明":"雾雨魔法店旁茶屋打包的清甜大吉岭红茶与鲜嫩烧麦，食毕温暖脾胃，温和回补两成日常消耗魂力。"},{"名称":"鸿上基金会细胞硬币袋","品阶":"白","出处":"假面骑士","类别":"奇物","落点":"钱包","说明":"印有猛禽鱼虫浮雕的银白细胞硬币一袋，按当前部折算一百三十枚金魂币或等值联邦币；神界折作白银精砂入行囊。"},{"名称":"风都鸣海侦探社手冲咖啡","品阶":"白","出处":"假面骑士","类别":"丹药饮食","落点":"生效状态","说明":"左翔太郎半吊子却用心的热手冲黑咖啡两壶，微苦回甘，饮后理清纷乱头绪，在推理破案与识海冥想时精神更集中。"},{"名称":"石森极速机车保养油膏","品阶":"白","出处":"假面骑士","类别":"天材地宝","落点":"行囊","说明":"散发清香的高标号合成润滑防锈脂，涂抹于魂导机车、机甲轴承或诸葛神弩机括内，令机械运转丝滑无声绝不卡壳。"},{"名称":"极光帷幕·路过信标残卡","品阶":"白","出处":"假面骑士","类别":"奇物","落点":"其他","说明":"泛着七彩水波微光的半透明卡片，脱战遇雨雪封山时激活可撑开一面挡风遮雨灰幕并小幅遮掩营地火光。"},{"名称":"Amazon细胞·温和野性气血滴","品阶":"白","出处":"假面骑士","类别":"血脉精粹","落点":"魂力等级","说明":"经压制手环完全锁死噬人冲动的温和活性细胞滴，初阶魂师炼化后强健脾胃气血并夯实提升小半级至一级魂力底蕴。"},{"名称":"刺客排行榜悬赏金袋","品阶":"白","出处":"刺客伍六七","类别":"奇物","落点":"钱包","说明":"刺客组织结算的足额佣金，没有被中间商鸡大保抽成，折算当前部一百三十枚金魂币或等值联邦币入账。"},{"名称":"阿七手推车秘制酱爆牛丸串","品阶":"白","出处":"刺客伍六七","类别":"丹药饮食","落点":"行囊","说明":"弹牙爆汁的正宗手打牛丸五串，竹签串起边走边吃，迅速回复两成体能与饥饿感，拿在手里弹出去还能当石子打麻穴。"},{"名称":"大保发廊洗剪吹贵宾金卡","品阶":"白","出处":"刺客伍六七","类别":"奇物","落点":"其他","说明":"闪闪发亮的烫金塑料会员卡，随身携带可自动保持发型清爽蓬松不凌乱，哪怕狂风淋雨过后一甩头依然帅气。"},{"名称":"可乐的快乐整蛊爆竹包","品阶":"白","出处":"刺客伍六七","类别":"器物","落点":"行囊","说明":"彩纸包装的响亮彩带闪光小摔炮一袋，冷不防甩在敌人脚边噼啪乱响喷彩烟，用来制造混乱溜之大吉颇为顺手。"},{"名称":"黄金屋摩拉钱袋","品阶":"白","出处":"原神","类别":"奇物","落点":"钱包","说明":"璃月黄金屋新铸的澄金摩拉一袋，既作炼金媒介亦按当前部折算一百三十枚金魂币或等值联邦币入账。"},{"名称":"提瓦特煎蛋·复苏荷包蛋","品阶":"白","出处":"原神","类别":"丹药饮食","落点":"行囊","说明":"单面流心如初升朝阳的嫩煎蛋，喂予力竭晕厥的同伴或自服可温润唤醒神智并回补一成气血。"},{"名称":"风神瞳共鸣碎晶·轻身石","品阶":"白","出处":"原神","类别":"天材地宝","落点":"生效状态","说明":"逸散微风灵气的苍青碎晶，吸收后永久微增一丝肺活量与攀爬游泳耐力，日常赶路步履更为轻快。"},{"名称":"留影机·枫丹光学记景匣","品阶":"白","出处":"原神","类别":"器物","落点":"其他","说明":"发条与水元素透镜组装的精巧留影机，一按快门即可将眼前风光、阵纹或人物定格为清晰彩色画片。"},{"名称":"阿攻糖·仙峰寺秘糖","品阶":"白","出处":"只狼","类别":"丹药饮食","落点":"生效状态","说明":"注入修罗护法劲力的硬糖，咬碎摆出架势后十息内近战攻击力微涨一成五，代价是自身护体魂力略薄。"},{"名称":"鸣种·破幻脆响豆","品阶":"白","出处":"只狼","类别":"天材地宝","落点":"行囊","说明":"林间奇树结出的脆壳豆荚，指尖捻碎发出清越声波，可瞬间震散周边低阶迷雾与精神幻象魂技。"},{"名称":"苇名古钱袋·铁炮钱囊","品阶":"白","出处":"只狼","类别":"奇物","落点":"钱包","说明":"扎口严实的沉甸甸战国钱袋，折算当前部一百枚金魂币或等值联邦币；急战时亦可整袋掷出砸脸惑敌。"},{"名称":"飞雪·神灵纸吹雪","品阶":"白","出处":"只狼","类别":"奇物","落点":"行囊","说明":"净水抄造的祈神碎纸，迎风撒向兵刃可令刀锋短时缠绕淡紫驱邪微光，对怨灵与阴寒魂兽小幅增伤。"},{"名称":"灰烬团·忍军暗算包","品阶":"白","出处":"只狼","类别":"器物","落点":"行囊","说明":"篝火细灰裹成的脆皮灰球，近身迎面掷碎扬起迷眼呛鼻灰雾，令缺乏精神探测的对手短暂失明失措。"},{"名称":"宇宙警备队星间通用晶币袋","品阶":"白","出处":"奥特曼","类别":"奇物","落点":"钱包","说明":"友好星系贸易往来的纯净光晶币，经系统兑换为当前部一百二十枚金魂币或等值联邦币；神界折作星光砂入行囊。"},{"名称":"大古同款胜利队便携营养棒","品阶":"白","出处":"奥特曼","类别":"丹药饮食","落点":"行囊","说明":"巡逻飞行员随身携带的高能牛奶巧克力风味压缩粮，两口吃完迅速补充饥饿体力并略缓高空颠簸眩晕。"},{"名称":"奥特签名·高空求援光信弹","品阶":"白","出处":"奥特曼","类别":"奇物","落点":"其他","说明":"向夜空指尖一划即可升起百米高醒目金色符号光纹，数十里外清晰可见，方便与失散同伴在密林中联络汇合。"},{"名称":"光之国绿族治愈温养露","品阶":"白","出处":"奥特曼","类别":"丹药饮食","落点":"生效状态","说明":"银十字见习药剂师调配的清甜翠露，外敷消肿止痛不留疤痕，内服温润嗓音并缓解日晒灼伤。"},{"名称":"赛文·行星守护者历战记忆","品阶":"白","出处":"奥特曼","类别":"修行记忆","落点":"精神力","说明":"恒星观测员游历群星守护弱小的坚定心志记忆，温润识海微增精神力定力，面对强权胁迫时从容镇定。"},{"名称":"天命吼姆金币礼盒","品阶":"白","出处":"崩坏3","类别":"奇物","落点":"钱包","说明":"印着呆萌黄兔子头像的纯金纪念币一盒，按当前部折算一百三十枚金魂币或等值联邦币；神界折作金辉砂入行囊。"},{"名称":"体力药水·西瓜苏打冰饮","品阶":"白","出处":"崩坏3","类别":"丹药饮食","落点":"行囊","说明":"夏日休伯利安特供冰镇西瓜汽水两瓶，咕咚饮下清凉解暑，即刻回复两成五日常消耗的体能与少许魂力。"},{"名称":"休伯利安舰桥通行徽章","品阶":"白","出处":"崩坏3","类别":"奇物","落点":"其他","说明":"流线型合金纪念胸针，别于领口可微增自身统率气度，并在使用金属魂导器时略微降低一丝静电干扰。"},{"名称":"包菜娘爱酱的应急维修钳","品阶":"白","出处":"崩坏3","类别":"器物","落点":"行囊","说明":"轻巧顺手的绿色多功能万能扳手钳，拆解暗器卡壳、拧紧魂导外壳螺丝或野外修补车轴皆事半功倍。"},{"名称":"星际和平公司信用点卡袋","品阶":"白","出处":"崩坏：星穹铁道","类别":"奇物","落点":"钱包","说明":"黑金磁条结算卡，系统自动兑付为当前部一百二十枚金魂币或等值联邦币；神界折作紫晶碎块入行囊。"},{"名称":"奇巧零食·催吐剂搞怪包","品阶":"白","出处":"崩坏：星穹铁道","类别":"丹药饮食","落点":"行囊","说明":"一袋酥脆回魂米果配一小瓶苦涩催吐剂，米果快速补充一成五魂力，催吐剂则可在误食毒草毒酒瞬间催吐解围。"},{"名称":"筑城者加热核心·暖手炉","品阶":"白","出处":"崩坏：星穹铁道","类别":"器物","落点":"行囊","说明":"贝洛伯格地髓矿驱动的掌心金属暖炉，在极北之地等酷寒风雪环境中随身揣着可恒温护体、防止手指冻僵。"},{"名称":"帕姆列车长特制果蔬汁","品阶":"白","出处":"崩坏：星穹铁道","类别":"丹药饮食","落点":"生效状态","说明":"观景车厢鲜榨的酸甜果蔬饮，喝完整个人神清气爽，赶路疲劳一扫而空并在半日内微增抗晕船晕车定力。"},{"名称":"瑞达尼亚克朗金币袋","品阶":"白","出处":"巫师3","类别":"奇物","落点":"钱包","说明":"诺维格瑞银行兑讫的足金克朗一袋，按当前部折算一百三十枚金魂币或等值联邦币；神界折作金精碎粒入行囊。"},{"名称":"猫魔药·暗夜视物饮","品阶":"白","出处":"巫师3","类别":"丹药饮食","落点":"生效状态","说明":"灰色浑浊却实用的炼金药水，饮下一时辰内在伸手不见五指的地底矿洞与夜林中视物清晰如黑白白昼。"},{"名称":"陶森特庄园红酒（一瓶）","品阶":"白","出处":"巫师3","类别":"丹药饮食","落点":"行囊","说明":"白鸦葡萄园阳光佳酿，果香馥郁，晚间小酌一杯可舒缓精神紧绷并令次日晨起冥想效率微增。"},{"名称":"昆特牌·北方领域典藏匣","品阶":"白","出处":"巫师3","类别":"奇物","落点":"其他","说明":"做工考究的木匣策略纸牌，闲暇邀友人同窗对弈一局极易拉近交情，推演牌局亦可微磨心算定力。"},{"名称":"回复药G·蜂蜜草药饮","品阶":"白","出处":"怪物猎人","类别":"丹药饮食","落点":"行囊","说明":"药草与森林野蜂蜜调合的甜润绿饮，边跑动边喝即可迅速平复轻中度外伤，恢复三成气血。"},{"名称":"猎人公会泽尼赏金袋","品阶":"白","出处":"怪物猎人","类别":"奇物","落点":"钱包","说明":"完成讨伐委托结算的沉重赏金袋，按当前部折算一百三十枚金魂币或等值联邦币；神界折作矿晶砂入行囊。"},{"名称":"闪光玉·眩目投掷虫球","品阶":"白","出处":"怪物猎人","类别":"器物","落点":"行囊","说明":"封存光虫的脆壳投掷球五枚，在飞行魂兽或强敌眼前炸开刺目白光，极易令其短暂致盲并从半空栽落。"},{"名称":"烤熟的肉·完美火候兽排","品阶":"白","出处":"怪物猎人","类别":"丹药饮食","落点":"生效状态","说明":"伴随欢快旋律烤至外焦里嫩的带骨大肉排，咬下肉汁四溢，瞬间补满饥饿感并恢复充沛体能耐力。"},{"名称":"泡狐龙锦鳞·水芸滑步血精","品阶":"白","出处":"怪物猎人","类别":"血脉精粹","落点":"生效状态","说明":"淡粉莹润的泡狐龙体表泡沫精粹，融合后半日内脚底可随心分泌滑溜泡沫，地面滑步转身迅捷柔美且衣尘不染。"},{"名称":"银片钱袋·九界通用银囊","品阶":"白","出处":"战神","类别":"奇物","落点":"钱包","说明":"矮人工坊流通的精致雕花银片一袋，按当前部折算一百二十枚金魂币或等值联邦币；神界折作白银矿砂入行囊。"},{"名称":"复活石·女武神微光石","品阶":"白","出处":"战神","类别":"奇物","落点":"行囊","说明":"矮人售卖的简易护心绿石，当主角力竭昏迷瞬间自动碎裂迸发微光，勉强唤醒神智并回补一成五气血。"},{"名称":"希尔德工坊磨刀冰石","品阶":"白","出处":"战神","类别":"天材地宝","落点":"行囊","说明":"米德加尔特冰河打磨的寒铁砥石，战前打磨刀枪暗器三十息，可令锋刃在一刻钟内略微提升破甲锋利度。"},{"名称":"世界树枝叶·渡鸦信标","品阶":"白","出处":"战神","类别":"奇物","落点":"其他","说明":"泛着淡青光晕的树叶书签，夹于地图中可感应百里内已知城镇方位并驱散普通山林瘴雾迷向。"},{"名称":"行商浪人帝国王座金币匣","品阶":"白","出处":"战锤40K","类别":"奇物","落点":"钱包","说明":"持有贸易特许状贵族赏赐的双头鹰金盾币一匣，折算当前部一百四十枚金魂币或等值联邦币；神界折作金晶入行囊。"},{"名称":"星界军高能压缩军粮与阿马赛克酒","品阶":"白","出处":"战锤40K","类别":"丹药饮食","落点":"行囊","说明":"纯正谷物肉糜烘烤的耐存军官口粮砖配一小扁壶香醇阿马赛克白兰地，快速填饱肚子驱散寒湿并回补两成体力。"},{"名称":"机械教祝圣熏香与护机神油","品阶":"白","出处":"战锤40K","类别":"天材地宝","落点":"行囊","说明":"散发松脂檀香的纯铜保养油瓶，擦拭兵刃暗器或魂导阵列后防潮防蚀，令器物握持手感顺畅舒心。"},{"名称":"帝国纯洁印章·蜡封羊皮卷","品阶":"白","出处":"战锤40K","类别":"法宝","落点":"生效状态","说明":"红蜡钤印加书虔诚誓言的羊皮飘带，扣于肩甲或衣襟可在三日内微增正气凛然感，驱散低阶阴风鬼魅骚扰。"},{"名称":"罗德岛贸易站赤金条匣","品阶":"白","出处":"明日方舟","类别":"奇物","落点":"钱包","说明":"源石工艺压铸的澄亮赤金小砖两块，折算当前部一百四十枚金魂币或等值联邦币；神界折作赤金精矿入行囊。"},{"名称":"理智小样·罗德岛焦糖咖啡","品阶":"白","出处":"明日方舟","类别":"丹药饮食","落点":"生效状态","说明":"博士办公桌常备的温热便携杯装咖啡，饮后扫除午后困倦，一个时辰内阅读图谱与冥想凝神效率微增。"},{"名称":"大帝黑胶唱片与源石音响","品阶":"白","出处":"明日方舟","类别":"奇物","落点":"其他","说明":"无需插电只需一缕魂力即可播放劲爆说唱的便携黑胶机，宿营聚会时烘托欢快气氛颇具奇效。"},{"名称":"芙蓉特制无糖健康营养餐","品阶":"白","出处":"明日方舟","类别":"丹药饮食","落点":"行囊","说明":"水煮蔬菜泥配无盐鸡胸肉的健康餐盒，味道虽寡淡如草，但吞下后确实能扎实平复肠胃燥火并缓回两成气血。"},{"名称":"涂山红仙界五彩棒糖礼袋","品阶":"白","出处":"狐妖小红娘","类别":"丹药饮食","落点":"生效状态","说明":"涂山苏苏最爱的超大号螺旋五彩棒棒糖五支，含着甜滋滋心情极佳，缓慢平复心神消耗并微回一成五魂力。"},{"名称":"一气道盟除妖赏银银票匣","品阶":"白","出处":"狐妖小红娘","类别":"奇物","落点":"钱包","说明":"盖着朱砂大印的足纹官银与金叶子，按当前部折算一百三十枚金魂币或等值联邦币；神界折作白玉灵砂入行囊。"},{"名称":"白月初私藏叫花鸡荷叶包","品阶":"白","出处":"狐妖小红娘","类别":"丹药饮食","落点":"行囊","说明":"黄泥煨熟敲开后荷香扑鼻、骨酥肉烂的肥嫩叫花鸡，吃光立刻扫除饥肠辘辘并恢复充沛体能。"},{"名称":"相思树下红线姻缘铃","品阶":"白","出处":"狐妖小红娘","类别":"奇物","落点":"其他","说明":"系着金丝红绳的玲珑铜铃，佩于腕间音色清亮悦耳，微增人际亲和力并可在走散时与相熟同伴百步内感应轻响。"},{"名称":"大秦半两黄金镒饼钱袋","品阶":"白","出处":"秦时明月","类别":"奇物","落点":"钱包","说明":"咸阳少府铸造的足赤黄金饼与秦半两，按当前部折算一百三十枚金魂币或等值联邦币；神界折作金石碎粒入行囊。"},{"名称":"庖丁解牛刀工·有间客栈牛肉面","品阶":"白","出处":"秦时明月","类别":"丹药饮食","落点":"生效状态","说明":"桑海城庖丁大掌柜高汤宽面配大片酱牛肉，热乎吃下一大碗浑身通泰，一个时辰内体力充沛且手腕运刀略添几分顺滑。"},{"名称":"盗跖·电光神行防滑草鞋","品阶":"白","出处":"秦时明月","类别":"器物","落点":"行囊","说明":"混编天蚕韧麻的轻便行旅鞋，看似不起眼却耐磨防滑不沾泥水，飞檐走壁落地无声，微增一丝轻身灵敏。"},{"名称":"雪女·妃雪阁清心竹叶酿","品阶":"白","出处":"秦时明月","类别":"丹药饮食","落点":"行囊","说明":"蓟城名满天下的清雅竹筒美酒，甘冽沁凉不醉人，小酌几口可平复焦躁并温和回复两成日常魂力。"},{"名称":"妖灵会馆任务悬赏灵石袋","品阶":"白","出处":"罗小黑战记","类别":"奇物","落点":"钱包","说明":"会馆柜台结算的一小袋莹润灵玉珠与现钞，经系统兑换为当前部一百三十枚金魂币或等值联邦币入账。"},{"名称":"蓝溪镇老君清茗灵露叶","品阶":"白","出处":"罗小黑战记","类别":"天材地宝","落点":"生效状态","说明":"灵泉滋养的碧绿茶芽一罐，泡水清甜沁脾，饮后半日内耳聪目明、识海宁静，略微加快魂力自然平复。"},{"名称":"小黑最爱深海鲜烤鱼干篮","品阶":"白","出处":"罗小黑战记","类别":"丹药饮食","落点":"行囊","说明":"无限亲手收拾烤得金黄酥香、不咸不腥的大竹篮小鱼干，解馋顶饿快速回复两成体力，更是投喂猫科魂兽的绝杀利器。"},{"名称":"无限海上木筏冥想心得","品阶":"白","出处":"罗小黑战记","类别":"修行记忆","落点":"精神力","说明":"随波逐流漂泊大海仍能安然入定吐纳的随遇而安心境感悟，令主角在颠簸车船、嘈杂闹市中冥想不受分毫干扰。"},{"名称":"金系灵质初阶凝针图谱","品阶":"白","出处":"罗小黑战记","类别":"秘卷图纸","落点":"辅助职业","说明":"手绘如何用少量魂力将碎铁片快速塑形为整齐飞针钉的入门技巧图解，方便唐门暗器手在野外就地取材补给暗器。"},{"名称":"阿根哥哥冰系凝霜血脉滴","品阶":"白","出处":"罗小黑战记","类别":"血脉精粹","落点":"武魂","说明":"温和清凉的一滴凝霜灵液，融入体内微增一丝冰水元素亲和度，酷暑天自带凉爽体质且手指可凝出冰花。"},{"名称":"黄金卢恩·旅人碎金","品阶":"白","出处":"艾尔登法环","类别":"奇物","落点":"钱包","说明":"交界地流散的微光金辉结晶，折算当前部一百二十枚金魂币或等值联邦币；神界折为纯粹光尘入行囊。"},{"名称":"煮熟虾子·流氓秘制餐","品阶":"白","出处":"艾尔登法环","类别":"丹药饮食","落点":"生效状态","说明":"湖区煮虾老哥盐水现煮的大壳河虾，趁热食下气血旺盛，一炷香内小幅提升皮肉抗击打韧性。"},{"名称":"温热石·黄金树赐福石","品阶":"白","出处":"艾尔登法环","类别":"奇物","落点":"行囊","说明":"搁置地面即可散发暖黄微光的扁石，小范围缓慢抚平周围生灵的皮外轻伤，露营休整颇为实用。"},{"名称":"龟颈肉干·耐力食盒","品阶":"白","出处":"艾尔登法环","类别":"丹药饮食","落点":"行囊","说明":"香料腌制风干的韧劲肉脯，细嚼咽下可加速体能与呼吸平复，适合高强度体术修炼间隙补给。"},{"名称":"比尔吉沃特金海妖币袋","品阶":"白","出处":"英雄联盟","类别":"奇物","落点":"钱包","说明":"海盗港湾流通的沉重金海妖古币，折算当前部一百二十枚金魂币或等值联邦币；神界折作深海珍珠砂入行囊。"},{"名称":"复用型药水·翠绿回春瓶","品阶":"白","出处":"英雄联盟","类别":"丹药饮食","落点":"行囊","说明":"自生草木清露的双格小水晶瓶，饮下一格在十息内缓回两成气血，每次回城或宿营安睡一夜自动重新续满。"},{"名称":"真视守卫·破隐侦查图腾","品阶":"白","出处":"英雄联盟","类别":"奇物","落点":"行囊","说明":"三枚绯红独眼小木桩，插于营地或战场角落可照破周围十米内的普通光学隐身、障眼迷雾与潜行气息。"},{"名称":"魄罗佳肴·雪原暖心饼干","品阶":"白","出处":"英雄联盟","类别":"丹药饮食","落点":"生效状态","说明":"弗雷尔卓德烘焙的奶香脆饼，自己吃暖胃抗寒，投喂给温顺魂兽或魂灵更能迅速博取亲近好感。"},{"名称":"采血瓶·雅南治愈血剂","品阶":"白","出处":"血源诅咒","类别":"丹药饮食","落点":"行囊","说明":"猎人随身常备的速效疗伤药液，拍入大腿或口服可在两息内回复两成五气血，动作干脆不耽误走位。"},{"名称":"镇静剂·稳神清心露","品阶":"白","出处":"血源诅咒","类别":"丹药饮食","落点":"生效状态","说明":"浓稠微涩的安定药液，饮下可迅速压制邪眸或杀气类魂技引发的心跳狂乱与精神躁动，各段静心皆宜。"},{"名称":"血之回响·凝结碎晶袋","品阶":"白","出处":"血源诅咒","类别":"奇物","落点":"钱包","说明":"狩猎之夜沉淀的温热红晶，折算当前部一百三十枚金魂币或等值联邦币；神界折作赤晶微砂入行囊。"},{"名称":"火纸·猎人擦火符纸","品阶":"白","出处":"血源诅咒","类别":"器物","落点":"行囊","说明":"粗糙砂纸般的涂油符纸，顺刀脊一抹即令兵刃腾起持续三十息的烈焰，对植物系与兽武魂有灼烧奇效。"},{"名称":"猎人印记·梦境唤醒符","品阶":"白","出处":"血源诅咒","类别":"奇物","落点":"其他","说明":"脑海中倒悬符文的金属吊坠，握紧集中精神可瞬间挣脱普通催眠、梦魇类控制魂技，保持灵台清明。"},{"名称":"夜之城欧元筹码卡匣","品阶":"白","出处":"赛博朋克2077","类别":"奇物","落点":"钱包","说明":"无记名高额信用筹码条，经系统兑换为当前部一百五十枚金魂币或等值联邦币；神界折作流光晶牌入行囊。"},{"名称":"创伤小组白金信号扣","品阶":"白","出处":"赛博朋克2077","类别":"奇物","落点":"其他","说明":"折算为一枚一次性应急护身能量扣，受到重创瞬间自动激发一层维持三息的白光急救气泡并止住大出血。"},{"名称":"来生酒吧·强尼特调烈酒","品阶":"白","出处":"赛博朋克2077","类别":"丹药饮食","落点":"生效状态","说明":"龙舌兰配生啤加一撮辣椒粉的传奇特调，辛辣提神，饮下后半刻钟内痛觉略微迟钝、胆气倍增。"},{"名称":"电磁脉冲手雷·破盾圆球","品阶":"白","出处":"赛博朋克2077","类别":"器物","落点":"行囊","说明":"三枚便携电弧震荡球，投出爆开蓝白电网，对低中阶魂导护罩、雷系以外的金属器械有短暂过载瘫痪奇效。"},{"名称":"罗刹街寄灵人通关灵币袋","品阶":"白","出处":"镇魂街","类别":"奇物","落点":"钱包","说明":"冥界商铺流通的古朴铜金灵币一囊，经系统折算为当前部一百三十枚金魂币或等值联邦币；神界折作灵晶砂入行囊。"},{"名称":"大焦热火气淬体石","品阶":"白","出处":"镇魂街","类别":"天材地宝","落点":"行囊","说明":"罗刹街地脉析出的温热赤红砾石三块，泡入练功药浴桶中可活血化瘀、加速消除白日近身搏击留下的淤青肿痛。"},{"名称":"曹玄亮·唐门机括暗器手札","品阶":"白","出处":"镇魂街","类别":"秘卷图纸","落点":"辅助职业","说明":"少年镇魂将钻研袖珍甩手雷镖与孔雀翎部件的心得笔记，与斗罗唐门暗器手法相互印证，微增暗器组装熟练度。"},{"名称":"羽林街镇魂将巡夜战忆","品阶":"白","出处":"镇魂街","类别":"修行记忆","落点":"精神力","说明":"常年在夜雾街巷清剿恶灵的巡逻警觉经验，融合后夜间值守不易打盹，对背后冷风偷袭多出几分本能警觉。"},{"名称":"亡灵槐叶静心茶包","品阶":"白","出处":"镇魂街","类别":"丹药饮食","落点":"生效状态","说明":"晒干烘焙的新鲜灵槐嫩叶茶包五袋，热水冲泡清香回甘，饮后安抚受惊心神并微助晚间冥想入静。"},{"名称":"红魂结晶袋·猎魔悬赏金","品阶":"白","出处":"鬼泣","类别":"奇物","落点":"钱包","说明":"叮当作响的赤红晶石小袋，按当前部折算一百四十枚金魂币或等值联邦币；神界折作赤霞神砂入行囊。"},{"名称":"圣水小瓶·驱邪涤魂露","品阶":"白","出处":"鬼泣","类别":"法宝","落点":"行囊","说明":"歌剧院教团祝圣的澄澈圣水，掷碎泼洒可灼伤周身三米内的暗影、死灵与邪魂师怨气并逼出潜行者。"},{"名称":"但丁草莓圣代配披萨盒","品阶":"白","出处":"鬼泣","类别":"丹药饮食","落点":"生效状态","说明":"去除了橄榄的热乎芝士披萨配冰爽草莓圣代，大快朵颐后心情舒畅，一炷香内小幅加快魂力与体力自然恢复。"},{"名称":"恶魔猎人事务所委托函","品阶":"白","出处":"鬼泣","类别":"奇物","落点":"其他","说明":"印有双枪玫瑰徽记的神秘信封，拆阅后化作一缕除魔机缘线索，微涨当地猎魂或佣兵工会声望与接单报酬。"},{"名称":"神圣联盟纹耀通行金币袋","品阶":"白","出处":"魁拔","类别":"奇物","落点":"钱包","说明":"地界各国商贸通用的纹章金银币一袋，按当前部折算一百二十枚金魂币或等值联邦币；神界折作黄玉砂入行囊。"},{"名称":"绿叶港风干航海肉排与麦饼","品阶":"白","出处":"魁拔","类别":"丹药饮食","落点":"行囊","说明":"水手远航必备的海盐腌制肉排配耐存硬麦饼，耐嚼顶饱，食用后快速恢复长途跋涉损耗的体力。"},{"名称":"窝窝乡木剑少年苦修记忆","品阶":"白","出处":"魁拔","类别":"修行记忆","落点":"精神力","说明":"每日迎着朝阳挥木剑数千次的纯粹童心坚持感悟，融合后微增日常枯燥修炼时的耐性与心神定力。"},{"名称":"基思卡人机械齿轮维修图","品阶":"白","出处":"魁拔","类别":"秘卷图纸","落点":"辅助职业","说明":"擅长机械工程的基思卡工匠绘制的滑轮组、弹簧减震与蒸汽阀门小图册，适合魂导学徒或铁匠夯实机械结构基本功。"},{"名称":"初阶兵级纹耀共鸣石","品阶":"白","出处":"魁拔","类别":"天材地宝","落点":"行囊","说明":"打磨光滑的椭圆形温润共鸣佩石，握在掌心吐纳可倾听自身魂力脉动节律，帮助初学者纠正岔气乱流。"},{"名称":"萨库人大酒馆麦芽暖身饮","品阶":"白","出处":"魁拔","类别":"丹药饮食","落点":"生效状态","说明":"绿叶港码头酒馆零酒精度焦糖麦芽热饮两木壶，甘甜醇厚，喝下一壶暖彻四肢百骸并驱散海风湿寒。"},{"名称":"暴风城皇家金币袋","品阶":"白","出处":"魔兽世界","类别":"奇物","落点":"钱包","说明":"压印雄狮徽记的沉甸甸纯金币一袋，折算当前部一百二十枚金魂币或等值联邦币；神界折作赤金砂入行囊。"},{"名称":"魔法晶水与甜面包篮","品阶":"白","出处":"魔兽世界","类别":"丹药饮食","落点":"行囊","说明":"奥术凝聚的清爽泉水与松软肉桂面包，席地坐下吃喝二十息即可快速回补四成日常消耗的魂力与体力。"},{"名称":"诺格弗格药剂·变幻趣味饮","品阶":"白","出处":"魔兽世界","类别":"丹药饮食","落点":"生效状态","说明":"加基森特产趣味药水三小瓶，饮下随机获得一刻钟羽毛缓落轻身效果或体型缩小三寸的灵巧伪装。"},{"名称":"暗月马戏团奖券礼匣","品阶":"白","出处":"魔兽世界","类别":"奇物","落点":"其他","说明":"绘有独眼紫袍纹章的奇巧礼盒，开启可得一对放烟花的庆典指环与一件精致斗篷披饰，微增人前仪态风采。"},{"名称":"返回骨片·营火坐标骨","品阶":"白","出处":"黑暗之魂","类别":"奇物","落点":"其他","说明":"沾染白灰的碎骨片，非激战状态下捏碎可化作灰光瞬返最近一处亲自生火休整过的安全营地。"},{"名称":"齐格布劳·洋葱骑士麦酒","品阶":"白","出处":"黑暗之魂","类别":"丹药饮食","落点":"行囊","说明":"卡塔利纳骑士酿造的泡沫浓醇麦酒，痛饮一木杯浑身暖洋洋，回补少许气血并在一刻钟内微增抗寒耐力。"},{"名称":"七色石·探路灵晶袋","品阶":"白","出处":"黑暗之魂","类别":"器物","落点":"行囊","说明":"小袋斑斓碎石，抛入深渊裂谷若高度致死便会发出凄厉尖啸预警，也可沿途留光防止在迷宫森林鬼打墙。"},{"名称":"流浪灵魂结晶·碎魂钱袋","品阶":"白","出处":"黑暗之魂","类别":"奇物","落点":"钱包","说明":"无名旅者遗留的微白光团，经系统折算为当前部一百一十枚金魂币或等值联邦币；神界折作白晶碎砂入行囊。"},{"名称":"碧藕金丹·行旅丸散","品阶":"白","出处":"黑神话：悟空","类别":"丹药饮食","落点":"行囊","说明":"清凉甘甜的草木丸药，服下可迅速驱散低阶火毒与瘴气麻痹，并舒缓长途奔袭后的肌肉酸胀。"},{"名称":"灵蕴碎金囊","品阶":"白","出处":"黑神话：悟空","类别":"奇物","落点":"钱包","说明":"山精野怪遗落的微光碎金，按当前部折算百五十枚金魂币或等值联邦币；神界折为灵韵碎晶入行囊。"},{"名称":"铁骨银参·泡酒灵材","品阶":"白","出处":"黑神话：悟空","类别":"天材地宝","落点":"行囊","说明":"生于山岩裂隙的老山银参，浸入日常饮水或药酒后饮用，三日内微增体魄韧性与魂力运转顺畅度。"},{"名称":"行者缩地青香","品阶":"白","出处":"黑神话：悟空","类别":"奇物","落点":"其他","说明":"土地祠清香三炷，在安全营地燃起可宁神静气并标记一处临时路引，助魂师在山林秘境辨明归途。"},{"名称":"SCP-458·无限热乎披萨礼盒","品阶":"黄","出处":"SCP基金会","类别":"法宝","落点":"行囊","说明":"平平无奇的纸板披萨盒，双手捧住掀开时会自动感应捧盒人当下最想吃的口味生成一张热腾腾美味馅饼，饱腹回体绝不断粮。"},{"名称":"SCP-109·无限清泉军用水壶","品阶":"黄","出处":"SCP基金会","类别":"法宝","落点":"行囊","说明":"老式锡合金帆布套行军水壶，拧开永远盛满富含矿物质的十九度清冽甘泉，饮下微润气血嗓音且在荒漠远海永无缺水之危。"},{"名称":"基金会四级模因防护训练忆","品阶":"黄","出处":"SCP基金会","类别":"修行记忆","落点":"精神力","说明":"应对视觉认知危害与声音催眠的标准化心理锚定训练记忆，看到诡异魅惑眼眸或听到惑神魔音时能迅速切断联想守住神智。"},{"名称":"异常收容隔间·抗冲击符文图","品阶":"黄","出处":"SCP基金会","类别":"秘卷图纸","落点":"辅助职业","说明":"重收容区蜂窝卸力复合钢板与防渗漏密封门结构图纸，适合加固闭关密室、锻造重盾或打造封存凶戾魂骨的铅银宝匣。"},{"名称":"修身炉·微缩护身如花机偶","品阶":"黄","出处":"一人之下","类别":"器物","落点":"其他","说明":"马仙洪精心雕琢的一具素衣木石机关人偶，装入魂力晶石即可在驻地看家护院，双臂弹射精钢丝剑缠斗低中阶来犯者。"},{"名称":"唐门丹噬·无害化内气毒针诀","品阶":"黄","出处":"一人之下","类别":"功法","落点":"功法","说明":"异人唐门绝顶控炁暗劲改良篇，无需以命试毒，将自身魂力凝成极细微的麻痹气针随暗器或掌风悄然钻入敌方护体罩缝隙。"},{"名称":"龙虎山天师府紫阳培元丹","品阶":"黄","出处":"一人之下","类别":"丹药饮食","落点":"魂力等级","说明":"道门古法九蒸九晒温养性命的正统宝丹，服下后紫气盈室，稳健夯实先天根骨并直接提升一级当前魂力修为。"},{"名称":"乌斗铠·唐门敛息软甲胚","品阶":"黄","出处":"一人之下","类别":"器物","落点":"行囊","说明":"异人唐门刺客贴身穿着的轻薄吸光黑软甲，注入魂力后贴合体表收敛一切气味与热感，硬抗刀剑劈砍亦能卸去四成力道。"},{"名称":"冬眠技术·龟息假死锁命诀","品阶":"黄","出处":"三体","类别":"功法","落点":"天赋能力","说明":"融合跨世纪冬眠生理机制的深度闭气龟息秘术，重伤中毒无药可救或水底被困时可自主将心跳代谢降至近乎停止，拖延生机待援。"},{"名称":"太空电梯·汪淼超强碳材配方","品阶":"黄","出处":"三体","类别":"秘卷图纸","落点":"辅助职业","说明":"纳米科学家汪淼研发飞刃高强韧碳材料的基础冶炼拉丝配方，大幅提升锻造弓弦、暗器悬丝与轻量化斗铠内衬的韧性上限。"},{"名称":"史强·老刑警实战直觉战忆","品阶":"黄","出处":"三体","类别":"修行记忆","落点":"精神力","说明":"大史混迹市井与危机前线练就的毒辣识人眼力与粗中带细防暗算经验，极擅从敌方微表情与鞋底泥渍识破埋伏圈套。"},{"名称":"三体脱水纤维·抗旱耐寒精粹","品阶":"黄","出处":"三体","类别":"血脉精粹","落点":"生效状态","说明":"乱纪元严酷演化出的顽强细胞锁水抗逆因子，温和优化人体耐受度，在酷暑沙漠、极寒冰原断水断粮五日依旧战力完好。"},{"名称":"博丽御币·退魔阴阳玉符札","品阶":"黄","出处":"东方Project","类别":"法宝","落点":"行囊","说明":"垂挂洁白纸垂的驱魔木杖配一叠红白灵符，甩手掷出符札可自动追踪敌方气机封锁走位，并克制怨灵邪祟。"},{"名称":"伊吹瓢·萃香无穷清酒葫芦","品阶":"黄","出处":"东方Project","类别":"法宝","落点":"行囊","说明":"鬼族伊吹萃香同源小酒瓢，内藏酒虫灵韵，每日自动渗出清冽甘醇的鬼酿美酒，饮后豪气干云、出拳力道微增一成五。"},{"名称":"帕秋莉·七曜元素魔导书","品阶":"黄","出处":"东方Project","类别":"秘卷图纸","落点":"功法","说明":"红魔馆大图书馆抄录的日月火水木金土调和魔导笔记，研读可学会将不同属性魂力相生叠加，提升元素控制精细度。"},{"名称":"爱丽丝·上海人偶机巧核","品阶":"黄","出处":"东方Project","类别":"器物","落点":"其他","说明":"金发精致的巴掌大魔力自律人偶，注入一缕精神力与魂力即可悬空替主人警戒守夜、端茶递药或持小剑刺扰敌眼。"},{"名称":"铃仙·狂气赤瞳幻视战忆","品阶":"黄","出处":"东方Project","类别":"修行记忆","落点":"精神力","说明":"月兔操控精神波长与视觉相位错位的瞳术心得，与敌对视时可扰乱其距离感，令其暗器或突刺偏离自身半尺落空。"},{"名称":"骑士踢·凌空螺旋贯破腿法","品阶":"黄","出处":"假面骑士","类别":"功法","落点":"功法","说明":"昭和至令和一脉相承的必杀飞踢发力法门，高高跃起将全身魂力高度压缩于右足底，化作赤金钻头般斜坠轰碎敌方护盾。"},{"名称":"海姆冥界·无害黄金果实饮","品阶":"黄","出处":"假面骑士","类别":"丹药饮食","落点":"生效状态","说明":"经葛叶纮汰神力净化的甘美果露，饮下绝不变异怪人，立即恢复五成体力与三成魂力并在一日内百毒不侵。"},{"名称":"危险扳机·可控超载增幅器","品阶":"黄","出处":"假面骑士","类别":"器物","落点":"行囊","说明":"黑漆机械读表增幅插栓，接入随身魂导器或扣于腰间激发，二十息内强行拔高两成五魂技破坏力。"},{"名称":"修卡改造人外科强化笔记","品阶":"黄","出处":"假面骑士","类别":"秘卷图纸","落点":"辅助职业","说明":"本乡猛销毁邪恶计划后留下的无害化骨骼肌肉加固与微型风车聚能原理图，可辅助提升医术正骨与贴身护具锻造造诣。"},{"名称":"百变Gaiba蛋·小飞鸡变身球","品阶":"黄","出处":"刺客伍六七","类别":"奇物","落点":"行囊","说明":"鸡大保友情赞助的一盒五颗神奇伪装蛋，往地上一摔即可在一刻钟内将自身外貌幻化为路边石块、木桶或小动物潜伏。"},{"名称":"春风一郎·守打一式居合刀谱","品阶":"黄","出处":"刺客伍六七","类别":"功法","落点":"功法","说明":"将毕生精力苦练唯一一招防守反击的实用刀术，不主动抢攻，专等敌人踏入一步之内瞬间拔刀截击手腕破绽。"},{"名称":"喵财·猫薄荷音波吉他弦","品阶":"黄","出处":"刺客伍六七","类别":"器物","落点":"精神力","说明":"注入精神共鸣的奇特拨弦乐器，扫弦弹奏忧伤旋律可引发同阶对手短暂鼻酸走神两息，并温和锤炼自身精神音波控制。"},{"名称":"血魔大法·无害气血凝爪晶","品阶":"黄","出处":"刺客伍六七","类别":"血脉精粹","落点":"魂环","说明":"赤牙经白莲净化后剥离的一枚纯粹气血红晶，瓶颈期可吸收为刚猛近战嗜战魂环，非瓶颈则提升既有强攻魂环年限。"},{"名称":"鸡大保特调葱花牛杂汤碗","品阶":"黄","出处":"刺客伍六七","类别":"丹药饮食","落点":"生效状态","说明":"小鸡岛剪完头发后蹲在海边喝的浓郁萝卜牛杂热汤，配甜辣酱吃下浑身舒坦，恢复三成气血并驱散挫折郁闷。"},{"名称":"浓缩树脂·地脉银枝结晶","品阶":"黄","出处":"原神","类别":"天材地宝","落点":"魂力等级","说明":"晶蝶晶核封存的高纯度地脉月牙晶石，盘膝炼化可省却数月苦修，直接提升一级当前魂力等级。"},{"名称":"参量质变仪·百物炼化匣","品阶":"黄","出处":"原神","类别":"奇物","落点":"行囊","说明":"古遗迹出土的圆盘转换奇物，投入寻常兽骨矿渣并注入魂力轰击充能，每周可质变吐出一小撮高纯锻造晶砂或药粉。"},{"名称":"口袋锚点·尘歌信标器","品阶":"黄","出处":"原神","类别":"奇物","落点":"其他","说明":"炼金合成的便携微缩地脉锚点，安放于安全隐秘处后七日内，非战斗时可消耗三成魂力从百里内感应传送归位一次。"},{"名称":"甜甜花酿鸡·蒙德便携餐篮","品阶":"黄","出处":"原神","类别":"丹药饮食","落点":"行囊","说明":"蜜汁渗入嫩滑鸡肉的招牌烤鸡三只，装于便携营养袋内一按即食，战时迅速恢复三成气血，风味老少咸宜。"},{"名称":"伤药葫芦·永真药泉种","品阶":"黄","出处":"只狼","类别":"法宝","落点":"行囊","说明":"药师永真培育的温润药葫芦，内嵌一枚生机葫芦种，饮用可快速止血疗伤，静置一夜自动重新渗满三口药液。"},{"名称":"手里剑车·义手忍具匣","品阶":"黄","出处":"只狼","类别":"器物","落点":"行囊","说明":"高速旋转连射的袖珍飞镖匣，与唐门袖箭异曲同工，专门拦截半空跃起的敏攻系魂师与飞行魂兽。"},{"名称":"米娘细雪·变若神圣米","品阶":"黄","出处":"只狼","类别":"丹药饮食","落点":"行囊","说明":"颗颗晶莹生香的祈福白米，生嚼一撮即感暖流遍体，数息内稳步回复三成气血并驱散恐惧寒意。"},{"名称":"纸人漂流·形代秘符匣","品阶":"黄","出处":"只狼","类别":"奇物","落点":"精神力","说明":"寄宿微薄思念的洁白纸人一叠，施展暗器或秘术时捏碎纸人可替代消耗约两成精神力与魂力负荷。"},{"名称":"光之国生命固化技术胶囊","品阶":"黄","出处":"奥特曼","类别":"丹药饮食","落点":"行囊","说明":"银十字军研制的璀璨光粒胶囊，重伤垂危时捏碎融入胸口，快速稳住心脉生机并修复五成内外伤势。"},{"名称":"艾梅利姆头镖·意念回旋刃","品阶":"黄","出处":"奥特曼","类别":"器物","落点":"精神力","说明":"赛文同源银白月牙冰斧飞镖，以精神力遥感御使在二十米内高速盘旋切割，用毕稳稳飞回手中，微炼精神控物造诣。"},{"名称":"怪兽胶囊·哥莫拉震地波核","品阶":"黄","出处":"奥特曼","类别":"天材地宝","落点":"魂环","说明":"封存古代怪兽纯净大地精气的胶囊晶核，瓶颈期可吸收为厚重力量型大地魂环，非瓶颈则提升既有强攻防魂环年限。"},{"名称":"胜利队GUTS海帕枪魂导图","品阶":"黄","出处":"奥特曼","类别":"秘卷图纸","落点":"辅助职业","说明":"防卫队经典红白激光手枪与冷冻弹、信号弹切换枪管设计图，小巧精准，适合魂导师打造便携防身光线手铳。"},{"名称":"超变因子·温和圣痕激活液","品阶":"黄","出处":"崩坏3","类别":"丹药饮食","落点":"武魂","说明":"梅博士遗产改良的零排异体魄强化液，注射或内服后在背部浮现淡雅圣痕纹路，小幅夯实武魂根基与魂力抗性。"},{"名称":"女武神装甲·月光悬浮翼件","品阶":"黄","出处":"崩坏3","类别":"器物","落点":"魂骨","说明":"白骑士月光装甲的纯白光子浮游翼组件，折算融合为光属性外附魂骨或魂导飞行翼，滞空转向灵活并可散射光束羽。"},{"名称":"双生灵魂结晶·进阶源石","品阶":"黄","出处":"崩坏3","类别":"天材地宝","落点":"魂环","说明":"红蓝交织的菱形纯净能量结晶，在瓶颈期可折算为双属性调和魂环，平日吸收则稳步拔高一枚既有魂环的年限。"},{"名称":"芽衣特制豪华爱心便当","品阶":"黄","出处":"崩坏3","类别":"丹药饮食","落点":"生效状态","说明":"雷电芽衣精心烹制的日式厚蛋烧、炸虾与饭团三层食盒，色香味俱全，食用后恢复四成体力并在半日内冥想效率微升。"},{"名称":"虚数核心·逆熵机甲锻材","品阶":"黄","出处":"崩坏3","类别":"天材地宝","落点":"辅助职业","说明":"逆熵泰坦机甲使用的几何金黑晶核，是打造高阶定装魂导炮弹、魂导机甲关节或精密暗器中枢的优质辅材。"},{"名称":"燃料·开拓力凝缩以太罐","品阶":"黄","出处":"崩坏：星穹铁道","类别":"天材地宝","落点":"魂力等级","说明":"星穹列车储备的高纯度开拓以太能量罐，吸收后如同闭关苦修旬月，直接提升一级当前魂力等级且精神饱满。"},{"名称":"分裂金币·和平公司理财币","品阶":"黄","出处":"崩坏：星穹铁道","类别":"奇物","落点":"钱包","说明":"模拟宇宙奇物金币，化作当前部三百枚金魂币或等值联邦币丰厚入账；神界折作高品质星辉金晶入行囊。"},{"名称":"仙舟苏打豆汁与仙人快乐茶","品阶":"黄","出处":"崩坏：星穹铁道","类别":"丹药饮食","落点":"生效状态","说明":"罗浮长乐天爆款重口豆汁配满料珍珠奶茶，先苦酸醒脑后甜润回魂，饮毕半个时辰内魂力运转速度加快一成五。"},{"名称":"界域定锚·星轨传送信标","品阶":"黄","出处":"崩坏：星穹铁道","类别":"器物","落点":"其他","说明":"湛蓝菱形悬浮信标，立于驻地庭院可持续散发治愈微光，让靠近休整的主角与同伴在十息内抚平皮外轻伤。"},{"名称":"雷霆魔药·暴风雪双剂匣","品阶":"黄","出处":"巫师3","类别":"丹药饮食","落点":"生效状态","说明":"猎魔人决战前服用的双联魔药，一剂提升两成出招攻击力，一剂在闪避瞬间令眼中敌方动作略微变慢。"},{"名称":"伊格尼法印·掌心喷火诀","品阶":"黄","出处":"巫师3","类别":"功法","落点":"功法","说明":"无需火武魂亦能催动的实用魂力控火法印，掌心喷涌扇形火星烈焰灼烧近敌、融化冰霜束缚或引燃毒瘴。"},{"名称":"月之尘炸弹·破隐银粉弹","品阶":"黄","出处":"巫师3","类别":"器物","落点":"行囊","说明":"装填微光银屑与硝石的手掷弹四枚，爆开后银尘粘附敌身，封锁同阶敏攻系隐身、虚化与瞬移魂技十息。"},{"名称":"狼学派银剑·陨铁锻造谱","品阶":"黄","出处":"巫师3","类别":"秘卷图纸","落点":"辅助职业","说明":"凯尔莫罕钢银双剑与剑油涂抹秘方手札，研习可掌握针对不同魂兽种属调配破防剑油与陨铁锻剑之术。"},{"名称":"猎魔人狼首徽章·震动护符","品阶":"黄","出处":"巫师3","类别":"法宝","落点":"其他","说明":"龇牙银狼胸章，佩戴于胸前时每逢三十米内有隐藏魂兽、幻阵、诅咒或空间魂力波动便会轻微震颤示警。"},{"名称":"猫饭大餐·料理长豪迈拼盘","品阶":"黄","出处":"怪物猎人","类别":"丹药饮食","落点":"生效状态","说明":"艾露猫料理长热火烹制的炙烤龙排配奶酪浓汤，饱餐一顿后半日内气血耐力双双充盈，出招气力提升一成。"},{"名称":"鬼人药G·硬化药G双瓶组","品阶":"黄","出处":"怪物猎人","类别":"丹药饮食","落点":"行囊","说明":"猎人狩猎前必饮的红黄双色秘药，饮后一个时辰内同步强化一成五肌肉爆发力与表皮防御硬度。"},{"名称":"麻痹陷阱·雷光虫机关盘","品阶":"黄","出处":"怪物猎人","类别":"器物","落点":"行囊","说明":"便携折叠雷光虫绝缘盘，两息铺设于地面隐蔽处，踩中的同阶魂兽或魂师将被高压电弧麻痹僵直三息。"},{"名称":"强走药·耐力奔流饮","品阶":"黄","出处":"怪物猎人","类别":"丹药饮食","落点":"行囊","说明":"狂奔萃取液调制的清凉饮品，服下后两刻钟内全力冲刺、拉弓或翻滚消耗的体力减半，极利风筝游斗。"},{"名称":"狂暴战士墓碑·亡魂剑柄","品阶":"黄","出处":"战神","类别":"法宝","落点":"行囊","说明":"古北欧狂战士遗留的铭文剑柄，装配于任意刀剑或器武魂后，催动可唤出三道苍青灵剑虚影自动追斩近敌。"},{"名称":"阿特柔斯·槲寄生破魔箭","品阶":"黄","出处":"战神","类别":"器物","落点":"行囊","说明":"看似纤巧却专破不死护罩的翠绿木箭一壶，射中同阶护体魂力罩或无敌金身边缘时可引发剧烈共鸣裂隙。"},{"名称":"世界之树露水·生命蓝滴","品阶":"黄","出处":"战神","类别":"丹药饮食","落点":"生效状态","说明":"尤格德拉希尔枝梢凝结的一滴湛蓝晨露，仰头接饮后永久微增魂力恢复效率与全元素抗性。"},{"名称":"矮人符文镶嵌图纸","品阶":"黄","出处":"战神","类别":"秘卷图纸","落点":"辅助职业","说明":"布罗克与辛德里手绘的装备开槽与符文导流图，研习后可在魂导器、暗器或斗铠表面镌刻增幅回路。"},{"名称":"北欧古神残血·半神体魄液","品阶":"黄","出处":"战神","类别":"血脉精粹","落点":"武魂","说明":"稀释温和的北欧神族气血灵液，炼化后洗髓强筋，令举重劈山气力大增并提升器兽武魂附体时的威猛度。"},{"名称":"药剂师白甲·基因恢复腺体液","品阶":"黄","出处":"战锤40K","类别":"血脉精粹","落点":"生效状态","说明":"战团药剂师调配的高活性组织修复血清，吸收后在半日内大幅加快骨裂肌肉愈合速度并中和体内残余神经麻痹毒素。"},{"名称":"卡迪亚突击兵·百战死守战忆","品阶":"黄","出处":"战锤40K","类别":"修行记忆","落点":"精神力","说明":"凡人老兵面对深渊巨兽仍稳扣扳机、刺刀见红的紫瞳钢铁意志记忆，使主角面对万年十万年魂兽威压时双腿绝不发软。"},{"名称":"精工动力剑·分解力场锻谱","品阶":"黄","出处":"战锤40K","类别":"秘卷图纸","落点":"辅助职业","说明":"在剑脊内嵌微型电弧分解力场发生器的铭刻图纸，激活后剑身缠绕蓝光微电，劈砍精铁护甲更为省力锐利。"},{"名称":"陶钢与精金·帝国装甲矿锭","品阶":"黄","出处":"战锤40K","类别":"天材地宝","落点":"行囊","说明":"耐高热能量束烧蚀的复合陶钢与精金锭各一块，折算斗罗千锻巅峰优质铸甲奇金，打造护心镜或斗铠胸甲极其实用。"},{"名称":"至纯源石·无害化魂力结晶","品阶":"黄","出处":"明日方舟","类别":"天材地宝","落点":"魂环","说明":"金澄透亮且彻底剥离结晶病源的源石晶体，瓶颈期可凝作法术元素增幅魂环，非瓶颈则滋养提升既有魂环年限。"},{"名称":"聚合剂·双极纳米片材料箱","品阶":"黄","出处":"明日方舟","类别":"天材地宝","落点":"行囊","说明":"罗德岛加工站封装的一箱高阶工业辅材，可用于加固魂导器核心回路、提升斗铠关节密封度或淬炼机括簧片。"},{"名称":"凯尔希Mon3tr晶簇护肩骨","品阶":"黄","出处":"明日方舟","类别":"器物","落点":"魂骨","说明":"仿脊椎黑绿晶簇锻造的凌厉外附骨甲片，融合为外附肩背魂骨后可在近身遇袭时自动弹出晶刃格挡反刺。"},{"名称":"巫恋·诅咒娃娃破甲针垫","品阶":"黄","出处":"明日方舟","类别":"法宝","落点":"行囊","说明":"手工缝制的黑布玩偶，朝十米内强敌掷出落地后散发十息衰弱波纹，削减范围内同阶敌人两成攻击力与护甲硬度。"},{"名称":"企鹅物流加急防弹快件箱","品阶":"黄","出处":"明日方舟","类别":"器物","落点":"行囊","说明":"贴满涂鸦贴纸的轻质防爆手提箱，内嵌五立方米恒温防震储物魂导空间，即使箱体遭重锤猛砸内藏丹药瓷瓶亦毫发无损。"},{"名称":"涂山狐念之术·心语传音诀","品阶":"黄","出处":"狐妖小红娘","类别":"功法","落点":"精神力","说明":"涂山狐妖精妙柔和的精神力运用法门，既可在团队作战时建立无声加密心灵传音网，亦能以柔和幻景迷惑低阶追兵。"},{"名称":"七宝妙树皮·千面易容符纸","品阶":"黄","出处":"狐妖小红娘","类别":"奇物","落点":"行囊","说明":"涂山特产神奇树皮裁成的三张薄符，贴于面颊注入一缕魂力即可在六个时辰内自然改变容貌声线，连骨相触感皆无破绽。"},{"名称":"千年御水珠·北山凝露珠","品阶":"黄","出处":"狐妖小红娘","类别":"法宝","落点":"行囊","说明":"晶莹碧蓝的龙眼大宝珠，含于口中或佩于胸前可在江河深海自动排开水流自由呼吸，并小幅增幅水冰属性魂技。"},{"名称":"神火世家·纯阳培元汤药","品阶":"黄","出处":"狐妖小红娘","类别":"丹药饮食","落点":"魂力等级","说明":"东方世家温养幼辈经脉的火枣赤参宝汤，饮尽后全身暖融通透，直接提升一级当前魂力修为并驱尽体内寒湿暗疾。"},{"名称":"王权山庄·飞剑温养剑匣图","品阶":"黄","出处":"狐妖小红娘","类别":"秘卷图纸","落点":"辅助职业","说明":"道门世家以楠木寒铁打造背负养剑匣的构造图谱，匣内铭刻聚灵锋锐阵纹，拔剑第一击额外增添两成破甲锐气。"},{"名称":"流沙白凤·凤舞六幻轻功谱","品阶":"黄","出处":"秦时明月","类别":"功法","落点":"功法","说明":"轻功绝顶高手的踏羽借风身法，极致爆发时周身幻化出多道难辨真假的青白残影迷惑对手，借一片落叶亦可踏空借力。"},{"名称":"端木蓉·镜湖医仙百草玉露丸","品阶":"黄","出处":"秦时明月","类别":"丹药饮食","落点":"行囊","说明":"念端师徒采百草晨露精制的救命青碧药丸三颗，服下清热解毒、护住心脉并稳步恢复四成内外创伤气血。"},{"名称":"机关白虎·折叠代步兽骨架","品阶":"黄","出处":"秦时明月","类别":"器物","落点":"魂骨","说明":"精铜檀木榫卯嵌合的微缩白虎骨构，折算融合为高爆发奔袭腿部魂骨或放出充当代步机关坐骑，山地奔跃矫健如虎。"},{"名称":"逆鳞残片·韩非护主古剑灵","品阶":"黄","出处":"秦时明月","类别":"奇物","落点":"生效状态","说明":"漆黑碎裂古剑的一枚幽蓝残片，平时沉寂无息，唯当持有者遭遇背后偷袭暗算刹那，自动浮出一道黑影剑气格开杀招。"},{"名称":"墨家机关城·尚同墨方锁匣","品阶":"黄","出处":"秦时明月","类别":"奇物","落点":"其他","说明":"纵横交错三百六十道榫卯的玄铁魔方匣，可将自身珍贵信件或仙草封入其中，非本人手法纵使强行砸毁亦会触发内焚自毁。"},{"名称":"老君百宝阁·缚妖混元索","品阶":"黄","出处":"罗小黑战记","类别":"法宝","落点":"行囊","说明":"游历任务悬赏发放的金色编织灵绳，祭出后自动追索捆缚十米内一名同阶对手三息，并短暂压抑其魂力外放。"},{"名称":"兆岳·御水化冰灵质真解","品阶":"黄","出处":"罗小黑战记","类别":"功法","落点":"功法","说明":"精妙操控周遭水汽在柔韧水流鞭与坚硬冰晶盾间流畅转换的控水法门，极大丰富水冰属性魂师的临阵应变手段。"},{"名称":"清凝仙子·医系灵质疗伤谱","品阶":"黄","出处":"罗小黑战记","类别":"秘卷图纸","落点":"功法","说明":"蓝溪镇医仙温柔细腻的化气凝露疗伤手札，研读后可将自身魂力化为温和润养气丝，为伤者无痛缝合止血、调理内息。"},{"名称":"妖灵会馆制式敛息玉佩","品阶":"黄","出处":"罗小黑战记","类别":"法宝","落点":"其他","说明":"供入世妖精隐藏耳尾与灵力波动的温润青玉扣，佩戴后可将自身武魂气息与魂环威压完美伪装成寻常普通人或低阶魂士。"},{"名称":"灵药圣杯瓶·露滴调配盏","品阶":"黄","出处":"艾尔登法环","类别":"丹药饮食","落点":"行囊","说明":"承接黄金树结晶露滴的圣盏，饮下后凝成一层轻薄珍珠护罩抵消一次同阶常规攻击，并微回两成魂力。"},{"名称":"卡利亚徽章·战技护符","品阶":"黄","出处":"艾尔登法环","类别":"器物","落点":"行囊","说明":"卡利亚王室骑士随身银徽，佩戴后优化魂力回路，使自创魂技与前四魂技消耗的魂力降低约一成五。"},{"名称":"战灰：猎犬步伐拓本","品阶":"黄","出处":"艾尔登法环","类别":"秘卷图纸","落点":"功法","说明":"猎犬骑士鬼魅滑步的发力拓本，习得后可贴地瞬隐疾掠两丈，极宜敏攻与强攻魂师规避范围魂技。"},{"名称":"龙心脏·龙飨血肉精粹","品阶":"黄","出处":"艾尔登法环","类别":"血脉精粹","落点":"武魂","说明":"交界地飞龙搏动晶化之心，经系统净除兽化诅咒后炼化，可为兽武魂或体魄注入一缕灼热亚龙血气。"},{"名称":"失色锻造石·结晶矿匣","品阶":"黄","出处":"艾尔登法环","类别":"天材地宝","落点":"辅助职业","说明":"褪色无暇的坚硬辉矿三枚，供锻造师锤炼金属或修缮魂导核心，大幅提升千锻提纯成功率。"},{"名称":"水银饰带·解控净化腰带","品阶":"黄","出处":"英雄联盟","类别":"法宝","落点":"行囊","说明":"流转水银光泽的轻便束腰，陷入蓝银缠绕、冰封、眩晕或精神魅惑控制时，扣动带扣可瞬间震散同阶控制状态。"},{"名称":"狂徒铠甲·生机回春内甲","品阶":"黄","出处":"英雄联盟","类别":"器物","落点":"行囊","说明":"蕴含森林古木生机的贴身藤铁软甲，穿戴后微壮气血；只要脱离战斗不受攻击满十息，便会加速愈合周身创口。"},{"名称":"钢铁合剂·巫术合剂双瓶","品阶":"黄","出处":"英雄联盟","类别":"丹药饮食","落点":"生效状态","说明":"红蓝双色符文药剂，红瓶增强体格韧性与抗控制力，蓝瓶提升魂力输出与冥想回蓝，各持续两刻钟。"},{"名称":"疾步之靴·附魔家园卫士","品阶":"黄","出处":"英雄联盟","类别":"器物","落点":"行囊","说明":"轻巧舒适的橙黄长途行军靴，非交战赶路时步履生风速度提升三成，日行数百里脚底不生水泡。"},{"名称":"狂人的知识·灵视颅骨","品阶":"黄","出处":"血源诅咒","类别":"修行记忆","落点":"精神力","说明":"触碰即闪过异界星海惊鸿一瞥的结晶骨片，经系统护持识海温和吸收，可凝练精神力并增强暗夜洞察力。"},{"名称":"伊奥瑟夫卡采血瓶","品阶":"黄","出处":"血源诅咒","类别":"丹药饮食","落点":"行囊","说明":"诊所精炼过滤的无杂医疗血剂，瞬间吸收即可修补四成气血创伤且全无兽化燥热，战地急救上品。"},{"名称":"怪兽血丸·狂化气血丹","品阶":"黄","出处":"血源诅咒","类别":"丹药饮食","落点":"生效状态","说明":"激发凶猛野性的干涸血丸，吞下后双目微赤，半刻钟内近身搏杀力量随连击暴涨，但自身防御门户大开。"},{"名称":"水银子弹·噬魂银弹匣","品阶":"黄","出处":"血源诅咒","类别":"器物","落点":"行囊","说明":"熔入魂力导引银粉的二十枚特制弹丸，配定装魂导手铳或唐门机括发射，抓敌出招破绽射击极易打崩其蓄势。"},{"名称":"劳伦斯·初代圣职者兽血髓","品阶":"黄","出处":"血源诅咒","类别":"血脉精粹","落点":"魂力等级","说明":"彻底焚净兽化瘟疫的灼热赤金气血髓液，炼化后暖流贯通奇经八脉，直接提升一级魂力修为并微增火焰抗性。"},{"名称":"二段跳强化肌腱·踝骨构装","品阶":"黄","出处":"赛博朋克2077","类别":"器物","落点":"魂骨","说明":"温和生物融合的足踝弹性魂骨组件，跃至半空无借力处可凭气囊压缩再拔高一丈，翻越城墙与躲避地裂魂技极稳。"},{"名称":"倾力治五型·速效气血喷雾","品阶":"黄","出处":"赛博朋克2077","类别":"丹药饮食","落点":"行囊","说明":"高压气雾推进的纳米止血恢复剂，战时单手按压吸入肺腑，一息间止住外伤流血并回涌三成五气血。"},{"名称":"义眼岐路司·弹道弱点透镜","品阶":"黄","出处":"赛博朋克2077","类别":"器物","落点":"精神力","说明":"化作一缕清凉眼膜灵光的视觉辅助奇物，赋予十倍远眺变焦与暗器反弹轨迹预判线，微涨灵眸观察入微能力。"},{"名称":"荒坂义体调校工程手册","品阶":"黄","出处":"赛博朋克2077","类别":"秘卷图纸","落点":"辅助职业","说明":"详述人体发力节点与精密微型传动结构的工程秘录，对斗2至斗4人形魂导器、斗铠关节与机甲设计大有裨益。"},{"名称":"强尼银手·摇滚反叛战忆","品阶":"黄","出处":"赛博朋克2077","类别":"修行记忆","落点":"精神力","说明":"宁把灵魂烧成灰也不向巨头低头的桀骜精神烙印，炼化后坚定道心，大幅抵抗威压下跪、精神奴役与怯战负面效果。"},{"名称":"曹家霸器·十殿阎罗养火诀","品阶":"黄","出处":"镇魂街","类别":"功法","落点":"功法","说明":"将自身魂力打磨出灼热大焦热质感的温养法门，使普通刀枪器武魂挥动时亦裹挟一层破除阴寒瘴气的赤红火劲。"},{"名称":"南御夫·噬灵金甲军团铸谱","品阶":"黄","出处":"镇魂街","类别":"秘卷图纸","落点":"辅助职业","说明":"无害化改良的陷阵重甲与抗魂力盾牌批量锻造图谱，适合为宗门护卫或自身打造结实抗揍的千锻制式重甲。"},{"名称":"灵槐枝·镇魂街生机灵木芯","品阶":"黄","出处":"镇魂街","类别":"天材地宝","落点":"魂环","说明":"汲取阴阳灵气生长的一截翠绿灵槐枝芯，瓶颈期可吸收为生机绵长的植物系或辅助魂环，平日吸收则增涨既有魂环年限。"},{"名称":"黑尔坎普·地狱三头犬火血","品阶":"黄","出处":"镇魂街","类别":"血脉精粹","落点":"武魂","说明":"提纯去杂的冥火恶犬气血结晶，炼化后强化嗅觉追踪能力与犬狼猫虎类兽武魂的撕咬凶性，附带微弱灼伤。"},{"名称":"金魂球·绝境苏生魔晶","品阶":"黄","出处":"鬼泣","类别":"奇物","落点":"生效状态","说明":"雕有痛苦面庞却散发祥和金光的圆球，贴身携之可在力竭倒下瞬间破碎，恢复四成气血与魂力助主角起身脱险。"},{"名称":"蓝魂碎片·魔力扩容晶","品阶":"黄","出处":"鬼泣","类别":"天材地宝","落点":"魂力等级","说明":"四枚拼合完整的湛蓝宝石，炼化后温和拓宽丹田经脉并直接提升一级魂力修为，令气血更加充盈。"},{"名称":"紫魂星晶·魔人槽增幅石","品阶":"黄","出处":"鬼泣","类别":"天材地宝","落点":"精神力","说明":"深紫剔透的星芒魔晶，吸收后凝练识海本源，小幅增长精神力并延长武魂真身或爆发类魂技两息维持时间。"},{"名称":"翠星石·生命源泉绿晶","品阶":"黄","出处":"鬼泣","类别":"丹药饮食","落点":"行囊","说明":"封存浓缩生命精气的六角绿晶，捏碎吸入可即刻治愈中度皮肉脏腑震伤，恢复五成气血。"},{"名称":"蛮吉·四脉连震爆气拳谱","品阶":"黄","出处":"魁拔","类别":"功法","落点":"功法","说明":"扎实热血的基础开脉共振拳法，深吸一口气鼓荡胸腹魂力轰出直线气浪，虽招式质朴却胜在发力通透、后劲十足。"},{"名称":"卡拉肖克潘·龙族贵胄剑忆","品阶":"黄","出处":"魁拔","类别":"修行记忆","落点":"功法","说明":"龙国名门严谨考究的重剑礼仪与迎击发力战忆，举手投足尽显贵族剑士沉稳章法，下盘防守滴水不漏。"},{"名称":"树国高纯纹耀矿晶胚","品阶":"黄","出处":"魁拔","类别":"天材地宝","落点":"辅助职业","说明":"树国深山开采的三枚天然共振晶石，镶嵌于武器剑锷或魂导扩音阵列中，可使发出的魂力波动穿透力提升一成五。"},{"名称":"兽国战神体魄气血精粹","品阶":"黄","出处":"魁拔","类别":"血脉精粹","落点":"武魂","说明":"兽国勇士粗犷强健的气血精华，炼化后壮大骨骼肌肉密度与抗摔打能力，令兽武魂附体时体型更显魁梧矫健。"},{"名称":"炉石·旅店归乡符文石","品阶":"黄","出处":"魔兽世界","类别":"奇物","落点":"其他","说明":"刻有蓝色漩涡纹路的椭圆白石，提前绑定一处常住客栈或学院宿舍，脱战状态下读条十秒即可化光传送归返。"},{"名称":"合剂：泰坦之力炼金瓶","品阶":"黄","出处":"魔兽世界","类别":"丹药饮食","落点":"生效状态","说明":"艾泽拉斯大师级草药合剂，饮下一瓶在两个时辰内稳健提升一成五力量与气血上限，纵使重伤昏迷醒来药效仍在。"},{"名称":"地精火箭靴·爆燃推进靴","品阶":"黄","出处":"魔兽世界","类别":"器物","落点":"行囊","说明":"藏宝海湾地精出品的红皮金属短靴，叩击鞋跟喷射烈焰，五息内爆发媲美高一阶敏攻系的直线狂飙逃生速度。"},{"名称":"治疗石·术士糖果绿晶","品阶":"黄","出处":"魔兽世界","类别":"丹药饮食","落点":"行囊","说明":"俗称救命绿糖的生命结晶，清脆微甜，危机时刻捏碎吞服瞬间回补三成五气血，毫无副作用。"},{"名称":"诺森德工程学枪械图谱","品阶":"黄","出处":"魔兽世界","类别":"秘卷图纸","落点":"辅助职业","说明":"侏儒与矮人联手编撰的膛线火枪、瞄准镜及破甲弹图纸，极适合融入唐门火器暗器或定装魂导步枪研发。"},{"名称":"阿尔萨斯·圣骑陨落剑术战忆","品阶":"黄","出处":"魔兽世界","类别":"修行记忆","落点":"功法","说明":"洛丹伦王子早年习自乌瑟尔与穆拉丁的圣光重锤及双手重剑格斗记忆，攻守扎实沉稳，重劈自带破邪震荡劲。"},{"名称":"余火·灰烬苏生火种","品阶":"黄","出处":"黑暗之魂","类别":"天材地宝","落点":"生效状态","说明":"暗红微温的人性火屑，捏碎融入胸口即刻补满受损气血，并在接下来一个时辰内额外拓宽两成气血上限。"},{"名称":"草纹盾·背负回气纹盾","品阶":"黄","出处":"黑暗之魂","类别":"器物","落点":"行囊","说明":"绘有嫩绿古草纹章的中型圆盾，既可格挡刀剑暗器，即便斜背于身后双手持兵，亦能散发出回复体能的清凉生机。"},{"名称":"人性双生黑影结晶","品阶":"黄","出处":"黑暗之魂","类别":"奇物","落点":"精神力","说明":"沉甸甸却温和的黑色双生人性，吸收后抚平识海裂痕、稳固本我人性，略微增长精神力抗性。"},{"名称":"女神的祝福·圣泉饮","品阶":"黄","出处":"黑暗之魂","类别":"丹药饮食","落点":"行囊","说明":"白金细颈瓶封存的圣洁泉水，一饮而尽可涤荡周身毒咒、冻伤与麻痹负面状态，并大幅回补气血。"},{"名称":"法兰快剑·魔法卷轴","品阶":"黄","出处":"黑暗之魂","类别":"秘卷图纸","落点":"功法","说明":"将外放魂力塑形为轻巧光刃横削的速攻技巧卷轴，让控制或辅助系魂师在被近身时也能挥出防身快剑。"},{"名称":"羔儿酒·椰酒猴儿酿","品阶":"黄","出处":"黑神话：悟空","类别":"丹药饮食","落点":"行囊","说明":"翠竹林申猴陈酿的甘醇果酒，战时痛饮一口即刻回补两成气血并持续温润经脉，提振出招气力。"},{"名称":"定身法·指诀残篇","品阶":"黄","出处":"黑神话：悟空","类别":"功法","落点":"功法","说明":"山林土地亲授的定字指诀，凝指点出金纹可令同阶对手身形僵滞一至两息，便于衔接爆发魂技。"},{"名称":"黄金锁子甲·残片图谱","品阶":"黄","出处":"黑神话：悟空","类别":"秘卷图纸","落点":"辅助职业","说明":"古神披挂编织锻造图谱，研习可精进锻造与制甲造诣；斗3斗4可融入斗铠设计，斗1斗2折内甲秘图。"},{"名称":"细金线·披挂织造材","品阶":"黄","出处":"黑神话：悟空","类别":"天材地宝","落点":"行囊","说明":"揉入灵蕴的金蚕韧丝，水火难侵，相当于斗罗千锻级柔韧奇金，宜缝制护身软甲或暗器机括弦线。"},{"名称":"SCP-148·心灵遮断合金锭","品阶":"紫","出处":"SCP基金会","类别":"天材地宝","落点":"辅助职业","说明":"灰蓝泛绿的珍稀隔绝金属一锭，折算斗罗灵锻级反精神力奇金，打造成头盔或镶入头部斗铠可隔绝同阶精神探测与识海刺痛。"},{"名称":"SCP-999·痒痒怪欢愉橘色灵冻","品阶":"紫","出处":"SCP基金会","类别":"血脉精粹","落点":"生效状态","说明":"散发花生酱甜香的一团温暖橙色治愈源质，融入身边或心脉后涤除一切抑郁心魔、杀戮场残余煞气，令心境澄澈喜悦百折不挠。"},{"名称":"奇术师协会·蓝型奇术阵法图","品阶":"紫","出处":"SCP基金会","类别":"秘卷图纸","落点":"功法","说明":"统合科学定量分析的生命能量几何奇术模型图谱，可将散乱魂力约束为标准防御护盾与驱魔反冲阵，降低两成施法损耗。"},{"名称":"红右手特遣队·绝密反制战忆","品阶":"紫","出处":"SCP基金会","类别":"修行记忆","落点":"精神力","说明":"直属议会的顶尖隐秘特遣队潜行渗透、反追踪、清理痕迹与瞬间制服强敌的干练记忆，识海警觉度与反伏击素养大幅飙升。"},{"名称":"拘灵遣将·温和请灵契约卷","品阶":"紫","出处":"一人之下","类别":"功法","落点":"魂环","说明":"去除了服灵吞噬霸道弊端的巫觋请灵正法，在猎杀魂兽或缔结斗3魂灵契约时大幅提高魂环与残魂献祭亲和度及年限保留。"},{"名称":"大罗洞观·谷畸亭破妄瞳识","品阶":"紫","出处":"一人之下","类别":"修行记忆","落点":"精神力","说明":"八奇技最神秘的一缕超然观察感悟，跳出局部视觉盲区洞悉全场魂力气机流动脉络，极易看穿空间夹层与阵法阵眼。"},{"名称":"噬囊·神机储物腰坠炼制图","品阶":"紫","出处":"一人之下","类别":"秘卷图纸","落点":"行囊","说明":"碧游村量产的核桃大小纳物圆球成品一枚及炼制法，内含八立方米稳定空间且可收纳无灵智机偶或大型重兵。"},{"名称":"冯宝宝·阿威十八式埋人战忆","品阶":"紫","出处":"一人之下","类别":"修行记忆","落点":"功法","说明":"全无宗师架子却快准狠绝的纯粹野生搏杀本能，老农功浓缩一团球、中出连环拍与铁锹闷棍，专克花里胡哨学院派。"},{"名称":"思想钢印·绝对信念增幅印","品阶":"紫","出处":"三体","类别":"功法","落点":"生效状态","说明":"希恩斯研发的必胜神经元激励正向版，临战前自我激发必胜信念状态，一刻钟内彻底摒除畏缩杂念，魂力输出稳定拔高一成五。"},{"名称":"红岸基地·高能电磁聚波蓝图","品阶":"紫","出处":"三体","类别":"秘卷图纸","落点":"辅助职业","说明":"红岸巨型抛物面天线聚焦放大微弱能量波的核心原理图，融入定装魂导射线炮或扩音魂导器可令射程翻倍、光束高度收束。"},{"名称":"维德·前进四冷酷决断战忆","品阶":"紫","出处":"三体","类别":"修行记忆","落点":"精神力","说明":"托马斯·维德不择手段突破技术封锁的铁血执行力感悟，炼化后大幅增强高压危局下的冷静取舍决断，破除妇人之仁迟疑。"},{"名称":"四维碎块·微缩空间拓容晶","品阶":"紫","出处":"三体","类别":"天材地宝","落点":"行囊","说明":"蓝色空间号偶遇的一枚稳定化高维空间泡沫结晶，融入任意储物魂导器可将其内部容积扩充至百立方米，或炼入空属性器物。"},{"名称":"西行妖春雪樱瓣·亡灵灵环","品阶":"紫","出处":"东方Project","类别":"天材地宝","落点":"魂环","说明":"冥界千年樱树飘落的无害幽粉花瓣晶簇，瓶颈期可凝为兼具冰洁与灵魂震慑的高年限魂环，非瓶颈则升华既有魂环年限。"},{"名称":"河童重工·光学迷彩水陆包","品阶":"紫","出处":"东方Project","类别":"秘卷图纸","落点":"辅助职业","说明":"妖怪之山河城荷取研发的防水机械背包与折光斗篷全套图纸，可打造水下推进、潜行隐蔽与万用机械臂合一的奇巧魂导包。"},{"名称":"天狗叶团扇·文文疾风羽骨","品阶":"紫","出处":"东方Project","类别":"器物","落点":"魂骨","说明":"鸦天狗射命丸文同款枫叶风神扇与黑羽翼骨，折算融合为极速风属性外附魂骨，一扇卷起狂飙，高空转向迅捷如电。"},{"名称":"红魔馆吸血鬼真祖精血珠","品阶":"紫","出处":"东方Project","类别":"血脉精粹","落点":"武魂","说明":"封印于红宝石内的一滴纯化暗夜血精，炼化后获得黑夜全属性增幅两成与化作小群红蝠残影散开脱身的保命手段。"},{"名称":"藤原妹红·不死鸟浴火血羽髓","品阶":"紫","出处":"东方Project","类别":"血脉精粹","落点":"魂环","说明":"迷途竹林不老者燃起凯风快晴赤炎的一缕浴火精髓，瓶颈期可吸收为自带涅槃回血特性的火属性魂环，非瓶颈则提升魂环年限。"},{"名称":"电王列车通行证·四异魔神战忆","品阶":"紫","出处":"假面骑士","类别":"修行记忆","落点":"功法","说明":"桃浦金龙四位异魔神剑劈、竿钓、斧劈、枪射四种截然不同的诙谐老辣战斗经验，对敌时路数多变令对手极难摸透。"},{"名称":"OOO安库核心硬币·鹰虎蝗组","品阶":"紫","出处":"假面骑士","类别":"法宝","落点":"生效状态","说明":"红黄绿三枚欲望核心硬币，嵌于护腕激活后同步获得鹰之超远动态视力、猛虎利爪撕裂劲与飞蝗高跃腿力。"},{"名称":"Faiz光子血液加速手表","品阶":"紫","出处":"假面骑士","类别":"器物","落点":"行囊","说明":"智脑公司研发的银灰腕表魂导器，按下秒表开关十秒内全身魂力如银色光子血液超频奔涌，移动与出招快出数倍残影。"},{"名称":"亚极陀·光之力觉醒种子","品阶":"紫","出处":"假面骑士","类别":"血脉精粹","落点":"魂力等级","说明":"人类无限进化潜能的一粒温暖光种，融入丹田直接提升一级魂力修为，并令日后每一次越阶苦战后修行速度微增。"},{"名称":"白莲绽放·江主任净莲白光印","品阶":"紫","出处":"刺客伍六七","类别":"功法","落点":"生效状态","说明":"天莲派至纯阳和白光秘术，激发白莲盛放状态十息内气机圣洁磅礴、颜容焕发神采，掌风堂皇涤荡血煞与魅惑邪气。"},{"名称":"何大春·金刚不坏童子身秘诀","品阶":"紫","出处":"刺客伍六七","类别":"功法","落点":"功法","说明":"硬气功保镖压箱底的金钟横练体术，扎稳马步运足一口真气浑身泛起铜金硬芒，硬抗同阶刀劈拳砸纹丝不动。"},{"名称":"神医天价回春药箱·保命金丹","品阶":"紫","出处":"刺客伍六七","类别":"丹药饮食","落点":"行囊","说明":"蒙面神医研制且已提前付清诊金的特效急救大丸，纵使被捅得千疮百孔奄奄一息，吞下亦能迅速止血生肌保住半条命。"},{"名称":"斯特国纳米能量核心蓝图","品阶":"紫","出处":"刺客伍六七","类别":"秘卷图纸","落点":"辅助职业","说明":"斯特国分析异能波动编写的能量提纯护盾与微型推进靴图纸，能够显著提升定装魂导器充能效率与斗铠能源回路。"},{"名称":"智识之冕·古树王赐福冠","品阶":"紫","出处":"原神","类别":"天材地宝","落点":"魂环","说明":"地脉古树凝结的尊贵智慧礼冠，瓶颈期可化作极品悟性增幅魂环，非瓶颈则精纯淬炼既有核心魂环年限与技能熟练度。"},{"名称":"仙跳墙·璃月绝顶仙家佛跳墙","品阶":"紫","出处":"原神","类别":"丹药饮食","落点":"生效状态","说明":"绝云间仙家食谱慢煨的金汤珍馐，食毕唇齿留香，一个时辰内大幅拔升两成物理与魂力攻击锋芒及暴击敏锐度。"},{"名称":"北陆原胚匣·寒天精锻图","品阶":"紫","出处":"原神","类别":"秘卷图纸","落点":"辅助职业","说明":"内含一枚千锻级北陆银白原胚及五类导能兵器锻造图谱，助锻造师或魂导师依需铸造契合自身的导魂专武。"},{"名称":"风之翼·捕风御空滑翔羽","品阶":"紫","出处":"原神","类别":"器物","落点":"魂骨","说明":"蒙德风神眷顾的湛蓝折叠羽翼，折算轻灵外附背翼魂骨或背部滑翔魂导器，高处跃下可乘风优雅滑翔百丈绝不摔伤。"},{"名称":"忍义手·百变机巧手骨","品阶":"紫","出处":"只狼","类别":"器物","落点":"魂骨","说明":"佛雕师精雕的机关忍义手，折算特殊左臂魂导护具或左臂魂骨组件，内置钩绳飞索与暗器槽，攀援奇袭极快。"},{"名称":"仙峰寺拳法·菩萨脚秘卷","品阶":"紫","出处":"只狼","类别":"功法","落点":"功法","说明":"金刚山武僧锤炼体魄的刚猛拳脚秘录，肘膝连环专崩敌方架势与护体罡气，适合近战体术与兽武魂魂师。"},{"名称":"噬神·细雪红魂丸","品阶":"紫","出处":"只狼","类别":"丹药饮食","落点":"生效状态","说明":"变若之子凝心化出的冰凉灵丸，含服后半刻钟内气血自愈不停，且出招附带一股无视普通护甲的穿透劲。"},{"名称":"幻影苦无·蝶夫人机括图","品阶":"紫","出处":"只狼","类别":"秘卷图纸","落点":"辅助职业","说明":"薄如蝉翼的蝶影苦无锻造与投掷手法秘图，投出时伴生魂力幻蝶追索死角，与唐门暗器百解相得益彰。"},{"名称":"枭·巨型忍者暗杀战忆","品阶":"紫","出处":"只狼","类别":"修行记忆","落点":"功法","说明":"薄井森老辣忍者的突刺追斩、踩头借力后跳撒爆竹与禁药烟雾封锁的诡诈战忆，生死相搏时虚实相间令人防不胜防。"},{"名称":"贝利亚黄昏·嘴硬空间魔剑","品阶":"紫","出处":"奥特曼","类别":"器物","落点":"行囊","说明":"顶端雕有桀骜红目首级的异次元短剑，心情好时顺着挥砍可撕开一道锯齿空间裂口重创强敌，锋芒极其霸道。"},{"名称":"泽塔升华器·三枚奥特勋章","品阶":"紫","出处":"奥特曼","类别":"器物","落点":"生效状态","说明":"光之国科技局铸造的蓝银刷卡器配赛罗、赛文、雷欧三枚刚力敏锐勋章，刷入后一刻钟内近战拳脚与头镖技巧全方位跃升。"},{"名称":"希卡利·骑士气息科研蓝图","品阶":"紫","出处":"奥特曼","类别":"秘卷图纸","落点":"辅助职业","说明":"光之国首席科学家将生物特征压缩进便携勋章与护腕的核心魂导图谱，研习可使斗铠收纳与高阶聚能魂导器体积缩小一半。"},{"名称":"奥特屏障·矩形折射光盾诀","品阶":"紫","出处":"奥特曼","类别":"功法","落点":"天赋能力","说明":"双掌前推瞬息拉出一面半透明矩形光之障壁的防御天赋技，能稳稳挡下同阶正面吐息、飞箭或元素轰炸。"},{"名称":"伊甸之星·重力坍缩魂导球","品阶":"紫","出处":"崩坏3","类别":"法宝","落点":"行囊","说明":"第九神之键改造的暗红球形法宝，激发后在前方制造一处三息强重力牵引旋涡，将分散敌人强行聚拢以便范围魂技清场。"},{"名称":"卡斯兰娜·圣痕超变血精粹","品阶":"紫","出处":"崩坏3","类别":"血脉精粹","落点":"天赋能力","说明":"守护家族无畏冲锋的纯净气血精粹，炼化后大幅提升体魄耐受度、抗毒抗能量侵蚀体质与绝境爆发战力。"},{"名称":"超限武器·环磁机魂导蓝图","品阶":"紫","出处":"崩坏3","类别":"秘卷图纸","落点":"辅助职业","说明":"天命与逆熵突破武器出力极限的超限重构图谱，可将一件高阶魂导器或斗铠部件突破原有品级枷锁，解锁超限灵纹。"},{"名称":"羽渡尘·一片宁神赤鸢羽","品阶":"紫","出处":"崩坏3","类别":"奇物","落点":"精神力","说明":"意识之键飘落的一枚赤红轻羽，佩于发间或衣襟可温养识海，并在遭遇致命精神震爆时替持有人承下大半冲击后燃尽。"},{"名称":"天才俱乐部普通八卦奇物","品阶":"紫","出处":"崩坏：星穹铁道","类别":"奇物","落点":"精神力","说明":"记录天才们茶余趣闻的奇特全息茶碟，品读后思维跳脱敏锐，精神力小幅精进且免疫寻常话术欺瞒与精神暗示。"},{"名称":"银河大乐透·博弈幸运骰","品阶":"紫","出处":"崩坏：星穹铁道","类别":"奇物","落点":"行囊","说明":"闪烁霓虹微光的趣味奇物奖券，野外探索或劈开矿石时捏碎激活，大概率额外析出一块伴生精金，小概率炸出灰头土脸。"},{"名称":"黑塔空间站·光锥凝铸图谱","品阶":"紫","出处":"崩坏：星穹铁道","类别":"秘卷图纸","落点":"辅助职业","说明":"流光忆庭与空间站封存记忆凝作护身晶牌的技术折算图谱，可将自身高光战斗感悟铭刻进玉牌或魂导核心增幅战力。"},{"名称":"持明龙尊·古海蜕鳞精粹","品阶":"紫","出处":"崩坏：星穹铁道","类别":"血脉精粹","落点":"武魂","说明":"仙舟罗浮波月古海的一片碧玉龙鳞精粹，融入武魂可涤荡浊气并赋予云吟御水之威，大幅增强水与龙系武魂底蕴。"},{"名称":"亚克席法印·惑心定神印","品阶":"紫","出处":"巫师3","类别":"功法","落点":"精神力","说明":"三指轻划施展的精神安抚与震慑秘术，战时令同阶单名对手眼神迷茫停滞两息，日常交涉亦可略微软化他人敌意。"},{"名称":"燕子魔药·高阶再生炼金剂","品阶":"紫","出处":"巫师3","类别":"丹药饮食","落点":"行囊","说明":"水鬼脑与白屈菜精炼的高阶愈合魔药，饮下后三十息内气血如春泉涌动快速修复内外创伤，共三小瓶。"},{"名称":"白色拉法达煎药·瞬愈灵剂","品阶":"紫","出处":"巫师3","类别":"丹药饮食","落点":"行囊","说明":"术士拉法达传世的救命白药，入口瞬间恢复六成受损气血并在两息内免疫硬直冲击，堪称绝境翻盘利器。"},{"名称":"高阶女夜魔突变物·精魄核","品阶":"紫","出处":"巫师3","类别":"天材地宝","落点":"魂环","说明":"纯净提炼的红色高阶魔物生命晶核，卡瓶颈时可化作高韧性气血加成魂环，非瓶颈则提升既有魂环五百年至三千年年限。"},{"名称":"斩龙重尾刃·灼炎锻造图","品阶":"紫","出处":"怪物猎人","类别":"秘卷图纸","落点":"辅助职业","说明":"龙人族工匠解析斩龙炽热尾刃的蓄热锻兵图谱，锻出的刀剑越是挥砍摩擦温度越高，自带赤红破甲高温。"},{"名称":"秘药·曼陀罗龙人灵丸","品阶":"紫","出处":"怪物猎人","类别":"丹药饮食","落点":"行囊","说明":"营养剂与曼陀罗调合的掌心金丸，战时一口吞下瞬间补满受损皮肉气血，并在本场战斗中小幅垫高气血上限。"},{"名称":"雷狼龙碧玉·超电雷虫核","品阶":"紫","出处":"怪物猎人","类别":"天材地宝","落点":"魂环","说明":"无双猎人凝结的苍蓝雷电宝玉，瓶颈期可吸收化作狂暴雷属性高配魂环，非瓶颈则提升既有雷或强攻魂环年限。"},{"名称":"转身衣装·金光自动闪避衣","品阶":"紫","出处":"怪物猎人","类别":"法宝","落点":"生效状态","说明":"织入金缕的轻薄外披，生效十五息内遭遇致命重击将自动牵引身形华丽翻滚卸力，最多连续触发三次无伤闪避。"},{"名称":"伊登的苹果·金冠灵果","品阶":"紫","出处":"战神","类别":"丹药饮食","落点":"生效状态","说明":"北欧诺伦三女神宝箱封存的黄金仙果，食下后永久夯实气血本源、强健脏腑生机，使肉身抗击打上限跃升一截。"},{"名称":"血蜜酒号角·狂战圣饮","品阶":"紫","出处":"战神","类别":"丹药饮食","落点":"魂力等级","说明":"盛满琥珀色神酿的古兽角杯，饮尽后热血沸腾、洗练经脉，直接提升一级魂力修为并增强战时怒气积蓄速度。"},{"名称":"国度转移石·矮人棱镜","品阶":"紫","出处":"战神","类别":"奇物","落点":"领域","说明":"镶嵌双界晶石的提灯棱镜，激活后撑开三秒凝滞周围敌方动作的微缩界域领域，助持有者从容重整态势或突袭。"},{"名称":"穆斯贝尔海姆火种精粹","品阶":"紫","出处":"战神","类别":"天材地宝","落点":"辅助职业","说明":"火之国试炼熔炉中的不灭赤焰矿晶，供锻造师升起天地灵火锻打魂锻金属，或融入火系器物提升破甲灼伤。"},{"名称":"灵族魂石·方舟先知护魂宝玉","品阶":"紫","出处":"战锤40K","类别":"天材地宝","落点":"精神力","说明":"艾达灵族佩戴胸前的澄澈空灵晶石，完全无主洁净，炼化佩戴后大幅拓展精神力感知网并严密护持灵魂免受吞噬。"},{"名称":"极限战士·阿斯塔特圣典战忆","品阶":"紫","出处":"战锤40K","类别":"修行记忆","落点":"功法","说明":"基里曼编纂的严谨小队协同、火力交叉掩护与敌情应变战术记忆，使主角在七人团战或斗魂赛中调度进退井然有序。"},{"名称":"爆弹枪与链锯剑·火星锻造图","品阶":"紫","出处":"战锤40K","类别":"秘卷图纸","落点":"辅助职业","说明":"二次钻体引爆重型魂导爆弹铳与高速锯齿撕裂剑的完整制造图谱，威力狂野霸道，对厚甲重皮类魂兽杀伤惊人。"},{"名称":"黑石要塞·抑魔黑石原矿","品阶":"紫","出处":"战锤40K","类别":"天材地宝","落点":"领域","说明":"卡迪亚同源的深邃墨绿方碑原石，催动正极可增幅自身精神力，反转负极则展开八米抑魔领域压制周围元素与邪异波动。"},{"名称":"D32钢·泰拉终极传导合金","品阶":"紫","出处":"明日方舟","类别":"天材地宝","落点":"辅助职业","说明":"自然界不存在的泰拉巅峰人造传导金属，坚不可摧且魂力传导零损耗，折算斗罗魂锻级圣金胚料，铸造四字斗铠或神兵绝品。"},{"名称":"塞雷娅·钙质化莱茵防盾","品阶":"紫","出处":"明日方舟","类别":"器物","落点":"领域","说明":"莱茵生命防卫科主任制式折叠钙质盾，撑开时展开十米白晶钙化领域，缓回友方气血并使周围敌人步伐沉重且更易受元素伤害。"},{"名称":"华法琳调配·浓缩理智合剂","品阶":"紫","出处":"明日方舟","类别":"丹药饮食","落点":"行囊","说明":"血魔医师精心调配的温和猩红草莓味恢复剂，一饮而尽即刻回补五成枯竭魂力并扫除熬夜苦修的识海疲惫。"},{"名称":"多萝西·莱茵源石陷阱蓝图","品阶":"紫","出处":"明日方舟","类别":"秘卷图纸","落点":"辅助职业","说明":"融合液态共振晶体的隐形地雷与束缚夹制造图谱，极易与唐门布阵暗器或定装魂导地雷结合，控场奇袭防不胜防。"},{"名称":"王权富贵·万剑穿心兵人剑诀","品阶":"紫","出处":"狐妖小红娘","类别":"功法","落点":"功法","说明":"道门兵人无坚不摧的御剑气剑法门，以自身魂力凝出数十柄金光气剑环身攒射，攻守一体如剑莲绽放。"},{"名称":"忆梦锤·涂山唤醒前尘木槌","品阶":"紫","出处":"狐妖小红娘","类别":"法宝","落点":"精神力","说明":"涂山红仙特制小巧铃铛木槌，轻轻敲击额头可驱散失忆迷魂咒、心魔梦魇与精神控制，平时把玩亦能温润稳固识海。"},{"名称":"欢都擎天·万毒之体毒晶核","品阶":"紫","出处":"狐妖小红娘","类别":"天材地宝","落点":"魂环","说明":"南国毒皇凝练的五彩万毒本源晶珠，瓶颈期可吸收为极品控毒破防魂环，非瓶颈则提升既有魂环年限并赋予高阶百毒抗性。"},{"名称":"一气道盟·混天典狱符阵图","品阶":"紫","出处":"狐妖小红娘","类别":"秘卷图纸","落点":"领域","说明":"道盟镇压大妖的符箓结界阵法总图，参悟后可在战前布下或瞬发方圆八米的困敌禁灵符阵领域，削弱阵内对手两成速度。"},{"名称":"墨眉·似剑非攻墨家侠道令","品阶":"紫","出处":"秦时明月","类别":"器物","落点":"行囊","说明":"通体漆黑如墨、平头无锋的奇剑，不恃利刃伤人而以浑厚绵密魂力震退强敌，格挡卸力坚韧无比，尽显兼爱非攻气度。"},{"名称":"鬼谷纵横·鬼谷吐纳呼吸总纲","品阶":"紫","出处":"秦时明月","类别":"功法","落点":"功法","说明":"纵横家根基内功心法，一呼一吸契合天地张弛之道，日常修炼加快两成魂力积蓄速度，临阵负伤时更能封穴锁血稳住战力。"},{"名称":"公输仇·破土三郎霸道机关图","品阶":"紫","出处":"秦时明月","类别":"秘卷图纸","落点":"辅助职业","说明":"公输家族霸道机关术代表作全套结构图谱，精于重型齿轮穿甲钻与钢铁兽偶联动，极利斗2至斗4重装魂导器及机甲研发。"},{"名称":"晓梦大师·天地失色道域印","品阶":"紫","出处":"秦时明月","类别":"功法","落点":"领域","说明":"道家天宗至纯至静心境化开的十米水墨黑白领域，在领域内万物声色俱敛，令对手动作与魂技凝聚速度迟缓两成。"},{"名称":"黑咻分身·影灵质分裂秘诀","品阶":"紫","出处":"罗小黑战记","类别":"功法","落点":"天赋能力","说明":"分出一缕精神力与黑影化作团子状灵巧小兽黑咻，可钻门缝探路传讯、衔取远处小件药瓶，被拍散仅令本体尾巴或尾椎一麻。"},{"名称":"洛竹·木系生机催芽灵核","品阶":"紫","出处":"罗小黑战记","类别":"天材地宝","落点":"魂力等级","说明":"温和开朗木系妖精凝聚的翡翠草木灵核，炼化后浑身洋溢春日生机，直接提升一级魂力修为并大幅亲和森林植物系魂兽。"},{"名称":"鸠老·鉴定万物灵质瞳忆","品阶":"紫","出处":"罗小黑战记","类别":"修行记忆","落点":"精神力","说明":"妖灵会馆博学长者一眼辨识生灵属性偏向、药材年份与器物真伪的眼力记忆，显著提升精神探测精准度与寻宝鉴宝水平。"},{"名称":"涅帕·虎妖强攻兽血精粹","品阶":"紫","出处":"罗小黑战记","类别":"血脉精粹","落点":"武魂","说明":"纯粹强悍的斑斓巨虎妖精气血晶珠，融入武魂后大幅增强扑击爆发力、爪牙撕裂锋芒与近身抗震体魄。"},{"名称":"名刀月隐·居合战灰卷","品阶":"紫","出处":"艾尔登法环","类别":"功法","落点":"功法","说明":"融合辉石魔力的拔刀居合秘术，收刃蓄积魂力于鞘，瞬间拔斩劈出高速破罡光波，极其擅长打断蓄力。"},{"名称":"拉达冈的糜烂烙印","品阶":"紫","出处":"艾尔登法环","类别":"法宝","落点":"生效状态","说明":"烙有黄金律网格的古护符，激发后短时拔升体魄气力与出招迅捷度，但自身承受的魂技伤害亦同步微增。"},{"名称":"古龙岩失色锻造石","品阶":"紫","出处":"艾尔登法环","类别":"天材地宝","落点":"行囊","说明":"沾染时空鳞粉的古龙秘岩，折算斗罗灵锻巅峰至魂锻奇矿，镶入本命魂导器、暗器或斗铠可显著跃升品质。"},{"名称":"黄金树的恩惠·祷告印记","品阶":"紫","出处":"艾尔登法环","类别":"秘卷图纸","落点":"领域","说明":"记载古黄金树赐福阵纹的圣印卷轴，参悟后可撑开十米暖金光环领域，为友方持续缓回气血并微壮体魄。"},{"名称":"海克斯科技枪刃·双修图谱","品阶":"紫","出处":"英雄联盟","类别":"秘卷图纸","落点":"辅助职业","说明":"皮尔特沃夫海克斯晶石与刺剑铳管结合的精密蓝图，可打造远射冰霜减速闪电、近战回血的精妙魂导枪刃。"},{"名称":"饮血剑·生命汲取重剑","品阶":"紫","出处":"英雄联盟","类别":"器物","落点":"行囊","说明":"暗红宝石嵌柄的锋锐阔剑，近身挥砍命中血肉目标时汲取少许生机修补自身外伤，气血满溢时在体表凝成薄血盾。"},{"名称":"远古巨龙魂晶·龙魂赐福核","品阶":"紫","出处":"英雄联盟","类别":"血脉精粹","落点":"魂环","说明":"元素峡谷凝结的炽白远古龙晶，瓶颈期可吸收为自带灼烧斩杀特性的强攻魂环，非瓶颈则淬炼既有魂环年限。"},{"名称":"闪现符文·短距折跃印记","品阶":"紫","出处":"英雄联盟","类别":"奇物","落点":"天赋能力","说明":"召唤师峡谷金光璀璨的启迪符文，烙印掌心后心念一动即可化作金色粒子瞬移穿墙三丈，逃生越障或贴脸开团俱佳。"},{"名称":"锯肉刀·猎人变形机括图","品阶":"紫","出处":"血源诅咒","类别":"秘卷图纸","落点":"辅助职业","说明":"治愈教会工坊变形武器核心弹簧与锯齿设计图，极富启发性，可大幅精进唐门机括暗器或近战魂导器制造水平。"},{"名称":"伊碧塔斯的先兆·星象秘仪","品阶":"紫","出处":"血源诅咒","类别":"功法","落点":"功法","说明":"借星界涟漪于袖间突兀探出数道虚空触须重击前方之敌，用于贴身冷不防打断对手施法、造成踉跄奇效显著。"},{"名称":"血岩·梦境深渊淬炼石","品阶":"紫","出处":"血源诅咒","类别":"天材地宝","落点":"行囊","说明":"凝结沉重生机的暗红奇石，相当于斗罗灵锻巅峰气血奇金，融入近战武器可令兵刃锋锐倍增并微具饮血温养之效。"},{"名称":"该隐秽血·贵族血晶精粹","品阶":"紫","出处":"血源诅咒","类别":"血脉精粹","落点":"武魂","说明":"剔除兽化病源的猩红贵族血晶，炼化后令自身气血凝练如汞，受伤后数息内若反击命中敌人可夺回部分流失气血。"},{"名称":"大猩猩手臂·液压蓄力臂铠","品阶":"紫","出处":"赛博朋克2077","类别":"器物","落点":"行囊","说明":"仿生碳纤肌肉强化臂套，穿戴后双拳蓄积动能冲击，徒手即可轰开厚重石门或硬撼强攻系器武魂。"},{"名称":"四季宝·智能锁头魂导手铳","品阶":"紫","出处":"赛博朋克2077","类别":"器物","落点":"行囊","说明":"内置微缩锁定阵纹的制导魂导手枪，射出的微缩魂力弹丸会在半空自动拐弯追击敌方膝盖或护盾薄弱处。"},{"名称":"单分子线·纳米热切割丝图","品阶":"紫","出处":"赛博朋克2077","类别":"秘卷图纸","落点":"辅助职业","说明":"藏于腕间的单分子高热发光细丝制造与挥鞭图谱，锋利度堪比唐门顶级切金丝暗器，横扫如热刀切牛油。"},{"名称":"生物监测仪·自动注药心核","品阶":"紫","出处":"赛博朋克2077","类别":"法宝","落点":"行囊","说明":"贴附心口的薄片魂导护心镜，预存一道温润生机，当持有者气血跌破三成时零延迟自动注入恢复三成气血。"},{"名称":"亚当重锤·全身义体狂战记忆","品阶":"紫","出处":"赛博朋克2077","类别":"修行记忆","落点":"功法","说明":"夜之城活体传奇驾驭重型肩炮齐射、导弹弹幕覆盖与高空坠地重踏的冷酷重装火力倾泻战忆，极利重装魂导师与机甲师作战。"},{"名称":"夏玲·李轩辕清风化煞仙诀","品阶":"紫","出处":"镇魂街","类别":"功法","落点":"生效状态","说明":"仙武灵李轩辕阴阳两面中的至纯清风医道心诀，催动时温润青光遍洒，驱散队友体内寒毒煞气并加速伤势愈合。"},{"名称":"北落师门·石灵明磐石猿血","品阶":"紫","出处":"镇魂街","类别":"血脉精粹","落点":"魂骨","说明":"通天猿石灵明沉厚大地精血，折算融合为高防御土属性躯干或手臂魂骨底蕴，双拳锤地可掀起碎石土墙阻敌。"},{"名称":"死魂岛·鬼符三通灵衣织图","品阶":"紫","出处":"镇魂街","类别":"秘卷图纸","落点":"辅助职业","说明":"冥界高人以灵力丝线编织抗打击风衣与护具的秘传图谱，织出的灵衣能随魂力自动修补破洞并缓冲两成元素冲击。"},{"名称":"无上果·菩提街千年安魂灵株","品阶":"紫","出处":"镇魂街","类别":"天材地宝","落点":"精神力","说明":"菩提大树结出的澄净佛韵青果，服食后涤清识海戾气、显著凝练精神力修为，令邪魂师怨灵不敢轻易近身。"},{"名称":"黑檀木与白象牙·双枪图谱","品阶":"紫","出处":"鬼泣","类别":"秘卷图纸","落点":"辅助职业","说明":"名匠与但丁调校的黑白双枪构造及魂力连射回路图谱，研习可造出永不炸膛的速射与重击双生魂导铳。"},{"名称":"绯红女皇·油门蓄燃剑技","品阶":"紫","出处":"鬼泣","类别":"功法","落点":"功法","说明":"将魂力如内燃引擎般在挥剑瞬间猛烈压缩喷发，令下一记斩击裹挟轰鸣烈焰横扫千军，爆发力极强。"},{"名称":"恶魔破竹·妮可机械义肢","品阶":"紫","出处":"鬼泣","类别":"器物","落点":"魂骨","说明":"天才武器匠打造的电弧抓钩机械臂甲，折算外附右臂魂导装甲或右臂魂骨，可发射电光抓索将远处敌人强拽至身前。"},{"名称":"魔树果晶·红魂浓缩凝核","品阶":"紫","出处":"鬼泣","类别":"天材地宝","落点":"魂环","说明":"滤净血腥浊气的魔树晶核，蕴含极其磅礴的精纯能量，在十级瓶颈期可折算为高配年限魂环，非瓶颈则滋养既有魂环。"},{"名称":"尼禄·魔人鬼手觉醒血脉","品阶":"紫","出处":"鬼泣","类别":"血脉精粹","落点":"魂骨","说明":"年轻恶魔猎人右臂涌动的幽蓝魔力投影血精，折算融合为高爆发右臂魂骨，可凝出巨大幽蓝鬼手虚影抓投巨型魂兽。"},{"名称":"幽弥狂·雾妖昼夜双影战忆","品阶":"紫","出处":"魁拔","类别":"修行记忆","落点":"功法","说明":"灵山军五战士之首凌厉果决的夜战突刺记忆，善借晨昏雾气与光影死角高速切入，一击必中绝不拖泥带水。"},{"名称":"远浪舰长·曲境一号航海图","品阶":"紫","出处":"魁拔","类别":"秘卷图纸","落点":"其他","说明":"记载大海涡流规律与空间暗礁规避经验的传奇海图玉简，出海航行（如前往海神岛或星斗远洋）时稳避风暴迷航。"},{"名称":"海问香·粼妖柔水反震脉诀","品阶":"紫","出处":"魁拔","类别":"功法","落点":"功法","说明":"粼妖少女如水般柔韧绵密的脉术心法，将周身魂力化作层叠水波涟漪，受刚猛重拳轰击时柔化卸力并顺势反震回去。"},{"名称":"万两金纹耀·地界顶级共鸣玉","品阶":"紫","出处":"魁拔","类别":"天材地宝","落点":"魂环","说明":"质地澄澈无瑕的高阶天然纹耀原玉，瓶颈期可吸收为大幅提升魂技共振穿透力的魂环，平日吸收则升华既有魂环年限。"},{"名称":"达拉然紫罗兰奥术冥想法","品阶":"紫","出处":"魔兽世界","类别":"功法","落点":"精神力","说明":"肯瑞托大法师构建识海奥术几何模型的冥想秘术，长期修习稳步增长精神力上限并令魂技释放精准度提升两成。"},{"名称":"世界之树嫩枝·诺达希尔叶","品阶":"紫","出处":"魔兽世界","类别":"天材地宝","落点":"魂力等级","说明":"沐浴永恒之井泉水生长的翠绿灵枝，炼化其磅礴自然生机可直接提升一级魂力修为，植物与生命系武魂获益尤丰。"},{"名称":"源质锭·黑翼熔炉锻造矿","品阶":"紫","出处":"魔兽世界","类别":"天材地宝","落点":"辅助职业","说明":"元素领主位面流出的沉重斑斓神铁，折算斗罗灵锻巅峰元素导电金属，是锻造风剑级兵刃或三字斗铠的绝佳主材。"},{"名称":"红龙女王赐福·生命红玉髓","品阶":"紫","出处":"魔兽世界","类别":"血脉精粹","落点":"武魂","说明":"阿莱克丝塔萨播撒生机的温润红龙血玉，融入武魂后赋予红莲生机之火，火焰既可克敌亦能温和暖愈友方冻伤。"},{"名称":"元素瓶·不死人篝火圣瓶","品阶":"紫","出处":"黑暗之魂","类别":"法宝","落点":"行囊","说明":"盛装温暖火液的翡翠玻璃瓶，战时仰头畅饮可迅速弥合伤口并回补三成气血，每日冥想打坐即可重新蓄满三口。"},{"名称":"绿花戒指·精力回涌戒","品阶":"紫","出处":"黑暗之魂","类别":"器物","落点":"行囊","说明":"镶嵌翠绿花纹宝石的银戒，佩戴者呼吸吐纳与体能恢复速率提升两成，长久鏖战不易气喘力竭。"},{"名称":"楔形石原盘·古神铁砧石","品阶":"紫","出处":"黑暗之魂","类别":"天材地宝","落点":"辅助职业","说明":"传说铁匠梦寐以求的铭文原盘，打磨入兵刃或斗铠核心可将凡铁淬出半步魂锻灵性，稳固器物永不卷刃。"},{"名称":"深渊漫步者·狼血精粹","品阶":"紫","出处":"黑暗之魂","类别":"血脉精粹","落点":"天赋能力","说明":"法兰不死队薪火净化的灰狼精血，炼化后大幅增强群狼协同直觉与翻滚闪避柔韧性，兽武魂更添孤狼凶悍。"},{"名称":"聚形散气·化气步法","品阶":"紫","出处":"黑神话：悟空","类别":"功法","落点":"功法","说明":"黑风怪秘传脱身步法，原地留下一道假身诱敌，真身化作淡烟疾掠数丈并短暂隐匿魂力波动。"},{"名称":"绣花针·昴日破魔针","品阶":"紫","出处":"黑神话：悟空","类别":"法宝","落点":"行囊","说明":"紫云山昴日星官日精凝针，祭出专门克制蛛网、毒障与虚幻魔音类魂技，随身佩戴微增暴击锋锐度。"},{"名称":"玲珑内丹·先天丹砂","品阶":"紫","出处":"黑神话：悟空","类别":"丹药饮食","落点":"魂力等级","说明":"天地灵蕴结成的内丹砂丸，炼化后温和夯实经脉根基并提升一级当前魂力修为，绝无丹毒隐患。"},{"名称":"昆蟞毒刺·百足甲片","品阶":"紫","出处":"黑神话：悟空","类别":"天材地宝","落点":"魂骨","说明":"盘丝岭大妖蜕下的坚韧毒甲，可折算融合为千年以上外附背甲魂骨或交由名匠锻造破甲暗器。"},{"名称":"机动特遣队·落锤百战除魔战忆","品阶":"红","出处":"SCP基金会","类别":"修行记忆","落点":"功法","说明":"武装机动特遣队Nu-7正面迎战高危异常实体的重装压制、弱点试探与绝境求生战术记忆，面对未知诡异魂兽从容不迫。"},{"名称":"SCP-714·疲惫防侵蚀翡翠玉戒","品阶":"红","出处":"SCP基金会","类别":"法宝","落点":"精神力","说明":"看似寻常的温润绿玉指环，一旦套上手指即撑开极强的精神防波堤，大幅抵御高阶精神控制、灵魂魅惑与剧毒侵蚀，摘下即恢复精力。"},{"名称":"亚伯·远古不灭战神气血精粹","品阶":"红","出处":"SCP基金会","类别":"血脉精粹","落点":"武魂","说明":"剥离嗜杀狂躁的远古冷兵器战士纯粹气血晶髓，炼化后精通百兵握持发力并大幅强化体魄硬抗力，虚握魂力可凝黑曜石短刃。"},{"名称":"老天师·金光咒与五雷正法","品阶":"红","出处":"一人之下","类别":"功法","落点":"功法","说明":"龙虎山天师府性命双修镇山绝学，外运金光护体化鞭化刃坚不可摧，内激绛宫心火与肾水相合轰出至刚阳五雷或阴五雷。"},{"名称":"双全手·红蓝双色性命气劲","品阶":"红","出处":"一人之下","类别":"功法","落点":"精神力","说明":"端木瑛所悟性命双修奇技，红手温润接续断骨残肢、修复经脉创伤，蓝手凝练精神力抚平识海暗伤并洞察谎言。"},{"名称":"逆生三重·三一门炼精化炁诀","品阶":"红","出处":"一人之下","类别":"功法","落点":"生效状态","说明":"大盈仙人左若童毕生心血，逆炼血肉骨骼短暂化作洁白纯粹先天炁态，开启期间速度力量飙升且寻常刀剑创口转瞬炁化弥合。"},{"名称":"古筝行动·飞刃纳米切丝图谱","品阶":"红","出处":"三体","类别":"秘卷图纸","落点":"辅助职业","说明":"巴拿马运河布设超高强度极细分子切割丝网的工程图谱，折算斗罗顶级隐形切金暗器丝阵，提前拉网可悄无声息切裂重甲兽群。"},{"名称":"智子盲区·量子思维屏蔽室印","品阶":"红","出处":"三体","类别":"法宝","落点":"领域","说明":"掩体纪元研发的反窥探电磁迷雾场核心，激活后撑开十米绝对隔绝领域，屏蔽外界高一阶以内的精神探测、声波监听与气机锁定。"},{"名称":"云天明·三个童话隐喻推演忆","品阶":"红","出处":"三体","类别":"修行记忆","落点":"精神力","说明":"在严密监视下将深奥天机编织进双层隐喻童话的奇思妙想与识海算力，大幅提升加密传讯、阵纹破译与自创魂技推演悟性。"},{"名称":"曲率驱动·光速航迹身法秘卷","品阶":"红","出处":"三体","类别":"功法","落点":"功法","说明":"借鉴曲率引擎抹平身后空间张力原理折算的极速直线遁法，爆发时身后留下一道微弱折光残痕，瞬息冲出重围百丈之遥。"},{"名称":"雾雨魔理沙·极限火花八卦炉","品阶":"红","出处":"东方Project","类别":"法宝","落点":"行囊","说明":"香霖堂绯色金属炼制的掌心迷你八卦炉，平时煮水熬药控温极准，倾注大半魂力则轰出粗壮璀璨的魔炮虹光正面碾碎防线。"},{"名称":"蕾米莉亚·冈格尼尔必中红枪","品阶":"红","出处":"东方Project","类别":"器物","落点":"行囊","说明":"红魔馆之主凝结夜雾与血气的猩红投枪，掷出后自带因果锁定气机，同阶敏攻系极难纯靠闪避脱开，贯胸破罡势不可挡。"},{"名称":"蓬莱药剂师·永琳秘炼绀珠药","品阶":"红","出处":"东方Project","类别":"丹药饮食","落点":"生效状态","说明":"月之头脑八意永琳改良的无轮回副作用保命宝药，服下后预存一道预知避死灵光，受致命重击刹那回溯自身状态至三息前。"},{"名称":"W迷失驱动器·疾风王牌记忆体","品阶":"红","出处":"假面骑士","类别":"器物","落点":"行囊","说明":"风都硬汉侦探传承的黑白绿记忆体腰带，插入激活后风属性轻灵身法与近身格斗爆发完美合一，细数罪恶后打出旋风破防拳踢。"},{"名称":"Build天才满装瓶·战兔蓝图","品阶":"红","出处":"假面骑士","类别":"秘卷图纸","落点":"辅助职业","说明":"桐生战兔凝聚六十种元素生物特性的满装瓶提纯与装甲拼装图谱，极大启发多属性魂导器模块化组合及双属性斗铠设计。"},{"名称":"龙骑·无双龙契约降临卡","品阶":"红","出处":"假面骑士","类别":"奇物","落点":"魂环","说明":"镜世界赤红机械巨龙契约晶卡，瓶颈期可吸收化作高配火龙属性魂环并习得升龙突破踢，非瓶颈则提升既有魂环年限。"},{"名称":"梅花十三·双刀流青凤剑谱","品阶":"红","出处":"刺客伍六七","类别":"功法","落点":"功法","说明":"梅花山庄与暗影青凤传授的凌厉双刀暗杀术，辫尾藏刃与双短刀交错绞杀浑然天成，极擅破除强攻系招式旧力已尽的空档。"},{"名称":"黑玄冰刃·玄武寒毒诅咒刺剑","品阶":"红","出处":"刺客伍六七","类别":"器物","落点":"行囊","说明":"暗影刺客制式幽黑棱刺，刺破敌方护体罡气后注入一股阴冷玄冰寒劲，令目标伤口结霜僵麻、魂力运转滞缓三成。"},{"名称":"斯坦国王子·高能激光浮游炮核","品阶":"红","出处":"刺客伍六七","类别":"器物","落点":"魂骨","说明":"科技国度浓缩的四枚菱形悬浮魂导炮翼，折算融合为外附肩背魂骨或高阶浮游魂导器，随眼神锁定齐射高热贯穿光束。"},{"名称":"天空之翼·风神眷属圣琴弓","品阶":"红","出处":"原神","类别":"器物","落点":"行囊","说明":"风龙特瓦林祝福的竖琴长弓，弦音清越如歌，魂力化箭射出时伴随小范围真空风刃爆裂，大幅提高远程暴击率。"},{"名称":"绝缘之旗印·圣遗物四件匣","品阶":"红","出处":"原神","类别":"法宝","落点":"生效状态","说明":"鸣神大社秘藏的雷纹圣遗物套组，化作隐形灵韵加持，提升两成魂力冥想回转效率并将回气速度转化为大招爆发增幅。"},{"名称":"神里流·霰步霜灭剑传","品阶":"红","出处":"原神","类别":"功法","落点":"功法","说明":"白鹭公主清雅迅捷的冰华居合剑术，化入寒霜贴水潜行疾进，跃出瞬间附着冰魄挥出层叠切割的霜灭剑旋。"},{"名称":"飞渡浮舟·苇名秘传剑谱","品阶":"红","出处":"只狼","类别":"功法","落点":"功法","说明":"异邦传至苇名的流水剑舞秘籍，身如浮舟乘浪连绵斜斩，步法灵动难测，专破重型器武魂的笨重间隙。"},{"名称":"巴流·雷电奉还心法","品阶":"红","出处":"只狼","类别":"功法","落点":"天赋能力","说明":"巴之一族秘传腾空引雷法门，凌空承接敌方雷属性魂技后于落地前顺势劈还，大幅减伤并令敌陷入雷麻。"},{"名称":"源之水·京城水生灵液","品阶":"红","出处":"只狼","类别":"天材地宝","落点":"魂骨","说明":"源之宫提纯的无瑕灵泉，洗礼骨骼可大幅增强水属性亲和与骨骼柔韧度，折算提升既有躯干或四肢魂骨年限。"},{"名称":"斯派修姆光线·十字聚能秘诀","品阶":"红","出处":"奥特曼","类别":"功法","落点":"功法","说明":"初代传承的经典十字手刀光线发力法门，双臂交叉令阴阳正负魂力急速对冲压缩，射出一道贯穿力惊人的炽白破邪光束。"},{"名称":"八分光轮·光之切割圆环诀","品阶":"红","出处":"奥特曼","类别":"功法","落点":"功法","说明":"将高度凝练的魂力塑形为高速旋转锯齿光轮掷出的自创魂技，锋利无匹专切硬壳重甲，亦可手持充当光盾旋刃格斗。"},{"名称":"雷欧·宇宙拳法飞踢战忆","品阶":"红","出处":"奥特曼","类别":"修行记忆","落点":"功法","说明":"狮子座格斗王在严酷吉普车特训中磨砺出的纯体术宗师战忆，不依赖华丽光线，仅凭双拳投技与雷欧飞踢便可越阶肉搏。"},{"名称":"等离子火花塔·微缩光之精粹","品阶":"红","出处":"奥特曼","类别":"血脉精粹","落点":"魂力等级","说明":"人工太阳温和过滤的一缕翡翠金光粒子，洗礼全身细胞赋予强韧光之亲和体魄，并直接提升一至二级当前魂力等级。"},{"名称":"涤罪七雷·鸣雷见太刀","品阶":"红","出处":"崩坏3","类别":"器物","落点":"行囊","说明":"裁决之键太刀形态，紫电缠绕刀身，斩击附带麻痹破盾雷鸣，面对武魂真身或巨型魂兽时更能激发克制穿透雷芒。"},{"名称":"犹大的誓约·缚魔圣枪十字架","品阶":"红","出处":"崩坏3","类别":"法宝","落点":"行囊","说明":"约束之键微缩魂导金十字架，重重顿地展开后射出十三道光之锁链与光矛，压制方圆十米内同阶对手三成魂力外放。"},{"名称":"符华·寸劲开天武道战忆","品阶":"红","出处":"崩坏3","类别":"修行记忆","落点":"功法","说明":"神州守护者数千年千锤百炼的寸拳发力记忆，方寸之间将全身魂力拧成一股螺旋暗劲轰出，隔甲震碎内层防御。"},{"名称":"镜流·昙华生灭转魄剑忆","品阶":"红","出处":"崩坏：星穹铁道","类别":"修行记忆","落点":"功法","说明":"罗浮前代剑首超越形骸的冰魄剑意记忆，摘下黑纱进入转魄态后剑气化作凛冽朔月寒光，且不堕魔阴身。"},{"名称":"万识囊·博识学会思维奇物","品阶":"红","出处":"崩坏：星穹铁道","类别":"奇物","落点":"精神力","说明":"收纳无数学派灵光一闪的丝绒奇袋，贴近眉心吸收可大幅拓展识海记忆容量、拔升精神力修为并加快功法参悟。"},{"名称":"丰饶灵露·建木生机甘霖","品阶":"红","出处":"崩坏：星穹铁道","类别":"丹药饮食","落点":"生效状态","说明":"剥离长生孽障的一滴建木金色甘露，服下后洗髓伐毛、修复陈年经脉暗伤，并赋予持续三日的旺盛气血再生状态。"},{"名称":"毁灭星核·封印态微缩裂界核","品阶":"红","出处":"崩坏：星穹铁道","类别":"天材地宝","落点":"魂环","说明":"由系统层层铅封净化的微缩金芒星核碎片，在十级瓶颈期可凝为极具爆发破坏力的顶配年限魂环，非瓶颈则壮大全部魂环。"},{"名称":"昆恩法印·护体金钟秘诀","品阶":"红","出处":"巫师3","类别":"功法","落点":"功法","说明":"猎魔人保命第一法印，单手结印瞬发一层明黄魂力护盾，可完整抵消一次同阶强攻魂技并在碎裂时弹开贴身之敌。"},{"名称":"青草试炼·突变强化秘药","品阶":"红","出处":"巫师3","类别":"丹药饮食","落点":"武魂","说明":"凯尔莫罕改良无致死风险的突变灵药，淬炼全身神经反射、动态视力与抗毒体质，并小幅激发武魂潜在变异度。"},{"名称":"狮鹫学派全套铸甲秘卷","品阶":"红","出处":"巫师3","类别":"秘卷图纸","落点":"辅助职业","说明":"宗师级狮鹫猎魔人轻重复合甲铸造图卷，能够显著增幅魂力导流与法印护体效率，斗3斗4可完美化入斗铠设计。"},{"名称":"天彗龙赫翼·喷射龙气翼骨","品阶":"红","出处":"怪物猎人","类别":"天材地宝","落点":"魂骨","说明":"银翼凶星的喷射翼骨精华，折算融合为极速外附双翼魂骨，注入魂力喷发赤红气焰，具备恐怖的高空直线突袭速度。"},{"名称":"翔虫笼·铁虫丝技御空匣","品阶":"红","出处":"怪物猎人","类别":"奇物","落点":"行囊","说明":"炎火村驯养的两只灵性青光翔虫，吐出坚韧魂力丝线助持有者半空急停受身、飞檐走壁或捆绑发力施展重击。"},{"名称":"大剑·真蓄力斩发力战忆","品阶":"红","出处":"怪物猎人","类别":"修行记忆","落点":"功法","说明":"苍蓝星千百次铁山靠顶撞与三段蓄力重劈的肌肉记忆，铁山靠硬扛重击不退半步，真蓄力一刀劈出跨小阶破甲重创。"},{"名称":"不动衣装·猎人霸体披风","品阶":"红","出处":"怪物猎人","类别":"器物","落点":"行囊","说明":"古龙厚皮缝制的灰黑短披风，披上激活二十息内获得沉稳霸体，无视同阶音浪咆哮、风压震退并削减三成所受伤害。"},{"名称":"守护者之盾·折叠反击圆盾","品阶":"红","出处":"战神","类别":"器物","落点":"行囊","说明":"菲留下的左腕折叠圆盾，平时贴腕轻若无物，遇袭瞬息弹开挡下近战重击或反射飞行魂技弹丸。"},{"名称":"赫尔墨斯之靴·疾风胫骨","品阶":"红","出处":"战神","类别":"器物","落点":"魂骨","说明":"蕴藏神使疾风神韵的金翼战靴，折算融合为高年限风属性腿部魂骨，爆发冲刺时足生金芒甚至可短暂踏墙疾奔。"},{"名称":"密米尔智慧洗礼·北欧秘识","品阶":"红","出处":"战神","类别":"修行记忆","落点":"精神力","说明":"九界最博学智者的双眸灵识印记，融合后大幅拓展精神探测细腻度，看破古遗迹机关谜题与敌方魂技罩门。"},{"名称":"阿特柔斯·洛基巨人变形血髓","品阶":"红","出处":"战神","类别":"血脉精粹","落点":"天赋能力","说明":"约顿海姆巨人与神族混血的灵动源质，赋予倾听魂兽心声情绪的语言亲和天赋，危急时可短暂拟态化作巨狼或巨熊冲锋。"},{"名称":"禁军卫队·万年太阳守望战忆","品阶":"红","出处":"战锤40K","类别":"修行记忆","落点":"功法","说明":"泰拉皇宫禁军卫士将动力长戟枪术与远射完美结合的孤傲武艺记忆，一人成军，枪出如金龙摆尾密不透风。"},{"名称":"铁光环·星际战士力场护盾徽","品阶":"红","出处":"战锤40K","类别":"法宝","落点":"行囊","说明":"战团连长肩头佩戴的齿状金辉光环徽记，遭遇重火力或强攻魂技命中刹那迸发折射偏转力场，硬生生卸去五成致命冲击。"},{"名称":"机械神教·欧姆尼赛亚机魂秘典","品阶":"红","出处":"战锤40K","类别":"秘卷图纸","落点":"辅助职业","说明":"火星大贤者安抚器物灵性、排除机械故障的红袍秘卷，无需血肉苦弱机械改造，即可令手中魂导器与有灵金属发挥一成二超常出力。"},{"名称":"圣吉列斯·大天使白翼血精粹","品阶":"红","出处":"战锤40K","类别":"血脉精粹","落点":"魂骨","说明":"第九军团原体圣洁优雅的一滴纯化精血，剔除黑怒血渴诅咒后融合为洁白外附天使羽翼魂骨，凌空俯冲神圣凛然。"},{"名称":"玛恩纳·未照耀的荣光金剑气","品阶":"红","出处":"明日方舟","类别":"修行记忆","落点":"功法","说明":"卡西米尔无冕骑士平日敛锋翻书、拔剑即耀如烈日的骑士战忆，日常蓄养锋芒，一旦拔剑则掀起辉煌金光剑浪横扫群敌。"},{"名称":"银灰·真银斩破隐剑意录","品阶":"红","出处":"明日方舟","类别":"功法","落点":"功法","说明":"谢拉格喀兰贸易之主凌厉无匹的远近兼修霜银剑罡，舍弃部分护体防御，挥出大范围半月形寒霜剑气并强制照破潜行隐身。"},{"名称":"罗德岛精二晋升源石徽章","品阶":"红","出处":"明日方舟","类别":"天材地宝","落点":"魂力等级","说明":"镌刻精英干员纹章的无害化精纯能量徽记，炼化后全方位打通周天经脉阻滞，直接提升一至二级当前魂力修为。"},{"名称":"爱国者·温迪戈不屈血脉髓","品阶":"红","出处":"明日方舟","类别":"血脉精粹","落点":"魂环","说明":"最后一位纯血温迪戈如铁塔屹立不倒的气血骨髓晶核，瓶颈期可凝作重岳般强攻防御双增魂环，平日吸收大幅提升魂环年限。"},{"名称":"苦情巨树·转世续缘同心叶","品阶":"红","出处":"狐妖小红娘","类别":"天材地宝","落点":"其他","说明":"涂山苦情树飘落的一枚粉金灵叶，可与一名生死挚友或伴侣分执半叶，百里内互相感知安危并能跨距分担一次重创伤害。"},{"名称":"涂山雅雅·无尽酒壶绝对零度","品阶":"红","出处":"狐妖小红娘","类别":"法宝","落点":"行囊","说明":"刻有大大的酒字冰蓝宝壶，痛饮壶中灵酒后周身寒气暴涨两成五，拔塞倾倒更可喷涌冻结方圆十米的凛冽寒潮。"},{"名称":"傲来国三少·定海一棒残影","品阶":"红","出处":"狐妖小红娘","类别":"修行记忆","落点":"功法","说明":"圈外画圈金猿跨越天际一棒的霸道棍意残影，参悟后习得重钧镇岳棍法与画地成圈护身罡界，专克域外深渊侵蚀。"},{"名称":"水寒剑·高渐离易水寒冰诀","品阶":"红","出处":"秦时明月","类别":"器物","落点":"功法","说明":"徐夫子精铸的风胡子剑谱第七名剑含配套易水寒剑谱，剑锋所过水汽瞬凝成冰，挥洒间漫天冰凌封锁退路。"},{"名称":"凌虚剑·张良太公兵法剑意","品阶":"红","出处":"秦时明月","类别":"修行记忆","落点":"功法","说明":"小圣贤庄三当家空灵儒雅的借力御风剑道与全局谋略眼界，以柔克刚四两拨千斤，团战指挥调度如弈棋般算无遗策。"},{"名称":"和氏璧·千古传国温养玉髓","品阶":"红","出处":"秦时明月","类别":"天材地宝","落点":"魂力等级","说明":"蕴藏九州山川灵秀的温润古璧玉髓，盘膝炼化其浑厚瑞气可洗练浑身经脉杂质，直接提升一至二级当前魂力修为。"},{"名称":"风息·豪夺灵质无害化精粹","品阶":"红","出处":"罗小黑战记","类别":"血脉精粹","落点":"天赋能力","说明":"离岛木风妖精提纯去恶的风系操控精粹，赋予临时借用周遭自然风木灵气增幅自身魂技的天赋，御风控叶潇洒凌厉。"},{"名称":"哪吒·火莲混天绫御火法宝","品阶":"红","出处":"罗小黑战记","类别":"法宝","落点":"行囊","说明":"总穿T恤丸子头的传说仙人随手借出的一截赤红混天绫副件，注入魂力迎风化作数丈火龙缠缚强敌并灼穿同阶冰盾。"},{"名称":"妖灵会馆·空间传送门阵图","品阶":"红","出处":"罗小黑战记","类别":"秘卷图纸","落点":"辅助职业","说明":"会馆分部间构建定点双向短距空间门扉的灵纹阵法图谱，高阶魂导师或阵师参悟后可在两处安全据点间架设便捷通行门。"},{"名称":"亵渎圣剑·掠夺火焰大剑","品阶":"红","出处":"艾尔登法环","类别":"器物","落点":"行囊","说明":"拉卡德追忆凝铸的赤金重剑，重劈可掀起一道贴地奔涌的熔岩火浪，击溃敌方防御时汲取少许生命力反哺自身。"},{"名称":"腐败翼剑徽章","品阶":"红","出处":"艾尔登法环","类别":"法宝","落点":"行囊","说明":"镌刻义手剑士英姿的纯金护符，佩于腰间时近战连击越快，后续魂力斩击锋芒越盛，最高叠至两成增幅。"},{"名称":"仿身泪滴·灵体骨灰匣","品阶":"红","出处":"艾尔登法环","类别":"奇物","落点":"其他","说明":"永恒之城银白秘匣，分出一成自身气血与三成魂力可唤出一具沉默水银幻影协同作战，具备本体基础武艺。"},{"名称":"亚索·疾风剑豪御风战忆","品阶":"红","出处":"英雄联盟","类别":"修行记忆","落点":"功法","说明":"长路漫漫唯剑作伴的御风剑术记忆，习得斩钢闪旋风烈斩与立起阻挡飞行暗器魂技的风之障壁，踏前斩飘逸灵动。"},{"名称":"三相之力·全能武道圣徽","品阶":"红","出处":"英雄联盟","类别":"器物","落点":"生效状态","说明":"耀光、净蚀与狂热三剑合一的黄金徽章，化作恒定加持，每次施展魂技后的下一记普通平砍将附带额外耀光破罡重击。"},{"名称":"守护天使·复活羽翼胸甲","品阶":"红","出处":"英雄联盟","类别":"器物","落点":"行囊","说明":"镌刻白银羽翼的精巧护心内甲，遭遇致命重创倒下时金光裹身凝滞四息，随后回复四成气血与三成魂力重新起身。"},{"名称":"李青·盲僧神龙摆尾武道忆","品阶":"红","出处":"英雄联盟","类别":"修行记忆","落点":"功法","说明":"艾欧尼亚苦行武僧听声辨位、天音波回音击突进与神龙摆尾一脚踢飞强敌撞散后排的宗师拳腿战忆，连招行云流水。"},{"名称":"葬送之刃·格曼陨铁镰曲刀","品阶":"红","出处":"血源诅咒","类别":"器物","落点":"行囊","说明":"天外陨铁锻打的机括变形兵刃，瞬息在轻捷曲刀与夺命长柄战镰间切换，闪避后反手挥斩额外迅猛凌厉。"},{"名称":"千景·该隐赫斯特血质刀","品阶":"红","出处":"血源诅咒","类别":"器物","落点":"武魂","说明":"饮血开锋的异国太刀，可作器武魂淬炼底蕴或随身佩刀，纳刀入鞘裹上一层自身精血后，拔刀斩击附带强烈破罡蚀血劲。"},{"名称":"老猎人骨头·加速瞬步骨","品阶":"红","出处":"血源诅咒","类别":"天材地宝","落点":"魂骨","说明":"掌握加速秘术的古猎人遗骨，折算融合为高敏属性腿部魂骨，催动时身形化作灰白残雾贴地瞬移，难觅踪迹。"},{"名称":"卡尔符文·顺时针变形印","品阶":"红","出处":"血源诅咒","类别":"法宝","落点":"生效状态","说明":"拜尔金沃斯铭刻于意识深处的无声秘印，恒定提升自身一成五气血饱满度与抗失血韧性，无需外显佩戴。"},{"名称":"马洛里安3516·强尼手炮","品阶":"红","出处":"赛博朋克2077","类别":"器物","落点":"行囊","说明":"银手定制重型反器材手枪，折算顶级定装魂导手炮，远射具备穿墙贯甲威力，近身甩枪更可喷出烈焰冲击波。"},{"名称":"克伦齐科夫·神经闪避突触","品阶":"红","出处":"赛博朋克2077","类别":"奇物","落点":"生效状态","说明":"生物化改良的神经反射增幅结晶，在侧滑闪避或格挡刹那自动触发两息子弹时间般的超清动态视觉，从容反击破绽。"},{"名称":"黑墙残响·越界协议秘卷","品阶":"红","出处":"赛博朋克2077","类别":"秘卷图纸","落点":"领域","说明":"旧网深渊一缕数据封锁法则折算的精神干扰领域，展开后令周遭魂导器、机甲核心及敌方精神锁定短暂乱码哑火。"},{"名称":"许褚·虎痴火锤狂战记忆","品阶":"红","出处":"镇魂街","类别":"修行记忆","落点":"功法","说明":"虎痴裸衣斗马超的狂猛重锤战忆，大开大合的烈火流星锤路数沉猛霸道，与昊天锤等重型强攻器武魂相性极佳。"},{"名称":"典韦·古之恶来双戟精血","品阶":"红","出处":"镇魂街","类别":"血脉精粹","落点":"武魂","说明":"帐下壮士有典君的悍勇虎贲精血，炼化后双臂膂力暴涨、筋骨坚若精铁，徒手投掷双戟或重物具备惊人贯穿力。"},{"名称":"皇甫龙斗·神武灵天罡龙棋谱","品阶":"红","出处":"镇魂街","类别":"秘卷图纸","落点":"领域","说明":"前代最强镇魂将统御全局的星象龙棋阵域图谱，参悟后可展开威严肃杀的龙威棋盘领域，压制阵中对手两成魂力运转。"},{"名称":"芦花古楼·风花雪月四圣灵果","品阶":"红","出处":"镇魂街","类别":"天材地宝","落点":"魂力等级","说明":"四大圣兽守护灵气孕育的奇异四色灵果，服食炼化后调理四象经脉并直接提升一至二级当前魂力修为。"},{"名称":"湛蓝玫瑰·双管破魔左轮","品阶":"红","出处":"鬼泣","类别":"器物","落点":"行囊","说明":"尼禄特制上下双管重型左轮，折算高阶定装魂导手枪，注入魂力蓄力后双弹齐发，一击贯穿破甲、二击体内轰爆。"},{"名称":"贝奥武夫·光耀笼手战靴","品阶":"红","出处":"鬼泣","类别":"器物","落点":"魂骨","说明":"凝聚凌厉圣光魔力的重型拳套与胫甲，可折算融合为光属性手臂或腿部魂骨，蓄力升龙拳与流星坠踢势若奔雷。"},{"名称":"皇家护卫·一帧无伤卸力诀","品阶":"红","出处":"鬼泣","类别":"功法","落点":"功法","说明":"但丁招牌的至高格挡技巧，在攻击及身毫厘之间凝聚全身魂力完美截停冲击并蓄成怒气，攒满后一掌全数奉还。"},{"名称":"奇衡三·脉冲机关阵法总图","品阶":"红","出处":"魁拔","类别":"秘卷图纸","落点":"辅助职业","说明":"魁拔军师奇衡三推演的催眠谐脉钟与连环脉冲地阵图谱，利用声波频率共振瓦解重甲防御，极利魂导声波炮与阵盘研发。"},{"名称":"迷麟·初代魁拔不屈战忆","品阶":"红","出处":"魁拔","类别":"修行记忆","落点":"精神力","说明":"灵山军统帅在绝境战火中守护同伴的温暖而磅礴的精神战忆，大幅淬炼识海韧性与领袖感召力，逆风局全队士气高昂。"},{"名称":"天神朴心女神·神圣光势源晶","品阶":"红","出处":"魁拔","类别":"血脉精粹","落点":"天赋能力","说明":"天界纯净无私的一缕温和光势晶源，融入自身赋予秩序净化天赋，对混沌狂暴魂兽与邪魔虎鲸等邪戾气息有显著压制。"},{"名称":"毁灭之锤·元素共鸣战锤","品阶":"红","出处":"魔兽世界","类别":"器物","落点":"行囊","说明":"德拉诺熔岩锻造的传奇霜狼战锤，重砸地面可引动风火雷土四元素震荡回响，极契合强攻系锤类魂师施展乱披风锤法。"},{"名称":"伊利丹·恶魔猎手邪能战忆","品阶":"红","出处":"魔兽世界","类别":"修行记忆","落点":"天赋能力","说明":"万载囚禁淬炼出的幽灵视觉与凌空双刃突袭战忆，闭目亦能凭魂力轮廓洞察百米内一切伪装潜行之敌。"},{"名称":"圣疗术·白银之手神圣秘典","品阶":"红","出处":"魔兽世界","类别":"功法","落点":"功法","说明":"圣骑士虔诚祈光秘法，危急时刻倾注自身当前剩余魂力化作一道温暖圣光，瞬间治愈自身或一名同伴的大半重伤。"},{"名称":"哈维尔戒指·重岩负重戒","品阶":"红","出处":"黑暗之魂","类别":"器物","落点":"行囊","说明":"坚岩主教麾下重装战士指环，戴上后大幅提升腰背承重上限与下盘稳固度，穿戴重型魂导装甲或斗铠依旧矫健如飞。"},{"名称":"宠爱戒指·真金庇佑环","品阶":"红","出处":"黑暗之魂","类别":"法宝","落点":"生效状态","说明":"象征女神偏爱的灿金指环，戴定后全方位提升约一成气血上限、体能耐力与魂力运转厚度，温润持久。"},{"名称":"卡萨斯烽火·咒术秘典","品阶":"红","出处":"黑暗之魂","类别":"秘卷图纸","落点":"功法","说明":"沙国剑士流传的内燃咒术火卷，以内火催激血脉，攻势不绝则周身热流愈炽，连续命中使魂技杀伤节节攀升。"},{"名称":"古龙顶·岩石古龙血脉精粹","品阶":"红","出处":"黑暗之魂","类别":"血脉精粹","落点":"武魂","说明":"古龙之顶冥想流传的不朽石鳞精血，炼化后令皮膜骨骼兼具磐岩厚重度与耐火抗性，显著夯实防御系与龙兽武魂根基。"},{"名称":"铜头铁臂·金刚体术","品阶":"红","出处":"黑神话：悟空","类别":"功法","落点":"功法","说明":"转瞬化石凝金的防御奇术，抓准敌方攻击刹那催动可弹开同阶近战魂技并震麻对手，反守为攻。"},{"名称":"辟火罩·离火护身鉴","品阶":"红","出处":"黑神话：悟空","类别":"法宝","落点":"行囊","说明":"黑风山秘传护法金罩，激活后撑开赤霞护盾，显著削减同阶火焰魂技灼烧并在罩内缓缓回补少许魂力。"},{"名称":"九转还魂丹（戌狗秘炼）","品阶":"红","出处":"黑神话：悟空","类别":"丹药饮食","落点":"生效状态","说明":"六丁神火炉秘炼宝丹，含服后铸就一道护命药力，濒临重创昏厥时瞬间回涌五成气血与魂力。"},{"名称":"SCP-500·万能灵药红胶囊","品阶":"金","出处":"SCP基金会","类别":"丹药饮食","落点":"行囊","说明":"白塑小瓶内装的两粒传奇深红胶囊，单粒口服一个时辰内彻底治愈当前一切非神罚奇毒、武魂暗伤、经脉淤塞与沉疴顽疾。"},{"名称":"SCP-914·精加工发条升华枢","品阶":"金","出处":"SCP基金会","类别":"法宝","落点":"辅助职业","说明":"浓缩齿轮转换精华的铜制精加工罗盘，每月可将一件投入的普通药剂、金属或魂导器安全提纯升华半个小品阶，辅助锻造神物。"},{"名称":"通天箓·凌空画符真解","品阶":"金","出处":"一人之下","类别":"功法","落点":"功法","说明":"郑子布所创八奇技符箓绝学，省却设坛朱砂黄纸，以魂力凝于指尖凌空疾书五雷符、护身符、流光符瞬发轰敌，潇洒迅捷。"},{"名称":"神机百炼·马仙洪炼器总纲","品阶":"金","出处":"一人之下","类别":"秘卷图纸","落点":"辅助职业","说明":"八奇技炼器巅峰法门，三秒完成材料御物提纯、数日内即可炼成高阶法器魂导器与自律护卫机偶，将辅助锻造与魂导推至神乎其技。"},{"名称":"六库仙贼·圣人盗生机秘传","品阶":"金","出处":"一人之下","类别":"功法","落点":"天赋能力","说明":"巴伦所修八奇技完美消化呼吸体系，大幅强化六腑吸收效率，食寻常兽肉灵果即可高效化为精纯气血与魂力，并彻底敛去全身气息。"},{"名称":"罗辑·黑暗森林执剑人威慑忆","品阶":"金","出处":"三体","类别":"修行记忆","落点":"精神力","说明":"面壁者五十四载独对白墙凝练出的恐怖执剑人冷峻精神威慑，目光如渊锁定强敌时大幅压迫其心神胆气，看穿一切虚张声势。"},{"名称":"章北海·自然选择冷澈心智忆","品阶":"金","出处":"三体","类别":"修行记忆","落点":"精神力","说明":"星舰统帅深藏心底数十年连智子都未曾窥破的绝对理智与心防壁垒，识海稳若冰川，免疫同阶读心窥探、魅惑与恐惧动摇。"},{"名称":"楼观剑与白楼剑·幽冥双刃","品阶":"金","出处":"东方Project","类别":"器物","落点":"武魂","说明":"白玉楼魂魄妖梦执掌的长短双刀投影，折算顶级双刀器武魂进化源或佩刀，长剑瞬斩十丈破甲、短刀斩断迷惘心魔与幻象。"},{"名称":"博丽灵梦·梦想天生无想诀","品阶":"金","出处":"东方Project","类别":"功法","落点":"功法","说明":"幻想乡巫女放空杂念融入自然韵律的至高身法心诀，大成后开启数息无想飘浮态，轻灵避开同阶锁定气机并散射七彩退魔灵弹。"},{"名称":"甲斗·Hyper超越昆虫仪","品阶":"金","出处":"假面骑士","类别":"器物","落点":"魂骨","说明":"行天之道总司一切的赤金独角仙魂导甲核，折算极速外附装甲魂骨，开启升时化十息内身如光粒子穿梭雨滴间隙高速连击。"},{"名称":"创世驱动器·极狐九尾核心","品阶":"金","出处":"假面骑士","类别":"法宝","落点":"领域","说明":"浮世英寿纯白九尾狐推进带扣凝成的创世光域，展开白金狐火领域重构十米内掩体地形，并锁碎敌方袭来的非神级武器。"},{"名称":"品红帝骑驱动器·驾驭卡匣","品阶":"金","出处":"假面骑士","类别":"器物","落点":"行囊","说明":"路过骑士的品红魂导腰带与战术卡盒，注入魂力刷卡可施展幻影分身、隐身突袭或凌空次元踢，斗3斗4更可与斗铠完美叠穿。"},{"名称":"以气御剪·大保发廊百变神剪","品阶":"金","出处":"刺客伍六七","类别":"器物","落点":"行囊","说明":"锻体精钢打磨的寒光理发剪，注入魂力与精神力可拆作双刃凌空旋飞切割，轨迹刁钻神鬼莫测，合拢一剪更能夹断暗器飞矢。"},{"名称":"烂命华·潮流发型大全神功秘本","品阶":"金","出处":"刺客伍六七","类别":"秘卷图纸","落点":"功法","说明":"封皮印着杀马特发型、内页实为玄武国掌门级混元内功与聚气绝学总纲的线装奇书，参悟后魂力浑厚绵密且无招胜有招。"},{"名称":"护摩之杖·赤团无羁长枪","品阶":"金","出处":"原神","类别":"器物","落点":"行囊","说明":"往生堂秘传朱红柴火长杖枪，气血越是丰厚枪芒越炽，当自身气血低于半数时更会激发蝶引赤火，大幅飙升破防杀伤。"},{"名称":"苍古自由之誓·千风剑章","品阶":"金","出处":"原神","类别":"法宝","落点":"生效状态","说明":"流淌蒙德千风诗篇的湛蓝剑徽，连续命中触发抗争合奏状态，令自身与身边同伴出招攻速及魂技威力同步提升两成。"},{"名称":"纯水精灵·原始胎海纯露","品阶":"金","出处":"原神","类别":"血脉精粹","落点":"武魂","说明":"枫丹净除溶解隐患的纯粹水之本源灵露，融入武魂可大幅升华水与生命亲和，召唤灵动幻形水兽协同攻防。"},{"名称":"开门·黑不死斩断魂刃","品阶":"金","出处":"只狼","类别":"器物","落点":"行囊","说明":"漆黑古朴的另一振不死斩，蓄力横扫黑雾缭绕，可强行撕裂同阶护体魂力罩并震慑灵魂体与凶灵。"},{"名称":"龙胤之血·樱露精粹","品阶":"金","出处":"只狼","类别":"血脉精粹","落点":"天赋能力","说明":"净除龙咳隐患的一滴神圣樱露血珠，融入心脉获一次回生本能，遭重创倒地时可瞬间汲取周遭生机起身再战。"},{"名称":"赛罗·究极手镯等离子剑匣","品阶":"金","出处":"奥特曼","类别":"器物","落点":"行囊","说明":"光之国年轻最强战士的银蓝护腕，意念一动变形为锋锐等离子双头刀或飞镖，并存储一次抵消致命重击的镜子反射光罩。"},{"名称":"奥特之王·王者披风星纹印","品阶":"金","出处":"奥特曼","类别":"奇物","落点":"领域","说明":"神秘老人赤红披风的一道星辰守护印记，展开威严光辉领域，压制周遭凶兽邪魂暴戾之气并大幅减免同阶全元素与精神冲击。"},{"名称":"黑渊白花·创生凋零神之键","品阶":"金","出处":"崩坏3","类别":"法宝","落点":"行囊","说明":"第六神之键黑白双生骑枪，黑枪贯穿破甲腐蚀敌方生机，白花绽放则瞬间愈合自身或队友重度创伤，攻守兼备。"},{"名称":"太虚剑气·五蕴神篇总纲","品阶":"金","出处":"崩坏3","类别":"功法","落点":"精神力","说明":"赤鸢仙人所创止水无尘的修心剑诀，修心、形、意、魂、神五蕴，大幅澄明识海精神力，折枝草木皆可化凌厉剑气。"},{"名称":"凯文·业魔帕凡提冰霜血精","品阶":"金","出处":"崩坏3","类别":"血脉精粹","落点":"武魂","说明":"逐火之蛾最强战士融合帝王级寒冰基因的无害化血精，促使武魂向极致之冰方向蜕变，体表常绕冻裂兵刃的凛冽低温。"},{"名称":"萨姆·火萤四型格拉默战甲","品阶":"金","出处":"崩坏：星穹铁道","类别":"器物","落点":"魂骨","说明":"格拉默铁骑苍青烈焰装甲核心，折算成套融合躯干魂骨或高阶本命斗铠核心，开启完全燃烧态化作流萤火流星高速突击。"},{"名称":"鲁伯特帝国机械齿轮奇物","品阶":"金","出处":"崩坏：星穹铁道","类别":"奇物","落点":"辅助职业","说明":"抹去有机生命敌意的精密黄金运算齿轮，大幅拔升魂导器、机甲与暗器构造推演天赋，使手作器物威力增幅两成。"},{"名称":"丹恒·饮月苍龙濯世血脉滴","品阶":"金","出处":"崩坏：星穹铁道","类别":"血脉精粹","落点":"魂力等级","说明":"罗浮持明龙尊破开古海的一滴苍青龙血真髓，炼化后洗练周身大穴并直接跃升一至二级魂力修为，控水凝枪威仪凛然。"},{"名称":"湖女之剑·阿隆戴特圣银剑","品阶":"金","出处":"巫师3","类别":"器物","落点":"武魂","说明":"陶森特湖中仙女赐予五德俱全者的成长型圣银长剑，可作剑武魂进化媒或佩剑，无伤连斩十剑必发雷霆破防重击。"},{"名称":"杰洛特·白狼猎魔剑舞战忆","品阶":"金","出处":"巫师3","类别":"修行记忆","落点":"功法","说明":"利维亚白狼百年狩魔沉淀的回旋剑舞与弱点解剖战忆，领悟行云流水的拜年重劈与剑印衔接，以弱搏强游刃有余。"},{"名称":"镜子大师·暗影契约奇物","品阶":"金","出处":"巫师3","类别":"奇物","落点":"行囊","说明":"刚特·欧迪姆留下的无害化丰饶黑鞍与酒壶奇物套装，鞍具令坐骑或赶路耐力不竭，酒壶每日涌出温养魂力的佳酿。"},{"名称":"狄拉夫·高阶吸血鬼雾血精粹","品阶":"金","出处":"巫师3","类别":"血脉精粹","落点":"天赋能力","说明":"陶森特高阶血族纯净暗红本源，赋予化作浓稠黑红血雾闪避致命斩击的天赋本能，近战利爪挥击迅若鬼魅。"},{"名称":"太刀·气刃登龙居合秘传","品阶":"金","出处":"怪物猎人","类别":"功法","落点":"功法","说明":"猎人公会巅峰太刀武艺总纲，以见切看破积攒白黄红三层刃气，纳刀居合反击或腾空劈下气刃兜割，破防绝伦。"},{"名称":"灭尽龙再生棘·古龙血精粹","品阶":"金","出处":"怪物猎人","类别":"血脉精粹","落点":"天赋能力","说明":"古龙捕食者强横无匹的纯肉体再生精血，炼化后赋予越战越勇的刚猛体魄，进攻命中时加速自身皮骨伤势愈合。"},{"名称":"德罗普尼尔长矛·矮人神枪","品阶":"金","出处":"战神","类别":"法宝","落点":"行囊","说明":"矮人指环化作的无限增殖风属性神矛，投出钉入敌方护盾后猛击矛尾即可连环引爆烈风气浪，永无弹尽粮绝之虞。"},{"名称":"奎托斯·斯巴达之怒战忆","品阶":"金","出处":"战神","类别":"修行记忆","落点":"天赋能力","说明":"弑神者压抑怒火化为纯粹守护力量的战斗本能，开启怒意状态时震退周身强敌，徒手重拳每一击皆回补自身气血。"},{"名称":"阿斯塔特·十九道基因种子精粹","品阶":"金","出处":"战锤40K","类别":"血脉精粹","落点":"武魂","说明":"温和融入人体的第二心脏、博斯曼器官与骨骼陶钢化精粹，保持正常匀称外貌同时赋予远超常人的双心供血耐力与伤口秒凝体魄。"},{"名称":"STC标准建造模板·动力甲残卷","品阶":"金","出处":"战锤40K","类别":"秘卷图纸","落点":"辅助职业","说明":"黑暗科技时代遗留的星际战士动力背包与纤维肌束甲制造真本，对斗3斗4高阶斗铠与神级机甲设计具有跨时代宗师级助益。"},{"名称":"莱瓦汀·史尔特尔熔核巨剑","品阶":"金","出处":"明日方舟","类别":"器物","落点":"武魂","说明":"萨卡兹少女驭使的黄昏熔岩魔剑，折算极致之火重剑武魂进化源或随身魔剑，开启黄昏态挥出横扫前方的数道滔天熔火巨斩。"},{"名称":"陈晖洁·赤霄拔刀绝影剑谱","品阶":"金","出处":"明日方舟","类别":"功法","落点":"功法","说明":"龙门近卫局警司融合大炎古剑法的赤霄绝影十连斩，身化赤红残影瞬息穿梭敌阵连劈十刀，出剑期间自身处于无畏闪避态。"},{"名称":"阿戈尔深海猎人血脉源液","品阶":"金","出处":"明日方舟","类别":"血脉精粹","落点":"天赋能力","说明":"斯卡蒂与歌蕾蒂娅同源的无污染深海改造精粹，赋予深海巨兽般的恐怖肌肉力量、水下自由呼吸与极速伤口愈合体魄。"},{"名称":"虚空之泪·穿界破障灵眸核","品阶":"金","出处":"狐妖小红娘","类别":"法宝","落点":"精神力","说明":"至诚执念凝成的一滴澄澈眼球状灵晶，融入识海灵眸大幅升华精神力，目光凝聚可射出一道扭曲转移前方障碍的空间涟漪。"},{"名称":"涂山红红·绝缘之爪妖皇印","品阶":"金","出处":"狐妖小红娘","类别":"功法","落点":"魂骨","说明":"涂山大当家徒手硬接万千法宝与道法的双掌秘印，融合为特殊手掌魂骨或掌法天赋，覆上红光后可徒手抓散同阶元素魂技。"},{"名称":"鲨齿·鬼谷横剑折剑妖刃","品阶":"金","出处":"秦时明月","类别":"器物","落点":"行囊","说明":"卫庄佩带的名剑克星奇门锯齿剑，专锁敌方刀枪兵刃与器武魂锋刃，配合横贯八方霸烈剑气可强行绞崩同阶普通兵刃。"},{"名称":"非攻·墨家至尊百变机关匣","品阶":"金","出处":"秦时明月","类别":"器物","落点":"行囊","说明":"墨家历代巨子信物，注入魂力可在剑、盾、强弩、飞天滑翔翼与逆鲨钩等十种形态间瞬息机括变形，堪比全能成长型魂导神兵。"},{"名称":"阴阳家·六魂恐咒苍龙七宿印","品阶":"金","出处":"秦时明月","类别":"功法","落点":"精神力","说明":"阴阳家秘不外传的至高控气精神奇术正炼篇，凝结无形紫金气印打入敌身，每当目标强行催动大招魂力便引动内腑震痛反噬。"},{"名称":"无限大人·御金锁链天人战忆","品阶":"金","出处":"罗小黑战记","类别":"修行记忆","落点":"功法","说明":"最强人类执行者操纵金属如指臂延伸、踏空悬停的宗师战忆，领悟后可以魂力牵引周遭金属兵刃暗器化作流银锁链缚敌破阵。"},{"名称":"老君洞天·天明珠护界宝珠","品阶":"金","出处":"罗小黑战记","类别":"法宝","落点":"行囊","说明":"蓝溪镇老君阁镇守一方水土的温润璀璨宝珠投影，随身携之生机盎然、提升三成魂力恢复速率，祭出可撑开守护一方的清光结界。"},{"名称":"黑剑玛利喀斯·命定死卢恩","品阶":"金","出处":"艾尔登法环","类别":"法宝","落点":"天赋能力","说明":"封印一缕命定之死的黑红符印，融入自身攻击后附加黑焰蚀命效果，短时压低同阶目标一成气血上限与自愈力。"},{"名称":"女武神义手刀·水鸟乱舞忆","品阶":"金","出处":"艾尔登法环","类别":"修行记忆","落点":"功法","说明":"玛莲妮亚千锤百炼的凌空连斩剑忆，领悟后化作绝顶腾空疾斩自创魂技，剑网密不透风且命中可微吸气血。"},{"名称":"碎星拉塔恩·重力狮子战忆","品阶":"金","出处":"艾尔登法环","类别":"修行记忆","落点":"功法","说明":"最强半神将双曲大剑与紫黑重力磁力融为一体的豪迈战忆，咆哮间以魂力牵引近敌聚拢，腾空化作陨星重劈砸碎阵线。"},{"名称":"无尽之刃·暴击锋芒圣剑","品阶":"金","出处":"英雄联盟","类别":"器物","落点":"行囊","说明":"符文之地黄金阔剑，随身佩带或持握出击时，大幅提升物理与器武魂攻击命中要害的概率，且暴击破防伤害显著倍增。"},{"名称":"灭世者的死亡之帽·奥术冠","品阶":"金","出处":"英雄联盟","类别":"法宝","落点":"精神力","说明":"蕴含纯粹奥术增幅的紫红巫师软冠，化作识海虚冠温养本源，提升精神力修为并使元素与远程魂技威力整体增幅两成五。"},{"名称":"中娅沙漏·凝时金身圣器","品阶":"金","出处":"英雄联盟","类别":"法宝","落点":"行囊","说明":"流淌时光金砂的神秘沙漏，绝境激活瞬间将自身化作不可撼动的黄金雕像两息半，免疫同阶及高一小阶致命集火。"},{"名称":"路德维希圣剑·月光导引刃","品阶":"金","出处":"血源诅咒","类别":"器物","落点":"行囊","说明":"教会第一猎人的变形重剑，常态为银白阔剑，注入魂力变形后剑身流淌深邃星月光辉，斩出凌厉月光剑气。"},{"名称":"玛利亚女士·星辰钟塔剑忆","品阶":"金","出处":"血源诅咒","类别":"修行记忆","落点":"功法","说明":"星辰钟塔守护者优雅而凄烈的双刀变形剑忆，融汇快慢滑步与气血燃刃技巧，近身交锋如血火华尔兹般致命。"},{"名称":"螳螂刀·热能高频臂骨刃","品阶":"金","出处":"赛博朋克2077","类别":"器物","落点":"魂骨","说明":"隐匿于前臂骨骼内的赤红热能折叠双刃，折算火属性左右臂魂骨或近战斗铠件，弹刃扑跃突刺兼具极高破甲与攻速。"},{"名称":"光学迷彩·皮下折光魂导衣","品阶":"金","出处":"赛博朋克2077","类别":"法宝","落点":"天赋能力","说明":"弯折周身光线的微米级隐身贴肤层，激活后十息内视觉完全透明并大幅收敛热源与魂力涟漪，潜行背刺或脱战神技。"},{"名称":"项昆仑·霸王项羽破釜战忆","品阶":"金","出处":"镇魂街","类别":"修行记忆","落点":"功法","说明":"群英殿之首与西楚霸王傲视千军的破釜沉舟戟法战忆，身陷重围敌众我寡时气魄与重戟杀伤节节攀升，一往无前。"},{"名称":"于禁·忠魂解封血脉精粹","品阶":"金","出处":"镇魂街","类别":"血脉精粹","落点":"天赋能力","说明":"末将于禁愿为曹家世代赴死的赤诚英魂血精，融入自身大幅锤炼意志与器兽武魂品质，濒临绝境时激发一次决死十成爆发。"},{"名称":"叛逆之刃·斯巴达遗志大剑","品阶":"金","出处":"鬼泣","类别":"器物","落点":"行囊","说明":"骷髅护手重型魔剑，可激发持剑者体内潜藏血气与武魂潜力，施展疾速百万突刺与回旋投剑皆如臂使指。"},{"名称":"维吉尔·次元斩绝剑战忆","品阶":"金","出处":"鬼泣","类别":"修行记忆","落点":"功法","说明":"追求极致力量与居合神速的冷冽剑道记忆，领悟在收刀弹指间于敌周身布下数十道凌厉剑气的绝技自创魂技。"},{"名称":"斯巴达魔人血统精粹","品阶":"金","出处":"鬼泣","类别":"血脉精粹","落点":"武魂","说明":"传奇魔剑士温和纯化的一滴本源精血，赋予惊人皮肉愈合速度与雷火魔力亲和，促发武魂良性霸道蜕变。"},{"名称":"十二脉门全开·谐脉阵总纲","品阶":"金","出处":"魁拔","类别":"功法","落点":"功法","说明":"元泱界鼓荡周身脉门与天地空气高频共振的无上战技，将全身经脉窍穴次第贯通，挥掌推出层层肉眼可见的轰鸣空气脉炮。"},{"名称":"脉兽召唤·曲境共鸣灵核","品阶":"金","出处":"魁拔","类别":"法宝","落点":"领域","说明":"凝聚纯粹脉频能量的晶莹核心，展开高频共振脉流领域，在领域内可将自身外放魂力凝结成一尊巍峨战灵巨影协同重击。"},{"名称":"埃辛诺斯战刃·猎魔双月刃","品阶":"金","出处":"魔兽世界","类别":"器物","落点":"行囊","说明":"背叛者成名的翠绿邪火双弦月战刃，可分可合，双持疾风骤雨般撕裂护体罡气，并对空间裂缝气息极为敏锐。"},{"名称":"萨格拉斯之眼·奥术星魂核","品阶":"金","出处":"魔兽世界","类别":"法宝","落点":"魂环","说明":"蕴藏浩瀚奥术魔力潮汐的微缩绿宝石棱晶，瓶颈期可凝为高年限全属性增幅魂环，非瓶颈则作随身回魂法宝与魂环升华源。"},{"名称":"月光大剑·白龙希斯结晶刃","品阶":"金","出处":"黑暗之魂","类别":"器物","落点":"行囊","说明":"无鳞白龙魔力结晶铸就的翡翠月光巨剑，无需繁琐咒印，注入精神力与魂力即可挥出穿透物理盾甲的月光洪流。"},{"名称":"阿尔特留斯·狼骑士剑忆","品阶":"金","出处":"黑暗之魂","类别":"修行记忆","落点":"功法","说明":"深渊漫步者纵使左臂折断仍独战深渊的孤高剑忆，习得狂猛翻劈大剑技与不屈意志，抵御邪魂师堕落侵蚀。"},{"名称":"阳光之枪·葛温雷枪奇迹","品阶":"金","出处":"黑暗之魂","类别":"功法","落点":"功法","说明":"太阳王猎龙时代的黄金雷霆战技，凝魂力于掌心化作璀璨金雷长枪投掷，近距贴脸命中时爆发双倍破鳞雷威。"},{"名称":"定风珠（黄风岭灵蕴）","品阶":"金","出处":"黑神话：悟空","类别":"法宝","落点":"行囊","说明":"灵吉菩萨定风秘宝灵蕴凝珠，祭出可平息周遭狂风类魂技与领域乱流，并大幅减免同阶风属性及物理冲击。"},{"名称":"大圣毫毛·身外身真诀","品阶":"金","出处":"黑神话：悟空","类别":"功法","落点":"功法","说明":"拔毛化影的奇术真解，折算高阶分身自创魂技，消耗三成魂力凝出数道具备本体部分近战威力的灵猴幻身。"},{"名称":"芭蕉扇·太阴灵风宝扇","品阶":"金","出处":"黑神话：悟空","类别":"法宝","落点":"行囊","说明":"翠云山罗刹秘宝投影，挥扇卷起连绵阴风飓浪推拒强敌、压制凡火与兽火类魂技，按当前等效等级发挥威能。"},{"名称":"斯克兰顿现实稳定锚·微缩核","品阶":"彩","出处":"SCP基金会","类别":"法宝","落点":"领域","说明":"基金会镇压现实扭曲者的核心装置微缩晶球，展开十米休谟稳固领域，强行压制同阶空间传送、幻象篡改与诡异规则类魂技。"},{"名称":"炁体源流·先天一炁本源种","品阶":"彩","出处":"一人之下","类别":"功法","落点":"武魂","说明":"术之尽头八奇技之首，在丹田凝结先天一炁神种，大幅提纯魂力品质、包容万象属性并促发武魂返璞归真进化，续航绵长无匹。"},{"名称":"风后奇门·乱金柝奇门局印","品阶":"彩","出处":"一人之下","类别":"功法","落点":"领域","说明":"周圣所悟八奇技奇门真传，脚踏中宫随身拨转四盘展开奇门领域，在局内自如转换五行魂技方位并以乱金柝迟滞同阶对手刹那。"},{"名称":"水滴·强互作用力银芒梭宝","品阶":"彩","出处":"三体","类别":"法宝","落点":"行囊","说明":"绝对光滑镜面反射的水滴形微缩强互作用力梭宝，以精神力御使化作流光折角穿凿敌阵，同阶物理与元素护盾如纸糊般洞穿。"},{"名称":"八云紫·境界隙间折扇残印","品阶":"彩","出处":"东方Project","类别":"奇物","落点":"领域","说明":"妖怪贤者折扇留存的一缕空间境界印记，展开紫黑蝴蝶丝带隙间领域，可在领域内吞吐偏转敌方远程魂技并短距穿梭。"},{"名称":"十六夜咲夜·月计怀表残芯","品阶":"彩","出处":"东方Project","类别":"法宝","落点":"天赋能力","说明":"红魔馆女仆长银色怀表的一枚时之齿轮核心，融合后赋予刹那凝时天赋，激战中可令周身十米时空极其短暂凝滞一至两息。"},{"名称":"逢魔时王·金表盘时空魂核","品阶":"彩","出处":"假面骑士","类别":"法宝","落点":"武魂","说明":"至仁至善魔王表盘的一缕金色时空魂导印记，折算顶级时空器武魂进化源或本命斗铠主核，可短时凝滞周遭攻势并借历代骑士虚影合击。"},{"名称":"空我·亚玛达姆究极灵石","品阶":"彩","出处":"假面骑士","类别":"奇物","落点":"天赋能力","说明":"超古代临多战士腰间灵石本源，随心意切换全能炎、青龙敏、天马感、泰坦防四态战斗加成，修至高阶可短暂开启红目黑金升华态。"},{"名称":"魔刀千刃·碎刃重聚残片","品阶":"彩","出处":"刺客伍六七","类别":"器物","落点":"武魂","说明":"只攻不防的天下第一妖刀灵核，刀身由千片蓝紫碎刃凭魂力拼合，折算绝世御刃器武魂进化源，碎裂绕盾奇袭千变万化永不断折。"},{"名称":"柒·玄武国首席暗影刺客战忆","品阶":"彩","出处":"刺客伍六七","类别":"修行记忆","落点":"功法","说明":"十五岁登顶暗影首席的冷冽刺杀本能与以气御刃巅峰造诣，重压之下眼神一凛即可进入极致专注刺客态，身法刀速全线暴涨。"},{"名称":"雾切之回光·梦想一心雷印","品阶":"彩","出处":"原神","类别":"器物","落点":"武魂","说明":"稻妻雷电将军无想一刀剑意与紫晶神刀投影，折算极致之雷剑武魂进化源，拔刀斩碎同阶元素屏障并为全队回充魂力。"},{"名称":"摩拉克斯·天星玉璋磐岩核","品阶":"彩","出处":"原神","类别":"法宝","落点":"领域","说明":"岩王帝君契约神韵凝成的灿金磐岩棱核，展开固若金汤的玉璋护盾领域并削弱周遭敌方全属性抗性，安如磐石。"},{"名称":"那维莱特·古龙大权水龙精粹","品阶":"彩","出处":"原神","类别":"血脉精粹","落点":"领域","说明":"枫丹最高审判官执掌的纯粹古水龙王血脉源质，展开潮涌洪流领域并凝成源水之滴，蓄力喷发横贯战场的高压水龙洪流。"},{"名称":"苇名一心·剑圣弹反战忆","品阶":"彩","出处":"只狼","类别":"修行记忆","落点":"精神力","说明":"剑圣毕生生死拼刀化作的纯粹武道战忆，犹疑即败，领悟至高架势拆招与看破卸力本能，同阶白刃战近乎无懈可击。"},{"名称":"拜泪·樱龙不死斩秘刃","品阶":"彩","出处":"只狼","类别":"器物","落点":"行囊","说明":"仙乡绯红妖刀，拔刀缠绕断绝生机的血色剑气，对自愈再生型武魂、邪魂师与怨灵具有极强克制斩灭效用。"},{"名称":"诺亚·帕拉吉之盾终极碎片","品阶":"彩","出处":"奥特曼","类别":"法宝","落点":"魂骨","说明":"太古之光诺亚之翼落下的一块银白神盾晶核，折算至高光明与空间外附翼盾魂骨，展开绝对光壁抵御重击并净化邪暗领域。"},{"名称":"迪迦·神光棒闪耀希望光核","品阶":"彩","出处":"奥特曼","类别":"法宝","落点":"武魂","说明":"超古代青铜白玉纹神光棒本源核心，折算神圣光明武魂进化源，可在复合均衡、强力重击、空中极速三态间自如切换魂力特性。"},{"名称":"天火圣裁·劫灭双枪大剑","品阶":"彩","出处":"崩坏3","类别":"器物","落点":"武魂","说明":"第七神之键破坏之键投影，可在双枪与劫灭大剑间切换，折算极致之火器武魂进化源，倾注魂力挥出焚尽强敌的煌煌炎剑。"},{"名称":"始源之律者·爱莉希雅水晶花","品阶":"彩","出处":"崩坏3","类别":"奇物","落点":"领域","说明":"无瑕少女祝福的粉色真我水晶花，展开璀璨往世星穹领域，领域内己方魂力流转澄澈无碍、全伤增幅且免疫同阶精神污染。"},{"名称":"黄泉·虚无诏刀残梦雷刃","品阶":"彩","出处":"崩坏：星穹铁道","类别":"器物","落点":"武魂","说明":"涤净自灭者迷失隐患的赤红诏刀投影，折算顶级雷与空间剑武魂进化源，集满残梦拔刀可将战场拉入黑白断界重创强敌。"},{"名称":"巡猎帝弓·岚之光矢神印","品阶":"彩","出处":"崩坏：星穹铁道","类别":"奇物","落点":"天赋能力","说明":"巡猎命途遥远瞥视凝成的一枚锋矢烙印，赋予断恶决绝的追击天赋，锁定单一宿敌时攻速与破防随交锋回合飞速叠加。"},{"名称":"希里雅·长者之血时空精粹","品阶":"彩","出处":"巫师3","类别":"血脉精粹","落点":"天赋能力","说明":"燕子公主高纯度上古之血一缕本源，融入自身赋予绝顶空间闪现天赋，意念一动即可在十数丈内连续折跃残影斩击。"},{"名称":"黑龙邪眼·宿命红莲龙髓","品阶":"彩","出处":"怪物猎人","类别":"天材地宝","落点":"武魂","说明":"传说黑龙米拉波雷亚斯结晶龙瞳与龙髓，折算绝世真龙进化源质，可令龙系或兽器武魂向顶级龙皇品阶蜕变并赋劫火龙威。"},{"名称":"煌黑龙天鳞·元素逆转神鳞","品阶":"彩","出处":"怪物猎人","类别":"天材地宝","落点":"魂骨","说明":"统御冰火雷龙多元素的神圣逆鳞，可融合为全属性亲和躯干魂骨或至高外附龙鳞甲，大幅减免同阶元素魂技伤害。"},{"名称":"利维坦之斧·霜巨人神兵","品阶":"彩","出处":"战神","类别":"器物","落点":"武魂","说明":"胡睹兄弟融合二十道寒霜尖啸铸就的神斧，折算极致之冰器武魂进化源或随身战斧，掷出破敌后一招手即刻破空飞回。"},{"名称":"混沌之刃·冥火锁链双刃","品阶":"彩","出处":"战神","类别":"器物","落点":"行囊","说明":"缠绕腕间收放自如的原初冥火双刃，锁链挥舞掀起大范围焚天火海并拉拽远敌，对群战与破阵具有统治级压制力。"},{"名称":"人类帝皇·金色灵能火焰圣剑","品阶":"彩","出处":"战锤40K","类别":"法宝","落点":"武魂","说明":"黄金王座之主圣剑的一缕纯金净化灵能火影，折算神圣烈焰剑武魂进化源，烈剑挥落专门焚灭邪魔怨灵与腐化再生之力。"},{"名称":"灰骑士·纯净银翼圣盾基因髓","品阶":"彩","出处":"战锤40K","类别":"血脉精粹","落点":"魂骨","说明":"泰坦星恶魔审判庭秘传的绝对无垢银白髓质，融合为至高驱邪躯干魂骨或血脉本源，万邪不侵并反弹同阶精神堕落冲击。"},{"名称":"阿米娅·文明的存续黑冠印","品阶":"彩","出处":"明日方舟","类别":"奇物","落点":"精神力","说明":"泰拉众生悲欢与意志沉淀的无害化黑冠烙印，大幅升华精神力本源，施展魂技时可引出一缕无视常规防御的纯粹真实破法劲。"},{"名称":"王权剑意·天地一剑本源印","品阶":"彩","出处":"狐妖小红娘","类别":"修行记忆","落点":"武魂","说明":"众生灵气所钟的天地一剑凛然剑魂，折算至高剑道武魂进化源或本命剑心，金光剑气破尽万法妖邪，信念越护佑挚友锋芒越盛。"},{"名称":"东方月初·纯质阳炎神火种","品阶":"彩","出处":"狐妖小红娘","类别":"血脉精粹","落点":"天赋能力","说明":"东方灵族传承的灭妖神火本源，赋予极致之火级别纯阳控火天赋，金红神火既可焚破同阶邪祟护罩，亦可委婉炼化铸造奇金。"},{"名称":"渊虹天问·纵横百步飞剑意","品阶":"彩","出处":"秦时明月","类别":"器物","落点":"武魂","说明":"剑圣盖聂融合残虹重铸的温润名剑与纵剑至高剑意，折算绝世剑武魂进化源，一刃断喉百步飞剑如流星贯日，仁侠剑心万邪辟易。"},{"名称":"小黑·双灵质空间吞噬领域核","品阶":"彩","出处":"罗小黑战记","类别":"血脉精粹","落点":"领域","说明":"猫妖小黑罕见的传送与领域双空间灵质本源，展开可随身移动的漆黑微缩球形空间领域，偏转同阶能量攻击并在域内自由瞬移。"},{"名称":"暗月大剑·寒月战技印记","品阶":"彩","出处":"艾尔登法环","类别":"器物","落点":"武魂","说明":"月之公主菈妮赠予的寒月神剑印记，折算极致之冰器武魂进化源质或传世冰剑，挥斩释放冻魂月光剑波。"},{"名称":"艾尔登卢恩·黄金律残环","品阶":"彩","出处":"艾尔登法环","类别":"奇物","落点":"魂环","说明":"交界地黄金律法破碎凝成的一枚神圣残环，在瓶颈期可化作完美契合自身的顶配年限魂环，非瓶颈则大幅拔高全部魂环年限。"},{"名称":"铸星龙王·星穹流火本源核","品阶":"彩","出处":"英雄联盟","类别":"奇物","落点":"领域","说明":"奥瑞利安·索尔指尖滑落的一缕微缩星尘炉核，展开璀璨星轨领域，三颗环身星辰随念扩缩轰击敌阵并牵引星坠余威。"},{"名称":"亚托克斯·暗裔剑魔不灭剑魂","品阶":"彩","出处":"英雄联盟","类别":"器物","落点":"武魂","说明":"抹去夺舍恶念的古飞升者重剑剑魂，折算顶级嗜战巨剑武魂进化源，开启大灭姿态生出血色双翼，重劈饮血愈战愈狂。"},{"名称":"月神临眷·第三脐带灵髓","品阶":"彩","出处":"血源诅咒","类别":"奇物","落点":"精神力","说明":"涤净疯狂污染的上位者灵视精华，开启内在于心的星界之眼，大幅跃升精神力层级并洞悉同阶空间与幻术破绽。"},{"名称":"大卫·军用级斯安威斯坦脊骨","品阶":"彩","出处":"赛博朋克2077","类别":"器物","落点":"魂骨","说明":"传奇边缘行者的超频神经脊柱核心，折算至高时速躯干或外附魂骨，启动瞬间自身神经反射与行动速度暴涨如凝滞周遭。"},{"名称":"Relic生物芯片·双魂共鸣核","品阶":"彩","出处":"赛博朋克2077","类别":"奇物","落点":"精神力","说明":"净除人格覆写危机的荒坂原型生物晶核，在识海构筑第二思维协处理器，大幅跃升精神力上限并可免疫一次致命灵魂冲击。"},{"名称":"曹焱兵·十殿阎罗武神火核","品阶":"彩","出处":"镇魂街","类别":"法宝","落点":"武魂","说明":"魏武遗风十殿阎罗兵魂与无相火皇一缕火种，折算极致之火器武魂进化源，可随修为凝出数尊火焰古将虚影协同攻伐。"},{"名称":"阎魔刀·空间斩裂魔刃","品阶":"彩","出处":"鬼泣","类别":"器物","落点":"武魂","说明":"斯巴达留予长子的空间魔刀投影，折算顶级空间剑武魂进化源或随身魔刃，挥斩可切裂同阶防御罡气并短距踏空瞬移。"},{"名称":"魔剑但丁·真魔人觉醒印","品阶":"彩","出处":"鬼泣","类别":"法宝","落点":"天赋能力","说明":"融合叛逆与斯巴达之力的赤红魔纹印记，开启短时真魔人增幅态，全方位飙升攻防速与飞行幻影剑威，按当前等效等级封顶。"},{"名称":"冲天槊·霸王龙纹耀神兵柱","品阶":"彩","出处":"魁拔","类别":"法宝","落点":"武魂","说明":"龙族圣物与魁拔专属重兵投影，镶嵌璀璨霸王龙纹耀，折算绝世重兵武魂进化源，顿地脉频共鸣可震散同阶联手阵型。"},{"名称":"霜之哀伤·净化寒冰符文剑","品阶":"彩","出处":"魔兽世界","类别":"器物","落点":"武魂","说明":"已抹除耐奥祖低语的冰冠王座符文魔剑，折算极致之冰剑武魂进化源或镇世冰剑，挥斩席卷凛冬寒狱并冻结敌方魂力运转。"},{"名称":"灰烬使者·圣光救赎神剑","品阶":"彩","出处":"魔兽世界","类别":"器物","落点":"行囊","说明":"大领主提里奥执掌的璀璨圣光重剑，对亡灵、深渊生物与邪魂师具备毁灭级净世灼烧，一剑斩碎同阶暗黑诅咒结界。"},{"名称":"初始之火·薪王传火余烬","品阶":"彩","出处":"黑暗之魂","类别":"奇物","落点":"武魂","说明":"创世初火不灭的一缕温暖余烬，融入火系或器兽武魂可促使武魂本源向极致之火蜕变，濒死时点燃薪王二阶段战意。"},{"名称":"如意金箍棒·灵蕴投影","品阶":"彩","出处":"黑神话：悟空","类别":"器物","落点":"武魂","说明":"花果山天命神铁一缕投影，折算顶级器武魂进化灵媒或重型千钧魂导神兵，蓄满棍势一击破防，随修为逐层解封。"},{"名称":"六根灵蕴·意根残响","品阶":"彩","出处":"黑神话：悟空","类别":"修行记忆","落点":"精神力","说明":"大圣第六根意念残响，融入识海大幅升华精神力本质并领悟破妄战意，免疫低一阶魅惑与心魔幻境。"},{"名称":"二郎显圣真君·天眼战忆","品阶":"彩","出处":"黑神话：悟空","类别":"修行记忆","落点":"精神力","说明":"梅山显圣真君七十三般破招变化与额间天眼破妄战忆，大幅升华精神力与灵眸本源，眉心凝射金光看破万般虚妄伪装。"},{"名称":"玉小刚武魂批注残页","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"记述武魂克制与魂环搭配得失的心得残页，研读可理顺前期修行方向并微增精神认知。"},{"名称":"圣魂村铁匠敛息锤感","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"唐昊隐居打铁时留下的平实挥锤肌肉记忆，领悟后打铁提纯更省气力且发力沉稳。"},{"名称":"庚辛城淬火辨铁录","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"老铁匠毕生听声辨矿与冷水淬火手札，吸收后可准确辨识常见矿石瑕疵与火候。"},{"名称":"弗兰德鹰击俯冲手札","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"四眼猫鹰早年游历猎魂的滑翔借风笔记，习之可改善空中转向与低耗能腾跃技巧。"},{"名称":"秦明烈狼拳劲草记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"史莱克初代学长留下的近身搏击笔记，融火魂力于拳锋，微增近战贴身爆发准度。"},{"名称":"帆羽炮台校准笔记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"魂导系主任手书的定装炮弹弹道修正经验，吸收后远距魂导射击散布显著缩小。"},{"名称":"寒铁试剑千刺感悟","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"季绝尘少年时每日挥剑千次的枯燥记忆一缕，收摄浮躁心猿，令出刃手腕更为稳准。"},{"名称":"邙天沉银启蒙锤记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"东海城邙天工作室学徒期锤法要领，助初学者掌握金属纹理顺逆，百锻成率略升。"},{"名称":"斗战网精神抗压草记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"星斗战网连番败北后总结的识海止损窍门，受虚拟或幻术震荡时能更快收拢神思。"},{"名称":"海神岛弄潮闭气诀","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"海魂师幼年潜海换气记忆一缕，习得后水下闭气时长翻倍，并减缓暗流对身形拖拽。"},{"名称":"白沉香尖尾掠风感","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"敏之一族少女苦练折返急停的一缕轻灵体悟，短距变向时减少足踝与魂力损耗。"},{"名称":"史莱克内院巡夜敛息记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"高阶学员海神湖畔值守敛藏魂力波动的经验，日常隐匿气息不易被同阶轻易察觉。"},{"名称":"高阶斗铠日常温养录","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"老牌斗铠师以自身血气日常擦拭温养斗铠的琐碎心得，微减高强度作战后金属疲劳。"},{"名称":"星际跃迁眩晕调息记","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"生效状态","说明":"联邦舰队导航员应对虫洞跃迁与空间颠簸的呼吸记忆，快速平复空间传送后恶心感。"},{"名称":"神界巡猎使敛威随笔","品阶":"白","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"下界巡查神官收敛自身溢散威压的细微控气习惯，令高阶强者收放魂力更显圆融。"},{"名称":"冰火控刃雕花手札","品阶":"白","出处":"冰火魔厨","类别":"修行记忆","落点":"辅助职业","说明":"融念冰学厨初期萝卜雕花的腕力记忆，令手部精细度大增，利好药材切制与铭刻打底。"},{"名称":"十全十美摇壶手感","品阶":"白","出处":"酒神","类别":"修行记忆","落点":"辅助职业","说明":"姬动调酒时手腕匀称震荡液体的节律记忆，用于调配药液或灵饮可令药力融合更匀。"},{"名称":"骑士侍从静心祷言记","品阶":"白","出处":"神印王座","类别":"修行记忆","落点":"生效状态","说明":"龙皓晨幼年每日清晨端坐冥想的澄澈心绪一缕，三日内打坐吐纳更易入定宁神。"},{"名称":"冰火外围紫萝藤叶","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"落日森林毒瘴外围沾染一丝宝地气息的坚韧藤叶，捣敷外伤可迅速消肿并拔除浅层蛇虫微毒。"},{"名称":"寒泉石畔凝霜苔","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"冰火两仪眼极寒泉岸外十丈伴生白苔，含服少许令燥热经脉瞬间清凉，缓和苦修火气。"},{"名称":"炽泉赤砂暖阳草","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"冰火炽热泉眼外围红土所生细草，煮水泡足可驱散风寒湿痹，助初阶魂师活络周身气血。"},{"名称":"冰火药渣淬体汤包","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"独孤博药庐熬制灵药筛出的余渣布包，沸水药浴三日可温和打磨皮膜筋骨并排浅表浊气。"},{"名称":"奇茸菊瓣晨露饮","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"采集奇茸通天菊周遭草叶凝结的清香晨露，饮后一日内四肢轻健、晨练疲劳一扫而空。"},{"名称":"独孤药圃辟瘴青囊","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"配伍艾叶、雄黄与落日山椒的随身药囊，佩于腰间可驱避猎魂森林寻常毒蚊与腐林湿瘴。"},{"名称":"奥斯卡风味恢复大香肠","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"真空魂导锡纸保鲜的食物系魂力香肠两根，战时吞服快速补充体力饥饿并缓复少许伤势。"},{"名称":"小舞手剥脆甜胡萝卜","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"星斗灵泉浇灌出的鲜嫩水灵红萝卜一篮，生食甘甜生津、明目润燥，投喂柔顺系魂兽极讨喜。"},{"名称":"霍氏秘制焦香烤青鱼","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"史莱克东门祖传紫苏香料炙烤的鲜美青鱼两尾，食后暖胃饱腹、心情舒畅，冥想杂念微减。"},{"名称":"史莱克甲餐气血兽肉脯","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"以十年大力猪后腿肉秘制烘烤的耐储肉干，苦修后嚼食可快速补给气血亏空与肉身消耗。"},{"名称":"邵鑫糖豆回魂丸","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"史莱克食物系名师研制的甜味凝露糖丸五粒，含化后温和滋润干涸经脉并微回一成魂力。"},{"名称":"九宝琉璃醒神薄荷露","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"宗门供辅助魂师熬夜核算商账的冰萃灵露，滴入眼角或饮下可驱散困倦、维持半日清醒。"},{"名称":"海神岛椰香回津饮","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"海马城特产百年金椰混合海藻胶熬制的清甜冻饮，迅速抚平烈日海战脱水与魂力灼热感。"},{"名称":"日月军制抗寒行军丸","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"日月帝国北方军团配发的辛温草药丸一瓶，吞服后六个时辰内御风雪严寒、手足不僵。"},{"名称":"传灵塔初级定神熏香","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"升灵台休息室常燃的檀木灵草线香一盒，静室点燃可安抚出战后受惊魂灵并平缓识海。"},{"名称":"红山学院启蒙固元散","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"联邦初级魂师学院普及的温补草药冲剂，调和幼年觉醒期虚浮气血，稳扎前十级根基。"},{"名称":"东海紫菜海魂鲜汤包","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"脱水压缩的深海灵藻与瑶柱汤料六块，热水冲泡即成鲜汤，微补微量元素与精神倦怠。"},{"名称":"星罗皇家猎场鹿血酒","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"融合十年梅花灵鹿血酿造的烈性药酒一壶，饮之气血翻涌、筋骨微热，适合战前壮行。"},{"名称":"蓝银草露润脉膏","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"提炼茂盛百年蓝银草汁液制成的碧绿软膏，涂抹魂导器反震裂口可加速皮肉愈合不留疤。"},{"名称":"海神湖银鱼灵米粥","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"沾染海神湖淡淡生命气息的晶莹白鱼米粥，温和滋养高强度冥想后的脾胃与精神疲乏。"},{"名称":"高阶冥想室凝露香丸","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"史莱克内院供高阶魂师闭关除味的草木香丸，燃之净室清心，令长时间深度入定不易惊扰。"},{"名称":"星际单兵高能营养膏","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"斗罗联邦太空舰队浓缩灵谷与魂兽蛋白软管膏十支，一支即可维持高阶魂师三日生机消耗。"},{"名称":"神界百花清酿浅杯","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"神界花园零落花瓣发酵而成的微甜果露，饮后口齿留芳、洗涤大战后的血腥郁结之气。"},{"名称":"清风明月映山红药膳","品阶":"白","出处":"冰火魔厨","类别":"丹药饮食","落点":"生效状态","说明":"豆腐青菜与鸭血烹出的清爽魔厨小菜，食之涤荡肠胃浊气，令连服丹药后的滞涩感微减。"},{"名称":"翡翠凝露果味鸡尾酒","品阶":"白","出处":"酒神","类别":"丹药饮食","落点":"生效状态","说明":"酒神公会学徒调制的木系清爽果酒，饮后生津回甘、略微加快轻度皮肉擦伤的自然恢复。"},{"名称":"圣殿骑士培元麦精液","品阶":"白","出处":"神印王座","类别":"丹药饮食","落点":"行囊","说明":"骑士圣殿供侍从锤炼体魄后饮用的温热灵麦饮，迅速缓解肌肉酸痛并稳固气血基础。"},{"名称":"十年风狒狒韧筋","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"星斗外围风狒狒褪下的轻韧腿筋两根，宜作初级劲弩弓弦或缠绕护腕以缓冲挥刃反震。"},{"名称":"百年曼陀罗蛇毒牙","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"中空锋锐的四百年曼陀罗蛇尖牙一对，可打磨为破甲刺匕，刺中目标附带轻微麻痹效果。"},{"名称":"百年鬼藤韧皮护甲片","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"猎魂森林六百年鬼藤老皮硝制的内衬护心片，轻便贴身，能有效削减寻常刀箭劈刺伤害。"},{"名称":"百年孤竹清心竹节","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"星斗外围百年孤竹自然干涸的中空竹筒，盛水储药久置不腐，握持打坐微助宁心收神。"},{"名称":"百年冰蚕寒丝手套","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"极北边缘百年冰蚕吐丝编织的薄手套，隔绝微毒与灼烫，采集药草或摸索机关颇为顺手。"},{"名称":"百年冰原熊厚绒裘","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"极北外围冰原白熊整张绒皮缝制的大氅，风雪不透、锁温极佳，北疆行旅免耗魂力御寒。"},{"名称":"百年海魂鲨鱼肝油瓶","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"瀚海城渔师提炼的百年白鲨鱼肝精油，内服明目强骨，外涂兵刃可防海雾盐蚀生锈。"},{"名称":"百年邪眼晶状透镜","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"邪魔森林低阶邪眼遗留的透明晶球，嵌于瞄准镜或握于掌心微增远望清晰度与光线折射。"},{"名称":"百年铁甲犀牛角粉","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"研磨细腻的铁甲犀牛外角药粉三包，冲水服食可清热凉血、平复体能苦修后的气血燥乱。"},{"名称":"百年闪电兔绒靴垫","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"附微弱静电弹性的闪电兔足底绒皮一双，垫入战靴可减轻长途奔袭震脚感并微增起跳轻快度。"},{"名称":"百年幽冥狼牙辟邪坠","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"猎魂森林老猎手打磨穿绳的青灰狼牙吊坠，携之微具凶煞气息，林间夜宿可惊退寻常野兽。"},{"名称":"十年残损白魂灵球","品阶":"白","出处":"斗罗","类别":"奇物","落点":"其他","说明":"传灵塔处理的温顺草木系十年白魂灵，虽战力微弱，却可作伴生小宠预警十丈内风吹草动。"},{"名称":"百年柔骨兔护膝绒套","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"柔韧保暖的兔绒弹性护膝，练习高强度腿法或负重登山时有效保护膝盖韧带免受暗伤。"},{"名称":"百年大力金刚熊掌脂","品阶":"白","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"熬炼澄净的金黄熊脂膏一罐，严冬涂抹手足防冻裂，揉按淤青关节可活血散结。"},{"名称":"百年珍珠贝荧光粉","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"南海百年海魂贝壳内壁刮取的莹白粉末，幽暗溶洞或深海涂标引路可持续散发柔和微光。"},{"名称":"高阶魂兽威压驱虫香囊","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"混入少许万年虎类魂兽换毛碎屑的皮革挂囊，深入密林沼泽时令低阶毒虫蛇蚁望风退避。"},{"名称":"龙谷外围风化龙骨砂","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"龙谷边缘历经万载风化的细碎骨砂一小袋，掺入擦剑油或锻炉可微增高阶兵刃器韵光泽。"},{"名称":"森罗星伴生荧光苔瓶","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"森罗星魂兽栖息地采集的生态玻璃微景瓶，散发淡淡森林草木清气，置案头微缓神识紧绷。"},{"名称":"星际魂兽标本防腐晶液","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"联邦博物院封存高阶魂兽遗蜕材料的无味晶液，涂刷灵材兽皮可保十年内灵气分毫不泄。"},{"名称":"瑞兽栖林清风铃草","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"星斗核心湖畔外围偶沾瑞气的风铃状干草，佩于衣襟令寻常草木魂兽敌意微减、心绪平和。"},{"名称":"精铁单发袖箭筒","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐三早年亲制图纸同款腕部小袖箭，内藏机簧劲矢三支，抬腕猝发可出其不意刺伤低阶对手。"},{"名称":"唐门制式背花轻弩","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"绑缚后背借肩胛发力触发的隐蔽机括轻弩，遇身后偷袭或近身缠抱时可反手阴敌一箭。"},{"名称":"暗簧靴尖刀（皮靴）","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"靴底夹层嵌精钢短刃的牛皮战靴，足跟互磕即弹出三寸锋芒，近身踢击防不胜防。"},{"名称":"甩手箭（十二支皮囊）","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"无弓亦能手掷如飞矢的唐门制式竹羽短箭，重心前倾，配合暗器手法可在三十步内精准穿喉。"},{"名称":"百炼柳叶飞刀（十柄）","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"薄如柳叶、刃口吹毛断发的精钢飞刀一套，既可远投封路，亦可夹于指缝近身划脉。"},{"名称":"唐门暗纹金钱镖","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"外缘开锋的黄铜重钱二十枚，旋掷而出呼啸带风，专打穴道手腕以击落敌方兵刃。"},{"名称":"铁蒺藜封路袋","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"四角朝天淬过苦艾汁的生铁蒺藜五十枚，撤退撒地可迟滞步卒与陆行魂兽追击步伐。"},{"名称":"机括防锈鲸油膏","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐门力堂配制的精密机簧润滑脂，涂抹诸葛神弩等暗器或魂导关节可防潮湿卡壳并降击发声。"},{"名称":"玄天宝录·辨毒初篇","品阶":"白","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"记述银针试毒、观色闻味辨识百种常见草木矿物毒素的入门册页，防饮食暗算颇为实用。"},{"名称":"一级定装魂导射线枪","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"日月帝国工坊量产的基础远射魂导器，注入少许魂力即可激发灼热光束，十级魂士亦能防身。"},{"名称":"一级照明探测头环","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"额前嵌白水晶核心的轻便魂导头环，激发后投射稳定光柱并微弱感应十米内活物热源。"},{"名称":"二级滑翔魂导短翼","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"折叠于背囊的轻铝合金双翼，高处跃下注入魂力可平稳滑翔百丈，免除坠崖摔伤之危。"},{"名称":"二级魂力护盾臂环","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"小臂扣合式防御魂导器，激发撑起半米直径淡黄光盾，可抵挡大魂师全力一击两次。"},{"名称":"二级恒温储水魂导壶","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"内藏半立方米恒温空间的精铜扁壶，储存汤药热饮或冰泉数月不变质，远行游历良伴。"},{"名称":"精铁雕纹练习刻刀","品阶":"白","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"魂导学徒入门导力刻刀，重心平稳易控深度，在凡铁铜板上练手铭刻一级法阵不易滑刀。"},{"名称":"一级扩音传讯魂导喇叭","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"军伍常用的聚音魂导器，灌注魂力可将喊话声清晰传出三里之外，适合林间呼应队友。"},{"名称":"二级电磁麻痹短棍","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"日月城卫军制式近战防暴魂导棍，顶端触敌释放高压电流，令三十级以下目标短暂痉挛。"},{"名称":"一级基础聚能核心图集","品阶":"白","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"明德堂外院教材，详绘聚能、引流、稳压三大基础回路，助零基础者迈入一级魂导师门槛。"},{"名称":"高阶魂导核心散热晶油","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"涂抹于七至九级魂导器核心槽的冰蓝导热油，连续高频开火时微延缓法阵过热融毁。"},{"名称":"九级炮台擦拭星辰绒布","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"混纺细微星铁丝的无尘软布，擦拭高阶魂导核心、刻刀与神兵表面可彻底扫除残余魂力静电。"},{"名称":"斗罗联邦民用魂导通讯器","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"腕表式高集成通讯仪，在信号基站覆盖区或百里内同频段可清晰通话传讯，联络便捷。"},{"名称":"白虎卫制式粒子护目镜","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"过滤强光爆闪与风沙毒雾的战术护目镜，高空高速飞行或直视光系魂技时保护双目不盲。"},{"名称":"星舰舱室便携修补胶枪","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"喷涂速凝纳米合金泡沫的应急工具，可瞬间封堵防护服或机甲外壳裂隙，防止真空失压。"},{"名称":"浩渺宫空白凝形卷轴匣","品阶":"白","出处":"天珠变","类别":"器物","落点":"行囊","说明":"百张柔韧兽皮魔纹白卷，在斗罗中可供绘制魂导阵图或提前封存一道二十级以下基础魂力波。"},{"名称":"百锻精铁锭（三块装）","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"去除砂眼杂质的规整百锻精铁锭，适合铸造初阶制式长剑、暗器外壳或练习千锻叠锤手感。"},{"名称":"百锻冰晶铁胚","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"泛淡蓝冷光的寒性百锻金属胚，冰水系魂师锻入随身兵刃可令寒气传导损耗降低一成。"},{"名称":"百锻赤炎铜块","品阶":"白","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"导热与火魂力亲和俱佳的赤红铜锭，常用于制造低阶火属性定装弹壳与炙热刀剑护手。"},{"名称":"重银锻造入门双锤","品阶":"白","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"掺入少许重银矫正重心的学徒铁锤一对，每柄重五十斤，助初阶锻造师打稳沉肩挥锤根基。"},{"名称":"基础黄级机甲结构图","品阶":"白","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"斗罗联邦机甲制造系公开课基础蓝图，详绘黄级民用与工程机甲传动骨架，启蒙机械设计。"},{"名称":"武魂殿素云涛醒魂木牌","品阶":"白","出处":"斗罗","类别":"奇物","落点":"其他","说明":"武魂分殿执事随身携带的六颗乌黑觉醒石与木牌一套，可测十级内魂力微澜并留作游历信物。"},{"名称":"七宝琉璃鉴宝放大镜","品阶":"白","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"七宝商会学徒随身白水晶透镜，注入微弱魂力可照见矿石裂隙、药材虫眼与古币真伪暗记。"},{"名称":"海神岛白级试炼贝符","品阶":"白","出处":"斗罗","类别":"奇物","落点":"其他","说明":"海马圣柱下发放的洁白扇贝通行符，在海滨渔市与海魂师聚落出示可获友善接待与补给便利。"},{"名称":"天斗皇家礼仪佩剑","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"镶天鹅银徽的精钢细身礼剑，锋刃轻快雅致，出入贵族宴席或学院切磋体面且顺手。"},{"名称":"星罗军制玄铁护心镜","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"星罗帝国边军精锐配发的微弧形胸镜，系于内衣外可偏转流矢飞石并护住心口要害。"},{"名称":"传灵塔升灵紧急脱离符","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"进入升灵台或险地前捏在掌心的信标玉片，碎裂时发出强烈求救光柱引周边执事救援。"},{"名称":"斗铠关节缓冲星棉垫","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"高阶斗铠师穿戴内衬专用的吸震星棉软垫一套，大幅提升长时间披甲激战的关节舒适度。"},{"名称":"太空战舰抗荷紧身作战服","品阶":"白","出处":"斗罗","类别":"器物","落点":"行囊","说明":"斗罗联邦舰载机甲师标配弹性作战服，高速机动时均匀压迫血管防黑视，贴身耐磨。"},{"名称":"神界书库防蠹熏香签","品阶":"白","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"神界典籍库用以护持古卷不朽的清雅木签，夹入秘籍图纸可保万年字迹鲜亮且静心凝神。"},{"名称":"诺丁工读生勤工碎金袋","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"粗布缝制的结实小钱囊，按当部折算四十枚金魂币或等值联邦币；神界与英雄折微光晶入行囊。"},{"名称":"索托铁斗魂连胜赏金袋","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"大斗魂场铁斗魂五连胜结算皮袋，折算八十枚金魂币或等值联邦币；神界折神力微砂入行囊。"},{"名称":"庚辛城铁匠行结算银票","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"盖有铁匠总会火锤红印的兑票，折算百二十金魂币或等值联邦币，足购一批百锻练手矿胚。"},{"名称":"史莱克东门夜市零钱匣","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"盛满金银魂币与小额票据的木钱匣，按当部折算百五十金魂币或等值联邦币补贴日常开销。"},{"名称":"傲来城红山商行兑币券","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"东海沿岸商行通用小额储值纸券，折算三万联邦币或百八十金魂币；神界折灵砂入行囊。"},{"名称":"传灵塔除害悬赏结算单","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"驱逐骚扰农庄低阶魂兽的核销赏银，按当部折算两百二十金魂币或等值联邦币充实盘缠。"},{"名称":"太空航道驿站储值芯片","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"星际民航补给港不记名零钱芯片，按当部折算两百六十金魂币或五万联邦币；神界折星砂。"},{"名称":"巡界游历备用散碎晶袋","品阶":"白","出处":"斗罗","类别":"器物","落点":"钱包","说明":"高阶行者打点凡俗驿馆的碎晶袋，按当部折三百金魂币或等值联邦币；神界折神力砂入行囊。"},{"名称":"魔厨精钢剔骨尖刀","品阶":"白","出处":"冰火魔厨","类别":"器物","落点":"辅助职业","说明":"弧度贴合骨缝的轻巧庖丁小刀，处理魂兽尸体剥皮取筋又快又整，材料损耗率明显降低。"},{"名称":"调酒师纯银摇酒壶","品阶":"白","出处":"酒神","类别":"器物","落点":"辅助职业","说明":"内壁刻微弱导魔纹的纯银雪克壶，用于摇匀草药汁液或果酒可令口感醇和、药气不散。"},{"名称":"驱魔关一等猎魔功勋牌","品阶":"白","出处":"神印王座","类别":"奇物","落点":"其他","说明":"染过魔族黑血的精铁功勋铭牌，在斗罗中携之隐现百战凛然正气，军人或学院卫队好感微增。"},{"名称":"天珠营牛筋复合猎弓","品阶":"白","出处":"天珠变","类别":"器物","落点":"行囊","说明":"翡丽帝国步弓营制式强弓配羽箭二十支，百步内弹道平直有力，适合低阶魂师远程警戒。"},{"名称":"拟态修炼择境手札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"天斗皇家学院拟态环境配比全录，习之可在对应属性地貌中借境导引，冥想略微提速。"},{"名称":"赵无极卸力抗压体悟","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"不动明王硬接强攻时沉肩坠肘、气沉丹田的卸劲记忆，受重击时减轻三成内腑震伤。"},{"名称":"泰坦纯粹发力手札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"力之一族腰马合一迸发千钧巨力的发力窍门，不耗额外魂力即可提升重击破甲力道。"},{"名称":"牛皋重甲御守心得","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"御之一族以点带面构建厚重魂力盾墙的经验，阵地驻守时护体魂力消耗降低两成。"},{"名称":"尘心早年养剑手札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"剑斗罗青年游历时以魂力日夜摩挲剑脊的温养感悟，器武魂锋锐度与出招流畅度微涨。"},{"名称":"月轩礼乐洗铅华手札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"唐月华以竖琴清音抚平暴戾杀气的修心感悟，可有效压制杀意躁动并增进仪态亲和。"},{"名称":"胡列娜敛神魅影残札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"武魂殿圣女眼神流转间牵引敌方注意力的浅层精神技巧，对阵时易诱敌露出细微空档。"},{"名称":"子母追魂施毒手记","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"独孤博与唐三论毒时留下的顺风布瘴与闭气防误伤心得，投掷毒物暗器时更难自伤。"},{"名称":"贝贝霹雳龙爪搏击感","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"唐门大师兄将雷电麻痹融入擒拿指爪的对敌记忆，近身扣腕时附带凝滞敌方经脉巧劲。"},{"名称":"徐三石玄冥借力体悟","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"以盾面斜角滑开强攻并顺势贴靠反震的实战记忆，大大提升持盾近身缠斗容错率。"},{"名称":"荆紫烟虚实诡步心得","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"借薄雾或视线盲区半步错身切入侧翼的游斗记忆，巷战与林间缠斗时极难被锁定。"},{"名称":"帆羽重装核心铭刻札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"稳固四级以下重型魂导核心回路的深刀走线经验，降低铭刻高负荷法阵时崩裂风险。"},{"名称":"老树盘根暮年敛气札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"生效状态","说明":"穆恩晚年枯坐海神阁门前躺椅温养残躯的龟息记忆，重伤虚弱期可减缓生机流逝。"},{"名称":"慕辰百锻提纯火候札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"东海锻造协会会长早年突破千锻门槛的控温锤感，助锻造师稳步跨入千锻有灵之境。"},{"名称":"舞长空冷傲快剑手札","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"天霜剑连续疾刺封锁对手退路的快攻剑路记忆，一息连出数剑而不乱自身魂力呼吸。"},{"名称":"沈熠圣剑守心笔记","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"史莱克内院教师以神圣剑意驱散邪魂阴霾的护心经验，交手邪魂师时减少负面侵蚀。"},{"名称":"高阶机甲过载排障记","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"联邦王牌机甲师在引擎过热边缘强行泄压续战的操控记忆，降低魂导器炸膛概率。"},{"名称":"星际深空孤寂冥想录","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"远航探索者在无垠幽暗星海中守住自我认知的冥想记忆，闭死关时不易滋生焦躁心魔。"},{"名称":"神官分流信仰杂念记","品阶":"黄","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"神界底层神官梳理繁杂祈愿杂音的浅层识海过滤技巧，嘈杂群战中神思依旧清晰如镜。"},{"名称":"百味入魂厨道养神记","品阶":"黄","出处":"冰火魔厨","类别":"修行记忆","落点":"辅助职业","说明":"融念冰以精神力感知锅中百味变化的厨艺体悟，烹制灵膳药汤时能多锁住两成药效。"},{"名称":"紫电熊力开弓手札","品阶":"黄","出处":"天珠变","类别":"修行记忆","落点":"功法","说明":"周维清早年以蛮横腰背之力拉开重弓的发力记忆，远程抛投暗器与挽弓射程大涨。"},{"名称":"圣殿重骑冲锋控缰记","品阶":"黄","出处":"神印王座","类别":"修行记忆","落点":"功法","说明":"骑士与坐骑魂灵呼吸同步、借冲势合击一点的战阵记忆，携伙伴联手突击时默契倍增。"},{"名称":"极寒泉眼稀释玉瓶","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"取一滴冰火寒极泉水兑百倍灵泉封存，可用于淬炼寒铁暗器，冰系魂师炼化微增寒意纯度。"},{"名称":"炽热阳泉稀释玉瓶","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"取一滴冰火炽热阳泉兑百倍山泉封存，助锻造百锻提温，火系魂师借之温炼魂力更显霸道。"},{"名称":"朱砂莲子（三粒装）","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"生效状态","说明":"冰火宝地边缘水泽所结赤红莲子，温补心血、驱除阴寒暗伤，服后十日气血充盈旺盛。"},{"名称":"七叶曼陀罗麻沸散","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"落日森林七叶曼陀罗花烘干研磨的奇药，涂刃可麻痹魂尊以下经脉，微量亦作接骨止痛药。"},{"名称":"龙芝残须固本散","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"采集九品紫芝周遭须根配制的培元药散，服后洗去少许经脉暗沉并稳步增进半级魂力底蕴。"},{"名称":"蓝银草皇伴生灵叶","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"曾受蓝银皇气息浸润数十年的金色纹路草叶，植物武魂炼化可微幅改善韧性与生命回流。"},{"名称":"千年凤尾鸡冠蛇鲜冠","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"封存完好的千年凤尾鸡冠蛇肉冠，烹食后大补气血速度，令此后一月内身法轻敏度提升。"},{"名称":"诺丁黑市百年参王丸","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"三百年老山参配雪鹿茸搓制的蜜丸三颗，重伤失血后服之迅速吊住元气并恢复五成体力。"},{"名称":"奥斯卡镜像肠封存囊","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"融合魂王级兽武魂一滴心头血特制的复制镜影肠，服下三分钟内可施展该兽武魂七成魂技。"},{"名称":"史莱克内院回魂玉露","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"海神岛药师调配的高纯度补魂灵液，激战力竭时饮下可瞬回四成魂力而无经脉刺痛后患。"},{"名称":"聚宝阁宁神定魄丹","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"精神力","说明":"专治精神冲击反噬的温和灵丹，可抚平识海撕裂剧痛并小幅提升基础精神力凝实度。"},{"名称":"极北冰山雪莲茶","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"采千年雪莲花蕊窨制的寒香灵茶，常饮涤净肺腑燥火，对压制邪火躁动与静心颇有良效。"},{"名称":"星斗千年地龙筋汤","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"慢火文炖千年地龙主筋化作的金黄浓汤，服后强化周身大筋韧性，微扩魂环吸收承受力。"},{"名称":"天魂帝国皇室雪蛤膏","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"天魂北疆千年冰蟾膏脂秘炼而成，润养喉舌经络，音波类武魂或长啸战技施展更添穿透。"},{"名称":"龙跃山脉赤炎果（双枚）","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"火山岩缝吸收地火成熟的红晶灵果，火属性魂师吞服可小幅精纯火魂力并微升修为。"},{"名称":"唐门百草解毒丹（瓶）","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"依玄天宝录古方炼制的翠绿解毒丸五粒，可立解万年以下常见蛇蛛奇毒与腐尸瘴毒。"},{"名称":"日月明德提神浓缩剂","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"明德堂研究员闭关赶制高阶魂导器专用的蓝晶药剂，饮后十二时辰精神专注力与手稳度大涨。"},{"名称":"传灵塔魂灵滋养灵液","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"以纯净植物生命液调配的魂灵补剂，可迅速修复魂灵战损虚弱并微增其与宿主的亲密度。"},{"名称":"史莱克海神阁养生药膳","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"专为高阶魂师大战后调理脏腑暗震烹制的八珍药膳，温和抚平魂核微瑕与经脉隐痛。"},{"名称":"森罗星千年青木灵果","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"森罗星茂密古林孕育的充沛生命灵果，高阶修者食之润泽气血、延缓大限前体能衰败。"},{"名称":"天斗星际舰队回元剂","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"联邦太空陆战队急救注射型纯化灵液，战场上瞬息平抑内出血并恢复三成魂力续航。"},{"名称":"神界晨曦甘露（小盅）","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"精神力","说明":"凝结神界外围云海清气的晶莹露水，饮之涤净神思疲惫，令高阶强者灵台清明一整月。"},{"名称":"六合八荒烈焰鸡尾酒","品阶":"黄","出处":"酒神","类别":"丹药饮食","落点":"生效状态","说明":"六种烈酒分层点燃调制的火系佳酿，饮下一炷香内火属性魂技威力小涨且无惧寒毒侵体。"},{"名称":"梅花鹿肉配冰火果酱","品阶":"黄","出处":"冰火魔厨","类别":"丹药饮食","落点":"生效状态","说明":"以冰火双极魔力瞬间锁汁炙烤的魔厨名肴，食之温和壮大气血并令水火抗性在七日内微升。"},{"名称":"千年人面魔蛛胸腹甲","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"坚逾精钢且呈狰狞人脸纹路的千年魔蛛主甲，改制为护心宝镜可硬挡大魂师至魂尊利刃。"},{"名称":"千年麟甲兽护心重鳞","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"三千年防御魂兽麟甲兽胸口最厚主鳞三片，是锻造盾牌面层或镶嵌护腕的上乘防御灵材。"},{"名称":"千年大地之王赤火鳌钳","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"蕴含燥烈火毒的千年巨蝎双钳，既可萃取火毒淬炼暗器，亦可投入锻炉助铸火属性重兵。"},{"名称":"粉红娘娘兴奋迷雾腺","品阶":"黄","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"千年粉红娘娘完整封存的香囊腺体，捏碎抛投可散粉红迷雾，刺激周遭低中阶生灵亢奋失准。"},{"名称":"千年雪豹疾风腿腱","品阶":"黄","出处":"斗罗","类别":"血脉精粹","落点":"生效状态","说明":"极北千年疾风雪豹富含风元素活性的后腿主腱，配药煎服可小幅强化双腿爆发力与弹跳。"},{"名称":"千年冰碧蝎寒毒尾钩","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"极北核心边缘千年冰碧蝎脱落的晶莹尾刺，锋锐彻骨，划破皮肉即令伤口周围经脉冰僵。"},{"名称":"千年邪魔虎鲸锯齿刃","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"深海凶悍千年邪魔虎鲸的尺长利齿，自带嗜血破水气机，打磨成短剑在海战中破甲极利。"},{"名称":"千年海马珊瑚灵珠","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"海神岛周边千年海马魂兽吐纳凝成的蔚蓝宝珠，含于口中水下行动如履平地且水魂力微涨。"},{"名称":"千年荆棘龙逆鳞背刺","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"邪魔森林亚龙魂兽荆棘龙的坚硬背刺，自带反伤尖棱，极宜改造近战拳套或盾面撞角。"},{"名称":"千年闪电豹雷髓精血","品阶":"黄","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"封存于绝缘玉瓶的一滴千年雷豹心血，雷系或敏攻魂师药浴吸收可微增神经反应速度。"},{"名称":"千年暗影猫鹰夜视羽","品阶":"黄","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"插于冠冕或头环的幽黑翎羽一对，注入微弱魂力可令双目在伸手不见五指的黑夜视物如昼。"},{"名称":"百年魂灵温养白玉塔","品阶":"黄","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"传灵塔精制袖珍玉塔，可将暂不出战的魂灵收入温养，微减宿主识海日常负荷并加速魂灵复原。"},{"名称":"升灵台灵力吸收结晶","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"魂环","说明":"封存升灵台精纯天地元力的澄黄晶体，吸收后令主角最早一枚魂环年限稳步提升二百年。"},{"名称":"百年金丝猿灵巧指骨串","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"盘玩润泽的灵猿指骨手串，长期摩挲激发经络活性，微提暗器手法与铭刻握刀灵敏度。"},{"名称":"千年火焰狮王鬃毛披肩","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"赤红如火的千年狮王颈鬃织就，披挂可抵御低中阶寒冰魂技侵袭并微添三分威猛气势。"},{"名称":"千年翠魔鸟破空喙尖","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"星斗凶禽翠魔鸟坚硬无比的碧绿鸟喙一枚，制成梭镖投掷时极具穿透力，专破硬壳护盾。"},{"名称":"千年三足金蟾聚宝涎","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"辅助职业","说明":"罕见金属亲和魂兽分泌的金色粘液，涂抹稀有金属表面再行千锻，可令异种金属更易咬合。"},{"名称":"千年银月狼王啸月牙","品阶":"黄","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"月圆之夜微泛银辉的狼王主牙，兽武魂魂师佩之夜间作战血性微涨、嗅觉追踪更为敏锐。"},{"名称":"万年魂兽褪鳞护腕（对）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"拾取万年亚龙自然蜕落旧鳞打造的坚实护腕，高阶切磋格挡兵刃时坚韧耐劈不易崩口。"},{"名称":"深海万年沉香鲸脂块","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"大海漂流凝结百年的灰白龙涎奇香，焚之安抚高阶魂师暴躁魂核，亦是调配顶尖灵药定香剂。"},{"名称":"森罗星千年风翼虎骨髓","品阶":"黄","出处":"斗罗","类别":"血脉精粹","落点":"生效状态","说明":"森罗星原生千年风虎精炼骨髓膏，涂抹双肩脊背配合冥想，微增飞行魂导器或羽翼操控协调。"},{"名称":"天龙星驯化亚龙鞍具","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"镌刻减重与稳固阵纹的龙皮骑乘护具，高阶强者驾驭飞行魂兽或坐骑魂灵时颠簸与风阻大减。"},{"名称":"无声袖箭（淬麻药装）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐三专为辅助系改良的消音三连发袖箭，机簧无声且箭簇喂有麻药，魂尊不察亦易中招。"},{"名称":"紧背花装弩（双匣）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"贴合脊背要害的加强型联动机括弩，受敌近身压迫护体魂力波动时可自动触发反击劲矢。"},{"名称":"透骨针（寒铁十二枚）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"寒铁锻打的三棱重针，专配合内家巧劲穿透骨缝关节，中针处魂力凝滞剧痛难忍。"},{"名称":"飞天神爪（百炼精钢索）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"内置十丈柔韧钢丝与抓岩五钩的臂式机括器，攀绝壁、越深涧或远距钩拽目标皆极顺手。"},{"名称":"凤引九雏吹箭筒","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"紫竹精制短吹筒，一口纯正魂力吹出九枚细若牛毛的旋针，无机簧金属声，极适暗夜奇袭。"},{"名称":"唐门七煞毒砂秘方","品阶":"黄","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"玄天宝录外篇毒方，详载七种矿石毒草煅烧腐蚀毒砂之法，研习可显著精进低中阶炼毒术。"},{"名称":"拍拍手化骨粉锦囊","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"独孤博与唐门改良的销尸蚀铁药粉一袋，处理战场遗痕或蚀穿精铁牢锁悄无声息。"},{"名称":"梅花针谱（点穴篇）","品阶":"黄","出处":"斗罗","类别":"功法","落点":"功法","说明":"五针齐发状若寒梅的唐门暗器手法，专认人身三十六处滞气大穴，截断低中阶魂技蓄势极灵。"},{"名称":"三级高爆定装炮弹（三枚）","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"金属弹壳刻满烈火增幅纹路的定装炮弹，配发射管轰出可炸平小丘，威胁魂尊至初阶魂宗。"},{"名称":"三级聚能寒冰护盾","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"嵌千年寒髓碎晶的圆盘护盾，激发凝成厚实冰晶壁垒，抵挡魂尊级强攻并反震刺骨寒气。"},{"名称":"三级低空推进魂导翼","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"具备四个喷射阵眼的正式飞行魂导器，助无飞行能力魂师离地三十丈平飞赶路或空中游斗。"},{"名称":"四级分解射线发生器","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"肩扛式精良攻击魂导器，射出灰白分解光束消融敌方金属护具与魂宗级护体防御。"},{"名称":"四级全景探测魂导头盔","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"内置六个微缩探测阵列的全覆头盔，开启后消除背后视野死角并标示百米内魂力波动源。"},{"名称":"四级束缚光网发射器","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"捕猎魂兽与活捉对手常用的控制魂导器，射出韧性十足的麻痹金网罩困魂宗及以下目标。"},{"名称":"百辟寒铁铭纹刻刀","品阶":"黄","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"采极北寒铁千锤精制的魂导师良刀，导魂顺畅且压制金属刻蚀燥火，铭刻三四级法阵成率提升。"},{"名称":"四级储魂紫晶奶瓶","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"高纯紫水晶雕琢的中阶储魂奶瓶，满充状态下可供魂宗瞬回五成魂力，持久战续航利器。"},{"名称":"四级烈焰双刃魂导剑","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"剑脊嵌赤火核心的近战魂导长剑，挥斩激发三尺高温火芒，兼顾器武魂劈砍与火焰灼烧。"},{"名称":"三四级复合法阵进阶图","品阶":"黄","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"史莱克魂导系内参图册，详尽拆解双核并联与阵纹微缩技巧，助魂导师稳步晋升四级水准。"},{"名称":"唐门百宝工具腰囊","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"仿二十四桥样式简化的五格储物皮囊，共五立方米空间，内附全套卡尺、镊钳与测毒银针。"},{"名称":"五级静音潜行魂导靴","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"靴底铭刻消音与风托微阵的夜行战靴，落地悄无声息且奔跑轻盈省力，侦察潜入极佳。"},{"名称":"高阶机甲备用蓄能匣","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"联邦制式紫级与黑级机甲通用外挂能源块，战时插换可延长机甲或重型魂导器半时辰续航。"},{"名称":"星际深空维生呼吸面罩","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"内置微型压缩氧源与滤毒阵纹的透明面罩，真空、深海或浓烈毒瘴中维持十二时辰纯净呼吸。"},{"名称":"高阶定装炮弹稳态箱","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"铅银合金内衬缓冲法阵的六格弹药储物箱，携行高危爆裂物与定装炮弹时隔绝外力误引爆。"},{"名称":"调酒师秘银量杯套装","品阶":"黄","出处":"酒神","类别":"器物","落点":"辅助职业","说明":"镌刻元素刻度线的秘银调酒器具全套，在斗罗中配药炼毒、调和异种灵液时精准度提升两成。"},{"名称":"千锻二品秘银锭","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"魂力传导率高达八成以上的千锻有灵秘银块，是制作高阶魂导回路与一字斗铠导流丝的上佳基材。"},{"名称":"千锻一品钛金块","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"极轻极韧的千锻一品稀有金属，用以打造飞翼骨架、敏攻利刃或斗铠护肩可大幅减轻负重。"},{"名称":"千锻一品星辰铁","品阶":"黄","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"点缀细碎银星的高密度千锻金属，蕴星光厚重特质，锻造重剑、巨锤或机甲胸甲坚固非凡。"},{"名称":"千锻钨钢双柄锻造锤","品阶":"黄","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"千锻有灵级钨钢铸就的专业锻造双锤，每柄重三百斤，敲击反震顺畅，助冲击千锻一品至灵锻。"},{"名称":"一字斗铠通用连接阵图","品阶":"黄","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"传授全身十一块一字斗铠部件气血魂力串联回路的图纸，大幅降低整套一字斗铠组装排斥率。"},{"名称":"分心控制（三窍御之心）","品阶":"黄","出处":"斗罗","类别":"功法","落点":"功法","说明":"七宝琉璃宗秘传基础分神法门，修成后可一心三用精准操控三道增幅、暗器或魂导器而不乱。"},{"名称":"雷霆龙爪近身搏击谱","品阶":"黄","出处":"斗罗","类别":"功法","落点":"功法","说明":"蓝电霸王龙家族外门体术，模拟真龙探爪撕扯并引动丝丝电弧，提升徒手爪功刚猛度。"},{"名称":"瀚海三角护身小罩","品阶":"黄","出处":"斗罗","类别":"器物","落点":"行囊","说明":"海神岛工匠仿瀚海乾坤罩外貌雕琢的深海蓝晶佩饰，激发水蓝光膜可挡魂宗级水火冲击一次。"},{"名称":"本体武魂青铜觉醒药浴","品阶":"黄","出处":"斗罗","类别":"丹药饮食","落点":"武魂","说明":"本体宗外门锤炼肉身潜能的秘方药液，助本体武魂激发浅层青铜级潜质，余者亦强健气血。"},{"名称":"武魂殿月度紫金补贴匣","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"武魂主殿发放给青年俊彦的镌纹金匣，按当部折算一千金魂币或等值联邦币；神界折纯净神晶。"},{"名称":"天斗皇家钱庄千金银票","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"天斗城官办钱庄加盖皇室天鹅暗印的通兑银票，折算一千八百金魂币或等值联邦币。"},{"名称":"七宝琉璃商盟白玉筹","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"七宝琉璃宗旗下各大商行见筹即兑的温润玉筹，按当部折算两千六百金魂币或等值联邦币。"},{"名称":"索托银斗魂团战彩头袋","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"大斗魂场主斗魂区越阶获胜丰厚分红，折算两千两百金魂币或等值联邦币添置趁手装备。"},{"名称":"明德堂专项科研经费卡","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"日月皇家魂导师学院拨付购置稀有金属的晶石卡，按当部折算四千金魂币或三十万联邦币。"},{"名称":"东海锻造协会润锤礼金","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"名家完成千锻定制后的丰厚润笔礼封，按当部折算二十五万联邦币或三千两百金魂币。"},{"名称":"星罗魂导列车头等储值卡","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"全大陆铁道联营高额不记名晶卡，折算三千八百金魂币或等值联邦币；神界折星辰晶入行囊。"},{"名称":"天斗星际远征军官饷卡","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"斗罗联邦太空舰队校官级军饷结算卡，按当部折算五千金魂币或五十万联邦币；神界折神晶。"},{"名称":"紫萝城高纯紫晶币锦盒","品阶":"黄","出处":"斗罗","类别":"器物","落点":"钱包","说明":"森罗星流通的微含灵气紫晶币小盒，既可折四千五百金魂币或联邦币入账，神界亦作灵晶。"},{"名称":"正阳刀（名厨仿制火刃）","品阶":"黄","出处":"冰火魔厨","类别":"器物","落点":"辅助职业","说明":"仰慕融念冰之名匠以赤火精金仿铸的厨刀，炙烤烹调灵肉自带纯正阳火，近战劈斩亦颇锋锐。"},{"名称":"傲天刀（名厨仿制冰刃）","品阶":"黄","出处":"冰火魔厨","类别":"器物","落点":"辅助职业","说明":"寒晶铁仿制的窄长薄刃厨刀，切片刺身能瞬间锁死魂兽肉材鲜嫩灵气，亦可作冰系短兵。"},{"名称":"光耀天使秘银圣盾","品阶":"黄","出处":"神印王座","类别":"器物","落点":"行囊","说明":"骑士圣殿五阶守护圣盾，盾面镌刻天使羽翼纹，在斗罗中格挡邪暗属性攻击时减伤效果显著。"},{"名称":"意珠拓印·清风疾行珠","品阶":"黄","出处":"天珠变","类别":"奇物","落点":"天赋能力","说明":"封存风属性意珠凝形之力的青玉珠，融于腕间令身法微添清风托举之效，赶路与闪避更轻快。"},{"名称":"黄金铁三角联手默契录","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"玉小刚、弗兰德与柳二龙魂力同频共鸣的实战记忆，组队配合时魂力衔接损耗大减。"},{"名称":"赵无极重力控场记忆","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"不动明王以自身为中心扭曲周遭重心牵引敌人的实战感悟，近战可令对手步法滞涩。"},{"名称":"柳二龙赤龙狂攻体悟","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"生效状态","说明":"火龙斗战时舍弃繁复花哨、寸寸爆燃贴身强攻的凶悍战意，短时近战压迫力激增。"},{"名称":"白鹤纯敏掠空体悟","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"敏之一族族长御风无痕、三段折空变向的身法精髓，大幅提升空中闪避与长途奔袭速度。"},{"名称":"楼高毕生机括巧技录","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"神匠楼高拆解百种精密机括的构造记忆，吸收后设计制造高阶暗器与机械关节游刃有余。"},{"名称":"宁风致七宝分心手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"宁宗主同时精准增幅多名队友魂力的分神记忆，显著提升精神多线操控与辅助精准度。"},{"名称":"独孤博碧磷调毒手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"毒斗罗数十年以毒攻毒、压制阴寒毒火反噬的珍贵经验，炼毒解毒与抗毒底蕴大进。"},{"名称":"千仞雪潜伏敛息手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"潜伏天斗皇室近二十年改换气机与魂力表象的秘传记忆，伪装敛息难被封号以下看破。"},{"名称":"鬼魅虚化匿影体悟","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"鬼斗罗融入阴影规避实体锁定的一缕身法记忆，夜战与暗影环境中闪避能力大幅提升。"},{"名称":"月关菊刃散华心得","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"菊斗罗化柔瓣为百道旋刃覆盖全场的控气记忆，极擅提升植物系或暗器群攻操控精度。"},{"名称":"小白驭流搏杀记忆","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"十万年魔魂大白鲨之王借海底暗流叠浪扑杀的战斗本能，水域作战战力与水性大增。"},{"名称":"波赛西瀚海调息残札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"海神岛大供奉观海潮涨落吐纳魂力的早年感悟，令魂力运转绵长如潮，续航显著增强。"},{"名称":"玄老行游护犊手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"饕餮斗罗携美酒暗中随行护卫内院弟子的感知经验，大幅拓宽分神警戒与瞬间驰援反应。"},{"名称":"蔡媚儿双态切换手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"武魂系院长在强攻与敏攻姿态间无缝流转魂力的战斗记忆，切换战法时毫无滞涩破绽。"},{"名称":"和菜头炮火倾泻手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"极限单兵同时激发十余件重型魂导器而魂力不乱的操控记忆，火力压制衔接极快。"},{"名称":"轩梓文联动魂导阵札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"橘子与轩梓文推演多魂导器共鸣供能的设计记忆，大涨魂导阵群布置与节能改造造诣。"},{"名称":"天梦百万年敛息记忆","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"天梦冰蚕躲避众凶兽搜捕、将精神波动缩至微尘的求生本能，危机下装死匿神极灵验。"},{"名称":"慕辰魂锻回响手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"圣匠慕辰倾听稀有金属生命回响、引魂力入髓的锻造记忆，冲击灵锻至魂锻成率大增。"},{"名称":"震华灵锻亲和手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"神匠早年与百种稀有金属温言沟通的亲和感悟，大幅降低灵锻阶段金属排斥与碎裂率。"},{"名称":"舞长空天霜剑意体悟","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"孤高清冷天霜剑气凝雾封场的实战记忆，出招附凛冽寒意，迟滞周身十丈敌方身法。"},{"名称":"树老草木沟通手札","品阶":"紫","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"生命学派树老聆听森林草木呼吸的温养记忆，亲和植物系魂兽并加快自然环境下回魂。"},{"名称":"丙午元阳控火心得","品阶":"紫","出处":"酒神","类别":"修行记忆","落点":"功法","说明":"姬动将炽烈阳火压缩于掌心分毫不泄的控火记忆，火系魂技凝聚度与破点威力显著提升。"},{"名称":"液态灵力凝丹心得","品阶":"紫","出处":"神印王座","类别":"修行记忆","落点":"功法","说明":"龙皓晨锤炼液态灵力反复提纯压缩的修行记忆，在斗罗中令魂力更为凝厚、同阶续航更久。"},{"名称":"采儿死神敛息手札","品阶":"紫","出处":"神印王座","类别":"修行记忆","落点":"功法","说明":"刺客圣殿轮回圣女闭五感藏杀机的潜行记忆，刺杀起手前杀气全无，第一击暴起极突然。"},{"名称":"万年九品参王","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"冰火宝地边缘生长的药王级老参，虽未列仙品亦具浑厚固本奇效，重伤垂死可吊命回春。"},{"名称":"冰火双极蒸汽浴晶","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"生效状态","说明":"封存冰火两仪眼交界处水雾凝结的奇异双色晶盐，化水沐浴可淬炼经脉韧性并增冰火抗性。"},{"名称":"仙草灵壤（一捧玉匣）","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"取自冰火两仪眼核心圈的红蓝双色沃土，用以培植灵草仙苗可令成活率倍增且药效不流失。"},{"名称":"幽香绮罗辟毒干叶","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"自然脱落并妥善封存的一片幽香绮罗花叶，随身佩带可中和周身三尺内万年以下毒雾瘴气。"},{"名称":"望穿秋水凝眸滴液","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"精神力","说明":"采集望穿秋水露叶尖伴生清液炼制的护目灵滴，润眼三日可提升动态视力与精神力点数。"},{"名称":"墨玉神竹清心竹沥","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"天赋能力","说明":"炙烤冰火墨玉神竹外枝所得的乌亮竹沥，服后骨骼密度与经脉柔韧度显著增强，抗击打提升。"},{"名称":"断肠草蚀骨毒囊","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"落日森林核心圈剧毒奇草提炼的浓缩毒液囊，涂抹兵刃暗器可腐蚀魂帝级护体魂力罩。"},{"名称":"史莱克秘藏雪莲丹","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"海神阁赏赐立功内院弟子的珍品宝丹，洗涤经脉积垢并助魂尊至魂圣稳步提升一级魂力。"},{"名称":"破魂丹（赏宝会珍品）","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"聚宝阁压轴灵丹，专助困于小阶关口的魂师一鼓作气冲破滞涩，魂力凝实且无虚浮之弊。"},{"名称":"奥斯卡坚挺金苍蝇","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"食神奥斯卡封号期手制封存的奇效赋灵美食，吞服后下一道魂技或自创战技威力增幅五成。"},{"名称":"海神岛潮汐淬脉饮","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"海女斗罗采集深海万年珍珠粉与珊瑚髓调制的秘饮，大幅拓宽经脉水润度与魂力回复速度。"},{"名称":"杀戮之都净滤血腥玛丽","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"天赋能力","说明":"经唐三秘法彻底滤除黄泉露狂乱心魔毒素的精纯气血饮，壮大肉身煞气与近战气血上限。"},{"名称":"黄金古树飘落枯叶","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"海神阁黄金树自然飘落的一枚暗金叶片，蕴含温和生命法则气息，贴身冥想加速暗伤自愈。"},{"名称":"森罗星万年紫仙灵芝","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"森罗星原始山脉孕育的万年紫芝，药力醇厚绵长，服之增进魂力修为并充盈识海生机。"},{"名称":"深渊纯化能量晶丸","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"血神军团剥离深渊戾气后提纯的高能生命晶丸，炼化可快速补足魂力修为并强健气血。"},{"名称":"唐门玉露生肌续骨膏","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"唐门药堂秘传黑玉断续灵膏，涂敷粉碎性骨折与经脉寸断处，三日内即可接续如初不留暗疾。"},{"名称":"自然学派百草生机露","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"永恒天空城生命学派萃百种万年灵草凝成的翠绿玉露，恢复重度生命透支并润养魂核。"},{"名称":"天龙星上品龙髓营养液","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"行囊","说明":"萃取亚龙种骨髓调配的高阶修行秘饮，高阶强者服之强健龙威体魄、加速大战后气血复原。"},{"名称":"神界琼浆玉液（一壶）","品阶":"紫","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"神界宴席常见的仙果灵酿，五段饮之回补神力舒缓神魂，四段以下只宜抿一口涤脉提纯。"},{"名称":"巫山云雨冰泉鸡尾酒","品阶":"紫","出处":"酒神","类别":"丹药饮食","落点":"生效状态","说明":"壬水圣徒调制的迷蒙云雾灵酒，饮后水冰魂力流转速度大涨，且精神之海如覆柔云抗震。"},{"名称":"圣盟五阶凝灵金丹","品阶":"紫","出处":"神印王座","类别":"丹药饮食","落点":"魂力等级","说明":"圣魔大陆药师塔炼制的纯正灵力金丹，在斗罗中可无副作用稳升一级魂力并纯化光明亲和。"},{"名称":"金丝魔兽肉排百花酿","品阶":"紫","出处":"冰火魔厨","类别":"丹药饮食","落点":"生效状态","说明":"融念冰中阶代表魔厨药膳，将狂暴兽肉化为绕指柔丝，食后大幅夯实肉身根基与魔武协调。"},{"名称":"万年鲸胶（紫金琥珀）","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"罕见万年深海巨鲸脑胶，灿若紫金琥珀，烈火炙化服食可大幅强健筋骨经脉与魂环年限承压。"},{"名称":"暗金恐爪熊精血（一滴）","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"顶级强攻凶兽族群万年个体心头精血，炼化后双臂气血暴涨，近战撕裂力与利爪锋芒显著提升。"},{"名称":"天梦遗蜕精神冻髓","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"精神力","说明":"天梦冰蚕蜕皮残留的一小团温和精神冰髓，毫无暴戾怨念，吸收后直接拓宽识海并涨精神力。"},{"名称":"幻境智慧头骨（时年遗）","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"万年梦魇魂兽所出头部魂骨，增幅精神力并附迷幻困敌魂骨技，令同阶对手深陷真实幻象。"},{"名称":"风翼鬼虎疾影右腿骨","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"八千年鬼虎所遗敏攻右腿骨，融合后大幅提升短距突进速度，并附鬼影折跃闪避魂骨技。"},{"名称":"大地暴龙厚土左臂骨","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"九千年亚龙魂兽左臂骨，赋予左拳沉岳重击与岩盾格挡之效，极适强攻与防御系中坚魂师。"},{"名称":"银英兽空间银羽（三枚）","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"蕴含纯净空间波动的罕见魂兽主羽，炼器可扩容储物空间，参悟可微增空间瞬移轨迹预判。"},{"名称":"黄金玳瑁玄水残壳","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"万年水土双系黄金玳瑁背甲核心块，制成圆盾或胸甲后对水火冲击与钝器重砸防御惊人。"},{"名称":"龙谷千载龙魂草","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"精神力","说明":"吸收龙谷陨落真龙残魂生长的奇异紫草，炼化可壮大精神之海并添一缕淡淡真龙威压。"},{"名称":"龙谷真龙遗骨淬体粉","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"生效状态","说明":"研磨自龙谷外围真龙指骨的灿金骨粉，融沸血药浴可大幅强化骨骼硬度与气血雄浑度。"},{"名称":"传灵塔本命魂灵契约卷","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"精神力","说明":"伊莱克斯残篇演化之高阶平等灵魂契卷，缔结或重签一枚魂灵使其少占半数精神之海负荷。"},{"名称":"三千年冰碧蝎魂灵球","品阶":"紫","出处":"斗罗","类别":"奇物","落点":"魂环","说明":"保留灵智的极北三千年冰碧蝎橙色魂灵，斗2末起可契约代环，斗1折为自愿三千年冰系魂环。"},{"名称":"五千年火焰狮王魂灵球","品阶":"紫","出处":"斗罗","类别":"奇物","落点":"魂环","说明":"威猛炽烈的五千年火焰狮王魂灵，赋予狂暴火狮扑击魂技；斗1折算为自愿五千年火系魂环。"},{"名称":"万年三眼魔狐迷魂珠","品阶":"紫","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"精神系万年三眼魔狐眉心内丹珠，佩于额前发冠可增幅精神魅惑与探测距离，并挡一次刺神。"},{"名称":"万年人面魔蛛八棱毒囊","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"完整剥离的万年人面魔蛛神经剧毒腺体，可供毒魂师修炼吞噬，或淬造威胁魂圣的剧毒暗器。"},{"名称":"万年胭脂软筋蟒蜕皮","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"粉红柔滑却刀剑难伤的万年奇蟒完整蜕皮，裁制贴身软甲可卸去四成物理钝击并防毒雾渗透。"},{"名称":"万年雷鸣阎狱藤残节","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"雷劫中崩落的一截万年雷藤焦木，内蕴狂暴紫雷本源，雷系魂师参悟可淬炼魂技麻痹爆破力。"},{"名称":"万年黄金比蒙指骨坠","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"行囊","说明":"上古撕天兽族遗留的一截暗金指骨，贴胸佩戴激发凶悍气血共鸣，肉搏对拼时力量微涨一筹。"},{"名称":"深海万年魔鬼鱼匿影皮","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"深海沟万年魔鬼鱼背皮制成的光学迷彩披风，夜色与深海中静止不动时可大幅折曲光线隐身。"},{"名称":"天龙星高阶龙兽血晶","品阶":"紫","出处":"斗罗","类别":"血脉精粹","落点":"生效状态","说明":"龙马星系高阶龙兽凝练的气血红晶，封号及以上强者炼化可充盈气血烘炉并稳固肉身生机。"},{"名称":"控鹤擒龙法诀","品阶":"紫","出处":"斗罗","类别":"功法","落点":"功法","说明":"唐门内门至柔控劲绝学，隔空牵引摄物、借力打力偏转敌方暗器与强攻，巧劲精妙绝伦。"},{"名称":"蝠翼轮回暗器秘谱","品阶":"紫","出处":"斗罗","类别":"功法","落点":"功法","说明":"唐门高阶弧线并发手法，令投出的飞刀或魂技呈诡异弧度绕过正面盾牌从背后合围袭敌。"},{"名称":"子母追魂夺命胆（一对）","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"独孤博毒功与唐门机巧结晶，双球碰撞爆开化骨剧毒浓雾并迸射数百夺命毒针，魂帝亦怵。"},{"名称":"唐门玄天宝录·毒经篇","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"唐门药毒两道核心典籍，详录天下奇毒相生相克与解毒丸炼法，药理毒术造诣直入宗师境。"},{"名称":"魂导化诸葛神弩炮","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"绝世唐门时期融聚能法阵与机括的改良重弩，齐射四十八道高爆破甲光矢，集火威慑魂帝。"},{"名称":"飞蝗如意百锻暗器袋","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐门执事佩带的十立方米速取暗器袋，意念微动即自动将指定暗器送入掌心，换弹零迟滞。"},{"名称":"五级霸虎炼魂刀","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"嵌万年虎类兽魂晶石的厚背战刀，斩击可蓄积狂暴刀势并伴虎啸震慑心神，近战劈斩极刚猛。"},{"名称":"五级高空喷射飞行翼","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"流线型秘银双翼，具备高速巡航与空中急停变向性能，助中阶魂师搏击长空堪比飞行系魂王。"},{"名称":"五级金光罩防御腰带","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"环腰嵌八枚黄玉核心的持续型护身魂导器，撑开全身鸡蛋壳状坚韧光幕，稳抗魂王狂轰滥炸。"},{"名称":"六级死神射线发生器","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"仿死神塔核心缩制的肩炮魂导器，凝聚暗紫湮灭光束远距狙杀，具备极强的腐蚀穿透杀伤力。"},{"名称":"六级密封奶瓶与阵图","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"轩梓文划时代杰作，可储存他人或异种魂力久置不散，附完整制造图纸，战略补给价值连城。"},{"名称":"六级冰爆术核心法阵图","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"极寒控场与连锁引爆结合的高阶魂导阵图，研透后可制造寒冰陷阱与高威冰属性定装弹。"},{"名称":"列榜刻刀·智慧之刃","品阶":"紫","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"列榜刻刀排名末席却极适合稳神定心之名刀，握刀铭刻时杂念全消，五至七级核心成率大涨。"},{"名称":"六级审判天平束缚器","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"明德堂特种控制魂导器，投出重力失衡力场压制十米方圆目标，令魂帝以下行动迟缓如负重山。"},{"名称":"六级子母追踪飞弹匣","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"锁定目标精神气机后连射六枚小型追踪魂导飞弹，拐弯追击敏攻系对手直至命中引爆。"},{"名称":"紫极魔瞳（纵观境篇）","品阶":"紫","出处":"斗罗","类别":"功法","落点":"精神力","说明":"唐门瞳术第二大境界法门，修成后视野开阔入微、慢放高速敌招，并可凝紫极神光刺伤敌识海。"},{"名称":"星光蓝宝石储物戒","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"史莱克城顶尖空间魂导师手制钻戒，内辟一百立方米规整储物空间，滴血认主外人难强启。"},{"名称":"七级定装炮弹·烈阳弹","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"单枚七级战略烈火定装弹，引爆化作直径百米赤阳火海，重创武魂真身初开的魂圣强者。"},{"名称":"唐门暗影无踪斗篷","品阶":"紫","出处":"斗罗","类别":"器物","落点":"行囊","说明":"斗3唐门敏堂高阶制式魂导披风，融合折光、敛温与屏蔽魂力波动三重阵纹，潜行暗杀良品。"},{"名称":"高阶魂导核心稳压秘录","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"日月皇家魂导师团内部教材，专解七八级多核阵眼排斥难题，大幅减少研制高阶装备报废率。"},{"名称":"辉煌年代骑士圣剑","品阶":"紫","出处":"神印王座","类别":"器物","落点":"行囊","说明":"秘银混光明魔晶铸就的辉煌级双手骑士重剑，在斗罗中对光明魂力增幅三成且斩邪破煞极利。"},{"名称":"霸王弓凝形重战弓","品阶":"紫","出处":"天珠变","类别":"器物","落点":"行囊","说明":"浩渺宫名弓仿制重器，注入魂力即凝破甲气箭，射程逾三里且箭矢自带螺旋震荡破盾劲。"},{"名称":"灵锻深海沉银髓","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"经大宗师赋予真灵生命的银白沉银核心，魂力契合度逾九成，乃铸造一二字斗铠与重宝极品主材。"},{"名称":"灵锻光暗神金合胚","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"兼具圣光与幽暗延展性的罕见灵锻合金，适合制作双属性魂导器核心或高阶本命战兵。"},{"名称":"灵锻有灵秘银锻造双锤","品阶":"紫","出处":"斗罗","类别":"器物","落点":"辅助职业","说明":"通体赋予灵性的秘银重锤一对，挥锤时自动共鸣魂力节律，大幅提升灵锻与冲击魂锻成功率。"},{"名称":"一字斗铠全套铭刻蓝图","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"史莱克内院标准一字斗铠设计、锻造、铭刻与融合四位一体全图，斗铠相关辅修造诣大幅精进。"},{"名称":"紫级强攻机甲全套图纸","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"联邦主力军团紫级近战强攻机甲完整制造蓝图，含高出力核心与合金装甲排布，军工造诣大涨。"},{"名称":"空源晶碎屑（空间原石）","品阶":"紫","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"龙马星系空之虫伴生奇石碎块，蕴纯粹空间之力，可大幅扩容储物魂导器或微增空间波动感知。"},{"名称":"流星级星际护卫舰阵图","品阶":"紫","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"斗4小型高速星际护卫舰推进与偏导护盾阵列蓝图，研读可大幅提升大型联动魂导阵设计水平。"},{"名称":"分心控制（五窍散之心）","品阶":"紫","出处":"斗罗","类别":"功法","落点":"功法","说明":"七宝琉璃宗中坚秘传，一心五用收放自如，无论是群体辅助、多线控兽还是齐射魂导器皆如臂使指。"},{"名称":"蓝电真龙单臂龙化秘篇","品阶":"紫","出处":"斗罗","类别":"功法","落点":"功法","说明":"玉元震一脉秘传气血催激之术，将全身魂力集中右臂模拟龙鳞化爪，短时攻击与雷抗暴涨五成。"},{"名称":"天斗皇家拍卖场紫金卡","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"天斗城顶级拍卖行贵宾不记名紫金晶卡，按当部折算一万五千金魂币或百万联邦币雄厚资金。"},{"名称":"聚宝阁内阁鉴宝通兑券","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"史莱克城聚宝阁阁主签发的金丝防伪礼券，按当部折算两万两千金魂币或百五十万联邦币。"},{"名称":"夕水盟黑市暗金不记名筹","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"日月帝国最大地下商盟流通的高额暗金筹码，折算两万八千金魂币或等值联邦币，来路隐秘。"},{"名称":"唐门外堂大宗军械定金匣","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"帝国采买诸葛神弩整编营预付的沉重金票匣，折算三万两千金魂币或两百五十万联邦币。"},{"名称":"传灵塔暴动期特赏紫卡","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"平息升灵台兽潮后传灵塔总部核发的紫晶储值卡，折算三百万联邦币或三万六千金魂币。"},{"名称":"森罗星跨星商盟汇兑票","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"斗罗与森罗双星贸易总会承兑汇票，按当部折算四万两千金魂币或四百万联邦币充裕财力。"},{"名称":"海神阁宿老外派公费匣","品阶":"紫","出处":"斗罗","类别":"器物","落点":"钱包","说明":"海神阁供内院宿老游历大陆采买奇珍的备用金，折算五万金魂币或五百万联邦币；神界折神晶。"},{"名称":"冰火同源冥想初卷","品阶":"紫","出处":"冰火魔厨","类别":"功法","落点":"功法","说明":"融念冰早年将水火两股互斥魔力在经脉中分流并行不悖的修炼法，大幅缓解双属性或异力冲突。"},{"名称":"体珠拓印·翡翠巨力护腕","品阶":"紫","出处":"天珠变","类别":"奇物","落点":"行囊","说明":"镶嵌力量属性体珠拓印晶石的墨绿护腕，佩戴后双臂基础挥击力道与格挡稳定性提升两成。"},{"名称":"杨无敌破魂枪意记忆","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"破之一族族长一往无前、聚全身魂力于枪尖一点破面的巅峰枪意，同阶护罩极易被洞穿。"},{"名称":"楼高暴雨梨花狂思录","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"神匠楼高以身殉炉前顿悟深海沉银塑形与超精密簧片的绝笔记忆，暗器与铸造造诣大进。"},{"名称":"宁风致联战增幅记忆","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"七宝宗主统筹封号大战、精准预判战局流转的指挥与增幅记忆，团战统筹与识海掌控暴涨。"},{"名称":"尘心平生破障剑悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"剑道尘心晋入超级斗罗时斩破心障的凌厉一剑记忆，领悟后器武魂或剑招穿透威能大涨。"},{"名称":"古榕空间卸力体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"骨斗罗借细微空间褶皱偏转敌方致命杀招的护道记忆，大幅增强空间感知与绝境卸伤能力。"},{"名称":"独孤博毒入骨髓记忆","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"毒斗罗将浑身剧毒凝入魂骨收放自如的蜕变记忆，彻底理顺体内异种毒力并增控毒威势。"},{"名称":"唐晨昊天九绝感悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"陆地无敌早年横扫魂师界的空、封、贯、透、缠、震九字发力真意，重兵与强攻战技蜕变。"},{"名称":"千道流六翼静心手札","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"天使大供奉百年守殿澄澈无垢的圣光冥想记忆，大涨精神之海纯度并涤荡阴邪负面状态。"},{"名称":"比比东噬魂控场体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"教皇统御万蛛蛛网封锁四方并蚕食对手魂力的霸道战阵记忆，控制系群战锁敌威能大增。"},{"名称":"海幻斗罗织梦体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"海神七圣柱之一海幻斗罗真假交织的精神幻境构建记忆，精神力点数与幻术抗破能力齐涨。"},{"名称":"玄子饕餮化劲体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"98级饕餮斗罗以浑厚土气血吞纳敌方冲击波并反震的体悟，强攻肉搏抗打击能力骤升。"},{"名称":"轩梓文高阶探测研发记","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"模拟精神探测共享打造八级全地形雷达魂导器的核心推演记忆，精密魂导研发造诣跃升。"},{"名称":"镜红尘金蟾控金记忆","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"明德堂主融合数十件高阶魂导器于一身、随念瞬发的金属操控记忆，魂导实战威能大增。"},{"名称":"季绝尘纯粹痴剑意","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"以平凡铁剑硬撼极致武魂的舍生纯粹剑意，融入精神之海后攻伐锐气与破防意志暴涨。"},{"名称":"伊莱克斯凝珠护识篇","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"死灵圣法神早年凝聚灵魂念珠稳固残魂的秘法记忆，重创识海时可保灵台不溃并缓复神思。"},{"名称":"冰帝极寒爆发体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"四十万年冰碧帝皇蝎压缩极致寒气瞬间引爆冰皇之怒的凶兽本能，冰系爆发穿透大增。"},{"名称":"熊君撕天狂暴爪意","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"星斗凶兽熊君暗金恐爪撕裂空间的凶戾发力记忆，近战利爪或斩击破甲撕裂威势骇人。"},{"名称":"牧野本体震脉体悟","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"本体宗主引动浑身窍穴气血共振激潜的秘传记忆，肉身爆发力与吸收魂环体魄承压大涨。"},{"名称":"臧鑫多情困敌心诀","品阶":"红","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"唐门斗罗殿主以情丝化无形精神丝网牵制强敌的控场记忆，精神控制类魂技韧性倍增。"},{"名称":"鬼雕一刀千切记忆","品阶":"红","出处":"冰火魔厨","类别":"修行记忆","落点":"辅助职业","说明":"融念冰鬼雕神刀一息千切入微的巅峰刀工与精神锁定记忆，无论铭刻法阵或近战破招皆妙绝。"},{"名称":"姬动冷傲必杀炎拳记","品阶":"红","出处":"酒神","类别":"修行记忆","落点":"功法","说明":"烈焰君王于绝境中冷静锁定唯一死穴轰出毁灭炎拳的战斗记忆，单点必杀破绽捕捉力大涨。"},{"名称":"六绝神芒拓印心得","品阶":"红","出处":"天珠变","类别":"修行记忆","落点":"功法","说明":"周维清流转风雷暗空多属性劲力而不冲突的调和记忆，大幅降低异种魂力或双武魂互斥感。"},{"名称":"雪色天鹅吻","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"冰火异种仙品，本身无毒无补，却能将生灵体内潜藏药力或奇毒瞬间激发百倍，奇险亦奇用。"},{"名称":"混元仙草","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"冰火两仪眼中正浑厚仙品，兼容一切武魂属性，服之浑身经脉浑圆如意并直进魂力修为。"},{"名称":"墨玉神竹（仙品主笋）","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"冰火防御与坚韧属性仙品，炼化后大幅提升武魂坚固韧性，或令器武魂、植物武魂晋品蜕变。"},{"名称":"烈火杏娇疏火灵籽","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"酷热泉畔烈火杏娇疏结出的赤金灵籽，炼化可赋予极强火焰抗性并令火系魂技蜕变炽烈。"},{"名称":"八角玄冰草寒晶蕊","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"极寒泉心八角玄冰草凝结的冰蓝花蕊，炼化后寒毒不侵，并大幅提升冰水系魂技冰封威能。"},{"名称":"绮罗郁金香金露","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"萃取自仙品花心的一滴华贵金露，温和洗涤武魂本源瑕疵，助顶级以下武魂向更高品质跃迁。"},{"名称":"万年玄冰髓（拇指块）","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"极北万载冰窟核心凝结的乳白寒髓，冰属性魂师炼化魂力大进且寒意纯化，余者可铸神兵。"},{"名称":"夺天造化丹（史莱克）","品阶":"红","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"海神阁耗费多株万年灵草秘炼的圣药，可重塑受损经脉本源并助魂帝至封号稳升一级。"},{"名称":"黄金古树生命嫩枝","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"蕴含浓郁黄金树生命本源的鲜活细枝，携之持续温养识海气血，危急时炼化可瞬间愈合重创。"},{"名称":"精灵星翡翠生命泉滴","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"精灵星生命古树根系汇聚的浓缩泉滴，服后生命亲和度暴涨，长期冥想回复与自愈力显著提升。"},{"名称":"天龙星下品龙力晶柱","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"龙力厅凝结的纯正空间龙气晶柱，引气淬体可大幅拔高肉身气血强度与龙威抗压底蕴。"},{"名称":"九彩神雷锻体稀释液","品阶":"红","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"封存一丝微弱元素雷劫淬体余韵并融生命液调和的宝剂，忍麻痹炼化后雷抗与经脉韧性大涨。"},{"名称":"自然女神祈福灵露","品阶":"红","出处":"斗罗","类别":"丹药饮食","落点":"精神力","说明":"永恒之树赐下的高纯度生命甘霖，涤荡灵魂暗伤并大幅增长精神之海生机与草木亲和。"},{"名称":"毁灭凝液调和紫晶饮","品阶":"红","出处":"斗罗","类别":"丹药饮食","落点":"生效状态","说明":"稀释万倍的紫雷毁灭气息配生命泉水封存，五段与四段强者饮之可磨砺魂核硬度与破灭杀意。"},{"名称":"龙肝凤髓百味魔厨羹","品阶":"红","出处":"冰火魔厨","类别":"丹药饮食","落点":"生效状态","说明":"融念冰以九阶亚龙肝与火凤髓烹制的绝世药膳，食后气血精神双双暴涨并拓宽魂环年限承压。"},{"名称":"大地女神的叹息仙酿","品阶":"红","出处":"酒神","类别":"丹药饮食","落点":"天赋能力","说明":"姬动融合戊土与己土魔力调出的传世鸡尾酒，饮后厚土护脉，防御抗性与大地亲和永久小涨。"},{"名称":"爆裂焚烧之火焰右臂骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"万年火龙系精品右臂魂骨，大幅提升火属性爆发力，附魂骨技火焰爆裂拳，近战轰击威猛绝伦。"},{"名称":"六翅紫光翼（外附魂骨）","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"罕见背生六翼可成长外附魂骨，赋予高空疾速飞行与紫光羽刃攒射，随修为渐次进化提速。"},{"名称":"冰碧蝎左臂骨（极致寒）","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"极北三万年冰碧蝎王所出左臂骨，附冰皇护手与极寒冰锥技，大幅强化冰属性控制与近战防御。"},{"名称":"万年冰熊王庇护躯干骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"极北冰熊王族群五万年躯干魂骨，体魄防御与抗寒暴涨，附冰神护体盾技可抵御重创冲击。"},{"名称":"黄金之芒左臂骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"罕见纯正光明属性万年左臂骨，激发璀璨黄金光束远程贯穿强敌，对邪魂师具翻倍克制奇效。"},{"名称":"万年邪眼外附触手骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"邪魔森林三万年邪眼暴君所遗奇异外附骨，兼备精神震荡射线与灵活缠绕格挡，随主成长。"},{"名称":"千钧蚁皇大力右臂骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"九万年千钧蚁皇遗骨，蕴含恐怖纯粹神力，融合后右臂力拔山兮，重兵器挥击破防威势倍增。"},{"名称":"青影神鹰极速左腿骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"六万年天空敏攻魂兽左腿骨，赋予踏风连闪与裂风腿刃双效，高空转向与追击速度冠绝同阶。"},{"名称":"三万年赤王三首精血","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"星斗三头赤魔獒一脉浓缩心头宝血，炼化后火抗与凶悍气血暴涨，近战扑击自带灼热火煞。"},{"名称":"万年泰坦雪魔王骨髓","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"极北三大天王族群上古巨人血脉寒髓，淬炼肉身可获巨力体魄与极寒强抗，大增越环吸收底蕴。"},{"名称":"十万年魔魂大白鲨精血","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"海神坐骑族群十万年海魂兽无怨赠血一滴，炼化后瀚海亲和、肉身恢复力与破浪体魄大幅跃升。"},{"名称":"翡翠天鹅生机羽露","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"生效状态","说明":"碧姬梳理主羽时凝落的一滴碧绿生命精粹，服之洗去陈年暗伤沉疴，令气血生机焕然充盈。"},{"名称":"人鱼公主海魂晶泪","品阶":"红","出处":"斗罗","类别":"奇物","落点":"精神力","说明":"深海人鱼公主丽雅一族纯粹灵魂之泪，融入识海大幅增长精神力点数，并附清歌安魂抗魅之效。"},{"名称":"万年霸王龙魂灵晶球","品阶":"红","出处":"斗罗","类别":"奇物","落点":"魂环","说明":"传灵塔镇塔珍品三万年霸王龙黑色魂灵，赋予强悍龙威增幅与撕裂技；斗1折自愿三万年魂环。"},{"名称":"万年翠魔鸟杀戮头骨","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"五万年凶禽头部魂骨，提升动态锁定视力与精神穿透，附翠魔破空刺魂技，专破护体防御。"},{"名称":"黄金狮子王瑞气精血","品阶":"红","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"星斗黄金狮子族群高纯精血，炼化可激发光明与力量双重气血潜质，兽武魂品质亦得滋养。"},{"名称":"深红之域净滤血晶核","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"斗4深红生物高阶核心经黄金龙枪彻底抹去神识怨念的生命能量晶，炼化可暴涨气血与魂力。"},{"名称":"九阶光耀独角兽心血","品阶":"红","出处":"神印王座","类别":"血脉精粹","落点":"天赋能力","说明":"圣魔大陆神圣独角兽自愿赐予的金色圣血，在斗罗中大幅提升光明亲和、自愈速度与破邪威能。"},{"名称":"孔雀翎（玄铁机匣）","品阶":"红","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐门机括暗器排名第三，开匣绚丽如孔雀开屏，瞬射三百六十五枚十类奇针，魂圣亦难全身而退。"},{"名称":"阎王帖（玄阴毒针匣）","品阶":"红","出处":"斗罗","类别":"器物","落点":"行囊","说明":"唐门内门令人闻风丧胆的剧毒手法暗器三支，极阴寒毒融魂力瞬破护罩，沾血即封冻心脉。"},{"名称":"一千零一夜手法图谱","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"功法","说明":"唐门手法暗器排名第三绝学，双手幻化漫天残影瞬息齐发百枚暗器，交织封死四方一切退路。"},{"名称":"暴雨梨花针全套总图","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"楼高毕生追索的唐门第二机括暗器核心构造详图，吃透后暗器、精密魂导与机甲关节造诣跃升。"},{"名称":"七级坚韧之壁重装盾","品阶":"红","出处":"斗罗","类别":"器物","落点":"行囊","说明":"嵌入三枚万年土系魂兽晶核的巨型折叠魂导盾，立盾生根后可正面硬撼魂斗罗狂暴强攻。"},{"名称":"七级诸神黄昏重炮图","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"日月帝国攻城级超远距聚能重炮核心法阵图，掌握多级加速膛线与爆裂聚焦，军工魂导大涨。"},{"名称":"八级流星赶月飞行翼","品阶":"红","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"明德堂精品八级高空极速魂导翼，瞬间爆发音速突进并附流光偏转力场，封号以下莫能追及。"},{"名称":"八级联动魂导炮台阵图","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"霍雨浩与和菜头名震战场的移动炮台母阵图谱，一人精神统御数十门重炮齐射，造诣直达八级。"},{"名称":"人形魂导器初代目图纸","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"轩梓文开创斗罗机甲纪元的初代人形魂导器手稿，融拟态关节与魂力回路，机甲设计造诣大进。"},{"名称":"列榜刻刀·龙鳞刀","品阶":"红","出处":"斗罗","类别":"法宝","落点":"辅助职业","说明":"列榜排名第十三之真龙逆鳞神刀，刀锋自带破甲龙威，刻画高阶稀有金属如切凝脂，成率暴涨。"},{"名称":"列榜刻刀·墨玉刀","品阶":"红","出处":"斗罗","类别":"法宝","落点":"辅助职业","说明":"列榜第十五位万年墨玉竹心刻刀，自带浑厚坚韧生机，铭刻斗铠与八级核心时极难崩碎走火。"},{"名称":"八级极冻冰封球（两枚）","品阶":"红","出处":"斗罗","类别":"器物","落点":"行囊","说明":"封存极致寒髓威能的一次性战略控场魂导球，引爆瞬间冰封五十丈天地，迟滞初阶封号斗罗。"},{"名称":"唐门鬼见愁破魂追命枪","品阶":"红","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"斗3唐门融合机括螺旋劲与八级穿透法阵的狙击长枪，三千米外无声狙击，专破护体斗铠盾。"},{"名称":"圣耀刀（光明魔厨刃）","品阶":"红","出处":"冰火魔厨","类别":"法宝","落点":"行囊","说明":"融念冰七刀之一仿制封灵光明名刃，在斗罗中既可净化食材邪毒烹制圣膳，挥斩亦发神圣刀芒。"},{"名称":"蓝雨·光之芙蓉圣剑","品阶":"红","出处":"神印王座","类别":"法宝","落点":"行囊","说明":"传奇级水光双属性精灵细剑，在斗罗中挥剑洒漫天光雨莲华，兼顾凌厉点刺与队友伤势抚平。"},{"名称":"阴阳混沌冕观想秘图","品阶":"红","出处":"酒神","类别":"秘卷图纸","落点":"功法","说明":"描绘十系阴阳魔力冠冕流转的玄奥图卷，在斗罗中观想可大幅提纯魂核凝练度并加速异力转化。"},{"名称":"魂锻天外陨铁核心","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"经圣匠魂锻产生灵魂回响的暗金陨铁核，自生护主灵韵，是打造二三字斗铠胸铠与重兵的至宝。"},{"名称":"魂锻冰神钢合金块","品阶":"红","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"融合极北寒髓完成魂锻的双金属神钢，对冰属性魂技具惊人增幅，铸剑造甲寒芒吞吐如活物。"},{"名称":"二字斗铠有灵增幅总图","品阶":"红","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"详述全身魂锻部件共鸣化翼、大幅增幅武魂真身的二字斗铠核心图纸，设计锻刻造诣跃居圣匠级。"},{"名称":"宇宙巡洋舰偏导护盾核","品阶":"红","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"斗4中型星际战舰副护盾发生器改装的单兵重宝，展开厚重球形能量障，硬扛封号斗罗狂轰。"},{"名称":"相思血泪胭脂乌绝石","品阶":"红","出处":"斗罗","类别":"奇物","落点":"行囊","说明":"相思断肠红根下浸润心血的伴生乌绝奇石，佩于胸口护持心脉不灭、辟易心魔幻术并温养武魂。"},{"名称":"马小桃邪火涤净涅槃羽","品阶":"红","出处":"斗罗","类别":"奇物","落点":"武魂","说明":"火凤凰褪去邪火浴火重生时遗留的赤金真羽，炼化可彻底涤除武魂躁火暗疵并增纯正火威。"},{"名称":"本体武魂白银觉醒圣髓","品阶":"红","出处":"斗罗","类别":"丹药饮食","落点":"武魂","说明":"本体宗秘传高阶潜能激发圣液，助本体武魂完成白银级二次觉醒，非本体亦令本源武魂凝实晋阶。"},{"名称":"海神阁黄金冥想蒲团","品阶":"红","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"以海神阁黄金古树气根编织的传世蒲团，盘坐冥想时修炼聚魂效率显著提升且识海宁静无波。"},{"名称":"七宝琉璃宗内库红钻卡","品阶":"红","出处":"斗罗","类别":"器物","落点":"钱包","说明":"宁宗主亲赐客卿长老的红钻通兑晶卡，按当部折算十五万金魂币或千五百万联邦币雄厚财力。"},{"名称":"星光拍卖场压轴竞拍金票","品阶":"红","出处":"斗罗","类别":"器物","落点":"钱包","说明":"专供竞拍万年魂骨与列榜刻刀的皇家授信金票，按当部折算二十二万金魂币或两千五百万联邦币。"},{"名称":"日月明德堂皇室特批金券","品阶":"红","出处":"斗罗","类别":"器物","落点":"钱包","说明":"日月皇帝御批研发九级魂导器的国库调拨券，折算三十万金魂币或三千五百万联邦币巨资。"},{"名称":"唐门斗魂堂无记名黑金卡","品阶":"红","出处":"斗罗","类别":"器物","落点":"钱包","说明":"唐门核心堂口跨大陆执行绝密任务的黑金储值卡，按当部折算四千万联邦币或三十八万金魂币。"},{"名称":"天龙星拍卖会紫晶通兑匣","品阶":"红","出处":"斗罗","类别":"器物","落点":"钱包","说明":"盛装高纯度天龙紫晶币的奢华秘匣，按当部折算五十万金魂币或六千万联邦币；神界折极品神晶。"},{"名称":"不死神功初篇（天珠炼穴）","品阶":"红","出处":"天珠变","类别":"功法","落点":"功法","说明":"周维清逆冲死穴重塑经脉的无上韧性功法初篇，忍剧痛修成后经脉宽阔倍增且重伤恢复极快。"},{"名称":"尘心断臂证道剑心","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"领域","说明":"剑斗罗断一臂而剑意通玄、晋入97级绝巅的无悔剑心记忆，领悟七杀剑势雏形且精神蜕变。"},{"名称":"古榕诡道护主记忆","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"骨斗罗毕生钻研空间穿梭与骨甲瞬移换位的巅峰感悟，习得后极擅绝境闪避与空间借位奇袭。"},{"名称":"唐昊炸环护犊一锤记","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"生效状态","说明":"武魂城前唐昊面对数名封号围剿轰出惊世一锤的无畏战意，危局激发可大幅增幅破防威势。"},{"名称":"比比东双生克噬记忆","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"史上第二位克制双生武魂反噬者的完整体悟，大幅稳固多武魂本源平衡，单武魂亦精纯魂核。"},{"名称":"千仞雪天使净心体悟","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"领域","说明":"千仞雪历经神考心魔淬炼后光明澄澈的领域体悟，化作神圣净化光域雏形，消融敌方魂力。"},{"名称":"唐晨杀戮血煞统御记","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"九十九级绝世斗罗镇压杀戮之都万千堕落者的磅礴气魄记忆，精神震慑与杀气掌控登峰造极。"},{"名称":"穆恩君临天下拳意","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"龙神斗罗融毕生修为所创至高精神意念战技记忆，气势压迫可令同阶对手未战先怯实力大打折扣。"},{"名称":"龙逍遥寂灭龙息体悟","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"黑暗圣龙极限斗罗纯粹而无邪气的极致黑暗运转记忆，大幅强化暗属性掌控与魂核凝聚底蕴。"},{"名称":"镜红尘九级防御构思","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"红尘堂主毕生心血凝成的九级触发式复合护盾阵列记忆，魂导与斗铠防御法阵造诣直逼大宗师。"},{"名称":"碧姬翡翠回天记忆","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"六十万年翡翠天鹅调动天地生命本源抚平致命创伤的治愈记忆，生命亲和与疗伤造诣暴涨。"},{"名称":"震华四字神锻融合记","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"当世唯一神匠将多种天锻金属融为一炉互不排斥的至高锻造记忆，锻造与斗铠成型率质变。"},{"名称":"云冥擎天射日枪悟","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"准神擎天斗罗凝聚天地气机化作贯日长虹的枪法记忆，习得自创绝技擎天一击，破阵无双。"},{"名称":"雅莉祈愿圣辉记忆","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"圣灵斗罗燃烧慈悲信念群体净厄回春的修行记忆，大幅强化治疗恢复效果与识海光明韧性。"},{"名称":"凌梓晨正反湮灭手札","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"唐门疯子阁主推演高能魂导压缩与能量对冲湮灭的科学记忆，高阶魂导与战舰武器造诣暴涨。"},{"名称":"江炜强升龙淬血记忆","品阶":"金","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"天龙首座引升龙柱本源锤炼金希双龙血脉的体悟，大幅提升血脉提纯效率与气血凝练度。"},{"名称":"七刀融情控火记忆","品阶":"金","出处":"冰火魔厨","类别":"修行记忆","落点":"精神力","说明":"融念冰以喜怒哀乐七情统御七柄神刀魔法的至高记忆，大幅提升精神控物与冰火元素亲和。"},{"名称":"晨曦剑灵共鸣记忆","品阶":"金","出处":"神印王座","类别":"修行记忆","落点":"功法","说明":"龙皓晨与光之晨曦血脉相连、人剑合一的圣引体悟，极大提升器武魂或魂灵契合度与光明威能。"},{"名称":"采儿轮回忘我一刺记","品阶":"金","出处":"神印王座","类别":"修行记忆","落点":"功法","说明":"死神眷顾者摒弃生死杂念、化万千杀机为一瞬净莲的刺杀记忆，单体突袭穿透力冠绝同阶。"},{"名称":"烈火杏娇疏","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"冰火两仪眼至阳仙品，火属性武魂服之可向极致之火蜕变进化，并获极高火焰免疫底蕴。"},{"名称":"八角玄冰草","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"冰火两仪眼至寒仙品，冰水属性武魂服之可向极致之冰蜕变晋品，寒气凛冽封冻同阶。"},{"名称":"地龙金瓜","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"冰火土龙双系仙品，蕴真龙地脉精气，助土系、兽类或亚龙武魂唤醒真龙血脉良性进化。"},{"名称":"九品龙芝","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"受龙神血脉余韵浸润万载的仙品灵芝，大幅壮大龙族血脉气血并助魂力修为连跨小阶。"},{"名称":"冰火万载钟乳髓","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"冰火泉底地脉万年交融凝出的双色石髓，洗髓伐毛、夯实双魂核根基并直增深厚魂力。"},{"名称":"冰极神晶源块","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"极北冰神陨落之地伴生神晶，蕴至纯冰元素本源，大幅拔高冰系威能或作神匠天锻辅材。"},{"名称":"海神岛圣柱潮汐神泉","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"精神力","说明":"海神殿下积蓄万载的澄澈圣泉一葫芦，洗涤神魂铅华，大涨精神之海纯度与瀚海亲和。"},{"名称":"深渊灵帝黑晶源核","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"精神力","说明":"深渊位面灵帝级纯粹灵魂晶核，经圣光净化后吸收可令精神力点数暴涨并冲击更高识海境界。"},{"名称":"森罗万象仙灵玉髓","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"魂力等级","说明":"斗4星际顶级仙灵结晶，蕴含浓郁仙灵之气，大幅温养神识魂核并提升高阶突破成功率。"},{"名称":"生命之源五行仙酿","品阶":"金","出处":"酒神","类别":"丹药饮食","落点":"魂力等级","说明":"姬动以千年五行圣果调制的绝代仙酒，饮后五行平衡圆融，魂力修为与生命底蕴双双大进。"},{"名称":"冰雪女神的微笑冰酪","品阶":"金","出处":"冰火魔厨","类别":"丹药饮食","落点":"精神力","说明":"融念冰注入至纯冰雪神思制成的传世甜品，食之精神之海澄澈蜕变，冰抗与悟性大幅跃升。"},{"名称":"三眼金猊瑞兽落毛","品阶":"金","出处":"斗罗","类别":"奇物","落点":"精神力","说明":"帝皇瑞兽额前脱落的一缕灿金绒毛，蕴含极致光明之火与命运亲和韵味，大幅壮大并澄澈识海。"},{"名称":"柔骨兔瞬移左臂骨","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"十万年柔骨魅兔左臂魂骨，附零消耗短距瞬移与三秒无敌金身两大神技，保命与近战切入绝品。"},{"名称":"邪魔虎鲸王破浪左腿骨","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"十万年深海霸主左腿骨，附虎鲸碎牙斩与瀚海狂涛突进双技，强攻爆发与海域战力暴涨。"},{"名称":"暗魔邪神虎外附尾钩骨","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"至凶异种魂兽所遗可成长外附邪神钩，兼备风雷邪暗撕裂与吞噬反哺潜能，单挑破防极凶悍。"},{"名称":"万年暗魔邪神虎本源黑珠","品阶":"金","出处":"斗罗","类别":"奇物","落点":"武魂","说明":"已抹去残魂夺舍隐患的至纯风雷空间暗黑宝珠，助兽类或暗雷系武魂打破品质桎梏良性进化。"},{"名称":"冰天雪女本源雪花晶","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"武魂","说明":"极北天地精气孕育的六棱本源冰晶，助冰属性武魂晋升极致之冰，或大幅拔高冰系魂技威能。"},{"名称":"火龙王炽炎龙髓（一缕）","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"武魂","说明":"冰火眼底火龙王遗骸析出的一缕真龙神髓，淬炼火属性或龙类武魂品质并铸就炽烈真龙气血。"},{"名称":"水龙王冰渊龙髓（一缕）","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"武魂","说明":"冰火眼底水龙王遗骸析出的一缕冰蓝龙髓，助冰水或龙类武魂本源蜕变并大涨元素掌控力。"},{"名称":"山龙王重力龙晶核","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"领域","说明":"龙族防御与大地之王陨落凝结的土黄龙晶，融合后展开沉岳重力控制领域，压制周遭强敌身法。"},{"名称":"雷鸣阎狱藤十万年雷种","品阶":"金","出处":"斗罗","类别":"奇物","落点":"魂环","说明":"历经万雷劫淬炼的紫金雷霆魂灵本源，可契约强力雷系魂灵，或令一枚既有魂环跃升两万年。"},{"名称":"银皇天马六翼外附骨","品阶":"金","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"天马星顶级圣兽血脉外附光翼，兼备星际虚空翱翔、神圣光盾与空间折跃，华贵非凡。"},{"名称":"皓月紫金血脉契约印","品阶":"金","出处":"神印王座","类别":"血脉精粹","落点":"天赋能力","说明":"奥斯汀格里芬净化去了毁灭戾气的地火水风多属性伴生血印，在斗罗中大幅增强多元素抗性与威能。"},{"名称":"菩提血凝炼秘法","品阶":"金","出处":"斗罗","类别":"功法","落点":"功法","说明":"唐门手法暗器排名第二绝学，逼出精血混巅峰魂力凝成血晶轰出，绽放血莲重创同阶封号强敌。"},{"名称":"佛怒唐莲核心制造总图","品阶":"金","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"唐门巅峰机括暗器绝密总纲，贯通异种能量压缩引爆至理，令暗器、定装炮弹与铸造造诣登顶。"},{"名称":"紫极魔瞳（浩瀚境篇）","品阶":"金","出处":"斗罗","类别":"功法","落点":"精神力","说明":"唐门瞳术凡间绝巅法门，精神之海浩瀚无垠、洞察秋毫本源，紫极神光升级为修罗魔光震碎神思。"},{"名称":"九级定装魂导炮弹·乌云","品阶":"金","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"日月帝国镇国级九级毁灭定装炮弹一枚，引爆雷云湮灭方圆数里，超级斗罗正面硬接亦遭重创。"},{"名称":"九级审判之剑（魂导重剑）","品阶":"金","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"圣灵教与明德堂合铸九级巅峰近战魂导器，可在神圣裁决与黑暗堕落双形态间切换，专斩强敌。"},{"名称":"九级日月神针（阴阳对）","品阶":"金","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"明德堂镇堂九级单体必杀魂导器，阳针炽烈破盾、阴针诡谲穿心，双针合璧令封号斗罗极难闪避。"},{"名称":"九级不破神盾核心总图","品阶":"金","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"孔德明亲校九级巅峰防御魂导器全套法阵图，参透后可独立研制九级护罩与三字斗铠防御核心。"},{"名称":"列榜刻刀·凶刀噬灵（净）","品阶":"金","出处":"斗罗","类别":"法宝","落点":"辅助职业","说明":"排名第五传奇刻刀经圣光彻底净化诅咒后的完好形态，锋锐冠绝金属界，铭刻九级与神锻无往不利。"},{"名称":"死神塔九级聚能微缩核","品阶":"金","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"抽离怨魂改以纯净晶石驱动的九级魂导主核，可镶入本命机甲或作为随身移动战略炮台能源。"},{"名称":"唐门天机百变千机匣","品阶":"金","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"斗3至斗4唐门堂主级灵锻魂锻复合武器匣，随念瞬变为重狙、双刃、圆盾或暴雨攒射形态。"},{"名称":"永恒旋律守护胸铠（封）","品阶":"金","出处":"神印王座","类别":"法宝","落点":"行囊","说明":"辉煌与不朽交织的圣骑士护心神铠投影，在斗罗中自动分担致命重击并反弹光明震荡波护主。"},{"名称":"天帝之锤精神战技全谱","品阶":"金","出处":"斗罗","类别":"功法","落点":"精神力","说明":"霍雨浩融昊天锤意入精神之海所创巅峰识海攻伐秘技，凝无形精神巨锤直轰敌方灵魂本源。"},{"名称":"天锻星神铁（斗铠主核）","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"历经元素雷劫洗礼赋命的天锻一品神金，自生法则脉动，乃铸造三四字斗铠与半神兵的不世神材。"},{"名称":"天锻炽阳神金块","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"引九天阳雷天锻而成的赤金神铁，蕴纯粹太阳真火灵智，铸成战兵斗铠后火光威能暴涨。"},{"名称":"三字斗铠领域共鸣圣图","品阶":"金","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"将斗铠核心法阵与魂师自身领域融为一体的三字斗铠总纲，令设计、铭刻与修理造诣臻至宗师巅峰。"},{"名称":"红级神级机甲设计母本","品阶":"金","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"斗罗联邦最高机密红级神级机甲全套构造与拟态共振图谱，吃透后机甲制造造诣直达大陆顶峰。"},{"名称":"空源晶（鸽卵完整源晶）","品阶":"金","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"龙马星系罕世完整空源晶，炼化后赋予高阶空间元素亲和、短距空间闪烁与破空裂隙感应奇能。"},{"名称":"银龙级星际战列舰主炮图","品阶":"金","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"斗4主力星际战列舰超大型反物质聚能主炮核心阵图，令超阶魂导阵列与能量压缩造诣登峰造极。"},{"名称":"分心控制（七窍恒之心）","品阶":"金","出处":"斗罗","类别":"功法","落点":"功法","说明":"七宝琉璃宗最高不传之秘，修成七窍玲珑恒定不移，可同控七道魂技、魂灵或九级魂导器瞬发。"},{"名称":"本体武魂黄金觉醒圣液","品阶":"金","出处":"斗罗","类别":"丹药饮食","落点":"武魂","说明":"毒不死与牧野两代宗主心血秘炼，助本体武魂直入黄金级二次觉醒，余者亦令武魂本源蜕变晋升。"},{"名称":"武魂城教皇殿特批黄金券","品阶":"金","出处":"斗罗","类别":"器物","落点":"钱包","说明":"镌刻六翼圣徽的最高资源调拨金券，按当部折算百万金魂币或一亿五千万联邦币倾城财力。"},{"名称":"九宝琉璃天下通商金印","品阶":"金","出处":"斗罗","类别":"器物","落点":"钱包","说明":"九宝商盟跨越万载的最高兑付赤金宝印，按当部折算百六十万金魂币或两亿联邦币巨额财富。"},{"名称":"史莱克海神阁战略黑金卡","品阶":"金","出处":"斗罗","类别":"器物","落点":"钱包","说明":"海神阁唯有阁主可批的重建级储备黑卡，按当部折算两亿五千万联邦币或两百万金魂币巨款。"},{"名称":"斗罗联邦星际开拓金票","品阶":"金","出处":"斗罗","类别":"器物","落点":"钱包","说明":"联邦议会采购护卫舰级别的专项无记名金票，折算三百万金魂币或四亿联邦币；神界折仙灵晶。"},{"名称":"光元素精灵圣契（雅婷源）","品阶":"金","出处":"神印王座","类别":"奇物","落点":"天赋能力","说明":"纯净光明元素凝聚的新生光精灵伴生契，在斗罗中化作不占魂环位的辅助光灵，大幅增幅光明与治愈。"},{"名称":"波赛西潮汐控海神悟","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"领域","说明":"海洋无敌波赛西借整片汪洋天地之力共鸣的绝巅记忆，化瀚海无量领域并令魂力操控臻至化境。"},{"名称":"千道流天空圣裁剑悟","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"天空无敌千道流凝大日圣辉斩落凡尘极巅一剑的记忆，大幅壮大识海并悟神圣裁决自创绝技。"},{"名称":"唐晨修罗半神剑意记","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"唐晨勘破魔障复苏清明时融昊天锤势入剑的半神体悟，杀伐意志与重器轻灵转换奥义无双。"},{"名称":"伊莱克斯死灵净化神识","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"光明之子蜕变为死灵圣法神的本源神识感悟一缕，浩瀚滋养精神之海并通晓灵魂净化真谛。"},{"名称":"帝天兽神龙爪撕天记","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"天赋能力","说明":"金眼黑龙王帝天受龙神亲授龙神爪的一缕本源记忆，化至强破空爪技并增龙威气血底蕴。"},{"名称":"雪帝冰极无双本源悟","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"功法","说明":"七十万年冰天雪女融帝剑、帝掌、帝寒天三大绝学于一炉的极寒记忆，冰系攻可控场皆登绝顶。"},{"名称":"邪帝时空湮灭之瞳记","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"精神力","说明":"近八十万年邪眼暴君主宰融时间迟滞入精神毁灭射线的记忆，精神之海质变并悟时空震魂秘技。"},{"名称":"孔德明十级神光阵悟","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"日月帝国供奉堂主推演十级银月神光罩的毕生魂导结晶，令魂导核心、斗铠与战舰阵法直通神匠。"},{"名称":"震华天锻引雷赋命记","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"辅助职业","说明":"神匠震华引七彩元素神雷赋予金属真正生命的巅峰记忆，贯通百锻至神锻全脉络锻造至理。"},{"名称":"云冥准神不灭枪心记","品阶":"彩","出处":"斗罗","类别":"修行记忆","落点":"领域","说明":"擎天斗罗独立自创准神之境、以一枪撑起史莱克苍穹的无上枪心，凝聚枪魂领域并壮大魂核。"},{"名称":"融念冰冰火同源神悟","品阶":"彩","出处":"冰火魔厨","类别":"修行记忆","落点":"功法","说明":"冰火魔厨打破水火不容铁律、令极冰与极火完美交融生生不息的本源体悟，双极操控冠绝寰宇。"},{"名称":"姬动阴阳五行相生悟","品阶":"彩","出处":"酒神","类别":"修行记忆","落点":"功法","说明":"酒神姬动推演丙火丁火化十系阴阳五行循环的创世级调和记忆，魂力生生不息且属性克制大增。"},{"名称":"水晶血龙参","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"绝世仙品药中之王，通体血红晶莹如龙，具塑体培元、逆转重创与脱胎换骨之浩瀚生机。"},{"名称":"黄金古树本源心叶","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"史莱克黄金古树核心孕育的璀璨金叶，融入体内源源不断滋养气血精神，铸就生生不息根基。"},{"名称":"天养晶石原髓（生命核）","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"天赋能力","说明":"龙马双星孕育的完整天养核心，蕴含纯粹创生进化能量，润养武魂、神识与肉身同步蜕变。"},{"名称":"永恒之树生命金果","品阶":"彩","出处":"斗罗","类别":"丹药饮食","落点":"魂力等级","说明":"位面生命核心结出的唯一金果，服之重塑无瑕生命本源、魂力直抵当阶巅峰并延展寿元底蕴。"},{"名称":"冰火两仪本源泉眼珠","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"生效状态","说明":"凝缩冰火双龙王万载泉眼精气的红蓝宝珠，携身修炼速度倍增且渐次铸就水火不侵神魔体。"},{"名称":"混沌之气温养灵露","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"武魂","说明":"神界中枢与龙神本源同源的一缕温和混沌甘露，洗涤武魂潜质上限，五段机缘可助超神进化。"},{"名称":"千年轮回十全十美神酿","品阶":"彩","出处":"酒神","类别":"丹药饮食","落点":"精神力","说明":"姬动巅峰之作，十系魔力化百世回甘，饮后精神之海与魂核本源完美圆融，悟性底蕴脱胎换骨。"},{"名称":"帝皇瑞兽命运灵眸印","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"精神力","说明":"三眼金猊命运之眼一缕本源烙印，融于眉心令精神之海蜕变升华，洞察敌招破绽并具极致抗魅。"},{"名称":"深海魔鲸王紫雷珠残核","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"近百万年深海霸主内丹残核，蕴浩瀚汪洋气血与毁灭紫雷，渐次炼化铸就半神级强横体魄底蕴。"},{"名称":"深海魔鲸王躯干骨（封）","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"准百万年霸主紫金躯干魂骨，随修为逐重解封瀚海雷霆护体与鲸吞山河绝技，肉身防御臻至绝巅。"},{"名称":"邪眼暴君主宰时空残瞳","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"近八十万年邪魔主宰所遗外附眼骨，赋予时空之光精神震慑与毁灭射线，精神攻伐冠绝大陆。"},{"名称":"山龙王躯干骨（封印态）","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"魂骨","说明":"九大龙王之一山龙王遗留神级龙骨，九重封印随境渐开，赋予山岳不朽防御与大地脉动恢复。"},{"名称":"升龙柱伴生七彩龙髓","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"武魂","说明":"龙界升龙柱核心析出的创生龙髓，彻底洗涤血脉与武魂潜质，五段机缘下可引动超神级进化。"},{"名称":"凶兽级魂灵契约金印","品阶":"彩","出处":"斗罗","类别":"奇物","落点":"魂环","说明":"封存自愿缔约的二十万年凶兽级纯粹魂灵本源，达瓶颈吸收可成橙金凶兽魂灵与极致双魂技。"},{"名称":"金龙王第一重气血本源印","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"剥离疯狂神识后的纯粹金龙王气血金印，随体魄成长逐层解封力量、自愈与百毒物理免疫底蕴。"},{"名称":"观音泪指诀真解残卷","品阶":"彩","出处":"斗罗","类别":"功法","落点":"功法","说明":"唐门暗器百解终极第一绝学，凝全身玄天功、精神与心念于一滴晶泪，无视同阶护体防御洞穿核心。"},{"名称":"十级银月神光罩总图","品阶":"彩","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"孔德明突破凡俗极限的十级准神魂导器完整核心蓝图，参透后魂导、斗铠与星舰阵法臻至人间绝顶。"},{"名称":"列榜榜首·轩辕刻刀（封）","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"辅助职业","说明":"魂导器列榜第一至高神刀封印态，引天地正气与雷霆法则入纹，辅助铭刻神级法阵且可斩破万邪。"},{"名称":"佛怒唐莲（九品魂导母匣）","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"万载唐门融天锻神金与仙草火种铸就的可温养再生母莲匣，每百日可自行孕育一枚巅峰唐莲。"},{"名称":"紫极神魔瞳本源传承晶","品阶":"彩","出处":"斗罗","类别":"奇物","落点":"精神力","说明":"贯通纵观、芥子、浩瀚直至神识化境的完整瞳术本源晶，渐次改造双眸并令精神之海质变升华。"},{"名称":"弑神级定装魂导炮弹（封）","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"永恒天空城镇世底牌微缩封印弹头，危亡之际引爆可荡平同大层次绝巅围剿，具毁天灭地之威。"},{"名称":"神锻超神七彩合金胚","品阶":"彩","出处":"斗罗","类别":"天材地宝","落点":"行囊","说明":"唐舞麟以七彩创生神雷完成神锻的自创生命神金，具自我修复与法则共鸣，可铸六字神级斗铠或半神器。"},{"名称":"四字斗铠天锻共鸣圣图","品阶":"彩","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"贯通全身天锻金属生命、魂核与血脉合一的四字斗铠无上圣卷，斗铠四大副职造诣直抵凡俗神匠绝巅。"},{"名称":"六字神级斗铠架构圣卷","品阶":"彩","出处":"斗罗","类别":"秘卷图纸","落点":"辅助职业","说明":"终极斗罗纪元融合神识、仙灵之气与神锻金属的六字斗铠终极母图，辅修设计铭刻直通神级大宗师。"},{"名称":"生态战舰生命维持主核","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"斗4顶尖神级星际母舰仿永恒之树打造的微缩生态核心，张开十里生命护盾并令范围内友军生机源源不绝。"},{"名称":"银龙王七元素亲和源核","品阶":"彩","出处":"斗罗","类别":"血脉精粹","落点":"天赋能力","说明":"古月娜本源剥离的一枚纯净七彩元素晶种，赋予火水土风光明黑暗空间七元素掌控，随境渐解奥义。"},{"名称":"黄金三叉戟海魂拓印（封）","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"功法","说明":"封存无定风波、千载空悠与一去不返戟招真意的海蓝晶戟投影，危局控场破阵冠绝同阶。"},{"名称":"修罗血剑杀伐剑匣（封）","品阶":"彩","出处":"斗罗","类别":"法宝","落点":"行囊","说明":"封存一缕纯粹审判杀伐剑气的暗红古剑匣，九重禁制随修为渐开，出鞘斩破同阶一切虚妄防御。"},{"名称":"龙马联邦天养晶战略母卡","品阶":"彩","出处":"斗罗","类别":"器物","落点":"钱包","说明":"以整矿天养晶石背书的星际最高无记名黑钻母卡，折算千万金魂币或十亿联邦币；神界折神晶源匣。"},{"名称":"万载唐门四海总库通兑令","品阶":"彩","出处":"斗罗","类别":"器物","落点":"钱包","说明":"历代唐门门主传世赤金财权秘令，按当部折算八百万金魂币或八亿联邦币富可敌国；神界折仙晶。"},{"名称":"晨露刀·冰雪女神叹息（封）","品阶":"彩","出处":"冰火魔厨","类别":"法宝","落点":"行囊","说明":"融念冰超神七刀之首封印投影，澄澈如冰泉晨露，执刀则冰元素欢呼雀跃，攻防与魔厨造诣双臻绝顶。"},{"名称":"正阳刀·火焰之神咆哮（封）","品阶":"彩","出处":"冰火魔厨","类别":"法宝","落点":"行囊","说明":"融念冰超神火刀封印投影，蕴至刚至阳创生神火，挥斩涤荡邪祟阴霾，火系魂技与锻造控火蜕变。"},{"名称":"梦幻天堂圣卫灵炉残核","品阶":"彩","出处":"神印王座","类别":"法宝","落点":"天赋能力","说明":"圣魔大陆神明遗迹孕育的伴生智慧灵炉核，融于胸口可吸收敌方能量转化为自身纯净魂力并护持心神。"},{"名称":"混沌本源天珠微核","品阶":"彩","出处":"天珠变","类别":"奇物","落点":"武魂","说明":"浩渺大陆龙神级混沌属性本源珠核，温和改造经脉与武魂潜质，令多属性魂力圆融进化潜力无穷。"},{"名称":"兰巴斯","品阶":"白","出处":"魔戒","说明":"精灵的远行干粮，一口便能充饥。猎魂途中可分给掉队的同伴，补体力赶路。限制：一包四份。","原始说明":"精灵的远行干粮，一口便能充饥。猎魂途中可分给掉队的同伴，补体力赶路。","限制":"一包四份。","落点":"行囊","强度段":[1,2]},{"名称":"照明术卷页","品阶":"白","出处":"葬送的芙莉莲","说明":"原作的照明魔法能在黑暗中点灯。在洞穴里可让魂力光团悬空照路，空出双手攀岩。限制：光团会暴露位置。","原始说明":"原作的照明魔法能在黑暗中点灯。在洞穴里可让魂力光团悬空照路，空出双手攀岩。","限制":"光团会暴露位置。","落点":"功法","强度段":[1,2,3]},{"名称":"水之果","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"遇击会溅出清水。在斗罗可冲去队友身上一小片灼热黏液，让治疗魂师接手。限制：仅一枚。","原始说明":"遇击会溅出清水。在斗罗可冲去队友身上一小片灼热黏液，让治疗魂师接手。","限制":"仅一枚。","落点":"行囊","强度段":[1,2]},{"名称":"巧克力蛙","品阶":"白","出处":"哈利·波特","说明":"被施了魔法的蛙形糖果会跳走。可以在营地餐桌上用它练习初次外放魂力的准头。限制：吃掉即消耗。","原始说明":"被施了魔法的蛙形糖果会跳走。可以在营地餐桌上用它练习初次外放魂力的准头。","限制":"吃掉即消耗。","落点":"行囊","强度段":[1,2]},{"名称":"风之寻宝罗盘","品阶":"白","出处":"原神","说明":"风之寻宝罗盘能指引附近宝箱。在斗罗可循风查找藏在废营里的物资箱。限制：只认近处未封印的箱子。","原始说明":"风之寻宝罗盘能指引附近宝箱。在斗罗可循风查找藏在废营里的物资箱。","限制":"只认近处未封印的箱子。","落点":"行囊","强度段":[1,2,3]},{"名称":"光亮术石子","品阶":"白","出处":"龙与地下城","说明":"附有光亮术的石子能发光。把它扔入遗迹岔井，可凭落点辨出水面与井底的高差。限制：光照一小时。","原始说明":"附有光亮术的石子能发光。把它扔入遗迹岔井，可凭落点辨出水面与井底的高差。","限制":"光照一小时。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"阿夕拉斯草叶","品阶":"白","出处":"魔戒","说明":"王叶草气味清新，可用于疗护。在斗罗捣碎敷用能缓和寒邪引起的昏沉，方便伤员应答。限制：一束用尽即止。","原始说明":"王叶草气味清新，可用于疗护。在斗罗捣碎敷用能缓和寒邪引起的昏沉，方便伤员应答。","限制":"一束用尽即止。","落点":"行囊","强度段":[1,2,3]},{"名称":"现形咒卷页","品阶":"白","出处":"哈利·波特","说明":"现形咒可显出隐形墨水。学成后用魂力轻点纸面，可读出驿站密信的隐字。限制：无法破高阶封印。","原始说明":"现形咒可显出隐形墨水。学成后用魂力轻点纸面，可读出驿站密信的隐字。","限制":"无法破高阶封印。","落点":"功法","强度段":[1,2]},{"名称":"木天蓼","品阶":"白","出处":"怪物猎人","说明":"艾露猫喜欢的植物。在斗罗可把对气味敏感的小型猫类魂兽引离险处。限制：一束只够留香片刻。","原始说明":"艾露猫喜欢的植物。在斗罗可把对气味敏感的小型猫类魂兽引离险处。","限制":"一束只够留香片刻。","落点":"行囊","强度段":[1,2]},{"名称":"史莱姆豆馅点心","品阶":"白","出处":"打了300年的史莱姆","说明":"亚梓莎一家做过史莱姆形的豆馅点心。在斗罗可作便携口粮，安抚刚撤出兽潮的小孩。限制：只是点心，不能召唤史莱姆。","原始说明":"亚梓莎一家做过史莱姆形的豆馅点心。在斗罗可作便携口粮，安抚刚撤出兽潮的小孩。","限制":"只是点心，不能召唤史莱姆。","落点":"行囊","强度段":[1,2]},{"名称":"行军丹","品阶":"白","出处":"仙剑奇侠传","说明":"战时常备恢复精力的药。在斗罗，止住擦伤渗血以继续短程赶路。限制：只适用小范围或轻度效果。","原始说明":"战时常备恢复精力的药。在斗罗，止住擦伤渗血以继续短程赶路。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"鼠儿果","品阶":"白","出处":"仙剑奇侠传","说明":"吃后补少量真气。在斗罗，低阶魂师入定前服下便于归拢散气。限制：只适用小范围或轻度效果。","原始说明":"吃后补少量真气。在斗罗，低阶魂师入定前服下便于归拢散气。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"引灵纸鹤","品阶":"白","出处":"凡人修仙传","说明":"纸鹤以灵力带路或传信。在斗罗，可让队友在能见范围内循纸鹤走到标记点。限制：只适用小范围或轻度效果。","原始说明":"纸鹤以灵力带路或传信。在斗罗，可让队友在能见范围内循纸鹤走到标记点。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"止血散","品阶":"白","出处":"斗破苍穹","说明":"萧家经营的寻常伤药。在斗罗，可处理猎魂途中轻微的擦伤。限制：只适用小范围或轻度效果。","原始说明":"萧家经营的寻常伤药。在斗罗，可处理猎魂途中轻微的擦伤。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"兽奶（石村小罐）","品阶":"白","出处":"完美世界","说明":"石昊幼时常饮兽奶。在斗罗，热饮可补刚练完基本功的孩童体力。限制：只适用小范围或轻度效果。","原始说明":"石昊幼时常饮兽奶。在斗罗，热饮可补刚练完基本功的孩童体力。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"灵摆","品阶":"白","出处":"诡秘之主","说明":"占卜者可用灵摆问简单问题。在斗罗，随携带者残魂气息微转，帮他找回漏掉的小物。限制：只作线索。","原始说明":"占卜者可用灵摆问简单问题。在斗罗，随携带者残魂气息微转，帮他找回漏掉的小物。","限制":"只作线索。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"彩虹石","品阶":"白","出处":"艾尔登法环","说明":"落地发光并随高差示警。在斗罗，探查崖边落差。限制：只适用小范围或轻度效果。","原始说明":"落地发光并随高差示警。在斗罗，探查崖边落差。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"照明石","品阶":"白","出处":"艾尔登法环","说明":"置地持续放亮。在斗罗，给撤离路留下灯点。限制：只适用小范围或轻度效果。","原始说明":"置地持续放亮。在斗罗，给撤离路留下灯点。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"抗火肝脏干","品阶":"白","出处":"艾尔登法环","说明":"食后火抗上升。在斗罗，临时保护进炉清障的手脚。限制：只适用小范围或轻度效果。","原始说明":"食后火抗上升。在斗罗，临时保护进炉清障的手脚。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"拟态赐福","品阶":"白","出处":"艾尔登法环","说明":"地面生成假赐福光影。在斗罗，用假魂光为同伴指歧路。限制：只适用小范围或轻度效果。","原始说明":"地面生成假赐福光影。在斗罗，用假魂光为同伴指歧路。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"引诱壶","品阶":"白","出处":"艾尔登法环","说明":"壶能诱引类人敌人。在斗罗，把遗迹守卫诱出伏位。限制：只适用小范围或轻度效果。","原始说明":"壶能诱引类人敌人。在斗罗，把遗迹守卫诱出伏位。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"月亮糖","品阶":"白","出处":"上古卷轴V","说明":"炼金食材可影响魔力与寒抗。在斗罗，少量入药缓解雪中手抖。限制：只适用小范围或轻度效果。","原始说明":"炼金食材可影响魔力与寒抗。在斗罗，少量入药缓解雪中手抖。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"莫拉藤菌","品阶":"白","出处":"上古卷轴V","说明":"炼金可配恢复魔力药。在斗罗，低阶回魂药的发酵料。限制：只适用小范围或轻度效果。","原始说明":"炼金可配恢复魔力药。在斗罗，低阶回魂药的发酵料。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"猫药水","品阶":"白","出处":"猎魔人3","说明":"让猎魔人能在黑暗中看见。在斗罗，潜入无光矿洞时辨石阶与水坑。限制：只适用小范围或轻度效果。","原始说明":"让猎魔人能在黑暗中看见。在斗罗，潜入无光矿洞时辨石阶与水坑。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"熊脂","品阶":"白","出处":"猎魔人3","说明":"某些剑油以熊脂调制。在斗罗，可为试锻粗钢保存锋口。限制：只适用小范围或轻度效果。","原始说明":"某些剑油以熊脂调制。在斗罗，可为试锻粗钢保存锋口。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"修理光粉","品阶":"白","出处":"黑暗之魂","说明":"用于修理武器和护甲。在斗罗，可临时补合钝口边的细裂。限制：只适用小范围或轻度效果。","原始说明":"用于修理武器和护甲。在斗罗，可临时补合钝口边的细裂。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"绿花草","品阶":"白","出处":"黑暗之魂","说明":"暂时加速精力恢复。在斗罗，短队战后护卫更快站稳步态。限制：只适用小范围或轻度效果。","原始说明":"暂时加速精力恢复。在斗罗，短队战后护卫更快站稳步态。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"橙橙果","品阶":"白","出处":"宝可梦","说明":"低体力时回复少量体力。在斗罗，补回斥候短跑后体力。限制：只适用小范围或轻度效果。","原始说明":"低体力时回复少量体力。在斗罗，补回斥候短跑后体力。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"桃桃果","品阶":"白","出处":"宝可梦","说明":"可解除中毒。在斗罗，治猎魂途中的轻微兽毒。限制：只适用小范围或轻度效果。","原始说明":"可解除中毒。在斗罗，治猎魂途中的轻微兽毒。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"莓莓果","品阶":"白","出处":"宝可梦","说明":"可解除灼伤。在斗罗，抹汁镇住低阶火擦伤。限制：只适用小范围或轻度效果。","原始说明":"可解除灼伤。在斗罗，抹汁镇住低阶火擦伤。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"樱子果","品阶":"白","出处":"宝可梦","说明":"可解除麻痹。在斗罗，让浅层雷麻的手指重新活动。限制：只适用小范围或轻度效果。","原始说明":"可解除麻痹。在斗罗，让浅层雷麻的手指重新活动。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"零余果","品阶":"白","出处":"宝可梦","说明":"可唤醒睡眠中的宝可梦。在斗罗，唤醒被低阶睡粉侵袭的守卫。限制：只适用小范围或轻度效果。","原始说明":"可唤醒睡眠中的宝可梦。在斗罗，唤醒被低阶睡粉侵袭的守卫。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"柿仔果","品阶":"白","出处":"宝可梦","说明":"可解除混乱。在斗罗，吃一枚稳住短时失向。限制：只适用小范围或轻度效果。","原始说明":"可解除混乱。在斗罗，吃一枚稳住短时失向。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"利木果","品阶":"白","出处":"宝可梦","说明":"解除冻结状态。在斗罗，可温开冻结的指节。限制：只适用小范围或轻度效果。","原始说明":"解除冻结状态。在斗罗，可温开冻结的指节。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"苹野果","品阶":"白","出处":"宝可梦","说明":"回复一个招式的使用次数。在斗罗，可续一次已会的低消耗魂技。限制：只适用小范围或轻度效果。","原始说明":"回复一个招式的使用次数。在斗罗，可续一次已会的低消耗魂技。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"驱虫喷雾","品阶":"白","出处":"宝可梦","说明":"短时减少野生低等级宝可梦遭遇。在斗罗，降低小型魂兽因营地气味误闯的机会。限制：只适用小范围或轻度效果。","原始说明":"短时减少野生低等级宝可梦遭遇。在斗罗，降低小型魂兽因营地气味误闯的机会。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"法师之手","品阶":"白","出处":"龙与地下城","说明":"召出能操作轻物的浮手。在斗罗，隔栏取回掉落的钥匙。限制：只适用小范围或轻度效果。","原始说明":"召出能操作轻物的浮手。在斗罗，隔栏取回掉落的钥匙。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"魔法伎俩","品阶":"白","出处":"龙与地下城","说明":"能做清洁、上色等小把戏。在斗罗，擦去魂导读数盘上的油灰。限制：只适用小范围或轻度效果。","原始说明":"能做清洁、上色等小把戏。在斗罗，擦去魂导读数盘上的油灰。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"修复术","品阶":"白","出处":"龙与地下城","说明":"修合物体的一处断裂。在斗罗，合拢取下后断裂的小齿轮。限制：只适用小范围或轻度效果。","原始说明":"修合物体的一处断裂。在斗罗，合拢取下后断裂的小齿轮。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"舞光术","品阶":"白","出处":"龙与地下城","说明":"造出几团可移动的微光。在斗罗，夜间给列队者各照一处落脚点。限制：只适用小范围或轻度效果。","原始说明":"造出几团可移动的微光。在斗罗，夜间给列队者各照一处落脚点。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"德鲁伊伎俩","品阶":"白","出处":"龙与地下城","说明":"可预示天气或点熄小火。在斗罗，在猎魂出发前看下一场雨的征兆。限制：只适用小范围或轻度效果。","原始说明":"可预示天气或点熄小火。在斗罗，在猎魂出发前看下一场雨的征兆。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"奇术","品阶":"白","出处":"龙与地下城","说明":"可放大嗓音、震动地面等。在斗罗，让驿道巡守在风里也听见集合口令。限制：只适用小范围或轻度效果。","原始说明":"可放大嗓音、震动地面等。在斗罗，让驿道巡守在风里也听见集合口令。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"传讯术","品阶":"白","出处":"龙与地下城","说明":"近距低语传给指定对象。在斗罗，两名贴墙斥候不张口互报一个方向。限制：只适用小范围或轻度效果。","原始说明":"近距低语传给指定对象。在斗罗，两名贴墙斥候不张口互报一个方向。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"神导术","品阶":"白","出处":"龙与地下城","说明":"帮助目标完成一次技巧检定。在斗罗，给新人一次调试精细魂阵的手稳。限制：只适用小范围或轻度效果。","原始说明":"帮助目标完成一次技巧检定。在斗罗，给新人一次调试精细魂阵的手稳。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"次级幻影","品阶":"白","出处":"龙与地下城","说明":"制造一个小幻影或短声。在斗罗，用假虫影引开找寻食物的低阶魂兽。限制：只适用小范围或轻度效果。","原始说明":"制造一个小幻影或短声。在斗罗，用假虫影引开找寻食物的低阶魂兽。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"神莓术","品阶":"白","出处":"龙与地下城","说明":"莓果能充饥并微量治疗。在斗罗，猎魂途中一枚顶一份干粮。限制：只适用小范围或轻度效果。","原始说明":"莓果能充饥并微量治疗。在斗罗，猎魂途中一枚顶一份干粮。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"无声仆役","品阶":"白","出处":"龙与地下城","说明":"召无形力做简单家务。在斗罗，在炼台旁空手递纱布与空瓶。限制：只适用小范围或轻度效果。","原始说明":"召无形力做简单家务。在斗罗，在炼台旁空手递纱布与空瓶。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"通晓语言","品阶":"白","出处":"龙与地下城","说明":"理解听到的语言和摸到的文字。在斗罗，读出陌生前朝碑文的字面意思。限制：只适用小范围或轻度效果。","原始说明":"理解听到的语言和摸到的文字。在斗罗，读出陌生前朝碑文的字面意思。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"鉴定术","品阶":"白","出处":"龙与地下城","说明":"辨认物品魔法与使用方法。在斗罗，找出无主魂导旧件原有的安全开关。限制：只适用小范围或轻度效果。","原始说明":"辨认物品魔法与使用方法。在斗罗，找出无主魂导旧件原有的安全开关。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"创造或销毁水","品阶":"白","出处":"龙与地下城","说明":"可造水或祛除少量水与雾。在斗罗，给断水营地备下少量洗伤用水。限制：只适用小范围或轻度效果。","原始说明":"可造水或祛除少量水与雾。在斗罗，给断水营地备下少量洗伤用水。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"净化饮食","品阶":"白","出处":"龙与地下城","说明":"净化食物和水中的毒与病。在斗罗，挽救一锅被低阶菌霉污染的旅食。限制：只适用小范围或轻度效果。","原始说明":"净化食物和水中的毒与病。在斗罗，挽救一锅被低阶菌霉污染的旅食。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"漂浮咒","品阶":"白","出处":"哈利·波特","说明":"令轻物升起并移动。在斗罗，托着伤药穿过倒塌的栅栏。限制：只适用小范围或轻度效果。","原始说明":"令轻物升起并移动。在斗罗，托着伤药穿过倒塌的栅栏。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"修复咒","品阶":"白","出处":"哈利·波特","说明":"接合折断的普通物件。在斗罗，拼起兽袭时碎掉的药碗。限制：只适用小范围或轻度效果。","原始说明":"接合折断的普通物件。在斗罗，拼起兽袭时碎掉的药碗。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"清理一新","品阶":"白","出处":"哈利·波特","说明":"洗去脏污。在斗罗，清整营帐防止血味引兽。限制：只适用小范围或轻度效果。","原始说明":"洗去脏污。在斗罗，清整营帐防止血味引兽。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"荧光闪烁","品阶":"白","出处":"哈利·波特","说明":"使杖尖发光。在斗罗，照着装备缝隙换下细针。限制：只适用小范围或轻度效果。","原始说明":"使杖尖发光。在斗罗，照着装备缝隙换下细针。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"防水防湿咒","品阶":"白","出处":"哈利·波特","说明":"可使雨水从物件上滑走。在斗罗，在雨中保持魂导镜头干爽。限制：只适用小范围或轻度效果。","原始说明":"可使雨水从物件上滑走。在斗罗，在雨中保持魂导镜头干爽。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"袋底洞烟斗草","品阶":"白","出处":"魔戒","说明":"夏尔居民栽培并用作烟草。在斗罗，少量气味可遮去营火焦味。限制：只适用小范围或轻度效果。","原始说明":"夏尔居民栽培并用作烟草。在斗罗，少量气味可遮去营火焦味。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"藤花香包","品阶":"白","出处":"鬼灭之刃","说明":"鬼惧紫藤花。在斗罗，可遮气味并驱避惧藤的小邪灵。限制：只适用小范围或轻度效果。","原始说明":"鬼惧紫藤花。在斗罗，可遮气味并驱避惧藤的小邪灵。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"军粮丸","品阶":"白","出处":"火影忍者","说明":"补充战斗所需查克拉与体力。在斗罗，执勤时少量含服可撑一次换班。限制：只适用小范围或轻度效果。","原始说明":"补充战斗所需查克拉与体力。在斗罗，执勤时少量含服可撑一次换班。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"变身术","品阶":"白","出处":"火影忍者","说明":"可变成其他人的外貌。在斗罗，练习仿写非命魂的伪装轮廓。限制：只适用小范围或轻度效果。","原始说明":"可变成其他人的外貌。在斗罗，练习仿写非命魂的伪装轮廓。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"眼镜咒具","品阶":"白","出处":"咒术回战","说明":"真希戴咒具眼镜可看见咒灵。在斗罗，替初学者显出微弱邪魂外缘。限制：只适用小范围或轻度效果。","原始说明":"真希戴咒具眼镜可看见咒灵。在斗罗，替初学者显出微弱邪魂外缘。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"希波库特草","品阶":"白","出处":"关于我转生变成史莱姆这档事","说明":"魔素环境下生长的高效药草。在斗罗，叶敷可以止小创出血。限制：只适用小范围或轻度效果。","原始说明":"魔素环境下生长的高效药草。在斗罗，叶敷可以止小创出血。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"巨蛙腿排","品阶":"白","出处":"为美好的世界献上祝福！","说明":"巨大青蛙能成为食材。在斗罗，为营地备富含气血的耐饥肉食。限制：只适用小范围或轻度效果。","原始说明":"巨大青蛙能成为食材。在斗罗，为营地备富含气血的耐饥肉食。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"塔用口袋","品阶":"白","出处":"神之塔","说明":"随身设备提供翻译与联络。在斗罗，能储存和播放常见异部短语。限制：只适用小范围或轻度效果。","原始说明":"随身设备提供翻译与联络。在斗罗，能储存和播放常见异部短语。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"低级魔晶石","品阶":"白","出处":"我独自升级","说明":"猎人从魔兽取得的魔力材料。在斗罗，用于低阶魂阵验电。限制：只适用小范围或轻度效果。","原始说明":"猎人从魔兽取得的魔力材料。在斗罗，用于低阶魂阵验电。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"光亮花种子","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"落处长出能照亮周围的花。在斗罗，夜探洞道时沿路栽暗记。限制：只适用小范围或轻度效果。","原始说明":"落处长出能照亮周围的花。在斗罗，夜探洞道时沿路栽暗记。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"烟雾蘑菇","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"受撞散出遮蔽视线的烟。在斗罗，为被发现的斥候遮一息视野。限制：只适用小范围或轻度效果。","原始说明":"受撞散出遮蔽视线的烟。在斗罗，为被发现的斥候遮一息视野。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"魔像的弓","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"由魔像使用的小弓。在斗罗，可用低档魂力驱动纤细练箭。限制：只适用小范围或轻度效果。","原始说明":"由魔像使用的小弓。在斗罗，可用低档魂力驱动纤细练箭。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"左纳乌便携锅","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"放下后能做一份料理。在斗罗，风雨路边临时煮一碗恢复粥。限制：只适用小范围或轻度效果。","原始说明":"放下后能做一份料理。在斗罗，风雨路边临时煮一碗恢复粥。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"火之果","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"遇冲击生火。在斗罗，给遇潮熄灭的炉重新点火。限制：只适用小范围或轻度效果。","原始说明":"遇冲击生火。在斗罗，给遇潮熄灭的炉重新点火。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"冰之果","品阶":"白","出处":"塞尔达传说 王国之泪","说明":"爆开产生冰冷作用。在斗罗，使滚烫的魂瓶表面及时冷却。限制：只适用小范围或轻度效果。","原始说明":"爆开产生冰冷作用。在斗罗，使滚烫的魂瓶表面及时冷却。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"夜光石","品阶":"白","出处":"塞尔达传说 旷野之息","说明":"夜里发光的矿物。在斗罗，兼作短途定位物和低亮锻材。限制：只适用小范围或轻度效果。","原始说明":"夜里发光的矿物。在斗罗，兼作短途定位物和低亮锻材。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"速速蘑菇","品阶":"白","出处":"塞尔达传说 旷野之息","说明":"烹饪可提升移动速度。在斗罗，做熟后让信使短程赶路更轻快。限制：只适用小范围或轻度效果。","原始说明":"烹饪可提升移动速度。在斗罗，做熟后让信使短程赶路更轻快。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"毅力胡萝卜","品阶":"白","出处":"塞尔达传说 旷野之息","说明":"料理能增加暂时的精力。在斗罗，帮扛药箱的队员多走半段坡路。限制：只适用小范围或轻度效果。","原始说明":"料理能增加暂时的精力。在斗罗，帮扛药箱的队员多走半段坡路。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"解毒药","品阶":"白","出处":"怪物猎人","说明":"解除毒状态。在斗罗，应付贴地爬行时沾到的微量兽毒。限制：只适用小范围或轻度效果。","原始说明":"解除毒状态。在斗罗，应付贴地爬行时沾到的微量兽毒。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"冷饮","品阶":"白","出处":"怪物猎人","说明":"缓解炎热环境影响。在斗罗，在灼石地执勤时降温。限制：只适用小范围或轻度效果。","原始说明":"缓解炎热环境影响。在斗罗，在灼石地执勤时降温。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"热饮","品阶":"白","出处":"怪物猎人","说明":"抵御寒冷区域影响。在斗罗，让守冰阵者手脚持续发热。限制：只适用小范围或轻度效果。","原始说明":"抵御寒冷区域影响。在斗罗，让守冰阵者手脚持续发热。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"砥石","品阶":"白","出处":"怪物猎人","说明":"磨利钝去的武器。在斗罗，给野外试刀临时整锋。限制：只适用小范围或轻度效果。","原始说明":"磨利钝去的武器。在斗罗，给野外试刀临时整锋。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"携带食料","品阶":"白","出处":"怪物猎人","说明":"补足耐力上限。在斗罗，可分给刚结束攀岩的探路人。限制：只适用小范围或轻度效果。","原始说明":"补足耐力上限。在斗罗，可分给刚结束攀岩的探路人。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"回忆药水","品阶":"白","出处":"泰拉瑞亚","说明":"饮下返回重生点。在斗罗，只可回到已同调的营地阵。限制：只适用小范围或轻度效果。","原始说明":"饮下返回重生点。在斗罗，只可回到已同调的营地阵。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"铁皮药水","品阶":"白","出处":"泰拉瑞亚","说明":"暂时提高防御。在斗罗，皮层少受锋钝混合擦伤。限制：只适用小范围或轻度效果。","原始说明":"暂时提高防御。在斗罗，皮层少受锋钝混合擦伤。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"水上漂药水","品阶":"白","出处":"泰拉瑞亚","说明":"使使用者浮行液面。在斗罗，从池边走去取回漂浮的药篮。限制：只适用小范围或轻度效果。","原始说明":"使使用者浮行液面。在斗罗，从池边走去取回漂浮的药篮。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"鱼鳃药水","品阶":"白","出处":"泰拉瑞亚","说明":"可以在水下呼吸。在斗罗，在坍塌前维持水下一次开阀。限制：只适用小范围或轻度效果。","原始说明":"可以在水下呼吸。在斗罗，在坍塌前维持水下一次开阀。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"羽落药水","品阶":"白","出处":"泰拉瑞亚","说明":"提供减缓下落的效果。在斗罗，让空载魂师从谷沿缓降。限制：只适用小范围或轻度效果。","原始说明":"提供减缓下落的效果。在斗罗，让空载魂师从谷沿缓降。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"狩猎药水","品阶":"白","出处":"泰拉瑞亚","说明":"高亮显示敌人。在斗罗，模糊树影间可见近处活物轮廓。限制：只适用小范围或轻度效果。","原始说明":"高亮显示敌人。在斗罗，模糊树影间可见近处活物轮廓。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"洞穴探险药水","品阶":"白","出处":"泰拉瑞亚","说明":"使附近可采宝物发亮。在斗罗，找一条矿缝里的魂金露头。限制：只适用小范围或轻度效果。","原始说明":"使附近可采宝物发亮。在斗罗，找一条矿缝里的魂金露头。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"危险感药水","品阶":"白","出处":"泰拉瑞亚","说明":"高亮陷阱等危险所在。在斗罗，以微红魂光显示被它触到的地面绊线。限制：只适用小范围或轻度效果。","原始说明":"高亮陷阱等危险所在。在斗罗，以微红魂光显示被它触到的地面绊线。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"再生药水","品阶":"白","出处":"泰拉瑞亚","说明":"持续加快生命恢复。在斗罗，营地歇脚时促进轻伤肉芽愈合。限制：只适用小范围或轻度效果。","原始说明":"持续加快生命恢复。在斗罗，营地歇脚时促进轻伤肉芽愈合。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"黑曜石皮药水","品阶":"白","出处":"泰拉瑞亚","说明":"暂时取得熔岩抗性。在斗罗，在炽热铁渣旁检修时保护皮表。限制：只适用小范围或轻度效果。","原始说明":"暂时取得熔岩抗性。在斗罗，在炽热铁渣旁检修时保护皮表。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"造餐术","品阶":"白","出处":"魔兽世界","说明":"法师可创造易消失的食物。在斗罗，短时给未带干粮的撤兵供热餐。限制：只适用小范围或轻度效果。","原始说明":"法师可创造易消失的食物。在斗罗，短时给未带干粮的撤兵供热餐。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"甜甜花","品阶":"白","出处":"原神","说明":"可直接作食材或加工成糖。在斗罗，煮盐糖水给长途走失者补充体力。限制：只适用小范围或轻度效果。","原始说明":"可直接作食材或加工成糖。在斗罗，煮盐糖水给长途走失者补充体力。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"琉璃袋","品阶":"白","出处":"原神","说明":"生在峭壁的璃月花，可用于料理药剂。在斗罗，花朵可入温养筋脉的汤。限制：只适用小范围或轻度效果。","原始说明":"生在峭壁的璃月花，可用于料理药剂。在斗罗，花朵可入温养筋脉的汤。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"嘟嘟莲","品阶":"白","出处":"原神","说明":"长于水边的可食药材。在斗罗，取根榨汁缓十年魂兽浅毒。限制：只适用小范围或轻度效果。","原始说明":"长于水边的可食药材。在斗罗，取根榨汁缓十年魂兽浅毒。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"捕风瓶","品阶":"白","出处":"原神","说明":"收集风种子后可产生风场。在斗罗，让重伤者借上升气流攀上缓坡。限制：只适用小范围或轻度效果。","原始说明":"收集风种子后可产生风场。在斗罗，让重伤者借上升气流攀上缓坡。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"惩戒能量","品阶":"白","出处":"崩坏：星穹铁道","说明":"可回复秘技点但消耗生命。在斗罗，花少量气血启动一枚谐振练具。限制：只适用小范围或轻度效果。","原始说明":"可回复秘技点但消耗生命。在斗罗，花少量气血启动一枚谐振练具。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"理智顶液（应急）","品阶":"白","出处":"明日方舟","说明":"理智恢复道具。在斗罗，供完成夜班后仍须短时清醒者。限制：只适用小范围或轻度效果。","原始说明":"理智恢复道具。在斗罗，供完成夜班后仍须短时清醒者。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"生成花田的魔法","品阶":"白","出处":"葬送的芙莉莲","说明":"令一片地上开花。在斗罗，以魂光催开本地休眠花苞做路标。限制：只适用小范围或轻度效果。","原始说明":"令一片地上开花。在斗罗，以魂光催开本地休眠花苞做路标。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"洗净衣服的魔法","品阶":"白","出处":"葬送的芙莉莲","说明":"直接清洁衣服。在斗罗，野战后除去血泥以免引虫。限制：只适用小范围或轻度效果。","原始说明":"直接清洁衣服。在斗罗，野战后除去血泥以免引虫。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"视野守卫","品阶":"白","出处":"英雄联盟","说明":"放下后提供附近视野。在斗罗，在短时哨戒中标出雾地的同阶活物。限制：只适用小范围或轻度效果。","原始说明":"放下后提供附近视野。在斗罗，在短时哨戒中标出雾地的同阶活物。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"吃树","品阶":"白","出处":"Dota 2","说明":"消耗树木以持续恢复。在斗罗，以枯枝转一缕温养供低阶轻伤者。限制：只适用小范围或轻度效果。","原始说明":"消耗树木以持续恢复。在斗罗，以枯枝转一缕温养供低阶轻伤者。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"净化药水","品阶":"白","出处":"Dota 2","说明":"饮用后持续恢复魔法。在斗罗，安坐时让魂力逐息归回浅层经脉。限制：只适用小范围或轻度效果。","原始说明":"饮用后持续恢复魔法。在斗罗，安坐时让魂力逐息归回浅层经脉。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"治疗药膏","品阶":"白","出处":"Dota 2","说明":"短时间大幅回复生命。在斗罗，敷药后须停下数息待出血少些。限制：只适用小范围或轻度效果。","原始说明":"短时间大幅回复生命。在斗罗，敷药后须停下数息待出血少些。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"魔力果汁","品阶":"白","出处":"地下城与勇士","说明":"补充魔力的消耗品。在斗罗，补一点装填魂弹时漏散的魂力。限制：只适用小范围或轻度效果。","原始说明":"补充魔力的消耗品。在斗罗，补一点装填魂弹时漏散的魂力。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"微风送帆","品阶":"白","出处":"地海传奇","说明":"擅风者能为航舟送风。在斗罗，鼓起渡河小艇松垂的侧帆。限制：只适用小范围或轻度效果。","原始说明":"擅风者能为航舟送风。在斗罗，鼓起渡河小艇松垂的侧帆。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"透视大气","品阶":"白","出处":"英雄无敌III","说明":"战争地图上显出若干单位信息。在斗罗，短时看出同一风层的飞兽大致分布。限制：只适用小范围或轻度效果。","原始说明":"战争地图上显出若干单位信息。在斗罗，短时看出同一风层的飞兽大致分布。","限制":"只适用小范围或轻度效果。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"鉴定卷轴","品阶":"白","出处":"暗黑破坏神II","说明":"揭示未鉴定装备属性。在斗罗，读出拾得低阶魂钥的基本手法。限制：只适用小范围或轻度效果。","原始说明":"揭示未鉴定装备属性。在斗罗，读出拾得低阶魂钥的基本手法。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"磁铁胸针","品阶":"白","出处":"丝之歌","说明":"可吸引散落念珠。在斗罗，巡行后收拢小块具有亲和力的魂珠。限制：只适用小范围或轻度效果。","原始说明":"可吸引散落念珠。在斗罗，巡行后收拢小块具有亲和力的魂珠。","限制":"只适用小范围或轻度效果。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"潜伏技能卷页","品阶":"黄","出处":"为美好的世界献上祝福！","说明":"潜伏技能可隐藏使用者的气息。在斗罗收束魂力后，斥候可贴着兽群外围勘察足印。限制：发动攻击即暴露。","原始说明":"潜伏技能可隐藏使用者的气息。在斗罗收束魂力后，斥候可贴着兽群外围勘察足印。","限制":"发动攻击即暴露。","落点":"功法","强度段":[1,2,3]},{"名称":"折叠船","品阶":"黄","出处":"龙与地下城","说明":"小木盒应口令展开成船。星斗林中遇涨水，可载小队连同行李一起渡河。限制：收回前须让乘员离船。","原始说明":"小木盒应口令展开成船。星斗林中遇涨水，可载小队连同行李一起渡河。","限制":"收回前须让乘员离船。","落点":"行囊","强度段":[1,2,3,4]},{"名称":"鳃囊草","品阶":"黄","出处":"哈利·波特","说明":"服草后会长出鳃与蹼。在斗罗潜水时可取回湖底魂导器，免去换气上浮。限制：持续约一小时。","原始说明":"服草后会长出鳃与蹼。在斗罗潜水时可取回湖底魂导器，免去换气上浮。","限制":"持续约一小时。","落点":"行囊","强度段":[1,2,3]},{"名称":"勾爪","品阶":"黄","出处":"塞尔达传说 时之笛","说明":"锁链钩头可将人拉向能咬住的表面。敏攻魂师可借林木换位，折返救援落单队友。限制：无法附着光滑石壁。","原始说明":"锁链钩头可将人拉向能咬住的表面。敏攻魂师可借林木换位，折返救援落单队友。","限制":"无法附着光滑石壁。","落点":"行囊","强度段":[1,2]},{"名称":"传讯石（一对）","品阶":"黄","出处":"龙与地下城","说明":"两石能传送短讯。猎魂队拆队侦查时，可把兽群方位报给拿着另一半的人。限制：每日一问一答。","原始说明":"两石能传送短讯。猎魂队拆队侦查时，可把兽群方位报给拿着另一半的人。","限制":"每日一问一答。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"御剑术入门谱","品阶":"黄","出处":"仙剑奇侠传","说明":"蜀山剑术可以气御剑。魂师修成后可在数丈内转动佩剑，隔着荆棘挑回遗物。限制：初学只御一剑。","原始说明":"蜀山剑术可以气御剑。魂师修成后可在数丈内转动佩剑，隔着荆棘挑回遗物。","限制":"初学只御一剑。","落点":"功法","强度段":[1,2,3]},{"名称":"洛丝萝林精灵绳","品阶":"黄","出处":"魔戒","说明":"洛丝萝林的绳索轻而牢，还曾自行松脱。在斗罗可供小队下崖，收队后从下方唤回。限制：需先找到可靠的固定处。","原始说明":"洛丝萝林的绳索轻而牢，还曾自行松脱。在斗罗可供小队下崖，收队后从下方唤回。","限制":"需先找到可靠的固定处。","落点":"行囊","强度段":[1,2,3]},{"名称":"眩光果","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"果实破裂会迸出强光。夜战时可晃开盯住伤员的低阶魂兽，留出撤离的空当。限制：闭眼目标不受影响。","原始说明":"果实破裂会迸出强光。夜战时可晃开盯住伤员的低阶魂兽，留出撤离的空当。","限制":"闭眼目标不受影响。","落点":"行囊","强度段":[1,2]},{"名称":"灯台（单机）","品阶":"黄","出处":"神之塔","说明":"灯台御守以悬浮灯台搜集情报。在斗罗可将一座灯台送上树冠，俯看前方岔路。限制：超出精神感应范围便失联。","原始说明":"灯台御守以悬浮灯台搜集情报。在斗罗可将一座灯台送上树冠，俯看前方岔路。","限制":"超出精神感应范围便失联。","落点":"行囊","强度段":[1,2,3]},{"名称":"阿克西法印","品阶":"黄","出处":"猎魔人","说明":"法印能短暂影响心智。在斗罗可让受惊的坐骑平静下来，带着伤员继续走。限制：惊惧源持续时效果很短。","原始说明":"法印能短暂影响心智。在斗罗可让受惊的坐骑平静下来，带着伤员继续走。","限制":"惊惧源持续时效果很短。","落点":"功法","强度段":[1,2,3]},{"名称":"劈空掌","品阶":"黄","出处":"一人之下","说明":"以掌劲隔空打出冲击。在斗罗，可隔着薄帘击落临空飞梭。限制：强度随等效等级封顶。","原始说明":"以掌劲隔空打出冲击。在斗罗，可隔着薄帘击落临空飞梭。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"观炁术","品阶":"黄","出处":"一人之下","说明":"以眼观察炁的流动。在斗罗，可辨魂师刚动过哪条经脉。限制：只能读表层流动。","原始说明":"以眼观察炁的流动。在斗罗，可辨魂师刚动过哪条经脉。","限制":"只能读表层流动。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"紫金铃（风烟铃）","品阶":"黄","出处":"西游记","说明":"金毛犼摇三枚铃可放烟沙火。在斗罗，摇铃会散出沙幕掩护换位。限制：仅保留烟沙。","原始说明":"金毛犼摇三枚铃可放烟沙火。在斗罗，摇铃会散出沙幕掩护换位。","限制":"仅保留烟沙。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"九环锡杖","品阶":"黄","出处":"西游记","说明":"唐僧所持九环杖。在斗罗，敲地可借回声判断脚底有没有空洞。限制：强度随等效等级封顶。","原始说明":"唐僧所持九环杖。在斗罗，敲地可借回声判断脚底有没有空洞。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"火尖枪","品阶":"黄","出处":"封神演义","说明":"哪吒以火尖枪近身交战。在斗罗，刺中藤甲后可沿缝烧出窄口。限制：火势只沿刺口蔓延。","原始说明":"哪吒以火尖枪近身交战。在斗罗，刺中藤甲后可沿缝烧出窄口。","限制":"火势只沿刺口蔓延。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"天仙玉露","品阶":"黄","出处":"仙剑奇侠传","说明":"恢复真气的灵药。在斗罗，助久战后的辅助魂师补足再施一次低耗魂技的魂力。限制：强度随等效等级封顶。","原始说明":"恢复真气的灵药。在斗罗，助久战后的辅助魂师补足再施一次低耗魂技的魂力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"还魂香","品阶":"黄","出处":"仙剑奇侠传","说明":"可使倒下角色重返战斗。在斗罗，轻熏可使魂识尚存的昏迷伤员清醒。限制：停息已久无效。","原始说明":"可使倒下角色重返战斗。在斗罗，轻熏可使魂识尚存的昏迷伤员清醒。","限制":"停息已久无效。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"隐蛊","品阶":"黄","出处":"仙剑奇侠传","说明":"用后身影暂隐。在斗罗，潜过盯着通道的低阶魂兽。限制：行走仍有声。","原始说明":"用后身影暂隐。在斗罗，潜过盯着通道的低阶魂兽。","限制":"行走仍有声。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"十里香","品阶":"黄","出处":"仙剑奇侠传","说明":"可吸引周围妖怪现身。在斗罗，沿侧路撒香可引出藏巢的低阶魂兽。限制：强风会吹散。","原始说明":"可吸引周围妖怪现身。在斗罗，沿侧路撒香可引出藏巢的低阶魂兽。","限制":"强风会吹散。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"竹管口哨","品阶":"黄","出处":"轩辕剑叁外传·天之痕","说明":"于小雪送给拓跋玉儿的通信信物。在斗罗，注魂可令持同调哨者听见一段短促讯号。限制：相隔太远无声。","原始说明":"于小雪送给拓跋玉儿的通信信物。在斗罗，注魂可令持同调哨者听见一段短促讯号。","限制":"相隔太远无声。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"长春功","品阶":"黄","出处":"凡人修仙传","说明":"韩立初学的练气功法。在斗罗，可维持长途步行中的冥想吐纳。限制：强度随等效等级封顶。","原始说明":"韩立初学的练气功法。在斗罗，可维持长途步行中的冥想吐纳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"回春散","品阶":"黄","出处":"斗破苍穹","说明":"萧家坊市所售疗伤药。在斗罗，敷在浅层裂口可加快伤口收干。限制：强度随等效等级封顶。","原始说明":"萧家坊市所售疗伤药。在斗罗，敷在浅层裂口可加快伤口收干。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"蓄力丸","品阶":"黄","出处":"斗破苍穹","说明":"短时增添气力的丹药。在斗罗，助负重魂师抬开倾覆的车架。限制：药力退后四肢酸软。","原始说明":"短时增添气力的丹药。在斗罗，助负重魂师抬开倾覆的车架。","限制":"药力退后四肢酸软。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"骨文感应","品阶":"黄","出处":"完美世界","说明":"石村以凶兽遗骨的骨文入门。在斗罗，可比对骨上纹路分辨灵性。限制：只作辅助鉴别。","原始说明":"石村以凶兽遗骨的骨文入门。在斗罗，可比对骨上纹路分辨灵性。","限制":"只作辅助鉴别。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"安眠符咒","品阶":"黄","出处":"诡秘之主","说明":"可使目标陷入睡眠的符咒。在斗罗，配合治疗稳定受惊轻伤员的呼吸。限制：遇敌意侵袭即醒。","原始说明":"可使目标陷入睡眠的符咒。在斗罗，配合治疗稳定受惊轻伤员的呼吸。","限制":"遇敌意侵袭即醒。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"替身纸人","品阶":"黄","出处":"诡秘之主","说明":"魔术师以纸人替身避害。在斗罗，可以代受一次低阶擦碰所携的浅薄恶意。限制：整张纸人化灰。","原始说明":"魔术师以纸人替身避害。在斗罗，可以代受一次低阶擦碰所携的浅薄恶意。","限制":"整张纸人化灰。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"倒骑青牛导引","品阶":"黄","出处":"雪中悍刀行","说明":"洪洗象曾倒骑青牛行于武当。在斗罗，使魂师骑行时也能维持松肩平息。限制：作日常练习。","原始说明":"洪洗象曾倒骑青牛行于武当。在斗罗，使魂师骑行时也能维持松肩平息。","限制":"作日常练习。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"纯白之刃","品阶":"黄","出处":"神印王座","说明":"骑士把光明灵力附到剑身。在斗罗，可在暗处为队友照亮持剑手附近一小块防线。限制：强度随等效等级封顶。","原始说明":"骑士把光明灵力附到剑身。在斗罗，可在暗处为队友照亮持剑手附近一小块防线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"恩惠露滴护符","品阶":"黄","出处":"艾尔登法环","说明":"佩戴缓慢回血。在斗罗，浅伤行军时维持创口不裂。限制：强度随等效等级封顶。","原始说明":"佩戴缓慢回血。在斗罗，浅伤行军时维持创口不裂。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"绿龟护符","品阶":"黄","出处":"艾尔登法环","说明":"提高精力恢复速度。在斗罗，缩短重甲冲锋后的喘息。限制：强度随等效等级封顶。","原始说明":"提高精力恢复速度。在斗罗，缩短重甲冲锋后的喘息。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"石剑钥匙","品阶":"黄","出处":"艾尔登法环","说明":"可解开小恶魔像封印。在斗罗，开一处留有对应刻槽的遗迹门。限制：强度随等效等级封顶。","原始说明":"可解开小恶魔像封印。在斗罗，开一处留有对应刻槽的遗迹门。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"牺牲细枝","品阶":"黄","出处":"艾尔登法环","说明":"牺牲细枝防止失去卢恩。在斗罗，摔跌时断枝护住腰间钱包。限制：强度随等效等级封顶。","原始说明":"牺牲细枝防止失去卢恩。在斗罗，摔跌时断枝护住腰间钱包。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"星光","品阶":"黄","出处":"艾尔登法环","说明":"召来随行的星光。在斗罗，在窄洞探路时保持双手空闲。限制：强度随等效等级封顶。","原始说明":"召来随行的星光。在斗罗，在窄洞探路时保持双手空闲。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"化为无形","品阶":"黄","出处":"艾尔登法环","说明":"施术者轮廓淡去。在斗罗，远处守岗者较难辨认行人。限制：强度随等效等级封顶。","原始说明":"施术者轮廓淡去。在斗罗，远处守岗者较难辨认行人。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"暗影诱饵","品阶":"黄","出处":"艾尔登法环","说明":"造幻影吸引警觉。在斗罗，把同阶守卫的目光引向另一边。限制：强度随等效等级封顶。","原始说明":"造幻影吸引警觉。在斗罗，把同阶守卫的目光引向另一边。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"刺客步法","品阶":"黄","出处":"艾尔登法环","说明":"行走消音且减轻坠落伤害。在斗罗，在林冠间悄声落下。限制：强度随等效等级封顶。","原始说明":"行走消音且减轻坠落伤害。在斗罗，在林冠间悄声落下。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"燃火","品阶":"黄","出处":"艾尔登法环","说明":"手边引出短促火团。在斗罗，应急点起受潮引火绳。限制：强度随等效等级封顶。","原始说明":"手边引出短促火团。在斗罗，应急点起受潮引火绳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"毒性疗愈","品阶":"黄","出处":"艾尔登法环","说明":"祷告解除中毒。在斗罗，清掉进入浅表经脉的兽毒。限制：强度随等效等级封顶。","原始说明":"祷告解除中毒。在斗罗，清掉进入浅表经脉的兽毒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"拒绝","品阶":"黄","出处":"艾尔登法环","说明":"祷告释放排斥波。在斗罗，使扑抱者在碰触前失衡。限制：强度随等效等级封顶。","原始说明":"祷告释放排斥波。在斗罗，使扑抱者在碰触前失衡。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"唤起风暴","品阶":"黄","出处":"艾尔登法环","说明":"战技卷起身边风浪。在斗罗，扫开脚旁碎屑和酸雨。限制：强度随等效等级封顶。","原始说明":"战技卷起身边风浪。在斗罗，扫开脚旁碎屑和酸雨。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"烛光术","品阶":"黄","出处":"上古卷轴V","说明":"一团光悬在施法者周围。在斗罗，可边修魂导线路边补照暗角。限制：强度随等效等级封顶。","原始说明":"一团光悬在施法者周围。在斗罗，可边修魂导线路边补照暗角。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"魔光术","品阶":"黄","出处":"上古卷轴V","说明":"光球附着在碰到的表面。在斗罗，将灯光留在岔洞顶端作信标。限制：强度随等效等级封顶。","原始说明":"光球附着在碰到的表面。在斗罗，将灯光留在岔洞顶端作信标。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"消声术","品阶":"黄","出处":"上古卷轴V","说明":"移动响声减弱。在斗罗，穿过堆满枯叶的小径时避开听觉侦察。限制：强度随等效等级封顶。","原始说明":"移动响声减弱。在斗罗，穿过堆满枯叶的小径时避开听觉侦察。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"水下呼吸","品阶":"黄","出处":"上古卷轴V","说明":"施术后能在水下呼吸。在斗罗，短程水下检修魂导舵。限制：强度随等效等级封顶。","原始说明":"施术后能在水下呼吸。在斗罗，短程水下检修魂导舵。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"低语光环","品阶":"黄","出处":"上古卷轴V","说明":"龙吼揭露附近活物和部分非活物。在斗罗，听方位辨废墟两侧的伏兽。限制：强度随等效等级封顶。","原始说明":"龙吼揭露附近活物和部分非活物。在斗罗，听方位辨废墟两侧的伏兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"旋风精力","品阶":"黄","出处":"上古卷轴V","说明":"龙吼使身体骤然向前。在斗罗，冲过起落中的城门。限制：强度随等效等级封顶。","原始说明":"龙吼使身体骤然向前。在斗罗，冲过起落中的城门。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"燕子药水","品阶":"黄","出处":"猎魔人3","说明":"饮下持续缓复活力。在斗罗，给能自行行走的伤员补一点续航。限制：强度随等效等级封顶。","原始说明":"饮下持续缓复活力。在斗罗，给能自行行走的伤员补一点续航。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"虎鲸药水","品阶":"黄","出处":"猎魔人3","说明":"延长潜水时间并改善水下视野。在斗罗，供潜水斥候查找船底缺口。限制：强度随等效等级封顶。","原始说明":"延长潜水时间并改善水下视野。在斗罗，供潜水斥候查找船底缺口。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"黄褐色猫头鹰药水","品阶":"黄","出处":"猎魔人3","说明":"加快耐力回复。在斗罗，辅助长时间阵眼换班。限制：强度随等效等级封顶。","原始说明":"加快耐力回复。在斗罗，辅助长时间阵眼换班。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"月之尘","品阶":"黄","出处":"猎魔人3","说明":"阻止怪物变形或使其无法虚化。在斗罗，拦下邪魂准备离体时的一步。限制：强度随等效等级封顶。","原始说明":"阻止怪物变形或使其无法虚化。在斗罗，拦下邪魂准备离体时的一步。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"白枝","品阶":"黄","出处":"黑暗之魂","说明":"可拟态成周围物件。在斗罗，藏身仓库草垛旁时弱化人形轮廓。限制：强度随等效等级封顶。","原始说明":"可拟态成周围物件。在斗罗，藏身仓库草垛旁时弱化人形轮廓。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"黑色铁球","品阶":"黄","出处":"宝可梦","说明":"会降低速度并使飞行者接地。在斗罗，给飞行实验器接地泄魂。限制：强度随等效等级封顶。","原始说明":"会降低速度并使飞行者接地。在斗罗，给飞行实验器接地泄魂。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"烟雾球","品阶":"黄","出处":"宝可梦","说明":"便于从野外战斗逃走。在斗罗，搓破后用微影乱开追兵视线。限制：强度随等效等级封顶。","原始说明":"便于从野外战斗逃走。在斗罗，搓破后用微影乱开追兵视线。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"贝壳之铃","品阶":"黄","出处":"宝可梦","说明":"输出伤害后回复部分体力。在斗罗，击散魂技时回收一缕溢散魂力。限制：强度随等效等级封顶。","原始说明":"输出伤害后回复部分体力。在斗罗，击散魂技时回收一缕溢散魂力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"轻石","品阶":"黄","出处":"宝可梦","说明":"携带者体重减半。在斗罗，减轻飞行魂导试件的试飞载重。限制：强度随等效等级封顶。","原始说明":"携带者体重减半。在斗罗，减轻飞行魂导试件的试飞载重。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"美丽空壳","品阶":"黄","出处":"宝可梦","说明":"使携带者能逃出束缚换下。在斗罗，预留一层可舍弃的魂膜用于脱缚。限制：强度随等效等级封顶。","原始说明":"使携带者能逃出束缚换下。在斗罗，预留一层可舍弃的魂膜用于脱缚。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"凸凸头盔","品阶":"黄","出处":"宝可梦","说明":"接触攻击者会受反伤。在斗罗，撞盔时以魂刺逼敌松手。限制：强度随等效等级封顶。","原始说明":"接触攻击者会受反伤。在斗罗，撞盔时以魂刺逼敌松手。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"逃脱按键","品阶":"黄","出处":"宝可梦","说明":"受到攻击后立即换下。在斗罗，挨击时鸣叫通知接应者换位。限制：强度随等效等级封顶。","原始说明":"受到攻击后立即换下。在斗罗，挨击时鸣叫通知接应者换位。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"毒针（携带物）","品阶":"黄","出处":"宝可梦","说明":"增幅毒属性招式。在斗罗，可为调试中的毒系魂导管聚毒。限制：强度随等效等级封顶。","原始说明":"增幅毒属性招式。在斗罗，可为调试中的毒系魂导管聚毒。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"气势披带","品阶":"黄","出处":"宝可梦","说明":"满状态时可保住濒倒的一口气。在斗罗，只在毫无旧伤时顶下一次致命冲撞。限制：强度随等效等级封顶。","原始说明":"满状态时可保住濒倒的一口气。在斗罗，只在毫无旧伤时顶下一次致命冲撞。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"学习装置","品阶":"黄","出处":"宝可梦","说明":"让成员共享经验。在斗罗，可记录练兵动作供没上场的队友复盘。限制：强度随等效等级封顶。","原始说明":"让成员共享经验。在斗罗，可记录练兵动作供没上场的队友复盘。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"电光一闪","品阶":"黄","出处":"宝可梦","说明":"以抢先冲刺先手攻击。在斗罗，抢在魂门闭锁前完成贴地移步。限制：强度随等效等级封顶。","原始说明":"以抢先冲刺先手攻击。在斗罗，抢在魂门闭锁前完成贴地移步。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"摇尾巴","品阶":"黄","出处":"宝可梦","说明":"以摆尾诱使对方放松防御。在斗罗，兽武魂以假动作引开护腕。限制：强度随等效等级封顶。","原始说明":"以摆尾诱使对方放松防御。在斗罗，兽武魂以假动作引开护腕。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"扬沙","品阶":"黄","出处":"宝可梦","说明":"降低对手命中。在斗罗，短时遮住对方瞄准魂导具的视野。限制：强度随等效等级封顶。","原始说明":"降低对手命中。在斗罗，短时遮住对方瞄准魂导具的视野。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"变圆","品阶":"黄","出处":"宝可梦","说明":"蜷缩身体提高防御。在斗罗，落地时收住薄弱关节减少擦伤。限制：强度随等效等级封顶。","原始说明":"蜷缩身体提高防御。在斗罗，落地时收住薄弱关节减少擦伤。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"高速移动","品阶":"黄","出处":"宝可梦","说明":"放松身体提高速度。在斗罗，赶在水闸前奔过近处狭道。限制：强度随等效等级封顶。","原始说明":"放松身体提高速度。在斗罗，赶在水闸前奔过近处狭道。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"聚气","品阶":"黄","出处":"宝可梦","说明":"专注后更容易命中要害。在斗罗，辨准魂兽甲缝再蓄力击出。限制：强度随等效等级封顶。","原始说明":"专注后更容易命中要害。在斗罗，辨准魂兽甲缝再蓄力击出。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"闪光","品阶":"黄","出处":"宝可梦","说明":"放出强光降低对手命中。在斗罗，挡住阴天里敌狙的瞄准节奏。限制：强度随等效等级封顶。","原始说明":"放出强光降低对手命中。在斗罗，挡住阴天里敌狙的瞄准节奏。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"影子分身","品阶":"黄","出处":"宝可梦","说明":"快速留影扰乱命中。在斗罗，在狭道留下两个诱瞄身影。限制：强度随等效等级封顶。","原始说明":"快速留影扰乱命中。在斗罗，在狭道留下两个诱瞄身影。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"生长","品阶":"黄","出处":"宝可梦","说明":"壮大自身提高攻击。在斗罗，舒展草系武魂枝条让缠绕更稳。限制：强度随等效等级封顶。","原始说明":"壮大自身提高攻击。在斗罗，舒展草系武魂枝条让缠绕更稳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"超音波","品阶":"黄","出处":"宝可梦","说明":"刺耳声波使对手混乱。在斗罗，在斗罗干扰依回音追踪的兽群。限制：强度随等效等级封顶。","原始说明":"刺耳声波使对手混乱。在斗罗，在斗罗干扰依回音追踪的兽群。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"虫之抵抗","品阶":"黄","出处":"宝可梦","说明":"波动攻击且降低特攻。在斗罗，破坏虫群用来合击的鸣震节拍。限制：强度随等效等级封顶。","原始说明":"波动攻击且降低特攻。在斗罗，破坏虫群用来合击的鸣震节拍。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"电磁波","品阶":"黄","出处":"宝可梦","说明":"以微电使对方麻痹。在斗罗，用低强度电扰锁住一只兽爪。限制：强度随等效等级封顶。","原始说明":"以微电使对方麻痹。在斗罗，用低强度电扰锁住一只兽爪。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"麻痹粉","品阶":"黄","出处":"宝可梦","说明":"散粉令对方麻痹。在斗罗，布粉拖慢误闯休息点的小兽。限制：强度随等效等级封顶。","原始说明":"散粉令对方麻痹。在斗罗，布粉拖慢误闯休息点的小兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"毒粉","品阶":"黄","出处":"宝可梦","说明":"散粉令对方中毒。在斗罗，在空地设置阻止植食兽进食的薄幕。限制：强度随等效等级封顶。","原始说明":"散粉令对方中毒。在斗罗，在空地设置阻止植食兽进食的薄幕。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"甜甜香气","品阶":"黄","出处":"宝可梦","说明":"香味降低躲闪并能引野生宝可梦。在斗罗，可诱出藏在草后的目标以点数。限制：强度随等效等级封顶。","原始说明":"香味降低躲闪并能引野生宝可梦。在斗罗，可诱出藏在草后的目标以点数。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"寄生种子","品阶":"黄","出处":"宝可梦","说明":"种子持续吸收对手活力。在斗罗，附在无主魂木上逐步泵出散魂。限制：强度随等效等级封顶。","原始说明":"种子持续吸收对手活力。在斗罗，附在无主魂木上逐步泵出散魂。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"缠绕","品阶":"黄","出处":"宝可梦","说明":"缠住对手使其难以脱身。在斗罗，用武魂藤索阻住掉下坡的辎重。限制：强度随等效等级封顶。","原始说明":"缠住对手使其难以脱身。在斗罗，用武魂藤索阻住掉下坡的辎重。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"泼冷水","品阶":"黄","出处":"宝可梦","说明":"以冷水压低目标物攻。在斗罗，压下正在暴冲的低阶热血魂兽。限制：强度随等效等级封顶。","原始说明":"以冷水压低目标物攻。在斗罗，压下正在暴冲的低阶热血魂兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"高速旋转","品阶":"黄","出处":"宝可梦","说明":"旋转击打并清除一侧场地障碍。在斗罗，扫过近处绊脚线与碎刺。限制：强度随等效等级封顶。","原始说明":"旋转击打并清除一侧场地障碍。在斗罗，扫过近处绊脚线与碎刺。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"轮唱","品阶":"黄","出处":"宝可梦","说明":"同伴先唱会提高随后音波威力。在斗罗，两人用接拍魂音推动破阵箭。限制：强度随等效等级封顶。","原始说明":"同伴先唱会提高随后音波威力。在斗罗，两人用接拍魂音推动破阵箭。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"仿效","品阶":"黄","出处":"宝可梦","说明":"学刚用过的招式。在斗罗，复现亲眼看见的短招起势。限制：强度随等效等级封顶。","原始说明":"学刚用过的招式。在斗罗，复现亲眼看见的短招起势。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"交友术","品阶":"黄","出处":"龙与地下城","说明":"使近处对象暂为友善。在斗罗，让愿意交谈的陌生人先听一句说明。限制：结束后察觉受术。","原始说明":"使近处对象暂为友善。在斗罗，让愿意交谈的陌生人先听一句说明。","限制":"结束后察觉受术。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"英雄气概","品阶":"黄","出处":"龙与地下城","说明":"使受术者抗恐惧并获得临时活力。在斗罗，让新兵顶住初见猛兽时的腿软。限制：强度随等效等级封顶。","原始说明":"使受术者抗恐惧并获得临时活力。在斗罗，让新兵顶住初见猛兽时的腿软。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"塔莎狂笑术","品阶":"黄","出处":"龙与地下城","说明":"目标失控发笑而倒地。在斗罗，令同阶看守短时忘了按动报警器。限制：强度随等效等级封顶。","原始说明":"目标失控发笑而倒地。在斗罗，令同阶看守短时忘了按动报警器。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"警报术","品阶":"黄","出处":"龙与地下城","说明":"记录触发进出并告警。在斗罗，在营外门户拉一道可回响的魂丝。限制：强度随等效等级封顶。","原始说明":"记录触发进出并告警。在斗罗，在营外门户拉一道可回响的魂丝。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"迷雾术","品阶":"黄","出处":"龙与地下城","说明":"造出阻视的浓雾团。在斗罗，从渡口挪走伤员时遮挡远岸视线。限制：强度随等效等级封顶。","原始说明":"造出阻视的浓雾团。在斗罗，从渡口挪走伤员时遮挡远岸视线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"油腻术","品阶":"黄","出处":"龙与地下城","说明":"地面变滑。在斗罗，使石阶上追赶的人必须缓步。限制：强度随等效等级封顶。","原始说明":"地面变滑。在斗罗，使石阶上追赶的人必须缓步。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"纠缠术","品阶":"黄","出处":"龙与地下城","说明":"令藤蔓抓住通过者。在斗罗，把矿洞岔道的泥地暂化为藤陷。限制：强度随等效等级封顶。","原始说明":"令藤蔓抓住通过者。在斗罗，把矿洞岔道的泥地暂化为藤陷。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"造风术","品阶":"黄","出处":"龙与地下城","说明":"小范围风力推离敌身。在斗罗，将通风口的细尘吹到收集布上。限制：强度随等效等级封顶。","原始说明":"小范围风力推离敌身。在斗罗，将通风口的细尘吹到收集布上。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"剑刃防护","品阶":"黄","出处":"龙与地下城","说明":"使近身打击更难准确命中。在斗罗，遮开正面短刃为引气留时间。限制：强度随等效等级封顶。","原始说明":"使近身打击更难准确命中。在斗罗，遮开正面短刃为引气留时间。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"神圣火焰","品阶":"黄","出处":"龙与地下城","说明":"自目标位置引出辉光打击。在斗罗，烧去岩壁后一道暴露的邪魂印。限制：强度随等效等级封顶。","原始说明":"自目标位置引出辉光打击。在斗罗，烧去岩壁后一道暴露的邪魂印。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"荆棘之鞭","品阶":"黄","出处":"龙与地下城","说明":"抽打并把目标拉近。在斗罗，隔坑拽回失衡的同伴。限制：强度随等效等级封顶。","原始说明":"抽打并把目标拉近。在斗罗，隔坑拽回失衡的同伴。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"电爪","品阶":"黄","出处":"龙与地下城","说明":"接触电击使敌难以反应。在斗罗，点麻抓住自己衣袖的兽爪。限制：强度随等效等级封顶。","原始说明":"接触电击使敌难以反应。在斗罗，点麻抓住自己衣袖的兽爪。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"毒气喷溅","品阶":"黄","出处":"龙与地下城","说明":"短距释放有毒攻击。在斗罗，在窝口逼开怕毒味的小型魂虫。限制：强度随等效等级封顶。","原始说明":"短距释放有毒攻击。在斗罗，在窝口逼开怕毒味的小型魂虫。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"酸液飞溅","品阶":"黄","出处":"龙与地下城","说明":"喷出小片腐蚀液。在斗罗，溶开堵住弃用魂导管的薄锈层。限制：强度随等效等级封顶。","原始说明":"喷出小片腐蚀液。在斗罗，溶开堵住弃用魂导管的薄锈层。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"塑土术","品阶":"黄","出处":"龙与地下城","说明":"操作松土并留下形状。在斗罗，在软泥里捏出临时排水沟。限制：强度随等效等级封顶。","原始说明":"操作松土并留下形状。在斗罗，在软泥里捏出临时排水沟。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"长足术","品阶":"黄","出处":"龙与地下城","说明":"暂时增快目标移动。在斗罗，给信使跑过一段暴雨官道。限制：强度随等效等级封顶。","原始说明":"暂时增快目标移动。在斗罗，给信使跑过一段暴雨官道。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"动物交谈","品阶":"黄","出处":"龙与地下城","说明":"可和野兽交谈。在斗罗，向通灵小魂兽打听最近喝水处。限制：强度随等效等级封顶。","原始说明":"可和野兽交谈。在斗罗，向通灵小魂兽打听最近喝水处。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"和风打击","品阶":"黄","出处":"龙与地下城","说明":"可穿开近身阻扰并强化一击。在斗罗，起速时甩开贴身阻拦护送伤者。限制：强度随等效等级封顶。","原始说明":"可穿开近身阻扰并强化一击。在斗罗，起速时甩开贴身阻拦护送伤者。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"庇护术","品阶":"黄","出处":"龙与地下城","说明":"未破戒前使他人难以直接攻击。在斗罗，护住不出手的紧急救护者。限制：强度随等效等级封顶。","原始说明":"未破戒前使他人难以直接攻击。在斗罗，护住不出手的紧急救护者。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"命令术","品阶":"黄","出处":"龙与地下城","说明":"以一词指令打断目标行为。在斗罗，喝令失控哨兽停一息免撞队友。限制：强度随等效等级封顶。","原始说明":"以一词指令打断目标行为。在斗罗，喝令失控哨兽停一息免撞队友。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"灾祸术","品阶":"黄","出处":"龙与地下城","说明":"使目标攻击与抵抗更不顺。在斗罗，让对方连阵时频繁错拍。限制：强度随等效等级封顶。","原始说明":"使目标攻击与抵抗更不顺。在斗罗，让对方连阵时频繁错拍。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"祝福术","品阶":"黄","出处":"龙与地下城","说明":"为数人短时增进出手与抗性。在斗罗，帮猎魂队在初次接战时对齐阵脚。限制：强度随等效等级封顶。","原始说明":"为数人短时增进出手与抗性。在斗罗，帮猎魂队在初次接战时对齐阵脚。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"假死术","品阶":"黄","出处":"龙与地下城","说明":"使目标呈无生命表象。在斗罗，避开只追鲜活魂息的巡游小邪灵。限制：强度随等效等级封顶。","原始说明":"使目标呈无生命表象。在斗罗，避开只追鲜活魂息的巡游小邪灵。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"落羽术","品阶":"黄","出处":"龙与地下城","说明":"降低下坠速度。在斗罗，让同伴在索桥断裂时飘向斜岸。限制：强度随等效等级封顶。","原始说明":"降低下坠速度。在斗罗，让同伴在索桥断裂时飘向斜岸。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"飞来咒","品阶":"黄","出处":"哈利·波特","说明":"召指定物体飞向施咒者。在斗罗，把数步外的解毒瓶唤回手边。限制：强度随等效等级封顶。","原始说明":"召指定物体飞向施咒者。在斗罗，把数步外的解毒瓶唤回手边。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"开锁咒","品阶":"黄","出处":"哈利·波特","说明":"开启普通锁。在斗罗，解开遗弃屋舍的土锁。限制：强度随等效等级封顶。","原始说明":"开启普通锁。在斗罗，解开遗弃屋舍的土锁。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"无声无息","品阶":"黄","出处":"哈利·波特","说明":"使目标发不出声音。在斗罗，让鸣响的魂导测试匣停止扰民。限制：强度随等效等级封顶。","原始说明":"使目标发不出声音。在斗罗，让鸣响的魂导测试匣停止扰民。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"滑稽滑稽","品阶":"黄","出处":"哈利·波特","说明":"让博格特化为可笑形象。在斗罗，把一只恐惧幻影变成可识破的笑形。限制：强度随等效等级封顶。","原始说明":"让博格特化为可笑形象。在斗罗，把一只恐惧幻影变成可识破的笑形。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"扩音咒","品阶":"黄","出处":"哈利·波特","说明":"放大说话声音。在斗罗，在放学人群中传清避让信号。限制：强度随等效等级封顶。","原始说明":"放大说话声音。在斗罗，在放学人群中传清避让信号。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"火焰熊熊","品阶":"黄","出处":"哈利·波特","说明":"魔杖生火。在斗罗，烧掉寄生在旧箱外侧的细巢。限制：强度随等效等级封顶。","原始说明":"魔杖生火。在斗罗，烧掉寄生在旧箱外侧的细巢。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"盔甲护身","品阶":"黄","出处":"哈利·波特","说明":"生成可挡咒的保护。在斗罗，短时挡住正面的小型魂弹。限制：强度随等效等级封顶。","原始说明":"生成可挡咒的保护。在斗罗，短时挡住正面的小型魂弹。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"统统石化","品阶":"黄","出处":"哈利·波特","说明":"使目标四肢僵直。在斗罗，锁住一个近处误伤同伴的活傀。限制：强度随等效等级封顶。","原始说明":"使目标四肢僵直。在斗罗，锁住一个近处误伤同伴的活傀。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"粪蛋","品阶":"黄","出处":"哈利·波特","说明":"摔开后散出臭味。在斗罗，掩盖斥候身上的药香以摆脱追踪。限制：强度随等效等级封顶。","原始说明":"摔开后散出臭味。在斗罗，掩盖斥候身上的药香以摆脱追踪。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"韦斯莱烟火（讯号组）","品阶":"黄","出处":"哈利·波特","说明":"烟火可变形持续飞舞。在斗罗，越树冠画出救援人数的暗号。限制：强度随等效等级封顶。","原始说明":"烟火可变形持续飞舞。在斗罗，越树冠画出救援人数的暗号。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"飞路粉","品阶":"黄","出处":"哈利·波特","说明":"通过相通的壁炉旅行。在斗罗，只连事先登记的两处炉形魂阵。限制：强度随等效等级封顶。","原始说明":"通过相通的壁炉旅行。在斗罗，只连事先登记的两处炉形魂阵。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"米斯里尔锁子衫","品阶":"黄","出处":"魔戒","说明":"秘银锁甲轻且能挡穿刺。在斗罗，护住斥候胸口不压装备负重。限制：强度随等效等级封顶。","原始说明":"秘银锁甲轻且能挡穿刺。在斗罗，护住斥候胸口不压装备负重。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"咏诗之号（刚铎号角）","品阶":"黄","出处":"魔戒","说明":"博罗米尔的号角可传声召援。在斗罗，吹响可在山谷给走散者定位。限制：强度随等效等级封顶。","原始说明":"博罗米尔的号角可传声召援。在斗罗，吹响可在山谷给走散者定位。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"露茜的疗愈药","品阶":"黄","出处":"纳尼亚传奇","说明":"火焰花汁液一滴便能疗伤。在斗罗，给同阶伤员补住尚未散尽的生机。限制：用量有限。","原始说明":"火焰花汁液一滴便能疗伤。在斗罗，给同阶伤员补住尚未散尽的生机。","限制":"用量有限。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"苏珊的号角","品阶":"黄","出处":"纳尼亚传奇","说明":"危急时吹响可唤来援手。在斗罗，召知道号音的最近魂师往鸣处援救。限制：强度随等效等级封顶。","原始说明":"危急时吹响可唤来援手。在斗罗，召知道号音的最近魂师往鸣处援救。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"缠","品阶":"黄","出处":"猎人","说明":"把气留在自身周围。在斗罗，初练魂力外显时防止散出太快。限制：强度随等效等级封顶。","原始说明":"把气留在自身周围。在斗罗，初练魂力外显时防止散出太快。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"绝","品阶":"黄","出处":"猎人","说明":"闭住精孔遮去气息。在斗罗，翻越领地边沿时降低魂力痕迹。限制：强度随等效等级封顶。","原始说明":"闭住精孔遮去气息。在斗罗，翻越领地边沿时降低魂力痕迹。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"日轮刀","品阶":"黄","出处":"鬼灭之刃","说明":"蕴含日照素材锻成的灭鬼刀。在斗罗，太阳下能持久保持克阴的魂刃。限制：强度随等效等级封顶。","原始说明":"蕴含日照素材锻成的灭鬼刀。在斗罗，太阳下能持久保持克阴的魂刃。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"替身术","品阶":"黄","出处":"火影忍者","说明":"用身边物替代被命中的位置。在斗罗，用备好的木段掩饰退到盾后的动作。限制：强度随等效等级封顶。","原始说明":"用身边物替代被命中的位置。在斗罗，用备好的木段掩饰退到盾后的动作。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"水上行走","品阶":"黄","出处":"火影忍者","说明":"在足底控制查克拉踏水。在斗罗，双脚点魂可沿静水推送绳索。限制：强度随等效等级封顶。","原始说明":"在足底控制查克拉踏水。在斗罗，双脚点魂可沿静水推送绳索。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"影手里剑之术","品阶":"黄","出处":"火影忍者","说明":"在飞行刃影下藏第二枚。在斗罗，可让信号片跟在可见诱饵后面飞过门岗。限制：强度随等效等级封顶。","原始说明":"在飞行刃影下藏第二枚。在斗罗，可让信号片跟在可见诱饵后面飞过门岗。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"空岛风贝","品阶":"黄","出处":"航海王","说明":"贝壳储风后可再放出。在斗罗，作临时鼓风魂导器的低功率风源。限制：强度随等效等级封顶。","原始说明":"贝壳储风后可再放出。在斗罗，作临时鼓风魂导器的低功率风源。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"空岛灯贝","品阶":"黄","出处":"航海王","说明":"可储光并放光。在斗罗，旅行者随时照亮临时医棚。限制：强度随等效等级封顶。","原始说明":"可储光并放光。在斗罗，旅行者随时照亮临时医棚。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"空岛水贝","品阶":"黄","出处":"航海王","说明":"能吐出存下的水。在斗罗，当作短时降温水囊。限制：强度随等效等级封顶。","原始说明":"能吐出存下的水。在斗罗，当作短时降温水囊。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"缚道之一·塞","品阶":"黄","出处":"死神","说明":"限制目标四肢动作。在斗罗，短暂合住自动演练傀的后臂。限制：强度随等效等级封顶。","原始说明":"限制目标四肢动作。在斗罗，短暂合住自动演练傀的后臂。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"缚道之四·灰绳","品阶":"黄","出处":"死神","说明":"形成绳状灵力拘束。在斗罗，使试炼中的同阶飞刀成束而落。限制：强度随等效等级封顶。","原始说明":"形成绳状灵力拘束。在斗罗，使试炼中的同阶飞刀成束而落。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"对话镜","品阶":"黄","出处":"从零开始的异世界生活","说明":"成对魔具用于远距对话。在斗罗，修阵两边可同步传口令。限制：强度随等效等级封顶。","原始说明":"成对魔具用于远距对话。在斗罗，修阵两边可同步传口令。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"阴魔法纱幕","品阶":"黄","出处":"从零开始的异世界生活","说明":"使范围中感官变迟钝。在斗罗，让同阶追击者短时认不清脚下坡度。限制：强度随等效等级封顶。","原始说明":"使范围中感官变迟钝。在斗罗，让同阶追击者短时认不清脚下坡度。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"魔钢锭","品阶":"黄","出处":"关于我转生变成史莱姆这档事","说明":"经魔素渗透的金属会随影响变性。在斗罗，适合造随融魂者慢慢调形的护腕。限制：强度随等效等级封顶。","原始说明":"经魔素渗透的金属会随影响变性。在斗罗，适合造随融魂者慢慢调形的护腕。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"初级魔法·点燃","品阶":"黄","出处":"为美好的世界献上祝福！","说明":"点燃微小火源。在斗罗，短时引燃熄灭的魂灯灯芯。限制：强度随等效等级封顶。","原始说明":"点燃微小火源。在斗罗，短时引燃熄灭的魂灯灯芯。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"偷窃技能","品阶":"黄","出处":"为美好的世界献上祝福！","说明":"有机会使对方一件持物转到自己手中。在斗罗，可在贴近后抽离一件易取的未绑定小物。限制：强度随等效等级封顶。","原始说明":"有机会使对方一件持物转到自己手中。在斗罗，可在贴近后抽离一件易取的未绑定小物。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"净化水","品阶":"黄","出处":"为美好的世界献上祝福！","说明":"阿库娅可净去水中污染。在斗罗，让少量混浊河水可用于清洗器具。限制：强度随等效等级封顶。","原始说明":"阿库娅可净去水中污染。在斗罗，让少量混浊河水可用于清洗器具。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"浮游石","品阶":"黄","出处":"神之塔","说明":"道具可令物体飘浮。在斗罗，稳住低负载的测距魂灯。限制：强度随等效等级封顶。","原始说明":"道具可令物体飘浮。在斗罗，稳住低负载的测距魂灯。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"星座硬币（小袋）","品阶":"黄","出处":"全知读者视角","说明":"星流能以硬币交易资源。在斗罗，用封存硬币向同意的星象魂阵交换光讯。限制：强度随等效等级封顶。","原始说明":"星流能以硬币交易资源。在斗罗，用封存硬币向同意的星象魂阵交换光讯。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"电之果","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"受撞会放电。在斗罗，用小电流验绝缘手套。限制：强度随等效等级封顶。","原始说明":"受撞会放电。在斗罗，用小电流验绝缘手套。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"混乱花","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"散粉使附近敌人互相攻击。在斗罗，令同阶低智魂兽短时认不出同群气味。限制：强度随等效等级封顶。","原始说明":"散粉使附近敌人互相攻击。在斗罗，令同阶低智魂兽短时认不出同群气味。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"追踪平台","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"左纳乌装置会追敌。在斗罗，可载照明灯循模拟兽踪练习识别。限制：强度随等效等级封顶。","原始说明":"左纳乌装置会追敌。在斗罗，可载照明灯循模拟兽踪练习识别。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"左纳乌操纵杆","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"能用于控制所组装的装置。在斗罗，让受训者借转杆操控朴素魂车。限制：强度随等效等级封顶。","原始说明":"能用于控制所组装的装置。在斗罗，让受训者借转杆操控朴素魂车。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"便携滑翔帆","品阶":"黄","出处":"塞尔达传说 王国之泪","说明":"在下落时张帆滑行。在斗罗，过风狭处用风势减轻落地。限制：强度随等效等级封顶。","原始说明":"在下落时张帆滑行。在斗罗，过风狭处用风势减轻落地。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"防寒服","品阶":"黄","出处":"塞尔达传说 旷野之息","说明":"保暖使林克免受低级寒冷。在斗罗，在飞霜时护住锻造手臂感知。限制：强度随等效等级封顶。","原始说明":"保暖使林克免受低级寒冷。在斗罗，在飞霜时护住锻造手臂感知。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"克洛格叶子","品阶":"黄","出处":"塞尔达传说 旷野之息","说明":"扇动可吹出强风。在斗罗，给停在浅滩的小舟送推力。限制：强度随等效等级封顶。","原始说明":"扇动可吹出强风。在斗罗，给停在浅滩的小舟送推力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"古代齿轮","品阶":"黄","出处":"塞尔达传说 旷野之息","说明":"守护者遗骸中的古代材料。在斗罗，用作旧魂钟自动校时的传动样件。限制：强度随等效等级封顶。","原始说明":"守护者遗骸中的古代材料。在斗罗，用作旧魂钟自动校时的传动样件。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"生命粉尘","品阶":"黄","出处":"怪物猎人","说明":"撒出可惠及同伴的回复粉。在斗罗，同时照看临近几名浅伤工人。限制：强度随等效等级封顶。","原始说明":"撒出可惠及同伴的回复粉。在斗罗，同时照看临近几名浅伤工人。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"臭气弹","品阶":"黄","出处":"怪物猎人","说明":"使部分大型怪物离开现场。在斗罗，令嗅觉灵敏的大型兽先离开事故地。限制：强度随等效等级封顶。","原始说明":"使部分大型怪物离开现场。在斗罗，令嗅觉灵敏的大型兽先离开事故地。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"毒怪鸟橡胶质皮","品阶":"黄","出处":"怪物猎人","说明":"橡胶质外皮可抗电。在斗罗，裁成走雷工匠的隔电手套。限制：强度随等效等级封顶。","原始说明":"橡胶质外皮可抗电。在斗罗，裁成走雷工匠的隔电手套。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"艾露猫蜜虫笼","品阶":"黄","出处":"怪物猎人","说明":"随从取蜜虫为猎人提供治疗。在斗罗，能让一笼魂蜜在打开时为浅伤降躁。限制：强度随等效等级封顶。","原始说明":"随从取蜜虫为猎人提供治疗。在斗罗，能让一笼魂蜜在打开时为浅伤降躁。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"魔镜","品阶":"黄","出处":"泰拉瑞亚","说明":"使用后传回重生点。在斗罗，通过手持镜上的标记返回本部驻营。限制：强度随等效等级封顶。","原始说明":"使用后传回重生点。在斗罗，通过手持镜上的标记返回本部驻营。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"金属探测器","品阶":"黄","出处":"泰拉瑞亚","说明":"提示附近珍贵矿物。在斗罗，过山路时找能指示富魂金的磁变化。限制：强度随等效等级封顶。","原始说明":"提示附近珍贵矿物。在斗罗，过山路时找能指示富魂金的磁变化。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"渔民袖珍宝典","品阶":"黄","出处":"泰拉瑞亚","说明":"能显示捕鱼力相关信息。在斗罗，测出一个钓点鱼儿聚集的时辰。限制：强度随等效等级封顶。","原始说明":"能显示捕鱼力相关信息。在斗罗，测出一个钓点鱼儿聚集的时辰。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"再生手环","品阶":"黄","出处":"泰拉瑞亚","说明":"装备后缓慢回复生命。在斗罗，守长梯时减慢腕处旧伤的疲劳。限制：强度随等效等级封顶。","原始说明":"装备后缓慢回复生命。在斗罗，守长梯时减慢腕处旧伤的疲劳。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"幸运马掌","品阶":"黄","出处":"泰拉瑞亚","说明":"防止坠落伤。在斗罗，给一跃下低台的足具预留缓冲力。限制：强度随等效等级封顶。","原始说明":"防止坠落伤。在斗罗，给一跃下低台的足具预留缓冲力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"赫尔墨斯靴","品阶":"黄","出处":"泰拉瑞亚","说明":"持续奔跑可升到较快速度。在斗罗，长直道上逐步提高小车牵引速度。限制：强度随等效等级封顶。","原始说明":"持续奔跑可升到较快速度。在斗罗，长直道上逐步提高小车牵引速度。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"云朵瓶","品阶":"黄","出处":"泰拉瑞亚","说明":"允许玩家二段跳跃。在斗罗，半空短踏一团魂气跨过断裂梁缝。限制：强度随等效等级封顶。","原始说明":"允许玩家二段跳跃。在斗罗，半空短踏一团魂气跨过断裂梁缝。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"奥术智慧","品阶":"黄","出处":"魔兽世界","说明":"法师可给队伍增进智力。在斗罗，让查看魂稿的徒弟暂时思路清醒。限制：强度随等效等级封顶。","原始说明":"法师可给队伍增进智力。在斗罗，让查看魂稿的徒弟暂时思路清醒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"漂浮术","品阶":"黄","出处":"魔兽世界","说明":"使目标漂浮并慢落。在斗罗，缓落至水面而不立刻浸湿。限制：强度随等效等级封顶。","原始说明":"使目标漂浮并慢落。在斗罗，缓落至水面而不立刻浸湿。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"治疗之泉图腾","品阶":"黄","出处":"魔兽世界","说明":"图腾会周期治疗附近盟友。在斗罗，在医棚下反复给浅伤者稳定气血。限制：强度随等效等级封顶。","原始说明":"图腾会周期治疗附近盟友。在斗罗，在医棚下反复给浅伤者稳定气血。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"净化灵魂","品阶":"黄","出处":"魔兽世界","说明":"萨满可移除友方特定负面效果。在斗罗，祓掉友人手臂上的低阶魂咒。限制：强度随等效等级封顶。","原始说明":"萨满可移除友方特定负面效果。在斗罗，祓掉友人手臂上的低阶魂咒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"拆卸","品阶":"黄","出处":"魔兽世界","说明":"令对方暂失用武器的能力。在斗罗，挑开手持魂具的暴走练功傀。限制：强度随等效等级封顶。","原始说明":"令对方暂失用武器的能力。在斗罗，挑开手持魂具的暴走练功傀。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"红羽团扇","品阶":"黄","出处":"原神","说明":"使用后加快滑翔。在斗罗，在同一条已测风廊提高滑翔速度。限制：强度随等效等级封顶。","原始说明":"使用后加快滑翔。在斗罗，在同一条已测风廊提高滑翔速度。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"寻仙的美食家","品阶":"黄","出处":"原神","说明":"部署后可在野外烹饪。在斗罗，给湿冷林地临时架一口小灶。限制：强度随等效等级封顶。","原始说明":"部署后可在野外烹饪。在斗罗，给湿冷林地临时架一口小灶。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"便携营养袋","品阶":"黄","出处":"原神","说明":"迅速使用选定的食物。在斗罗，可预存两种应急药膳供队友抽取。限制：强度随等效等级封顶。","原始说明":"迅速使用选定的食物。在斗罗，可预存两种应急药膳供队友抽取。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"鲱鱼先生柠檬挞","品阶":"黄","出处":"崩坏：星穹铁道","说明":"匹诺康尼的有特殊风味的料理。在斗罗，少量食用令疲乏者提神。限制：强度随等效等级封顶。","原始说明":"匹诺康尼的有特殊风味的料理。在斗罗，少量食用令疲乏者提神。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"源岩立方","品阶":"黄","出处":"明日方舟","说明":"常用工业加工材料。在斗罗，作为初级魂导外壳练材。限制：强度随等效等级封顶。","原始说明":"常用工业加工材料。在斗罗，作为初级魂导外壳练材。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"防御魔法","品阶":"黄","出处":"葬送的芙莉莲","说明":"现代魔法防护能挡常见攻击。在斗罗，将少量魂力配给将被击中的衣甲位置。限制：强度随等效等级封顶。","原始说明":"现代魔法防护能挡常见攻击。在斗罗，将少量魂力配给将被击中的衣甲位置。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"普通攻击魔法","品阶":"黄","出处":"葬送的芙莉莲","说明":"改造过的杀人魔法成为通用攻击。在斗罗，由集中魂力放小光束击碎练靶。限制：强度随等效等级封顶。","原始说明":"改造过的杀人魔法成为通用攻击。在斗罗，由集中魂力放小光束击碎练靶。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"强化魔术","品阶":"黄","出处":"Fate/stay night","说明":"向物件注魔力增强本来的作用。在斗罗，让一根快断的救援绳多撑一次提举。限制：强度随等效等级封顶。","原始说明":"向物件注魔力增强本来的作用。在斗罗，让一根快断的救援绳多撑一次提举。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"兰顿之兆","品阶":"黄","出处":"英雄联盟","说明":"可减轻暴击并使周边对手减速。在斗罗，让持盾者扛一次重撞并拖慢贴近者。限制：强度随等效等级封顶。","原始说明":"可减轻暴击并使周边对手减速。在斗罗，让持盾者扛一次重撞并拖慢贴近者。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"米凯尔的祝福","品阶":"黄","出处":"英雄联盟","说明":"可替友方解除部分控制并治疗。在斗罗，给隔开的友人融化腕间冻索。限制：强度随等效等级封顶。","原始说明":"可替友方解除部分控制并治疗。在斗罗，给隔开的友人融化腕间冻索。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"魔棒","品阶":"黄","出处":"Dota 2","说明":"吸收附近施法次数，可主动回复。在斗罗，收数次浅层魂技余波给自己补魂。限制：强度随等效等级封顶。","原始说明":"吸收附近施法次数，可主动回复。在斗罗，收数次浅层魂技余波给自己补魂。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"侦察守卫","品阶":"黄","出处":"Dota 2","说明":"放置后长期提供区域视野。在斗罗，在崖边让守夜者感到穿过地界的行动。限制：强度随等效等级封顶。","原始说明":"放置后长期提供区域视野。在斗罗，在崖边让守夜者感到穿过地界的行动。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"显影之尘","品阶":"黄","出处":"Dota 2","说明":"一定范围可揭露隐身敌人。在斗罗，扬粉显出靠近的隐身魂兽边缘。限制：强度随等效等级封顶。","原始说明":"一定范围可揭露隐身敌人。在斗罗，扬粉显出靠近的隐身魂兽边缘。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"无用挂件","品阶":"黄","出处":"Dota 2","说明":"可为持有者增进施法资源。在斗罗，让短小教练魂术多一丝供力。限制：强度随等效等级封顶。","原始说明":"可为持有者增进施法资源。在斗罗，让短小教练魂术多一丝供力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"世界仪","品阶":"黄","出处":"地下城与勇士","说明":"解除身上的异常状态。在斗罗，给误触低阶诅咒的人解除一处浅侵。限制：强度随等效等级封顶。","原始说明":"解除身上的异常状态。在斗罗，给误触低阶诅咒的人解除一处浅侵。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"银光落刃","品阶":"黄","出处":"地下城与勇士","说明":"从空中向下击出冲击。在斗罗，从短梯落地震开鞋边碎石。限制：强度随等效等级封顶。","原始说明":"从空中向下击出冲击。在斗罗，从短梯落地震开鞋边碎石。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"驱鬼经卷","品阶":"黄","出处":"倩女幽魂（1987）","说明":"燕赤霞以降妖法门与经咒助战。在斗罗，诵读时灼去门前一丝邪魅气息。限制：强度随等效等级封顶。","原始说明":"燕赤霞以降妖法门与经咒助战。在斗罗，诵读时灼去门前一丝邪魅气息。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"端午雄黄酒","品阶":"黄","出处":"白蛇传","说明":"雄黄酒曾使白素贞显露蛇形。在斗罗，可试出少数化形魂兽有无特定蛇类气息。限制：不得强喂。","原始说明":"雄黄酒曾使白素贞显露蛇形。在斗罗，可试出少数化形魂兽有无特定蛇类气息。","限制":"不得强喂。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"燃锡","品阶":"黄","出处":"迷雾之子","说明":"增强感官并变得更易受刺激。在斗罗，夜里察觉接近伤员的细碎响动。限制：强度随等效等级封顶。","原始说明":"增强感官并变得更易受刺激。在斗罗，夜里察觉接近伤员的细碎响动。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"御气术·旋流","品阶":"黄","出处":"阿凡达：最后的气宗","说明":"气宗大幅引风改变运动方向。在斗罗，可在滑坡拱口吹开扑面沙砾。限制：强度随等效等级封顶。","原始说明":"气宗大幅引风改变运动方向。在斗罗，可在滑坡拱口吹开扑面沙砾。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"护体神盾","品阶":"黄","出处":"英雄无敌III","说明":"降低近战所受伤害。在斗罗，给持盾队友卸开贴面一次震劲。限制：强度随等效等级封顶。","原始说明":"降低近战所受伤害。在斗罗，给持盾队友卸开贴面一次震劲。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"驱魔大法","品阶":"黄","出处":"英雄无敌III","说明":"消除战斗目标法术效果。在斗罗，把同阶浅层增幅和束缚一起解除。限制：强度随等效等级封顶。","原始说明":"消除战斗目标法术效果。在斗罗，把同阶浅层增幅和束缚一起解除。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"城镇传送卷轴","品阶":"黄","出处":"暗黑破坏神II","说明":"打开通向城镇的临时门户。在斗罗，可回附近已经登记的安全驿站。限制：强度随等效等级封顶。","原始说明":"打开通向城镇的临时门户。在斗罗，可回附近已经登记的安全驿站。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[1,2,3,4,5]},{"名称":"冰封装甲","品阶":"黄","出处":"暗黑破坏神II","说明":"加防御并冻结近身攻击者。在斗罗，用寒甲接住徒手搬拆时错位的冲撞。限制：强度随等效等级封顶。","原始说明":"加防御并冻结近身攻击者。在斗罗，用寒甲接住徒手搬拆时错位的冲撞。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"遥感","品阶":"黄","出处":"暗黑破坏神II","说明":"从远处作用于部分物品或机关。在斗罗，隔着积水拨动示警梢。限制：强度随等效等级封顶。","原始说明":"从远处作用于部分物品或机关。在斗罗，隔着积水拨动示警梢。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"聚集灵魂","品阶":"黄","出处":"空洞骑士","说明":"用积攒的灵魂进行疗愈。在斗罗，在立住脚跟时用余魂温合浅伤。限制：强度随等效等级封顶。","原始说明":"用积攒的灵魂进行疗愈。在斗罗，在立住脚跟时用余魂温合浅伤。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[1,2,3,4,5]},{"名称":"不动权杖","品阶":"紫","出处":"龙与地下城","说明":"按下按钮便能把短杖固定在半空。在斗罗可垫住正在坠落的石闸，为队友留出逃生缝隙。限制：超载会脱落。","原始说明":"按下按钮便能把短杖固定在半空。在斗罗可垫住正在坠落的石闸，为队友留出逃生缝隙。","限制":"超载会脱落。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"卡萨卡的毒牙","品阶":"紫","出处":"我独自升级","说明":"由巨蛇毒牙制成的短刀可使对手麻痹。在斗罗划破同阶魂兽外皮后，可短暂拖慢其扑击。限制：隔甲无效。","原始说明":"由巨蛇毒牙制成的短刀可使对手麻痹。在斗罗划破同阶魂兽外皮后，可短暂拖慢其扑击。","限制":"隔甲无效。","落点":"行囊","强度段":[2,3]},{"名称":"活点地图（测绘页）","品阶":"紫","出处":"哈利·波特","说明":"原图会标出城堡中人物的移动。在斗罗须先走遍一座院落，之后纸上能显出进入者的脚步。限制：只管测过的一院。","原始说明":"原图会标出城堡中人物的移动。在斗罗须先走遍一座院落，之后纸上能显出进入者的脚步。","限制":"只管测过的一院。","落点":"行囊","强度段":[2,3,4]},{"名称":"缩小帽","品阶":"紫","出处":"塞尔达传说 缩小帽","说明":"艾泽洛帮助林克缩小以进入微小世界。在斗罗可借微型入口潜入阵盘，找出断裂的魂导线路。限制：须从同一入口复原。","原始说明":"艾泽洛帮助林克缩小以进入微小世界。在斗罗可借微型入口潜入阵盘，找出断裂的魂导线路。","限制":"须从同一入口复原。","落点":"行囊","强度段":[1,2,3]},{"名称":"刺叮剑","品阶":"紫","出处":"霍比特人","说明":"比尔博的精灵短剑在奥克靠近时泛蓝光。在斗罗会对近处染有邪气的生物示警。限制：只示警不辨敌我。","原始说明":"比尔博的精灵短剑在奥克靠近时泛蓝光。在斗罗会对近处染有邪气的生物示警。","限制":"只示警不辨敌我。","落点":"行囊","强度段":[1,2,3]},{"名称":"海楼石手铐","品阶":"紫","出处":"航海王","说明":"海楼石能令果实能力者失力。在斗罗需先扣住双腕，才能扰乱俘虏的魂力调动。限制：高出一大层次可挣脱。","原始说明":"海楼石能令果实能力者失力。在斗罗需先扣住双腕，才能扰乱俘虏的魂力调动。","限制":"高出一大层次可挣脱。","落点":"行囊","强度段":[2,3,4]},{"名称":"贪欲宝珠","品阶":"紫","出处":"我独自升级","说明":"宝珠能放大施法者的魔法。在斗罗可给一次远程元素魂技增幅，代价是额外消耗魂力。限制：不放大肉身攻击。","原始说明":"宝珠能放大施法者的魔法。在斗罗可给一次远程元素魂技增幅，代价是额外消耗魂力。","限制":"不放大肉身攻击。","落点":"行囊","强度段":[2,3,4]},{"名称":"捆仙绳（仿绳）","品阶":"紫","出处":"封神演义","说明":"惧留孙的捆仙绳能自行缚人。在斗罗注魂后可绕过掩体捆住同阶目标，方便活捉。限制：绳身怕利刃，仿品只缚一人。","原始说明":"惧留孙的捆仙绳能自行缚人。在斗罗注魂后可绕过掩体捆住同阶目标，方便活捉。","限制":"绳身怕利刃，仿品只缚一人。","落点":"行囊","强度段":[2,3,4]},{"名称":"万能药（水药瓶）","品阶":"紫","出处":"关于我转生变成史莱姆这档事","说明":"利姆鲁用希波库特草制成高效回复药。在斗罗可让重伤队友稳住伤势，撑到治疗魂师赶来。限制：仅一瓶，不能恢复魂环。","原始说明":"利姆鲁用希波库特草制成高效回复药。在斗罗可让重伤队友稳住伤势，撑到治疗魂师赶来。","限制":"仅一瓶，不能恢复魂环。","落点":"行囊","强度段":[2,3,4]},{"名称":"阳五雷","品阶":"紫","出处":"一人之下","说明":"龙虎山阳雷迅烈外放。在斗罗，贴近后可沿潮湿甲缝震脱护甲。限制：遇绝缘甲效弱。","原始说明":"龙虎山阳雷迅烈外放。在斗罗，贴近后可沿潮湿甲缝震脱护甲。","限制":"遇绝缘甲效弱。","落点":"功法","强度段":[2,3,4,5]},{"名称":"阴五雷","品阶":"紫","出处":"一人之下","说明":"阴雷如粘稠雷浆蔓延。在斗罗，可沿地面堵住近身者的退路。限制：离开雷浆即缓解。","原始说明":"阴雷如粘稠雷浆蔓延。在斗罗，可沿地面堵住近身者的退路。","限制":"离开雷浆即缓解。","落点":"功法","强度段":[2,3,4,5]},{"名称":"倒转八方","品阶":"紫","出处":"一人之下","说明":"操纵近身力场改变外力方向。在斗罗，可偏开同阶斜刺而来的枪尖。限制：正面重压难偏。","原始说明":"操纵近身力场改变外力方向。在斗罗，可偏开同阶斜刺而来的枪尖。","限制":"正面重压难偏。","落点":"功法","强度段":[2,3,4,5]},{"名称":"锦襕袈裟","品阶":"紫","出处":"西游记","说明":"观音交给唐僧的宝衣。在斗罗，赴魂兽墓地时可压低侵入衣下的阴气。限制：强度随等效等级封顶。","原始说明":"观音交给唐僧的宝衣。在斗罗，赴魂兽墓地时可压低侵入衣下的阴气。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"七星剑","品阶":"紫","出处":"西游记","说明":"金银二角自兜率宫带出的剑。在斗罗，可借七处凝魂节点维持直刺的剑气。限制：断去一节点即散。","原始说明":"金银二角自兜率宫带出的剑。在斗罗，可借七处凝魂节点维持直刺的剑气。","限制":"断去一节点即散。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"定风丹","品阶":"紫","出处":"西游记","说明":"灵吉菩萨以此抵住风灾。在斗罗，携带后可穿过风洞保住呼吸节奏。限制：无力抵住山体坍塌。","原始说明":"灵吉菩萨以此抵住风灾。在斗罗，携带后可穿过风洞保住呼吸节奏。","限制":"无力抵住山体坍塌。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"混天绫","品阶":"紫","出处":"封神演义","说明":"哪吒红绫能缠卷翻搅水浪。在斗罗，可缚住水中伤员腰身牵上岸。限制：所缚越重消耗越快。","原始说明":"哪吒红绫能缠卷翻搅水浪。在斗罗，可缚住水中伤员腰身牵上岸。","限制":"所缚越重消耗越快。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"风火轮","品阶":"紫","出处":"封神演义","说明":"哪吒踏轮乘风火飞行。在斗罗，可短时跨过峡间断桥。限制：无法带整队。","原始说明":"哪吒踏轮乘风火飞行。在斗罗，可短时跨过峡间断桥。","限制":"无法带整队。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"莫邪宝剑","品阶":"紫","出处":"封神演义","说明":"黄天化的佩剑。在斗罗，可寻到魂力锻件接合处并撬裂它。限制：对一体成型件增幅小。","原始说明":"黄天化的佩剑。在斗罗，可寻到魂力锻件接合处并撬裂它。","限制":"对一体成型件增幅小。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"梦蛇","品阶":"紫","出处":"仙剑奇侠传","说明":"赵灵儿显化女娲族蛇身增强战力。在斗罗，兽武魂短时增强腰尾力量以攀岩缠柱。限制：形态会显露血脉特征。","原始说明":"赵灵儿显化女娲族蛇身增强战力。在斗罗，兽武魂短时增强腰尾力量以攀岩缠柱。","限制":"形态会显露血脉特征。","落点":"功法","强度段":[2,3,4,5]},{"名称":"万剑诀","品阶":"紫","出处":"仙剑奇侠传","说明":"蜀山剑气化作多剑袭来。在斗罗，可分剑气拦下从不同方向飞入的暗器。限制：每多一剑消耗递增。","原始说明":"蜀山剑气化作多剑袭来。在斗罗，可分剑气拦下从不同方向飞入的暗器。","限制":"每多一剑消耗递增。","落点":"功法","强度段":[2,3,4,5]},{"名称":"蜜蜂窝","品阶":"紫","出处":"仙剑奇侠传","说明":"抛出后由蜂群叮袭敌人。在斗罗，放出微小蜂群干扰同阶魂兽嗅探。限制：队友也须避开。","原始说明":"抛出后由蜂群叮袭敌人。在斗罗，放出微小蜂群干扰同阶魂兽嗅探。","限制":"队友也须避开。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"颠倒五行阵旗","品阶":"紫","出处":"凡人修仙传","说明":"阵旗布出防御阵并迷乱来路。在斗罗，可把营地来路折回入口以防走兽乱闯。限制：须定时换阵石。","原始说明":"阵旗布出防御阵并迷乱来路。在斗罗，可把营地来路折回入口以防走兽乱闯。","限制":"须定时换阵石。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"吸掌","品阶":"紫","出处":"斗破苍穹","说明":"斗技以掌心吸力拉拽物件。在斗罗，可从石缝吸回没卡死的魂导工具。限制：强度随等效等级封顶。","原始说明":"斗技以掌心吸力拉拽物件。在斗罗，可从石缝吸回没卡死的魂导工具。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"爆步","品阶":"紫","出处":"斗破苍穹","说明":"以迅猛踏力骤然加速。在斗罗，敏攻魂师可从静止跃过短壕。限制：硬地起步声响很大。","原始说明":"以迅猛踏力骤然加速。在斗罗，敏攻魂师可从静止跃过短壕。","限制":"硬地起步声响很大。","落点":"功法","强度段":[2,3,4,5]},{"名称":"皆字秘（触发篇）","品阶":"紫","出处":"遮天","说明":"九秘之一，可触发战力倍增。在斗罗，能短时集中本已有的魂力灌入一击。限制：触发飘忽且不能越阶。","原始说明":"九秘之一，可触发战力倍增。在斗罗，能短时集中本已有的魂力灌入一击。","限制":"触发飘忽且不能越阶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"万能钥匙","品阶":"紫","出处":"诡秘之主","说明":"学徒途径相关封印物，可开门也易走错。在斗罗，能解一扇普通魂力门，但使用者方向感会变差。限制：不能越过专属权限。","原始说明":"学徒途径相关封印物，可开门也易走错。在斗罗，能解一扇普通魂力门，但使用者方向感会变差。","限制":"不能越过专属权限。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"圣引灵炉","品阶":"紫","出处":"神印王座","说明":"灵炉能让敌方注意转向持有者。在斗罗，可牵动单一同阶魂兽的攻击方向以护伤员。限制：离得太远引不动。","原始说明":"灵炉能让敌方注意转向持有者。在斗罗，可牵动单一同阶魂兽的攻击方向以护伤员。","限制":"离得太远引不动。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"鱼肠剑（短刃）","品阶":"紫","出处":"星辰变","说明":"秦羽早期近身利刃。在斗罗，小巧便于在岩缝里割开缠绳。限制：强度随等效等级封顶。","原始说明":"秦羽早期近身利刃。在斗罗，小巧便于在岩缝里割开缠绳。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"卡利亚大剑","品阶":"紫","出处":"艾尔登法环","说明":"魔力长剑横扫。在斗罗，可扫开窄桥上多条拦截藤鞭。限制：强度随等效等级封顶。","原始说明":"魔力长剑横扫。在斗罗，可扫开窄桥上多条拦截藤鞭。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"卡利亚贯刺","品阶":"紫","出处":"艾尔登法环","说明":"魔力剑大幅向前刺击。在斗罗，越过斜盾刺断其外伸魂线。限制：强度随等效等级封顶。","原始说明":"魔力剑大幅向前刺击。在斗罗，越过斜盾刺断其外伸魂线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"魔法之境","品阶":"紫","出处":"艾尔登法环","说明":"阵内魔术更强。在斗罗，魂导师在原地布阵增聚远程术。限制：强度随等效等级封顶。","原始说明":"阵内魔术更强。在斗罗，魂导师在原地布阵增聚远程术。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"夜之女巫烟雾","品阶":"紫","出处":"艾尔登法环","说明":"放出损伤区域内生物的浓雾。在斗罗，以魂雾封死一处低洼车道。限制：强度随等效等级封顶。","原始说明":"放出损伤区域内生物的浓雾。在斗罗，以魂雾封死一处低洼车道。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"黑夜彗星","品阶":"紫","出处":"艾尔登法环","说明":"几乎看不见的魔力弹。在斗罗，从侧位越过只盯可见术光的敌手。限制：强度随等效等级封顶。","原始说明":"几乎看不见的魔力弹。在斗罗，从侧位越过只盯可见术光的敌手。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"海摩炮弹","品阶":"紫","出处":"艾尔登法环","说明":"辉石巨弹抛射爆开。在斗罗，可越墙击散门后堆着的土墙。限制：强度随等效等级封顶。","原始说明":"辉石巨弹抛射爆开。在斗罗，可越墙击散门后堆着的土墙。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"海摩大槌","品阶":"紫","出处":"艾尔登法环","说明":"凝成魔力重槌砸落。在斗罗，破碎甲壳敌人的一截护甲。限制：强度随等效等级封顶。","原始说明":"凝成魔力重槌砸落。在斗罗，破碎甲壳敌人的一截护甲。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"毁灭流星","品阶":"紫","出处":"艾尔登法环","说明":"放出数道追踪魔力流星。在斗罗，可同时盯住多只同阶飞兽。限制：强度随等效等级封顶。","原始说明":"放出数道追踪魔力流星。在斗罗，可同时盯住多只同阶飞兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"结晶散射","品阶":"紫","出处":"艾尔登法环","说明":"手前奔涌大量辉石碎片。在斗罗，截击借树丛遮蔽的飞针。限制：强度随等效等级封顶。","原始说明":"手前奔涌大量辉石碎片。在斗罗，截击借树丛遮蔽的飞针。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"岩石球","品阶":"紫","出处":"艾尔登法环","说明":"以重力拉起石块发射。在斗罗，把满地乱石变成拖慢前排的障碍。限制：强度随等效等级封顶。","原始说明":"以重力拉起石块发射。在斗罗，把满地乱石变成拖慢前排的障碍。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"黑焰刀刃","品阶":"紫","出处":"艾尔登法环","说明":"为右手武器包覆黑焰。在斗罗，短时灼去刚附到刃上的诅咒。限制：强度随等效等级封顶。","原始说明":"为右手武器包覆黑焰。在斗罗，短时灼去刚附到刃上的诅咒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"光环","品阶":"紫","出处":"艾尔登法环","说明":"投出的光轮能回到手边。在斗罗，回程可再割开一道魂绳。限制：强度随等效等级封顶。","原始说明":"投出的光轮能回到手边。在斗罗，回程可再割开一道魂绳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"火焰啊，赐予我力量","品阶":"紫","出处":"艾尔登法环","说明":"祷告增强物理与火焰攻击。在斗罗，让锻锤落下时连带一次高温震击。限制：强度随等效等级封顶。","原始说明":"祷告增强物理与火焰攻击。在斗罗，让锻锤落下时连带一次高温震击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"火焰的庇佑","品阶":"紫","出处":"艾尔登法环","说明":"祷告显著降低受火伤害。在斗罗，护一名工匠入炉检修。限制：强度随等效等级封顶。","原始说明":"祷告显著降低受火伤害。在斗罗，护一名工匠入炉检修。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"野兽活力","品阶":"紫","出处":"艾尔登法环","说明":"祷告使生机缓缓回复。在斗罗，行军中让散去的体力逐步回暖。限制：强度随等效等级封顶。","原始说明":"祷告使生机缓缓回复。在斗罗，行军中让散去的体力逐步回暖。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"毒雾","品阶":"紫","出处":"艾尔登法环","说明":"在前方吐出毒雾。在斗罗，可封一条不宜让兽群进入的沟。限制：强度随等效等级封顶。","原始说明":"在前方吐出毒雾。在斗罗，可封一条不宜让兽群进入的沟。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"熔炉百相之尾","品阶":"紫","出处":"艾尔登法环","说明":"凝成巨尾扫击。在斗罗，兽武魂可护住背后空当。限制：强度随等效等级封顶。","原始说明":"凝成巨尾扫击。在斗罗，兽武魂可护住背后空当。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"闪电羊球","品阶":"紫","出处":"艾尔登法环","说明":"战技放电并翻滚前进。在斗罗，可压低身体滚越牵制索。限制：转向不易。","原始说明":"战技放电并翻滚前进。在斗罗，可压低身体滚越牵制索。","限制":"转向不易。","落点":"功法","强度段":[2,3,4,5]},{"名称":"石肤术","品阶":"紫","出处":"上古卷轴V","说明":"以法术提升护甲。在斗罗，皮肤暂可耐一片高速碎屑。限制：强度随等效等级封顶。","原始说明":"以法术提升护甲。在斗罗，皮肤暂可耐一片高速碎屑。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"生命探知","品阶":"紫","出处":"上古卷轴V","说明":"在视野外察觉活物。在斗罗，看出冻雪下待救者的热魂。限制：强度随等效等级封顶。","原始说明":"在视野外察觉活物。在斗罗，看出冻雪下待救者的热魂。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"变矿术","品阶":"紫","出处":"上古卷轴V","说明":"把铁矿改银矿再改金矿。在斗罗，以魂力改善一小块可锻矿材导性。限制：强度随等效等级封顶。","原始说明":"把铁矿改银矿再改金矿。在斗罗，以魂力改善一小块可锻矿材导性。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"阿祖拉之星","品阶":"紫","出处":"上古卷轴V","说明":"可以重复使用的灵魂石。在斗罗，把一份无主魂能存进可循环的宝石。限制：强度随等效等级封顶。","原始说明":"可以重复使用的灵魂石。在斗罗，把一份无主魂能存进可循环的宝石。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"悲痛匕首","品阶":"紫","出处":"上古卷轴V","说明":"刃口能夺取生命力。在斗罗，对付失控傀儡时收回其漏出的气血。限制：强度随等效等级封顶。","原始说明":"刃口能夺取生命力。在斗罗，对付失控傀儡时收回其漏出的气血。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"破晓者","品阶":"紫","出处":"上古卷轴V","说明":"圣剑可令击倒的亡灵爆发驱邪之光。在斗罗，可用同阶邪灵的消散带走近处邪雾。限制：强度随等效等级封顶。","原始说明":"圣剑可令击倒的亡灵爆发驱邪之光。在斗罗，可用同阶邪灵的消散带走近处邪雾。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"北风炸弹（寒晶）","品阶":"紫","出处":"猎魔人3","说明":"爆开后可冻结敌人。在斗罗，使湿地上追兵的鞋底暂粘地面。限制：强度随等效等级封顶。","原始说明":"爆开后可冻结敌人。在斗罗，使湿地上追兵的鞋底暂粘地面。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"阿尔德法印","品阶":"紫","出处":"猎魔人3","说明":"向前方冲击击退目标。在斗罗，撬开阻道木栅。限制：强度随等效等级封顶。","原始说明":"向前方冲击击退目标。在斗罗，撬开阻道木栅。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"返乡","品阶":"紫","出处":"黑暗之魂","说明":"奇迹送还施法者至已坐过的篝火旁。在斗罗，可沿事先点过的魂火返回营地。限制：强度随等效等级封顶。","原始说明":"奇迹送还施法者至已坐过的篝火旁。在斗罗，可沿事先点过的魂火返回营地。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"隐形身躯","品阶":"紫","出处":"黑暗之魂","说明":"大幅降低自身可见度。在斗罗，有限光照下接近阵障开关。限制：强度随等效等级封顶。","原始说明":"大幅降低自身可见度。在斗罗，有限光照下接近阵障开关。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"嘲骷髅（诱敌骨）","品阶":"紫","出处":"黑暗之魂","说明":"遗骨吸引部分敌人追逐。在斗罗，分散嗅到残魂的幼兽。限制：强度随等效等级封顶。","原始说明":"遗骨吸引部分敌人追逐。在斗罗，分散嗅到残魂的幼兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"寻求指引","品阶":"紫","出处":"黑暗之魂","说明":"显出更多留言提示。在斗罗，可让附近失色的魂力笔迹复显。限制：强度随等效等级封顶。","原始说明":"显出更多留言提示。在斗罗，可让附近失色的魂力笔迹复显。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"祈愿","品阶":"紫","出处":"宝可梦","说明":"过一小段时间后回复场上同伴。在斗罗，撤离前先为接防者留一股疗魂余力。限制：强度随等效等级封顶。","原始说明":"过一小段时间后回复场上同伴。在斗罗，撤离前先为接防者留一股疗魂余力。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"芳香治疗","品阶":"紫","出处":"宝可梦","说明":"用香气为同伴缓解异常。在斗罗，按同队各人的浅层气血伤分香，助醒神。限制：强度随等效等级封顶。","原始说明":"用香气为同伴缓解异常。在斗罗，按同队各人的浅层气血伤分香，助醒神。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"治愈波动","品阶":"紫","出处":"宝可梦","说明":"以治愈波恢复目标体力。在斗罗，从栅外缓解受困同伴的体力衰竭。限制：强度随等效等级封顶。","原始说明":"以治愈波恢复目标体力。在斗罗，从栅外缓解受困同伴的体力衰竭。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"生命水滴","品阶":"紫","出处":"宝可梦","说明":"自己与同伴都能得到回复。在斗罗，一团碎水分润同队数处轻伤。限制：强度随等效等级封顶。","原始说明":"自己与同伴都能得到回复。在斗罗，一团碎水分润同队数处轻伤。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"光合作用","品阶":"紫","出处":"宝可梦","说明":"按天气回复体力。在斗罗，草武魂在烈日下恢复行进消耗。限制：强度随等效等级封顶。","原始说明":"按天气回复体力。在斗罗，草武魂在烈日下恢复行进消耗。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"羽栖","品阶":"紫","出处":"宝可梦","说明":"着陆回复且暂失飞行属性。在斗罗，翼武魂伏地收翼恢复筋力。限制：强度随等效等级封顶。","原始说明":"着陆回复且暂失飞行属性。在斗罗，翼武魂伏地收翼恢复筋力。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"盐腌","品阶":"紫","出处":"宝可梦","说明":"盐分持续伤害目标且克水钢。在斗罗，用干盐慢慢抽走湿态魂导阵表面水气。限制：强度随等效等级封顶。","原始说明":"盐分持续伤害目标且克水钢。在斗罗，用干盐慢慢抽走湿态魂导阵表面水气。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"吸血","品阶":"紫","出处":"宝可梦","说明":"命中吸取体力。在斗罗，吸收溢散兽血气息缓解自身脱力。限制：强度随等效等级封顶。","原始说明":"命中吸取体力。在斗罗，吸收溢散兽血气息缓解自身脱力。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"急速折返","品阶":"紫","出处":"宝可梦","说明":"攻击完便迅速换下。在斗罗，出手后借侧向牵引回到队列。限制：强度随等效等级封顶。","原始说明":"攻击完便迅速换下。在斗罗，出手后借侧向牵引回到队列。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"伏特替换","品阶":"紫","出处":"宝可梦","说明":"击出一道电流后换位。在斗罗，交接魂位时留一道电痕滞敌。限制：强度随等效等级封顶。","原始说明":"击出一道电流后换位。在斗罗，交接魂位时留一道电痕滞敌。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"电网","品阶":"紫","出处":"宝可梦","说明":"射电网并令对手减速。在斗罗，从地面挂住低飞兽翼掩护过桥。限制：强度随等效等级封顶。","原始说明":"射电网并令对手减速。在斗罗，从地面挂住低飞兽翼掩护过桥。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"电气场地","品阶":"紫","出处":"宝可梦","说明":"地面带电并阻止睡眠。在斗罗，通电魂阵附近的岗哨可抵浅层睡雾。限制：强度随等效等级封顶。","原始说明":"地面带电并阻止睡眠。在斗罗，通电魂阵附近的岗哨可抵浅层睡雾。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水流环","品阶":"紫","出处":"宝可梦","说明":"水膜为自身持续恢复。在斗罗，薄膜保持破皮湿润并过滤沙砾。限制：强度随等效等级封顶。","原始说明":"水膜为自身持续恢复。在斗罗，薄膜保持破皮湿润并过滤沙砾。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水流喷射","品阶":"紫","出处":"宝可梦","说明":"以水压高速抢先接近。在斗罗，可从岸边贴着水面送救绳。限制：强度随等效等级封顶。","原始说明":"以水压高速抢先接近。在斗罗，可从岸边贴着水面送救绳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水流裂破","品阶":"紫","出处":"宝可梦","说明":"重水冲击可能降低防御。在斗罗，冲开甲缝沉积使后续冲击更易奏效。限制：强度随等效等级封顶。","原始说明":"重水冲击可能降低防御。在斗罗，冲开甲缝沉积使后续冲击更易奏效。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水之波动","品阶":"紫","出处":"宝可梦","说明":"水波可令对方混乱。在斗罗，在水中扰乱目标的回声感知。限制：强度随等效等级封顶。","原始说明":"水波可令对方混乱。在斗罗，在水中扰乱目标的回声感知。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"浊流","品阶":"紫","出处":"宝可梦","说明":"浑水打击多敌并可能压低命中。在斗罗，以卷沙水势妨碍多向瞄准。限制：强度随等效等级封顶。","原始说明":"浑水打击多敌并可能压低命中。在斗罗，以卷沙水势妨碍多向瞄准。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"飞翔","品阶":"紫","出处":"宝可梦","说明":"先腾空再落下攻击。在斗罗，短程上升攀过立柱再落击。限制：强度随等效等级封顶。","原始说明":"先腾空再落下攻击。在斗罗，短程上升攀过立柱再落击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"潜水","品阶":"紫","出处":"宝可梦","说明":"先潜入水中再突击。在斗罗，可避开水面火浪从侧边浮回。限制：强度随等效等级封顶。","原始说明":"先潜入水中再突击。在斗罗，可避开水面火浪从侧边浮回。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"挖洞","品阶":"紫","出处":"宝可梦","说明":"钻地后从地底出击。在斗罗，在松软坡土中快速挖临时侧洞。限制：强度随等效等级封顶。","原始说明":"钻地后从地底出击。在斗罗，在松软坡土中快速挖临时侧洞。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"拍落","品阶":"紫","出处":"宝可梦","说明":"把目标携带物打落。在斗罗，用贴身拍击剥掉外露蓄魂徽记。限制：强度随等效等级封顶。","原始说明":"把目标携带物打落。在斗罗，用贴身拍击剥掉外露蓄魂徽记。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"妖精之风","品阶":"紫","出处":"宝可梦","说明":"吹出含妖精力量的微风。在斗罗，把薄薄邪味逐出草药晒台。限制：强度随等效等级封顶。","原始说明":"吹出含妖精力量的微风。在斗罗，把薄薄邪味逐出草药晒台。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"蓄能焰袭","品阶":"紫","出处":"宝可梦","说明":"裹火撞击且提升速度。在斗罗，先热身再顺火势沿斜道提速。限制：强度随等效等级封顶。","原始说明":"裹火撞击且提升速度。在斗罗，先热身再顺火势沿斜道提速。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"磷火","品阶":"紫","出处":"宝可梦","说明":"投出鬼火使目标灼伤。在斗罗，鬼火标定低阶敌人的踏足点。限制：强度随等效等级封顶。","原始说明":"投出鬼火使目标灼伤。在斗罗，鬼火标定低阶敌人的踏足点。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"觉醒力量","品阶":"紫","出处":"宝可梦","说明":"招式属性取决于自身。在斗罗，指出练武魂时最适合外放的副属性。限制：强度随等效等级封顶。","原始说明":"招式属性取决于自身。在斗罗，指出练武魂时最适合外放的副属性。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"磁场操控","品阶":"紫","出处":"宝可梦","说明":"同步强化特定特性的同伴。在斗罗，让同调金属武魂者分担阵器反震。限制：强度随等效等级封顶。","原始说明":"同步强化特定特性的同伴。在斗罗，让同调金属武魂者分担阵器反震。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"磨爪","品阶":"紫","出处":"宝可梦","说明":"提高攻击与命中。在斗罗，预先磨准爪系武魂握距和切角。限制：强度随等效等级封顶。","原始说明":"提高攻击与命中。在斗罗，预先磨准爪系武魂握距和切角。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"刺耳声","品阶":"紫","出处":"宝可梦","说明":"刺耳鸣叫削弱防御。在斗罗，震松贴合不良的同阶魂甲接缝。限制：强度随等效等级封顶。","原始说明":"刺耳鸣叫削弱防御。在斗罗，震松贴合不良的同阶魂甲接缝。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"假跪真撞","品阶":"紫","出处":"宝可梦","说明":"佯装屈服后以头撞击。在斗罗，诱开下盘封锁后近身反击。限制：强度随等效等级封顶。","原始说明":"佯装屈服后以头撞击。在斗罗，诱开下盘封锁后近身反击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"冰砾","品阶":"紫","出处":"宝可梦","说明":"抢先快速射出冰块。在斗罗，以微小冰粒打偏刚点火的引线。限制：强度随等效等级封顶。","原始说明":"抢先快速射出冰块。在斗罗，以微小冰粒打偏刚点火的引线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"冰冻之风","品阶":"紫","出处":"宝可梦","说明":"寒风打击并拖慢对手。在斗罗，让湿衣结薄霜妨碍长距离追击。限制：强度随等效等级封顶。","原始说明":"寒风打击并拖慢对手。在斗罗，让湿衣结薄霜妨碍长距离追击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"细雪","品阶":"紫","出处":"宝可梦","说明":"喷出细雪并可能冻结目标。在斗罗，让曲折坡面显出隐蔽脚印。限制：强度随等效等级封顶。","原始说明":"喷出细雪并可能冻结目标。在斗罗，让曲折坡面显出隐蔽脚印。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"火焰轮","品阶":"紫","出处":"宝可梦","说明":"滚火冲击并能自解冻结。在斗罗，翻滚穿过薄霜堵住的巷口。限制：强度随等效等级封顶。","原始说明":"滚火冲击并能自解冻结。在斗罗，翻滚穿过薄霜堵住的巷口。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"敲击术","品阶":"紫","出处":"龙与地下城","说明":"打开大多数锁且有响声。在斗罗，敲开弃置器室的低阶魂锁。限制：强度随等效等级封顶。","原始说明":"打开大多数锁且有响声。在斗罗，敲开弃置器室的低阶魂锁。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"秘法锁","品阶":"紫","出处":"龙与地下城","说明":"为门或容器施加魔法锁。在斗罗，给待修魂导箱设持主人可开之封。限制：强度随等效等级封顶。","原始说明":"为门或容器施加魔法锁。在斗罗，给待修魂导箱设持主人可开之封。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"镜影术","品阶":"紫","出处":"龙与地下城","说明":"数个分身可能替本人受到攻击。在斗罗，用两道魂像耗去狙手首轮瞄准。限制：强度随等效等级封顶。","原始说明":"数个分身可能替本人受到攻击。在斗罗，用两道魂像耗去狙手首轮瞄准。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"朦胧术","品阶":"紫","出处":"龙与地下城","说明":"轮廓波动使攻击不易瞄准。在斗罗，过窄口时可躲开看影出手的刀客。限制：强度随等效等级封顶。","原始说明":"轮廓波动使攻击不易瞄准。在斗罗，过窄口时可躲开看影出手的刀客。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"缄默术","品阶":"紫","出处":"龙与地下城","说明":"区内无声。在斗罗，在营地圈出听不到急诊声的避险区。限制：强度随等效等级封顶。","原始说明":"区内无声。在斗罗，在营地圈出听不到急诊声的避险区。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"巧言术","品阶":"紫","出处":"龙与地下城","说明":"理解并被各种语言听懂。在斗罗，让不同部族一次商谈不用翻译。限制：强度随等效等级封顶。","原始说明":"理解并被各种语言听懂。在斗罗，让不同部族一次商谈不用翻译。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"寻获物件","品阶":"紫","出处":"龙与地下城","说明":"指引熟悉物件的方向。在斗罗，循魂导残纹找回落水的指定零件。限制：强度随等效等级封顶。","原始说明":"指引熟悉物件的方向。在斗罗，循魂导残纹找回落水的指定零件。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"动植物定位术","品阶":"紫","出处":"龙与地下城","说明":"感知某类动植物的方位。在斗罗，沿林中水流找到需要的止血草。限制：强度随等效等级封顶。","原始说明":"感知某类动植物的方位。在斗罗，沿林中水流找到需要的止血草。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"妖火","品阶":"紫","出处":"龙与地下城","说明":"以彩火勾勒生物和物品轮廓。在斗罗，给隐形飞兽描边以便阵手锁定。限制：强度随等效等级封顶。","原始说明":"以彩火勾勒生物和物品轮廓。在斗罗，给隐形飞兽描边以便阵手锁定。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"蛛网术","品阶":"紫","出处":"龙与地下城","说明":"布蛛网困住进入者。在斗罗，在岔口阻慢两方混杂的追兵。限制：强度随等效等级封顶。","原始说明":"布蛛网困住进入者。在斗罗，在岔口阻慢两方混杂的追兵。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"蛛行术","品阶":"紫","出处":"龙与地下城","说明":"在墙和天花板上行走。在斗罗，贴洞顶避开下方沸腾的水。限制：强度随等效等级封顶。","原始说明":"在墙和天花板上行走。在斗罗，贴洞顶避开下方沸腾的水。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"人类定身术","品阶":"紫","出处":"龙与地下城","说明":"使类人生物麻痹定住。在斗罗，以魂力制止挣扎的同阶俘虏。限制：强度随等效等级封顶。","原始说明":"使类人生物麻痹定住。在斗罗，以魂力制止挣扎的同阶俘虏。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"迷踪步","品阶":"紫","出处":"龙与地下城","说明":"雾中短距瞬移。在斗罗，从正落下的同阶魂锤旁移开数步。限制：强度随等效等级封顶。","原始说明":"雾中短距瞬移。在斗罗，从正落下的同阶魂锤旁移开数步。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"护卫之链","品阶":"紫","出处":"龙与地下城","说明":"替受护者分担伤害。在斗罗，医疗魂师短时接走伤员一部分冲击。限制：强度随等效等级封顶。","原始说明":"替受护者分担伤害。在斗罗，医疗魂师短时接走伤员一部分冲击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"防护毒素","品阶":"紫","出处":"龙与地下城","说明":"可以祛毒并额外抵御毒素。在斗罗，排出伤员体内未走到心脉的兽毒。限制：强度随等效等级封顶。","原始说明":"可以祛毒并额外抵御毒素。在斗罗，排出伤员体内未走到心脉的兽毒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"浮空术","品阶":"紫","出处":"龙与地下城","说明":"让单一目标上下浮动。在斗罗，把卡在井内的器箱提到井口。限制：强度随等效等级封顶。","原始说明":"让单一目标上下浮动。在斗罗，把卡在井内的器箱提到井口。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"炽焰法球","品阶":"紫","出处":"龙与地下城","说明":"可操纵一团火焰撞向敌人。在斗罗，沿曲巷滚火逼开喜阴的魂虫。限制：强度随等效等级封顶。","原始说明":"可操纵一团火焰撞向敌人。在斗罗，沿曲巷滚火逼开喜阴的魂虫。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"治愈祷言","品阶":"紫","出处":"龙与地下城","说明":"仪式后为多名伙伴恢复生命。在斗罗，在撤营后的喘息期分治数处轻伤。限制：强度随等效等级封顶。","原始说明":"仪式后为多名伙伴恢复生命。在斗罗，在撤营后的喘息期分治数处轻伤。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"活力灵光","品阶":"紫","出处":"龙与地下城","说明":"施术者周围可反复治疗。在斗罗，维持一处紧急处理伤口的安全位。限制：强度随等效等级封顶。","原始说明":"施术者周围可反复治疗。在斗罗，维持一处紧急处理伤口的安全位。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"寒冰射线","品阶":"紫","出处":"龙与地下城","说明":"冰束命中使行动变慢。在斗罗，打湿地面后沿一条直线结冰。限制：强度随等效等级封顶。","原始说明":"冰束命中使行动变慢。在斗罗，打湿地面后沿一条直线结冰。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"弱能射线","品阶":"紫","出处":"龙与地下城","说明":"减弱目标的输出能力。在斗罗，让举盾的同阶者握力暂降。限制：强度随等效等级封顶。","原始说明":"减弱目标的输出能力。在斗罗，让举盾的同阶者握力暂降。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"闪现术","品阶":"紫","出处":"龙与地下城","说明":"有机会跳离现有位面再返回。在斗罗，受压时短暂脱离阵面躲避落刃。限制：返回点在原处附近。","原始说明":"有机会跳离现有位面再返回。在斗罗，受压时短暂脱离阵面躲避落刃。","限制":"返回点在原处附近。","落点":"功法","强度段":[2,3,4,5]},{"名称":"集体治愈真言","品阶":"紫","出处":"龙与地下城","说明":"向选中多目标送出短促治愈。在斗罗，让分散在阵脚的人各恢复少许体力。限制：强度随等效等级封顶。","原始说明":"向选中多目标送出短促治愈。在斗罗，让分散在阵脚的人各恢复少许体力。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"伸缩耳","品阶":"紫","出处":"哈利·波特","说明":"细线尽头的耳朵可偷听远处。在斗罗，抵住中空墙缝听出幸存者敲击。限制：强度随等效等级封顶。","原始说明":"细线尽头的耳朵可偷听远处。在斗罗，抵住中空墙缝听出幸存者敲击。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"双面镜","品阶":"紫","出处":"哈利·波特","说明":"两镜间可以通信。在斗罗，持镜两人各驻一处营门互报。限制：强度随等效等级封顶。","原始说明":"两镜间可以通信。在斗罗，持镜两人各驻一处营门互报。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"飞天扫帚","品阶":"紫","出处":"哈利·波特","说明":"巫师骑乘飞行。在斗罗，以低空飞渡避免踏碎水下遗器。限制：强度随等效等级封顶。","原始说明":"巫师骑乘飞行。在斗罗，以低空飞渡避免踏碎水下遗器。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"隐形衣","品阶":"紫","出处":"哈利·波特","说明":"可遮住披衣者身形。在斗罗，在实布遮盖完整时隐藏一个步行人。限制：强度随等效等级封顶。","原始说明":"可遮住披衣者身形。在斗罗，在实布遮盖完整时隐藏一个步行人。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"显影药水","品阶":"紫","出处":"哈利·波特","说明":"用于显露原来不可见的线索。在斗罗，滴出器具上被抹过的低阶魂刻。限制：强度随等效等级封顶。","原始说明":"用于显露原来不可见的线索。在斗罗，滴出器具上被抹过的低阶魂刻。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"复方汤剂","品阶":"紫","出处":"哈利·波特","说明":"服用可暂化作特定他人外貌。在斗罗，短时改变面容与体态辅助逃脱。限制：魂力指纹和武魂不变。","原始说明":"服用可暂化作特定他人外貌。在斗罗，短时改变面容与体态辅助逃脱。","限制":"魂力指纹和武魂不变。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"除你武器","品阶":"紫","出处":"哈利·波特","说明":"使对手脱手落下武器。在斗罗，换位时卸落对方未链接的魂导杖。限制：强度随等效等级封顶。","原始说明":"使对手脱手落下武器。在斗罗，换位时卸落对方未链接的魂导杖。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"障碍重重","品阶":"紫","出处":"哈利·波特","说明":"令目标暂缓前进。在斗罗，迟滞滑下坡来的同阶空车。限制：强度随等效等级封顶。","原始说明":"令目标暂缓前进。在斗罗，迟滞滑下坡来的同阶空车。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"昏昏倒地","品阶":"紫","出处":"哈利·波特","说明":"使被命中者昏迷。在斗罗，在短程救人时使同阶挟持者手脚一松。限制：强度随等效等级封顶。","原始说明":"使被命中者昏迷。在斗罗，在短程救人时使同阶挟持者手脚一松。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"幻身咒","品阶":"紫","出处":"哈利·波特","说明":"外观融入环境。在斗罗，伏在树干侧取树皮纹路隐形。限制：强度随等效等级封顶。","原始说明":"外观融入环境。在斗罗，伏在树干侧取树皮纹路隐形。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"绿叶胸针","品阶":"紫","出处":"魔戒","说明":"洛丝萝林送出的精灵披风有叶形扣。在斗罗，掉落后能留下队友约定的浅魂信号。限制：强度随等效等级封顶。","原始说明":"洛丝萝林送出的精灵披风有叶形扣。在斗罗，掉落后能留下队友约定的浅魂信号。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"精灵斗篷","品阶":"紫","出处":"魔戒","说明":"便于在不同环境隐藏。在斗罗，在林中静伏时显得像附近枝石。限制：强度随等效等级封顶。","原始说明":"便于在不同环境隐藏。在斗罗，在林中静伏时显得像附近枝石。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"隐","品阶":"紫","出处":"猎人","说明":"隐藏念能力所显露的气。在斗罗，短时隐藏引入陷井的一根魂线。限制：强度随等效等级封顶。","原始说明":"隐藏念能力所显露的气。在斗罗，短时隐藏引入陷井的一根魂线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"强化系硬","品阶":"紫","出处":"猎人","说明":"把大量气聚在一处。在斗罗，以拳背全力接一次同阶兵刃。限制：身体其余处防护变弱。","原始说明":"把大量气聚在一处。在斗罗，以拳背全力接一次同阶兵刃。","限制":"身体其余处防护变弱。","落点":"功法","强度段":[2,3,4,5]},{"名称":"雷之呼吸·霹雳一闪","品阶":"紫","出处":"鬼灭之刃","说明":"聚力一足高速接近。在斗罗，穿过同阶盾手防线前来不及封住的缝。限制：强度随等效等级封顶。","原始说明":"聚力一足高速接近。在斗罗，穿过同阶盾手防线前来不及封住的缝。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"虫之呼吸·蜂牙之舞","品阶":"紫","出处":"鬼灭之刃","说明":"以突刺将毒送进鬼体。在斗罗，以魂针精确注药到坏死关节边沿。限制：强度随等效等级封顶。","原始说明":"以突刺将毒送进鬼体。在斗罗，以魂针精确注药到坏死关节边沿。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"多重影分身","品阶":"紫","出处":"火影忍者","说明":"大量实体分身均分查克拉。在斗罗，可让两具临时魂身分头搬运轻伤员。限制：魂力会按身数分摊。","原始说明":"大量实体分身均分查克拉。在斗罗，可让两具临时魂身分头搬运轻伤员。","限制":"魂力会按身数分摊。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水牢之术","品阶":"紫","出处":"火影忍者","说明":"持续维持圆水牢困敌。在斗罗，短时控住失去行动能力的水性目标。限制：持者必须供魂。","原始说明":"持续维持圆水牢困敌。在斗罗，短时控住失去行动能力的水性目标。","限制":"持者必须供魂。","落点":"功法","强度段":[2,3,4,5]},{"名称":"土流壁","品阶":"紫","出处":"火影忍者","说明":"升起土质障壁。在斗罗，在滑行车队一侧顶起土墩防侧覆。限制：强度随等效等级封顶。","原始说明":"升起土质障壁。在斗罗，在滑行车队一侧顶起土墩防侧覆。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"感知结界","品阶":"紫","出处":"火影忍者","说明":"通过结界感知闯入者。在斗罗，靠营边三枚桩识别新进魂息。限制：强度随等效等级封顶。","原始说明":"通过结界感知闯入者。在斗罗，靠营边三枚桩识别新进魂息。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"影子模仿术","品阶":"紫","出处":"火影忍者","说明":"影相接后让目标同动。在斗罗，拉住伸过半扇门的同阶敌手的步态。限制：强度随等效等级封顶。","原始说明":"影相接后让目标同动。在斗罗，拉住伸过半扇门的同阶敌手的步态。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"空岛冲击贝","品阶":"紫","出处":"航海王","说明":"储存撞击再释放。在斗罗，分担甲板受到的一次同阶冲击并归还。限制：强度随等效等级封顶。","原始说明":"储存撞击再释放。在斗罗，分担甲板受到的一次同阶冲击并归还。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"剃","品阶":"紫","出处":"航海王","说明":"六式以快踏造成突进。在斗罗，可在近距离倏然跨过空位。限制：强度随等效等级封顶。","原始说明":"六式以快踏造成突进。在斗罗，可在近距离倏然跨过空位。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"月步","品阶":"紫","出处":"航海王","说明":"六式踏空气维持滞空。在斗罗，在倒挂悬梁下踏两步回架。限制：强度随等效等级封顶。","原始说明":"六式踏空气维持滞空。在斗罗，在倒挂悬梁下踏两步回架。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"纸绘","品阶":"紫","出处":"航海王","说明":"六式卸力后变得轻软。在斗罗，让过近身越盾扑来的同阶劲风。限制：强度随等效等级封顶。","原始说明":"六式卸力后变得轻软。在斗罗，让过近身越盾扑来的同阶劲风。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"岚脚","品阶":"紫","出处":"航海王","说明":"足刀斩出气刃。在斗罗，不拔手中器件便可扫开侧面小兽。限制：强度随等效等级封顶。","原始说明":"足刀斩出气刃。在斗罗，不拔手中器件便可扫开侧面小兽。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"缚道之八十一·断空","品阶":"紫","出处":"死神","说明":"断空可筑透明防壁。在斗罗，挡住斜隙钻来的低耗魂术。限制：强度随等效等级封顶。","原始说明":"断空可筑透明防壁。在斗罗，挡住斜隙钻来的低耗魂术。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"缚道之三十·嘴突三闪","品阶":"紫","出处":"死神","说明":"三道光楔钉住目标。在斗罗，硬土中分三向卡住失控训练座。限制：强度随等效等级封顶。","原始说明":"三道光楔钉住目标。在斗罗，硬土中分三向卡住失控训练座。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"治愈魔法","品阶":"紫","出处":"从零开始的异世界生活","说明":"用魔法治疗肉体损伤。在斗罗，引魂力封住未伤骨的刀口。限制：强度随等效等级封顶。","原始说明":"用魔法治疗肉体损伤。在斗罗，引魂力封住未伤骨的刀口。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"魔力感知","品阶":"紫","出处":"关于我转生变成史莱姆这档事","说明":"感应周遭魔素以代视野。在斗罗，洞内闭目时辨岔洞魂气强弱。限制：强度随等效等级封顶。","原始说明":"感应周遭魔素以代视野。在斗罗，洞内闭目时辨岔洞魂气强弱。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"热源感知","品阶":"紫","出处":"关于我转生变成史莱姆这档事","说明":"靠热觉判别生物。在斗罗，夜行时辨出掩体后是否有活物。限制：强度随等效等级封顶。","原始说明":"靠热觉判别生物。在斗罗，夜行时辨出掩体后是否有活物。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"水刃","品阶":"紫","出处":"关于我转生变成史莱姆这档事","说明":"把水加工成切割刃。在斗罗，湿地可用短水刃切断拉绳。限制：强度随等效等级封顶。","原始说明":"把水加工成切割刃。在斗罗，湿地可用短水刃切断拉绳。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"神圣驱魔","品阶":"紫","出处":"为美好的世界献上祝福！","说明":"以神圣力驱除不死与邪魔。在斗罗，驱散病室门旁的一道邪魂残迹。限制：强度随等效等级封顶。","原始说明":"以神圣力驱除不死与邪魔。在斗罗，驱散病室门旁的一道邪魂残迹。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"冻结术","品阶":"紫","出处":"为美好的世界献上祝福！","说明":"使一小片接触面冻结。在斗罗，冷定即将流入接缝的魂导药液。限制：强度随等效等级封顶。","原始说明":"使一小片接触面冻结。在斗罗，冷定即将流入接缝的魂导药液。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"绿色四月（借钩）","品阶":"紫","出处":"神之塔","说明":"十三月武器可以伸缩。在斗罗，卷回掉至窄井底的沉重魂索。限制：强度随等效等级封顶。","原始说明":"十三月武器可以伸缩。在斗罗，卷回掉至窄井底的沉重魂索。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"神水强化","品阶":"紫","出处":"神之塔","说明":"用神水强化肉体。在斗罗，浸在有魂力潮的水中时护住筋肉。限制：强度随等效等级封顶。","原始说明":"用神水强化肉体。在斗罗，浸在有魂力潮的水中时护住筋肉。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"骑士杀手","品阶":"紫","出处":"我独自升级","说明":"副本短刃对重甲目标效果更好。在斗罗，从胸甲边沿推开脱落扣带。限制：强度随等效等级封顶。","原始说明":"副本短刃对重甲目标效果更好。在斗罗，从胸甲边沿推开脱落扣带。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"巴鲁卡的匕首","品阶":"紫","出处":"我独自升级","说明":"闪避与速度见长的短刃。在斗罗，敏攻魂师反握时更易变向。限制：强度随等效等级封顶。","原始说明":"闪避与速度见长的短刃。在斗罗，敏攻魂师反握时更易变向。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"破碎信念（信念之刃）","品阶":"紫","出处":"全知读者视角","说明":"信念之刃随使用者经历展现力量。在斗罗，当两人护同一目标时刃能聚锐。限制：强度随等效等级封顶。","原始说明":"信念之刃随使用者经历展现力量。在斗罗，当两人护同一目标时刃能聚锐。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"半怪物化（护身阶段）","品阶":"紫","出处":"甜蜜家园","说明":"部分保有自我者能动用怪物化特征。在斗罗，短显不完全的兽形以撑起伤员。限制：必须能自行收回兽形。","原始说明":"部分保有自我者能动用怪物化特征。在斗罗，短显不完全的兽形以撑起伤员。","限制":"必须能自行收回兽形。","落点":"功法","强度段":[2,3,4,5]},{"名称":"通天术","品阶":"紫","出处":"塞尔达传说 王国之泪","说明":"可向上穿过顶上的材料。在斗罗，越过经本方登记的薄魂顶板。限制：强度随等效等级封顶。","原始说明":"可向上穿过顶上的材料。在斗罗，越过经本方登记的薄魂顶板。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"究极手","品阶":"紫","出处":"塞尔达传说 王国之泪","说明":"能远程挪动并拼接物件。在斗罗，隔危险区把几块修补料临时黏合。限制：强度随等效等级封顶。","原始说明":"能远程挪动并拼接物件。在斗罗，隔危险区把几块修补料临时黏合。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"余料建造","品阶":"紫","出处":"塞尔达传说 王国之泪","说明":"把物件附接到武器等装备。在斗罗，用兽爪附接魂导工具增加一个临时作用。限制：强度随等效等级封顶。","原始说明":"把物件附接到武器等装备。在斗罗，用兽爪附接魂导工具增加一个临时作用。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"左纳乌翼","品阶":"紫","出处":"塞尔达传说 王国之泪","说明":"翼形装置可滑行载人。在斗罗，两人借坡起飞渡过无急风的深沟。限制：强度随等效等级封顶。","原始说明":"翼形装置可滑行载人。在斗罗，两人借坡起飞渡过无急风的深沟。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"左纳乌浮游石","品阶":"紫","出处":"塞尔达传说 王国之泪","说明":"激活后可固定在空中。在斗罗，给小队提供摆放测距镜的空中支点。限制：强度随等效等级封顶。","原始说明":"激活后可固定在空中。在斗罗，给小队提供摆放测距镜的空中支点。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"磁力抓取器","品阶":"紫","出处":"塞尔达传说 旷野之息","说明":"感应并搬移金属物件。在斗罗，隔浅水把一块落底魂甲拖上来。限制：强度随等效等级封顶。","原始说明":"感应并搬移金属物件。在斗罗，隔浅水把一块落底魂甲拖上来。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"制冰器","品阶":"紫","出处":"塞尔达传说 旷野之息","说明":"水面可升起冰柱。在斗罗，升一根短时冰柱扶住偏移小桥。限制：强度随等效等级封顶。","原始说明":"水面可升起冰柱。在斗罗，升一根短时冰柱扶住偏移小桥。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"落穴陷阱","品阶":"紫","出处":"怪物猎人","说明":"在地上布置可陷住怪物的坑网。在斗罗，拖住陷腿而尚能呼吸的追击兽。限制：强度随等效等级封顶。","原始说明":"在地上布置可陷住怪物的坑网。在斗罗，拖住陷腿而尚能呼吸的追击兽。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"种火石·投射器","品阶":"紫","出处":"怪物猎人","说明":"能以火驱散部分瘴气。在斗罗，烧出矮池的一块无浅瘴站位。限制：强度随等效等级封顶。","原始说明":"能以火驱散部分瘴气。在斗罗，烧出矮池的一块无浅瘴站位。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"滑空衣装","品阶":"紫","出处":"怪物猎人","说明":"披用后可借上升气流滑翔。在斗罗，携一捆备用索顺谷风落至陷沟边。限制：强度随等效等级封顶。","原始说明":"披用后可借上升气流滑翔。在斗罗，携一捆备用索顺谷风落至陷沟边。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"哥布林工匠的钩爪","品阶":"紫","出处":"泰拉瑞亚","说明":"钩爪附着并把人拉过去。在斗罗，在狭窄竖井用多次收钩固定身体。限制：强度随等效等级封顶。","原始说明":"钩爪附着并把人拉过去。在斗罗，在狭窄竖井用多次收钩固定身体。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"气球束","品阶":"紫","出处":"泰拉瑞亚","说明":"组合可连做数次空中跳跃。在斗罗，摆脱失足后尚可分三步踏回绳梯。限制：强度随等效等级封顶。","原始说明":"组合可连做数次空中跳跃。在斗罗，摆脱失足后尚可分三步踏回绳梯。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"克苏鲁护盾","品阶":"紫","出处":"泰拉瑞亚","说明":"可启用一道受盾保护的冲刺。在斗罗，前方同伴滑落时以举盾突进挡住。限制：强度随等效等级封顶。","原始说明":"可启用一道受盾保护的冲刺。在斗罗，前方同伴滑落时以举盾突进挡住。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"混乱之脑","品阶":"紫","出处":"泰拉瑞亚","说明":"有时闪避并令敌人混乱。在斗罗，侧向避开时以心波扰跟进者。限制：强度随等效等级封顶。","原始说明":"有时闪避并令敌人混乱。在斗罗，侧向避开时以心波扰跟进者。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"鲨牙项链","品阶":"紫","出处":"泰拉瑞亚","说明":"提升护甲穿透。在斗罗，标记贴身目标上一段可入刃的甲缝。限制：强度随等效等级封顶。","原始说明":"提升护甲穿透。在斗罗，标记贴身目标上一段可入刃的甲缝。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"魔法箭袋","品阶":"紫","出处":"泰拉瑞亚","说明":"强化箭的飞速和使用效率。在斗罗，给信号箭维持直线飞行。限制：强度随等效等级封顶。","原始说明":"强化箭的飞速和使用效率。在斗罗，给信号箭维持直线飞行。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"乐谱盒","品阶":"紫","出处":"泰拉瑞亚","说明":"记录并播放附近的音乐。在斗罗，原声复现一段指挥口令的节奏。限制：强度随等效等级封顶。","原始说明":"记录并播放附近的音乐。在斗罗，原声复现一段指挥口令的节奏。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"晶塔（驻地对）","品阶":"紫","出处":"泰拉瑞亚","说明":"允许在合适城镇的晶塔之间旅行。在斗罗，限友方驻地之间短距离通行。限制：强度随等效等级封顶。","原始说明":"允许在合适城镇的晶塔之间旅行。在斗罗，限友方驻地之间短距离通行。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"变形术·羊","品阶":"紫","出处":"魔兽世界","说明":"使敌暂变羊且受伤解除。在斗罗，控制已被打断经脉运转的同阶兽魂。限制：受击解形。","原始说明":"使敌暂变羊且受伤解除。在斗罗，控制已被打断经脉运转的同阶兽魂。","限制":"受击解形。","落点":"功法","强度段":[2,3,4,5]},{"名称":"群体缠绕","品阶":"紫","出处":"魔兽世界","说明":"根须限制一片范围内敌移动。在斗罗，可定住沿土坡袭来的低飞兽足。限制：强度随等效等级封顶。","原始说明":"根须限制一片范围内敌移动。在斗罗，可定住沿土坡袭来的低飞兽足。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"根基图腾","品阶":"紫","出处":"魔兽世界","说明":"替附近同伴吸引一次特定法术。在斗罗，把指向伤员的单体魂弹引至木柱。限制：强度随等效等级封顶。","原始说明":"替附近同伴吸引一次特定法术。在斗罗，把指向伤员的单体魂弹引至木柱。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"视界术","品阶":"紫","出处":"魔兽世界","说明":"从远处地点观察周围。在斗罗，隔过不可通行的泥泽查兽群行迹。限制：强度随等效等级封顶。","原始说明":"从远处地点观察周围。在斗罗，隔过不可通行的泥泽查兽群行迹。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"冰锥术","品阶":"紫","出处":"魔兽世界","说明":"向前方喷出冷气并减速。在斗罗，给追近的多只小兽爪端披霜。限制：强度随等效等级封顶。","原始说明":"向前方喷出冷气并减速。在斗罗，给追近的多只小兽爪端披霜。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"邪能猎犬（召唤契印）","品阶":"紫","出处":"魔兽世界","说明":"术士的仆从擅长干扰施法。在斗罗，召相容猎犬魂影咬散一段已辨法线。限制：强度随等效等级封顶。","原始说明":"术士的仆从擅长干扰施法。在斗罗，召相容猎犬魂影咬散一段已辨法线。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"山泽麟迹","品阶":"紫","出处":"原神","说明":"甘雨后退并留下引敌的冰莲。在斗罗，从近处撤步时以冰花牵走一次扑击。限制：强度随等效等级封顶。","原始说明":"甘雨后退并留下引敌的冰莲。在斗罗，从近处撤步时以冰花牵走一次扑击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"殊境·显象缚结","品阶":"紫","出处":"原神","说明":"艾尔海森借镜将攻击转成草系并协击。在斗罗，借已布薄镜让一道植物魂技从侧边迂回。限制：强度随等效等级封顶。","原始说明":"艾尔海森借镜将攻击转成草系并协击。在斗罗，借已布薄镜让一道植物魂技从侧边迂回。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"呜呼流·影貉缭乱","品阶":"紫","出处":"原神","说明":"早柚的达摩能按条件治疗或攻击。在斗罗，造风魂狸在原地轮替照护与示警。限制：强度随等效等级封顶。","原始说明":"早柚的达摩能按条件治疗或攻击。在斗罗，造风魂狸在原地轮替照护与示警。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"仙法·寒病鬼差","品阶":"紫","出处":"原神","说明":"七七召寒鬼差随身治愈。在斗罗，行动中用同频魂冷压住靠近伤员的热毒。限制：强度随等效等级封顶。","原始说明":"七七召寒鬼差随身治愈。在斗罗，行动中用同频魂冷压住靠近伤员的热毒。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"羽画·风姿华歌","品阶":"紫","出处":"原神","说明":"流浪者可短时在空中移动。在斗罗，可暂离地位跨过薄陷区。限制：强度随等效等级封顶。","原始说明":"流浪者可短时在空中移动。在斗罗，可暂离地位跨过薄陷区。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"观隅反三","品阶":"紫","出处":"崩坏：星穹铁道","说明":"符玄展开阵法令友方受伤由其承担一部分。在斗罗，分去两个近处同伴受到的同阶冲震。限制：强度随等效等级封顶。","原始说明":"符玄展开阵法令友方受伤由其承担一部分。在斗罗，分去两个近处同伴受到的同阶冲震。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"怜悯","品阶":"紫","出处":"崩坏：星穹铁道","说明":"罗刹可触发自动治疗。在斗罗，固定伤员气血跌破标记时给以定量治疗。限制：强度随等效等级封顶。","原始说明":"罗刹可触发自动治疗。在斗罗，固定伤员气血跌破标记时给以定量治疗。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"行于流逝的岸","品阶":"紫","出处":"崩坏：星穹铁道","说明":"黄泉的光锥与施加特殊负面有关。在斗罗，以纹印记下同阶敌人身上的首次魂蚀。限制：强度随等效等级封顶。","原始说明":"黄泉的光锥与施加特殊负面有关。在斗罗，以纹印记下同阶敌人身上的首次魂蚀。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"急救（塞雷娅）","品阶":"紫","出处":"明日方舟","说明":"近距离治疗血量较低的友方。在斗罗，压到预设警戒线才自动打开一格药匣。限制：强度随等效等级封顶。","原始说明":"近距离治疗血量较低的友方。在斗罗，压到预设警戒线才自动打开一格药匣。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"反重力模式","品阶":"紫","出处":"明日方舟","说明":"安洁莉娜可使敌人重量下降。在斗罗，让队友轻便地推开笨重掉落物。限制：强度随等效等级封顶。","原始说明":"安洁莉娜可使敌人重量下降。在斗罗，让队友轻便地推开笨重掉落物。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"飞行魔法","品阶":"紫","出处":"葬送的芙莉莲","说明":"魔法师可在空中移动。在斗罗，让低负荷斥候悬空检查悬崖机关。限制：强度随等效等级封顶。","原始说明":"魔法师可在空中移动。在斗罗，让低负荷斥候悬空检查悬崖机关。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"魔力隐藏","品阶":"紫","出处":"葬送的芙莉莲","说明":"压抑魔力避免被感知。在斗罗，在巡场时压下平日外放魂力。限制：依旧可被近处感官发现。","原始说明":"压抑魔力避免被感知。在斗罗，在巡场时压下平日外放魂力。","限制":"依旧可被近处感官发现。","落点":"功法","强度段":[2,3,4,5]},{"名称":"瓦隆多鲁","品阶":"紫","出处":"葬送的芙莉莲","说明":"扭转周围物质形成攻击。在斗罗，止住已有旋压将卡死轴套复位。限制：强度随等效等级封顶。","原始说明":"扭转周围物质形成攻击。在斗罗，止住已有旋压将卡死轴套复位。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"投影魔术","品阶":"紫","出处":"Fate/stay night","说明":"士郎可投影熟悉的兵器。在斗罗，复制自己用熟的应急杠杆短时撬门。限制：强度随等效等级封顶。","原始说明":"士郎可投影熟悉的兵器。在斗罗，复制自己用熟的应急杠杆短时撬门。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"曲光屏障","品阶":"紫","出处":"英雄联盟","说明":"拉克丝往返光杖给队友护盾。在斗罗，扔出再招回可依次护住沿线同伴。限制：强度随等效等级封顶。","原始说明":"拉克丝往返光杖给队友护盾。在斗罗，扔出再招回可依次护住沿线同伴。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"约德尔诱捕器","品阶":"紫","出处":"英雄联盟","说明":"凯特琳设夹控制踩中者。在斗罗，在已选空隙设一处低阶魂兽绊锁。限制：强度随等效等级封顶。","原始说明":"凯特琳设夹控制踩中者。在斗罗，在已选空隙设一处低阶魂兽绊锁。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"战争罡风","品阶":"紫","出处":"英雄联盟","说明":"加里奥挥风并汇成旋涡。在斗罗，把零散飞起的砂砾收成定点砂旋。限制：强度随等效等级封顶。","原始说明":"加里奥挥风并汇成旋涡。在斗罗，把零散飞起的砂砾收成定点砂旋。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"北风链枷","品阶":"紫","出处":"英雄联盟","说明":"瑟庄妮甩动链枷造成连续冰击。在斗罗，用回摆的冰链扫开同侧废箱。限制：强度随等效等级封顶。","原始说明":"瑟庄妮甩动链枷造成连续冰击。在斗罗，用回摆的冰链扫开同侧废箱。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"扭曲空间","品阶":"紫","出处":"英雄联盟","说明":"维迦设笼眩晕撞边者。在斗罗，在系索外圈布一圈可以提醒发力的魂栅。限制：强度随等效等级封顶。","原始说明":"维迦设笼眩晕撞边者。在斗罗，在系索外圈布一圈可以提醒发力的魂栅。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"原力法杖","品阶":"紫","出处":"Dota 2","说明":"把目标顺其面朝方向推移。在斗罗，从侧墙推出准备撤退的同伴。限制：强度随等效等级封顶。","原始说明":"把目标顺其面朝方向推移。在斗罗，从侧墙推出准备撤退的同伴。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"魂之灵瓮","品阶":"紫","出处":"Dota 2","说明":"能消耗储能治疗友方或伤敌。在斗罗，携带散魂余温，热抚近期同队浅伤。限制：强度随等效等级封顶。","原始说明":"能消耗储能治疗友方或伤敌。在斗罗，携带散魂余温，热抚近期同队浅伤。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"刃甲","品阶":"紫","出处":"Dota 2","说明":"可反给部分承受的伤害。在斗罗，以甲接下同阶轻震后在近身回拨劲力。限制：强度随等效等级封顶。","原始说明":"可反给部分承受的伤害。在斗罗，以甲接下同阶轻震后在近身回拨劲力。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"幽魂权杖","品阶":"紫","出处":"Dota 2","说明":"短时进入无法被物理攻击命中的状态。在斗罗，隔开飞屑一息但更易被魂术击伤。限制：强度随等效等级封顶。","原始说明":"短时进入无法被物理攻击命中的状态。在斗罗，隔开飞屑一息但更易被魂术击伤。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"念气罩","品阶":"紫","出处":"地下城与勇士","说明":"气功师展开保护队友的罩。在斗罗，在近处给两名抬担架者架一层魂气。限制：强度随等效等级封顶。","原始说明":"气功师展开保护队友的罩。在斗罗，在近处给两名抬担架者架一层魂气。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"冰霜之萨亚","品阶":"紫","出处":"地下城与勇士","说明":"召鬼神冰阵持续攻击并冰冻。在斗罗，在洞口地脉上维持一片缓步霜圈。限制：强度随等效等级封顶。","原始说明":"召鬼神冰阵持续攻击并冰冻。在斗罗，在洞口地脉上维持一片缓步霜圈。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"旋风腿","品阶":"紫","出处":"地下城与勇士","说明":"连转踢击并可移位。在斗罗，以抬腿旋劲逼开绕侧的两名拦手。限制：强度随等效等级封顶。","原始说明":"连转踢击并可移位。在斗罗，以抬腿旋劲逼开绕侧的两名拦手。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"圣光守护","品阶":"紫","出处":"地下城与勇士","说明":"圣职者为人提供吸伤护罩。在斗罗，给精密修阵者挡一片飘来的尖屑。限制：强度随等效等级封顶。","原始说明":"圣职者为人提供吸伤护罩。在斗罗，给精密修阵者挡一片飘来的尖屑。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"凌波微步","品阶":"紫","出处":"天龙八部","说明":"按卦位行走兼练内力。在斗罗，在营地狭道用无规律步序躲过直来撞击。限制：强度随等效等级封顶。","原始说明":"按卦位行走兼练内力。在斗罗，在营地狭道用无规律步序躲过直来撞击。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"天山折梅手","品阶":"紫","出处":"天龙八部","说明":"三路擒拿三路掌法随见识演化。在斗罗，开腕借对手招式反拆一个近身扣锁。限制：强度随等效等级封顶。","原始说明":"三路擒拿三路掌法随见识演化。在斗罗，开腕借对手招式反拆一个近身扣锁。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"辨别真名","品阶":"紫","出处":"地海传奇","说明":"知道事物真名可理解或影响它。在斗罗，已确认的魂器本名可用于稳定其控制指令。限制：强度随等效等级封顶。","原始说明":"知道事物真名可理解或影响它。在斗罗，已确认的魂器本名可用于稳定其控制指令。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"燃铁","品阶":"紫","出处":"迷雾之子","说明":"拉近附近金属或拉自身过去。在斗罗，拉回一本有金属扣的失落账册。限制：强度随等效等级封顶。","原始说明":"拉近附近金属或拉自身过去。在斗罗，拉回一本有金属扣的失落账册。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"燃钢","品阶":"紫","出处":"迷雾之子","说明":"把附近金属向外推斥。在斗罗，保持安全间距拨开飞舞金属碎片。限制：强度随等效等级封顶。","原始说明":"把附近金属向外推斥。在斗罗，保持安全间距拨开飞舞金属碎片。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"燃白镴","品阶":"紫","出处":"迷雾之子","说明":"一时增进身体力量与耐性。在斗罗，用气血借力拔起地面短桩。限制：强度随等效等级封顶。","原始说明":"一时增进身体力量与耐性。在斗罗，用气血借力拔起地面短桩。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"鹰眼视觉","品阶":"紫","出处":"刺客信条","说明":"可辨识敌友与关键目标。在斗罗，从杂乱魂息中挑出队友早先留下的符记。限制：强度随等效等级封顶。","原始说明":"可辨识敌友与关键目标。在斗罗，从杂乱魂息中挑出队友早先留下的符记。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"御水疗愈","品阶":"紫","出处":"阿凡达：最后的气宗","说明":"有天赋的御水者以水治疗。在斗罗，以干净水脉给轻伤者安抚破皮。限制：强度随等效等级封顶。","原始说明":"有天赋的御水者以水治疗。在斗罗，以干净水脉给轻伤者安抚破皮。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"御土术·地听","品阶":"紫","出处":"阿凡达：最后的气宗","说明":"托芙以振动感知地面。在斗罗，赤足可察看不见的地下短坡起伏。限制：强度随等效等级封顶。","原始说明":"托芙以振动感知地面。在斗罗，赤足可察看不见的地下短坡起伏。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"镜像大法","品阶":"紫","出处":"英雄无敌III","说明":"复制战斗中的友军部队而镜像易散。在斗罗，排出一列可骗首轮查阵的魂影。限制：强度随等效等级封顶。","原始说明":"复制战斗中的友军部队而镜像易散。在斗罗，排出一列可骗首轮查阵的魂影。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"骨墙","品阶":"紫","出处":"暗黑破坏神II","说明":"召出骨形成的障碍。在斗罗，在阵栅后插入第二道拦兽栏。限制：强度随等效等级封顶。","原始说明":"召出骨形成的障碍。在斗罗，在阵栅后插入第二道拦兽栏。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"微暗灵视","品阶":"紫","出处":"暗黑破坏神II","说明":"缩小怪物可见范围。在斗罗，给同阶躁动兽套一圈昏暗魂膜。限制：强度随等效等级封顶。","原始说明":"缩小怪物可见范围。在斗罗，给同阶躁动兽套一圈昏暗魂膜。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"能量护盾","品阶":"紫","出处":"暗黑破坏神II","说明":"把部分所受伤害转化成魔法消耗。在斗罗，为抵达救护点消耗储魂代接一次外撞。限制：强度随等效等级封顶。","原始说明":"把部分所受伤害转化成魔法消耗。在斗罗，为抵达救护点消耗储魂代接一次外撞。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"苦痛荆棘","品阶":"紫","出处":"空洞骑士","说明":"被击中会伸出荆棘反击。在斗罗，贴甲后挨击一刻可在近身发出魂藤。限制：强度随等效等级封顶。","原始说明":"被击中会伸出荆棘反击。在斗罗，贴甲后挨击一刻可在近身发出魂藤。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"快速劈砍护符","品阶":"紫","出处":"空洞骑士","说明":"提高挥击频率。在斗罗，集中力气连续切下几条近身拦索。限制：强度随等效等级封顶。","原始说明":"提高挥击频率。在斗罗，集中力气连续切下几条近身拦索。","限制":"强度随等效等级封顶。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"螳螂爪（攀壁）","品阶":"紫","出处":"空洞骑士","说明":"可借墙起跳。在斗罗，用腕足轮流抓住薄壁上的短缝。限制：强度随等效等级封顶。","原始说明":"可借墙起跳。在斗罗，用腕足轮流抓住薄壁上的短缝。","限制":"强度随等效等级封顶。","落点":"功法","强度段":[2,3,4,5]},{"名称":"福灵剂","品阶":"红","出处":"哈利·波特","说明":"饮后短时走运。在斗罗会察觉当下可行的脱险细节，例如守卫换班时漏看的一扇门。限制：没有出路时不能凭空造路。","原始说明":"饮后短时走运。在斗罗会察觉当下可行的脱险细节，例如守卫换班时漏看的一扇门。","限制":"没有出路时不能凭空造路。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"亚登法印（精修）","品阶":"红","出处":"猎魔人","说明":"地上的法印可牵制灵体。在斗罗布下魂力圆阵，能迫使闯入的同阶虚体暂时显形受击。限制：敌人离阵即解。","原始说明":"地上的法印可牵制灵体。在斗罗布下魂力圆阵，能迫使闯入的同阶虚体暂时显形受击。","限制":"敌人离阵即解。","落点":"功法","强度段":[2,3,4,5]},{"名称":"倒转乾坤（物体回溯）","品阶":"红","出处":"塞尔达传说 王国之泪","说明":"倒转乾坤能令物体沿原路倒行。在斗罗可把坠落的石台送回原位，接回隔岸队友。限制：只回溯一件非生命物体。","原始说明":"倒转乾坤能令物体沿原路倒行。在斗罗可把坠落的石台送回原位，接回隔岸队友。","限制":"只回溯一件非生命物体。","落点":"天赋能力","强度段":[3,4,5]},{"名称":"离火神炉","品阶":"红","出处":"遮天","说明":"神炉可纳敌炼化。在斗罗可收束难以维持的火系魂技，以炉壁封存余焰供下次炼器。限制：超过持有者承载则开炉泄火。","原始说明":"神炉可纳敌炼化。在斗罗可收束难以维持的火系魂技，以炉壁封存余焰供下次炼器。","限制":"超过持有者承载则开炉泄火。","落点":"行囊","强度段":[3,4,5]},{"名称":"加拉德瑞尔的水晶瓶","品阶":"红","出处":"魔戒","说明":"加拉德瑞尔的水晶瓶盛着埃雅仁迪尔之光。在斗罗可照穿邪雾，使被恐惧压倒的队友重新辨路。限制：光芒无法直接净化神级诅咒。","原始说明":"加拉德瑞尔的水晶瓶盛着埃雅仁迪尔之光。在斗罗可照穿邪雾，使被恐惧压倒的队友重新辨路。","限制":"光芒无法直接净化神级诅咒。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"七宝妙树（刷落枝影）","品阶":"红","出处":"封神演义","说明":"准提道人的宝树能刷落兵器。在斗罗唤出枝影，可卸去同阶敌人手中一件未认主的魂导器。限制：无法夺走武魂。","原始说明":"准提道人的宝树能刷落兵器。在斗罗唤出枝影，可卸去同阶敌人手中一件未认主的魂导器。","限制":"无法夺走武魂。","落点":"行囊","强度段":[3,4,5]},{"名称":"黑色三月（借刃）","品阶":"红","出处":"神之塔","说明":"黑色三月是能点火的针。器灵应允时可爆发力量，在斗罗短时集中魂力刺破同阶屏障。限制：器灵拒绝时只能作普通针用。","原始说明":"黑色三月是能点火的针。器灵应允时可爆发力量，在斗罗短时集中魂力刺破同阶屏障。","限制":"器灵拒绝时只能作普通针用。","落点":"行囊","强度段":[3,4,5]},{"名称":"金蛟剪（借形）","品阶":"红","出处":"封神演义","说明":"双蛟化剪，合势交错。在斗罗可同时咬断两道互为支撑的魂力束缚，解救同伴。限制：两刃须同时命中。","原始说明":"双蛟化剪，合势交错。在斗罗可同时咬断两道互为支撑的魂力束缚，解救同伴。","限制":"两刃须同时命中。","落点":"行囊","强度段":[3,4,5]},{"名称":"丹噬","品阶":"红","出处":"一人之下","说明":"唐门以特殊炁毒潜入经脉。在斗罗，可在贴身缠斗后封住一截魂力回路。限制：须同阶且确实接触。","原始说明":"唐门以特殊炁毒潜入经脉。在斗罗，可在贴身缠斗后封住一截魂力回路。","限制":"须同阶且确实接触。","落点":"功法","强度段":[3,4,5]},{"名称":"晃金绳","品阶":"红","出处":"西游记","说明":"老君衣带化成捆人的绳索。在斗罗，可追着高声应答的目标缠住双腿。限制：需记解绳咒。","原始说明":"老君衣带化成捆人的绳索。在斗罗，可追着高声应答的目标缠住双腿。","限制":"需记解绳咒。","落点":"行囊","强度段":[3,4,5]},{"名称":"照妖镜","品阶":"红","出处":"西游记","说明":"能映出妖怪真身。在斗罗，可在换形者旁映出原有武魂轮廓。限制：仅限镜中目标。","原始说明":"能映出妖怪真身。在斗罗，可在换形者旁映出原有武魂轮廓。","限制":"仅限镜中目标。","落点":"行囊","强度段":[3,4,5]},{"名称":"攒心钉","品阶":"红","出处":"封神演义","说明":"黄天化以钉骤发穿心。在斗罗，可集中魂力钻破同阶盾面薄处。限制：离手后无法转向。","原始说明":"黄天化以钉骤发穿心。在斗罗，可集中魂力钻破同阶盾面薄处。","限制":"离手后无法转向。","落点":"行囊","强度段":[3,4,5]},{"名称":"番天印","品阶":"红","出处":"封神演义","说明":"广成子宝印自上方重击。在斗罗，可压落失控的飞行器并阻断升空。限制：须预留落点。","原始说明":"广成子宝印自上方重击。在斗罗，可压落失控的飞行器并阻断升空。","限制":"须预留落点。","落点":"行囊","强度段":[3,4,5]},{"名称":"阴阳镜","品阶":"红","出处":"封神演义","说明":"赤精子之镜两面分生死。在斗罗，红光可暂时截住一个伤员的生机流失。限制：只存救治余地。","原始说明":"赤精子之镜两面分生死。在斗罗，红光可暂时截住一个伤员的生机流失。","限制":"只存救治余地。","落点":"行囊","强度段":[3,4,5]},{"名称":"落魂钟","品阶":"红","出处":"封神演义","说明":"广成子摇钟令敌魂神动摇。在斗罗，钟声可打断一名同阶魂师深度冥想。限制：友方也会受震。","原始说明":"广成子摇钟令敌魂神动摇。在斗罗，钟声可打断一名同阶魂师深度冥想。","限制":"友方也会受震。","落点":"行囊","强度段":[3,4,5]},{"名称":"酒神咒","品阶":"红","出处":"仙剑奇侠传","说明":"以饮酒引出酒神形的冲击。在斗罗，把积蓄魂力化作一次横扫阵前的酒气冲击。限制：须受得住酒劲。","原始说明":"以饮酒引出酒神形的冲击。在斗罗，把积蓄魂力化作一次横扫阵前的酒气冲击。","限制":"须受得住酒劲。","落点":"功法","强度段":[3,4,5]},{"名称":"赎魂灯","品阶":"红","出处":"仙剑奇侠传","说明":"唤起倒下之人的灯盏。在斗罗，可引导游离的魂识回到尚可救的本体。限制：灯熄即失效。","原始说明":"唤起倒下之人的灯盏。在斗罗，可引导游离的魂识回到尚可救的本体。","限制":"灯熄即失效。","落点":"行囊","强度段":[3,4,5]},{"名称":"伏羲琴（和弦）","品阶":"红","出处":"轩辕剑叁外传·天之痕","说明":"琴音摄人心神。在斗罗，可借和弦平定队友被外来噪音扰乱的魂识。限制：演奏中不可移动。","原始说明":"琴音摄人心神。在斗罗，可借和弦平定队友被外来噪音扰乱的魂识。","限制":"演奏中不可移动。","落点":"行囊","强度段":[3,4,5]},{"名称":"紫云翼","品阶":"红","出处":"斗破苍穹","说明":"以炼出的双翼实现飞行。在斗罗，可借魂力于落崖时展翼滑降。限制：翅根受损则不可升空。","原始说明":"以炼出的双翼实现飞行。在斗罗，可借魂力于落崖时展翼滑降。","限制":"翅根受损则不可升空。","落点":"功法","强度段":[3,4,5]},{"名称":"行字秘（极速篇）","品阶":"红","出处":"遮天","说明":"九秘之一，以极速闻名。在斗罗，可在同阶迟滞阵闭合前踏过最后一条边线。限制：不逆转时间。","原始说明":"九秘之一，以极速闻名。在斗罗，可在同阶迟滞阵闭合前踏过最后一条边线。","限制":"不逆转时间。","落点":"功法","强度段":[3,4,5]},{"名称":"临字秘（固身篇）","品阶":"红","出处":"遮天","说明":"九秘之一，与肉身及坚固相关。在斗罗，能在高压魂阵内稳住筋骨位置。限制：维持时难以移步。","原始说明":"九秘之一，与肉身及坚固相关。在斗罗，能在高压魂阵内稳住筋骨位置。","限制":"维持时难以移步。","落点":"功法","强度段":[3,4,5]},{"名称":"斗字秘（演式篇）","品阶":"红","出处":"遮天","说明":"九秘之一，善于推演和演化斗战法门。在斗罗，可从已交手的同阶招式中拆借一段发力。限制：武魂与魂环条件仍要满足。","原始说明":"九秘之一，善于推演和演化斗战法门。在斗罗，可从已交手的同阶招式中拆借一段发力。","限制":"武魂与魂环条件仍要满足。","落点":"功法","强度段":[3,4,5]},{"名称":"草字剑诀（单叶纹）","品阶":"红","出处":"完美世界","说明":"九叶剑草以叶斩出剑意。在斗罗，可借一片附魂叶劈断续供魂力的线索。限制：一次只断一路。","原始说明":"九叶剑草以叶斩出剑意。在斗罗，可借一片附魂叶劈断续供魂力的线索。","限制":"一次只断一路。","落点":"功法","强度段":[3,4,5]},{"名称":"合欢铃","品阶":"红","出处":"诛仙","说明":"金铃夫人留下的法宝。在斗罗，铃音可保住重伤同伴将散的魂识。限制：须治疗魂师续接。","原始说明":"金铃夫人留下的法宝。在斗罗，铃音可保住重伤同伴将散的魂识。","限制":"须治疗魂师续接。","落点":"行囊","强度段":[3,4,5]},{"名称":"蕴神蒲团","品阶":"红","出处":"武动乾坤","说明":"林动所得蒲团可助修炼精神。在斗罗，冥想时能把散乱神念归成一缕维持阵角。限制：同阶封顶，耗用自身魂力。","原始说明":"林动所得蒲团可助修炼精神。在斗罗，冥想时能把散乱神念归成一缕维持阵角。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"旅行家之门（学徒印）","品阶":"红","出处":"诡秘之主","说明":"门途径能进行灵界穿梭。在斗罗，沿事先踩过的两个近点瞬移。限制：必留一端可辨印记。","原始说明":"门途径能进行灵界穿梭。在斗罗，沿事先踩过的两个近点瞬移。","限制":"必留一端可辨印记。","落点":"行囊","强度段":[3,4,5]},{"名称":"菈妮的暗月","品阶":"红","出处":"艾尔登法环","说明":"菈妮召冷月飞向敌人并削弱魔力抗性。在斗罗，可先破同阶术障再由同伴补击。限制：同阶封顶，耗用自身魂力。","原始说明":"菈妮召冷月飞向敌人并削弱魔力抗性。在斗罗，可先破同阶术障再由同伴补击。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"彗星亚兹勒","品阶":"红","出处":"艾尔登法环","说明":"迸出持久的宽束魔力洪流。在斗罗，可沿直廊压制一座固定魂炮。限制：蓄势易被打断。","原始说明":"迸出持久的宽束魔力洪流。在斗罗，可沿直廊压制一座固定魂炮。","限制":"蓄势易被打断。","落点":"功法","强度段":[3,4,5]},{"名称":"艾丝缇的陨石","品阶":"红","出处":"艾尔登法环","说明":"从空洞唤来连发陨石。在斗罗，可落碎石封住同阶重甲进路。限制：只在露天发挥。","原始说明":"从空洞唤来连发陨石。在斗罗，可落碎石封住同阶重甲进路。","限制":"只在露天发挥。","落点":"功法","强度段":[3,4,5]},{"名称":"提比亚的唤声","品阶":"红","出处":"艾尔登法环","说明":"召出亡灵挥器击打。在斗罗，唤旧战场残影把追兵逼离队友。限制：同阶封顶，耗用自身魂力。","原始说明":"召出亡灵挥器击打。在斗罗，唤旧战场残影把追兵逼离队友。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"托普斯的力场","品阶":"红","出处":"艾尔登法环","说明":"短时力场偏转术弹。在斗罗，可反拨近处飞来的两束魂导射线。限制：同阶封顶，耗用自身魂力。","原始说明":"短时力场偏转术弹。在斗罗，可反拨近处飞来的两束魂导射线。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"兰斯桑克斯的刀","品阶":"红","出处":"艾尔登法环","说明":"古龙雷电化成横扫的长刃。在斗罗，可开出一段横向无飞虫通道。限制：同阶封顶，耗用自身魂力。","原始说明":"古龙雷电化成横扫的长刃。在斗罗，可开出一段横向无飞虫通道。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"冻结雷枪","品阶":"红","出处":"艾尔登法环","说明":"雷枪落地后铺开寒雷。在斗罗，可使潮湿地砖结霜并暂断线路。限制：同阶封顶，耗用自身魂力。","原始说明":"雷枪落地后铺开寒雷。在斗罗，可使潮湿地砖结霜并暂断线路。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"维克的龙雷","品阶":"红","出处":"艾尔登法环","说明":"用红雷同时缠身与武器。在斗罗，提高近身破甲力但更怕外雷。限制：同阶封顶，耗用自身魂力。","原始说明":"用红雷同时缠身与武器。在斗罗，提高近身破甲力但更怕外雷。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"夏玻利利的嘶吼","品阶":"红","出处":"艾尔登法环","说明":"发出带癫火的嚎叫。在斗罗，可惊散围逼者也干扰自身心志。限制：同阶封顶，耗用自身魂力。","原始说明":"发出带癫火的嚎叫。在斗罗，可惊散围逼者也干扰自身心志。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"黄金树立誓","品阶":"红","出处":"艾尔登法环","说明":"暂时强化自己与同伴攻防。在斗罗，守城前可稳住同队迎击节奏。限制：同阶封顶，耗用自身魂力。","原始说明":"暂时强化自己与同伴攻防。在斗罗，守城前可稳住同队迎击节奏。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"龙飨·腐败吐息","品阶":"红","出处":"艾尔登法环","说明":"龙口喷吐积累猩红腐败。在斗罗，可腐蚀已弃置的同阶护城栅。限制：残雾须清理。","原始说明":"龙口喷吐积累猩红腐败。在斗罗，可腐蚀已弃置的同阶护城栅。","限制":"残雾须清理。","落点":"功法","强度段":[3,4,5]},{"名称":"巨人火焰啊","品阶":"红","出处":"艾尔登法环","说明":"巨型火球触地爆开。在斗罗，可推出大块受热岩石疏通堵口。限制：同阶封顶，耗用自身魂力。","原始说明":"巨型火球触地爆开。在斗罗，可推出大块受热岩石疏通堵口。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"古龙雷击","品阶":"红","出处":"艾尔登法环","说明":"周身降下成片红雷。在斗罗，可沿台阵分震多台失控器。限制：同阶封顶，耗用自身魂力。","原始说明":"周身降下成片红雷。在斗罗，可沿台阵分震多台失控器。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"不卸之力","品阶":"红","出处":"上古卷轴V","说明":"以龙语推出强大冲击。在斗罗，打散并肩挤压伤员的前排。限制：同阶封顶，耗用自身魂力。","原始说明":"以龙语推出强大冲击。在斗罗，打散并肩挤压伤员的前排。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"幻化虚无","品阶":"红","出处":"上古卷轴V","说明":"龙吼让自身短时无法被伤害。在斗罗，有准备地越过落石火线。限制：期间不能出手。","原始说明":"龙吼让自身短时无法被伤害。在斗罗，有准备地越过落石火线。","限制":"期间不能出手。","落点":"功法","强度段":[3,4,5]},{"名称":"净天","品阶":"红","出处":"上古卷轴V","说明":"清掉雾雪与风暴的龙吼。在斗罗，可为雨雪阻路时划出可见的短航道。限制：同阶封顶，耗用自身魂力。","原始说明":"清掉雾雪与风暴的龙吼。在斗罗，可为雨雪阻路时划出可见的短航道。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"解除武装","品阶":"红","出处":"上古卷轴V","说明":"龙吼震落目标手中武器。在斗罗，可隔盾震脱一件未认主手持器。限制：同阶封顶，耗用自身魂力。","原始说明":"龙吼震落目标手中武器。在斗罗，可隔盾震脱一件未认主手持器。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"死亡标记","品阶":"红","出处":"上古卷轴V","说明":"龙吼削弱生命与防护。在斗罗，在同阶厚甲魂兽上标出逐渐脆化的一处。限制：同阶封顶，耗用自身魂力。","原始说明":"龙吼削弱生命与防护。在斗罗，在同阶厚甲魂兽上标出逐渐脆化的一处。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"冰封形态","品阶":"红","出处":"上古卷轴V","说明":"龙吼冻结敌人。在斗罗，在岩缘冻住一个近身追击者。限制：同阶封顶，耗用自身魂力。","原始说明":"龙吼冻结敌人。在斗罗，在岩缘冻住一个近身追击者。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"凯恩的安宁","品阶":"红","出处":"上古卷轴V","说明":"安抚附近野兽的龙吼。在斗罗，让一群同阶受惊魂兽退出营地。限制：同阶封顶，耗用自身魂力。","原始说明":"安抚附近野兽的龙吼。在斗罗，让一群同阶受惊魂兽退出营地。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"迪精束缚瓶（封口）","品阶":"红","出处":"猎魔人3","说明":"迪精曾被容器所束缚。在斗罗，可封禁一头濒散风魂，供之后交涉。限制：破口便会逸出。","原始说明":"迪精曾被容器所束缚。在斗罗，可封禁一头濒散风魂，供之后交涉。","限制":"破口便会逸出。","落点":"行囊","强度段":[3,4,5]},{"名称":"古老血脉之痕","品阶":"红","出处":"猎魔人3","说明":"希里可在空间之间穿行。在斗罗，可从刚塌陷的阵门缝折回本侧。限制：同阶封顶，耗用自身魂力。","原始说明":"希里可在空间之间穿行。在斗罗，可从刚塌陷的阵门缝折回本侧。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"内在潜力","品阶":"红","出处":"黑暗之魂","说明":"燃耗生命换强化输出。在斗罗，暂以自有气血托住正在崩掉的同阶阵角。限制：同阶封顶，耗用自身魂力。","原始说明":"燃耗生命换强化输出。在斗罗，暂以自有气血托住正在崩掉的同阶阵角。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"混沌火球","品阶":"红","出处":"黑暗之魂","说明":"火球命中后留下一汪熔岩。在斗罗，阻断陡坡下方的追击路线。限制：同阶封顶，耗用自身魂力。","原始说明":"火球命中后留下一汪熔岩。在斗罗，阻断陡坡下方的追击路线。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"反射壁","品阶":"红","出处":"宝可梦","说明":"持续减弱物理攻击。在斗罗，守在壁后轮番接下飞石冲击。限制：同阶封顶，耗用自身魂力。","原始说明":"持续减弱物理攻击。在斗罗，守在壁后轮番接下飞石冲击。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"光墙","品阶":"红","出处":"宝可梦","说明":"持续削弱特殊攻击。在斗罗，用魂光屏削减前方的远程魂术热浪。限制：同阶封顶，耗用自身魂力。","原始说明":"持续削弱特殊攻击。在斗罗，用魂光屏削减前方的远程魂术热浪。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"极光幕","品阶":"红","出处":"宝可梦","说明":"雪天同时减轻两路伤害。在斗罗，借霜镜折开寒夜轮流到来的箭和术。限制：同阶封顶，耗用自身魂力。","原始说明":"雪天同时减轻两路伤害。在斗罗，借霜镜折开寒夜轮流到来的箭和术。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"替身","品阶":"红","出处":"宝可梦","说明":"消耗自身体力造出替身代伤。在斗罗，在身边留下能挡一轮飞矢的空壳。限制：同阶封顶，耗用自身魂力。","原始说明":"消耗自身体力造出替身代伤。在斗罗，在身边留下能挡一轮飞矢的空壳。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"看穿","品阶":"红","出处":"宝可梦","说明":"在短时罩内防御招式。在斗罗，顺已看清的出手角度架势卸力。限制：同阶封顶，耗用自身魂力。","原始说明":"在短时罩内防御招式。在斗罗，顺已看清的出手角度架势卸力。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"镜面反射","品阶":"红","出处":"宝可梦","说明":"受特殊攻击后反击。在斗罗，在接得住的范围内回拨一道魂炮光。限制：同阶封顶，耗用自身魂力。","原始说明":"受特殊攻击后反击。在斗罗，在接得住的范围内回拨一道魂炮光。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"双倍奉还","品阶":"红","出处":"宝可梦","说明":"挨物理打击后反击。在斗罗，接实一拳后借敌劲推回。限制：先要扛住初击。","原始说明":"挨物理打击后反击。在斗罗，接实一拳后借敌劲推回。","限制":"先要扛住初击。","落点":"功法","强度段":[3,4,5]},{"名称":"广域防守","品阶":"红","出处":"宝可梦","说明":"防护全队免遭范围招式。在斗罗，队形紧时合魂幕接住横扫术。限制：同阶封顶，耗用自身魂力。","原始说明":"防护全队免遭范围招式。在斗罗，队形紧时合魂幕接住横扫术。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"清除浓雾","品阶":"红","出处":"宝可梦","说明":"吹开战场雾与布置物。在斗罗，在深谷里吹开遮路迷雾及浮尘。限制：同阶封顶，耗用自身魂力。","原始说明":"吹开战场雾与布置物。在斗罗，在深谷里吹开遮路迷雾及浮尘。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"清除之烟","品阶":"红","出处":"宝可梦","说明":"烟击同时消去目标能力变化。在斗罗，松散烟流打断同阶叠加的外附增幅。限制：同阶封顶，耗用自身魂力。","原始说明":"烟击同时消去目标能力变化。在斗罗，松散烟流打断同阶叠加的外附增幅。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"黑雾","品阶":"红","出处":"宝可梦","说明":"使场上能力变化回归原值。在斗罗，稳定阵内临时变动的魂力节拍。限制：双方都受影响。","原始说明":"使场上能力变化回归原值。在斗罗，稳定阵内临时变动的魂力节拍。","限制":"双方都受影响。","落点":"功法","强度段":[3,4,5]},{"名称":"接棒","品阶":"红","出处":"宝可梦","说明":"换人并把部分战斗增益交给后手。在斗罗，换守阵人时交接已蓄的护幕能量。限制：同阶封顶，耗用自身魂力。","原始说明":"换人并把部分战斗增益交给后手。在斗罗，换守阵人时交接已蓄的护幕能量。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"影子偷袭","品阶":"红","出处":"宝可梦","说明":"从影中发动先制攻击。在斗罗，借同一片灯影斜刺腿侧。限制：同阶封顶，耗用自身魂力。","原始说明":"从影中发动先制攻击。在斗罗，借同一片灯影斜刺腿侧。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"潜灵奇袭","品阶":"红","出处":"宝可梦","说明":"离场潜伏再穿透防备出手。在斗罗，藏入狭缝魂域后从预留出口反击。限制：同阶封顶，耗用自身魂力。","原始说明":"离场潜伏再穿透防备出手。在斗罗，藏入狭缝魂域后从预留出口反击。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"暴风雪","品阶":"红","出处":"宝可梦","说明":"卷起雪浪且能冻住敌人。在斗罗，让熟悉雪路的小队避开低空侦查。限制：同阶封顶，耗用自身魂力。","原始说明":"卷起雪浪且能冻住敌人。在斗罗，让熟悉雪路的小队避开低空侦查。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"喷火","品阶":"红","出处":"宝可梦","说明":"体力越充沛火焰越强。在斗罗，开战前借积存热魂打出开路火柱。限制：同阶封顶，耗用自身魂力。","原始说明":"体力越充沛火焰越强。在斗罗，开战前借积存热魂打出开路火柱。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"地震","品阶":"红","出处":"宝可梦","说明":"冲击波沿地面四散。在斗罗，可感知空腔并震开脆土墙。限制：同阶封顶，耗用自身魂力。","原始说明":"冲击波沿地面四散。在斗罗，可感知空腔并震开脆土墙。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"岩崩","品阶":"红","出处":"宝可梦","说明":"落石可能令多个目标畏缩。在斗罗，以落石包住追兵的侧方路径。限制：同阶封顶，耗用自身魂力。","原始说明":"落石可能令多个目标畏缩。在斗罗，以落石包住追兵的侧方路径。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"地裂","品阶":"红","出处":"宝可梦","说明":"裂开地面令目标一击倒下。在斗罗，沿地面已有裂口扩开一条阻敌沟。限制：同阶只会受阻。","原始说明":"裂开地面令目标一击倒下。在斗罗，沿地面已有裂口扩开一条阻敌沟。","限制":"同阶只会受阻。","落点":"功法","强度段":[3,4,5]},{"名称":"火箭头锤","品阶":"红","出处":"宝可梦","说明":"先缩身蓄能再重撞。在斗罗，挺盾蓄力后集中一次肩背冲撞。限制：同阶封顶，耗用自身魂力。","原始说明":"先缩身蓄能再重撞。在斗罗，挺盾蓄力后集中一次肩背冲撞。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"森林诅咒","品阶":"红","出处":"宝可梦","说明":"给目标追加草属性。在斗罗，短时给同意的目标覆草魂气便于混入林中。限制：同阶封顶，耗用自身魂力。","原始说明":"给目标追加草属性。在斗罗，短时给同意的目标覆草魂气便于混入林中。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"梦话","品阶":"红","出处":"宝可梦","说明":"在睡眠中随机使用已知招式。在斗罗，以训练过的本能维持一招护身。限制：醒来即停。","原始说明":"在睡眠中随机使用已知招式。在斗罗，以训练过的本能维持一招护身。","限制":"醒来即停。","落点":"功法","强度段":[3,4,5]},{"名称":"李欧蒙小屋","品阶":"红","出处":"龙与地下城","说明":"形成可以宿营的防护穹顶。在斗罗，在空旷雪地设小队轮换守夜点。限制：同阶封顶，耗用自身魂力。","原始说明":"形成可以宿营的防护穹顶。在斗罗，在空旷雪地设小队轮换守夜点。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"李欧蒙秘藏箱","品阶":"红","出处":"龙与地下城","说明":"把箱送入灵界并可唤回。在斗罗，异空间寄存一口预作同调的器材箱。限制：同阶封顶，耗用自身魂力。","原始说明":"把箱送入灵界并可唤回。在斗罗，异空间寄存一口预作同调的器材箱。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"加速术","品阶":"红","出处":"龙与地下城","说明":"目标移动加速且增加行动机会。在斗罗，供突击手在闸门合拢前两段连续救援。限制：消退后短暂脱力。","原始说明":"目标移动加速且增加行动机会。在斗罗，供突击手在闸门合拢前两段连续救援。","限制":"消退后短暂脱力。","落点":"功法","强度段":[3,4,5]},{"名称":"缓慢术","品阶":"红","出处":"龙与地下城","说明":"数名敌人行动反应减慢。在斗罗，让狭道成排重甲不能同时抵达。限制：同阶封顶，耗用自身魂力。","原始说明":"数名敌人行动反应减慢。在斗罗，让狭道成排重甲不能同时抵达。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"死亡防护","品阶":"红","出处":"龙与地下城","说明":"首次致命危机时保住生命。在斗罗，安排治疗跟进以保伤员一息。限制：同阶封顶，耗用自身魂力。","原始说明":"首次致命危机时保住生命。在斗罗，安排治疗跟进以保伤员一息。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"魔法阵","品阶":"红","出处":"龙与地下城","说明":"圆阵阻挡所选种类的存在。在斗罗，圈守同阶邪魂穿墙时难以进入的营区。限制：同阶封顶，耗用自身魂力。","原始说明":"圆阵阻挡所选种类的存在。在斗罗，圈守同阶邪魂穿墙时难以进入的营区。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"灵体卫士","品阶":"红","出处":"龙与地下城","说明":"守护灵环绕施法者，可伤附近敌人。在斗罗，以外放魂力塑灵影回旋掩护撤离。限制：同阶封顶，耗用自身魂力。","原始说明":"守护灵环绕施法者，可伤附近敌人。在斗罗，以外放魂力塑灵影回旋掩护撤离。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"反制法术","品阶":"红","出处":"龙与地下城","说明":"在对方施法时打断。在斗罗，辨认对方魂力出手的一瞬切断连线。限制：同阶封顶，耗用自身魂力。","原始说明":"在对方施法时打断。在斗罗，辨认对方魂力出手的一瞬切断连线。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"解除魔法","品阶":"红","出处":"龙与地下城","说明":"结束目标上运作的魔法。在斗罗，撤掉同阶器室中过时的魂力门封。限制：同阶封顶，耗用自身魂力。","原始说明":"结束目标上运作的魔法。在斗罗，撤掉同阶器室中过时的魂力门封。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"通神术","品阶":"红","出处":"龙与地下城","说明":"向神性存在问有限个问题。在斗罗，向已结缘长辈神印询三件可核的事。限制：同阶封顶，耗用自身魂力。","原始说明":"向神性存在问有限个问题。在斗罗，向已结缘长辈神印询三件可核的事。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"逐出术","品阶":"红","出处":"龙与地下城","说明":"暂把敌人放逐到异处。在斗罗，把一只同阶离体魂兽移出阵内一会。限制：同阶封顶，耗用自身魂力。","原始说明":"暂把敌人放逐到异处。在斗罗，把一只同阶离体魂兽移出阵内一会。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"高等隐形术","品阶":"红","出处":"龙与地下城","说明":"攻击中仍能维持隐形。在斗罗，潜入狭廊时可以轻击拦道小兽。限制：同阶封顶，耗用自身魂力。","原始说明":"攻击中仍能维持隐形。在斗罗，潜入狭廊时可以轻击拦道小兽。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"奥术眼","品阶":"红","出处":"龙与地下城","说明":"造出无形的远程窥视眼。在斗罗，沿岩孔察看另一侧未被污染的落脚点。限制：同阶封顶，耗用自身魂力。","原始说明":"造出无形的远程窥视眼。在斗罗，沿岩孔察看另一侧未被污染的落脚点。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"预言术","品阶":"红","出处":"龙与地下城","说明":"就特定行动获得提示。在斗罗，问一次撤退方向值不值得探索。限制：答案可能含糊。","原始说明":"就特定行动获得提示。在斗罗，问一次撤退方向值不值得探索。","限制":"答案可能含糊。","落点":"功法","强度段":[3,4,5]},{"名称":"火墙术","品阶":"红","出处":"龙与地下城","说明":"成墙火线灼烧一侧。在斗罗，逼来袭者只从防守者预留的一端绕行。限制：同阶封顶，耗用自身魂力。","原始说明":"成墙火线灼烧一侧。在斗罗，逼来袭者只从防守者预留的一端绕行。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"风墙术","品阶":"红","出处":"龙与地下城","说明":"风墙阻部分远程攻击。在斗罗，吹偏朝桥面射去的一排小箭。限制：同阶封顶，耗用自身魂力。","原始说明":"风墙阻部分远程攻击。在斗罗，吹偏朝桥面射去的一排小箭。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"水域操控","品阶":"红","出处":"龙与地下城","说明":"改变水面、流向或形成漩涡。在斗罗，泄开倒灌的旧魂港入口。限制：同阶封顶，耗用自身魂力。","原始说明":"改变水面、流向或形成漩涡。在斗罗，泄开倒灌的旧魂港入口。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"岩石塑形","品阶":"红","出处":"龙与地下城","说明":"按愿改出一块石材的形态。在斗罗，不用凿声在石门底下留过线孔。限制：同阶封顶，耗用自身魂力。","原始说明":"按愿改出一块石材的形态。在斗罗，不用凿声在石门底下留过线孔。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"以太漫步","品阶":"红","出处":"龙与地下城","说明":"离开眼前物质层进入以太。在斗罗，沿旧阵的魂隙绕一段坏掉的地面。限制：同阶封顶，耗用自身魂力。","原始说明":"离开眼前物质层进入以太。在斗罗，沿旧阵的魂隙绕一段坏掉的地面。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"欧提路克弹力法球","品阶":"红","出处":"龙与地下城","说明":"构成保护或困敌的球形屏障。在斗罗，把刚被转移的伤员护在碎片冲击之外。限制：同阶封顶，耗用自身魂力。","原始说明":"构成保护或困敌的球形屏障。在斗罗，把刚被转移的伤员护在碎片冲击之外。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"困惑术","品阶":"红","出处":"龙与地下城","说明":"扰乱范围中敌人行为。在斗罗，使同阶远程协同阵分不清号令来源。限制：同阶封顶，耗用自身魂力。","原始说明":"扰乱范围中敌人行为。在斗罗，使同阶远程协同阵分不清号令来源。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"植物滋长","品阶":"红","出处":"龙与地下城","说明":"让植物变得茂盛或以后增产。在斗罗，催密成熟的刺藤隔离坡面滑石。限制：同阶封顶，耗用自身魂力。","原始说明":"让植物变得茂盛或以后增产。在斗罗，催密成熟的刺藤隔离坡面滑石。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"呼神护卫","品阶":"红","出处":"哈利·波特","说明":"召守护神驱退摄魂怪。在斗罗，以快乐记忆塑形驱退吸食恐惧的邪魂。限制：同阶封顶，耗用自身魂力。","原始说明":"召守护神驱退摄魂怪。在斗罗，以快乐记忆塑形驱退吸食恐惧的邪魂。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"混淆咒","品阶":"红","出处":"哈利·波特","说明":"使目标或器具判别出错。在斗罗，诱使失控的低阶自动魂炮认错方向。限制：同阶封顶，耗用自身魂力。","原始说明":"使目标或器具判别出错。在斗罗，诱使失控的低阶自动魂炮认错方向。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"幻影移形","品阶":"红","出处":"哈利·波特","说明":"施咒者消失并到另处。在斗罗，在实地熟悉的同部地点间短跳。限制：准备失当会伤身。","原始说明":"施咒者消失并到另处。在斗罗，在实地熟悉的同部地点间短跳。","限制":"准备失当会伤身。","落点":"功法","强度段":[3,4,5]},{"名称":"摄神取念","品阶":"红","出处":"哈利·波特","说明":"可侵入并探察思想和记忆。在斗罗，经同意协助识别受术者非本人的魂念。限制：高阶隔绝可抵御。","原始说明":"可侵入并探察思想和记忆。在斗罗，经同意协助识别受术者非本人的魂念。","限制":"高阶隔绝可抵御。","落点":"功法","强度段":[3,4,5]},{"名称":"大脑封闭术","品阶":"红","出处":"哈利·波特","说明":"训练封闭自身心智。在斗罗，在审阵时按顺序屏住最易被探出的记忆。限制：同阶封顶，耗用自身魂力。","原始说明":"训练封闭自身心智。在斗罗，在审阵时按顺序屏住最易被探出的记忆。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"飞天摩托（改装座）","品阶":"红","出处":"哈利·波特","说明":"海格乘的摩托经过飞行改装。在斗罗，可载一名伤员低空越过遭破坏的石桥。限制：同阶封顶，耗用自身魂力。","原始说明":"海格乘的摩托经过飞行改装。在斗罗，可载一名伤员低空越过遭破坏的石桥。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"安都瑞尔","品阶":"红","出处":"魔戒","说明":"由纳西尔重铸的西方之焰。在斗罗，可把军阵共鸣导入领队剑锋。限制：脱队威势减弱。","原始说明":"由纳西尔重铸的西方之焰。在斗罗，可把军阵共鸣导入领队剑锋。","限制":"脱队威势减弱。","落点":"行囊","强度段":[3,4,5]},{"名称":"欧尔桑克真知晶球","品阶":"红","出处":"魔戒","说明":"晶球可远距窥见并相互通信。在斗罗，借同石看一处邻域异变。限制：对面可能回望。","原始说明":"晶球可远距窥见并相互通信。在斗罗，借同石看一处邻域异变。","限制":"对面可能回望。","落点":"行囊","强度段":[3,4,5]},{"名称":"通向各世界的戒指","品阶":"红","出处":"纳尼亚传奇","说明":"不同戒指能经界间林地往来。在斗罗，借魂阵往返同位面两个相连小界。限制：戒对缺一不可。","原始说明":"不同戒指能经界间林地往来。在斗罗，借魂阵往返同位面两个相连小界。","限制":"戒对缺一不可。","落点":"行囊","强度段":[3,4,5]},{"名称":"伸缩自在的爱","品阶":"红","出处":"猎人","说明":"念兼具橡胶和口香糖特性。在斗罗，把松动的梁头弹回支撑位。限制：同阶封顶，耗用自身魂力。","原始说明":"念兼具橡胶和口香糖特性。在斗罗，把松动的梁头弹回支撑位。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"轻薄的假象","品阶":"红","出处":"猎人","说明":"念薄层可用来伪装外观。在斗罗，以触后可识的假字覆盖临时暗号。限制：同阶封顶，耗用自身魂力。","原始说明":"念薄层可用来伪装外观。在斗罗，以触后可识的假字覆盖临时暗号。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"便利大裹巾","品阶":"红","出处":"猎人","说明":"可包住物品使其缩小。在斗罗，把一尊失控傀儡的外壳暂缩进运输匣。限制：同阶封顶，耗用自身魂力。","原始说明":"可包住物品使其缩小。在斗罗，把一尊失控傀儡的外壳暂缩进运输匣。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"神的不在场证明","品阶":"红","出处":"猎人","说明":"隐去使用者及其所携物。在斗罗，闭气穿过一段有人守的连廊。限制：停息不能维持。","原始说明":"隐去使用者及其所携物。在斗罗，闭气穿过一段有人守的连廊。","限制":"停息不能维持。","落点":"功法","强度段":[3,4,5]},{"名称":"音之呼吸·鸣弦奏奏","品阶":"红","出处":"鬼灭之刃","说明":"刀势与连响相伴。在斗罗，借岩壁引共鸣抖落松动封板。限制：同阶封顶，耗用自身魂力。","原始说明":"刀势与连响相伴。在斗罗，借岩壁引共鸣抖落松动封板。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"开门（八门遁甲）","品阶":"红","出处":"火影忍者","说明":"开身体限制提高表现。在斗罗，只开放第一门，短时强行完成上举撤挡。限制：同阶封顶，耗用自身魂力。","原始说明":"开身体限制提高表现。在斗罗，只开放第一门，短时强行完成上举撤挡。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"掌仙术","品阶":"红","出处":"火影忍者","说明":"把查克拉用于外科治疗。在斗罗，治疗魂师可隔皮探气修一处浅脉断点。限制：同阶封顶，耗用自身魂力。","原始说明":"把查克拉用于外科治疗。在斗罗，治疗魂师可隔皮探气修一处浅脉断点。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"潜影蛇手","品阶":"红","出处":"火影忍者","说明":"从袖中放出蛇缚敌。在斗罗，兽武魂从手侧伸两道灵蛇抓取高枝。限制：同阶封顶，耗用自身魂力。","原始说明":"从袖中放出蛇缚敌。在斗罗，兽武魂从手侧伸两道灵蛇抓取高枝。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"砂缚柩","品阶":"红","出处":"火影忍者","说明":"砂裹住目标使之受限。在斗罗，同阶控砂把腿脚固定在砂坑而可留胸口呼吸。限制：同阶封顶，耗用自身魂力。","原始说明":"砂裹住目标使之受限。在斗罗，同阶控砂把腿脚固定在砂坑而可留胸口呼吸。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"神乐心眼","品阶":"红","出处":"火影忍者","说明":"大范围分辨查克拉特征。在斗罗，追查一位已登记熟人的魂力归路。限制：同阶封顶，耗用自身魂力。","原始说明":"大范围分辨查克拉特征。在斗罗，追查一位已登记熟人的魂力归路。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"排击贝","品阶":"红","出处":"航海王","说明":"释放强于冲击贝的冲击且反噬。在斗罗，反震一座卡死的重闸门。限制：须用固定座接后坐。","原始说明":"释放强于冲击贝的冲击且反噬。在斗罗，反震一座卡死的重闸门。","限制":"须用固定座接后坐。","落点":"行囊","强度段":[3,4,5]},{"名称":"破道之三十三·苍火坠","品阶":"红","出处":"死神","说明":"集中放出蓝白烈火。在斗罗，从上侧烧掉紧缠桥栏的毒藤。限制：同阶封顶，耗用自身魂力。","原始说明":"集中放出蓝白烈火。在斗罗，从上侧烧掉紧缠桥栏的毒藤。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"破道之五十八·阗岚","品阶":"红","出处":"死神","说明":"放出快速旋转的大风。在斗罗，使同阶沙幕暴露原守点的轮廓。限制：同阶封顶，耗用自身魂力。","原始说明":"放出快速旋转的大风。在斗罗，使同阶沙幕暴露原守点的轮廓。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"咒言","品阶":"红","出处":"咒术回战","说明":"把诅咒寄入命令的话语。在斗罗，让单个同阶目标一息不动。限制：过重命令伤喉。","原始说明":"把诅咒寄入命令的话语。在斗罗，让单个同阶目标一息不动。","限制":"过重命令伤喉。","落点":"功法","强度段":[3,4,5]},{"名称":"福音书（指引页）","品阶":"红","出处":"从零开始的异世界生活","说明":"被持者可得特殊文字指引。在斗罗，疑难时纸页显示一个已知路径的关联。限制：文本可能误导。","原始说明":"被持者可得特殊文字指引。在斗罗，疑难时纸页显示一个已知路径的关联。","限制":"文本可能误导。","落点":"行囊","强度段":[3,4,5]},{"名称":"黑炎","品阶":"红","出处":"关于我转生变成史莱姆这档事","说明":"鬼人等可支配不凡的黑火。在斗罗，隔着普通外壳灼散魂导旧件的邪蚀。限制：同阶封顶，耗用自身魂力。","原始说明":"鬼人等可支配不凡的黑火。在斗罗，隔着普通外壳灼散魂导旧件的邪蚀。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"思念传达","品阶":"红","出处":"关于我转生变成史莱姆这档事","说明":"以念传递讯息。在斗罗，能不发声报阵内同行人数。限制：同阶封顶，耗用自身魂力。","原始说明":"以念传递讯息。在斗罗，能不发声报阵内同行人数。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"神圣治愈","品阶":"红","出处":"为美好的世界献上祝福！","说明":"祭司拥有强力治愈魔法。在斗罗，接好同阶队友受伤的指部细脉。限制：同阶封顶，耗用自身魂力。","原始说明":"祭司拥有强力治愈魔法。在斗罗，接好同阶队友受伤的指部细脉。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"逆流控制","品阶":"红","出处":"神之塔","说明":"逆转神水可止人动作。在斗罗，让同阶阵手运转魂力的顺序短暂卡住。限制：同阶封顶，耗用自身魂力。","原始说明":"逆转神水可止人动作。在斗罗，让同阶阵手运转魂力的顺序短暂卡住。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"恶魔王的长剑","品阶":"红","出处":"我独自升级","说明":"剑可引出连续雷电。在斗罗，从压住的魂导节点导走溢雷。限制：同阶封顶，耗用自身魂力。","原始说明":"剑可引出连续雷电。在斗罗，从压住的魂导节点导走溢雷。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"支配者之手","品阶":"红","出处":"我独自升级","说明":"可隔空移动对象并拉扯。在斗罗，拉稳一根即将从人手脱开的索。限制：同阶封顶，耗用自身魂力。","原始说明":"可隔空移动对象并拉扯。在斗罗，拉稳一根即将从人手脱开的索。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"书签技能","品阶":"红","出处":"全知读者视角","说明":"可暂时再现书签角色的某些技能。在斗罗，以观察记录借用相容身法的第一式。限制：同阶封顶，耗用自身魂力。","原始说明":"可暂时再现书签角色的某些技能。在斗罗，以观察记录借用相容身法的第一式。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"全知读者视角（观察段）","品阶":"红","出处":"全知读者视角","说明":"能读取熟悉角色的部分活动或内心。在斗罗，从队友自愿留存的短魂讯中复盘他所见。限制：同阶封顶，耗用自身魂力。","原始说明":"能读取熟悉角色的部分活动或内心。在斗罗，从队友自愿留存的短魂讯中复盘他所见。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"仙豆","品阶":"红","出处":"龙珠","说明":"可快速补充精力与治多种创伤。在斗罗，支撑同阶重伤者撤到治疗位。限制：不能治病。","原始说明":"可快速补充精力与治多种创伤。在斗罗，支撑同阶重伤者撤到治疗位。","限制":"不能治病。","落点":"行囊","强度段":[3,4,5]},{"名称":"气圆斩","品阶":"红","出处":"龙珠","说明":"将气化成能切割的圆盘。在斗罗，沿斜线割断同阶魂导牵缆。限制：同阶封顶，耗用自身魂力。","原始说明":"将气化成能切割的圆盘。在斗罗，沿斜线割断同阶魂导牵缆。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"蓝图","品阶":"红","出处":"塞尔达传说 王国之泪","说明":"能复现曾组装或记下的构造。在斗罗，以手边材料复原自己造过的魂导小艇。限制：同阶封顶，耗用自身魂力。","原始说明":"能复现曾组装或记下的构造。在斗罗，以手边材料复原自己造过的魂导小艇。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"静止器","品阶":"红","出处":"塞尔达传说 旷野之息","说明":"令物体暂停并积累受力。在斗罗，短暂锁住将滚下坡的容器再复放。限制：同阶封顶，耗用自身魂力。","原始说明":"令物体暂停并积累受力。在斗罗，短暂锁住将滚下坡的容器再复放。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"英杰力巴尔的勇猛","品阶":"红","出处":"塞尔达传说 旷野之息","说明":"唤上升气流助持有人腾空。在斗罗，用于把斥候送上轻风中的第二层窗台。限制：同阶封顶，耗用自身魂力。","原始说明":"唤上升气流助持有人腾空。在斗罗，用于把斥候送上轻风中的第二层窗台。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"英杰乌尔波扎的愤怒","品阶":"红","出处":"塞尔达传说 旷野之息","说明":"以蓄势引大范围电击。在斗罗，能沿预设引雷线截断冲向阵眼的魂兽。限制：同阶封顶，耗用自身魂力。","原始说明":"以蓄势引大范围电击。在斗罗，能沿预设引雷线截断冲向阵眼的魂兽。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"英杰达尔克尔的守护","品阶":"红","出处":"塞尔达传说 旷野之息","说明":"有一定次数的自动防壁。在斗罗，把一次本可承受的横撞推向侧面。限制：防壁次数有限。","原始说明":"有一定次数的自动防壁。在斗罗，把一次本可承受的横撞推向侧面。","限制":"防壁次数有限。","落点":"行囊","强度段":[3,4,5]},{"名称":"龙封力锻模","品阶":"红","出处":"怪物猎人","说明":"龙属性兵装可能压下古龙力量。在斗罗，锻制能暂弱化同阶龙力外溢的护环。限制：同阶封顶，耗用自身魂力。","原始说明":"龙属性兵装可能压下古龙力量。在斗罗，锻制能暂弱化同阶龙力外溢的护环。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"混沌传送杖","品阶":"红","出处":"泰拉瑞亚","说明":"点选附近位置瞬移。在斗罗，使用后需停一息防魂路反噬。限制：同阶封顶，耗用自身魂力。","原始说明":"点选附近位置瞬移。在斗罗，使用后需停一息防魂路反噬。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"蠕虫围巾","品阶":"红","出处":"泰拉瑞亚","说明":"降低所受伤害。在斗罗，通过松解围巾纤维分散连续冲击。限制：同阶封顶，耗用自身魂力。","原始说明":"降低所受伤害。在斗罗，通过松解围巾纤维分散连续冲击。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"寒冰屏障","品阶":"红","出处":"魔兽世界","说明":"封在寒冰中免疫多种攻击。在斗罗，暂闭自身冰壳抵同阶刃雨。限制：壳内不可出招。","原始说明":"封在寒冰中免疫多种攻击。在斗罗，暂闭自身冰壳抵同阶刃雨。","限制":"壳内不可出招。","落点":"功法","强度段":[3,4,5]},{"名称":"宁静","品阶":"红","出处":"魔兽世界","说明":"德鲁伊引导大范围治疗。在斗罗，数息内给多名同阶稳定轻重不均的血脉。限制：同阶封顶，耗用自身魂力。","原始说明":"德鲁伊引导大范围治疗。在斗罗，数息内给多名同阶稳定轻重不均的血脉。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"忏悔","品阶":"红","出处":"魔兽世界","说明":"使目标进入短时瘫痪状态。在斗罗，让同阶目标静坐以便抬走伤员。限制：同阶封顶，耗用自身魂力。","原始说明":"使目标进入短时瘫痪状态。在斗罗，让同阶目标静坐以便抬走伤员。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"暗影斗篷","品阶":"红","出处":"魔兽世界","说明":"抵消或免疫魔法效果若干时间。在斗罗，将正黏在护背的一缕术光抖掉。限制：同阶封顶，耗用自身魂力。","原始说明":"抵消或免疫魔法效果若干时间。在斗罗，将正黏在护背的一缕术光抖掉。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"冰霜陷阱","品阶":"红","出处":"魔兽世界","说明":"陷阱使邻近目标变慢。在斗罗，门槛结出一片滑霜拖延追兵。限制：同阶封顶，耗用自身魂力。","原始说明":"陷阱使邻近目标变慢。在斗罗，门槛结出一片滑霜拖延追兵。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"风起之时","品阶":"红","出处":"原神","说明":"温迪以风眼牵引周遭目标。在斗罗，可把蘸水碎屑聚到一个安全区。限制：同阶封顶，耗用自身魂力。","原始说明":"温迪以风眼牵引周遭目标。在斗罗，可把蘸水碎屑聚到一个安全区。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"古华剑·裁雨留虹","品阶":"红","出处":"原神","说明":"行秋维持相随的雨帘剑。在斗罗，近身发招时附送雨刃，清理侧面的细藤。限制：同阶封顶，耗用自身魂力。","原始说明":"行秋维持相随的雨帘剑。在斗罗，近身发招时附送雨刃，清理侧面的细藤。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"地心","品阶":"红","出处":"原神","说明":"钟离凝岩脊并可获得护盾。在斗罗，短立岩柱支住要垮的棚面，同时给本人护身。限制：同阶封顶，耗用自身魂力。","原始说明":"钟离凝岩脊并可获得护盾。在斗罗，短立岩柱支住要垮的棚面，同时给本人护身。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"安神秘法","品阶":"红","出处":"原神","说明":"胡桃令炽热魂灵横扫并回复。在斗罗，可以回收散逸热气维持下一次发力。限制：同阶封顶，耗用自身魂力。","原始说明":"胡桃令炽热魂灵横扫并回复。在斗罗，可以回收散逸热气维持下一次发力。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"熔铁流狱","品阶":"红","出处":"原神","说明":"迪希雅领域分担伤害并联动攻击。在斗罗，用护阵分摊同阶队友单次冲击。限制：同阶封顶，耗用自身魂力。","原始说明":"迪希雅领域分担伤害并联动攻击。在斗罗，用护阵分摊同阶队友单次冲击。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"此时恰好（抗扰心纹）","品阶":"红","出处":"崩坏：星穹铁道","说明":"光锥可增强效果抵抗并与治疗相连。在斗罗，在同一病棚以净息抵住压神后为伤员疗治。限制：同阶封顶，耗用自身魂力。","原始说明":"光锥可增强效果抵抗并与治疗相连。在斗罗，在同一病棚以净息抵住压神后为伤员疗治。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"飞黄","品阶":"红","出处":"崩坏：星穹铁道","说明":"灵砂可使药香召唤物治疗驱散。在斗罗，令浮香魂兔按固定路线给同阶队友止痛并示警。限制：同阶封顶，耗用自身魂力。","原始说明":"灵砂可使药香召唤物治疗驱散。在斗罗，令浮香魂兔按固定路线给同阶队友止痛并示警。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"潦草之幻","品阶":"红","出处":"崩坏：星穹铁道","说明":"花火推进队友行动并提升输出。在斗罗，促一名同伴提前完成已接近收尾的蓄势。限制：同阶封顶，耗用自身魂力。","原始说明":"花火推进队友行动并提升输出。在斗罗，促一名同伴提前完成已接近收尾的蓄势。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"艾雅法拉·火山","品阶":"红","出处":"明日方舟","说明":"短时对多个敌人连续岩浆攻击。在斗罗，从多处热口烧掉围住阵眼的植蔓。限制：同阶封顶，耗用自身魂力。","原始说明":"短时对多个敌人连续岩浆攻击。在斗罗，从多处热口烧掉围住阵眼的植蔓。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"泥岩·秽壤的血脉","品阶":"红","出处":"明日方舟","说明":"泥岩周期摆锤，能打击、击晕周边敌人并恢复自己。在斗罗可从先前注魂的地桩回收一缕气血。限制：须贴地发力。","原始说明":"泥岩周期摆锤，能打击、击晕周边敌人并恢复自己。在斗罗可从先前注魂的地桩回收一缕气血。","限制":"须贴地发力。","落点":"功法","强度段":[3,4,5]},{"名称":"破尽万法之符","品阶":"红","出处":"Fate/stay night","说明":"能破坏魔术契约或构成物。在斗罗，触及同阶术式节点可拆掉临时外束。限制：同阶封顶，耗用自身魂力。","原始说明":"能破坏魔术契约或构成物。在斗罗，触及同阶术式节点可拆掉临时外束。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"远离尘世的理想乡（鞘印）","品阶":"红","出处":"Fate/stay night","说明":"剑鞘可保护持有者并治愈。在斗罗，合上鞘幕时给进入者留出一小块养息位。限制：同阶封顶，耗用自身魂力。","原始说明":"剑鞘可保护持有者并治愈。在斗罗，合上鞘幕时给进入者留出一小块养息位。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"冰川裂隙","品阶":"红","出处":"英雄联盟","说明":"布隆砸开冰路击飞并减速。在斗罗，让突入同阶防线者在雪路中失去站位。限制：同阶封顶，耗用自身魂力。","原始说明":"布隆砸开冰路击飞并减速。在斗罗，让突入同阶防线者在雪路中失去站位。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"唤潮之佑","品阶":"红","出处":"英雄联盟","说明":"娜美令受护者攻击附带水力减速。在斗罗，让接力手三记魂击各覆一缕压脚水劲。限制：同阶封顶，耗用自身魂力。","原始说明":"娜美令受护者攻击附带水力减速。在斗罗，让接力手三记魂击各覆一缕压脚水劲。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"慈悲度魂落","品阶":"红","出处":"英雄联盟","说明":"慎为远处盟友给护盾后传送。在斗罗，与队友事先互印后护盾抵达并接应。限制：同阶封顶，耗用自身魂力。","原始说明":"慎为远处盟友给护盾后传送。在斗罗，与队友事先互印后护盾抵达并接应。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"魔法水晶箭","品阶":"红","出处":"英雄联盟","说明":"艾希射冰箭控制途中第一个英雄。在斗罗，从城头打出同阶远距阻滞信号。限制：同阶封顶，耗用自身魂力。","原始说明":"艾希射冰箭控制途中第一个英雄。在斗罗，从城头打出同阶远距阻滞信号。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"清莲宝珠","品阶":"红","出处":"Dota 2","说明":"可驱散部分负面并反射点目标法术。在斗罗，给同伴附镜回送一路可承载的魂术。限制：同阶封顶，耗用自身魂力。","原始说明":"可驱散部分负面并反射点目标法术。在斗罗，给同伴附镜回送一路可承载的魂术。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"黑皇杖","品阶":"红","出处":"Dota 2","说明":"启用可获得减益免疫与抗性。在斗罗，短时隔去同阶减速，在术阵边保持步速。限制：同阶封顶，耗用自身魂力。","原始说明":"启用可获得减益免疫与抗性。在斗罗，短时隔去同阶减速，在术阵边保持步速。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"影刃","品阶":"红","出处":"Dota 2","说明":"启用可变隐形并强化首次出手。在斗罗，以披刃掩至一处无人看守的崖边。限制：同阶封顶，耗用自身魂力。","原始说明":"启用可变隐形并强化首次出手。在斗罗，以披刃掩至一处无人看守的崖边。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"Eul的神圣法杖","品阶":"红","出处":"Dota 2","说明":"可使目标变为风中暂不可伤。在斗罗，把准备下坠的同阶伤员托起一息。限制：同阶封顶，耗用自身魂力。","原始说明":"可使目标变为风中暂不可伤。在斗罗，把准备下坠的同阶伤员托起一息。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"幻影剑舞","品阶":"红","出处":"地下城与勇士","说明":"短时间连续斩击并发剑气。在斗罗，守阵中通过同一薄缝连续斩去索套。限制：同阶封顶，耗用自身魂力。","原始说明":"短时间连续斩击并发剑气。在斗罗，守阵中通过同一薄缝连续斩去索套。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"陨星幻灭","品阶":"红","出处":"地下城与勇士","说明":"元素从空中坠落集中打击。在斗罗，用预留魂光砸散几处同阶群阵节点。限制：同阶封顶，耗用自身魂力。","原始说明":"元素从空中坠落集中打击。在斗罗，用预留魂光砸散几处同阶群阵节点。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"降龙十八掌","品阶":"红","出处":"天龙八部","说明":"以刚猛著称且可留后劲。在斗罗，以一掌层递气劲从正面推出同阶重兽。限制：同阶封顶，耗用自身魂力。","原始说明":"以刚猛著称且可留后劲。在斗罗，以一掌层递气劲从正面推出同阶重兽。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"六脉神剑","品阶":"红","出处":"天龙八部","说明":"由指端放出不同路数的剑气。在斗罗，练成后可分别剪落不同方向的藤环。限制：同阶封顶，耗用自身魂力。","原始说明":"由指端放出不同路数的剑气。在斗罗，练成后可分别剪落不同方向的藤环。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"生死符","品阶":"红","出处":"天龙八部","说明":"以寒冰暗器潜入体内造成反复苦痛。在斗罗，只给无主魂偶种一枚寒印以追踪走向。限制：同阶封顶，耗用自身魂力。","原始说明":"以寒冰暗器潜入体内造成反复苦痛。在斗罗，只给无主魂偶种一枚寒印以追踪走向。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"天地无极·乾坤借法","品阶":"红","出处":"倩女幽魂（1987）","说明":"燕赤霞借法以掌驱邪战斗。在斗罗，引手边已同调的地脉辅助镇回一具同阶邪魂。限制：同阶封顶，耗用自身魂力。","原始说明":"燕赤霞借法以掌驱邪战斗。在斗罗，引手边已同调的地脉辅助镇回一具同阶邪魂。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"燕赤霞的剑匣","品阶":"红","出处":"倩女幽魂（1987）","说明":"可承载施展飞剑的法器。在斗罗，事先按位装剑再向同一失控阵角发出数道剑光。限制：同阶封顶，耗用自身魂力。","原始说明":"可承载施展飞剑的法器。在斗罗，事先按位装剑再向同一失控阵角发出数道剑光。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"昆仑灵芝（还魂草）","品阶":"红","出处":"白蛇传","说明":"白素贞寻仙草救许仙。在斗罗，煎服可给魂识未散的同阶伤者接回微弱脉息。限制：同阶封顶，耗用自身魂力。","原始说明":"白素贞寻仙草救许仙。在斗罗，煎服可给魂识未散的同阶伤者接回微弱脉息。","限制":"同阶封顶，耗用自身魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"塑形术","品阶":"红","出处":"地海传奇","说明":"术士可改变自身形貌，久变会迷失。在斗罗，变小型鸟形以查看一处同阶阵眼。限制：久留须有人唤回。","原始说明":"术士可改变自身形貌，久变会迷失。在斗罗，变小型鸟形以查看一处同阶阵眼。","限制":"久留须有人唤回。","落点":"功法","强度段":[3,4,5]},{"名称":"燃铜","品阶":"红","出处":"迷雾之子","说明":"铜云遮蔽其他人对镕金术的探测。在斗罗，让魂导工房的常规魂波不易外泄。限制：同阶封顶，耗用自身魂力。","原始说明":"铜云遮蔽其他人对镕金术的探测。在斗罗，让魂导工房的常规魂波不易外泄。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"燃青铜","品阶":"红","出处":"迷雾之子","说明":"感应他人燃金属产生的波动。在斗罗，分辨附近谁正在给同阶阵器注魂。限制：同阶封顶，耗用自身魂力。","原始说明":"感应他人燃金属产生的波动。在斗罗，分辨附近谁正在给同阶阵器注魂。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"燃锌","品阶":"红","出处":"迷雾之子","说明":"骚动他人情绪。在斗罗，让同意接受引导的困倦者集中到紧迫感。限制：同阶封顶，耗用自身魂力。","原始说明":"骚动他人情绪。在斗罗，让同意接受引导的困倦者集中到紧迫感。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"燃黄铜","品阶":"红","出处":"迷雾之子","说明":"安抚他人情绪。在斗罗，压住同意受助者的急躁魂念。限制：同阶封顶，耗用自身魂力。","原始说明":"安抚他人情绪。在斗罗，压住同意受助者的急躁魂念。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"伊甸苹果（封存光影）","品阶":"红","出处":"刺客信条","说明":"伊述造物可制造幻觉并影响意识。在斗罗，仅用来投出一场自愿参加的演练幻境。限制：禁用于强控生灵。","原始说明":"伊述造物可制造幻觉并影响意识。在斗罗，仅用来投出一场自愿参加的演练幻境。","限制":"禁用于强控生灵。","落点":"行囊","强度段":[3,4,5]},{"名称":"御金术","品阶":"红","出处":"阿凡达：最后的气宗","说明":"操控金属中混存的土相。在斗罗，沿不纯魂金残渣渐渐折开一个同阶废壳。限制：同阶封顶，耗用自身魂力。","原始说明":"操控金属中混存的土相。在斗罗，沿不纯魂金残渣渐渐折开一个同阶废壳。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"御火术·雷电转引","品阶":"红","出处":"阿凡达：最后的气宗","说明":"以身作通路将雷电导走。在斗罗，接下自己可承受的一道电流并沿空处排出。限制：同阶封顶，耗用自身魂力。","原始说明":"以身作通路将雷电导走。在斗罗，接下自己可承受的一道电流并沿空处排出。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"孤注一掷","品阶":"红","出处":"英雄无敌III","说明":"以防御力换攻击力。在斗罗，先主动去护身再把储魂集中一次破石。限制：同阶封顶，耗用自身魂力。","原始说明":"以防御力换攻击力。在斗罗，先主动去护身再把储魂集中一次破石。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"霹雳闪电","品阶":"红","出处":"英雄无敌III","说明":"以单体闪电攻击目标。在斗罗，从天空相引击落被魂线困住的金属桩。限制：同阶封顶，耗用自身魂力。","原始说明":"以单体闪电攻击目标。在斗罗，从天空相引击落被魂线困住的金属桩。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"净化灵气","品阶":"红","出处":"暗黑破坏神II","说明":"减少毒与诅咒持续时间。在斗罗，持住队阵时帮受弱咒者减去数息折磨。限制：同阶封顶，耗用自身魂力。","原始说明":"减少毒与诅咒持续时间。在斗罗，持住队阵时帮受弱咒者减去数息折磨。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"水晶之心","品阶":"红","出处":"空洞骑士","说明":"蓄力后高速飞行直到遇阻。在斗罗，借一面完整坚墙发起直线空行。限制：碰障须急停。","原始说明":"蓄力后高速飞行直到遇阻。在斗罗，借一面完整坚墙发起直线空行。","限制":"碰障须急停。","落点":"功法","强度段":[3,4,5]},{"名称":"暗影披风","品阶":"红","出处":"空洞骑士","说明":"冲过攻击时可短暂避伤。在斗罗，以影步穿过一段同阶飞屑带。限制：同阶封顶，耗用自身魂力。","原始说明":"冲过攻击时可短暂避伤。在斗罗，以影步穿过一段同阶飞屑带。","限制":"同阶封顶，耗用自身魂力。","落点":"功法","强度段":[3,4,5]},{"名称":"信号斧","品阶":"金","出处":"假面骑士Drive","说明":"假面骑士Chaser的信号斧，能读取信号摩托的能力。红灯等待充能，转绿后可劈出能量波。在斗罗可用魂力充能，绿灯时挥出破甲斩。限制：红灯期间只能普通挥砍，放出破甲斩后需重新充能。","原始说明":"假面骑士Chaser的信号斧，能读取信号摩托的能力。红灯等待充能，转绿后可劈出能量波。在斗罗可用魂力充能，绿灯时挥出破甲斩。","限制":"红灯期间只能普通挥砍，放出破甲斩后需重新充能。","落点":"行囊","强度段":[2,3,4,5],"种类":"兵器"},{"名称":"卡米什之怒","品阶":"金","出处":"我独自升级","说明":"卡米什的龙牙被打成一对短刀。在斗罗可把魂力分注双刃，一刃寻隙，另一刃沿隙破甲。限制：须近身且不能越阶穿防。","原始说明":"卡米什的龙牙被打成一对短刀。在斗罗可把魂力分注双刃，一刃寻隙，另一刃沿隙破甲。","限制":"须近身且不能越阶穿防。","落点":"行囊","强度段":[3,4,5]},{"名称":"斩仙飞刀（封存一拜）","品阶":"金","出处":"封神演义","说明":"葫芦中飞刀能定住对手再斩下。在斗罗须先锁定敌人的魂力真身，方能截断其蓄势魂技。限制：只有一击且可被高阶挣脱。","原始说明":"葫芦中飞刀能定住对手再斩下。在斗罗须先锁定敌人的魂力真身，方能截断其蓄势魂技。","限制":"只有一击且可被高阶挣脱。","落点":"行囊","强度段":[3,4,5]},{"名称":"大师之剑","品阶":"金","出处":"塞尔达传说","说明":"驱魔之剑能对抗灾厄。在斗罗可用剑锋剥除附在宿主身上的同阶邪力，保全被附体者。限制：耗尽剑力后须休养。","原始说明":"驱魔之剑能对抗灾厄。在斗罗可用剑锋剥除附在宿主身上的同阶邪力，保全被附体者。","限制":"耗尽剑力后须休养。","落点":"行囊","强度段":[3,4,5]},{"名称":"冥想盆","品阶":"金","出处":"哈利·波特","说明":"盆中可重访取出的记忆。在斗罗能让队友共同复盘一次亲历的遭遇，逐刻辨认幻术破绽。限制：须有当事人的记忆。","原始说明":"盆中可重访取出的记忆。在斗罗能让队友共同复盘一次亲历的遭遇，逐刻辨认幻术破绽。","限制":"须有当事人的记忆。","落点":"行囊","强度段":[2,3,4,5]},{"名称":"地爆天星（术式残卷）","品阶":"金","出处":"火影忍者","说明":"术式以引力核心聚拢岩石封敌。在斗罗可用魂力维持空中岩牢，拘住同阶巨大魂兽。限制：核心被破则岩牢解体。","原始说明":"术式以引力核心聚拢岩石封敌。在斗罗可用魂力维持空中岩牢，拘住同阶巨大魂兽。","限制":"核心被破则岩牢解体。","落点":"功法","强度段":[3,4,5]},{"名称":"水之戒·南雅","品阶":"金","出处":"魔戒","说明":"凯兰崔尔以水之戒守护洛丝萝林。在斗罗可使一片林地抵抗持续侵蚀，庇护其中的伤员。限制：持戒者须留守阵地。","原始说明":"凯兰崔尔以水之戒守护洛丝萝林。在斗罗可使一片林地抵抗持续侵蚀，庇护其中的伤员。","限制":"持戒者须留守阵地。","落点":"行囊","强度段":[3,4,5]},{"名称":"反魔法场卷轴","品阶":"金","出处":"龙与地下城","说明":"反魔法场会压制区域内的魔法。在斗罗展开后可暂压身边持续运作的同阶魂技。限制：也压制友军魂技。","原始说明":"反魔法场会压制区域内的魔法。在斗罗展开后可暂压身边持续运作的同阶魂技。","限制":"也压制友军魂技。","落点":"行囊","强度段":[3,4,5]},{"名称":"炼妖壶（收灵封印）","品阶":"金","出处":"轩辕剑","说明":"炼妖壶内自成天地，能收妖炼化。在斗罗可将愿意避难的魂兽送入壶中暂居。限制：须供给魂力维持壶界。","原始说明":"炼妖壶内自成天地，能收妖炼化。在斗罗可将愿意避难的魂兽送入壶中暂居。","限制":"须供给魂力维持壶界。","落点":"行囊","强度段":[3,4,5]},{"名称":"紫金红葫芦","品阶":"金","出处":"西游记","说明":"以叫名应声收人。在斗罗，可暂禁答名的同阶化形魂兽。限制：效力随对方挣扎衰减。","原始说明":"以叫名应声收人。在斗罗，可暂禁答名的同阶化形魂兽。","限制":"效力随对方挣扎衰减。","落点":"行囊","强度段":[3,4,5]},{"名称":"阴阳二气瓶","品阶":"金","出处":"西游记","说明":"瓶中二气可消磨所收之物。在斗罗，可拆解一团失控的双属性魂技。限制：必须倒空后再收。","原始说明":"瓶中二气可消磨所收之物。在斗罗，可拆解一团失控的双属性魂技。","限制":"必须倒空后再收。","落点":"行囊","强度段":[3,4,5]},{"名称":"金刚琢","品阶":"金","出处":"西游记","说明":"老君的琢能套取诸般兵器。在斗罗，可拨走近处尚未绑定的飞行魂导器。限制：一次仅收一器。","原始说明":"老君的琢能套取诸般兵器。在斗罗，可拨走近处尚未绑定的飞行魂导器。","限制":"一次仅收一器。","落点":"行囊","强度段":[3,4,5]},{"名称":"定海珠","品阶":"金","出处":"封神演义","说明":"赵公明以宝珠放光打人。在斗罗，可沿水面布珠拦截一轮水系术浪。限制：珠阵离水威势下降。","原始说明":"赵公明以宝珠放光打人。在斗罗，可沿水面布珠拦截一轮水系术浪。","限制":"珠阵离水威势下降。","落点":"行囊","强度段":[3,4,5]},{"名称":"混元金斗","品阶":"金","出处":"封神演义","说明":"三霄以金斗收人并消其道行。在斗罗，可夺下同阶敌人正在维系的外放魂力。限制：永久修为不可剥离。","原始说明":"三霄以金斗收人并消其道行。在斗罗，可夺下同阶敌人正在维系的外放魂力。","限制":"永久修为不可剥离。","落点":"行囊","强度段":[3,4,5]},{"名称":"落宝金钱","品阶":"金","出处":"封神演义","说明":"萧升曾以金钱落下法宝。在斗罗，可令失控的一件魂导器暂时失去联结。限制：对实体兵刃无效。","原始说明":"萧升曾以金钱落下法宝。在斗罗，可令失控的一件魂导器暂时失去联结。","限制":"对实体兵刃无效。","落点":"行囊","强度段":[3,4,5]},{"名称":"六魂幡（单尾）","品阶":"金","出处":"封神演义","说明":"通天教主持幡对付特定目标。在斗罗，先取魂力残痕再摇幡，可隔阵使一人术式失稳。限制：先辨明残痕主人。","原始说明":"通天教主持幡对付特定目标。在斗罗，先取魂力残痕再摇幡，可隔阵使一人术式失稳。","限制":"先辨明残痕主人。","落点":"行囊","强度段":[3,4,5]},{"名称":"五火七禽扇","品阶":"金","出处":"封神演义","说明":"清虚道德真君赐下能扇出诸火的宝扇。在斗罗，可在炼台上交替切换火温以退火复锻。限制：急扇会灼伤工匠。","原始说明":"清虚道德真君赐下能扇出诸火的宝扇。在斗罗，可在炼台上交替切换火温以退火复锻。","限制":"急扇会灼伤工匠。","落点":"行囊","强度段":[3,4,5]},{"名称":"土灵珠","品阶":"金","出处":"仙剑奇侠传","说明":"御土且可借遁地仙术离开迷宫。在斗罗，可沿已查明的地脉短程撤出矿洞。限制：不穿越封死地脉的禁制。","原始说明":"御土且可借遁地仙术离开迷宫。在斗罗，可沿已查明的地脉短程撤出矿洞。","限制":"不穿越封死地脉的禁制。","落点":"行囊","强度段":[3,4,5]},{"名称":"水灵珠","品阶":"金","出处":"仙剑奇侠传","说明":"凝聚水系灵力。在斗罗，可在旱地引出地下尚有的水源并温养水武魂。限制：没有水脉时只能蓄湿。","原始说明":"凝聚水系灵力。在斗罗，可在旱地引出地下尚有的水源并温养水武魂。","限制":"没有水脉时只能蓄湿。","落点":"行囊","强度段":[3,4,5]},{"名称":"火灵珠","品阶":"金","出处":"仙剑奇侠传","说明":"凝聚火系灵力。在斗罗，可重燃冷却炉心，架出稳定的高温魂导熔炉。限制：只能维持一炉。","原始说明":"凝聚火系灵力。在斗罗，可重燃冷却炉心，架出稳定的高温魂导熔炉。","限制":"只能维持一炉。","落点":"行囊","强度段":[3,4,5]},{"名称":"雷灵珠","品阶":"金","出处":"仙剑奇侠传","说明":"凝聚雷系灵力。在斗罗，可收拢一次雷暴余电为雷系魂导阵供能。限制：阵路破损会漏电。","原始说明":"凝聚雷系灵力。在斗罗，可收拢一次雷暴余电为雷系魂导阵供能。","限制":"阵路破损会漏电。","落点":"行囊","强度段":[3,4,5]},{"名称":"风灵珠","品阶":"金","出处":"仙剑奇侠传","说明":"凝聚风系灵力。在斗罗，可导开瀑边横风，为飞行队留下安全航线。限制：须有人持珠稳住风口。","原始说明":"凝聚风系灵力。在斗罗，可导开瀑边横风，为飞行队留下安全航线。","限制":"须有人持珠稳住风口。","落点":"行囊","强度段":[3,4,5]},{"名称":"崆峒印（海上封契）","品阶":"金","出处":"轩辕剑叁外传·天之痕","说明":"印上有海上不死龙族的传说。在斗罗，可为水下洞府封出保温隔流的小室。限制：须按时补魂力。","原始说明":"印上有海上不死龙族的传说。在斗罗，可为水下洞府封出保温隔流的小室。","限制":"须按时补魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"神农鼎（炼药小鼎）","品阶":"金","出处":"轩辕剑叁外传·天之痕","说明":"上古药鼎能熬炼灵药。在斗罗，可把彼此相斥的两味药材分炉温养。限制：未识药性者须有人指点。","原始说明":"上古药鼎能熬炼灵药。在斗罗，可把彼此相斥的两味药材分炉温养。","限制":"未识药性者须有人指点。","落点":"行囊","强度段":[3,4,5]},{"名称":"兵字秘（御器篇）","品阶":"金","出处":"遮天","说明":"九秘之一，能控御兵器法宝。在斗罗，能牵制脱手而又无主的远程魂器。限制：认主重器仍须解除印记。","原始说明":"九秘之一，能控御兵器法宝。在斗罗，能牵制脱手而又无主的远程魂器。","限制":"认主重器仍须解除印记。","落点":"功法","强度段":[3,4,5]},{"名称":"前字秘（神识篇）","品阶":"金","出处":"遮天","说明":"九秘之一，涉及元神与先觉。在斗罗，可使魂师先察觉一次即将袭来的精神震荡。限制：不能得知具体未来。","原始说明":"九秘之一，涉及元神与先觉。在斗罗，可使魂师先察觉一次即将袭来的精神震荡。","限制":"不能得知具体未来。","落点":"功法","强度段":[3,4,5]},{"名称":"历史投影（单物摹影）","品阶":"金","出处":"诡秘之主","说明":"古代学者可召来历史孔隙投影。在斗罗，可暂借一份持有人熟悉的失传魂导样品供勘验。限制：投影不可拆卖。","原始说明":"古代学者可召来历史孔隙投影。在斗罗，可暂借一份持有人熟悉的失传魂导样品供勘验。","限制":"投影不可拆卖。","落点":"功法","强度段":[3,4,5]},{"名称":"一气化三清（同息式）","品阶":"金","出处":"雪中悍刀行","说明":"道门分化施展的高阶法门。在斗罗，可令真人与两个魂力虚影同一呼吸内牵动阵眼。限制：虚影无独立意识。","原始说明":"道门分化施展的高阶法门。在斗罗，可令真人与两个魂力虚影同一呼吸内牵动阵眼。","限制":"虚影无独立意识。","落点":"功法","强度段":[3,4,5]},{"名称":"轮回之剑（封刃）","品阶":"金","出处":"神印王座","说明":"采儿承继轮回之剑与刺客传承。在斗罗，可短暂把一道聚焦的精神痛感封入鞘中。限制：解封时需净化。","原始说明":"采儿承继轮回之剑与刺客传承。在斗罗，可短暂把一道聚焦的精神痛感封入鞘中。","限制":"解封时需净化。","落点":"行囊","强度段":[3,4,5]},{"名称":"艾尔登流星","品阶":"金","出处":"艾尔登法环","说明":"黄金流星拖出持续的小光弹。在斗罗，守阵时让层层魂光依次拦截漏网飞兽。限制：同阶封顶，需满足相性。","原始说明":"黄金流星拖出持续的小光弹。在斗罗，守阵时让层层魂光依次拦截漏网飞兽。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"癫火之王的怒号","品阶":"金","出处":"艾尔登法环","说明":"高位癫火由眼中喷出席卷前方。在斗罗，在空场扰乱失控幻像的集中魂念。限制：使用者须闭目止火。","原始说明":"高位癫火由眼中喷出席卷前方。在斗罗，在空场扰乱失控幻像的集中魂念。","限制":"使用者须闭目止火。","落点":"功法","强度段":[3,4,5]},{"名称":"遗迹大剑","品阶":"金","出处":"艾尔登法环","说明":"重力波沿地面奔涌。在斗罗，可把空心石梁底座撬离地面。限制：同阶封顶，需满足相性。","原始说明":"重力波沿地面奔涌。在斗罗，可把空心石梁底座撬离地面。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"古兰桑克斯的雷电","品阶":"金","出处":"艾尔登法环","说明":"飞掷咒雷长矛。在斗罗，可在两处绝缘塔之间布下短时雷锁。限制：同阶封顶，需满足相性。","原始说明":"飞掷咒雷长矛。在斗罗，可在两处绝缘塔之间布下短时雷锁。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"死亡钩棒","品阶":"金","出处":"艾尔登法环","说明":"战技射出循敌的灵火。在斗罗，可借游火找出匿于矮墙后的阴灵。限制：同阶封顶，需满足相性。","原始说明":"战技射出循敌的灵火。在斗罗，可借游火找出匿于矮墙后的阴灵。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"米凯拉的针","品阶":"金","出处":"艾尔登法环","说明":"在特定处可压住癫火。在斗罗，可钉住一处外来精神烙印的扩散。限制：须先定位烙印。","原始说明":"在特定处可压住癫火。在斗罗，可钉住一处外来精神烙印的扩散。","限制":"须先定位烙印。","落点":"行囊","强度段":[3,4,5]},{"名称":"时间减缓","品阶":"金","出处":"上古卷轴V","说明":"龙吼使周遭动作慢下来。在斗罗，施术者能在魂导联动中逐一辨出失控环节。限制：只缓主观感知。","原始说明":"龙吼使周遭动作慢下来。在斗罗，施术者能在魂导联动中逐一辨出失控环节。","限制":"只缓主观感知。","落点":"功法","强度段":[3,4,5]},{"名称":"风暴召唤","品阶":"金","出处":"上古卷轴V","说明":"龙吼唤来雷暴。在斗罗，将雷导入预先构筑的护营引雷阵。限制：须远离无辜者。","原始说明":"龙吼唤来雷暴。在斗罗，将雷导入预先构筑的护营引雷阵。","限制":"须远离无辜者。","落点":"功法","强度段":[3,4,5]},{"名称":"瓦巴杰克","品阶":"金","出处":"上古卷轴V","说明":"魔杖造成不可预测的变形等结果。在斗罗，可让染邪目标的外放魂力随机改形。限制：也可能变得更难处理。","原始说明":"魔杖造成不可预测的变形等结果。在斗罗，可让染邪目标的外放魂力随机改形。","限制":"也可能变得更难处理。","落点":"行囊","强度段":[3,4,5]},{"名称":"破法者盾","品阶":"金","出处":"上古卷轴V","说明":"举盾时生成抗法术结界。在斗罗，可给身后同伴留下一股避术背风面。限制：同阶封顶，需满足相性。","原始说明":"举盾时生成抗法术结界。在斗罗，可给身后同伴留下一股避术背风面。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"戏法空间","品阶":"金","出处":"宝可梦","说明":"令速度慢的一方更早出招。在斗罗，阵内冲得越急，魂步越容易受拖滞。限制：只影响阵内移动，敌我同受。","原始说明":"令速度慢的一方更早出招。在斗罗，阵内冲得越急，魂步越容易受拖滞。","限制":"只影响阵内移动，敌我同受。","落点":"功法","强度段":[3,4,5]},{"名称":"特性互换","品阶":"金","出处":"宝可梦","说明":"与目标交换特性。在斗罗，两名自愿者暂互换已能承载的自然感知。限制：不能换武魂。","原始说明":"与目标交换特性。在斗罗，两名自愿者暂互换已能承载的自然感知。","限制":"不能换武魂。","落点":"功法","强度段":[3,4,5]},{"名称":"力量戏法","品阶":"金","出处":"宝可梦","说明":"调换自身攻防特征。在斗罗，可将临时护甲之力挪给一次魂击。限制：此时身防变弱。","原始说明":"调换自身攻防特征。在斗罗，可将临时护甲之力挪给一次魂击。","限制":"此时身防变弱。","落点":"功法","强度段":[3,4,5]},{"名称":"同命","品阶":"金","出处":"宝可梦","说明":"施术者倒下时带倒直接攻击者。在斗罗，用余力反缠近身者，让其难再追。限制：不强制同死。","原始说明":"施术者倒下时带倒直接攻击者。在斗罗，用余力反缠近身者，让其难再追。","限制":"不强制同死。","落点":"功法","强度段":[3,4,5]},{"名称":"预知未来","品阶":"金","出处":"宝可梦","说明":"延迟一段时间后才出现攻击。在斗罗，提前埋好精神冲击，按已知节拍出发。限制：能被提前迁位避开。","原始说明":"延迟一段时间后才出现攻击。在斗罗，提前埋好精神冲击，按已知节拍出发。","限制":"能被提前迁位避开。","落点":"功法","强度段":[3,4,5]},{"名称":"时光咆哮","品阶":"金","出处":"宝可梦","说明":"帝牙卢卡的吐击后需要休息。在斗罗，以咆哮扰动同阶持续魂技的周期。限制：随后须回气。","原始说明":"帝牙卢卡的吐击后需要休息。在斗罗，以咆哮扰动同阶持续魂技的周期。","限制":"随后须回气。","落点":"功法","强度段":[3,4,5]},{"名称":"亚空裂斩","品阶":"金","出处":"宝可梦","说明":"帕路奇亚以空斩提高破击。在斗罗，沿确定的空间应力线切出脱困口。限制：同阶封顶，需满足相性。","原始说明":"帕路奇亚以空斩提高破击。在斗罗，沿确定的空间应力线切出脱困口。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"根源波动","品阶":"金","出处":"宝可梦","说明":"盖欧卡施放多道水力射线。在斗罗，借水脉引多股波束分击阵脚。限制：同阶封顶，需满足相性。","原始说明":"盖欧卡施放多道水力射线。在斗罗，借水脉引多股波束分击阵脚。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"断崖之剑","品阶":"金","出处":"宝可梦","说明":"固拉多使岩刃突起。在斗罗，从松散地基伸出多块掩体切断推进。限制：同阶封顶，需满足相性。","原始说明":"固拉多使岩刃突起。在斗罗，从松散地基伸出多块掩体切断推进。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"画龙点睛","品阶":"金","出处":"宝可梦","说明":"烈空坐高空猛攻而使防御下降。在斗罗，翼武魂以俯冲集中一次大破击。限制：落地时无护身余力。","原始说明":"烈空坐高空猛攻而使防御下降。在斗罗，翼武魂以俯冲集中一次大破击。","限制":"落地时无护身余力。","落点":"功法","强度段":[3,4,5]},{"名称":"月亮之力","品阶":"金","出处":"宝可梦","说明":"月光攻击可能削弱特殊攻击。在斗罗，用柔光压住同阶持续施术者的魂压。限制：同阶封顶，需满足相性。","原始说明":"月光攻击可能削弱特殊攻击。在斗罗，用柔光压住同阶持续施术者的魂压。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"暗影潜袭","品阶":"金","出处":"宝可梦","说明":"骑拉帝纳先隐去再现身攻击。在斗罗，从魂影夹层穿越一重同阶外障。限制：同阶封顶，需满足相性。","原始说明":"骑拉帝纳先隐去再现身攻击。在斗罗，从魂影夹层穿越一重同阶外障。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"传送法阵","品阶":"金","出处":"龙与地下城","说明":"开启到已知固定传送环的门户。在斗罗，小队可回到事先刻录的同部驻地。限制：同阶封顶，需满足相性。","原始说明":"开启到已知固定传送环的门户。在斗罗，小队可回到事先刻录的同部驻地。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"异界誓缚","品阶":"金","出处":"龙与地下城","说明":"在复杂仪式中使异界生物服务。在斗罗，与同意的魂灵结一段守阵短契。限制：同阶封顶，需满足相性。","原始说明":"在复杂仪式中使异界生物服务。在斗罗，与同意的魂灵结一段守阵短契。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"石化术","品阶":"金","出处":"龙与地下城","说明":"让目标逐渐变成石像。在斗罗，使同阶构装体外壳凝滞以便卸下核心。限制：同阶封顶，需满足相性。","原始说明":"让目标逐渐变成石像。在斗罗，使同阶构装体外壳凝滞以便卸下核心。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"心灵屏障","品阶":"金","出处":"龙与地下城","说明":"防止侦念及多种精神攻击。在斗罗，保护重要会议的参与者免遭窥读。限制：同阶封顶，需满足相性。","原始说明":"防止侦念及多种精神攻击。在斗罗，保护重要会议的参与者免遭窥读。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"欧提路克冰封法球","品阶":"金","出处":"龙与地下城","说明":"巨大冷球能冻结一定水面。在斗罗，结薄冰桥让绳索先通过。限制：同阶封顶，需满足相性。","原始说明":"巨大冷球能冻结一定水面。在斗罗，结薄冰桥让绳索先通过。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"高等复原术","品阶":"金","出处":"龙与地下城","说明":"可除石化及一些深层异常。在斗罗，逐步解开被土系术凝固的关节。限制：同阶封顶，需满足相性。","原始说明":"可除石化及一些深层异常。在斗罗，逐步解开被土系术凝固的关节。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"瞬间召唤","品阶":"金","出处":"龙与地下城","说明":"凭宝石唤来事先作标记的物件。在斗罗，找回落在本位面的一件祭炼工具。限制：同阶封顶，需满足相性。","原始说明":"凭宝石唤来事先作标记的物件。在斗罗，找回落在本位面的一件祭炼工具。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"程序幻影","品阶":"金","出处":"龙与地下城","说明":"设定条件后自动播放幻象。在斗罗，让遗迹门在触发后重放一段假警备。限制：同阶封顶，需满足相性。","原始说明":"设定条件后自动播放幻象。在斗罗，让遗迹门在触发后重放一段假警备。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"力场墙","品阶":"金","出处":"龙与地下城","说明":"造出坚固无形墙。在斗罗，分开暴走魂兽与前方人群以疏散。限制：同阶封顶，需满足相性。","原始说明":"造出坚固无形墙。在斗罗，分开暴走魂兽与前方人群以疏散。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"心灵遥控","品阶":"金","出处":"龙与地下城","说明":"以意念移动生物或重物。在斗罗，隔着一层透明阵壁扶正错位的石梁。限制：同阶封顶，需满足相性。","原始说明":"以意念移动生物或重物。在斗罗，隔着一层透明阵壁扶正错位的石梁。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"禁制术","品阶":"金","出处":"龙与地下城","说明":"在大范围阻止传送并对特定生物设防。在斗罗，为魂脉库封住非原阵许可的空间跳跃。限制：同阶封顶，需满足相性。","原始说明":"在大范围阻止传送并对特定生物设防。在斗罗，为魂脉库封住非原阵许可的空间跳跃。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"医疗术","品阶":"金","出处":"龙与地下城","说明":"迅速恢复大量活力并解除部分异常。在斗罗，给同阶重伤者接回一条主要经脉。限制：同阶封顶，需满足相性。","原始说明":"迅速恢复大量活力并解除部分异常。在斗罗，给同阶重伤者接回一条主要经脉。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"重力反转","品阶":"金","出处":"龙与地下城","说明":"让区内生物和物体朝上坠。在斗罗，短时卸掉塌落石板的重压。限制：同阶封顶，需满足相性。","原始说明":"让区内生物和物体朝上坠。在斗罗，短时卸掉塌落石板的重压。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"投影术","品阶":"金","出处":"龙与地下城","说明":"造远方双感投影并以它感知。在斗罗，在本位面的友方印点用投影察看现场。限制：同阶封顶，需满足相性。","原始说明":"造远方双感投影并以它感知。在斗罗，在本位面的友方印点用投影察看现场。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"侦测思维","品阶":"金","出处":"龙与地下城","说明":"读表层念头并可试探更深。在斗罗，经同意捕捉魂识伤员尚能组织的意念。限制：触及隐私前须询问。","原始说明":"读表层念头并可试探更深。在斗罗，经同意捕捉魂识伤员尚能组织的意念。","限制":"触及隐私前须询问。","落点":"功法","强度段":[3,4,5]},{"名称":"死者复活","品阶":"金","出处":"龙与地下城","说明":"在条件满足时唤回逝者。在斗罗，只引还新近离体且未散的同阶魂识。限制：肉体须可医治。","原始说明":"在条件满足时唤回逝者。在斗罗，只引还新近离体且未散的同阶魂识。","限制":"肉体须可医治。","落点":"功法","强度段":[3,4,5]},{"名称":"赤胆忠心咒","品阶":"金","出处":"哈利·波特","说明":"把秘密藏在保密人的灵魂里。在斗罗，经持有人同意，隐去一处未登记据点的魂信号。限制：本人泄密仍有效暴露。","原始说明":"把秘密藏在保密人的灵魂里。在斗罗，经持有人同意，隐去一处未登记据点的魂信号。","限制":"本人泄密仍有效暴露。","落点":"功法","强度段":[3,4,5]},{"名称":"消失柜（一对）","品阶":"金","出处":"哈利·波特","说明":"配对柜子能开辟相互往来的通路。在斗罗，预铺同调地桩后可把担架送往邻营。限制：柜门不可被锁死。","原始说明":"配对柜子能开辟相互往来的通路。在斗罗，预铺同调地桩后可把担架送往邻营。","限制":"柜门不可被锁死。","落点":"行囊","强度段":[3,4,5]},{"名称":"老魔杖（认主试杖）","品阶":"金","出处":"哈利·波特","说明":"死亡圣器之一，效能取决于归属。在斗罗，可在认主后提高细小魂咒的稳定性。限制：亲和不等于修为。","原始说明":"死亡圣器之一，效能取决于归属。在斗罗，可在认主后提高细小魂咒的稳定性。","限制":"亲和不等于修为。","落点":"行囊","强度段":[3,4,5]},{"名称":"气之戒·维雅","品阶":"金","出处":"魔戒","说明":"埃尔隆德所持的精灵三戒之一。在斗罗，可久守疗魂阵并延缓藏书库的腐朽。限制：守域范围随献力改变。","原始说明":"埃尔隆德所持的精灵三戒之一。在斗罗，可久守疗魂阵并延缓藏书库的腐朽。","限制":"守域范围随献力改变。","落点":"行囊","强度段":[3,4,5]},{"名称":"火之戒·纳雅","品阶":"金","出处":"魔戒","说明":"甘道夫所持的火戒能鼓舞心志。在斗罗，使尚愿守线的一队人在疲惫中恢复斗志。限制：不能强加忠诚。","原始说明":"甘道夫所持的火戒能鼓舞心志。在斗罗，使尚愿守线的一队人在疲惫中恢复斗志。","限制":"不能强加忠诚。","落点":"行囊","强度段":[3,4,5]},{"名称":"束缚中指链","品阶":"金","出处":"猎人","说明":"酷拉皮卡以誓约换对特定敌人的拘束。在斗罗，只能绑经立契认定的一类同阶邪魂。限制：误绑会反伤自身。","原始说明":"酷拉皮卡以誓约换对特定敌人的拘束。在斗罗，只能绑经立契认定的一类同阶邪魂。","限制":"误绑会反伤自身。","落点":"功法","强度段":[3,4,5]},{"名称":"盗贼的极意（书页）","品阶":"金","出处":"猎人","说明":"库洛洛用书借取他人念能力。在斗罗，经同意记录一招可承载的魂技手法。限制：须借册翻到该页。","原始说明":"库洛洛用书借取他人念能力。在斗罗，经同意记录一招可承载的魂技手法。","限制":"须借册翻到该页。","落点":"功法","强度段":[3,4,5]},{"名称":"上帝的共犯","品阶":"金","出处":"猎人","说明":"在特定条件下可分享隐匿。在斗罗，可与主动牵手的伤员共同隐去外放魂息。限制：同阶封顶，需满足相性。","原始说明":"在特定条件下可分享隐匿。在斗罗，可与主动牵手的伤员共同隐去外放魂息。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"火之神神乐","品阶":"金","出处":"鬼灭之刃","说明":"炭治郎家传舞式与日呼相连。在斗罗，踏完整节拍可在短时内维持抗阴金焰。限制：同阶封顶，需满足相性。","原始说明":"炭治郎家传舞式与日呼相连。在斗罗，踏完整节拍可在短时内维持抗阴金焰。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"六道忍具·红葫芦","品阶":"金","出处":"火影忍者","说明":"与晃金绳等配合收录言灵。在斗罗，同阶目标响应用语后可保存一段魂声供辨认。限制：同阶封顶，需满足相性。","原始说明":"与晃金绳等配合收录言灵。在斗罗，同阶目标响应用语后可保存一段魂声供辨认。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"飞雷神之术","品阶":"金","出处":"火影忍者","说明":"凭术式标记越距转移。在斗罗，在本地图已确认的魂印间救援一名队友。限制：同阶封顶，需满足相性。","原始说明":"凭术式标记越距转移。在斗罗，在本地图已确认的魂印间救援一名队友。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"木遁·树界降诞","品阶":"金","出处":"火影忍者","说明":"大量树木在区域生长并受控。在斗罗，让天然根群快速在已有裂坡固定松土。限制：同阶封顶，需满足相性。","原始说明":"大量树木在区域生长并受控。在斗罗，让天然根群快速在已有裂坡固定松土。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"白眼","品阶":"金","出处":"火影忍者","说明":"近全方位观察并见查克拉经络。在斗罗，洞察自己周围同层次目标的魂流分布。限制：同阶封顶，需满足相性。","原始说明":"近全方位观察并见查克拉经络。在斗罗，洞察自己周围同层次目标的魂流分布。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"神威（短时虚化）","品阶":"金","出处":"火影忍者","说明":"万花筒能力借异空间虚化或转移。在斗罗，退入自备魂隙避开一轮凝滞撞击。限制：同阶封顶，需满足相性。","原始说明":"万花筒能力借异空间虚化或转移。在斗罗，退入自备魂隙避开一轮凝滞撞击。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"肉球果实（弹力印）","品阶":"金","出处":"航海王","说明":"可将碰到的东西弹开。在斗罗，可推离周遭的一股贴身冲撞并移到缓冲面。限制：同阶封顶，需满足相性。","原始说明":"可将碰到的东西弹开。在斗罗，可推离周遭的一股贴身冲撞并移到缓冲面。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"手术果实（ROOM）","品阶":"金","出处":"航海王","说明":"在能力范围可分离及交换目标。在斗罗，只调整阵内两件未认主的等重散件。限制：同阶封顶，需满足相性。","原始说明":"在能力范围可分离及交换目标。在斗罗，只调整阵内两件未认主的等重散件。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"始解·千本樱","品阶":"金","出处":"死神","说明":"刀刃散成无数微小刃片。在斗罗，以光刃覆盖弯曲前进的近路。限制：风能吹散未控住的刃。","原始说明":"刀刃散成无数微小刃片。在斗罗，以光刃覆盖弯曲前进的近路。","限制":"风能吹散未控住的刃。","落点":"功法","强度段":[3,4,5]},{"名称":"始解·冰轮丸","品阶":"金","出处":"死神","说明":"寒气能化冰龙。在斗罗，冻结一段流入魂导仓的潮水。限制：留住冰止的安全距离。","原始说明":"寒气能化冰龙。在斗罗，冻结一段流入魂导仓的潮水。","限制":"留住冰止的安全距离。","落点":"功法","强度段":[3,4,5]},{"名称":"始解·神枪","品阶":"金","出处":"死神","说明":"刀刃可以突然伸长。在斗罗，拉远牵引器的魂线斩口而不越阶。限制：同阶封顶，需满足相性。","原始说明":"刀刃可以突然伸长。在斗罗，拉远牵引器的魂线斩口而不越阶。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"不可视之手","品阶":"金","出处":"从零开始的异世界生活","说明":"怠惰权能可显化不可见手臂。在斗罗，以细密魂线同时支住两处石梁。限制：介质越重耗魂越多。","原始说明":"怠惰权能可显化不可见手臂。在斗罗，以细密魂线同时支住两处石梁。","限制":"介质越重耗魂越多。","落点":"功法","强度段":[3,4,5]},{"名称":"空间移动","品阶":"金","出处":"关于我转生变成史莱姆这档事","说明":"以空间干涉进行移动。在斗罗，在同一部见过的相邻阵点之间换位。限制：同阶封顶，需满足相性。","原始说明":"以空间干涉进行移动。在斗罗，在同一部见过的相邻阵点之间换位。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"爆裂魔法","品阶":"金","出处":"为美好的世界献上祝福！","说明":"惠惠以巨大耗魔发动一击。在斗罗，准备就绪后可炸开同阶坚城的一段外壳。限制：施术后力竭。","原始说明":"惠惠以巨大耗魔发动一击。在斗罗，准备就绪后可炸开同阶坚城的一段外壳。","限制":"施术后力竭。","落点":"功法","强度段":[3,4,5]},{"名称":"神水黑洞球","品阶":"金","出处":"神之塔","说明":"非正规者使用的神水高阶控制。在斗罗，聚出小型反流点带走单线魂术。限制：同阶封顶，需满足相性。","原始说明":"非正规者使用的神水高阶控制。在斗罗，聚出小型反流点带走单线魂术。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"恶魔王的匕首（双刃）","品阶":"金","出处":"我独自升级","说明":"巴兰相关套刃具有雷电主题。在斗罗，双刃同接端子可不断分导积雷。限制：同阶封顶，需满足相性。","原始说明":"巴兰相关套刃具有雷电主题。在斗罗，双刃同接端子可不断分导积雷。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"影子交换","品阶":"金","出处":"我独自升级","说明":"能与远处自己的影兵换位。在斗罗，经确认后只能替换一个同域魂影。限制：同阶封顶，需满足相性。","原始说明":"能与远处自己的影兵换位。在斗罗，经确认后只能替换一个同域魂影。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"秘石（风贤者）","品阶":"金","出处":"塞尔达传说 王国之泪","说明":"秘石会放大持有者固有力量。在斗罗，借石建立可控风脉让多片帆协同。限制：不吞服。","原始说明":"秘石会放大持有者固有力量。在斗罗，借石建立可控风脉让多片帆协同。","限制":"不吞服。","落点":"行囊","强度段":[3,4,5]},{"名称":"英杰米法的祈福","品阶":"金","出处":"塞尔达传说 旷野之息","说明":"濒死时由祈福恢复生命。在斗罗，能让尚未魂散的治疗者保留一次自救机会。限制：同阶封顶，需满足相性。","原始说明":"濒死时由祈福恢复生命。在斗罗，能让尚未魂散的治疗者保留一次自救机会。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"天界壳","品阶":"金","出处":"泰拉瑞亚","说明":"强化属性并在夜间水中有形态效果。在斗罗，遇水化短蹼，月下增强步态稳定。限制：形态离水离月会恢复。","原始说明":"强化属性并在夜间水中有形态效果。在斗罗，遇水化短蹼，月下增强步态稳定。","限制":"形态离水离月会恢复。","落点":"行囊","强度段":[3,4,5]},{"名称":"机械矿车（魂轨适配）","品阶":"金","出处":"泰拉瑞亚","说明":"驱动矿车快速移动并防御。在斗罗，在同调轨道上接应撤退人群。限制：同阶封顶，需满足相性。","原始说明":"驱动矿车快速移动并防御。在斗罗，在同调轨道上接应撤退人群。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"嗜血","品阶":"金","出处":"魔兽世界","说明":"萨满短时加速群体施法和攻击。在斗罗，使预演过的全队接力魂技快速衔接。限制：结束后须缓冲。","原始说明":"萨满短时加速群体施法和攻击。在斗罗，使预演过的全队接力魂技快速衔接。","限制":"结束后须缓冲。","落点":"功法","强度段":[3,4,5]},{"名称":"反魔法护罩（死亡骑士）","品阶":"金","出处":"魔兽世界","说明":"吸收魔法伤害并可获取符能。在斗罗，护住自身短时通过魂力冲刷区并收集一缕余能。限制：同阶封顶，需满足相性。","原始说明":"吸收魔法伤害并可获取符能。在斗罗，护住自身短时通过魂力冲刷区并收集一缕余能。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"净善摄受明论","品阶":"金","出处":"原神","说明":"纳西妲框选敌人施印并联结。在斗罗，使植系魂探在可见多阵脚间传递标记。限制：同阶封顶，需满足相性。","原始说明":"纳西妲框选敌人施印并联结。在斗罗，使植系魂探在可见多阵脚间传递标记。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"最恶法·鲸吞噬灭","品阶":"金","出处":"原神","说明":"那维莱特以水瀑与水滴驱动强攻。在斗罗，稳定本有水源的高压冲流并择点消势。限制：同阶封顶，需满足相性。","原始说明":"那维莱特以水瀑与水滴驱动强攻。在斗罗，稳定本有水源的高压冲流并择点消势。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"七域舞步（丰穰化）","品阶":"金","出处":"原神","说明":"妮露赋予特殊绽放产物。在斗罗，四人自愿供力可让试育水草催生拦截花团。限制：同阶封顶，需满足相性。","原始说明":"妮露赋予特殊绽放产物。在斗罗，四人自愿供力可让试育水草催生拦截花团。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"让世界热闹起来","品阶":"金","出处":"原神","说明":"芙宁娜以舞台气氛积累增益。在斗罗，依据同意者自身气血波动协调治疗节奏。限制：同阶封顶，需满足相性。","原始说明":"芙宁娜以舞台气氛积累增益。在斗罗，依据同意者自身气血波动协调治疗节奏。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"卜者趋吉避凶","品阶":"金","出处":"崩坏：星穹铁道","说明":"符玄终结技攻击并可重置自身求生机会。在斗罗，在预设的同阶阵域中回收一次急救魂力。限制：同阶封顶，需满足相性。","原始说明":"符玄终结技攻击并可重置自身求生机会。在斗罗，在预设的同阶阵域中回收一次急救魂力。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"贯颐射月","品阶":"金","出处":"崩坏：星穹铁道","说明":"丹恒·饮月的高阶强化普攻可连续冲击多目标。在斗罗可把预蓄水魂分成数段推进。限制：后段消耗更大。","原始说明":"丹恒·饮月的高阶强化普攻可连续冲击多目标。在斗罗可把预蓄水魂分成数段推进。","限制":"后段消耗更大。","落点":"功法","强度段":[3,4,5]},{"名称":"燕返","品阶":"金","出处":"Fate/stay night","说明":"一式从三条角度同时斩到。在斗罗，魂师须先练准三线，可在近身斩断三条束绳。限制：同阶封顶，需满足相性。","原始说明":"一式从三条角度同时斩到。在斗罗，魂师须先练准三线，可在近身斩断三条束绳。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"调和命运","品阶":"金","出处":"英雄联盟","说明":"巴德使一定范围内目标暂入凝滞。在斗罗，把刚冲破阵面的敌我器具一起静置片刻。限制：同阶封顶，需满足相性。","原始说明":"巴德使一定范围内目标暂入凝滞。在斗罗，把刚冲破阵面的敌我器具一起静置片刻。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"星界游神·神奇旅程","品阶":"金","出处":"英雄联盟","说明":"巴德可开辟穿过墙体的单向路。在斗罗，让救援队依次穿过已查明的短魂岩层。限制：同阶封顶，需满足相性。","原始说明":"巴德可开辟穿过墙体的单向路。在斗罗，让救援队依次穿过已查明的短魂岩层。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"刷新球","品阶":"金","出处":"Dota 2","说明":"重置大部分技能及物品冷却。在斗罗，以预存魂力提前再启一件可承载魂器。限制：只返一次且仍扣实际魂力。","原始说明":"重置大部分技能及物品冷却。在斗罗，以预存魂力提前再启一件可承载魂器。","限制":"只返一次且仍扣实际魂力。","落点":"行囊","强度段":[3,4,5]},{"名称":"邪恶镰刀","品阶":"金","出处":"Dota 2","说明":"把目标短时变形为小动物。在斗罗，压缩同阶空壳机关的活动形态便于封存。限制：同阶封顶，需满足相性。","原始说明":"把目标短时变形为小动物。在斗罗，压缩同阶空壳机关的活动形态便于封存。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"末日风暴","品阶":"金","出处":"地下城与勇士","说明":"柔道家聚住目标并旋转摔落。在斗罗，以重心带动多具相邻失灵傀儡离开阵心。限制：同阶封顶，需满足相性。","原始说明":"柔道家聚住目标并旋转摔落。在斗罗，以重心带动多具相邻失灵傀儡离开阵心。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"千莲怒放","品阶":"金","出处":"地下城与勇士","说明":"布下念气花后引发爆动。在斗罗，预种成圈以便同时摧毁圈外飞来的无主魂丝。限制：同阶封顶，需满足相性。","原始说明":"布下念气花后引发爆动。在斗罗，预种成圈以便同时摧毁圈外飞来的无主魂丝。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"北冥神功","品阶":"金","出处":"天龙八部","说明":"吸取对手内力化入己身。在斗罗，可回收同阶废阵的散魂。限制：不得抽取活人修为。","原始说明":"吸取对手内力化入己身。在斗罗，可回收同阶废阵的散魂。","限制":"不得抽取活人修为。","落点":"功法","强度段":[3,4,5]},{"名称":"紫金钵盂","品阶":"金","出处":"白蛇传","说明":"法海可用钵收妖镇压。在斗罗，守阵时收束一只离体的同阶恶灵。限制：同阶封顶，需满足相性。","原始说明":"法海可用钵收妖镇压。在斗罗，守阵时收束一只离体的同阶恶灵。","限制":"同阶封顶，需满足相性。","落点":"行囊","强度段":[3,4,5]},{"名称":"连锁闪电","品阶":"金","出处":"英雄无敌III","说明":"雷电从首个目标跳向数个邻近者。在斗罗，可在数座绝缘测试台之间测试回流次序。限制：同阶封顶，需满足相性。","原始说明":"雷电从首个目标跳向数个邻近者。在斗罗，可在数座绝缘测试台之间测试回流次序。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"时空之门","品阶":"金","出处":"英雄无敌III","说明":"可将英雄传回城镇。在斗罗，从同部已许可阵盘回到熟悉据点。限制：同阶封顶，需满足相性。","原始说明":"可将英雄传回城镇。在斗罗，从同部已许可阵盘回到熟悉据点。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"信念灵气","品阶":"金","出处":"暗黑破坏神II","说明":"降低近处敌人防御和元素抗性。在斗罗，锁定同阶失控甲面逐点削弱其术防。限制：同阶封顶，需满足相性。","原始说明":"降低近处敌人防御和元素抗性。在斗罗，锁定同阶失控甲面逐点削弱其术防。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"梦之钉","品阶":"金","出处":"空洞骑士","说明":"可读取心念并接触梦境。在斗罗，经同意入伤员的浅梦梳理魂识线索。限制：同阶封顶，需满足相性。","原始说明":"可读取心念并接触梦境。在斗罗，经同意入伤员的浅梦梳理魂识线索。","限制":"同阶封顶，需满足相性。","落点":"功法","强度段":[3,4,5]},{"名称":"三角力量（勇气印）","品阶":"彩","出处":"塞尔达传说","说明":"勇气之三角寄于被选中的勇者。在斗罗印记随心志成长，遭遇精神压迫时可守住武魂真意。限制：单印不能许愿。","原始说明":"勇气之三角寄于被选中的勇者。在斗罗印记随心志成长，遭遇精神压迫时可守住武魂真意。","限制":"单印不能许愿。","落点":"天赋能力","强度段":[1,2,3,4,5]},{"名称":"太极图（定界投影）","品阶":"彩","出处":"封神演义","说明":"太上老君的太极图能化金桥。在斗罗可于破碎领域间短暂架桥，引同伴越过空间裂隙。限制：仅连同位面可见的两端。","原始说明":"太上老君的太极图能化金桥。在斗罗可于破碎领域间短暂架桥，引同伴越过空间裂隙。","限制":"仅连同位面可见的两端。","落点":"行囊","强度段":[4,5]},{"名称":"时间宝石（封印投影）","品阶":"彩","出处":"奇异博士","说明":"时间宝石能逆转时间。在斗罗可让一件损毁的无生命魂导器返回损毁前的形态。限制：单次生效且不能复制材料。","原始说明":"时间宝石能逆转时间。在斗罗可让一件损毁的无生命魂导器返回损毁前的形态。","限制":"单次生效且不能复制材料。","落点":"行囊","强度段":[4,5]},{"名称":"影子提取（传承印）","品阶":"彩","出处":"我独自升级","说明":"暗影君主能从死者身上提取影兵。在斗罗可与新亡魂兽留下的影痕结契，使其担任斥候。限制：初期仅一影且不另产魂环。","原始说明":"暗影君主能从死者身上提取影兵。在斗罗可与新亡魂兽留下的影痕结契，使其担任斥候。","限制":"初期仅一影且不另产魂环。","落点":"天赋能力","强度段":[2,3,4,5]},{"名称":"女神竖琴","品阶":"彩","出处":"塞尔达传说 御天之剑","说明":"女神竖琴配合圣歌可开启试炼。在斗罗弹对乐句可引出与自身武魂相应的心境试炼。限制：通过只获感悟不授神位。","原始说明":"女神竖琴配合圣歌可开启试炼。在斗罗弹对乐句可引出与自身武魂相应的心境试炼。","限制":"通过只获感悟不授神位。","落点":"行囊","强度段":[3,4,5]},{"名称":"祈愿术卷轴","品阶":"彩","出处":"龙与地下城","说明":"祈愿术可仿效其他法术。在斗罗能重现一个亲眼见过且境界可承载的辅助魂技，救一次急。限制：一次生效不能许愿再次获得此卷。","原始说明":"祈愿术可仿效其他法术。在斗罗能重现一个亲眼见过且境界可承载的辅助魂技，救一次急。","限制":"一次生效不能许愿再次获得此卷。","落点":"行囊","强度段":[4,5]},{"名称":"昆仑镜（时隙残照）","品阶":"彩","出处":"轩辕剑叁外传·天之痕","说明":"昆仑镜能穿梭时空。在斗罗只能映回一处旧战场的残景，供后人追索失传阵眼。限制：不可进入残景或改写往事。","原始说明":"昆仑镜能穿梭时空。在斗罗只能映回一处旧战场的残景，供后人追索失传阵眼。","限制":"不可进入残景或改写往事。","落点":"行囊","强度段":[3,4,5]},{"名称":"第四面墙（精神屏障）","品阶":"彩","出处":"全知读者视角","说明":"第四面墙可隔开读者与眼前故事。在斗罗遭精神入侵时，可将侵入的记忆辨作外来叙述。限制：护识强度随宿主成长。","原始说明":"第四面墙可隔开读者与眼前故事。在斗罗遭精神入侵时，可将侵入的记忆辨作外来叙述。","限制":"护识强度随宿主成长。","落点":"天赋能力","强度段":[1,2,3,4,5]},{"名称":"人参果","品阶":"彩","出处":"西游记","说明":"五庄观仙果以延寿闻名。在斗罗，可缓解血脉衰老，给濒临极限的长辈多一段疗养时间。限制：一生仅首果有效。","原始说明":"五庄观仙果以延寿闻名。在斗罗，可缓解血脉衰老，给濒临极限的长辈多一段疗养时间。","限制":"一生仅首果有效。","落点":"行囊","强度段":[4,5]},{"名称":"九转金丹","品阶":"彩","出处":"西游记","说明":"太上老君所炼高等仙丹。在斗罗，助修士重塑被反噬破坏的气海并留住原有魂环。限制：康复尚需闭关。","原始说明":"太上老君所炼高等仙丹。在斗罗，助修士重塑被反噬破坏的气海并留住原有魂环。","限制":"康复尚需闭关。","落点":"行囊","强度段":[4,5]},{"名称":"盘古幡（裂阵幡影）","品阶":"彩","出处":"封神演义","说明":"元始天尊所执重宝。在斗罗，可在崩解中的高阶魂阵切开一道定向缺口。限制：耗尽投影后消散。","原始说明":"元始天尊所执重宝。在斗罗，可在崩解中的高阶魂阵切开一道定向缺口。","限制":"耗尽投影后消散。","落点":"行囊","强度段":[4,5]},{"名称":"诛仙四剑阵图","品阶":"彩","出处":"封神演义","说明":"通天教主以图统摄四剑。在斗罗，须四方同伴各镇一角，方能合力切散同阶护城阵。限制：掉一角则阵势先破。","原始说明":"通天教主以图统摄四剑。在斗罗，须四方同伴各镇一角，方能合力切散同阶护城阵。","限制":"掉一角则阵势先破。","落点":"行囊","强度段":[4,5]},{"名称":"圣灵珠","品阶":"彩","出处":"仙剑奇侠传","说明":"女娲族传承宝珠。在斗罗，可把数条失衡的元素地脉导回轮转。限制：仅在传承阵眼内起效。","原始说明":"女娲族传承宝珠。在斗罗，可把数条失衡的元素地脉导回轮转。","限制":"仅在传承阵眼内起效。","落点":"行囊","强度段":[4,5]},{"名称":"女娲石（补隙石）","品阶":"彩","出处":"轩辕剑叁外传·天之痕","说明":"补天遗石可修补界壁。在斗罗，填补一处不断漏魂的阵壁裂点。限制：不能补整个破碎位面。","原始说明":"补天遗石可修补界壁。在斗罗，填补一处不断漏魂的阵壁裂点。","限制":"不能补整个破碎位面。","落点":"行囊","强度段":[4,5]},{"名称":"昊天塔（纳灵层）","品阶":"彩","出处":"轩辕剑叁外传·天之痕","说明":"上古塔可收伏妖魔。在斗罗，可在空塔层截住一具离体的邪魂。限制：一次只关一魂。","原始说明":"上古塔可收伏妖魔。在斗罗，可在空塔层截住一具离体的邪魂。","限制":"一次只关一魂。","落点":"行囊","强度段":[4,5]},{"名称":"无始钟（回响）","品阶":"彩","出处":"遮天","说明":"无始大帝持有的钟形帝兵。在斗罗，钟声可重整一次已断裂的护城阵节拍。限制：修复后回响消散。","原始说明":"无始大帝持有的钟形帝兵。在斗罗，钟声可重整一次已断裂的护城阵节拍。","限制":"修复后回响消散。","落点":"行囊","强度段":[4,5]},{"名称":"阿罗德斯（问镜投影）","品阶":"彩","出处":"诡秘之主","说明":"问答魔镜能显示难以得知的情报。在斗罗，能以实话换取同位面眼下的一条可核验线索。限制：拒绝回答便熄镜。","原始说明":"问答魔镜能显示难以得知的情报。在斗罗，能以实话换取同位面眼下的一条可核验线索。","限制":"拒绝回答便熄镜。","落点":"行囊","强度段":[4,5]},{"名称":"永恒与创造之神印王座（试炼纹）","品阶":"彩","出处":"神印王座","说明":"龙皓晨获得该王座认可。在斗罗，开启一次检验守护意志的魂境试炼。限制：通过仅获守护感悟。","原始说明":"龙皓晨获得该王座认可。在斗罗，开启一次检验守护意志的魂境试炼。","限制":"通过仅获守护感悟。","落点":"行囊","强度段":[4,5]},{"名称":"鸿蒙灵气（丝缕）","品阶":"彩","出处":"星辰变","说明":"鸿蒙空间的本源之气可用于造物。在斗罗，能作为一件高阶随身魂器的成形引子。限制：不会生成独立世界。","原始说明":"鸿蒙空间的本源之气可用于造物。在斗罗，能作为一件高阶随身魂器的成形引子。","限制":"不会生成独立世界。","落点":"行囊","强度段":[4,5]},{"名称":"完全律法的修复卢恩","品阶":"彩","出处":"艾尔登法环","说明":"金面具留下能修补艾尔登法环的律法。在斗罗，可补正一条已查明的护城阵互斥指令。限制：不改变世界规则。","原始说明":"金面具留下能修补艾尔登法环的律法。在斗罗，可补正一条已查明的护城阵互斥指令。","限制":"不改变世界规则。","落点":"行囊","强度段":[4,5]},{"名称":"本迪意志","品阶":"彩","出处":"上古卷轴V","说明":"龙吼可使巨龙听从意志。在斗罗，可和愿意停战的龙类魂兽建立临时共鸣。限制：不可强制认主。","原始说明":"龙吼可使巨龙听从意志。在斗罗，可和愿意停战的龙类魂兽建立临时共鸣。","限制":"不可强制认主。","落点":"功法","强度段":[4,5]},{"名称":"阳光滋润","品阶":"彩","出处":"黑暗之魂","说明":"以阳光持续治愈附近同伴。在斗罗，守阵时让多名伤员或断供阵角缓慢回稳。限制：需有可用光源。","原始说明":"以阳光持续治愈附近同伴。在斗罗，守阵时让多名伤员或断供阵角缓慢回稳。","限制":"需有可用光源。","落点":"功法","强度段":[4,5]},{"名称":"制裁光砾","品阶":"彩","出处":"宝可梦","说明":"阿尔宙斯的招式随石板改变属性。在斗罗，按已参透的属性重组一束同阶魂光。限制：换属性须从头蓄力。","原始说明":"阿尔宙斯的招式随石板改变属性。在斗罗，按已参透的属性重组一束同阶魂光。","限制":"换属性须从头蓄力。","落点":"功法","强度段":[4,5]},{"名称":"大地掌控","品阶":"彩","出处":"宝可梦","说明":"哲尔尼亚斯先集力再大幅强化自身。在斗罗，借地脉稳定神识与魂力共振。限制：中途移位即散。","原始说明":"哲尔尼亚斯先集力再大幅强化自身。在斗罗，借地脉稳定神识与魂力共振。","限制":"中途移位即散。","落点":"功法","强度段":[4,5]},{"名称":"死亡之翼","品阶":"彩","出处":"宝可梦","说明":"伊裴尔塔尔攻击时汲取大量活力。在斗罗，把失控魂阵逸出的生命余波导给伤员。限制：不能索取活人气血。","原始说明":"伊裴尔塔尔攻击时汲取大量活力。在斗罗，把失控魂阵逸出的生命余波导给伤员。","限制":"不能索取活人气血。","落点":"功法","强度段":[4,5]},{"名称":"星界投影","品阶":"彩","出处":"龙与地下城","说明":"意识可投向星界活动。在斗罗，数位同伴共享一场星路观测。限制：真身须有人守护。","原始说明":"意识可投向星界活动。在斗罗，数位同伴共享一场星路观测。","限制":"真身须有人守护。","落点":"功法","强度段":[4,5]},{"名称":"时间停止","品阶":"彩","出处":"龙与地下城","说明":"施术者得以在别人近似静止时行动。在斗罗，只在自身魂域内连做数个细小调试动作。限制：干涉外物即解。","原始说明":"施术者得以在别人近似静止时行动。在斗罗，只在自身魂域内连做数个细小调试动作。","限制":"干涉外物即解。","落点":"功法","强度段":[4,5]},{"名称":"群体医疗术","品阶":"彩","出处":"龙与地下城","说明":"为多人分配大量治疗。在斗罗，守同阶救治阵时平衡数位危急伤者的气血。限制：各自仍需后续护理。","原始说明":"为多人分配大量治疗。在斗罗，守同阶救治阵时平衡数位危急伤者的气血。","限制":"各自仍需后续护理。","落点":"功法","强度段":[4,5]},{"名称":"先见术","品阶":"彩","出处":"龙与地下城","说明":"施术期间具有感应危险的先机。在斗罗，孤身巡守时察觉第一波尚未抵达的魂力冲击。限制：只预警近处危险。","原始说明":"施术期间具有感应危险的先机。在斗罗，孤身巡守时察觉第一波尚未抵达的魂力冲击。","限制":"只预警近处危险。","落点":"功法","强度段":[4,5]},{"名称":"完全变形术","品阶":"彩","出处":"龙与地下城","说明":"改变活物和物体的形态。在斗罗，可把未附魂的建材暂塑成缺失承梁。限制：失去专注后复原。","原始说明":"改变活物和物体的形态。在斗罗，可把未附魂的建材暂塑成缺失承梁。","限制":"失去专注后复原。","落点":"功法","强度段":[4,5]},{"名称":"魔法石（炼金石芯）","品阶":"彩","出处":"哈利·波特","说明":"炼金成果可点金并用于长生药。在斗罗，以薄片催化高阶药浴，促存老化魂路。限制：催化片只能用一次。","原始说明":"炼金成果可点金并用于长生药。在斗罗，以薄片催化高阶药浴，促存老化魂路。","限制":"催化片只能用一次。","落点":"行囊","强度段":[4,5]},{"名称":"时间转换器（封盘）","品阶":"彩","出处":"哈利·波特","说明":"可将使用者送回一段时间。在斗罗，让使用者在旁观魂域复勘近期一次操作。限制：旁观不改史。","原始说明":"可将使用者送回一段时间。在斗罗，让使用者在旁观魂域复勘近期一次操作。","限制":"旁观不改史。","落点":"行囊","强度段":[4,5]},{"名称":"至尊魔戒（封印戒影）","品阶":"彩","出处":"魔戒","说明":"能使佩戴者隐形并诱惑其心。在斗罗，让穿戴者短时避开凡目追迹。限制：久戴招来邪魂反盯。","原始说明":"能使佩戴者隐形并诱惑其心。在斗罗，让穿戴者短时避开凡目追迹。","限制":"久戴招来邪魂反盯。","落点":"行囊","强度段":[4,5]},{"名称":"黎明之星（拉曼都的火莓）","品阶":"彩","出处":"纳尼亚传奇","说明":"休憩星辰吃火莓重新年轻。在斗罗，可温养寿将尽却还在坚守的神灵气息。限制：不可无限续食。","原始说明":"休憩星辰吃火莓重新年轻。在斗罗，可温养寿将尽却还在坚守的神灵气息。","限制":"不可无限续食。","落点":"行囊","强度段":[4,5]},{"名称":"鬼杀队斑纹（封纹）","品阶":"彩","出处":"鬼灭之刃","说明":"斑纹可带来战力提升并伴风险。在斗罗，当寒魄逆流时以一时气血换稳魂路。限制：剧烈透支须休息。","原始说明":"斑纹可带来战力提升并伴风险。在斗罗，当寒魄逆流时以一时气血换稳魂路。","限制":"剧烈透支须休息。","落点":"功法","强度段":[4,5]},{"名称":"创造再生·百豪之术","品阶":"彩","出处":"火影忍者","说明":"长期蓄积查克拉以高速再生。在斗罗，魂力积满后短时维持多处损伤的愈合。限制：不能长出新魂骨。","原始说明":"长期蓄积查克拉以高速再生。在斗罗，魂力积满后短时维持多处损伤的愈合。","限制":"不能长出新魂骨。","落点":"功法","强度段":[4,5]},{"名称":"君主领域（影阵）","品阶":"彩","出处":"我独自升级","说明":"暗影君主能在领域增强影兵。在斗罗，在既有阵地提高同契魂影的战术配合。限制：按当前部与等效等级封顶。","原始说明":"暗影君主能在领域增强影兵。在斗罗，在既有阵地提高同契魂影的战术配合。","限制":"按当前部与等效等级封顶。","落点":"功法","强度段":[4,5]},{"名称":"天顶剑（映剑阵）","品阶":"彩","出处":"泰拉瑞亚","说明":"挥动时多种剑形绕人攻击。在斗罗，用已有配剑形迹协守一座同阶阵门。限制：按当前部与等效等级封顶。","原始说明":"挥动时多种剑形绕人攻击。在斗罗，用已有配剑形迹协守一座同阶阵门。","限制":"按当前部与等效等级封顶。","落点":"行囊","强度段":[4,5]},{"名称":"灵魂链接图腾（合阵图）","品阶":"彩","出处":"魔兽世界","说明":"使友方分担危险并重平分血量。在斗罗，让事先同意的队友平分救护所需气血。限制：超出承受上限者不连线。","原始说明":"使友方分担危险并重平分血量。在斗罗，让事先同意的队友平分救护所需气血。","限制":"超出承受上限者不连线。","落点":"功法","强度段":[4,5]},{"名称":"奥义·梦想真说（刹那刀痕）","品阶":"彩","出处":"原神","说明":"雷电将军拔刀展开高强度雷击。在斗罗，集合已蓄的雷魂力斩断同阶阵中一条主索。限制：须留停刀位置。","原始说明":"雷电将军拔刀展开高强度雷击。在斗罗，集合已蓄的雷魂力斩断同阶阵中一条主索。","限制":"须留停刀位置。","落点":"功法","强度段":[4,5]},{"名称":"神君借形","品阶":"彩","出处":"崩坏：星穹铁道","说明":"景元召神君在战中接续出手。在斗罗，同阶军阵每次齐发可在身后积一段延迟反击。限制：按当前部与等效等级封顶。","原始说明":"景元召神君在战中接续出手。在斗罗，同阶军阵每次齐发可在身后积一段延迟反击。","限制":"按当前部与等效等级封顶。","落点":"功法","强度段":[4,5]},{"名称":"夕·此地之外","品阶":"彩","出处":"明日方舟","说明":"夕以画召小自在阻挡敌人。在斗罗，笔迹可在画面上分段显化几处挡路魂体。限制：离纸太远即散。","原始说明":"夕以画召小自在阻挡敌人。在斗罗，笔迹可在画面上分段显化几处挡路魂体。","限制":"离纸太远即散。","落点":"功法","强度段":[4,5]},{"名称":"反转黄金化的魔法","品阶":"彩","出处":"葬送的芙莉莲","说明":"芙莉莲解析黄金化后找到逆转法。在斗罗，在查得固定邪术规律后逆转一小块已被固化的魂阵。限制：须长期观察。","原始说明":"芙莉莲解析黄金化后找到逆转法。在斗罗，在查得固定邪术规律后逆转一小块已被固化的魂阵。","限制":"须长期观察。","落点":"功法","强度段":[4,5]},{"名称":"不朽之守护","品阶":"彩","出处":"Dota 2","说明":"持有者死亡后可以复生一次。在斗罗，关键伤发时保住尚存的魂识供救治。限制：一经耗尽消散。","原始说明":"持有者死亡后可以复生一次。在斗罗，关键伤发时保住尚存的魂识供救治。","限制":"一经耗尽消散。","落点":"行囊","强度段":[4,5]},{"名称":"波动眼（心眼）","品阶":"彩","出处":"地下城与勇士","说明":"阿修罗展开特殊波动感知与攻击方式。在斗罗，闭眼入境后可辨周身来势并短时从弱面还手。限制：按当前部与等效等级封顶。","原始说明":"阿修罗展开特殊波动感知与攻击方式。在斗罗，闭眼入境后可辨周身来势并短时从弱面还手。","限制":"按当前部与等效等级封顶。","落点":"功法","强度段":[4,5]},{"名称":"远岸闭门术","品阶":"彩","出处":"地海传奇","说明":"格得在干涸国度封闭生死界隙。在斗罗，以漫长工序合上已有裂口。限制：只合一处且耗费多年积蓄。","原始说明":"格得在干涸国度封闭生死界隙。在斗罗，以漫长工序合上已有裂口。","限制":"只合一处且耗费多年积蓄。","落点":"功法","强度段":[4,5]},{"名称":"燃天金（微粒）","品阶":"彩","出处":"迷雾之子","说明":"感知短瞬未来动作。在斗罗，只在同阶近身博弈中预判眼前一招。限制：一次只够一粒。","原始说明":"感知短瞬未来动作。在斗罗，只在同阶近身博弈中预判眼前一招。","限制":"一次只够一粒。","落点":"功法","强度段":[4,5]},{"名称":"能量御术（自观试炼）","品阶":"彩","出处":"阿凡达：最后的气宗","说明":"安昂能触及生命能量并影响御术。在斗罗，自愿者可在魂境重整一次失调的武魂运转。限制：不能剥夺他人武魂。","原始说明":"安昂能触及生命能量并影响御术。在斗罗，自愿者可在魂境重整一次失调的武魂运转。","限制":"不能剥夺他人武魂。","落点":"功法","强度段":[4,5]},{"名称":"末日审判","品阶":"彩","出处":"英雄无敌III","说明":"覆盖交战双方的全场火焰法术。在斗罗，只在无人场布设逐点熄灭的清场火阵。限制：有活物时不得启用。","原始说明":"覆盖交战双方的全场火焰法术。在斗罗，只在无人场布设逐点熄灭的清场火阵。","限制":"有活物时不得启用。","落点":"功法","强度段":[4,5]},{"名称":"复生（借骸影）","品阶":"彩","出处":"暗黑破坏神II","说明":"借怪物尸骸短时召回战助。在斗罗，以废弃兽骨作一具护阵魂影。限制：不能索回亡魂。","原始说明":"借怪物尸骸短时召回战助。在斗罗，以废弃兽骨作一具护阵魂影。","限制":"不能索回亡魂。","落点":"功法","强度段":[4,5]},{"名称":"虚空之心","品阶":"彩","出处":"空洞骑士","说明":"与虚空力量及亲和相关。在斗罗，能让自己的影魂在阵中协同不互扰。限制：不能招来凭空的魂灵。","原始说明":"与虚空力量及亲和相关。在斗罗，能让自己的影魂在阵中协同不互扰。","限制":"不能招来凭空的魂灵。","落点":"行囊","强度段":[4,5]}];
const GF_SHOP_SOUVENIRS = [{"名称":"一根大大大黄瓜","品阶":"彩","出处":"梦小姐大陆","种类":"彩蛋","说明":"梦小姐大陆作者顾清寒彩蛋｜当你拿起这根黄瓜的时候，你脑中会浮现出一个绿色长发、文静可爱的大黄瓜女孩，你会情不自禁地想说「咕咕咕」三个字。","限制":"没有任何实战用处的趣味纪念彩蛋；在万界商店 1 点特价收藏，不占彩阶保底，回收固定退回 1 点。","落点":"行囊","强度段":[1,2,3,4,5],"纪念彩蛋":true,"特价点数":1},{"名称":"一根水菜笔","品阶":"彩","出处":"h一串彩蛋","种类":"彩蛋","说明":"h一串彩蛋｜你拿到这根水彩笔后，会变得和h一串一样又菜又爱水，说不定还能获得拿AI画画的能力哦（这谁不会阿！！！）","限制":"没有任何实战用处的趣味纪念彩蛋；在万界商店 1 点特价收藏，不占彩阶保底，回收固定退回 1 点。","落点":"行囊","强度段":[1,2,3,4,5],"纪念彩蛋":true,"特价点数":1},{"名称":"小琳通手机","品阶":"彩","出处":"咕咕宇宙APP","种类":"彩蛋","说明":"咕咕宇宙app版作者琳琳彩蛋｜你拿到这个小琳通手机，完全没有信号，也没法充电，但是你可以拨通琳琳的终端，压力他赶紧做咕咕宇宙APP。","限制":"没有任何实战用处的趣味纪念彩蛋；在万界商店 1 点特价收藏，不占彩阶保底，回收固定退回 1 点。","落点":"行囊","强度段":[1,2,3,4,5],"纪念彩蛋":true,"特价点数":1}];

/* 金手指 · 外挂变量结构的共用部分（纯函数，不碰宿主；ADR 0008）
 * 每个金手指脚本用 mvu_zod 的 registerMvuSchema 登记一份自己的结构，只管 stat_data.金手指。斗罗ZOD 一个字不改。
 * 原理与 源码/叙事核心/结构.js 完全相同：
 *   - 输出 = 当前变量（命令套上之前那份）＋ 解析过的 金手指
 *   - 金手指.类型 不是本金手指时原样交回，什么都不认领；主线命令、叙事核心命令都不受影响
 *   - 仅在命令确实改了 金手指 时认领，不抢占斗罗ZOD 或叙事核心的命令
 */
const gfIsPlainObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

/** 登记给 registerMvuSchema 的整份结构。gfSchema 是本金手指 stat_data.金手指 的 zod 结构 */
function gfRootSchema(z, gfType, gfSchema, live) {
  return z.any().transform((input) => {
    let now = null;
    try { now = live(); } catch (_) { now = null; }
    const base = gfIsPlainObj(now) ? now : {};
    const g = gfIsPlainObj(input) && gfIsPlainObj(input.金手指) ? input.金手指 : null;
    if (!g || g.类型 !== gfType) return { ...base };
    if (gfIsPlainObj(now) && JSON.stringify(g) === JSON.stringify(now.金手指)) return { ...base };
    const r = gfSchema.safeParse(g);
    return r.success ? { ...base, 金手指: r.data } : { ...base };
  });
}

/** 一轮变量更新结束后的把关：类型不能被改走或删掉；本金手指那一块再整理一遍。
 *  返回 null 表示不用动；否则返回 { value: 新的 金手指, note: 说明 } */
function guardGf(gfType, gfSchema, after, before) {
  const was = gfIsPlainObj(before) && gfIsPlainObj(before.金手指) && before.金手指.类型 === gfType;
  const cur = gfIsPlainObj(after) && gfIsPlainObj(after.金手指) ? after.金手指 : null;
  const is = !!cur && cur.类型 === gfType;
  if (was && !is) {
    return {
      value: JSON.parse(JSON.stringify(before.金手指)),
      note: cur ? `金手指.类型 被改成“${cur.类型}”，已撤回` : '金手指 被删掉，已撤回',
    };
  }
  if (!is) return null;
  const clean = gfDropHoles(cur);
  const r = gfSchema.safeParse(clean);
  if (!r.success) return was ? { value: JSON.parse(JSON.stringify(before.金手指)), note: '金手指 写坏了，已撤回到这一轮之前' } : null;
  return JSON.stringify(r.data) === JSON.stringify(cur) ? null : { value: r.data, note: '' };
}

/** 删除命令被别的结构认领时，lodash 的 unset 会在数组里留下空洞；整理前先去掉 */
function gfDropHoles(x) {
  if (Array.isArray(x)) return x.filter((v) => v !== undefined && v !== null).map(gfDropHoles);
  if (gfIsPlainObj(x)) {
    const o = {};
    for (const [k, v] of Object.entries(x)) if (v !== undefined) o[k] = gfDropHoles(v);
    return o;
  }
  return x;
}

/** 金手指结构的小零件（zod 4） */
function gfKit(z) {
  const pre = (fn, s) => z.preprocess(fn, s);
  const clampN = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const toNum = (v) => (typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v.replace(/[^\d.+-]/gu, '')) : NaN);
  const clipStr = (s, max) => (max && [...s].length > max ? [...s].slice(0, max).join('') : s);
  const int = (def, lo = 0, hi = 99999) => pre((v) => {
    const n = toNum(v);
    return Number.isFinite(n) ? clampN(Math.round(n), lo, hi) : def;
  }, z.number());
  const num = (def, lo = 0, hi = 100, dec = 2) => pre((v) => {
    const n = toNum(v);
    if (!Number.isFinite(n)) return def;
    const f = Math.pow(10, dec);
    return Math.round(clampN(n, lo, hi) * f) / f;
  }, z.number());
  const bool = (def = false) => pre((v) => (v === true || v === 'true' ? true : v === false || v === 'false' ? false : def), z.boolean());
  const str = (def = '', max = 0) => pre((v) => {
    if (v == null || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string()).catch(def);
  const strNull = (def = null, max = 0) => pre((v) => {
    if (v == null || v === '' || typeof v === 'object') return def;
    const s = String(v).trim();
    return s ? clipStr(s, max) : def;
  }, z.string().nullable()).catch(def);
  const pick = (list, def) => pre((v) => (v == null || v === '' ? def : String(v).trim()), z.enum(list)).catch(def);
  const pickNull = (list, def = null) => pre((v) => {
    if (v == null || v === '') return def;
    const s = String(v).trim();
    return list.includes(s) ? s : def;
  }, z.enum(list).nullable()).catch(def);
  /** 尾留列表（AI 用 /- 追加的新项在末尾，超上限保留最新 max 条） */
  const list = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(-max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  /** 头留列表（脚本把最新项插在头部，超上限保留前 max 条，如入账记录、最近出货） */
  const headList = (shape, max) => pre((v) => {
    const a = Array.isArray(v) ? v : gfIsPlainObj(v) ? Object.values(v) : [];
    return a.filter(gfIsPlainObj).slice(0, max);
  }, z.array(typeof shape.parse === 'function' ? shape : z.object(shape)));
  const strList = (max, itemMax = 24) => pre((v) => {
    const a = Array.isArray(v) ? v : [];
    const seen = new Set();
    const out = [];
    for (const x of a) {
      if (x == null || typeof x === 'object') continue;
      const s = clipStr(String(x).trim(), itemMax);
      if (s && !seen.has(s)) { seen.add(s); out.push(s); }
    }
    return out.slice(0, max);
  }, z.array(z.string()));
  const derived = () => pre(() => null, z.any());
  return { pre, int, num, bool, str, strNull, pick, pickNull, list, headList, strList, derived, clipStr };
}

/* 金手指 · 通用逻辑（纯函数，不碰宿主、不碰 DOM）
 * 依赖同一作用域里的：共用/规则.js（dateKey、dayNo、addDays、fmtDate）、共用/气运.js（LUCK_TIERS、luckFits、luckClash、luckIndex）、
 *   共用/金手指.js（GFS、GF_INFO、GF_DROP_TARGETS、GF_REWARD_SOURCES、GF_REWARD_TIERS、GF_TIER_UP、GF_TASK_CATS、GF_TASK_STATES、gfStrengthBand、gfDefaultTone）、
 *   金手指/结构.js（gfIsPlainObj、gfKit）。
 * 负责：
 *   1. 金手指通用字段（类型、口吻、任务、待入账、入账记录）的 zod 结构与组合器 gfBlockSchema
 *   2. 通用每轮更新把关 onUpdatedCommon（保护口吻与入账记录、任务进行中 ≤3 与逾期判已失败、神界/英雄钱包转行囊 B7、已入账挪进入账记录含当轮直标已入账 B5）
 *   3. 奖池掷骰与 10% 改出气运词条（B6 非深蓝过滤面板、B7 神界/英雄钱包转行囊、B8 气运落点跳过替换、审查 B6 附带词条原文），支持传入 rand 便于测试
 */

function gfRewardSchema(z, K) {
  const promoShape = z.object({
    条件: K.str('', 40),
    进度: K.str('', 20),
    晋阶后名称: K.strNull(null, 8),
    晋阶后效果: K.str('', 80),
  }).nullable().catch(null);
  const fixShape = z.object({ 条件: K.str('', 40) }).nullable().catch(null);
  const doomShape = z.object({
    条件: K.str('', 40),
    劫兆: K.pick(['未显', '将至', '临头'], '未显'),
    期限: K.strNull(null, 24),
  }).nullable().catch(null);
  const luckObj = z.object({
    品阶: K.pick(LUCK_TIERS, '紫'),
    类别: K.pick(['命格', '体质', '血脉', '机缘', '心性'], '机缘'),
    效果: K.str('', 80),
    代价: K.strNull(null, 60),
    状态: K.pick(['生效', '压制'], '生效'),
    晋阶: promoShape,
    化解: fixShape,
    死劫: doomShape,
  });
  return z.object({
    名称: K.str('未知奖励', 40),
    品阶: K.pickNull(GF_REWARD_TIERS, null),
    来源: K.pick(GF_REWARD_SOURCES, '任务'),
    出处: K.str('斗罗', 32),
    类别: K.pre((v) => (typeof v === 'string' && v.trim() ? K.clipStr(v.trim(), 12) : undefined), z.string().optional()).catch(undefined),
    数量: K.pre((v) => {
      const n = Number(v);
      return Number.isFinite(n) && Math.round(n) > 1 ? Math.min(9999, Math.round(n)) : undefined;
    }, z.number().optional()).catch(undefined),
    说明: K.str('', 240),
    限制: K.pre((v) => (typeof v === 'string' && v.trim() ? K.clipStr(v.trim(), 120) : undefined), z.string().optional()).catch(undefined),
    特价点数: K.pre((v) => {
      const n = Number(v);
      return Number.isFinite(n) && Math.round(n) >= 0 ? Math.round(n) : undefined;
    }, z.number().optional()).catch(undefined),
    落点: K.pick(GF_DROP_TARGETS, '其他'),
    日期: K.str('', 24),
    状态: K.pick(['待入账', '已入账'], '待入账'),
    词条: K.pre((v) => (gfIsPlainObj(v) ? v : undefined), luckObj.optional()).catch(undefined),
  }).transform((r) => {
    const o = { ...r };
    if (!o.词条) delete o.词条;
    if (!o.类别) delete o.类别;
    if (!o.限制) delete o.限制;
    if (o.特价点数 == null) delete o.特价点数;
    if (!(o.数量 > 1)) delete o.数量;
    return o;
  });
}

function gfCommonShape(z, K, gfType, tones, opts) {
  const win = opts && opts.win;
  const defTone = gfDefaultTone(gfType, tones, win);
  const seesLuck = opts && typeof opts.气运知情 === 'boolean' ? opts.气运知情 : gfSeesLuck(gfType, null, win);
  const toneSchema = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
    名字: K.str(defTone.名字, 8),
    称呼: K.str(defTone.称呼, 8),
    预设: K.strNull(null, 16),
    描述: K.str(defTone.描述, 120),
  }));
  const taskSchema = z.object({
    标题: K.str('未命名任务', 20),
    类别: K.pick(GF_TASK_CATS, '日常'),
    内容: K.str('', 80),
    期限: K.str('不限', 24),
    奖励: K.str('', 40),
    失败: K.str('无', 40),
    状态: K.pick(GF_TASK_STATES, '进行中'),
  });
  const logSchema = z.object({
    名称: K.str('', 40),
    落点: K.pick(GF_DROP_TARGETS, '其他'),
    日期: K.str('', 24),
  });
  return {
    类型: z.literal(gfType).catch(gfType),
    气运知情: K.bool(seesLuck),
    提醒: K.str('', 160),
    口吻: toneSchema,
    任务: K.list(taskSchema, 8),
    待入账: K.list(gfRewardSchema(z, K), 999),
    入账记录: K.headList(logSchema, 50),
    直入摘要: K.strList(120, 48),
  };
}

/** 构造某个金手指的完整 zod 结构：通用字段 + 专属字段（extraShape）+ 可选 finish 派生重算 */
function gfBlockSchema(z, gfType, extraShape, finish, tones, opts) {
  const K = gfKit(z);
  const base = K.pre(
    (v) => (gfIsPlainObj(v) ? v : {}),
    z.object({ ...gfCommonShape(z, K, gfType, tones, opts), ...extraShape }),
  );
  return typeof finish === 'function' ? base.transform(finish) : base;
}

/** 从 stat 读取主角修为参考阶数（由 3.0.0 常态战力反推，供奖池 1–5 强度段匹配） */
function gfHeroEq(stat) {
  const h = stat && stat.主角;
  if (!h || typeof h !== 'object') return 1;
  if (h.战力 && typeof h.战力 === 'object' && Number.isFinite(h.战力.常态) && typeof realmLvOfPower === 'function') {
    return Math.max(1, Math.round(realmLvOfPower(h.战力.常态)));
  }
  return Number.isFinite(h.魂力等级) ? Math.max(1, h.魂力等级) : 1;
}

/** 从 stat 推断主角类型（给气运词条适用筛查用） */
function gfHeroType(stat) {
  const h = stat && stat.主角;
  if (!h || typeof h !== 'object') return '人类魂师';
  if (h.出身 === '魂兽') return '魂兽';
  if ((h.神途 && h.神途.神位) || h.神阶 || (Number(h.魂力等级) >= 100)) return '神祇';
  return '人类魂师';
}

/** B7：神界与英雄不流通凡间货币，钱包落点改行囊 */
function gfFixDropTarget(target, part) {
  if (target === '钱包' && (part === '神界' || part === '英雄')) return '行囊';
  return target;
}

/** 追加一条待入账（上限 999 条绝不截断丢件；同名同落点的行囊/钱包可堆叠合并数量，按 B7 修正落点） */
function gfPushPending(G, reward, part) {
  const drop = gfFixDropTarget(reward.落点 || '其他', part);
  const addQty = Math.max(1, Math.round(Number(reward.数量) || 1));
  const item = { ...reward, 落点: drop, 状态: '待入账' };
  if (addQty > 1) item.数量 = addQty; else delete item.数量;
  const list = Array.isArray(G.待入账) ? G.待入账.slice() : [];
  if (drop === '行囊' || drop === '钱包') {
    const idx = list.findIndex((x) => x && x.状态 === '待入账' && x.名称 === item.名称 && x.落点 === drop && !x.词条);
    if (idx >= 0) {
      const curQty = Math.max(1, Math.round(Number(list[idx].数量) || 1));
      list[idx] = { ...list[idx], 数量: Math.min(9999, curQty + addQty) };
      G.待入账 = list.slice(-999);
      return list[idx];
    }
  }
  list.push(item);
  G.待入账 = list.slice(-999);
  return item;
}

const GF_AI_PENDING_CAP = 12;
const GF_WALLET_TIER_VAL = Object.freeze({ 白: 100, 黄: 500, 紫: 2500, 红: 12000, 金: 60000, 彩: 300000 });

/** ADR 0015：当单层待入账超过 12 条（如连抽 20～100 次）时，超额的常规确定性落点（行囊 / 钱包 / 自带词条对象的气运）
 *  由脚本直接安全写入 stat 主线变量并记入 入账记录 + 直入摘要，留 ≤12 条高阶/复杂落点给 AI 双向对账，保证 100% 全部到账 */
function gfAutoSettleBulk(stat, cap = GF_AI_PENDING_CAP) {
  const G = stat && stat.金手指;
  if (!G || !Array.isArray(G.待入账)) return [];
  const pend = G.待入账.filter((r) => r && r.状态 === '待入账');
  if (pend.length <= cap) return [];
  const part = (stat.时空 && stat.时空.当前部) || '斗1';
  const today = (stat.时空 && stat.时空.外界日期) || '';
  const tierRank = (t) => { const i = GF_TIER_UP.indexOf(t); return i < 0 ? -1 : i; };

  // 判断一条奖励能否由脚本安全直入
  const canAuto = (r) => {
    const drop = gfFixDropTarget(r.落点 || '其他', part);
    if (drop === '行囊' || drop === '钱包') return true;
    if (drop === '气运' && gfIsPlainObj(r.词条)) {
      const hero = stat.主角 || (stat.主角 = {});
      const luck = hero.气运 && gfIsPlainObj(hero.气运) ? hero.气运 : (hero.气运 = { 词条: {}, 结局: null });
      const bag = gfIsPlainObj(luck.词条) ? luck.词条 : (luck.词条 = {});
      if (bag[r.名称] || Object.keys(bag).length >= 9) return false;
      if (r.品阶 === '彩' && Object.values(bag).filter((x) => x && x.品阶 === '彩').length >= 2) return false;
      return true;
    }
    return false;
  };

  // 优先把不可直入的复杂落点（武魂/魂环/魂骨/功法等）和高品阶留在待入账给 AI 写；低品阶常规项先直入
  const indexed = G.待入账.map((r, idx) => ({ r, idx }));
  const autoCands = indexed
    .filter(({ r }) => r && r.状态 === '待入账' && canAuto(r))
    .sort((a, b) => tierRank(a.r.品阶) - tierRank(b.r.品阶) || a.idx - b.idx);

  let needSettle = pend.length - cap;
  const settledIdx = new Set();
  const summaries = Array.isArray(G.直入摘要) ? G.直入摘要.slice() : [];
  const log = Array.isArray(G.入账记录) ? G.入账记录.slice() : [];

  for (const { r, idx } of autoCands) {
    if (needSettle <= 0) break;
    const drop = gfFixDropTarget(r.落点 || '其他', part);
    const qty = Math.max(1, Math.round(Number(r.数量) || 1));
    if (drop === '行囊') {
      if (!gfIsPlainObj(stat.行囊)) stat.行囊 = {};
      const ex = gfIsPlainObj(stat.行囊[r.名称]) ? stat.行囊[r.名称] : null;
      if (ex) {
        ex.数量 = Math.min(1e9, Math.max(1, Number(ex.数量) || 1) + qty);
      } else {
        stat.行囊[r.名称] = {
          类别: r.类别 || '奇珍',
          数量: qty,
          说明: r.说明 || `${r.出处 && r.出处 !== '斗罗' ? `跨界（${r.出处}）·` : ''}${r.品阶 || ''}阶奖品`,
          ...(r.品阶 ? { 品级: `${r.品阶}阶` } : {}),
        };
      }
    } else if (drop === '钱包') {
      if (!gfIsPlainObj(stat.钱包)) stat.钱包 = {};
      const coin = (part === '斗3' || part === '斗4') ? '联邦币' : '金魂币';
      const mult = (part === '斗3' || part === '斗4') ? 50 : 1;
      const mNum = /(\d+)\s*(万)?\s*(金魂币|联邦币|斗罗币|星罗币)/u.exec(String(r.说明 || '') + String(r.名称 || ''));
      const unitVal = mNum
        ? Number(mNum[1]) * (mNum[2] ? 10000 : 1)
        : (GF_WALLET_TIER_VAL[r.品阶] || 200) * mult;
      const curCoin = mNum && mNum[3] ? mNum[3] : coin;
      stat.钱包[curCoin] = Math.max(0, Number(stat.钱包[curCoin]) || 0) + unitVal * qty;
    } else if (drop === '气运' && gfIsPlainObj(r.词条)) {
      const bag = stat.主角.气运.词条;
      if (bag[r.名称] || Object.keys(bag).length >= 9) continue;
      if (r.品阶 === '彩' && Object.values(bag).filter((x) => x && x.品阶 === '彩').length >= 2) continue;
      bag[r.名称] = { ...JSON.parse(JSON.stringify(r.词条)), 来源: r.来源 || '抽奖', 获得日期: r.日期 || today };
    } else {
      continue;
    }
    settledIdx.add(idx);
    needSettle -= 1;
    const label = qty > 1 ? `${r.名称}×${qty}` : r.名称;
    log.unshift({ 名称: label.slice(0, 24), 落点: drop, 日期: r.日期 || today });
    summaries.push(`${label}（${r.品阶 ? r.品阶 + '阶→' : '→'}${drop}）`.slice(0, 36));
  }

  if (!settledIdx.size) return [];
  G.待入账 = G.待入账.filter((_, i) => !settledIdx.has(i));
  G.入账记录 = log.slice(0, 50);
  G.直入摘要 = [...new Set(summaries)].slice(-120);
  return [...settledIdx];
}

/** 每轮更新后的通用把关（所有金手指在自己的 onUpdated 之前执行）：
 *  - 保护口吻、入账记录不被 AI 篡改
 *  - 任务：进行中上限 3 条（超出不收）；过期还在进行中的改“已失败”
 *  - 待入账：B7 神界/英雄 钱包→行囊；状态“已入账”的条目（含当轮新增直标已入账 B5）挪入入账记录（最新在前，上限 50）；本轮消费完清空 直入摘要 */
function gfOnUpdatedCommon(gfType, after, before) {
  const G = after && after.金手指;
  if (!G || G.类型 !== gfType) return;
  const prevG = before && gfIsPlainObj(before.金手指) && before.金手指.类型 === gfType ? before.金手指 : null;
  const part = (after.时空 && after.时空.当前部) || null;
  const todayStr = (after.时空 && after.时空.外界日期) || '';
  const todayKey = dateKey(todayStr);

  // 1. 口吻、气运知情与入账记录由玩家面板或脚本写，AI 更新不覆盖；上一轮的直入摘要在本轮正文生成后清空
  if (prevG && gfIsPlainObj(prevG.口吻)) G.口吻 = JSON.parse(JSON.stringify(prevG.口吻));
  if (prevG && typeof prevG.气运知情 === 'boolean') G.气运知情 = prevG.气运知情;
  const log = prevG && Array.isArray(prevG.入账记录) ? JSON.parse(JSON.stringify(prevG.入账记录)) : (Array.isArray(G.入账记录) ? G.入账记录.slice() : []);
  G.直入摘要 = [];

  // 2. 任务：保留原有进行中 + 新增进行中至多 3 条，超出不收；到期未完成改已失败
  const prevActive = new Set((prevG && Array.isArray(prevG.任务) ? prevG.任务 : []).filter((t) => t.状态 === '进行中').map((t) => t.标题));
  const rawTasks = Array.isArray(G.任务) ? G.任务 : [];
  let activeCount = 0;
  // 先统计仍在进行中的旧任务，确保旧任务优先留住，多出的新进行中任务不收
  const keepFlags = rawTasks.map((t) => {
    if (t.状态 !== '进行中') return true;
    if (prevActive.has(t.标题)) { activeCount += 1; return activeCount <= 3; }
    return null; // 待二遍判定
  });
  const tasks = [];
  for (let i = 0; i < rawTasks.length; i += 1) {
    let keep = keepFlags[i];
    if (keep === null) {
      if (activeCount < 3) { activeCount += 1; keep = true; }
      else keep = false;
    }
    if (!keep) continue;
    const t = { ...rawTasks[i] };
    if (t.状态 === '进行中' && t.期限 && t.期限 !== '不限' && todayKey != null) {
      const dueKey = dateKey(t.期限);
      if (dueKey != null && todayKey > dueKey) t.状态 = '已失败';
    }
    tasks.push(t);
  }
  G.任务 = tasks.slice(-8);

  // 3. 待入账：B7 落点修正 + B5 已入账挪进入账记录
  const pending = [];
  for (const r of (Array.isArray(G.待入账) ? G.待入账 : [])) {
    const fixed = { ...r, 落点: gfFixDropTarget(r.落点, part) };
    if (fixed.状态 === '已入账') {
      const label = fixed.数量 > 1 ? `${fixed.名称}×${fixed.数量}` : fixed.名称;
      log.unshift({ 名称: label.slice(0, 24), 落点: fixed.落点, 日期: fixed.日期 || todayStr });
    } else {
      pending.push(fixed);
    }
  }
  G.待入账 = pending.slice(-999);
  G.入账记录 = log.slice(0, 50);
}

/** 按权重表掷品阶：table = [['彩', 0.5], ['金', 4], ...] */
function gfRollTable(table, rand = Math.random) {
  const total = table.reduce((s, [, w]) => s + Math.max(0, w), 0);
  if (!(total > 0)) return table[table.length - 1][0];
  let r = rand() * total;
  for (const [k, w] of table) {
    r -= Math.max(0, w);
    if (r < 0) return k;
  }
  return table[table.length - 1][0];
}

/** 从词条库中挑一条同品阶正面气运词条，转成待入账奖励（审查第二段 B6）；无合适词条返回 null */
function gfPickLuckReward(luckLib, stat, tier, source, today, rand = Math.random) {
  if (!luckLib || !Array.isArray(luckLib.词条)) return null;
  const ownedObj = (stat && stat.主角 && stat.主角.气运 && stat.主角.气运.词条) || {};
  const pendingLuck = ((stat && stat.金手指 && stat.金手指.待入账) || [])
    .filter((r) => r && r.状态 === '待入账' && r.落点 === '气运' && r.词条);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r.名称)))];
  if (ownedNames.length >= 9) return null;
  if (tier === '彩') {
    const rb = Object.values(ownedObj).filter((x) => x && x.品阶 === '彩').length
      + pendingLuck.filter((r) => r.品阶 === '彩').length;
    if (rb >= 2) return null;
  }
  const heroType = gfHeroType(stat);
  const cand = luckLib.词条.filter((e) => e.品阶 === tier && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e.名称) && !luckClash(luckLib, ownedNames, e));
  if (!cand.length) return null;
  const e = cand[Math.floor(rand() * cand.length)];
  const entry = {
    品阶: e.品阶,
    类别: e.类别,
    效果: e.效果,
    代价: e.代价 || null,
    状态: '生效',
    晋阶: e.品阶 !== '彩' && e.晋阶 ? {
      条件: e.晋阶.条件,
      进度: '',
      晋阶后名称: e.晋阶.晋阶后名称 || null,
      晋阶后效果: e.晋阶.晋阶后效果,
    } : null,
    化解: null,
    死劫: null,
  };
  return {
    名称: e.名称,
    品阶: e.品阶,
    来源: source,
    出处: '斗罗',
    说明: e.简介,
    落点: '气运',
    日期: today || '',
    状态: '待入账',
    词条: entry,
  };
}

/** 推断奖品大类（供十连/连抽分散类别，避免一发十连全是丹药或全是兵器；凡落点为“功法”一律归入功法大类打散） */
function gfPrizeCategory(x) {
  if (!x) return '其他';
  if (x.落点 === '功法') return '功法';
  if (x.类别) return x.类别;
  const n = String(x.名称 || '') + ' ' + String(x.说明 || '');
  if (/记忆|心得|手札|体悟|战忆|感悟/u.test(n)) return '修行记忆';
  if (/丹|汤|丸|散|液|露|酒|面|果|草|芝|莲|参|花/u.test(n)) return '丹药灵植';
  if (/功|诀|经|法|术|剑意|呼吸|步|瞳/u.test(n)) return '功法';
  if (/精血|血脉|骨|髓|魂环|兽魂/u.test(n) || x.落点 === '魂骨' || x.落点 === '魂环') return '血脉骨环';
  if (/图|方|卷|谱|阵/u.test(n)) return '秘卷图纸';
  if (/剑|刀|枪|锤|盾|甲|针|炮|镜|塔|鼎|钟|印|尺|刃/u.test(n)) return '法宝器物';
  return x.落点 || '奇物';
}

// 功法类落点总出率归一化封顶（ADR 0024）：无论奖池扩充多少门功法，单抽功法总期望占比始终锁定在 ~4.5%–5%（小池单条亦不超过 0.40）
const GF_ART_BASE_WEIGHT = 0.40;
const GF_ART_TARGET_SHARE = 0.048;

/** 收集主角已学功法与当前待入账中的功法名（抽到重名功法时自动改抽同品阶非功法奖品） */
function gfOwnedArtNames(stat) {
  const out = new Set();
  const arts = stat && stat.主角 && stat.主角.功法;
  if (arts && typeof arts === 'object' && !Array.isArray(arts)) {
    for (const k of Object.keys(arts)) if (k && k.trim()) out.add(k.trim());
  }
  const pend = (stat && stat.金手指 && Array.isArray(stat.金手指.待入账)) ? stat.金手指.待入账 : [];
  for (const r of pend) {
    if (r && r.状态 === '待入账' && r.落点 === '功法' && r.名称) out.add(String(r.名称).trim());
  }
  return out;
}

/** 从通用奖池抽一件指定品阶奖品：
 *  - B6：非深蓝加点过滤落点“面板”
 *  - 按主角等效等级算强度段（1–5），无命中退回最近强度段
 *  - 防重复与连抽打散：本局已出过的奖品降权至 1/20（新品优先）；同次连抽（batch）内重名降权至 0.001，同作品/同类别超额自动降权分散
 *  - B8：抽到紫及以上且原奖品落点不是“气运”时，有 10% 概率改成同品阶气运词条（带 词条 原文，审查第二段 B6）
 *  - B7：神界与英雄部把“钱包”落点转“行囊” */
function gfRollPoolReward({ pool, luckLib, stat, gfType, tier, source, rand = Math.random, luckChance = 0.1, seen = null, batch = null }) {
  const part = (stat && stat.时空 && stat.时空.当前部) || null;
  const today = (stat && stat.时空 && stat.时空.外界日期) || '';
  const band = gfStrengthBand(gfHeroEq(stat));
  const items = (Array.isArray(pool) ? pool : (pool && pool.奖品) || []).filter(
    (x) => x && x.品阶 === tier && !(gfType !== '深蓝加点' && x.落点 === '面板'),
  );
  // 原版 145 件标了强度段（如 [1,2]），扩充的 3463 件未标强度段（代表全强度段通用，按品阶概率与当前段位折算生效）
  let cand = items.filter((x) => !Array.isArray(x.强度段) || !x.强度段.length || x.强度段.includes(band));
  if (!cand.length && items.length) {
    // 退回距离当前强度段最近的候选
    let bestDist = Infinity;
    for (const x of items) {
      const segs = Array.isArray(x.强度段) && x.强度段.length ? x.强度段 : [band];
      const dist = Math.min(...segs.map((s) => Math.abs(s - band)));
      if (dist < bestDist) { bestDist = dist; cand = [x]; }
      else if (dist === bestDist) cand.push(x);
    }
  }

  // 过滤主角已学会或已在待入账中的重名功法（自动改抽同品阶非功法/未学奖品）
  const ownedArts = gfOwnedArtNames(stat);
  if (ownedArts.size && cand.length > 1) {
    const filtered = cand.filter((x) => !(x.落点 === '功法' && ownedArts.has(String(x.名称 || '').trim())));
    if (filtered.length) cand = filtered;
  }

  let picked = null;
  if (cand.length === 1) {
    picked = cand[0];
  } else if (cand.length > 1) {
    if (batch && !batch.drops) batch.drops = new Map();
    const seenSet = seen && typeof seen.has === 'function' ? seen : null;
    const hasArt = cand.some((x) => x.落点 === '功法');
    const hasCustomWeight = hasArt || !!(seenSet && seenSet.size) || !!batch;
    if (!hasCustomWeight) {
      picked = cand[Math.floor(rand() * cand.length)];
    } else {
      const artCntInCand = hasArt ? cand.reduce((n, x) => n + (x.落点 === '功法' ? 1 : 0), 0) : 0;
      const nonArtCntInCand = cand.length - artCntInCand;
      const artNormWeight = (artCntInCand > 0 && nonArtCntInCand > 0)
        ? Math.min(GF_ART_BASE_WEIGHT, (GF_ART_TARGET_SHARE * nonArtCntInCand) / ((1 - GF_ART_TARGET_SHARE) * artCntInCand))
        : GF_ART_BASE_WEIGHT;
      let totalW = 0;
      const weights = cand.map((x) => {
        let w = 1;
        if (x.落点 === '功法') {
          w *= artNormWeight;
          if (batch && batch.drops) {
            const artCnt = batch.drops.get('功法') || 0;
            if (artCnt >= 2) w *= 0.06;
            else if (artCnt >= 1) w *= 0.22;
          }
        }
        if (batch && batch.names && batch.names.has(x.名称)) w *= 0.001;
        else if (seenSet && seenSet.has(x.名称)) w *= 0.05;
        if (batch && batch.sources) {
          const src = x.出处 || '斗罗';
          const cnt = batch.sources.get(src) || 0;
          const lim = src === '斗罗' ? 2 : 1;
          if (cnt >= lim) w *= 0.15;
        }
        if (batch && batch.cats) {
          const cat = gfPrizeCategory(x);
          if ((batch.cats.get(cat) || 0) >= 2) w *= 0.25;
        }
        totalW += w;
        return w;
      });
      if (!(totalW > 0)) {
        picked = cand[Math.floor(rand() * cand.length)];
      } else {
        let roll = rand() * totalW;
        picked = cand[cand.length - 1];
        for (let i = 0; i < cand.length; i += 1) {
          roll -= weights[i];
          if (roll < 0) { picked = cand[i]; break; }
        }
      }
    }
    // 兜底：若抽中主角已学重名功法且同阶存在非功法奖品，自动改抽同品阶非功法奖品
    if (picked && picked.落点 === '功法' && ownedArts.has(String(picked.名称 || '').trim())) {
      const nonArts = cand.filter((x) => x.落点 !== '功法');
      if (nonArts.length) picked = nonArts[Math.floor(rand() * nonArts.length)];
    }
  }

  const highTier = GF_TIER_UP.indexOf(tier) >= GF_TIER_UP.indexOf('紫');
  // B8：原奖品落点已是“气运”时跳过 10% 替换，免得叠两次
  if (highTier && (!picked || picked.落点 !== '气运') && rand() < luckChance) {
    const lr = gfPickLuckReward(luckLib, stat, tier, source, today, rand);
    if (lr) {
      if (batch) {
        if (batch.names) batch.names.add(lr.名称);
        if (batch.cats) batch.cats.set('气运', (batch.cats.get('气运') || 0) + 1);
      }
      return lr;
    }
  }
  if (!picked) {
    return {
      名称: `${tier}阶奇珍`,
      品阶: tier,
      来源: source,
      出处: '斗罗',
      说明: '契合当前修为的一份机缘补给。',
      落点: '行囊',
      日期: today,
      状态: '待入账',
    };
  }
  if (batch) {
    const src = picked.出处 || '斗罗';
    const cat = gfPrizeCategory(picked);
    const drop = picked.落点 || '行囊';
    if (batch.names) batch.names.add(picked.名称);
    if (batch.sources) batch.sources.set(src, (batch.sources.get(src) || 0) + 1);
    if (batch.cats) batch.cats.set(cat, (batch.cats.get(cat) || 0) + 1);
    if (batch.drops) batch.drops.set(drop, (batch.drops.get(drop) || 0) + 1);
  }
  const out = {
    名称: picked.名称,
    品阶: picked.品阶,
    来源: source,
    出处: picked.出处 || '斗罗',
    说明: picked.说明 || '',
    落点: gfFixDropTarget(picked.落点 || '行囊', part),
    日期: today,
    状态: '待入账',
  };
  if (picked.类别 || picked.种类) out.类别 = picked.类别 || picked.种类;
  if (picked.限制) out.限制 = picked.限制;
  return out;
}

/** 从任务列表中手动删除一条任务（清理卡死或不想做的任务） */
function gfDeleteTask(G, payload = {}) {
  if (!G || !Array.isArray(G.任务)) return { ok: false, why: '找不到任务清单' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantTitle = typeof payload.标题 === 'string' ? payload.标题.trim() : '';
  let hit = -1;
  if (idx >= 0 && idx < G.任务.length) {
    const t = G.任务[idx];
    if (t && (!wantTitle || t.标题 === wantTitle)) hit = idx;
  }
  if (hit < 0 && wantTitle) {
    hit = G.任务.findIndex((t) => t && t.标题 === wantTitle);
  }
  if (hit < 0) return { ok: false, why: '任务列表已变化，请刷新后再试' };
  const [removed] = G.任务.splice(hit, 1);
  return { ok: true, 标题: (removed && removed.标题) || wantTitle || '任务' };
}

/** 改口吻（系统页随时可改） */
function gfApplyTone(G, gfType, payload, win) {
  if (!G || !payload || typeof payload !== 'object') return { ok: false, why: '口吻内容不完整' };
  const clip = (s, max) => { const t = String(s == null ? '' : s).trim(); return max && [...t].length > max ? [...t].slice(0, max).join('') : t; };
  const info = gfInfoOf(gfType, win) || {};
  const 名字 = clip(payload.名字, 8) || (G.口吻 && G.口吻.名字) || info.默认名 || '系统';
  const 称呼 = clip(payload.称呼, 8) || (G.口吻 && G.口吻.称呼) || info.默认称呼 || '宿主';
  const 预设 = clip(payload.预设, 16) || null;
  const 描述 = clip(payload.描述, 120);
  G.口吻 = { 名字, 称呼, 预设, 描述 };
  return { ok: true, 口吻: G.口吻 };
}

/** 从待入账中直接舍弃一项未落地的奖励（不返券、不折钱；防无用功法/物品塞爆上下文） */
function gfDiscardPending(G, payload = {}) {
  if (!G || !Array.isArray(G.待入账)) return { ok: false, why: '找不到待入账清单' };
  const idx = Number.isInteger(payload.idx) ? payload.idx : -1;
  const wantName = typeof payload.名称 === 'string' ? payload.名称.trim() : '';
  let hit = -1;
  if (idx >= 0 && idx < G.待入账.length) {
    const item = G.待入账[idx];
    if (item && item.状态 === '待入账' && (!wantName || item.名称 === wantName)) hit = idx;
  }
  if (hit < 0 && wantName) {
    for (let i = G.待入账.length - 1; i >= 0; i -= 1) {
      const item = G.待入账[i];
      if (item && item.状态 === '待入账' && item.名称 === wantName) { hit = i; break; }
    }
  }
  if (hit < 0) return { ok: false, why: '这项待入账已不在清单里' };
  const [removed] = G.待入账.splice(hit, 1);
  return { ok: true, 名称: removed.名称, 落点: removed.落点 || '其他' };
}

/** 清理正文消息里的变量更新/思维链/HTML标签，给后台生成做上下文尾巴 */
function gfRecentProse(env, maxMsgs = 4, maxChars = 1800) {
  const list = env && typeof env.chat === 'function' ? (env.chat() || []) : [];
  if (!Array.isArray(list) || !list.length) return '（尚无正文记录）';
  const tail = list.filter((m) => m && !m.is_hidden && !m.is_system).slice(-maxMsgs);
  const cleaned = tail.map((m) => {
    const raw = String(m.mes != null ? m.mes : (m.message != null ? m.message : ''));
    return raw
      .replace(/<(UpdateVariable|update|thinking|think|核心审查|status|StatusPlaceHolderImpl)[^>]*>[\s\S]*?<\/\1>/giu, '')
      .replace(/```[\s\S]*?```/gu, '')
      .replace(/<[^>]+>/gu, '')
      .replace(/\n{2,}/gu, '\n')
      .trim();
  }).filter(Boolean).join('\n…\n');
  if (!cleaned) return '（尚无正文记录）';
  return cleaned.length > maxChars ? cleaned.slice(-maxChars) : cleaned;
}

/** 从当前 stat 和聊天上下文拼出后台生成（未来模拟器 / 跨时代聊天群）的通用占位内容 */
function gfPromptContext(stat, env) {
  const h = (stat && stat.主角) || {};
  const t = (stat && stat.时空) || {};
  const G = (stat && stat.金手指) || {};
  const pw = h.战力 && typeof h.战力 === 'object' ? (h.战力.实战文本 || fmtPower(h.战力.实战 || h.战力.常态)) : null;
  const souls = h.武魂 && typeof h.武魂 === 'object' ? Object.keys(h.武魂).join('、') : '';
  const present = stat && stat.人物 && typeof stat.人物 === 'object'
    ? Object.entries(stat.人物).filter(([, p]) => p && p.在场).map(([k]) => k)
    : [];
  const heroBits = [
    h.姓名 ? `姓名：${h.姓名}` : '',
    t.当前部 ? `部：${t.当前部}` : '',
    t.外界日期 ? `外界日期：${t.外界日期}` : '',
    t.地点 ? `地点：${t.地点}` : '',
    h.出身 ? `出身：${h.出身}` : '',
    pw ? `实战战力：${pw}` : '',
    h.魂力等级 != null ? `魂力：${h.魂力等级}级` : '',
    souls ? `武魂：${souls}` : '',
    h.伤势 && h.伤势 !== '无' ? `伤势：${h.伤势}` : '',
    present.length ? `在场人物：${present.join('、')}` : '',
  ].filter(Boolean);

  const g0 = stat && stat.原作指导;
  const guideBits = [];
  if (t.当前幕) guideBits.push(`当前幕：${t.当前幕}`);
  if (g0 && typeof g0 === 'object') {
    if (g0.当前节点) guideBits.push(`当前节点：${g0.当前节点}`);
    if (g0.近期事件) guideBits.push(`近期事件：${g0.近期事件}`);
    if (g0.偏移) guideBits.push(`偏移：${g0.偏移}`);
  } else if (typeof g0 === 'string' && g0.trim()) {
    guideBits.push(g0.trim());
  }

  const nc = stat && stat.叙事核心;
  const coreText = nc && typeof nc === 'object' && nc.核心
    ? `${nc.核心}${nc.阶段 ? `（阶段：${nc.阶段}）` : ''}`
    : '无';

  const luckMap = (h.气运 && h.气运.词条 && typeof h.气运.词条 === 'object') ? h.气运.词条 : {};
  const luckList = Object.entries(luckMap).map(([nm, e]) => {
    if (!e || typeof e !== 'object') return nm;
    const dj = e.死劫 && e.死劫.劫兆 && e.死劫.劫兆 !== '未显' ? `［死劫：${e.死劫.劫兆}${e.死劫.期限 ? '，期限' + e.死劫.期限 : ''}］` : '';
    return `${nm}（${e.品阶 || ''}·${e.状态 || '生效'}）：${e.效果 || ''}${dj}`;
  });

  const tone = (G.口吻 && typeof G.口吻 === 'object') ? G.口吻 : {};
  const toneText = `名字：${tone.名字 || '系统'}；称呼：${tone.称呼 || '宿主'}${tone.预设 ? `；预设：${tone.预设}` : ''}${tone.描述 ? `；风格：${tone.描述}` : ''}`;

  return {
    主角摘要: heroBits.join('；') || '（无）',
    最近正文: gfRecentProse(env),
    原作指导: guideBits.join('；') || '（无特定原作节点）',
    叙事核心: coreText,
    气运: luckList.length ? luckList.join('；') : '无',
    口吻: toneText,
  };
}

/** 按键值表替换 {{占位}} */
function gfFillTemplate(tpl, map) {
  return String(tpl || '').replace(/\{\{([^{}]+)\}\}/gu, (m, k) => (Object.prototype.hasOwnProperty.call(map, k) ? String(map[k] == null ? '' : map[k]) : m));
}

/** 严格从后台生成文本中提取单个 JSON 对象（去思维链和代码围栏）；失败返回 null */
function gfParseJsonObject(raw) {
  let s = String(raw == null ? '' : raw)
    .replace(/<think(?:ing)?>[\s\S]*?<\/think(?:ing)?>/giu, '')
    .trim();
  const fenced = /```(?:json)?\s*([\s\S]*?)```/iu.exec(s);
  if (fenced) s = fenced[1].trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  try {
    const obj = JSON.parse(s.slice(a, b + 1));
    return gfIsPlainObj(obj) ? obj : null;
  } catch (_) {
    return null;
  }
}

/* 金手指 · 抽奖（结构、每轮把关、单抽/十连/五十连掷骰、去重打散、PR#1 按日补券、彩蛋「咕咕的视奸」）
 * 规则出处：气运金手指/变量契约.md §2.2、§5；ADR 0015。
 * 概率：白 38%、黄 28%、紫 20%、红 9.5%、金 4%、彩 0.5%；
 * 保底：10 抽保底红及以上、50 抽保底金及以上、未出彩满 60 抽后每抽彩率 +0.5%；
 * 彩蛋：「咕咕的视奸」独立 0.15% 概率，每局最多触发 1 次，面板 4 选 1。
 */
const GACHA_BASE_ODDS = Object.freeze([
  ['白', 38], ['黄', 28], ['紫', 20], ['红', 9.5], ['金', 4], ['彩', 0.5],
]);

const GACHA_EGG_NAME = '咕咕的视奸';
const GACHA_EGG_GREET = '又在玩卡？有没有好好休息，好好吃饭？别光顾着熬夜肝斗罗啦——这卡的作者咕咕隔着屏幕偷偷看你一眼，顺手塞给你一份犯规小礼物，下面四样只能挑一个哦！';

const GACHA_SHOP_RATES = Object.freeze({ 白: 1, 黄: 3, 紫: 10, 红: 30, 金: 100, 彩: 300 });
const GACHA_SHOP_MULT = 5;
const GACHA_EXT_BOOK = '斗罗万界扩展奖池';
const GACHA_EXT_MARKER = 'douluo-crossover-pool/v1';

function gachaSouvenirs() {
  return typeof GF_SHOP_SOUVENIRS !== 'undefined' && Array.isArray(GF_SHOP_SOUVENIRS) ? GF_SHOP_SOUVENIRS : [];
}
function gachaIsSouvenir(name, item) {
  if (item && (item.纪念彩蛋 === true || Number(item.特价点数) === 1 || item.种类 === '彩蛋')) return true;
  const n = String(name || (item && item.名称) || '').trim();
  return gachaSouvenirs().some((x) => x && x.名称 === n);
}
function gachaItemGrade(name, item, poolList) {
  for (const raw of [item && item.品阶, item && item.品级]) {
    const t = String(raw || '').trim().replace(/阶$/u, '');
    if (Object.prototype.hasOwnProperty.call(GACHA_SHOP_RATES, t)) return t;
  }
  const n = String(name || '').trim();
  if (!n) return '';
  if (gachaSouvenirs().some((x) => x && x.名称 === n)) return '彩';
  const src = Array.isArray(poolList) ? poolList : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  const hit = src.find((x) => x && x.名称 === n);
  return (hit && hit.品阶) || '';
}
function gachaSellPointsOf(name, item, poolList) {
  if (gachaIsSouvenir(name, item)) return 1;
  const g = gachaItemGrade(name, item, poolList);
  return GACHA_SHOP_RATES[g] || 0;
}
function gachaBuyPriceOf(product) {
  if (!product) return 0;
  if (gachaIsSouvenir(product.名称, product)) return 1;
  return (GACHA_SHOP_RATES[product.品阶] || 1) * GACHA_SHOP_MULT;
}

// 可选外部《斗罗万界扩展奖池》世界书只读合并（内置已含全部 4,479 件，玩家若额外挂同名世界书加私货也能自动去重并入）
let _extPoolCache = null;
function gachaInvalidateExtPool() { _extPoolCache = null; }
function gachaParseExtEntries(book) {
  const entries = (Array.isArray(book) ? book : Object.values((book && book.entries) || {}))
    .filter(Boolean)
    .map((e) => ({ name: String(e.name || e.comment || '').trim(), content: String(e.content || '') }));
  const tagged = entries.some((e) => e.name.startsWith(`【${GACHA_EXT_BOOK}】`) || e.content.includes(GACHA_EXT_MARKER));
  if (!tagged) return null;
  const out = [];
  for (const g of GF_TIER_UP) {
    const title = `${g}阶奖品`;
    const hits = entries.filter((e) => e.name === `【${GACHA_EXT_BOOK}】${title}` || e.name === title);
    for (const h of hits) {
      let arr = null;
      try { arr = JSON.parse(h.content); } catch (_) { arr = null; }
      if (!Array.isArray(arr)) continue;
      for (const it of arr) {
        if (!it || it.品阶 !== g || typeof it.名称 !== 'string' || !it.名称.trim()) continue;
        const lim = typeof it.限制 === 'string' ? it.限制.trim() : '';
        const end = !lim || /[。！？]$/u.test(lim) ? '' : '。';
        const desc = typeof it.说明 === 'string' ? it.说明.trim() : '';
        out.push({
          ...it,
          名称: it.名称.trim(),
          原始说明: desc,
          限制: lim ? lim + end : '',
          说明: lim && !desc.includes(lim) ? `${desc}${desc && !/[。！？]$/u.test(desc) ? '。' : ''}限制：${lim}${end}` : desc,
        });
      }
    }
  }
  return out.length ? out : null;
}
async function gachaLoadMergedPool(ctxFn) {
  const base = typeof GF_POOL !== 'undefined' && Array.isArray(GF_POOL) ? GF_POOL : [];
  if (typeof getWorldbook !== 'function' || typeof getWorldbookNames !== 'function') return base;
  let names = [];
  try { names = getWorldbookNames() || []; } catch (_) { return base; }
  let charBooks = null, chatBook = null, globalBooks = null;
  try { if (typeof getCharWorldbookNames === 'function') charBooks = getCharWorldbookNames('current'); } catch (_) { /* ignore */ }
  try { if (typeof getChatWorldbookName === 'function') chatBook = getChatWorldbookName('current'); } catch (_) { /* ignore */ }
  try { if (typeof getGlobalWorldbookNames === 'function') globalBooks = getGlobalWorldbookNames(); } catch (_) { /* ignore */ }
  const bound = [chatBook, charBooks && charBooks.primary, ...((charBooks && charBooks.additional) || []), ...(globalBooks || [])].filter(Boolean);
  const matching = names.filter((n) => String(n || '').normalize('NFKC').trim().replace(/\.json$/iu, '').startsWith(GACHA_EXT_BOOK));
  const candidates = [...new Set([...matching, ...bound.filter((n) => names.includes(n))])];
  const c = typeof ctxFn === 'function' ? ctxFn() : null;
  const key = JSON.stringify([c && c.characterId, candidates]);
  if (_extPoolCache && _extPoolCache.key === key) return _extPoolCache.promise;
  const promise = (async () => {
    const known = new Set(base.map((x) => x.名称).concat(gachaSouvenirs().map((x) => x.名称)));
    const extra = [];
    for (const nm of candidates) {
      try {
        const parsed = gachaParseExtEntries(await getWorldbook(nm));
        if (!parsed) continue;
        for (const it of parsed) {
          if (it.种类 === '彩蛋' || known.has(it.名称)) continue;
          known.add(it.名称);
          extra.push(it);
        }
      } catch (_) { /* 忽略不可读世界书 */ }
    }
    return extra.length ? base.concat(extra) : base;
  })();
  _extPoolCache = { key, promise };
  return promise;
}
function gachaShopCatalog(drawPool) {
  const src = Array.isArray(drawPool) ? drawPool : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  return src.filter((x) => x && x.落点 !== '面板').concat(gachaSouvenirs());
}

function gachaOddsTable(noRainbowCount) {
  const bonus = noRainbowCount >= 60 ? (noRainbowCount - 59) * 0.5 : 0;
  const rb = Math.min(100, 0.5 + bonus);
  let cut = rb - 0.5;
  // 彩率提升的部分依次从白→黄→紫→红→金扣减，确保总和恒为 100
  const base = [['白', 38], ['黄', 28], ['紫', 20], ['红', 9.5], ['金', 4]];
  for (let i = 0; i < base.length && cut > 0; i += 1) {
    const take = Math.min(base[i][1], cut);
    base[i][1] = Number((base[i][1] - take).toFixed(4));
    cut = Number((cut - take).toFixed(4));
  }
  return [['彩', rb], ...base.reverse()];
}

function gachaRainbowCandidates(luckLib, stat) {
  if (!luckLib || !Array.isArray(luckLib.词条)) return [];
  const ownedObj = (stat && stat.主角 && stat.主角.气运 && stat.主角.气运.词条) || {};
  const pendingLuck = ((stat && stat.金手指 && stat.金手指.待入账) || [])
    .filter((r) => r && r.状态 === '待入账' && r.落点 === '气运' && r.词条);
  const ownedNames = [...new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r.名称)))];
  const heroType = gfHeroType(stat);
  return luckLib.词条.filter((e) => e && e.品阶 === '彩' && !isLuckBad(e) && luckFits(e, heroType) && !ownedNames.includes(e.名称) && !luckClash(luckLib, ownedNames, e));
}

function gachaDraw(stat, n, rand = Math.random, opts = {}) {
  const count = Math.round(Number(n));
  if (count !== 1 && count !== 10 && count !== 50) return { ok: false, why: '只支持单抽（1）、十连（10）或五十连（50）' };
  const G = stat && stat.金手指;
  const C = G && G.抽奖;
  if (!C || typeof C !== 'object') return { ok: false, why: '找不到抽奖数据' };
  if (C.券 < count) return { ok: false, why: `券不够（还有 ${C.券} 张）` };
  const part = (stat.时空 && stat.时空.当前部) || null;
  const today = (stat.时空 && stat.时空.外界日期) || '';
  const up = (t) => GF_TIER_UP.indexOf(t);

  C.券 -= count;
  const out = [];
  const pool = Array.isArray(opts && opts.pool) ? opts.pool : (typeof GF_POOL !== 'undefined' ? GF_POOL : []);
  const luckLib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;

  const seenList = Array.isArray(C.已出) ? C.已出.slice() : [];
  const seen = new Set(seenList);
  for (const r of (Array.isArray(G.待入账) ? G.待入账 : [])) if (r && r.名称) seen.add(r.名称);
  for (const r of (Array.isArray(G.入账记录) ? G.入账记录 : [])) if (r && r.名称) seen.add(String(r.名称).replace(/×\d+$/u, ''));
  const batch = count > 1 ? { names: new Set(), sources: new Map(), cats: new Map() } : null;

  let triggeredEgg = false;
  for (let i = 0; i < count; i += 1) {
    // 独立 0.15% 概率触发每局唯一作者彩蛋「咕咕的视奸」（取 [0.512, 0.5135) 区间，与极值测试随机源互不干扰）
    if (!C.彩蛋已出 && !C.待选彩蛋) {
      const eggRoll = rand();
      if (eggRoll >= 0.512 && eggRoll < 0.5135) {
        C.彩蛋已出 = true;
        C.待选彩蛋 = true;
        C.累计 += 1;
        triggeredEgg = true;
        const eggCard = {
          名称: GACHA_EGG_NAME,
          品阶: '彩',
          来源: '抽奖',
          出处: '作者咕咕',
          说明: '又在玩卡？有没有好好休息，好好吃饭？请在上方彩蛋面板四选一领取！',
          落点: '其他',
          日期: today,
          状态: '待选择',
          彩蛋: true,
        };
        C.最近 = [{ 名称: GACHA_EGG_NAME, 品阶: '彩', 日期: today }, ...(Array.isArray(C.最近) ? C.最近 : [])].slice(0, 50);
        out.push(eggCard);
        continue;
      }
    }

    let tier = gfRollTable(gachaOddsTable(C.未出彩), rand);
    if (C.距金保底 <= 1 && up(tier) < up('金')) tier = '金';
    else if (C.距红保底 <= 1 && up(tier) < up('红')) tier = '红';

    C.距红保底 = up(tier) >= up('红') ? 10 : Math.max(1, C.距红保底 - 1);
    C.距金保底 = up(tier) >= up('金') ? 50 : Math.max(1, C.距金保底 - 1);
    C.未出彩 = tier === '彩' ? 0 : C.未出彩 + 1;
    C.累计 += 1;

    const reward = gfRollPoolReward({ pool, luckLib, stat, gfType: '抽奖', tier, source: '抽奖', rand, seen, batch });
    gfPushPending(G, reward, part);
    if (reward && reward.名称 && !seen.has(reward.名称)) {
      seen.add(reward.名称);
      seenList.push(reward.名称);
    }
    C.最近 = [{ 名称: reward.名称, 品阶: tier, 日期: today }, ...(Array.isArray(C.最近) ? C.最近 : [])].slice(0, 50);
    out.push(reward);
  }
  C.已出 = seenList.slice(-4000);
  // ADR 0024（Q2=A）：面板互动抽卡时暂留待入账供玩家在万界商店勾选转化点数，发下一轮消息前（beforeGeneration）再自动直入剩余超额常规物资
  const autoSettled = (opts && opts.deferBulk) ? [] : gfAutoSettleBulk(stat);
  return { ok: true, out, egg: triggeredEgg, autoSettledCount: autoSettled.length };
}

function gachaPickEgg(stat, payload = {}) {
  const G = stat && stat.金手指;
  const C = G && G.抽奖;
  if (!C || typeof C !== 'object') return { ok: false, why: '找不到抽奖数据' };
  if (!C.待选彩蛋) return { ok: false, why: '当前没有待领取的「咕咕的视奸」彩蛋' };
  const part = (stat.时空 && stat.时空.当前部) || null;
  const today = (stat.时空 && stat.时空.外界日期) || '';
  const choice = String(payload.选项 || '').trim();
  const luckLib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;

  let reward = null;
  if (choice === '超神武魂') {
    const souls = stat.主角 && gfIsPlainObj(stat.主角.武魂) ? stat.主角.武魂 : null;
    const soulNames = souls ? Object.keys(souls) : [];
    const target = (payload.目标 && souls && souls[payload.目标]) ? String(payload.目标).trim() : (soulNames[0] || '');
    if (target && souls && gfIsPlainObj(souls[target])) {
      const w = souls[target];
      w.品质 = '超神级';
      w.获得 = { ...(gfIsPlainObj(w.获得) ? w.获得 : {}), 方式: '后天进化·咕咕彩蛋赐福', 日期: today || (w.获得 && w.获得.日期) || null };
      if (!w.进化) w.进化 = { 自: target };
      reward = {
        名称: '咕咕赐福·超神武魂',
        品阶: '彩',
        来源: '抽奖',
        出处: '作者咕咕',
        说明: `「咕咕的视奸」彩蛋：武魂「${target}」已直晋超神级品质（保留原魂环并本源升华，场外彩蛋豁免限制）。`,
        落点: '武魂',
        日期: today,
      };
    } else {
      reward = {
        名称: '咕咕赐福·超神本源',
        品阶: '彩',
        来源: '抽奖',
        出处: '作者咕咕',
        说明: '「咕咕的视奸」彩蛋：令主武魂或魂兽核心血脉本源直接蜕变为超神级品质（场外彩蛋合法豁免）。',
        落点: '武魂',
        日期: today,
      };
    }
  } else if (choice === '百万年凶兽环') {
    reward = {
      名称: '咕咕私藏·百万年凶兽环',
      品阶: '彩',
      来源: '抽奖',
      出处: '作者咕咕',
      说明: '「咕咕的视奸」彩蛋：无视承受上限直接获得100万年橙金色凶兽魂环（附四魂技；未缺环则升既有最高环至百万年凶兽或存为待融环晶）。',
      落点: '魂环',
      日期: today,
    };
  } else if (choice === '百万年凶兽骨') {
    reward = {
      名称: '咕咕私藏·百万年凶兽骨',
      品阶: '彩',
      来源: '抽奖',
      出处: '作者咕咕',
      说明: '「咕咕的视奸」彩蛋：直接无损融合一块100万年凶兽外附魂骨（外附已占则化任一空缺部位百万年凶兽魂骨，附两大凶兽骨技）。',
      落点: '魂骨',
      日期: today,
    };
  } else if (choice === '自选彩阶气运') {
    const ownedObj = (stat.主角 && stat.主角.气运 && stat.主角.气运.词条) || {};
    const pendingLuck = (G.待入账 || []).filter((r) => r && r.状态 === '待入账' && r.落点 === '气运' && r.词条);
    const totalOwned = new Set(Object.keys(ownedObj).concat(pendingLuck.map((r) => r.名称))).size;
    const rbOwned = Object.values(ownedObj).filter((x) => x && x.品阶 === '彩').length + pendingLuck.filter((r) => r.品阶 === '彩').length;
    if (totalOwned >= 9) return { ok: false, why: '气运词条已满 9 条上限，请改选武魂、百万年魂环或魂骨' };
    if (rbOwned >= 2) return { ok: false, why: '彩阶气运词条已满 2 个上限，请改选武魂、百万年魂环或魂骨' };
    const cands = gachaRainbowCandidates(luckLib, stat);
    if (!cands.length) return { ok: false, why: '暂无可继续获取的彩阶词条，请改选另外三项大礼' };
    const wantName = String(payload.目标 || '').trim();
    const picked = (wantName && cands.find((x) => x.名称 === wantName)) || cands[0];
    reward = {
      名称: picked.名称,
      品阶: '彩',
      来源: '抽奖',
      出处: '作者咕咕',
      说明: `「咕咕的视奸」彩蛋赐予彩阶气运：${picked.简介}`,
      落点: '气运',
      日期: today,
      词条: {
        品阶: '彩',
        类别: picked.类别,
        效果: picked.效果,
        代价: picked.代价 || null,
        状态: '生效',
        晋阶: null,
        化解: null,
        死劫: null,
      },
    };
  } else {
    return { ok: false, why: '请从四项彩蛋大礼中挑一个' };
  }

  C.待选彩蛋 = false;
  const pushed = gfPushPending(G, reward, part);
  C.最近 = [{ 名称: pushed.名称, 品阶: '彩', 日期: today }, ...(Array.isArray(C.最近) ? C.最近 : [])].slice(0, 50);
  return { ok: true, 奖励: pushed, 选项: choice };
}

/** 万界商店 · 待入账奖品即时转化为万界点数（立即可在商店兑换心仪奇珍，无需等下一轮） */
function gachaShopChoices(G) {
  const list = Array.isArray(G && G.待入账) ? G.待入账 : [];
  return list.flatMap((item, index) => {
    if (!item || item.状态 !== '待入账') return [];
    const unitPts = gachaSellPointsOf(item.名称, item);
    if (!(unitPts > 0)) return [];
    const qty = Math.max(1, Math.round(Number(item.数量) || 1));
    return [{
      index,
      name: item.名称,
      grade: item.品阶 || '白',
      drop: item.落点 || '其他',
      qty,
      unitPts,
      souvenir: gachaIsSouvenir(item.名称, item),
    }];
  });
}

let _convertedThisFloor = new Set();

function gachaShopConvert(stat, payload = {}) {
  const G = stat && stat.金手指;
  const C = G && G.抽奖;
  if (!C || typeof C !== 'object') return { ok: false, why: '找不到抽奖数据' };
  const list = Array.isArray(G.待入账) ? G.待入账 : [];
  const req = Array.isArray(payload.amounts) ? payload.amounts : [];
  if (!req.length) return { ok: false, why: '请先勾选要转化的待入账奖品' };
  const takeMap = new Map();
  let totalPts = 0, totalCnt = 0;
  const convertedNames = [];
  for (const entry of req) {
    const idx = Array.isArray(entry) ? Number(entry[0]) : Number(entry && entry.idx);
    const qty = Array.isArray(entry) ? Number(entry[1]) : Number(entry && entry.qty);
    const wantName = !Array.isArray(entry) && entry && entry.名称 ? String(entry.名称).trim() : '';
    if (!Number.isInteger(idx) || idx < 0 || idx >= list.length || takeMap.has(idx)) {
      return { ok: false, why: '待入账清单已变化，请重新勾选' };
    }
    const row = list[idx];
    if (!row || row.状态 !== '待入账' || (wantName && row.名称 !== wantName)) {
      return { ok: false, why: '待入账清单已变化，请重新勾选' };
    }
    const have = Math.max(1, Math.round(Number(row.数量) || 1));
    const take = Math.round(qty);
    if (!Number.isInteger(take) || take < 1 || take > have) {
      return { ok: false, why: `「${row.名称}」数量已变化，请重新勾选` };
    }
    const unitPts = gachaSellPointsOf(row.名称, row);
    if (!(unitPts > 0)) return { ok: false, why: `「${row.名称}」不可转化为万界点数` };
    takeMap.set(idx, take);
    totalCnt += take;
    totalPts += unitPts * take;
    convertedNames.push(row.名称);
  }
  const curPts = Math.max(0, Math.round(Number(C.万界点数) || 0));
  if (!Number.isSafeInteger(curPts + totalPts)) return { ok: false, why: '万界点数超过安全上限' };
  G.待入账 = list.flatMap((row, idx) => {
    if (!takeMap.has(idx)) return [row];
    const have = Math.max(1, Math.round(Number(row.数量) || 1));
    const rem = have - takeMap.get(idx);
    if (rem <= 0) return [];
    const nextRow = { ...row };
    if (rem > 1) nextRow.数量 = rem; else delete nextRow.数量;
    return [nextRow];
  });
  C.万界点数 = curPts + totalPts;
  for (const nm of convertedNames) _convertedThisFloor.add(nm);
  return {
    ok: true,
    count: totalCnt,
    points: totalPts,
    万界点数: C.万界点数,
    converted: convertedNames,
    message: `已转化 ${totalCnt} 件奖品，立即获得 +${totalPts} 万界点数（当前 ${C.万界点数} 点）`,
  };
}

function gachaShopBuy(stat, payload = {}, catalog = null) {
  const G = stat && stat.金手指;
  const C = G && G.抽奖;
  if (!C || typeof C !== 'object') return { ok: false, why: '找不到抽奖数据' };
  const wantName = String((payload && (payload.name || payload.名称)) || '').trim();
  if (!wantName) return { ok: false, why: '未指定要兑换的商品' };
  const items = Array.isArray(catalog) ? catalog : gachaShopCatalog();
  const product = items.find((x) => x && x.名称 === wantName);
  if (!product) return { ok: false, why: `万界商店中未找到「${wantName}」` };
  const price = gachaBuyPriceOf(product);
  const curPts = Math.max(0, Math.round(Number(C.万界点数) || 0));
  if (curPts < price) return { ok: false, why: `万界点数不足（需要 ${price} 点，当前 ${curPts} 点）` };
  if ((G.待入账 || []).length >= 999) return { ok: false, why: '待入账清单已满，请先结算或转化部分奖品' };
  const part = (stat.时空 && stat.时空.当前部) || null;
  const today = (stat.时空 && stat.时空.外界日期) || '';
  const rawDrop = product.落点 === '面板' ? '其他' : (product.落点 || '行囊');
  const drop = gfFixDropTarget(rawDrop, part);
  const reward = {
    名称: product.名称,
    品阶: product.品阶 || '白',
    出处: product.出处 || '斗罗',
    来源: '商店',
    说明: product.说明 || '',
    落点: drop,
    日期: today,
  };
  if (product.类别 || product.种类) reward.类别 = product.类别 || product.种类;
  if (product.限制) reward.限制 = product.限制;
  if (gachaIsSouvenir(product.名称, product)) reward.特价点数 = 1;
  const pushed = gfPushPending(G, reward, part);
  C.万界点数 = curPts - price;
  return {
    ok: true,
    商品: pushed,
    花费: price,
    万界点数: C.万界点数,
    message: `已兑换「${product.名称}」（-${price} 点，已入待入账，剩余 ${C.万界点数} 点）`,
  };
}

function gachaStampBagGrades(after, before) {
  if (!after || !gfIsPlainObj(after.行囊) || !before || !before.金手指 || !Array.isArray(before.金手指.待入账)) return;
  for (const rw of before.金手指.待入账) {
    if (!rw || rw.落点 !== '行囊' || !Object.prototype.hasOwnProperty.call(GACHA_SHOP_RATES, rw.品阶)) continue;
    const item = after.行囊[rw.名称];
    if (!gfIsPlainObj(item)) continue;
    const prevQty = before.行囊 && gfIsPlainObj(before.行囊[rw.名称]) ? Math.max(1, Number(before.行囊[rw.名称].数量) || 1) : 0;
    const curQty = Math.max(1, Number(item.数量) || 1);
    if (curQty > prevQty && !gachaItemGrade('', item, [])) {
      item.品级 = `${rw.品阶}阶`;
    }
  }
}

const GF_DEF = {
  schema(z, K, tones) {
    const recShape = {
      名称: K.str('', 40),
      品阶: K.pick(GF_REWARD_TIERS, '白'),
      日期: K.str('', 24),
    };
    const gachaShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      券: K.int(1, 0, 999),
      万界点数: K.int(0, 0, Number.MAX_SAFE_INTEGER),
      上次免费: K.strNull(null, 24),
      累计: K.int(0, 0, 999999),
      距红保底: K.int(10, 0, 10),
      距金保底: K.int(50, 0, 50),
      未出彩: K.int(0, 0, 999999),
      彩蛋已出: K.bool(false),
      待选彩蛋: K.bool(false),
      已出: K.strList(4000, 40),
      最近: K.headList(recShape, 50),
    }));
    return gfBlockSchema(z, '抽奖', { 抽奖: gachaShape }, null, tones);
  },

  onUpdated(after, before) {
    const G = after && after.金手指;
    if (!G || G.类型 !== '抽奖' || !G.抽奖) return;
    gachaStampBagGrades(after, before);
    const prevC = before && gfIsPlainObj(before.金手指) && before.金手指.类型 === '抽奖' && gfIsPlainObj(before.金手指.抽奖)
      ? before.金手指.抽奖 : null;
    // 脚本字段防 AI 篡改（券允许 AI 按任务奖惩改，其余全由脚本维护）
    if (prevC) {
      G.抽奖.万界点数 = Math.max(0, Math.round(Number(prevC.万界点数) || 0));
      G.抽奖.上次免费 = prevC.上次免费;
      G.抽奖.累计 = prevC.累计;
      G.抽奖.距红保底 = prevC.距红保底;
      G.抽奖.距金保底 = prevC.距金保底;
      G.抽奖.未出彩 = prevC.未出彩;
      G.抽奖.彩蛋已出 = !!prevC.彩蛋已出;
      G.抽奖.待选彩蛋 = !!prevC.待选彩蛋;
      G.抽奖.已出 = JSON.parse(JSON.stringify(prevC.已出 || []));
      G.抽奖.最近 = JSON.parse(JSON.stringify(prevC.最近 || []));
    }
    const today = (after.时空 && after.时空.外界日期) || '';
    const todayKey = dateKey(today);
    if (todayKey == null) return;
    const prevPart = before && before.时空 && before.时空.当前部;
    const curPart = after.时空 && after.时空.当前部;
    const crossedPart = !!(prevPart && curPart && prevPart !== curPart);
    const lastKey = dateKey(G.抽奖.上次免费);
    if (lastKey == null || crossedPart) {
      G.抽奖.上次免费 = today;
      return;
    }
    // PR #1：按两次结算相差的自然日数每日补发 1 张免费券；跳时闭关单轮封顶 60 张，跨部转场不补
    const elapsedDays = dayNo(todayKey) - dayNo(lastKey);
    if (elapsedDays > 0) {
      const hasSkipSummary = !!(after.时空 && after.时空.跳时总结 && String(after.时空.跳时总结).trim());
      const grant = (hasSkipSummary || elapsedDays > 60) ? Math.min(60, elapsedDays) : elapsedDays;
      G.抽奖.券 = Math.min(999, G.抽奖.券 + grant);
      G.抽奖.上次免费 = today;
    }
  },

  async act(action, payload, stat, env) {
    if (action === '抽奖') {
      const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
      return gachaDraw(stat, payload && payload.n, payload && typeof payload.rand === 'function' ? payload.rand : Math.random, { pool, deferBulk: true });
    }
    if (action === '选彩蛋') return gachaPickEgg(stat, payload || {});
    if (action === '奖品转化') return gachaShopConvert(stat, payload || {});
    if (action === '商店购买') {
      const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
      return gachaShopBuy(stat, payload || {}, gachaShopCatalog(pool));
    }
    return { ok: false, why: `抽奖不支持操作：${action}` };
  },

  async beforeGeneration(env) {
    // 玩家点发送生成下一轮正文前：将仍留在待入账的超额（>12件）常规物资自动直入行囊/钱包/气运，并对已转化奖品挂一次防写回提醒
    if (!env || typeof env.settleBeforeSend !== 'function') return;
    await env.settleBeforeSend((stat) => gfAutoSettleBulk(stat));
    if (_convertedThisFloor.size && typeof injectPrompts === 'function') {
      const names = [..._convertedThisFloor].slice(0, 20).join('、');
      _convertedThisFloor.clear();
      try {
        injectPrompts([{
          id: 'dl-shop-conversion', position: 'in_chat', depth: 0, role: 'system', should_scan: false,
          content: `玩家已将「${names}」等抽到的奖品在万界商店转化为万界点数。请严格仅按当前 金手指.待入账 仍存在的条目落地，切勿把已转化的奖品写回主角身上。`,
        }], { once: true });
      } catch (_) { /* ignore */ }
    }
  },

  onWorldbookUpdated() {
    gachaInvalidateExtPool();
  },

  onSync(_stat, env) {
    if (!env || !env.W) return;
    if (!env.W.__DL_WANJIE_SHOP__) {
      env.W.__DL_WANJIE_SHOP__ = {
        rates: GACHA_SHOP_RATES,
        multiplier: GACHA_SHOP_MULT,
        isSouvenir: gachaIsSouvenir,
        gradeOf: (name, item) => gachaItemGrade(name, item),
        sellPointsOf: (name, item) => gachaSellPointsOf(name, item),
      };
    }
  },

  onDestroy(env) {
    _convertedThisFloor.clear();
    gachaInvalidateExtPool();
    if (env && env.W && env.W.__DL_WANJIE_SHOP__) {
      try { delete env.W.__DL_WANJIE_SHOP__; } catch (_) { /* ignore */ }
    }
  },

  bridge(env) {
    if (env && env.W && !env.W.__DL_WANJIE_SHOP__) {
      env.W.__DL_WANJIE_SHOP__ = {
        rates: GACHA_SHOP_RATES,
        multiplier: GACHA_SHOP_MULT,
        isSouvenir: gachaIsSouvenir,
        gradeOf: (name, item) => gachaItemGrade(name, item),
        sellPointsOf: (name, item) => gachaSellPointsOf(name, item),
      };
    }
    return {
      rates: GACHA_SHOP_RATES,
      multiplier: GACHA_SHOP_MULT,
      choices: gachaShopChoices,
      priceOf: gachaBuyPriceOf,
      sellPointsOf: (name, item) => gachaSellPointsOf(name, item),
      isSouvenir: gachaIsSouvenir,
      async catalog() {
        const pool = await gachaLoadMergedPool(() => (env && env.W && env.W.SillyTavern && env.W.SillyTavern.getContext ? env.W.SillyTavern.getContext() : null));
        return gachaShopCatalog(pool);
      },
    };
  },

  pageData() {
    return {
      eggName: GACHA_EGG_NAME,
      eggGreet: GACHA_EGG_GREET,
      rainbowTraits: (stat) => {
        const lib = typeof LUCK_LIB !== 'undefined' ? (typeof getLuckLib === 'function' ? getLuckLib(LUCK_LIB) : LUCK_LIB) : null;
        return gachaRainbowCandidates(lib, stat).map((e) => ({ 名称: e.名称, 类别: e.类别, 简介: e.简介, 效果: e.效果 }));
      },
    };
  },
};

const GF_PAGE = "/* 金手指 · 主页面代码的共用部分（状态栏系统页外壳 + 正文 <系统> 六皮标签）\n * build.py 把 本文件 + 页面/<类型>.js 拼起来，末尾加一句 return DLGF_PAGE_<类型>(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE))，\n * 整段由金手指脚本在主页面里用 new Function('GF', 'INFO', 'BRIDGE', 代码) 执行。\n * 视觉红线：无朱砂主色、无大圆角（≤4px）、无 emoji 图标、无远程资源、三档动效（full / reduced→lite / off）+ prefers-reduced-motion。\n */\nfunction DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['彩', '金', '红', '紫', '黄', '白'];\n  const SYS_KEY = { 未来模拟器: 'sim', 深蓝加点: 'pts', 诸天代打: 'hero', 签到打卡: 'sign', 抽奖: 'gacha', 跨时代聊天群: 'chat' };\n  const gfOf = (st) => (st && st.金手指 && typeof st.金手指 === 'object' ? st.金手指 : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && g.类型 === GF; };\n\n  function dayNo(s) {\n    const m = /(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日/u.exec(String(s || ''));\n    if (!m) return null;\n    const y0 = (m[1] ? -1 : 1) * Number(m[2]), mo = Number(m[3]), d = Number(m[4]);\n    const y = y0 - (mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((mo + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  const daysTo = (from, to) => { const a = dayNo(from), b = dayNo(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const m = /(\\d{1,2})月(\\d{1,2})日/u.exec(String(s || '')); return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}` : '—'; };\n  const year = (s) => { const m = /(前)?(\\d{1,9})年/u.exec(String(s || '')); return m ? (m[1] ? '前' : '') + m[2] : '—'; };\n  const tierIn = (text) => { const m = /([彩金红紫黄白])阶/u.exec(String(text || '')); return m ? m[1] : null; };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: '金手指写入桥不可用' }));\n  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || '面板操作写入最新 AI 楼层；重新生成或右滑这一层时，本层做过的签到、抽奖、加点等操作会一并撤销。';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  // ── 页头（含随时改口吻入口） ──\n  function head(G, o, kit) {\n    const tone = (G && G.口吻) || {};\n    const lock = disabled(kit);\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(tone.名字 || o.名字 || INFO.默认名 || '系统')}</b><span>${esc(G.类型)}${tone.预设 ? ' · ' + esc(tone.预设) : ' · 自定口吻'}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>改口吻</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    let curG = G;\n    root._syncSharedG = (nextG) => { if (nextG) curG = nextG; };\n    const notifyStat = (stat, action, extra) => {\n      if (stat && stat.金手指) curG = stat.金手指;\n      if (typeof root._onStatUpdate === 'function') root._onStatUpdate(stat, { action, ...(extra || {}) });\n      try {\n        if (typeof CustomEvent === 'function' && root.dispatchEvent) {\n          root.dispatchEvent(new CustomEvent('dl-gf-stat', { detail: { action, stat, ...(extra || {}) } }));\n        }\n      } catch (_) { /* ignore */ }\n    };\n    if (root && root.classList && root.classList.contains('jp-in')) {\n      const kids = root.children ? root.children.length : 0;\n      const waitMs = still(kit) ? 0 : (560 + Math.max(0, kids - 1) * 60);\n      if (waitMs <= 0) root.classList.remove('jp-in');\n      else setTimeout(() => { if (root && root.classList) root.classList.remove('jp-in'); }, waitMs);\n    }\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (btn && box) {\n      const isChat = (curG && curG.类型 === '跨时代聊天群') || !!(INFO && INFO.口吻预设 === '群主机器人');\n      const presets = Array.isArray(INFO && INFO.口吻预设)\n        ? INFO.口吻预设\n        : ((BRIDGE && BRIDGE.tones && (isChat ? BRIDGE.tones.群主机器人 : BRIDGE.tones.系统)) || []);\n      let open = false;\n      function renderBox() {\n        if (!open) { box.hidden = true; box.replaceChildren(); return; }\n        const tone = (curG && curG.口吻) || {};\n        box.hidden = false;\n        box.innerHTML = `<div class=\"jp-tone-in\">\n          <div class=\"jp-tone-row\">\n            <label><span>${isChat ? '机器人名' : '系统名'}</span><input type=\"text\" data-tk=\"名字\" maxlength=\"8\" value=\"${esc(tone.名字 || '')}\"></label>\n            <label><span>称呼${isChat ? '群友' : '你'}</span><input type=\"text\" data-tk=\"称呼\" maxlength=\"8\" value=\"${esc(tone.称呼 || '')}\"></label>\n          </div>\n          ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone.预设 === p.预设)}\">${esc(p.预设)}</button>`).join('')}</div>` : ''}\n          <label class=\"jp-tone-desc\"><span>性格与说话方式</span><textarea data-tk=\"描述\" maxlength=\"120\" rows=\"2\">${esc(tone.描述 || '')}</textarea></label>\n          <div class=\"jp-tone-acts\">\n            <button type=\"button\" class=\"jp-btn\" data-tone-cancel>取消</button>\n            <button type=\"button\" class=\"jp-btn pri\" data-tone-save>保存口吻</button>\n          </div>\n        </div>`;\n        let curPreset = tone.预设 || null;\n        const nmIn = box.querySelector('[data-tk=\"名字\"]');\n        const callIn = box.querySelector('[data-tk=\"称呼\"]');\n        const descIn = box.querySelector('[data-tk=\"描述\"]');\n        box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n          const p = presets[Number(b.dataset.tp)];\n          if (!p) return;\n          curPreset = p.预设;\n          nmIn.value = (isChat ? p.名字 : p.自称) || nmIn.value;\n          callIn.value = p.称呼 || callIn.value;\n          descIn.value = p.描述 || '';\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n        }));\n        descIn.addEventListener('input', () => {\n          curPreset = null;\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n        });\n        box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n        box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n          const r = await act('改口吻', { 名字: nmIn.value, 称呼: callIn.value, 预设: curPreset, 描述: descIn.value }, { deferRefresh: true });\n          if (!r.ok) { toast(root, r.why || '没存上'); return; }\n          if (r.stat && r.stat.金手指) {\n            curG = r.stat.金手指;\n            const t2 = curG.口吻 || {};\n            const nmEl = root.querySelector('.jp-nm b');\n            const subEl = root.querySelector('.jp-nm span');\n            if (nmEl) nmEl.textContent = t2.名字 || INFO.默认名 || '系统';\n            if (subEl) subEl.textContent = `${curG.类型}${t2.预设 ? ' · ' + t2.预设 : ' · 自定口吻'}`;\n            notifyStat(r.stat, '改口吻');\n          }\n          open = false;\n          renderBox();\n          toast(root, '口吻已更新，下一轮正文起生效');\n        });\n      }\n      btn.addEventListener('click', () => {\n        if (btn.disabled) return;\n        open = !open;\n        renderBox();\n      });\n    }\n    // 全金手指通用：待入账卡片的“舍弃/不学”与任务卡片的“两步确认删除”委托监听（走局部 swap，不触发整页重挂丢滚动）\n    if (!root.__dlLedgerBound) {\n      root.__dlLedgerBound = true;\n      root.addEventListener('click', async (e) => {\n        const tkDel = e.target && e.target.closest ? e.target.closest('[data-tk-del]') : null;\n        if (tkDel && !tkDel.disabled) {\n          const lock = disabled(kit);\n          if (lock) { toast(root, lock); return; }\n          const wrap = tkDel.closest('[data-tk-ctrl]');\n          if (!wrap) return;\n          const step = tkDel.dataset.tkDel;\n          if (step === 'arm') {\n            root.querySelectorAll('[data-tk-confirm]:not([hidden])').forEach((c) => {\n              c.hidden = true;\n              const arm = c.parentElement && c.parentElement.querySelector('[data-tk-del=\"arm\"]');\n              if (arm) arm.hidden = false;\n            });\n            tkDel.hidden = true;\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = false;\n            return;\n          }\n          if (step === 'cancel') {\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = true;\n            const arm = wrap.querySelector('[data-tk-del=\"arm\"]');\n            if (arm) arm.hidden = false;\n            return;\n          }\n          if (step === 'ok') {\n            tkDel.disabled = true;\n            const idx = Number(wrap.dataset.tkIdx);\n            const title = wrap.dataset.tkTitle || '';\n            const r = await act('删除任务', { idx: Number.isInteger(idx) ? idx : -1, 标题: title }, { deferRefresh: true });\n            if (!r.ok) {\n              tkDel.disabled = false;\n              toast(root, r.why || '删除任务失败');\n              return;\n            }\n            toast(root, `已删除任务「${r.标题 || title}」`);\n            if (r.stat && r.stat.金手指) {\n              swap(root, 'tasks', tasks(r.stat.金手指, r.stat, kit));\n              notifyStat(r.stat, '删除任务', { idx: Number.isInteger(idx) ? idx : -1, 标题: r.标题 || title });\n            }\n          }\n          return;\n        }\n        const dropBtn = e.target && e.target.closest ? e.target.closest('[data-drop-pending]') : null;\n        if (!dropBtn || dropBtn.disabled) return;\n        const lock = disabled(kit);\n        if (lock) { toast(root, lock); return; }\n        const rawIdx = Number(dropBtn.dataset.dropIdx);\n        const name = dropBtn.dataset.dropName || '';\n        dropBtn.disabled = true;\n        const r = await act('舍弃待入账', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, 名称: name }, { deferRefresh: true });\n        if (!r.ok) {\n          dropBtn.disabled = false;\n          toast(root, r.why || '舍弃失败');\n          return;\n        }\n        toast(root, `已舍弃「${r.名称 || name}」`);\n        if (r.stat && r.stat.金手指) {\n          swap(root, 'ledger', ledger(r.stat.金手指, 0));\n          notifyStat(r.stat, '舍弃待入账', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, 名称: r.名称 || name });\n        }\n      });\n    }\n  }\n\n  // ── 任务（支持全金手指通用两步确认手动删除） ──\n  function tasks(G, S, kit) {\n    const list = Array.isArray(G.任务) ? G.任务 : [];\n    const on = list.filter((t) => t.状态 === '进行中').length;\n    const today = S && S.时空 && S.时空.外界日期;\n    const lock = disabled(kit);\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">任务<em>进行中 ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t, idx) => {\n        const d = t.期限 === '不限' ? null : daysTo(today, t.期限);\n        const due = t.期限 === '不限' ? '不限期' : d == null ? short(t.期限) : d < 0 ? '已过期' : d === 0 ? '今日截止' : `剩 ${d} 天`;\n        const tier = tierIn(t.奖励);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t.类别)}\" data-s=\"${esc(t.状态)}\">\n          <span class=\"jp-tk-k\">${esc(t.类别)}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t.标题)}</b>${t.状态 === '进行中' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t.内容)}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\"` : ''}>${esc(t.奖励)}</span>${t.失败 && t.失败 !== '无' ? `<span class=\"l\">${esc(t.失败)}</span>` : ''}<span class=\"jp-tk-del\" data-tk-ctrl data-tk-idx=\"${idx}\" data-tk-title=\"${esc(t.标题)}\"><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"arm\" ${lock ? 'disabled' : ''}>删除</button><span data-tk-confirm hidden><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"ok\" ${lock ? 'disabled' : ''}>确认删除</button><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"cancel\">取消</button></span></span></div>\n          </div>\n          ${t.状态 !== '进行中' ? `<span class=\"jp-tk-stamp\">${t.状态 === '已完成' ? '完成' : '失败'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc((G.口吻 && G.口吻.名字) || '系统')}还没发任务。</p>`}\n    </section>`;\n  }\n\n  // ── 待入账 ──\n  function rewardCard(r, cls = '', opts = null) {\n    const cross = r.出处 && r.出处 !== '斗罗';\n    const qty = Number(r.数量) > 1 ? ` ×${Math.round(Number(r.数量))}` : '';\n    const canDrop = !!(opts && opts.canDrop && r.状态 === '待入账');\n    const dropLabel = r.落点 === '功法' ? '不学/舍弃' : '舍弃';\n    return `<article class=\"jp-rw ${cls}\"${r.品阶 ? ` data-tier=\"${esc(r.品阶)}\"` : ''}>\n      <div class=\"jp-rw-h\">${r.品阶 ? `<span class=\"jp-rw-t\">${esc(r.品阶)}</span>` : ''}<b>${esc(r.名称)}${esc(qty)}</b>${cross ? `<span class=\"jp-rw-x\">${r.彩蛋 ? '彩蛋 · ' : '跨界 · '}${esc(r.出处)}</span>` : ''}</div>\n      ${r.说明 ? `<p>${esc(r.说明)}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(r.落点 || '其他')}</span><span>${esc(r.来源 || '')} · ${short(r.日期)}</span>${r.状态 === '待入账' ? '<span class=\"wait\">等正文入账</span>' : ''}${canDrop ? `<button type=\"button\" class=\"jp-rw-drop\" data-drop-pending=\"1\" data-drop-idx=\"${opts.rawIdx}\" data-drop-name=\"${esc(r.名称)}\" title=\"直接从待入账移除（不返券不折钱）\">${dropLabel}</button>` : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0) {\n    // 待入账按时间追加在末尾，显示时最新排最前；保留原数组下标供精准舍弃\n    const raw = Array.isArray(G.待入账) ? G.待入账 : [];\n    const list = [];\n    for (let i = raw.length - 1; i >= 0; i -= 1) {\n      if (raw[i] && raw[i].状态 === '待入账') list.push({ r: raw[i], rawIdx: i });\n    }\n    const log = Array.isArray(G.入账记录) ? G.入账记录 : [];\n    const autoList = Array.isArray(G.直入摘要) ? G.直入摘要 : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">待入账<em>${list.length} 件待落地${autoList.length ? ` · 本层已直入 ${autoList.length} 件` : ''}</em></h5>\n      ${autoList.length ? `<p class=\"jp-none\" style=\"margin-bottom:8px;color:var(--ok)\">已自动入袋（已在背包/钱包/气运生效，下轮正文顺带概括）：${esc(autoList.slice(-12).join('、'))}${autoList.length > 12 ? ` 等 ${autoList.length} 件` : ''}</p>` : ''}\n      ${list.length ? `<div class=\"jp-lg\">${list.map((it, i) => rewardCard(it.r, i < freshCount ? 'new' : '', { canDrop: true, rawIdx: it.rawIdx })).join('')}</div>` : '<p class=\"jp-none\">没有等着入账的东西。</p>'}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 8).map((x) => `<li><b>${esc(x.名称)}</b><span>→ ${esc(x.落点)}</span><time>${short(x.日期)}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (nu && typeof nu.setAttribute === 'function') nu.setAttribute('data-swapped', '1');\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${iconPath}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  // ── 正文块头解析（契约 §3） ──\n  const BLOCK_META_KEYS = new Set(['类别', '标题', '人物', '出处', '阶段']);\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner).replace(/^\\n+|\\n+$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const m = /^\\s*([^｜|\\s]{1,6})[｜|](.*)$/u.exec(lines[i]);\n      if (!m || !BLOCK_META_KEYS.has(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  // ── 正文 <系统> 块渲染器（六个金手指共用，按 金手指.类型 换皮） ──\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st.金手指) || { 类型: GF, 口吻: { 名字: INFO.默认名 } };\n      const key = (INFO && INFO.key) || SYS_KEY[G.类型] || 'sim';\n      const tone = G.口吻 || {};\n      const cat = meta.类别 || '提示';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? '群公告' : '叮' }),\n          kit.h('span', { class: 'sx-nm', text: tone.名字 || G.类型 || '系统' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        meta.标题 ? kit.h('h5', { class: 'qt-sx-t', text: meta.标题 }) : null,\n        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  // ── 共用样式（自带 @property --qa、品阶色、系统色、关键帧、.jp 外壳与 <系统> 六皮） ──\n  const CSS = `\n@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n@keyframes qyHue{to{--qa:360deg}}\n@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO.色) ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO.色[0] || '#5FE3F0'};--s2:${INFO.色[1] || '#04141c'};--sg:color-mix(in srgb,${INFO.色[0] || '#5FE3F0'} 45%,transparent);--s3:${INFO.色[2] || '#FFD36B'}}` : ''}\n\n#dl-root .jp [data-tier=\"白\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp [data-tier=\"黄\"]{--c1:#FFF066;--c2:#C9A818;--cg:rgba(255,240,102,.38)}\n#dl-root .jp [data-tier=\"紫\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp [data-tier=\"红\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp [data-tier=\"金\"]{--c1:#FFAE34;--c2:#9E5608;--cg:rgba(255,174,52,.55)}\n#dl-root .jp [data-tier=\"彩\"]{--c1:#7CE8FF;--c2:#C97BFF;--cg:rgba(124,232,255,.48);--rb:linear-gradient(98deg,#FF6B8B 0%,#FFB84D 24%,#5CE6A0 50%,#4DC9FF 76%,#C97BFF 100%);--rb-tx:linear-gradient(95deg,#FF85A1 0%,#FFD166 26%,#6FF2B3 52%,#66D9FF 78%,#D896FF 100%)}\n#dl-root .jp [data-tier=\"纪念\"]{--c1:#FF8AD8;--c2:#9B5DE5;--cg:rgba(255,138,216,.42);--rb:linear-gradient(98deg,#FF7EB3 0%,#FFB86C 52%,#C98BFF 100%);--rb-tx:linear-gradient(95deg,#FF94C2 0%,#FFD08A 52%,#D8A6FF 100%)}\n#dl-root .jp [data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp [data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;--sans:\"Noto Sans SC\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp.jp-in>:not([data-swapped]){animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.16em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.2em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"「\" \"」\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.2em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.3em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.12em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.2em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.16em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n#dl-root .jp-chip[data-tier=\"彩\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.15),rgba(255,184,77,.12) 25%,rgba(92,230,160,.12) 50%,rgba(77,201,255,.15) 75%,rgba(201,123,255,.17));color:#8BE9FF;font-weight:700}\n#dl-root .jp-chip[data-tier=\"彩\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n#dl-root .jp-chip[data-tier=\"纪念\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,126,179,.15),rgba(255,184,108,.12) 52%,rgba(201,139,255,.16));color:#FF94C2;font-weight:700}\n#dl-root .jp-chip[data-tier=\"纪念\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk[data-c=\"主线\"]{--kc:var(--s1)}\n#dl-root .jp-tk[data-c=\"突发\"]{--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 11px/1 var(--serif);letter-spacing:.4em;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk[data-c=\"日常\"] .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk[data-c=\"突发\"] .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.06em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g[data-tier]{color:var(--c1)}#dl-root .jp-tk-f .g[data-tier=\"彩\"]{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}#dl-root .jp-tk-f .g::before{content:\"奖 \";color:var(--kc);-webkit-text-fill-color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"罚 \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk-del{margin-left:auto;display:inline-flex;align-items:center;gap:4px}\n#dl-root .jp-tk[data-s=\"已完成\"],#dl-root .jp-tk[data-s=\"已失败\"]{opacity:.55}\n#dl-root .jp-tk[data-s=\"已完成\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk[data-s=\"已失败\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.3em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk[data-s=\"已完成\"] .jp-tk-stamp{color:var(--ok)}#dl-root .jp-tk[data-s=\"已失败\"] .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}\n#dl-root .jp-rw[data-tier=\"彩\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 42%,rgba(201,123,255,.11) 70%,transparent 88%),rgba(0,0,0,.28)}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"]::before{background:linear-gradient(180deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 10px rgba(124,232,255,.55)}\n#dl-root .jp-rw[data-tier=\"金\"]::after,#dl-root .jp-rw[data-tier=\"彩\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root :is([data-tier=\"彩\"],[data-tier=\"纪念\"]) .jp-rw-t,#dl-root .jp-rw-t:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){background:var(--rb);color:#0b0c10}\n#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.08em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.06em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw-drop{margin-left:4px;padding:2px 8px;border:1px solid rgba(255,110,120,.42);border-radius:999px;background:rgba(255,90,95,.1);color:#ff9aa2;font:600 10.5px/1.35 var(--mono);cursor:pointer;transition:background .15s,border-color .15s,color .15s}\n#dl-root .jp-rw-drop:hover:not([disabled]){background:rgba(255,90,95,.24);border-color:rgba(255,110,120,.78);color:#ffd6da}\n#dl-root .jp-rw-drop[disabled]{opacity:.45;cursor:not-allowed}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:2px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;gap:10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2)}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono)}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.06em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n/* ── 正文 <系统> 标签六套皮肤 ── */\n[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.3em;color:var(--s1)}\n[data-dlp-theme] .sx-nm{font:700 13px/1 var(--dlp-serif,serif);letter-spacing:.2em;color:#fff}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--s2);background:var(--s1)}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.1em;color:#fff}\n[data-dlp-theme] .qt-sx[data-cat=\"警告\"] .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx[data-cat=\"任务失败\"] .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.1em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"签\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 26px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);animation:qyHue 4s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.1em}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:14px 16px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n/* 系统页 · 抽奖（金手指.抽奖）\n * 六色光柱：转盘按六色概率分段；红保底、金保底是两道充能魂环；支持单抽/十连/五十连与作者彩蛋「咕咕的视奸」四选一。\n */\nfunction DLGF_PAGE_抽奖(GF, INFO, BRIDGE, U) {\n  const ODDS = [['白', 38], ['黄', 28], ['紫', 20], ['红', 9.5], ['金', 4], ['彩', 0.5]];\n  const TC = { 白: '#F4F1EA', 黄: '#FFF066', 紫: '#C3A2F2', 红: '#F0565E', 金: '#FFAE34', 彩: '#7CE8FF' };\n  const RANK = ['白', '黄', '紫', '红', '金', '彩'];\n  const iconPath = '<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M12 3.5V12l6 6\"/><circle cx=\"12\" cy=\"12\" r=\"2\" fill=\"currentColor\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke-width=\"3\">\n    <defs><linearGradient id=\"dl-ga-mk-rb\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#FF6B8B\"/><stop offset=\"33%\" stop-color=\"#FFB84D\"/><stop offset=\"66%\" stop-color=\"#5CE6A0\"/><stop offset=\"100%\" stop-color=\"#C97BFF\"/></linearGradient></defs>\n    <g class=\"ga-mk\">${ODDS.map(([t], i) => `<path d=\"M0 -24 A24 24 0 0 1 ${(24 * Math.sin(Math.PI / 3)).toFixed(1)} ${(-24 * Math.cos(Math.PI / 3)).toFixed(1)}\" stroke=\"${t === '彩' ? 'url(#dl-ga-mk-rb)' : TC[t]}\" transform=\"rotate(${i * 60})\"/>`).join('')}</g>\n    <path d=\"M0-30v10\" stroke=\"currentColor\" stroke-width=\"2\"/><circle r=\"5\" fill=\"currentColor\"/>\n  </svg>`;\n\n  const P = (r, a) => [(r * Math.sin(a)).toFixed(2), (-r * Math.cos(a)).toFixed(2)];\n  function arc(r, a0, a1) {\n    const [x0, y0] = P(r, a0), [x1, y1] = P(r, a1);\n    return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;\n  }\n\n  let lastDraw = null; // { total, n, best, out, tally, autoCount }\n  let eggSel = { choice: '超神武魂', soul: '', luck: '' };\n  const RATES = (BRIDGE && BRIDGE.extra && BRIDGE.extra.rates) || { 白: 1, 黄: 3, 紫: 10, 红: 30, 金: 100, 彩: 300 };\n  const MULT = (BRIDGE && BRIDGE.extra && BRIDGE.extra.multiplier) || 5;\n  const shopState = {\n    open: false,\n    tab: 'buy',\n    tier: 'all',\n    kind: 'all',\n    work: 'all',\n    q: '',\n    limit: 48,\n    detail: '',\n    sel: new Map(), // pending index -> qty\n    cat: null,\n    loading: false,\n    buyScroll: 0,\n    sellScroll: 0,\n  };\n\n  function isSouvenirItem(x) {\n    if (!x) return false;\n    if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.isSouvenir === 'function') return BRIDGE.extra.isSouvenir(x.名称, x);\n    return x.纪念彩蛋 === true || Number(x.特价点数) === 1 || x.种类 === '彩蛋';\n  }\n  function priceOfItem(x) {\n    if (!x) return 0;\n    if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.priceOf === 'function') return BRIDGE.extra.priceOf(x);\n    if (isSouvenirItem(x)) return 1;\n    return (RATES[x.品阶] || 1) * MULT;\n  }\n  function shopChoicesOf(G) {\n    if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.choices === 'function') return BRIDGE.extra.choices(G);\n    const list = Array.isArray(G && G.待入账) ? G.待入账 : [];\n    return list.flatMap((it, index) => {\n      if (!it || it.状态 !== '待入账') return [];\n      const unitPts = isSouvenirItem(it) ? 1 : (RATES[it.品阶] || 0);\n      if (!(unitPts > 0)) return [];\n      return [{ index, name: it.名称, grade: it.品阶 || '白', drop: it.落点 || '其他', qty: Math.max(1, Number(it.数量) || 1), unitPts, souvenir: isSouvenirItem(it) }];\n    });\n  }\n  function pruneConvertSel(choices) {\n    const valid = new Map(choices.map((c) => [c.index, c]));\n    for (const [idx, qty] of [...shopState.sel.entries()]) {\n      const c = valid.get(idx);\n      if (!c) shopState.sel.delete(idx);\n      else if (qty > c.qty) shopState.sel.set(idx, c.qty);\n    }\n  }\n  function filteredCatalog() {\n    const src = Array.isArray(shopState.cat) ? shopState.cat : [];\n    const q = shopState.q.trim().toLowerCase();\n    return src.filter((x) => {\n      if (!x) return false;\n      const souv = isSouvenirItem(x);\n      if (shopState.tier === 'souvenir') { if (!souv) return false; }\n      else if (shopState.tier !== 'all') { if (souv || x.品阶 !== shopState.tier) return false; }\n      const kind = x.类别 || x.种类 || x.落点 || '其他';\n      if (shopState.kind !== 'all' && kind !== shopState.kind) return false;\n      const work = x.出处 || '斗罗';\n      if (shopState.work !== 'all' && work !== shopState.work) return false;\n      if (q) {\n        const hay = `${x.名称 || ''}\\n${work}\\n${kind}\\n${x.落点 || ''}\\n${x.说明 || ''}\\n${x.限制 || ''}`.toLowerCase();\n        if (!hay.includes(q)) return false;\n      }\n      return true;\n    });\n  }\n\n  function shopBuyBodyHtml(C, lock) {\n    if (!Array.isArray(shopState.cat)) {\n      return `<p class=\"jp-none\">${shopState.loading ? '正在载入诸天奇珍名录…' : '点上方「兑换奇珍」载入商店名录。'}</p>`;\n    }\n    const pts = Math.max(0, Number(C.万界点数) || 0);\n    const kinds = [...new Set(shopState.cat.map((x) => x && (x.类别 || x.种类 || x.落点 || '其他')).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'zh-CN'));\n    const workCounts = new Map();\n    for (const x of shopState.cat) {\n      if (!x) continue;\n      const w = x.出处 || '斗罗';\n      workCounts.set(w, (workCounts.get(w) || 0) + 1);\n    }\n    const works = [...workCounts.entries()].sort((a, b) => (a[0] === '斗罗' ? -1 : b[0] === '斗罗' ? 1 : b[1] - a[1]));\n    const matched = filteredCatalog();\n    const shown = matched.slice(0, shopState.limit);\n    const detailItem = shopState.detail ? shopState.cat.find((x) => x && x.名称 === shopState.detail) : null;\n    const tierTabs = [\n      ['all', '全部'],\n      ...RANK.map((t) => [t, `${t}阶 · ${RATES[t] * MULT}`]),\n      ['souvenir', '纪念彩蛋 · 1'],\n    ];\n    return `<div class=\"ga-sh-buy\">\n      <div class=\"ga-sh-tiers\">\n        ${tierTabs.map(([k, lb]) => {\n          const dt = k === 'souvenir' ? ' data-tier=\"纪念\"' : (RANK.includes(k) ? ` data-tier=\"${k}\"` : '');\n          return `<button type=\"button\" class=\"jp-chip${shopState.tier === k ? ' on' : ''}\"${dt} data-shop-tier=\"${k}\"><span>${U.esc(lb)}</span></button>`;\n        }).join('')}\n      </div>\n      <div class=\"ga-sh-flt\">\n        <select data-shop-kind aria-label=\"按种类筛选\">\n          <option value=\"all\">全部种类</option>\n          ${kinds.map((k) => `<option value=\"${U.esc(k)}\" ${shopState.kind === k ? 'selected' : ''}>${U.esc(k)}</option>`).join('')}\n        </select>\n        <select data-shop-work aria-label=\"按作品出处筛选\">\n          <option value=\"all\">全部出处（${works.length} 部）</option>\n          ${works.map(([w, cnt]) => `<option value=\"${U.esc(w)}\" ${shopState.work === w ? 'selected' : ''}>${U.esc(w)}（${cnt}）</option>`).join('')}\n        </select>\n        <input type=\"search\" data-shop-q value=\"${U.esc(shopState.q)}\" placeholder=\"搜名称 / 作品 / 效果 / 限制…\" aria-label=\"搜索万界商店\"/>\n      </div>\n      ${detailItem ? (() => {\n        const dp = priceOfItem(detailItem);\n        const ds = isSouvenirItem(detailItem);\n        const dk = detailItem.类别 || detailItem.种类 || detailItem.落点 || '奇珍';\n        return `<div class=\"ga-sh-dtl\" data-tier=\"${U.esc(ds ? '纪念' : (detailItem.品阶 || '白'))}\">\n          <div class=\"ga-sh-dtl-h\">\n            <span class=\"jp-rw-t\">${U.esc(ds ? '纪念' : (detailItem.品阶 || '白') + '阶')}</span>\n            <b>${U.esc(detailItem.名称)}</b>\n            <em>${U.esc(detailItem.出处 || '斗罗')} · ${U.esc(dk)} → ${U.esc(detailItem.落点 || '行囊')}</em>\n            <button type=\"button\" class=\"jp-tone-btn\" data-shop-dtl-close>关闭详情</button>\n          </div>\n          <p>${U.esc(detailItem.原始说明 || detailItem.说明 || '暂无说明')}</p>\n          ${detailItem.限制 ? `<p class=\"lim\">限制：${U.esc(detailItem.限制)}</p>` : ''}\n          ${ds ? '<p class=\"lim\">趣味纪念品（不入常规抽卡池，兑换与转化回收均固定为 1 万界点数）</p>' : ''}\n          <div class=\"ga-sh-dtl-f\">\n            <span>兑换价：<b>${dp}</b> 万界点数（当前 ${pts} 点）</span>\n            <button type=\"button\" class=\"jp-btn pri\" data-shop-buy=\"${U.esc(detailItem.名称)}\" ${lock || pts < dp ? 'disabled' : ''}>${pts < dp ? `点数不足（差 ${dp - pts} 点）` : `立即兑换 · -${dp} 点`}</button>\n          </div>\n        </div>`;\n      })() : ''}\n      ${shown.length ? `<div class=\"ga-sh-grid\">\n        ${shown.map((x) => {\n          const p = priceOfItem(x);\n          const souv = isSouvenirItem(x);\n          const kd = x.类别 || x.种类 || x.落点 || '奇珍';\n          const rawDesc = x.原始说明 || x.说明 || '';\n          return `<article class=\"ga-sh-it${shopState.detail === x.名称 ? ' sel' : ''}\" data-tier=\"${U.esc(souv ? '纪念' : (x.品阶 || '白'))}\" data-shop-inspect=\"${U.esc(x.名称)}\">\n            <div class=\"ga-sh-it-h\">\n              <span class=\"jp-rw-t\">${U.esc(souv ? '纪念' : x.品阶 || '白')}</span>\n              <b>${U.esc(x.名称)}</b>\n              <span class=\"pr\">${p}<small>点</small></span>\n            </div>\n            <div class=\"ga-sh-it-m\"><span>${U.esc(x.出处 || '斗罗')}</span><span>${U.esc(kd)} → ${U.esc(x.落点 || '行囊')}</span></div>\n            <p>${U.esc(rawDesc)}</p>\n            ${x.限制 ? `<p class=\"lim\">限：${U.esc(x.限制)}</p>` : ''}\n            <div class=\"ga-sh-it-f\">\n              <button type=\"button\" class=\"jp-tone-btn\" data-shop-inspect=\"${U.esc(x.名称)}\">详情</button>\n              <button type=\"button\" class=\"jp-tone-btn buy\" data-shop-buy=\"${U.esc(x.名称)}\" ${lock || pts < p ? 'disabled' : ''}>兑换</button>\n            </div>\n          </article>`;\n        }).join('')}\n      </div>` : '<p class=\"jp-none\">没有符合筛选条件的奇珍，换个筛选词试试。</p>'}\n      <div class=\"ga-sh-more\">\n        <span>共匹配 ${matched.length} 件奇珍（已显示 ${shown.length} 件）</span>\n        ${matched.length > shown.length ? `<button type=\"button\" class=\"jp-tone-btn\" data-shop-more>继续加载（还剩 ${matched.length - shown.length} 件）</button>` : ''}\n      </div>\n    </div>`;\n  }\n\n  function shopSellBodyHtml(G, lock) {\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    let selCnt = 0, selPts = 0;\n    for (const c of choices) {\n      const take = shopState.sel.get(c.index) || 0;\n      if (take > 0) { selCnt += take; selPts += take * c.unitPts; }\n    }\n    const tierStats = RANK.map((t) => {\n      const rows = choices.filter((c) => !c.souvenir && c.grade === t);\n      if (!rows.length) return null;\n      const cnt = rows.reduce((s, c) => s + c.qty, 0);\n      const pts = rows.reduce((s, c) => s + c.qty * c.unitPts, 0);\n      const allOn = rows.every((c) => (shopState.sel.get(c.index) || 0) === c.qty);\n      return { t, cnt, pts, allOn };\n    }).filter(Boolean);\n\n    return `<div class=\"ga-sh-sell\">\n      <p class=\"ga-sh-rate\">即时汇率：白 1 / 黄 3 / 紫 10 / 红 30 / 金 100 / 彩 300 点（纪念彩蛋固定 1 点）· 转化后立即到账万界点数，无需等下一轮</p>\n      ${choices.length ? `\n        <div class=\"ga-sh-tiers\">\n          ${tierStats.map((g) => `<button type=\"button\" class=\"jp-chip${g.allOn ? ' on' : ''}\" data-tier=\"${g.t}\" data-cv-tier=\"${g.t}\"><span>${g.t}阶 ×${g.cnt}（+${g.pts}）</span></button>`).join('')}\n          <button type=\"button\" class=\"jp-tone-btn\" data-cv-all=\"1\">全选</button>\n          <button type=\"button\" class=\"jp-tone-btn\" data-cv-all=\"0\">清空</button>\n        </div>\n        <div class=\"ga-cv-list\">\n          ${choices.map((c) => {\n            const take = shopState.sel.get(c.index) || 0;\n            return `<div class=\"ga-cv-row${take > 0 ? ' on' : ''}\" data-cv-row=\"${c.index}\" data-tier=\"${U.esc(c.souvenir ? '纪念' : c.grade)}\">\n              <button type=\"button\" class=\"ga-cv-chk\" data-cv-tog=\"${c.index}\" aria-pressed=\"${String(take > 0)}\" ${lock ? 'disabled' : ''}>${take > 0 ? '✓' : ''}</button>\n              <span class=\"jp-rw-t\">${U.esc(c.souvenir ? '纪念' : c.grade)}</span>\n              <b class=\"nm\" data-cv-tog=\"${c.index}\">${U.esc(c.name)}${c.qty > 1 ? ` <small>×${c.qty}</small>` : ''}</b>\n              <span class=\"to\">→ ${U.esc(c.drop)}</span>\n              ${c.qty > 1 ? `<span class=\"ga-cv-qty\">\n                <button type=\"button\" data-cv-step=\"-1\" data-cv-idx=\"${c.index}\" ${lock || take <= 0 ? 'disabled' : ''}>-</button>\n                <b>${take}</b>\n                <button type=\"button\" data-cv-step=\"1\" data-cv-idx=\"${c.index}\" ${lock || take >= c.qty ? 'disabled' : ''}>+</button>\n              </span>` : ''}\n              <span class=\"pts\">+${(take || c.qty) * c.unitPts}<small>点</small></span>\n            </div>`;\n          }).join('')}\n        </div>\n        <div class=\"ga-cv-act\">\n          <span data-cv-sum>已选 <b>${selCnt}</b> 件 · 立即入账 <b>+${selPts}</b> 万界点数</span>\n          <button type=\"button\" class=\"jp-btn pri\" data-cv-submit ${lock || !selCnt ? 'disabled' : ''}>立即转化为万界点数</button>\n        </div>\n      ` : '<p class=\"jp-none\">当前待入账清单中没有可转化的奖品（已入行囊的品阶物品也可直接去状态栏「行囊 → 批量管理」出售换点）。</p>'}\n    </div>`;\n  }\n\n  function syncSellDomInPlace(el, G, lock) {\n    if (!shopState.open || shopState.tab !== 'sell') return false;\n    const listEl = el.querySelector('.ga-cv-list');\n    if (!listEl) return false;\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    const rowNodes = listEl.querySelectorAll('[data-cv-row]');\n    if (rowNodes.length !== choices.length) return false;\n    let selCnt = 0, selPts = 0, allCnt = 0, allPts = 0;\n    for (const c of choices) {\n      const rowEl = listEl.querySelector(`[data-cv-row=\"${c.index}\"]`);\n      if (!rowEl) return false;\n      const take = shopState.sel.get(c.index) || 0;\n      allCnt += c.qty;\n      allPts += c.qty * c.unitPts;\n      if (take > 0) { selCnt += take; selPts += take * c.unitPts; }\n      rowEl.classList.toggle('on', take > 0);\n      const chk = rowEl.querySelector('.ga-cv-chk');\n      if (chk) {\n        chk.setAttribute('aria-pressed', String(take > 0));\n        chk.textContent = take > 0 ? '✓' : '';\n        chk.disabled = !!lock;\n      }\n      const qtyBox = rowEl.querySelector('.ga-cv-qty');\n      if (qtyBox) {\n        const dec = qtyBox.querySelector('[data-cv-step=\"-1\"]');\n        const inc = qtyBox.querySelector('[data-cv-step=\"1\"]');\n        const num = qtyBox.querySelector('b');\n        if (dec) dec.disabled = !!(lock || take <= 0);\n        if (inc) inc.disabled = !!(lock || take >= c.qty);\n        if (num) num.textContent = String(take);\n      }\n      const ptsEl = rowEl.querySelector('.pts');\n      if (ptsEl) ptsEl.innerHTML = `+${(take || c.qty) * c.unitPts}<small>点</small>`;\n    }\n    el.querySelectorAll('[data-cv-tier]').forEach((btn) => {\n      const t = btn.dataset.cvTier;\n      const rows = choices.filter((x) => !x.souvenir && x.grade === t);\n      const allOn = rows.length > 0 && rows.every((x) => (shopState.sel.get(x.index) || 0) === x.qty);\n      btn.classList.toggle('on', allOn);\n    });\n    const sellTab = el.querySelector('[data-shop-tab=\"sell\"]');\n    if (sellTab) sellTab.textContent = `待入账转化${allCnt ? `（${allCnt}件 / +${allPts}点）` : ''}`;\n    const sumEl = el.querySelector('[data-cv-sum]');\n    if (sumEl) sumEl.innerHTML = `已选 <b>${selCnt}</b> 件 · 立即入账 <b>+${selPts}</b> 万界点数`;\n    const subBtn = el.querySelector('[data-cv-submit]');\n    if (subBtn) subBtn.disabled = !!(lock || !selCnt);\n    return true;\n  }\n\n  function shopHtml(G, lock) {\n    const C = G.抽奖;\n    const pts = Math.max(0, Number(C.万界点数) || 0);\n    const choices = shopChoicesOf(G);\n    pruneConvertSel(choices);\n    const allCnt = choices.reduce((s, c) => s + c.qty, 0);\n    const allPts = choices.reduce((s, c) => s + c.qty * c.unitPts, 0);\n    return `<section class=\"jp-sec ga-shop\" data-part=\"shop\">\n      <h5 class=\"jp-st\">万界商店<em>即时点数 · 诸天四千奇珍兑换</em></h5>\n      <div class=\"ga-sh-bar\">\n        <div class=\"jp-seg\">\n          <button type=\"button\" data-shop-tab=\"buy\" aria-pressed=\"${String(shopState.open && shopState.tab === 'buy')}\">兑换奇珍</button>\n          <button type=\"button\" data-shop-tab=\"sell\" aria-pressed=\"${String(shopState.open && shopState.tab === 'sell')}\">待入账转化${allCnt ? `（${allCnt}件 / +${allPts}点）` : ''}</button>\n        </div>\n        <span class=\"ga-sh-bal\">万界点数 <b data-k=\"shop-pts\">${pts}</b><small>点</small></span>\n        ${shopState.open ? '<button type=\"button\" class=\"jp-tone-btn\" data-shop-close>收起</button>' : ''}\n      </div>\n      ${shopState.open ? (shopState.tab === 'sell' ? shopSellBodyHtml(G, lock) : shopBuyBodyHtml(C, lock)) : ''}\n    </section>`;\n  }\n\n  function altar(C, lock) {\n    let a = 0;\n    const segs = ODDS.map(([t, p]) => {\n      const da = Math.max(p, 1.6) / 100 * Math.PI * 2;\n      const s = `<path class=\"sg\" data-tier=\"${t}\" d=\"${arc(92, a + 0.01, a + da - 0.01)}\" style=\"stroke:${TC[t]}\"/>`;\n      a += da;\n      return s;\n    }).join('');\n    const red = Math.max(0, Math.min(1, (10 - C.距红保底) / 10));\n    const gold = Math.max(0, Math.min(1, (50 - C.距金保底) / 50));\n    const ringR = 66, ringG = 76;\n    const bonus = C.未出彩 >= 60 ? (C.未出彩 - 59) * 0.5 : 0;\n    const rbPct = Math.min(100, 0.5 + bonus).toFixed(1);\n    return `<section class=\"jp-sec ga-top\" data-part=\"altar\">\n      <div class=\"ga-wheel\">\n        <svg viewBox=\"-110 -110 220 220\" aria-hidden=\"true\">\n          <g class=\"ga-seg\">${segs}</g>\n          <circle r=\"${ringG}\" class=\"tr\"/><path class=\"pg gold\" d=\"${arc(ringG, 0, Math.max(0.001, gold) * Math.PI * 2 - 0.0001)}\"/>\n          <circle r=\"${ringR}\" class=\"tr\"/><path class=\"pg red\" d=\"${arc(ringR, 0, Math.max(0.001, red) * Math.PI * 2 - 0.0001)}\"/>\n          <g class=\"ga-tick\">${Array.from({ length: 60 }, (_, i) => `<path d=\"M0-${i % 5 ? 52 : 50}V-55\" transform=\"rotate(${i * 6})\"/>`).join('')}</g>\n        </svg>\n        <div class=\"ga-core\"><b data-k=\"tk\">${C.券}</b><span>张券</span></div>\n      </div>\n      <div class=\"ga-side\">\n        <div class=\"ga-pity\" data-c=\"red\"><i></i><b>${C.距红保底}</b><span>抽内必出红阶</span><em style=\"--p:${(red * 100).toFixed(0)}%\"></em></div>\n        <div class=\"ga-pity\" data-c=\"gold\"><i></i><b>${C.距金保底}</b><span>抽内必出金阶</span><em style=\"--p:${(gold * 100).toFixed(0)}%\"></em></div>\n        <div class=\"ga-pity\" data-c=\"rb\"><i></i><b>${C.未出彩}</b><span>抽未出彩 · 彩率 ${rbPct}%${C.未出彩 < 60 ? '（满 60 抽后开始加）' : ''}</span></div>\n        <div class=\"ga-go\">\n          <button type=\"button\" class=\"jp-btn\" data-n=\"1\" ${lock || C.券 < 1 ? 'disabled' : ''}>单抽<small>1 券</small></button>\n          <button type=\"button\" class=\"jp-btn pri\" data-n=\"10\" ${lock || C.券 < 10 ? 'disabled' : ''}>十连<small>10 券</small></button>\n          <button type=\"button\" class=\"jp-btn\" data-n=\"50\" ${lock || C.券 < 50 ? 'disabled' : ''}>五十连<small>50 券</small></button>\n        </div>\n        <p class=\"ga-free\">按经过的外界日每天补 1 张免费券（闭关单轮封顶 60） · 累计 ${C.累计} 抽${C.彩蛋已出 ? ' · 已遇咕咕彩蛋' : ''}</p>\n      </div>\n    </section>`;\n  }\n\n  function eggHtml(S, C, lock) {\n    if (!C || !C.待选彩蛋) return '<section class=\"jp-sec ga-egg\" data-part=\"egg\" hidden></section>';\n    const greet = (BRIDGE && BRIDGE.data && BRIDGE.data.eggGreet) || '又在玩卡？有没有好好休息，好好吃饭？这卡的作者咕咕隔着屏幕偷偷看你一眼，送你份四选一犯规小礼物！';\n    const souls = S && S.主角 && S.主角.武魂 && typeof S.主角.武魂 === 'object' ? Object.keys(S.主角.武魂) : [];\n    if (!eggSel.soul || !souls.includes(eggSel.soul)) eggSel.soul = souls[0] || '';\n    const rbs = BRIDGE && BRIDGE.data && typeof BRIDGE.data.rainbowTraits === 'function' ? BRIDGE.data.rainbowTraits(S) : [];\n    if (!eggSel.luck || !rbs.some((x) => x.名称 === eggSel.luck)) eggSel.luck = (rbs[0] && rbs[0].名称) || '';\n    const curRb = rbs.find((x) => x.名称 === eggSel.luck) || null;\n\n    const opts = [\n      { k: '超神武魂', t: '武魂直升超神级', d: souls.length ? '将指定武魂直接蜕变为超神级品质（保留原魂环）' : '赋予超神级本源武魂或令核心血脉直晋超神级' },\n      { k: '百万年凶兽环', t: '100万年凶兽魂环', d: '无视承受年限获得橙金色百万年凶兽环（附四魂技）' },\n      { k: '百万年凶兽骨', t: '100万年凶兽魂骨', d: '直接无损融合百万年凶兽外附或空缺部位魂骨' },\n      { k: '自选彩阶气运', t: '自选彩阶气运词条', d: rbs.length ? '从彩阶命格库任挑一条直接入命' : '当前彩阶词条已满或暂无可选' },\n    ];\n    return `<section class=\"jp-sec ga-egg\" data-part=\"egg\">\n      <div class=\"ga-egg-hd\"><span class=\"ga-egg-tag\">彩蛋 · 作者降临</span><h4>咕咕的视奸</h4></div>\n      <p class=\"ga-egg-msg\">「${U.esc(greet)}」</p>\n      <div class=\"ga-egg-grid\">\n        ${opts.map((o) => `<button type=\"button\" class=\"ga-egg-opt${eggSel.choice === o.k ? ' on' : ''}\" data-egg-choice=\"${U.esc(o.k)}\" ${lock || (o.k === '自选彩阶气运' && !rbs.length) ? 'disabled' : ''}>\n          <b>${U.esc(o.t)}</b><span>${U.esc(o.d)}</span>\n        </button>`).join('')}\n      </div>\n      ${eggSel.choice === '超神武魂' && souls.length > 1 ? `<div class=\"ga-egg-sub\"><span>选择晋升武魂：</span><div class=\"jp-seg\">${souls.map((sn) => `<button type=\"button\" data-egg-soul=\"${U.esc(sn)}\" aria-pressed=\"${String(eggSel.soul === sn)}\">${U.esc(sn)}</button>`).join('')}</div></div>` : ''}\n      ${eggSel.choice === '自选彩阶气运' && rbs.length ? `<div class=\"ga-egg-sub\"><span>选择彩阶词条：</span><select class=\"ga-egg-sel\" data-egg-luck>${rbs.map((x) => `<option value=\"${U.esc(x.名称)}\" ${eggSel.luck === x.名称 ? 'selected' : ''}>${U.esc(x.名称)}（${U.esc(x.类别)}）— ${U.esc(x.简介)}</option>`).join('')}</select>${curRb ? `<p class=\"ga-egg-eff\">${U.esc(curRb.效果)}</p>` : ''}</div>` : ''}\n      <div class=\"ga-egg-act\"><button type=\"button\" class=\"jp-btn pri\" data-egg-confirm ${lock ? 'disabled' : ''}>收下咕咕的这份心意（四选一锁定）</button></div>\n    </section>`;\n  }\n\n  function cardsHtml(out, flipped) {\n    return out.map((x, i) => `<div class=\"ga-card${flipped ? ' flip' : ''}${x.彩蛋 ? ' egg' : ''}\" data-tier=\"${U.esc(x.品阶)}\" style=\"--i:${i};--tc:${TC[x.品阶] || '#F4F1EA'}\"><div class=\"in\">\n      <div class=\"b\" aria-hidden=\"true\"><i></i></div>\n      <div class=\"f\"><span class=\"t\">${U.esc(x.彩蛋 ? '蛋' : x.品阶)}</span><b>${U.esc(x.名称)}</b>${x.彩蛋 ? '<em>彩蛋 · 作者咕咕</em>' : x.出处 && x.出处 !== '斗罗' ? `<em>跨界 · ${U.esc(x.出处)}</em>` : ''}${x.落点 === '气运' ? '<em class=\"qy\">气运词条</em>' : ''}</div>\n    </div></div>`).join('');\n  }\n\n  function stageHtml(C) {\n    const hit = lastDraw && lastDraw.total === C.累计 ? lastDraw : null;\n    if (!hit) {\n      return '<section class=\"jp-sec ga-stage\" data-part=\"stage\" hidden><div class=\"ga-pillars\"></div><div class=\"ga-cards\"></div><p class=\"ga-sum\"></p></section>';\n    }\n    const autoNote = hit.autoCount ? `（其中 ${hit.autoCount} 件常规物资已直接入袋，其余进待入账）` : '　已全部放进待入账';\n    return `<section class=\"jp-sec ga-stage done\" data-part=\"stage\" data-best=\"${U.esc(hit.best)}\" data-n=\"${hit.n}\">\n      <div class=\"ga-pillars\"></div>\n      <div class=\"ga-cards\">${cardsHtml(hit.out, true)}</div>\n      <p class=\"ga-sum\">本次：${U.esc(hit.tally)}${U.esc(autoNote)}</p>\n    </section>`;\n  }\n\n  function odds() {\n    return `<section class=\"jp-sec ga-odds\"><details><summary class=\"jp-st\">概率与保底<em>点开看 · 诸天万界三千奇珍</em></summary>\n      <ul class=\"ga-od\">${ODDS.slice().reverse().map(([t, p]) => `<li data-tier=\"${t}\"><i></i><b>${t}阶</b><span>${p}%</span><em style=\"--w:${(Math.max(p, 0.8) / 38 * 100).toFixed(1)}%\"></em></li>`).join('')}</ul>\n      <p class=\"jp-none\">10 抽必出红及以上，50 抽必出金及以上；未出彩满 60 抽后每抽彩率 +0.5%。已抽到过的奖品大幅降权优先出新品，十连按出处与落点打散，功法出率克制且重名功法自动改抽同阶非功法。紫阶及以上有一成转为同品阶气运词条；待入账中不想要的功法或物品可随时点「舍弃」。另有极低几率触发每局一次的隐藏彩蛋「咕咕的视奸」。</p>\n    </details></section>`;\n  }\n\n  function recent(C) {\n    const list = Array.isArray(C.最近) ? C.最近 : [];\n    return `<section class=\"jp-sec\" data-part=\"recent\"><h5 class=\"jp-st\">最近出货<em>最多 50 条 · 已解锁 ${Array.isArray(C.已出) ? C.已出.length : 0} 种</em></h5>\n      ${list.length ? `<ol class=\"ga-rc\">${list.slice(0, 15).map((r) => `<li data-tier=\"${U.esc(r.品阶)}\"><i></i><b>${U.esc(r.名称)}</b><time>${U.short(r.日期)}</time></li>`).join('')}</ol>` : '<p class=\"jp-none\">还没抽过。</p>'}</section>`;\n  }\n\n  function say(G) {\n    const C = G.抽奖, c = (G.口吻 && G.口吻.称呼) || '宿主';\n    if (C.待选彩蛋) return `${c}，触发作者彩蛋「咕咕的视奸」啦！快在上面四选一挑份礼物吧。`;\n    if (C.距红保底 <= 3) return `${c}，再抽 ${C.距红保底} 次必出红阶。`;\n    return `${c}现有 ${C.券} 张抽奖券，单抽、十连还是五十连？`;\n  }\n\n  let busy = false;\n  async function draw(el, stateRef, kit, n, rerenderShop) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    const prevS = stateRef.cur;\n    const prevList = Array.isArray(prevS && prevS.金手指 && prevS.金手指.待入账) ? prevS.金手指.待入账.slice() : [];\n    const btns = [...el.querySelectorAll('.ga-go [data-n]')];\n    btns.forEach((b) => { b.disabled = true; });\n    try {\n      const r = await U.act('抽奖', { n }, { deferRefresh: true });\n      if (!r.ok) {\n        U.toast(el, r.why || '抽奖失败');\n        busy = false;\n        const curTickets = ((U.gfOf(stateRef.cur) || {}).抽奖 || {}).券 || 0;\n        btns.forEach((b) => { b.disabled = curTickets < Number(b.dataset.n); });\n        return;\n      }\n      const nextS = r.stat || stateRef.cur;\n      stateRef.cur = nextS;\n      const nextG = U.gfOf(nextS);\n      if (typeof el._syncSharedG === 'function') el._syncSharedG(nextG);\n      if (r.autoSettledCount > 0 && shopState.sel.size > 0 && Array.isArray(nextG && nextG.待入账)) {\n        const wanted = [...shopState.sel.entries()].map(([k, qty]) => ({ item: prevList[k], qty })).filter((w) => w.item);\n        const nextSel = new Map();\n        const used = new Set();\n        for (const w of wanted) {\n          const hitIdx = nextG.待入账.findIndex((it, idx) => !used.has(idx) && it && it.状态 === '待入账' && it.名称 === w.item.名称 && (it.落点 || '其他') === (w.item.落点 || '其他') && (it.品阶 || '白') === (w.item.品阶 || '白'));\n          if (hitIdx >= 0) {\n            used.add(hitIdx);\n            const maxQ = Math.max(1, Number(nextG.待入账[hitIdx].数量) || 1);\n            nextSel.set(hitIdx, Math.min(w.qty, maxQ));\n          }\n        }\n        shopState.sel = nextSel;\n      }\n      const out = r.out || [];\n      const best = out.reduce((m, x) => (RANK.indexOf(x.品阶) > RANK.indexOf(m) ? x.品阶 : m), '白');\n      const tally = RANK.slice().reverse().map((t) => [t, out.filter((x) => x.品阶 === t).length]).filter(([, k]) => k).map(([t, k]) => `${t}×${k}`).join('  ');\n      lastDraw = { total: nextG.抽奖.累计, n, best, out, tally, autoCount: r.autoSettledCount || 0 };\n      const settleDom = () => {\n        const curS2 = stateRef.cur;\n        const curG2 = U.gfOf(curS2);\n        if (!curG2) return;\n        U.swap(el, 'altar', altar(curG2.抽奖, U.disabled(kit)));\n        U.swap(el, 'egg', eggHtml(curS2, curG2.抽奖, U.disabled(kit)));\n        if (typeof rerenderShop === 'function') rerenderShop();\n        else U.swap(el, 'shop', shopHtml(curG2, U.disabled(kit)));\n        U.swap(el, 'recent', recent(curG2.抽奖));\n        U.swap(el, 'ledger', U.ledger(curG2, out.length));\n        U.roll(el.querySelector('[data-k=\"tk2\"]'), curG2.抽奖.券, kit);\n        U.roll(el.querySelector('[data-k=\"wjpt\"]'), curG2.抽奖.万界点数 || 0, kit);\n        const call = (curG2.口吻 && curG2.口吻.称呼) || '宿主';\n        const line = r.egg\n          ? `${call}，抽中隐藏彩蛋「咕咕的视奸」了！快去上方四选一领礼物吧！`\n          : RANK.indexOf(best) >= 4\n            ? `${call}，出${best}阶了！全部奖品已稳稳收妥。`\n            : RANK.indexOf(best) >= 3\n              ? `红光一闪，${call}手气不错。`\n              : `结果已全部入账，下一次会更好。`;\n        U.typeIn(el.querySelector('.jp-say'), line, kit);\n      };\n\n      if (U.still(kit)) {\n        U.swap(el, 'stage', stageHtml(nextG.抽奖));\n        settleDom();\n        busy = false;\n        U.syncBar();\n        return;\n      }\n\n      const st = el.querySelector('.ga-stage');\n      st.hidden = false;\n      st.dataset.best = best;\n      st.dataset.n = String(n);\n      st.classList.remove('go', 'done');\n      void st.offsetWidth;\n      const pil = st.querySelector('.ga-pillars');\n      const cards = st.querySelector('.ga-cards');\n      pil.innerHTML = out.slice(0, 15).map((x, i) => `<i data-tier=\"${U.esc(x.品阶)}\" style=\"--i:${i};--tc:${TC[x.品阶] || '#F4F1EA'}\"></i>`).join('');\n      cards.innerHTML = cardsHtml(out, false);\n      st.querySelector('.ga-sum').textContent = '';\n      if (st.scrollIntoView) st.scrollIntoView({ block: 'nearest', behavior: 'smooth' });\n      const step = n > 10 ? 45 : n > 1 ? 160 : 0;\n      const lead = n > 10 ? 420 : 720;\n      st.classList.add('go');\n      out.forEach((x, i) => setTimeout(() => {\n        if (!el.isConnected) return;\n        const c = cards.children[i];\n        if (!c) return;\n        c.classList.add('flip');\n        if (RANK.indexOf(x.品阶) >= 4 || x.彩蛋) {\n          const hRect = el.getBoundingClientRect(), bRect = c.getBoundingClientRect();\n          U.burst(el, bRect.left - hRect.left + bRect.width / 2, bRect.top - hRect.top + bRect.height / 2,\n            x.品阶 === '彩' || x.彩蛋 ? ['#FF6B8B', '#FFB84D', '#5CE6A0', '#4DC9FF', '#C97BFF'] : ['#FFAE34', '#FFD98E', '#fff'], kit, n > 10 ? 12 : 24, 105);\n          el.classList.remove('ga-flash');\n          void el.offsetWidth;\n          el.classList.add('ga-flash');\n        }\n      }, lead + i * step));\n      setTimeout(() => {\n        busy = false;\n        if (el.isConnected) {\n          const autoNote = r.autoSettledCount ? `（其中 ${r.autoSettledCount} 件常规物资已直接入袋，其余进待入账）` : '　已全部放进待入账';\n          st.querySelector('.ga-sum').textContent = `本次：${tally}${autoNote}`;\n          settleDom();\n        }\n        U.syncBar();\n      }, lead + Math.max(0, out.length - 1) * step + 520);\n    } catch (e) {\n      busy = false;\n      U.toast(el, '抽奖出错：' + ((e && e.message) || e));\n    }\n  }\n\n  async function confirmEgg(el, stateRef, kit, rerenderShop) {\n    if (busy) return;\n    const lock = U.disabled(kit);\n    if (lock) { U.toast(el, lock); return; }\n    busy = true;\n    try {\n      const target = eggSel.choice === '超神武魂' ? eggSel.soul : eggSel.choice === '自选彩阶气运' ? eggSel.luck : '';\n      const r = await U.act('选彩蛋', { 选项: eggSel.choice, 目标: target }, { deferRefresh: true });\n      if (!r || !r.ok) {\n        U.toast(el, (r && r.why) || '领取彩蛋失败');\n        return;\n      }\n      if (r.stat) {\n        stateRef.cur = r.stat;\n        const nextG = U.gfOf(stateRef.cur);\n        if (typeof el._syncSharedG === 'function') el._syncSharedG(nextG);\n        if (nextG) {\n          U.swap(el, 'egg', eggHtml(stateRef.cur, nextG.抽奖, U.disabled(kit)));\n          if (typeof rerenderShop === 'function') rerenderShop();\n          else U.swap(el, 'shop', shopHtml(nextG, U.disabled(kit)));\n          U.swap(el, 'recent', recent(nextG.抽奖));\n          U.swap(el, 'ledger', U.ledger(nextG, 1));\n        }\n      }\n      U.toast(el, `已收下「${r.奖励.名称}」！好好吃饭好好休息哦`);\n      U.syncBar();\n    } finally {\n      busy = false;\n    }\n  }\n\n  async function ensureShopCatalog(el, stateRef, kit, rerenderShop) {\n    if (Array.isArray(shopState.cat) || shopState.loading) return;\n    shopState.loading = true;\n    if (typeof rerenderShop === 'function') rerenderShop();\n    else U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n    try {\n      const cat = BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.catalog === 'function' ? await BRIDGE.extra.catalog() : [];\n      shopState.cat = Array.isArray(cat) ? cat : [];\n    } catch (_) {\n      shopState.cat = [];\n    } finally {\n      shopState.loading = false;\n      if (el.isConnected) {\n        if (typeof rerenderShop === 'function') rerenderShop();\n        else U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n      }\n    }\n  }\n\n  function page(S, kit) {\n    const stateRef = { cur: S };\n    let hadLiveGacha = false;\n    try {\n      const prev = typeof document !== 'undefined' && document.querySelector ? document.querySelector('#dl-root .jp[data-sys=\"gacha\"]') : null;\n      if (prev) {\n        hadLiveGacha = true;\n        const prevSell = prev.querySelector('.ga-cv-list');\n        if (prevSell) shopState.sellScroll = prevSell.scrollTop;\n        const prevBuy = prev.querySelector('.ga-sh-grid');\n        if (prevBuy) shopState.buyScroll = prevBuy.scrollTop;\n      }\n    } catch (_) { /* ignore */ }\n    const G0 = U.gfOf(stateRef.cur), C0 = G0.抽奖;\n    const lock = U.disabled(kit);\n    const m = U.motionOf(kit);\n    const el = U.frag(`<div class=\"jp${hadLiveGacha ? '' : ' jp-in'}\" data-sys=\"gacha\" data-motion=\"${m}\">\n      <div class=\"ga-bg\" aria-hidden=\"true\"></div>\n      ${U.lockBanner(lock)}\n      ${U.head(G0, { mark, stats: [{ k: 'tk2', v: C0.券, u: '张', label: '抽奖券' }, { k: 'wjpt', v: C0.万界点数 || 0, u: '点', label: '万界点数' }] }, kit)}\n      ${eggHtml(stateRef.cur, C0, lock)}\n      ${altar(C0, lock)}\n      ${stageHtml(C0)}\n      ${shopHtml(G0, lock)}\n      ${odds()}\n      ${recent(C0)}\n      ${U.tasks(G0, stateRef.cur, kit)}\n      ${U.ledger(G0)}\n      ${U.caveat()}\n    </div>`);\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', String(i)));\n    U.bindToneEditor(el, G0, kit);\n    const syncState = (nextS) => {\n      if (!nextS) return;\n      stateRef.cur = nextS;\n      if (typeof el._syncSharedG === 'function') el._syncSharedG(U.gfOf(nextS));\n    };\n    const restoreShopScroll = () => {\n      const nuSell = el.querySelector('.ga-cv-list');\n      if (nuSell && shopState.sellScroll > 0) nuSell.scrollTop = shopState.sellScroll;\n      const nuBuy = el.querySelector('.ga-sh-grid');\n      if (nuBuy && shopState.buyScroll > 0) nuBuy.scrollTop = shopState.buyScroll;\n    };\n    restoreShopScroll();\n    setTimeout(restoreShopScroll, 0);\n    el.addEventListener('scroll', (e) => {\n      const t = e && e.target;\n      if (!t || !t.classList) return;\n      if (t.classList.contains('ga-cv-list')) shopState.sellScroll = t.scrollTop;\n      else if (t.classList.contains('ga-sh-grid')) shopState.buyScroll = t.scrollTop;\n    }, true);\n    const rerenderShop = (keepFocusSelector) => {\n      let caret = null;\n      if (keepFocusSelector) {\n        const inp = el.querySelector(keepFocusSelector);\n        if (inp) caret = [inp.selectionStart, inp.selectionEnd];\n      }\n      const oldSell = el.querySelector('.ga-cv-list');\n      if (oldSell) shopState.sellScroll = oldSell.scrollTop;\n      const oldBuy = el.querySelector('.ga-sh-grid');\n      if (oldBuy) shopState.buyScroll = oldBuy.scrollTop;\n      U.swap(el, 'shop', shopHtml(U.gfOf(stateRef.cur), U.disabled(kit)));\n      restoreShopScroll();\n      if (keepFocusSelector) {\n        const inp = el.querySelector(keepFocusSelector);\n        if (inp) {\n          inp.focus();\n          if (caret && caret[0] != null) try { inp.setSelectionRange(caret[0], caret[1]); } catch (_) { /* ignore */ }\n        }\n      }\n    };\n    el._onStatUpdate = (nextS, meta) => {\n      if (!nextS) return;\n      const prevG = U.gfOf(stateRef.cur);\n      syncState(nextS);\n      if (meta && meta.action === '舍弃待入账') {\n        let cutIdx = Number.isInteger(meta.idx) ? meta.idx : -1;\n        const prevList = Array.isArray(prevG && prevG.待入账) ? prevG.待入账 : [];\n        const wantName = typeof meta.名称 === 'string' ? meta.名称.trim() : '';\n        if (!(cutIdx >= 0 && cutIdx < prevList.length && prevList[cutIdx] && prevList[cutIdx].状态 === '待入账' && (!wantName || prevList[cutIdx].名称 === wantName))) {\n          cutIdx = -1;\n          if (wantName) {\n            for (let i = prevList.length - 1; i >= 0; i -= 1) {\n              const it = prevList[i];\n              if (it && it.状态 === '待入账' && it.名称 === wantName) { cutIdx = i; break; }\n            }\n          }\n        }\n        if (cutIdx >= 0 && shopState.sel.size > 0) {\n          const nextSel = new Map();\n          for (const [k, v] of shopState.sel.entries()) {\n            if (k < cutIdx) nextSel.set(k, v);\n            else if (k > cutIdx) nextSel.set(k - 1, v);\n          }\n          shopState.sel = nextSel;\n        }\n        rerenderShop();\n      }\n    };\n    if (shopState.open && shopState.tab === 'buy' && !Array.isArray(shopState.cat)) {\n      ensureShopCatalog(el, stateRef, kit, rerenderShop);\n    }\n    el.addEventListener('click', async (e) => {\n      const G = U.gfOf(stateRef.cur);\n      const b = e.target.closest('.ga-go [data-n]');\n      if (b && !b.disabled) { draw(el, stateRef, kit, Number(b.dataset.n), rerenderShop); return; }\n      const ec = e.target.closest('[data-egg-choice]');\n      if (ec && !ec.disabled) {\n        eggSel.choice = ec.dataset.eggChoice;\n        U.swap(el, 'egg', eggHtml(stateRef.cur, G.抽奖, U.disabled(kit)));\n        return;\n      }\n      const es = e.target.closest('[data-egg-soul]');\n      if (es) {\n        eggSel.soul = es.dataset.eggSoul;\n        U.swap(el, 'egg', eggHtml(stateRef.cur, G.抽奖, U.disabled(kit)));\n        return;\n      }\n      if (e.target.closest('[data-egg-confirm]')) { confirmEgg(el, stateRef, kit, rerenderShop); return; }\n\n      // ── 万界商店交互 ──\n      const tabBtn = e.target.closest('[data-shop-tab]');\n      if (tabBtn) {\n        const nextTab = tabBtn.dataset.shopTab;\n        if (shopState.open && shopState.tab === nextTab) {\n          shopState.open = false;\n        } else {\n          shopState.open = true;\n          shopState.tab = nextTab;\n        }\n        rerenderShop();\n        if (shopState.open && shopState.tab === 'buy') ensureShopCatalog(el, stateRef, kit, rerenderShop);\n        return;\n      }\n      if (e.target.closest('[data-shop-close]')) {\n        shopState.open = false;\n        rerenderShop();\n        return;\n      }\n      const tierBtn = e.target.closest('[data-shop-tier]');\n      if (tierBtn) {\n        shopState.tier = tierBtn.dataset.shopTier;\n        shopState.limit = 48;\n        shopState.buyScroll = 0;\n        rerenderShop();\n        return;\n      }\n      if (e.target.closest('[data-shop-more]')) {\n        shopState.limit += 60;\n        rerenderShop();\n        return;\n      }\n      if (e.target.closest('[data-shop-dtl-close]')) {\n        shopState.detail = '';\n        rerenderShop();\n        return;\n      }\n      const buyBtn = e.target.closest('[data-shop-buy]');\n      if (buyBtn && !buyBtn.disabled) {\n        e.stopPropagation();\n        if (busy) return;\n        const lk = U.disabled(kit);\n        if (lk) { U.toast(el, lk); return; }\n        busy = true;\n        buyBtn.disabled = true;\n        try {\n          const r = await U.act('商店购买', { name: buyBtn.dataset.shopBuy }, { deferRefresh: true });\n          if (!r || !r.ok) {\n            U.toast(el, (r && r.why) || '兑换失败');\n            buyBtn.disabled = false;\n            return;\n          }\n          if (r.stat) syncState(r.stat);\n          const nextG = U.gfOf(stateRef.cur);\n          U.roll(el.querySelector('[data-k=\"wjpt\"]'), nextG.抽奖.万界点数 || 0, kit);\n          rerenderShop();\n          U.swap(el, 'ledger', U.ledger(nextG, 1));\n          U.toast(el, r.message || `已兑换「${buyBtn.dataset.shopBuy}」`);\n          U.syncBar();\n        } finally {\n          busy = false;\n        }\n        return;\n      }\n      const inspectEl = e.target.closest('[data-shop-inspect]');\n      if (inspectEl && !e.target.closest('button:not([data-shop-inspect])')) {\n        const nm = inspectEl.dataset.shopInspect;\n        shopState.detail = shopState.detail === nm ? '' : nm;\n        rerenderShop();\n        return;\n      }\n      const cvTier = e.target.closest('[data-cv-tier]');\n      if (cvTier) {\n        const t = cvTier.dataset.cvTier;\n        const rows = shopChoicesOf(G).filter((c) => !c.souvenir && c.grade === t);\n        const allOn = rows.length && rows.every((c) => (shopState.sel.get(c.index) || 0) === c.qty);\n        for (const c of rows) {\n          if (allOn) shopState.sel.delete(c.index);\n          else shopState.sel.set(c.index, c.qty);\n        }\n        if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        return;\n      }\n      const cvAll = e.target.closest('[data-cv-all]');\n      if (cvAll) {\n        if (cvAll.dataset.cvAll === '1') {\n          for (const c of shopChoicesOf(G)) shopState.sel.set(c.index, c.qty);\n        } else {\n          shopState.sel.clear();\n        }\n        if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        return;\n      }\n      const cvStep = e.target.closest('[data-cv-step]');\n      if (cvStep && !cvStep.disabled) {\n        const idx = Number(cvStep.dataset.cvIdx);\n        const delta = Number(cvStep.dataset.cvStep);\n        const row = shopChoicesOf(G).find((c) => c.index === idx);\n        if (row) {\n          const nextQty = Math.max(0, Math.min(row.qty, (shopState.sel.get(idx) || 0) + delta));\n          if (nextQty > 0) shopState.sel.set(idx, nextQty);\n          else shopState.sel.delete(idx);\n          if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        }\n        return;\n      }\n      const cvTog = e.target.closest('[data-cv-tog]');\n      if (cvTog && !cvTog.disabled) {\n        const idx = Number(cvTog.dataset.cvTog);\n        const row = shopChoicesOf(G).find((c) => c.index === idx);\n        if (row) {\n          if ((shopState.sel.get(idx) || 0) > 0) shopState.sel.delete(idx);\n          else shopState.sel.set(idx, row.qty);\n          if (!syncSellDomInPlace(el, G, U.disabled(kit))) rerenderShop();\n        }\n        return;\n      }\n      const cvSub = e.target.closest('[data-cv-submit]');\n      if (cvSub && !cvSub.disabled) {\n        if (busy) return;\n        const lk = U.disabled(kit);\n        if (lk) { U.toast(el, lk); return; }\n        const choices = shopChoicesOf(G);\n        const amounts = choices\n          .map((c) => ({ idx: c.index, 名称: c.name, qty: shopState.sel.get(c.index) || 0 }))\n          .filter((x) => x.qty > 0);\n        if (!amounts.length) return;\n        busy = true;\n        cvSub.disabled = true;\n        try {\n          const r = await U.act('奖品转化', { amounts }, { deferRefresh: true });\n          if (!r || !r.ok) {\n            U.toast(el, (r && r.why) || '转化失败');\n            cvSub.disabled = false;\n            return;\n          }\n          shopState.sel.clear();\n          if (r.stat) syncState(r.stat);\n          const nextG = U.gfOf(stateRef.cur);\n          U.roll(el.querySelector('[data-k=\"wjpt\"]'), nextG.抽奖.万界点数 || 0, kit);\n          rerenderShop();\n          U.swap(el, 'ledger', U.ledger(nextG));\n          U.toast(el, r.message || `已获得 +${r.points} 万界点数`);\n          U.syncBar();\n        } finally {\n          busy = false;\n        }\n      }\n    });\n    el.addEventListener('change', (e) => {\n      const sel = e.target.closest('[data-egg-luck]');\n      if (sel) {\n        eggSel.luck = sel.value;\n        U.swap(el, 'egg', eggHtml(stateRef.cur, U.gfOf(stateRef.cur).抽奖, U.disabled(kit)));\n        return;\n      }\n      const kSel = e.target.closest('[data-shop-kind]');\n      if (kSel) { shopState.kind = kSel.value; shopState.limit = 48; shopState.buyScroll = 0; rerenderShop(); return; }\n      const wSel = e.target.closest('[data-shop-work]');\n      if (wSel) { shopState.work = wSel.value; shopState.limit = 48; shopState.buyScroll = 0; rerenderShop(); }\n    });\n    el.addEventListener('input', (e) => {\n      const qInp = e.target.closest('[data-shop-q]');\n      if (qInp) {\n        shopState.q = qInp.value;\n        shopState.limit = 48;\n        shopState.buyScroll = 0;\n        rerenderShop('[data-shop-q]');\n      }\n    });\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(U.gfOf(stateRef.cur)), kit), 160);\n    return el;\n  }\n\n  function dock(S, kit) {\n    const C = S.金手指 && S.金手指.抽奖;\n    if (!C) return null;\n    if (C.待选彩蛋) {\n      return U.dockMark('gacha', iconPath, `彩蛋<i class=\"dot\"></i>`, 'hot',\n        '触发隐藏彩蛋「咕咕的视奸」！点开四选一领取', kit, INFO.页签);\n    }\n    return U.dockMark('gacha', iconPath, `${C.券}<small>券</small>`, C.券 ? '' : 'dim',\n      `抽奖 · ${C.券} 张券 · 距红保底 ${C.距红保底} · 距金保底 ${C.距金保底}`, kit, INFO.页签);\n  }\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"gacha\"]{background:radial-gradient(60% 45% at 50% 0%,rgba(255,179,65,.13),transparent 65%),radial-gradient(50% 40% at 100% 60%,rgba(217,107,255,.08),transparent 70%),linear-gradient(180deg,#120c1a,#07050b)}\n#dl-root .ga-bg{position:absolute;left:0;right:0;top:0;height:3px;z-index:2;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);animation:qyHue 4s linear infinite}\n#dl-root .ga-mk{transform-origin:0 0;animation:jpSpin 10s linear infinite}\n#dl-root .ga-top{display:grid;grid-template-columns:240px minmax(0,1fr);gap:24px;align-items:center}\n#dl-root .ga-wheel{position:relative;aspect-ratio:1}\n#dl-root .ga-wheel svg{width:100%;height:100%;overflow:visible}\n#dl-root .ga-seg{transform-origin:0 0;animation:jpSpin 40s linear infinite}\n#dl-root .ga-seg .sg{fill:none;stroke-width:9;filter:drop-shadow(0 0 4px currentColor)}\n#dl-root .ga-seg .sg[data-tier=\"彩\"]{stroke:#7CE8FF!important;animation:gaRb 2.6s linear infinite}\n@keyframes gaRb{0%{stroke:#FF6B8B}24%{stroke:#FFB84D}50%{stroke:#5CE6A0}76%{stroke:#4DC9FF}100%{stroke:#C97BFF}}\n#dl-root .ga-wheel .tr{fill:none;stroke:rgba(255,255,255,.06);stroke-width:6}\n#dl-root .ga-wheel .pg{fill:none;stroke-width:6;stroke-linecap:butt}\n#dl-root .ga-wheel .pg.red{stroke:#F0565E;filter:drop-shadow(0 0 6px #F0565E);animation:gaCharge 1.8s ease-in-out infinite}\n#dl-root .ga-wheel .pg.gold{stroke:#FFAE34;filter:drop-shadow(0 0 6px #FFAE34);animation:gaCharge 2.4s ease-in-out infinite}\n@keyframes gaCharge{50%{filter:drop-shadow(0 0 12px currentColor) brightness(1.4)}}\n#dl-root .ga-tick{stroke:rgba(255,179,65,.4);stroke-width:1}\n#dl-root .ga-core{position:absolute;inset:0;display:grid;place-content:center;text-align:center}\n#dl-root .ga-core b{font:800 44px/1 var(--mono);color:#fff;text-shadow:0 0 20px rgba(255,179,65,.7)}\n#dl-root .ga-core span{font:600 11px/1.8 var(--mono);letter-spacing:.3em;color:#FFB341}\n#dl-root .ga-pity{position:relative;display:grid;grid-template-columns:12px auto minmax(0,1fr);gap:10px;align-items:baseline;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05)}\n#dl-root .ga-pity i{width:10px;height:10px;align-self:center;border-radius:50%;border:2px solid}\n#dl-root .ga-pity[data-c=\"red\"] i{border-color:#F0565E;box-shadow:0 0 8px #F0565E}\n#dl-root .ga-pity[data-c=\"gold\"] i{border-color:#FFAE34;box-shadow:0 0 8px #FFAE34}\n#dl-root .ga-pity[data-c=\"rb\"] i{border-color:#7CE8FF;box-shadow:0 0 8px rgba(124,232,255,.65);animation:gaRbB 2.6s linear infinite}\n@keyframes gaRbB{0%{border-color:#FF6B8B}24%{border-color:#FFB84D}50%{border-color:#5CE6A0}76%{border-color:#4DC9FF}100%{border-color:#C97BFF}}\n#dl-root .ga-pity b{font:800 22px/1 var(--mono);color:#fff}\n#dl-root .ga-pity span{font-size:12px;color:var(--tx2)}\n#dl-root .ga-pity em{position:absolute;left:0;bottom:-1px;height:1px;width:var(--p);background:currentColor}\n#dl-root .ga-pity[data-c=\"red\"] em{color:#F0565E}#dl-root .ga-pity[data-c=\"gold\"] em{color:#FFAE34}\n#dl-root .ga-go{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}\n#dl-root .jp .ga-go .jp-btn{min-height:50px;padding:6px 20px;font-size:15px;flex-direction:column;gap:3px}\n#dl-root .jp .ga-go .jp-btn small{font:600 10px/1 var(--mono);letter-spacing:.1em;opacity:.75}\n#dl-root .jp .ga-go .jp-btn.pri{background:linear-gradient(100deg,#FFD27A,#FFB341 50%,#FF8A3D);color:#1a0d02;box-shadow:0 0 22px rgba(255,179,65,.5)}\n#dl-root .ga-free{margin-top:8px;font:500 11px/1.4 var(--mono);color:var(--tx3)}\n#dl-root .ga-egg{background:radial-gradient(80% 120% at 0% 0%,rgba(255,228,92,.18),transparent 60%),radial-gradient(80% 120% at 100% 100%,rgba(217,107,255,.16),transparent 60%),rgba(20,14,28,.92);border-top:2px solid #FFE45C;border-bottom:1px solid rgba(255,228,92,.4)}\n#dl-root .ga-egg-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n#dl-root .ga-egg-tag{padding:2px 8px;font:800 10.5px/1.4 var(--mono);color:#1a0d02;background:linear-gradient(90deg,#FFE45C,#FFB341,#FF7AD9)}\n#dl-root .ga-egg-hd h4{font:900 19px/1.2 var(--serif);letter-spacing:.16em;color:#FFF4B8;text-shadow:0 0 14px rgba(255,228,92,.55)}\n#dl-root .ga-egg-msg{padding:10px 12px;font:13.5px/1.7 var(--serif);color:#F7EFE0;background:rgba(0,0,0,.35);border-left:3px solid #FFE45C}\n#dl-root .ga-egg-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}\n#dl-root .jp .ga-egg-opt{display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:10px 12px;text-align:left;border:1px solid rgba(255,228,92,.28);background:rgba(255,255,255,.03);transition:border-color .2s,background .2s}\n#dl-root .jp .ga-egg-opt b{font:800 14px/1.3 var(--serif);color:#FFE45C}\n#dl-root .jp .ga-egg-opt span{font-size:12px;line-height:1.45;color:var(--tx2)}\n#dl-root .jp .ga-egg-opt.on{border-color:#FFE45C;background:rgba(255,228,92,.14);box-shadow:0 0 16px rgba(255,228,92,.22)}\n#dl-root .jp .ga-egg-opt[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .ga-egg-sub{margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--tx2)}\n#dl-root .ga-egg-sel{width:100%;padding:7px 10px;font:13px/1.4 var(--sans);color:var(--tx);background:#09070f;border:1px solid rgba(255,228,92,.45)}\n#dl-root .ga-egg-eff{padding:6px 10px;font-size:12px;color:#FFF4B8;background:rgba(255,228,92,.07);border-left:2px solid #FFE45C}\n#dl-root .ga-egg-act{margin-top:12px;display:flex;justify-content:flex-end}\n#dl-root .ga-stage{position:relative;min-height:190px;overflow:hidden;background:radial-gradient(70% 90% at 50% 100%,rgba(255,179,65,.12),transparent 70%)}\n#dl-root .ga-stage[data-best=\"金\"]{background:radial-gradient(70% 90% at 50% 100%,rgba(255,174,52,.28),transparent 70%)}\n#dl-root .ga-stage[data-best=\"彩\"]{background:radial-gradient(70% 90% at 50% 100%,rgba(124,232,255,.26),rgba(201,123,255,.16) 45%,transparent 72%)}\n#dl-root .ga-pillars{position:absolute;left:20px;right:20px;bottom:0;top:0;display:flex;justify-content:center;gap:4%;pointer-events:none}\n#dl-root .ga-pillars i{flex:0 1 26px;height:100%;background:linear-gradient(0deg,var(--tc),color-mix(in srgb,var(--tc) 30%,transparent) 50%,transparent);filter:blur(5px);opacity:0;transform-origin:50% 100%;transform:scaleY(0)}\n#dl-root .ga-pillars i[data-tier=\"彩\"]{background:linear-gradient(0deg,#FF6B8B,#FFB84D 22%,#5CE6A0 46%,#4DC9FF 70%,#C97BFF 88%,transparent)}\n#dl-root .ga-stage.go .ga-pillars i{animation:gaPillar 1.6s calc(var(--i) * 60ms) cubic-bezier(.2,.7,.2,1) forwards}\n@keyframes gaPillar{0%{opacity:0;transform:scaleY(0)}40%{opacity:1;transform:scaleY(1)}100%{opacity:.18;transform:scaleY(1)}}\n#dl-root .ga-pillars i[data-tier=\"白\"],#dl-root .ga-pillars i[data-tier=\"黄\"]{flex-basis:14px}\n#dl-root .ga-cards{position:relative;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;perspective:900px}\n#dl-root .ga-stage[data-n=\"1\"] .ga-cards{grid-template-columns:minmax(0,220px);justify-content:center}\n#dl-root .ga-card{height:118px}\n#dl-root .ga-card .in{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.2,.7,.2,1)}\n#dl-root .ga-card.flip .in{transform:rotateY(180deg)}\n#dl-root .ga-card .b,#dl-root .ga-card .f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}\n#dl-root .ga-card .b{display:grid;place-items:center;background:repeating-linear-gradient(45deg,#2a1a08 0 6px,#1a1006 6px 12px);border:1px solid rgba(255,179,65,.45)}\n#dl-root .ga-card .b i{width:28px;height:28px;border:2px solid #FFB341;transform:rotate(45deg);box-shadow:0 0 10px rgba(255,179,65,.6)}\n#dl-root .ga-card .f{transform:rotateY(180deg);display:flex;flex-direction:column;justify-content:flex-end;gap:3px;padding:10px;border:1px solid color-mix(in srgb,var(--tc) 55%,transparent);background:linear-gradient(0deg,color-mix(in srgb,var(--tc) 30%,#0b0810),#0b0810 85%);overflow:hidden}\n#dl-root .ga-card[data-tier=\"彩\"] .f,#dl-root .ga-card.egg .f{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(155deg,rgba(255,107,139,.22),rgba(77,201,255,.18) 48%,rgba(201,123,255,.22) 82%),#0b0810}\n#dl-root .ga-card .f::before{content:\"\";position:absolute;left:0;right:0;top:0;height:3px;background:var(--tc);box-shadow:0 0 12px var(--tc)}\n#dl-root .ga-card[data-tier=\"彩\"] .f::before,#dl-root .ga-card.egg .f::before{background:linear-gradient(90deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 12px rgba(124,232,255,.55)}\n#dl-root .ga-card[data-tier=\"金\"] .f::after,#dl-root .ga-card[data-tier=\"彩\"] .f::after,#dl-root .ga-card.egg .f::after{content:\"\";position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,241,184,.35) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 2.4s cubic-bezier(.2,.7,.2,1) infinite}\n#dl-root .ga-card .t{position:absolute;right:8px;top:8px;font:900 22px/1 var(--serif);color:var(--tc);text-shadow:0 0 10px var(--tc)}\n#dl-root .ga-card[data-tier=\"彩\"] .t,#dl-root .ga-card.egg .t{background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none;filter:drop-shadow(0 0 6px rgba(124,232,255,.5))}\n#dl-root .ga-card .f b{position:relative;font:700 13px/1.35 var(--serif);color:#fff}\n#dl-root .ga-card .f em{position:relative;font:600 10px/1.3 var(--mono);font-style:normal;color:#D96BFF}\n#dl-root .ga-card .f em.qy{color:#E9D9A6}\n#dl-root .ga-sum{margin-top:12px;text-align:center;font:600 12.5px/1.4 var(--mono);color:#FFB341;letter-spacing:.06em;min-height:1.4em}\n#dl-root .jp.ga-flash::after{content:\"\";position:absolute;inset:0;z-index:40;background:radial-gradient(circle,rgba(255,240,200,.5),transparent 70%);pointer-events:none;animation:gaFlash .6s ease-out forwards}\n@keyframes gaFlash{from{opacity:1}to{opacity:0}}\n#dl-root .ga-odds summary{cursor:pointer;list-style:none}#dl-root .ga-odds summary::-webkit-details-marker{display:none}\n#dl-root .ga-odds summary::-webkit-details-marker{display:none}\n#dl-root .ga-od{display:grid;gap:4px;margin:0 0 10px;padding:0;list-style:none}\n#dl-root .ga-od li{display:grid;grid-template-columns:10px 44px 50px minmax(0,1fr);gap:10px;align-items:center;font-size:12px}\n#dl-root .ga-od li i{width:8px;height:8px;background:var(--c1);transform:rotate(45deg)}\n#dl-root .ga-od li[data-tier=\"彩\"] i{background:conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-od li b{color:var(--c1);font-family:var(--serif)}#dl-root .ga-od li[data-tier=\"彩\"] b{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}#dl-root .ga-od li span{font-family:var(--mono);color:var(--tx2)}\n#dl-root .ga-od li em{height:4px;width:var(--w);background:var(--c1);box-shadow:0 0 6px var(--c1)}\n#dl-root .ga-od li[data-tier=\"彩\"] em{background:var(--rb);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-rc{display:grid;gap:3px;margin:0;padding:0;list-style:none}\n#dl-root .ga-rc li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;font-size:12.5px}\n#dl-root .ga-rc i{width:8px;height:8px;background:var(--c1);transform:rotate(45deg);box-shadow:0 0 6px var(--c1)}\n#dl-root .ga-rc li[data-tier=\"彩\"] i{background:conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);box-shadow:0 0 8px rgba(124,232,255,.55)}\n#dl-root .ga-rc b{font-weight:500;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#dl-root .ga-rc time{font:500 11px var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-bar{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}\n#dl-root .ga-sh-bal{margin-left:auto;font:600 11.5px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-bal b{font-size:16px;color:var(--s1);margin:0 2px;font-variant-numeric:tabular-nums}\n#dl-root .ga-sh-buy,#dl-root .ga-sh-sell{margin-top:12px;display:flex;flex-direction:column;gap:10px}\n#dl-root .ga-sh-tiers{display:flex;flex-wrap:wrap;gap:6px;align-items:center}\n#dl-root .ga-sh-tiers .jp-chip{cursor:pointer;transition:background .18s,border-color .18s,color .18s}\n#dl-root .ga-sh-tiers .jp-chip.on{color:#0b0c10;background:var(--c1,var(--s1));border-color:var(--c1,var(--s1));font-weight:800}\n#dl-root .ga-sh-tiers .jp-chip.on:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){background:var(--rb);border-image:none;border-color:transparent;color:#0b0c10;box-shadow:0 0 14px var(--cg)}\n#dl-root .ga-sh-tiers .jp-chip.on:is([data-tier=\"彩\"],[data-tier=\"纪念\"])>span{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:#0b0c10;-webkit-text-fill-color:#0b0c10}\n#dl-root .ga-sh-flt{display:grid;grid-template-columns:140px 180px minmax(0,1fr);gap:8px}\n#dl-root .ga-sh-flt select,#dl-root .ga-sh-flt input{width:100%;padding:6px 10px;font:12.5px/1.4 var(--sans);color:var(--tx);background:#07060d;border:1px solid var(--ln2);border-radius:0;outline:none}\n#dl-root .ga-sh-flt select:focus,#dl-root .ga-sh-flt input:focus{border-color:var(--s1)}\n#dl-root .ga-sh-dtl{padding:12px 14px;border:1px solid color-mix(in srgb,var(--c1,var(--s1)) 55%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,var(--s1)) 14%,transparent),rgba(0,0,0,.45))}\n#dl-root .ga-sh-dtl:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.13),rgba(77,201,255,.11) 46%,rgba(201,123,255,.12) 78%,rgba(0,0,0,.48))}\n#dl-root .ga-sh-dtl-h{display:flex;align-items:center;flex-wrap:wrap;gap:8px}\n#dl-root .ga-sh-dtl-h b{font:800 15px/1.35 var(--serif);color:#fff}\n#dl-root .ga-sh-dtl-h em{font:600 11px/1.4 var(--mono);font-style:normal;color:var(--tx2)}\n#dl-root .ga-sh-dtl-h button{margin-left:auto}\n#dl-root .ga-sh-dtl p{margin-top:6px;font-size:12.5px;line-height:1.65;color:var(--tx)}\n#dl-root .ga-sh-dtl p.lim{color:var(--warn);font-size:12px}\n#dl-root .ga-sh-dtl-f{margin-top:10px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-sh-dtl-f b{color:var(--s1);font-size:15px}\n#dl-root .ga-sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;max-height:460px;overflow-y:auto;padding-right:2px}\n#dl-root .ga-sh-it{display:flex;flex-direction:column;gap:5px;padding:9px 11px;border:1px solid color-mix(in srgb,var(--c1,#888) 28%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 10%,transparent),transparent 70%),rgba(0,0,0,.28);cursor:pointer;transition:border-color .18s,background .18s}\n#dl-root .ga-sh-it:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(105deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 45%,rgba(201,123,255,.11) 75%,transparent 92%),rgba(0,0,0,.3)}\n#dl-root .ga-sh-it:hover,#dl-root .ga-sh-it.sel{border-color:color-mix(in srgb,var(--c1,var(--s1)) 70%,transparent);background:linear-gradient(105deg,color-mix(in srgb,var(--c1,#888) 18%,transparent),rgba(0,0,0,.38))}\n#dl-root .ga-sh-it:is([data-tier=\"彩\"],[data-tier=\"纪念\"]):is(:hover,.sel){border-color:transparent;border-image:var(--rb) 1;box-shadow:0 0 14px var(--cg);background:linear-gradient(105deg,rgba(255,107,139,.18),rgba(77,201,255,.16) 48%,rgba(201,123,255,.18) 82%,rgba(0,0,0,.4))}\n#dl-root .ga-sh-it-h{display:flex;align-items:center;gap:6px}\n#dl-root .ga-sh-it-h b{font:700 13.5px/1.3 var(--serif);color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}\n#dl-root .ga-sh-it-h .pr{flex:none;font:800 12.5px/1 var(--mono);color:var(--s1)}\n#dl-root .ga-sh-it-h .pr small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-sh-it-m{display:flex;justify-content:space-between;gap:6px;font:600 10.5px/1.3 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-it p{font-size:12px;line-height:1.5;color:var(--tx2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}\n#dl-root .ga-sh-it p.lim{color:var(--warn);font-size:11px;-webkit-line-clamp:1}\n#dl-root .ga-sh-it-f{margin-top:auto;padding-top:4px;display:flex;justify-content:flex-end;gap:6px}\n#dl-root .jp .ga-sh-it-f .buy:not([disabled]){color:#140c02;background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-sh-more{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font:500 11.5px/1.4 var(--mono);color:var(--tx3)}\n#dl-root .ga-sh-rate{font:500 11.5px/1.5 var(--mono);color:var(--tx2);padding:7px 10px;background:rgba(255,179,65,.06);border-left:2px solid var(--s1)}\n#dl-root .ga-cv-list{display:grid;gap:5px;max-height:320px;overflow-y:auto}\n#dl-root .ga-cv-row{display:flex;align-items:center;gap:8px;padding:6px 10px;border:1px solid var(--ln);background:rgba(255,255,255,.02)}\n#dl-root .ga-cv-row.on{border-color:color-mix(in srgb,var(--c1,var(--s1)) 60%,transparent);background:color-mix(in srgb,var(--c1,var(--s1)) 9%,rgba(0,0,0,.25))}\n#dl-root .ga-cv-row.on:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.12),rgba(77,201,255,.10) 50%,rgba(201,123,255,.12)),rgba(0,0,0,.28)}\n#dl-root .ga-cv-chk{width:18px;height:18px;flex:none;display:grid;place-items:center;border:1px solid var(--ln2);font:800 11px/1 var(--mono);color:#120c02;background:transparent}\n#dl-root .ga-cv-row.on .ga-cv-chk{background:var(--s1);border-color:var(--s1)}\n#dl-root .ga-cv-row .nm{flex:1;min-width:0;font:600 13px/1.35 var(--serif);color:#fff;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#dl-root .ga-cv-row .nm small{font-family:var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .to{font:500 11px/1 var(--mono);color:var(--tx3);flex:none}\n#dl-root .ga-cv-qty{display:inline-flex;align-items:center;gap:4px;font:700 11.5px/1 var(--mono)}\n#dl-root .ga-cv-qty button{width:20px;height:20px;border:1px solid var(--ln2);color:var(--s1);display:grid;place-items:center}\n#dl-root .ga-cv-row .pts{flex:none;min-width:52px;text-align:right;font:800 12px/1 var(--mono);color:var(--s1)}\n#dl-root .ga-cv-row .pts small{font-size:10px;color:var(--tx3);margin-left:1px}\n#dl-root .ga-cv-act{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;padding-top:6px;border-top:1px solid var(--ln);font:600 12px/1.4 var(--mono);color:var(--tx2)}\n#dl-root .ga-cv-act b{color:var(--s1)}\n@container jp (max-width:560px){\n  #dl-root .ga-top{grid-template-columns:150px minmax(0,1fr);gap:14px}\n  #dl-root .ga-core b{font-size:30px}\n  #dl-root .ga-pity span{font-size:11px}\n  #dl-root .ga-go{grid-column:1/-1}#dl-root .jp .ga-go .jp-btn{flex:1}\n  #dl-root .ga-egg-grid{grid-template-columns:1fr}\n  #dl-root .ga-cards{grid-template-columns:repeat(2,minmax(0,1fr))}\n  #dl-root .ga-card{height:88px}\n  #dl-root .ga-sh-flt{grid-template-columns:1fr}\n  #dl-root .ga-sh-bal{margin-left:0;width:100%}\n}\n@container jp (max-width:400px){#dl-root .ga-top{grid-template-columns:1fr}#dl-root .ga-wheel{max-width:200px;margin:0 auto;width:100%}}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-seg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-bg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-mk,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-wheel .pg,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-pity[data-c=\"rb\"] i,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ga-card .f::after{animation:none!important}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { 系统: U.systemBlock },\n    bar: { tab: INFO.页签, iconPath, when: U.mine, page, dock },\n  };\n}\n\nreturn DLGF_PAGE_抽奖(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
/* 斗罗金手指·<类型>（酒馆助手脚本，模块方式加载）
 * build.py 在本段之前注入：
 *   import registerMvuSchema、GF（本金手指类型名）、共用/规则.js、共用/气运.js（+按需 气运词条库.js）、
 *   共用/金手指.js、共用/金手指数据/口吻预设.js（+按需奖池/名单等）、
 *   金手指/结构.js、金手指/通用.js、金手指/类型/<类型>.js（GF_DEF）、GF_PAGE（主页面代码，字符串）。
 * 六个金手指脚本一直开着，但只有“自己的”聊天才有动作（设计决定 §24、ADR 0008）：
 *   变量：结构一直登记着，只认 金手指.类型 等于本类型的数据，所以开局落笔写进去的那一刻就能接住；
 *         每轮更新结束再把关一次（类型不能改走或删掉，通用任务/待入账/入账记录校验，再交给 GF_DEF.onUpdated）。
 *   写入：前端面板的互动操作统一走本脚本的 act()，直接写最新 AI 楼层的 stat_data.金手指（D4）。
 *         查看历史快照、AI 生成中、已结局时一律拒绝写入。
 *   显示：当前聊天的金手指是本类型时，把块标签和状态栏页签登记到主页面，否则撤掉。
 *   世界书：金手指条目的开关由斗罗剧情窗口与开局统一写，这里不碰世界书。
 */
const NAME = `斗罗金手指·${GF}`;
const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
const D = W.document;
const GLOBAL = '__DL_GF_' + GF + '__';
const EVENTS = {
  CHAT_CHANGED: 'chat_id_changed', MESSAGE_RECEIVED: 'message_received', MESSAGE_SENT: 'message_sent', MESSAGE_SWIPED: 'message_swiped',
  MESSAGE_EDITED: 'message_edited', MESSAGE_UPDATED: 'message_updated', MESSAGE_DELETED: 'message_deleted',
  GENERATION_STARTED: 'generation_started', GENERATION_ENDED: 'generation_ended', GENERATION_STOPPED: 'generation_stopped',
};
const OPENING_KEY = '斗罗开局';

const stops = [];
function listen(name, fn) {
  if (!name) return;
  try {
    const r = eventOn(name, fn);
    stops.push(typeof r === 'function' ? r : r && typeof r.stop === 'function' ? () => r.stop() : () => {});
  } catch (e) { console.warn(`[${NAME}] 监听 ${name} 失败`, e); }
}
const on = (key, fn) => listen((window.tavern_events || W.tavern_events || {})[key] || EVENTS[key], fn);

// ───────── 变量结构 ─────────
const gfSchema = GF_DEF.schema(z, gfKit(z), typeof GF_TONES !== 'undefined' ? GF_TONES : null);
let liveVars = null;
const rootSchema = gfRootSchema(z, GF, gfSchema, () => (liveVars && liveVars.stat_data) || null);
function registerSchema() {
  try {
    const reg = W.__DL_EXT_SCHEMAS__ || (W.__DL_EXT_SCHEMAS__ = { core: {}, gf: {} });
    if (reg && reg.gf) reg.gf[GF] = gfSchema;
  } catch (_) { /* ignore */ }
  try { window.registerVariableSchema = undefined; } catch (_) {
    try { Object.defineProperty(window, 'registerVariableSchema', { value: undefined, configurable: true, writable: true }); } catch (__) { /* 只影响变量管理器显示 */ }
  }
  listen('mag_variable_initialized', (vars) => { liveVars = vars; });
  listen('mag_command_parsed_for_zod', (vars) => { liveVars = vars; });
  registerMvuSchema(rootSchema);
  listen('mag_variable_initialized', () => { liveVars = null; });
  listen('mag_command_parsed_for_zod', () => { liveVars = null; });
}

function guard(vars, before) {
  const after = vars && vars.stat_data;
  if (!after || typeof after !== 'object') return;
  const beforeStat = before && before.stat_data;
  const r = guardGf(GF, gfSchema, after, beforeStat);
  if (r) {
    after.金手指 = r.value;
    if (r.note) console.warn(`[${NAME}] ${r.note}`);
  }
  if (after.金手指 && after.金手指.类型 === GF) {
    const keep = JSON.parse(JSON.stringify(after.金手指));
    try {
      gfOnUpdatedCommon(GF, after, beforeStat);
      if (typeof GF_DEF.onUpdated === 'function') GF_DEF.onUpdated(after, beforeStat);
      const r2 = gfSchema.safeParse(after.金手指);
      after.金手指 = r2.success ? r2.data : keep;
    } catch (e) {
      after.金手指 = keep;
      console.error(`[${NAME}] 金手指更新处理出错，变量保持原样`, e);
    }
  }
}

// ───────── 读/写最新 AI 楼层变量（D4） ─────────
const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
const mvu = () => window.Mvu || W.Mvu || null;
function openingRecord() {
  try { const v = getVariables({ type: 'chat' }); const r = v && v[OPENING_KEY]; return r && typeof r === 'object' ? r : null; } catch (_) { return null; }
}
function latestAiFloor() {
  const c = ctx(), list = c && Array.isArray(c.chat) ? c.chat : [];
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const m = list[i];
    if (!m || m.is_user || m.is_system) continue;
    try {
      const M = mvu();
      const v = M && typeof M.getMvuData === 'function'
        ? M.getMvuData({ type: 'message', message_id: i })
        : getVariables({ type: 'message', message_id: i });
      if (v && v.stat_data && typeof v.stat_data === 'object' && Object.keys(v.stat_data).length) {
        return { floor: i, data: v, stat: v.stat_data };
      }
    } catch (_) { /* 这一层没有变量 */ }
  }
  return null;
}
function latestStat() {
  const hit = latestAiFloor();
  return hit ? hit.stat : null;
}
const active = () => chatGf(openingRecord(), latestStat()) === GF;

function disabledReason(kit) {
  if (kit && kit.floor != null) return '正在查看历史快照，切回最新楼层后再操作';
  try {
    if (W.DLStatusBar && W.DLStatusBar.state && W.DLStatusBar.state.floor != null) return '正在查看历史快照，切回最新楼层后再操作';
  } catch (_) { /* 无状态栏 */ }
  if (D && D.body && D.body.dataset && D.body.dataset.generating === 'true') return 'AI 正在生成，等本轮写完后再操作';
  if (D && D.documentElement && D.documentElement.hasAttribute('data-dlc-ended')) return '此局已终，不再操作';
  return '';
}

async function writeFloor(floor, data) {
  const M = mvu();
  if (M && typeof M.replaceMvuData === 'function') {
    await M.replaceMvuData(data, { type: 'message', message_id: floor });
    return;
  }
  if (typeof replaceVariables === 'function') {
    await replaceVariables(data, { type: 'message', message_id: floor });
    return;
  }
  throw new Error('找不到 Mvu.replaceMvuData 或 replaceVariables');
}

function syncBar() {
  try { if (W.__DL_BAR__ && typeof W.__DL_BAR__.refresh === 'function') W.__DL_BAR__.refresh(0); } catch (_) { /* 状态栏未挂载 */ }
}

/** 后台生成桥（D5）：优先借用斗罗小手机的接口配置，未启用小手机时退回酒馆主模型 generateRaw */
async function backgroundGenerate(messages, opts = {}) {
  try {
    const ph = W.__DL_PHONE__;
    if (ph && typeof ph.generate === 'function') {
      return await ph.generate(messages, opts);
    }
  } catch (e) {
    if (e && e.fromPhoneApi) throw e;
  }
  if (typeof generateRaw === 'function') {
    const out = await generateRaw({
      ordered_prompts: messages,
      should_stream: false,
      ...(opts.max_tokens ? { max_tokens: opts.max_tokens } : {}),
    });
    return { text: String(out || ''), via: 'tavern' };
  }
  throw new Error('当前环境没有可用的后台生成接口（既未启用斗罗小手机，也找不到 generateRaw）');
}

let writing = false;
async function act(action, payload, opts = {}) {
  if (destroyed) return { ok: false, why: '金手指脚本已卸载' };
  if (!active()) return { ok: false, why: '当前聊天未启用此金手指' };
  const why = disabledReason();
  if (why) return { ok: false, why };
  if (writing) return { ok: false, why: '上一次操作还在写入，稍等一下' };
  const hit = latestAiFloor();
  if (!hit || !hit.stat || !hit.stat.金手指 || hit.stat.金手指.类型 !== GF) {
    return { ok: false, why: '最新 AI 楼层里找不到当前金手指变量' };
  }
  writing = true;
  try {
    const next = JSON.parse(JSON.stringify(hit.data));
    const stat = next.stat_data;
    let res;
    if (action === '改口吻') {
      res = gfApplyTone(stat.金手指, GF, payload);
    } else if (action === '舍弃待入账') {
      res = gfDiscardPending(stat.金手指, payload);
    } else if (action === '删除任务') {
      res = gfDeleteTask(stat.金手指, payload);
    } else if (typeof GF_DEF.act === 'function') {
      res = await GF_DEF.act(action, payload || {}, stat, {
        generate: backgroundGenerate,
        chat: () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; },
        record: openingRecord,
        W, D,
      });
    } else {
      res = { ok: false, why: `不支持的操作：${action}` };
    }
    if (!res || !res.ok) return res || { ok: false, why: '操作未生效' };
    const parsed = gfSchema.safeParse(stat.金手指);
    if (!parsed.success) return { ok: false, why: '写入结果未通过结构校验' };
    stat.金手指 = parsed.data;
    await writeFloor(hit.floor, next);
    if (typeof GF_DEF.afterAct === 'function') {
      try { GF_DEF.afterAct(action, res, stat, { W, D, floor: hit.floor }); } catch (e) { console.warn(`[${NAME}] 写入后同步出错`, e); }
    }
    if (!opts.deferRefresh) syncBar();
    return { ...res, ok: true, stat, floor: hit.floor };
  } catch (e) {
    console.error(`[${NAME}] 操作 ${action} 失败`, e);
    return { ok: false, why: `操作失败：${(e && e.message) || e}` };
  } finally {
    writing = false;
  }
}

// ───────── 主页面：块标签、状态栏页签 ─────────
let mounted = null;
function registry(key) {
  const m = W[key];
  if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
  return (W[key] = new W.Map());
}
const changed = () => { try { W.dispatchEvent(new W.Event('dl-ext-changed')); } catch (_) { /* 主页面已关 */ } };

function makeBridge() {
  return {
    act,
    syncBar,
    disabled: disabledReason,
    tones: typeof GF_TONES !== 'undefined' ? GF_TONES : null,
    data: typeof GF_DEF.pageData === 'function' ? GF_DEF.pageData() : null,
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
    openPhone(app, opts) {
      try {
        if (W.__DL_PHONE__ && typeof W.__DL_PHONE__.openApp === 'function') { W.__DL_PHONE__.openApp(app, opts); return true; }
        if (W.DLPhone && typeof W.DLPhone.open === 'function') { W.DLPhone.open(); return true; }
      } catch (e) { console.warn(`[${NAME}] 打开小手机失败`, e); }
      return false;
    },
    hasPhoneApi() { return !!(W.__DL_PHONE__ && typeof W.__DL_PHONE__.generate === 'function'); },
  };
}

function mount() {
  const spec = new W.Function('GF', 'INFO', 'BRIDGE', GF_PAGE)(GF, GF_INFO[GF], makeBridge()) || {};
  const style = D.createElement('style');
  style.id = 'dl-gf-style-' + GF;
  style.textContent = spec.css || '';
  const old = D.getElementById(style.id);
  if (old) old.remove();
  D.head.appendChild(style);
  const blocks = registry('__DL_PROSE_BLOCKS__'), bar = registry('__DL_BAR_EXT__');
  const tags = [];
  for (const [tag, r] of Object.entries(spec.blocks || {})) { blocks.set(tag, r); tags.push([tag, r]); }
  if (spec.bar) bar.set('gf:' + GF, spec.bar);
  mounted = { spec, tags, style };
  changed();
}

function apply(stat, spec) {
  const sp = spec || (mounted && mounted.spec);
  if (sp && typeof sp.apply === 'function') {
    try { sp.apply(stat, D); } catch (e) { console.error(`[${NAME}] 页面状态没更新`, e); }
  }
  if (typeof GF_DEF.onSync === 'function') {
    try { GF_DEF.onSync(stat, { mounted: !!mounted, W, D }); } catch (e) { console.warn(`[${NAME}] 同步钩子出错`, e); }
  }
}

function unmount() {
  if (!mounted) return;
  const { spec, tags, style } = mounted;
  mounted = null;
  apply(null, spec);
  try {
    const blocks = W.__DL_PROSE_BLOCKS__, bar = W.__DL_BAR_EXT__;
    for (const [tag, r] of tags) if (blocks && blocks.get(tag) === r) blocks.delete(tag);
    if (bar && bar.get('gf:' + GF) === spec.bar) bar.delete('gf:' + GF);
    style.remove();
  } catch (_) { /* 主页面已关 */ }
  changed();
}

let timer = 0;
function refresh() {
  W.clearTimeout(timer);
  timer = W.setTimeout(() => {
    if (destroyed) return;
    const want = active();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
    const stat = mounted ? latestStat() : null;
    apply(stat);
  }, 120);
}

// ───────── 启动与收尾 ─────────
let destroyed = false;
function destroy() {
  if (destroyed) return;
  destroyed = true;
  W.clearTimeout(timer);
  for (const s of stops.splice(0)) { try { s(); } catch (_) { /* 已注销 */ } }
  if (typeof GF_DEF.onDestroy === 'function') {
    try { GF_DEF.onDestroy({ W, D }); } catch (_) { /* 已清理 */ }
  }
  unmount();
  try { if (W.__DL_EXT_SCHEMAS__ && W.__DL_EXT_SCHEMAS__.gf && W.__DL_EXT_SCHEMAS__.gf[GF] === gfSchema) delete W.__DL_EXT_SCHEMAS__.gf[GF]; } catch (_) { /* ignore */ }
  try { if (W[GLOBAL] && W[GLOBAL].destroy === destroy) delete W[GLOBAL]; } catch (_) { /* 主页面已关 */ }
}
function start() {
  try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
  W[GLOBAL] = {
    destroy, refresh, act,
    extra: typeof GF_DEF.bridge === 'function' ? GF_DEF.bridge({ W, D, latestStat, syncBar }) : null,
    status: () => ({ 金手指: GF, 当前聊天: chatGf(openingRecord(), latestStat()), 显示中: !!mounted }),
  };
  registerSchema();
  for (const k of Object.keys(EVENTS)) on(k, () => {
    refresh();
    if ((k === 'GENERATION_STARTED' || k === 'GENERATION_STOPPED') && mounted) {
      W.setTimeout(() => {
        try {
          const sb = W.DLStatusBar;
          if (sb && sb.state && sb.state.open && sb.state.page === (GF_INFO[GF] && GF_INFO[GF].页签)) sb.render();
        } catch (_) { /* 无状态栏 */ }
      }, 60);
    }
  });
  Promise.resolve(typeof waitGlobalInitialized === 'function' ? waitGlobalInitialized('Mvu') : null).then(() => {
    const M = window.Mvu || W.Mvu;
    if (destroyed || !M || !M.events) return;
    listen(M.events.VARIABLE_UPDATE_ENDED, (vars, before) => { guard(vars, before); refresh(); });
  }, () => {});
  const onGfChatEvt = () => {
    if (destroyed || !mounted) return;
    const stat = latestStat();
    apply(stat);
    syncBar();
  };
  if (GF === '跨时代聊天群') {
    try { W.addEventListener('dl-gfchat-changed', onGfChatEvt); stops.push(() => W.removeEventListener('dl-gfchat-changed', onGfChatEvt)); } catch (_) { /* ignore */ }
  }
  if (typeof GF_DEF.beforeGeneration === 'function') {
    const evGen = (window.tavern_events || W.tavern_events || {}).GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS';
    listen(evGen, async (type, _opts, dryRun) => {
      if (destroyed || dryRun || type === 'quiet' || type === 'impersonate' || type === 'regenerate' || type === 'swipe' || !active() || writing) return;
      await GF_DEF.beforeGeneration({
        W, D,
        async settleBeforeSend(mutator) {
          if (writing) return;
          const hit = latestAiFloor();
          if (!hit || !hit.stat || !hit.stat.金手指 || hit.stat.金手指.类型 !== GF) return;
          writing = true;
          try {
            const next = JSON.parse(JSON.stringify(hit.data));
            const changedItems = mutator(next.stat_data);
            if (Array.isArray(changedItems) && changedItems.length) {
              const parsed = gfSchema.safeParse(next.stat_data.金手指);
              if (parsed.success) next.stat_data.金手指 = parsed.data;
              await writeFloor(hit.floor, next);
              syncBar();
            }
          } catch (e) { console.warn(`[${NAME}] 发送前入账预处理失败`, e); }
          finally { writing = false; }
        },
      });
    });
  }
  if (typeof GF_DEF.onWorldbookUpdated === 'function') {
    const evWb = (window.tavern_events || W.tavern_events || {}).WORLDINFO_UPDATED || 'worldinfo_updated';
    listen(evWb, () => { if (!destroyed) GF_DEF.onWorldbookUpdated(); });
  }
  refresh();
}
$(() => {
  try {
    start();
    window.addEventListener('pagehide', destroy, { once: true });
  } catch (e) { console.error(`[${NAME}] 启动失败`, e); }
});

// 斗罗远程正文结束
