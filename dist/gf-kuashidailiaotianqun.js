// 斗罗远程正文 gf-kuashidailiaotianqun.js 3.5.0
// 斗罗金手指·跨时代聊天群：由 源码/build.py 生成，勿手改。逻辑见 源码/金手指/类型/跨时代聊天群.js，主页面见 源码/金手指/页面/，接线见 源码/金手指/入口.js。
import { registerMvuSchema } from "https://testingcf.jsdelivr.net/gh/StageDog/tavern_resource/dist/util/mvu_zod.js";

const GF = "跨时代聊天群";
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

/* 由 源码/build.py 从 跨时代聊天群/群友名单.json 自动生成，勿手改。 */
const GF_FRIENDS = {"默认群名":"万载斗罗听道群","群友":[{"姓名":"比比东","部":"斗1","时间点":"斗罗历2618年06月15日","封口":"武魂殿","处境":"武魂殿当代圣女，正与玉小刚相恋，尚未向教皇千寻疾坦白心意。","性格":"聪慧骄傲、外冷内柔、重情执着，此刻尚未沉沦怨恨，仍怀对爱与未来的憧憬。","想知道":"与玉小刚的感情能否得到师父应允，自己双生武魂未来如何稳妥加环。","改命点":"提前识破千寻疾野心，避开斗罗历2619年02月囚禁变故，重选人生与武魂殿之路。","红包":[{"名称":"武魂殿藏书阁抄本","品阶":"黄","出处":"斗罗","说明":"武魂殿整理的高阶魂兽图鉴与属性克制笔记，查探魂兽弱点大有裨益。","落点":"行囊"},{"名称":"紫晶魂力温养散","品阶":"紫","出处":"斗罗","说明":"教皇殿供奉秘制的温和药粉，服后可加快数日冥想回气并抚平经脉震荡。","落点":"行囊"},{"名称":"武魂殿银纹通行令","品阶":"紫","出处":"斗罗","说明":"圣女亲手刻记的私信令符，在斗1或对应势力商号可折算高额人情与物资便利。","落点":"其他"},{"名称":"双生武魂平衡手札","品阶":"红","出处":"斗罗","说明":"比比东潜心推演的双生加环防反噬心得，研读后大幅提升高年限吸环稳固度。","落点":"功法"}],"开场白":"脑海中凭空浮现的文字？何方高人在此设局，不妨现身一见。"},{"姓名":"千仞雪","部":"斗1","时间点":"斗罗历2645年04月20日","封口":"天斗皇室","处境":"假扮天斗太子雪清河潜伏宫闱已久，刚结识少年唐三，正谋划后续宫变。","性格":"矜傲隐忍、心机深沉、渴望母爱认可却又自尊极强，兼具皇室风度与锋芒。","想知道":"十年潜伏谋取天斗大位能否如愿，母亲比比东心里究竟如何看自己。","改命点":"提前识破宫变败局与独孤博察觉毒香的隐患，避开仓促出手致十年谋划毁于一旦。","红包":[{"名称":"天斗宫廷安神檀香","品阶":"白","出处":"斗罗","说明":"天斗太子府贡品安神香，燃之静心凝神，小幅提升夜间冥想效率。","落点":"行囊"},{"名称":"天斗太子府金魂币匣","品阶":"黄","出处":"斗罗","说明":"内贮五百枚成色极佳的金魂币，入账当部钱包按时代折算（神界/英雄转行囊奇材）。","落点":"钱包"},{"名称":"六翼天使圣光剑意帖","品阶":"红","出处":"斗罗","说明":"蕴含神圣属性剑势观想图，参悟后对光明与神圣攻防掌控显著精进。","落点":"功法"},{"名称":"天使圣辉护心玉","品阶":"红","出处":"斗罗","说明":"封存千仞雪一缕神圣魂力的护符，危急时可抵挡一次同大层次阴邪精神侵蚀。","落点":"行囊"}],"开场白":"有意思，连雪某神魂深处都能递进话来。诸位若真通晓古今，不妨先验一验真假。"},{"姓名":"小舞","部":"斗1","时间点":"斗罗历2645年06月05日","封口":"史莱克","处境":"随史莱克七怪征战全大陆精英大赛，怀揣相思断肠红，尚未前往武魂城决赛。","性格":"灵动活泼、爱憎分明、极度护短，认定唐三与伙伴后甘愿赴汤蹈火。","想知道":"相思断肠红能否一直遮住自己化形气息，和唐三能不能一直平安在一起。","改命点":"提防武魂城决赛遭封号斗罗识破真身，避开斗罗历2650年10月星斗围猎献祭之劫。","红包":[{"名称":"脆甜灵胡萝卜干","品阶":"白","出处":"斗罗","说明":"小舞珍藏的星斗林间灵蔬小食，食之清爽提神，微幅恢复体力与精神。","落点":"行囊"},{"名称":"柔技八段摔心得","品阶":"黄","出处":"斗罗","说明":"小舞亲笔涂鸦配注的近身借力柔技诀窍，提升贴身缠斗与连击卸力水平。","落点":"功法"},{"名称":"紫檀灵韵护身梳","品阶":"紫","出处":"斗罗","说明":"沾染十万年化形魂兽温润灵息的木梳仿件，佩戴可令温和魂兽降低敌意。","落点":"行囊"},{"名称":"柔骨魅兔瞬步感悟","品阶":"红","出处":"斗罗","说明":"关于短距折返、虚实变向的敏攻身法精义，可转化为实战身法技艺精进。","落点":"功法"}],"开场白":"咦？是谁在我脑子里说话呀？喂喂，先说好，可不许欺负三哥哦！"},{"姓名":"独孤博","部":"斗1","时间点":"斗罗历2643年10月05日","封口":"散修","处境":"独居落日森林冰火两仪眼，饱受碧磷蛇毒阴雨子午反噬，忧心孙女独孤雁旧疾。","性格":"阴鸷乖张、孤傲嘴硬、极致护短，一旦欠下人情便重诺死守。","想知道":"困扰独孤一脉三代的碧磷蛇毒反噬究竟有没有根治之法，雁雁能不能长命安康。","改命点":"提前得知以魂骨蓄毒与冰火仙草解毒正法，免去数年蚀骨折磨并保全独孤血脉。","红包":[{"名称":"碧磷解毒避瘴丸","品阶":"黄","出处":"斗罗","说明":"毒斗罗随手配制的解毒丹，可压制寻常千年以下蛇毒虫瘴并免受山林瘴气所侵。","落点":"行囊"},{"名称":"落日森林药圃寻幽图","品阶":"紫","出处":"斗罗","说明":"标明落日森林外围高阶毒草与危险魂兽巢穴的孤本手图，探林寻药极佳。","落点":"行囊"},{"名称":"冰火药园百年灵芝","品阶":"红","出处":"斗罗","说明":"沾染冰火两仪眼灵气的上等补药，服之大幅固本培元并加快经脉伤势痊愈。","落点":"行囊"},{"名称":"奇茸通天菊（仙品）","品阶":"金","出处":"斗罗","说明":"冰火两仪眼珍藏仙草，食之气运四肢血通八脉，大幅强健体魄（按当前段封顶消化）。","落点":"行囊"},{"名称":"毒斗罗碧磷护道毒障","品阶":"红","出处":"斗罗","说明":"封存封号级毒元的一枚玉瓶，掷碎可张开剧毒烟障逼退同大层次追敌。","落点":"行囊"}],"开场白":"装神弄鬼！若非老夫查不出半点魂力痕迹，早就拿碧磷蛇毒把你们全化了。"},{"姓名":"宁荣荣","部":"斗1","时间点":"斗罗历2643年09月10日","封口":"史莱克","处境":"初入史莱克不久刚收敛娇气，深知七宝琉璃塔卡死七十九级之憾，想变强护宗。","性格":"灵秀聪慧、嘴硬心软、精于鉴宝理财，骨子里要强又极度护短。","想知道":"七宝琉璃塔传说中的进化成九宝究竟是真是假，七宝琉璃宗日后会不会遭遇大劫。","改命点":"提前获知绮罗郁金香可助武魂进化九宝，并预警武魂殿猎魂行动护住宗门基业。","红包":[{"名称":"七宝商行千金汇票","品阶":"黄","出处":"斗罗","说明":"等价一千金魂币的琉璃商行凭证，入账当部钱包按时代折算（神界/英雄转奇珍）。","落点":"钱包"},{"名称":"七宝分心控制初解","品阶":"紫","出处":"斗罗","说明":"七宝琉璃宗不传之秘基础篇，修习后可微幅提升同时操控多道魂技与器物的准度。","落点":"功法"},{"名称":"琉璃鉴宝识材录","品阶":"黄","出处":"斗罗","说明":"宁荣荣自幼熟读的宗门鉴宝手册，提升辨识稀有金属、药草与古器的眼力。","落点":"辅助职业"},{"名称":"七宝阁秘藏储物玉坠","品阶":"紫","出处":"斗罗","说明":"做工精致的储物魂导玉佩，内含十余立方米恒温空间，方便妥善存放药草奇珍。","落点":"行囊"}],"开场白":"本小姐可不是好骗的，不过这东西连剑爷爷都没见过……群里真有前辈高人吗？"},{"姓名":"朱竹清","部":"斗1","时间点":"斗罗历2643年08月15日","封口":"星罗皇室","处境":"避过姐姐朱竹云一路刺杀刚考入史莱克，对戴沐白仍怀冷淡失望，独力苦修。","性格":"清冷寡言、倔强果决、不轻信于人，但认准道路便愿以命相搏。","想知道":"自己拼命修炼能否赢过星罗竞争活下来，戴沐白到底还值不值得托付。","改命点":"提前防备星罗皇室后续暗杀与武魂融合技修炼瓶颈，更早掌控命运不再被动逃亡。","红包":[{"名称":"星罗暗影潜行靴","品阶":"白","出处":"斗罗","说明":"星罗朱家斥候制式软靴，踏地无声且轻便耐磨，小幅提升夜行隐匿与步法灵动。","落点":"行囊"},{"名称":"幽冥灵猫步法纲要","品阶":"黄","出处":"斗罗","说明":"朱家敏攻一脉的短距折向与贴身闪避要诀，研读可精进近战身法反应。","落点":"功法"},{"名称":"星罗精炼金创药膏","品阶":"白","出处":"斗罗","说明":"逃亡路上随身备用的高效止血疗伤膏，外敷可迅速止血收敛皮肉创口。","落点":"行囊"},{"名称":"幽冥突刺蓄势心得","品阶":"紫","出处":"斗罗","说明":"凝缩魂力于指尖一点破防的敏攻发力技巧，显著增强突袭第一击的穿透力。","落点":"功法"}],"开场白":"若不是来取我性命的星罗死士，就请直说。我只想知道怎么活下去、怎么变强。"},{"姓名":"胡列娜","部":"斗1","时间点":"斗罗历2647年06月15日","封口":"武魂殿","处境":"精英大赛落败后闭关磨砺近两载，正准备请命只身前往杀戮之都闯地狱路。","性格":"骄傲要强、外媚内刚、对老师比比东极度忠诚，面对情义却易陷入两难。","想知道":"杀戮之都地狱路究竟藏着怎样的生死险关，往后会不会遇到让自己动摇的人。","改命点":"提前识破杀戮之都内唐银真实身份与黄泉露毒素隐患，免陷情义撕裂与心神重创。","红包":[{"名称":"妖狐魅影敛心散","品阶":"黄","出处":"斗罗","说明":"武魂殿调制的清心香散，关键时刻嗅之可瞬间清醒，抵御寻常精神魅惑干扰。","落点":"行囊"},{"名称":"武魂殿黄金一代战技录","品阶":"紫","出处":"斗罗","说明":"武魂殿精英实战控场与精神干扰配合笔记，可提升中近程控场与抗干扰能力。","落点":"功法"},{"名称":"教皇殿赏赐红宝石匣","品阶":"黄","出处":"斗罗","说明":"武魂殿赏赐给黄金一代的珍稀珠宝，变现可化作当部高额通币（神界/英雄转行囊）。","落点":"钱包"},{"名称":"天狐精神凝视秘法","品阶":"红","出处":"斗罗","说明":"以精神力凝聚狐瞳威压震慑对手的秘术，修炼可稳步拔高精神力修为点数。","落点":"精神力"}],"开场白":"武魂殿胡列娜在此。听闻此地能问前程，不知可有人走过杀戮之都的地狱路？"},{"姓名":"霍雨浩","部":"斗2","时间点":"斗罗历12631年09月10日","封口":"唐门","处境":"刚借唐门名额入史莱克外院、与王冬儿同寝，识海蛰伏天梦冰蚕与伊莱克斯残魂。","性格":"隐忍坚韧、心思缜密、知恩图报且藏锋极深，面对白虎公爵府旧恨暗自咬牙。","想知道":"自己先天魂力低微如何快速变强、洗刷母亲委屈，以及识海里两位存在靠不靠谱。","改命点":"提前规避新生期与极北、明都多处险局，更早筹谋救母遗愿与唐门中兴之路。","红包":[{"名称":"霍氏秘制炭火烤鱼","品阶":"白","出处":"斗罗","说明":"史莱克校门外风靡一时的金黄烤鱼，香气四溢，食之迅速补足体力并愉悦心神。","落点":"行囊"},{"名称":"唐门玄天功入门口诀","品阶":"黄","出处":"斗罗","说明":"唐雅传授的玄天功基础运功法门，初学即可理顺经脉、稳步提升魂力精纯度。","落点":"功法"},{"名称":"紫极魔瞳初阶观日法","品阶":"紫","出处":"斗罗","说明":"晨曦吸纳紫气淬炼眼力与识海的唐门绝学，坚持修习可稳步增长精神力点数。","落点":"精神力"},{"名称":"灵眸精神探测微操录","品阶":"紫","出处":"斗罗","说明":"霍雨浩结合天梦指点摸索的精神探查与共享心得，大幅提升战场态势感知力。","落点":"功法"}],"开场白":"各位前辈好，晚辈霍雨浩，只是史莱克一年级新生，若问得唐突还请海涵。"},{"姓名":"王冬儿","部":"斗2","时间点":"斗罗历12632年03月15日","封口":"史莱克","处境":"女扮男装化名王冬就读史莱克外院，刚与霍雨浩夺得新生考核冠军，隐瞒身世。","性格":"明媚骄傲、外泼内柔、爱洁讲究，嘴上不饶人实则极重情义与伙伴。","想知道":"自己偶尔浮现的模糊记忆片段究竟从何而来，以后和霍雨浩会走到哪一步。","改命点":"提前洞悉昊天宗旧嘱与日后乾坤问情谷及神界因果，免去误会分离与沉睡之苦。","红包":[{"名称":"昊天宗百花凝露香囊","品阶":"白","出处":"斗罗","说明":"大明二明为她备下的清幽安神香囊，祛除疲倦并令呼吸吐纳更为顺畅。","落点":"行囊"},{"名称":"光明女神蝶羽书签","品阶":"黄","出处":"斗罗","说明":"蕴藏一丝纯净光明魂力的蝶翼纹玉签，佩戴时对黑暗阴寒气息生出微弱抗性。","落点":"行囊"},{"名称":"皓月浩冬合击笔记","品阶":"紫","出处":"斗罗","说明":"记录双魂力共振引动武魂融合技的切身体会，显著缩短与同伴磨合融合技周期。","落点":"功法"},{"名称":"蝶翼凌空步法要诀","品阶":"紫","出处":"斗罗","说明":"轻盈灵动的低空腾挪与闪避剑意技巧，提升空中缠斗与高速变向能力。","落点":"功法"}],"开场白":"哼，奇奇怪怪的聊天群，居然能跨时代说话？先申明，别随便打听本少爷的来历！"},{"姓名":"王秋儿","部":"斗2","时间点":"斗罗历12637年05月10日","封口":"散修","处境":"帝皇瑞兽三眼金猊化形初入史莱克、刚晋六环魂帝，手握黄金龙枪，暗中关注霍雨浩。","性格":"高傲冷艳、直率果敢、骨子里带着瑞兽的孤独与炽烈，一旦倾心便义无反顾。","想知道":"自己化形入人世的命运归宿是什么，星斗大森林一族的未来还有没有出路。","改命点":"提前看清自身与命运接引的宿命纠葛，避开斗罗历12637年10月为爱献祭陨落之结局。","红包":[{"名称":"星斗瑞兽金麟片","品阶":"紫","出处":"斗罗","说明":"三眼金猊褪落的一枚祥瑞鳞片，佩之可短时稳固气血并略微提升寻宝直觉。","落点":"行囊"},{"名称":"黄金龙体锻骨要义","品阶":"红","出处":"斗罗","说明":"极致力量与气血爆发的体魄锤炼感悟，习之令近战体魄强度与爆发力大涨。","落点":"功法"},{"名称":"瑞兽祥瑞祈福印","品阶":"金","出处":"斗罗","说明":"帝皇瑞兽渡出的一缕温和祥瑞气数，可在关键破境或吸环时压低反噬风险一次。","落点":"生效状态"},{"名称":"命运之眼洞察残意","品阶":"红","出处":"斗罗","说明":"蕴含一缕命运感知的精神印记，吸收后可增长精神力并增强危局破绽直觉。","落点":"精神力"}],"开场白":"人类的奇异识海秘境么？若真能窥见命运尽头，倒值得我听上一听。"},{"姓名":"唐雅","部":"斗2","时间点":"斗罗历12637年08月15日","封口":"圣灵教","处境":"觉醒暗黑蓝银草落入圣灵教成为蓝银圣女，旧忆遭邪药封锁，仅偶尔在梦中感到空洞。","性格":"此时表面冷漠孤绝带着邪意戾气，潜意识深处仍残留一丝对温暖与旧人的本能渴求。","想知道":"脑海里总闪过的那道蓝电霸王龙背影究竟是谁，圣灵教到底瞒了自己什么。","改命点":"借群中高人点破唐门旧忆与圣灵教邪药真相，提前清醒脱困重逢贝贝与唐门。","红包":[{"名称":"唐门失传机括残图","品阶":"黄","出处":"斗罗","说明":"唐雅无意中贴身留存的半卷旧唐门暗器草图，可助研习精密机括与暗器制作。","落点":"辅助职业"},{"名称":"暗黑蓝银毒藤种","品阶":"紫","出处":"斗罗","说明":"蕴含霸道吞噬毒性的变异蓝银种子，妥善催动可作困敌毒阵或淬毒奇材。","落点":"行囊"},{"名称":"圣灵教秘制蚀骨毒丹","品阶":"紫","出处":"斗罗","说明":"邪魂师高阶防身毒物，慎用可瞬间瓦解同阶以下对手护体魂力（正道忌讳）。","落点":"行囊"},{"名称":"圣女玄冥护魂符","品阶":"红","出处":"斗罗","说明":"圣灵教赐予圣女抵御正道精神搜魂的秘符，可抵消一次强敌精神冲击。","落点":"行囊"}],"开场白":"圣灵教蓝银圣女。若你们真知道我忘掉的名字和仇人，开价便是。"},{"姓名":"雪帝","部":"斗2","时间点":"斗罗历12632年06月10日","封口":"散修","处境":"极北冰原之主，七十万年大限逼近且寻冰帝未果，正准备孤身选择化形重修。","性格":"清冷绝尘、高洁威严、心怀极北冰原苍生，面对同族安危绝不退让。","想知道":"冰帝此刻究竟去向何方，自己下月选择化形重修能否安稳渡过幼生险关。","改命点":"提前获知人类强者持封神台潜伏极北，避开斗罗历12632年07月化形被封胚胎之劫。","红包":[{"名称":"极北万年冰髓晶","品阶":"紫","出处":"斗罗","说明":"极北核心产出的至纯冰晶，冰属性魂师或魂兽吸收可凝练魂力、平复燥火。","落点":"行囊"},{"名称":"雪帝三绝·帝剑意境图","品阶":"金","出处":"斗罗","说明":"七十万年凶兽以极致之冰凝刻的剑意观想，参悟可大幅拔升剑技与冰系杀伐威势。","落点":"功法"},{"名称":"寒极冰泉淬体露","品阶":"红","出处":"斗罗","说明":"极北寒极之泉凝聚的三滴灵露，配合运功可淬炼筋骨并压制邪火毒热反噬。","落点":"行囊"},{"名称":"冰天雪女极寒护印","品阶":"金","出处":"斗罗","说明":"雪帝随手封存的一道极致寒芒印记，危急时激发可冻结同大层次对手三息。","落点":"行囊"}],"开场白":"人类造物竟能穿透极北风雪直抵吾之灵识？若知冰儿下落，本帝必有重谢。"},{"姓名":"马小桃","部":"斗2","时间点":"斗罗历12632年09月20日","封口":"史莱克","处境":"史莱克内院大师姐，刚借霍雨浩极致之冰暂压邪火，即将随队出征全大陆大赛。","性格":"火爆直爽、骄傲炽烈、重义护短，最见不得史莱克弟子受半点委屈。","想知道":"体内反复作祟的凤凰邪火能否彻底拔除，自己日后能不能冲破极限。","改命点":"提前戒备斗罗历12632年10月决赛审判之剑黑火异变与翌年失踪落入圣灵教之劫。","红包":[{"名称":"史莱克内院火炼手记","品阶":"黄","出处":"斗罗","说明":"马小桃整理的强攻系爆发控火心得，可助火系或强攻魂师提升爆发准度。","落点":"功法"},{"名称":"赤焰火晶魂导核心","品阶":"紫","出处":"斗罗","说明":"内院库存的五级火属性高纯金属核心，可作锻造或改造火系魂导器的良材。","落点":"行囊"},{"名称":"凤凰烈焰护身符","品阶":"紫","出处":"斗罗","说明":"蕴含一缕邪火凤凰本源烈焰的赤玉，激战时可震散寒毒或增幅一击火系威能。","落点":"行囊"},{"名称":"内院历练贡献凭证","品阶":"黄","出处":"斗罗","说明":"马小桃珍藏的史莱克实战考核补贴金票，折算入当部钱包（神界/英雄转行囊奇材）。","落点":"钱包"}],"开场白":"谁在搞鬼？不过这群里真有各朝各代的高人？那先告诉我，我这身邪火怎么彻底治！"},{"姓名":"毒不死","部":"斗2","时间点":"斗罗历12634年05月18日","封口":"本体宗","处境":"九十八级本体宗宗主，刚赴史莱克争抢霍雨浩未果，正密切关注日月帝国动向。","性格":"狂傲护短、乖张豪烈、行事不拘小节却极重家国大义与同袍铮骨。","想知道":"本体宗二次觉醒秘法能不能在霍雨浩身上开花结果，日月帝国何时全面开战。","改命点":"提前洞悉日月帝国与圣灵教勾结伏击之局，避开斗罗历12640年05月突袭明都陨落之劫。","红包":[{"名称":"本体宗淬体锻骨膏","品阶":"紫","出处":"斗罗","说明":"本体宗秘传炼体药膏，配合高强度苦练可稳步强化肉身筋骨与吸环承受力。","落点":"行囊"},{"名称":"本体武魂二次觉醒总纲","品阶":"金","出处":"斗罗","说明":"毒不死珍藏的本体秘传心法，本体武魂研读可引动二次觉醒，其余武魂亦可固本。","落点":"功法"},{"名称":"天毒凝露避毒珠","品阶":"红","出处":"斗罗","说明":"毒不死以碧毒本源温养多年的奇珠，佩之可大幅削弱非神级剧毒与瘴气侵蚀。","落点":"行囊"},{"名称":"超级斗罗霸体劲诀","品阶":"红","出处":"斗罗","说明":"凝练气血一击震敌的霸道近战发力秘法，显著提升近身硬撼与破防威能。","落点":"功法"}],"开场白":"哈哈哈哈！有点意思，老夫毒不死！群里谁家藏着本体武魂好苗子，快报上名来！"},{"姓名":"唐舞桐","部":"神界","时间点":"斗罗历22625年06月10日","封口":"神界","处境":"刚与霍雨浩大婚不久、隐居神界林间木屋，尚未察觉神界委员会暗流涌动。","性格":"娇俏灵动、护短炽烈、爱憎分明，遇父母与爱人安危则瞬间化作绝不退让的蝶神。","想知道":"神界近日为何气氛压抑，刚怀有身孕的娘亲小舞与弟弟会不会有危险。","改命点":"提前察觉毁灭之神扩界夺枢与金龙王破封隐患，早作部署护住父母与初生幼弟。","红包":[{"名称":"神界林间灵果蜜饯","品阶":"紫","出处":"斗罗","说明":"神界清甜灵果制成的小食，凡人食之洗涤经脉、补满气血精神并微增魂力底蕴。","落点":"行囊"},{"名称":"光明龙神蝶翼微光","品阶":"红","出处":"斗罗","说明":"蝶神凝练的一缕纯净光暗本源，炼化后可提纯光暗属性魂力并强化精神清明。","落点":"生效状态"},{"名称":"紫金蝶影身法神韵","品阶":"金","出处":"斗罗","说明":"二级神祇蝶神留下的虚空闪步感悟，按凡间尺度折算为极品敏攻闪避技艺。","落点":"功法"},{"名称":"蝶神祝福同心结","品阶":"红","出处":"斗罗","说明":"神界亲编的灵韵护结，佩戴可增强与亲密同伴的武魂共鸣与合击默契。","落点":"行囊"}],"开场白":"咦，居然连通了不同时代的斗罗大陆？别告诉雨浩，我先看看群里都有谁！"},{"姓名":"马红俊","部":"神界","时间点":"斗罗历22625年05月20日","封口":"神界","处境":"身为二级凤凰之神独卧神界岩浆湖近两万年，因当年未能带白沉香成神而自苦。","性格":"往日谐趣化作深沉痴情与孤寂，外冷内烈、重义护短，听闻旧友之名仍会动容。","想知道":"能否再有一丝机缘弥补当年遗憾，神界接下来是不是真要出大事了。","改命点":"振作孤寂神魂提前戒备神界大劫，更早备战协防神枢并解开两万年心结。","红包":[{"名称":"岩浆湖地火炎晶","品阶":"红","出处":"斗罗","说明":"神界地火湖底凝结两万年的赤红火晶，火系魂师炼化可淬炼极致火意并增幅修为。","落点":"行囊"},{"名称":"十首烈阳凤凰火诀","品阶":"金","出处":"斗罗","说明":"凤凰之神将邪火化作纯阳真火的毕生感悟，可彻底抚平火系反噬并提升火攻威能。","落点":"功法"},{"名称":"神火锻体赤金羽","品阶":"金","出处":"斗罗","说明":"马红俊褪下的一片蕴含神火余温的凤羽，关键时刻护体可挡同大层次重创一击。","落点":"行囊"},{"名称":"凤凰涅槃浴火残意","品阶":"红","出处":"斗罗","说明":"引动旺盛生机与烈焰的战斗爆发法门，重伤绝境下可短时稳住伤势强行反扑。","落点":"天赋能力"}],"开场白":"两万年没人吵我清静了…跨时代聊天群？若真有法子让我再见沉香，神晶全归你。"},{"姓名":"毁灭之神","部":"神界","时间点":"斗罗历22625年07月01日","封口":"神界","处境":"执掌毁灭神位、欲扩张神界中枢与唐三理念相左，正暗中集结原罪神筹备夺枢。","性格":"孤高威严、锐意激进、刚愎执拗，唯对爱妻生命女神温柔克制、重诺守信。","想知道":"扩张神界之后神界能否真正繁荣万古，海神唐三的保守预言究竟有几分真。","改命点":"提前洞悉扩界将诱发金龙王破封与时空乱流灭世之劫，悬崖勒马免与生命女神相殉。","红包":[{"名称":"毁灭古堡紫雷晶核","品阶":"红","出处":"斗罗","说明":"毁灭神力渗入神界矿脉所生雷晶，炼化可大幅提升雷霆与毁灭属性穿透力。","落点":"行囊"},{"名称":"毁灭意念凝锋秘术","品阶":"金","出处":"斗罗","说明":"将破灭意韵融入招式破防的至高心法，按主角大层次折算施展，专克防御护罩。","落点":"功法"},{"名称":"紫意神雷护道印","品阶":"彩","出处":"斗罗","说明":"毁灭神王随手封存的一缕雷韵（按当前大层次封顶），可震碎同阶领域并重创强敌。","落点":"行囊"},{"名称":"破界神识淬炼法","品阶":"金","出处":"斗罗","说明":"神王级锤炼识海锐度的法门，凡人修习可突破精神力瓶颈并免疫寻常精神威压。","落点":"精神力"}],"开场白":"区区异界奇音，也敢直入本王识海？既自称通晓未来，便说说扩张神界究竟是对是错！"},{"姓名":"生命女神","部":"神界","时间点":"斗罗历22625年07月05日","封口":"神界","处境":"隐居生命之森木屋，察觉夫君毁灭之神与唐三矛盾激化，忧心神界爆发内乱。","性格":"温婉慈悲、理性公允、外柔内刚，为了守护众生与夫君甘愿燃尽自身本源。","想知道":"如何劝阻小紫放弃激进夺枢，神界不久后究竟会迎来怎样的滔天劫难。","改命点":"借未来真相与夫君促膝相劝，化解神界委员会内讧，避免双双燃烧神魂创世陨落。","红包":[{"名称":"生命古树晨露（一滴）","品阶":"金","出处":"斗罗","说明":"生命古树凝结的至纯生机神露，服之可瞬间稳住濒死重伤、补足气血并延缓衰颓。","落点":"行囊"},{"名称":"生命之森灵木种子","品阶":"红","出处":"斗罗","说明":"沾染生命神王气息的灵种，随身佩带可缓慢滋养经脉暗伤并提升植物武魂亲和。","落点":"行囊"},{"名称":"万物生息调息诀","品阶":"金","出处":"斗罗","说明":"生命女神所传温润养元功法，运转时伤势与魂力回复大幅加快且化解暴戾反噬。","落点":"功法"},{"名称":"生命神王护命翠光","品阶":"彩","出处":"斗罗","说明":"蕴藏创世生机余韵的祝福状态（不跨大层次），危急时强行保命续脉并祛除凡毒。","落点":"生效状态"}],"开场白":"诸位有礼了。听闻此间能映照万古因果，不知可否告知，神界近期可有血光之灾？"},{"姓名":"唐三","部":"英雄","时间点":"斗罗历22646年10月18日","封口":"神界","处境":"斗罗神界坠入黑洞遇六大神界，刚定下黑暗之星诸神赌约，日夜挂念下界幼子唐舞麟。","性格":"渊渟岳峙、深谋远虑、仁厚守义，面对黑洞绝境冷静布局，唯涉妻儿柔软深情。","想知道":"被自己设下十八道封印送回斗罗大陆的儿子唐舞麟，如今是否平安长大、安然无恙。","改命点":"提前洞悉六界神王手段与斗罗大陆深渊危机，更稳妥赢得众神之战并尽早照拂下界亲人。","红包":[{"名称":"唐门暗器百解精要","品阶":"红","出处":"斗罗","说明":"神王亲校的唐门绝顶暗器手法与机关图录，大幅提升暗器与精密器物造诣。","落点":"辅助职业"},{"名称":"玄天宝录全篇神校本","品阶":"金","出处":"斗罗","说明":"融合神王理解的玄天功、鬼影迷踪、控鹤擒龙与紫极魔瞳全解，夯实全能根基。","落点":"功法"},{"名称":"瀚海乾坤一缕神意","品阶":"金","出处":"斗罗","说明":"海神封存的一缕隐匿与精神护持神韵，可助凡间强者遮蔽气息并提升精神力。","落点":"精神力"},{"名称":"蓝银皇生命本源叶","品阶":"彩","出处":"斗罗","说明":"神王蓝银皇凝出的金纹灵叶（按当段封顶），助植物武魂进化或为魂环增幅年限。","落点":"行囊"},{"名称":"修罗杀意凝神诀","品阶":"金","出处":"斗罗","说明":"掌控杀气而不失本心的至高心法，助修者压服心魔并在血战中激发凌厉威压。","落点":"功法"}],"开场白":"斗罗神界唐三。此处竟能联系过去与未来的斗罗大陆……敢问群内，可有见过唐舞麟的？"},{"姓名":"戴沐白","部":"英雄","时间点":"斗罗历22646年10月20日","封口":"神界","处境":"身为战神随斗罗神界流落黑洞，正随唐三整军备战对抗六大神界诸王。","性格":"豪迈刚毅、重义担当、护短直率，身为初代七怪老大遇硬仗永远冲在最前。","想知道":"这场对决六大神界的赌战最终怎么赢，斗罗大陆上戴家后人过得怎么样。","改命点":"提前知晓六界强者战法短板，在众神之战协防中减少伤损、助斗罗神界更从容破洞。","红包":[{"名称":"战神白虎炼体秘录","品阶":"红","出处":"斗罗","说明":"战神飞升后反推打磨的强攻炼体法门，大幅提升近身力量、体魄韧性与爆发力。","落点":"功法"},{"名称":"白虎金刚破阵印","品阶":"红","出处":"斗罗","说明":"封存一缕二级战神锐气的虎纹金印，战时激发可短时拔升强攻爆发（同大层次内）。","落点":"生效状态"},{"名称":"神界玄铁战刃胚","品阶":"紫","出处":"斗罗","说明":"神界冶炼的坚韧神铁矿胚，凡间锻造师得之可作千锻至天锻的极品配材。","落点":"行囊"},{"名称":"幽冥白虎合击心法","品阶":"金","出处":"斗罗","说明":"戴沐白与朱竹清万载打磨的双人合击融通秘诀，极易提升搭档间武魂融合契合度。","落点":"功法"}],"开场白":"哈哈哈！战神戴沐白报到！黑洞里闷得发慌，正好来听听后世小辈们都在忙活些什么！"},{"姓名":"奥斯卡","部":"英雄","时间点":"斗罗历22646年10月21日","封口":"神界","处境":"身为食神随神界困于黑洞，正忙着替出战诸神筹备恢复与增幅类神级食补。","性格":"诙谐洒脱、乐观嘴贫、宠妻如命，绝境中总能插科打诨稳住大家心气。","想知道":"困在黑洞里什么时候能重回故土，小三的儿子在下面吃穿用度够不够讲究。","改命点":"提前知晓诸神决战消耗节点，备齐针对性解毒与回气神膳助队友免遭暗算。","红包":[{"名称":"食神秘制恢复大香肠","品阶":"紫","出处":"斗罗","说明":"奥斯卡以神力封存的便携恢复香肠，咬下即可迅速恢复大片魂力与气血外伤。","落点":"行囊"},{"名称":"食神亢奋粉红肠（封存）","品阶":"红","出处":"斗罗","说明":"经神界秘法保鲜的强效增幅香肠，服后一炷香内全属性亢奋拔升且无副作用。","落点":"行囊"},{"名称":"食神一缕烹饪灵悟","品阶":"黄","出处":"斗罗","说明":"食神随手点拨的药膳食补火候诀窍，食物系魂师或厨艺修习者获益极丰。","落点":"辅助职业"},{"名称":"镜像魂力模拟心得","品阶":"金","出处":"斗罗","说明":"奥斯卡领悟复制镜像肠后的魂力拟态精义，助修者洞悉并短暂借用他人招式韵律。","落点":"功法"}],"开场白":"各位群友饿不饿？神界食神奥斯卡上线，老规矩，听完好故事先发两根恢复大香肠！"},{"姓名":"融念冰","部":"英雄","时间点":"斗罗历22646年10月22日","封口":"神界","处境":"留守斗罗神界中枢烹鲜待客、暗自推演七曜刀阵破局之法，嘴上吐槽唐三拉壮丁。","性格":"潇洒散漫、嘴硬心热、痴迷厨艺与刀法，真到护友关头则毫不留情展露神王锋芒。","想知道":"这一仗打完唐三还放不放自己回去游历四方，雨浩那徒弟将来能走到多高。","改命点":"提前洞悉六界敌手禁咒底牌与破洞契机，以更小代价赢下诸神对决稳步组建大神圈。","红包":[{"名称":"冰火魔厨灵膳调料盒","品阶":"紫","出处":"斗罗","说明":"融念冰自配的七味神厨秘料，烹入魂兽肉中可令食者连日精力旺盛、修炼提速。","落点":"行囊"},{"名称":"冰火双属性调和诀","品阶":"金","出处":"斗罗","说明":"冰火魔厨毕生所悟的水火相济心法，大幅化解体内属性冲突并增幅双属性威能。","落点":"功法"},{"名称":"七曜刀意初阶观想","品阶":"红","出处":"斗罗","说明":"蕴含冰火风土光暗空间变化之妙的刀剑意境，研读可精进兵器类魂技与爆发技巧。","落点":"功法"},{"名称":"情绪共鸣凝心茶","品阶":"红","出处":"斗罗","说明":"前任情绪之神亲泡封存的灵茶，饮之可抚平心魔躁意并稳步提升精神力点数。","落点":"精神力"}],"开场白":"啧，又被拉进什么奇怪地方？先说好，老夫只聊厨艺和刀法，替唐三干活的差事免谈。"},{"姓名":"唐舞麟","部":"斗3","时间点":"斗罗历22638年12月20日","封口":"唐门","处境":"刚从东海隐班出关成四级锻造师、筹备报考史莱克，正为破金龙王封印与买灵物发愁。","性格":"阳光坚韧、吃苦耐劳、极度护短又精打细算，饭量惊人却从不向厄运低头。","想知道":"体内金龙王封印后面到底有多凶险，失踪的妹妹娜儿和亲生父母究竟在哪儿。","改命点":"提前防备圣灵教与传灵塔阴谋、早作准备护住史莱克学院与身边挚爱同伴。","红包":[{"名称":"千锻一品沉银块","品阶":"紫","出处":"斗罗","说明":"唐舞麟亲手锤炼的千锻有灵稀有金属，可作一字斗铠、魂导器或暗器极品锻材。","落点":"行囊"},{"名称":"乱披风与叠锤锻造心得","品阶":"黄","出处":"斗罗","说明":"融汇唐门借力发力的锻造与重器连击笔记，可稳步提升锻造职业水平与发力连贯。","落点":"辅助职业"},{"名称":"金龙气血调息法","品阶":"紫","出处":"斗罗","说明":"唐舞麟压制气血冲撞摸索出的炼体导引法，能增强肉身气血韧性与饥饿续航。","落点":"功法"},{"名称":"五万联邦币转账券","品阶":"白","出处":"斗罗","说明":"唐舞麟接锻造私活省下的联邦币凭证，按当前部货币折算入账（神界/英雄转行囊）。","落点":"钱包"}],"开场白":"各位前辈好！我是唐舞麟，会打铁也会做饭，要是前辈缺千锻金属可以找我换指点呀！"},{"姓名":"古月娜","部":"斗3","时间点":"斗罗历22644年09月20日","封口":"传灵塔","处境":"海神缘刚与唐舞麟定情收下金鳞项链，旋即返归传灵塔谋掌大权，陷情感与使命撕裂。","性格":"清冷孤高、智慧深沉、执掌银龙王威仪，唯独在唐舞麟面前展露柔软与痛苦挣扎。","想知道":"人类与魂兽之间究竟有没有共存共荣的第三条路，不必走到与唐舞麟拔剑相向。","改命点":"提前洞悉深渊位面与千古东风算计，寻找化解人兽死结之策避免终战双双冰封。","红包":[{"名称":"传灵塔高阶升灵台令牌","品阶":"紫","出处":"斗罗","说明":"传灵塔高层签发的秘境感应信物，斗3/斗4可入高级升灵台，其余时代折作魂灵修炼秘宝。","落点":"行囊"},{"名称":"元素掌控七彩观想法","品阶":"金","出处":"斗罗","说明":"银龙王对地水火风光明黑暗空间七元素的本源理解，研习大幅提升元素掌控力。","落点":"功法"},{"名称":"银龙鳞片空间储物戒","品阶":"红","出处":"斗罗","说明":"蕴含银龙空间之力的罕见储物戒，容积辽阔且自带轻微稳固空间气息之效。","落点":"行囊"},{"名称":"龙神元素亲和祝福","品阶":"金","出处":"斗罗","说明":"古月娜以银龙本源赐下的一缕元素共鸣状态，短时提升主属性元素魂技威能。","落点":"生效状态"}],"开场白":"跨时代的声音……若你真看得到未来，告诉我，魂兽一族与人类当真只有你死我活吗？"},{"姓名":"云冥","部":"斗3","时间点":"斗罗历22644年10月15日","封口":"史莱克","处境":"史莱克海神阁阁主、当代最强准神擎天斗罗，刚送当代七怪赴军训，尚不知弑神炮阴谋。","性格":"沉稳威严、睥睨天下却心怀赤诚，护短史莱克与爱妻雅莉，宁折不弯。","想知道":"联邦鹰派、传灵塔与圣灵教暗中究竟在酝酿什么针对史莱克的毒计。","改命点":"提前获知斗罗历22645年06月两枚十二级弑神炮袭城死局，早破阴谋保全海神阁与性命。","红包":[{"名称":"擎天神枪枪意残卷","品阶":"金","出处":"斗罗","说明":"当代第一准神亲笔凝意写就的枪道至理，参悟后长兵杀伐与破空锐度脱胎换骨。","落点":"功法"},{"名称":"准神精神淬炼心得","品阶":"金","出处":"斗罗","说明":"云冥踏破神元境的精神力打磨秘要，研读可大幅精进精神力点数并稳固识海。","落点":"精神力"},{"名称":"天锻金属蕴灵秘法","品阶":"红","出处":"斗罗","说明":"海神阁珍藏的高阶斗铠与器物温养心法，提升器物契合度与锻造辅助职业境界。","落点":"辅助职业"},{"名称":"海神阁黄金古树灵叶","品阶":"红","出处":"斗罗","说明":"沾染黄金古树浓郁生命气息的翠叶，危急时含服可迅疾疗伤并驱散阴邪侵蚀。","落点":"行囊"}],"开场白":"史莱克海神阁主云冥。阁下能无声穿透我的神元识海，想必非同寻常，请指教。"},{"姓名":"舞长空","部":"斗3","时间点":"斗罗历22635年07月10日","封口":"史莱克","处境":"痛失龙冰后执教东海零班，刚破七环魂圣，一面严训唐舞麟等人一面冰封心门。","性格":"冷冽孤傲、外冷内热、洁癖自律、极致护短，愿用一袭白衣为弟子遮挡风雪。","想知道":"零班这几个孩子能否真正考进史莱克，当年龙冰被害的幕后元凶何时能手刃。","改命点":"提前洞察传灵塔与圣灵教动向、护住零班少年与学院薪火，走出自我放逐的冰霜心狱。","红包":[{"名称":"天霜剑基础冰剑谱","品阶":"紫","出处":"斗罗","说明":"舞长空亲传的冷冽快剑与冰意凝锋剑诀，研习可显著提升剑术准度与冰系控场。","落点":"功法"},{"名称":"天冰一字斗铠设计图稿","品阶":"紫","出处":"斗罗","说明":"舞长空昔年自用的一字斗铠设计范本，极适合学习机甲斗铠设计与法阵排布。","落点":"辅助职业"},{"名称":"冰心清神手帕","品阶":"白","出处":"斗罗","说明":"染有天霜剑清冷气息的素白丝帕，随身携之可定神解暑、略微平复浮躁心绪。","落点":"行囊"},{"名称":"零班严训体能实战录","品阶":"黄","出处":"斗罗","说明":"凝结舞长空实战教导精髓的训练纲要，照练可加速打磨身法配合与临战反应。","落点":"功法"}],"开场白":"莫名其妙。若无要事，别打扰零班下午的实战特训。"},{"姓名":"原恩夜辉","部":"斗3","时间点":"斗罗历22639年01月05日","封口":"史莱克","处境":"初入史莱克外院工读不久，深藏泰坦巨猿与堕落天使双生之秘，畏惧血脉失控。","性格":"冷硬克制、自尊要强、沉稳护短，用孤冷外壳掩盖对至亲与血脉反噬的恐惧。","想知道":"堕落天使武魂的黑暗反噬能不能彻底化解，原恩家族何时能洗雪屈辱。","改命点":"提前获知调和光暗双脉之法并防备家族隐患，更早与伙伴并肩破魔归宗。","红包":[{"名称":"泰坦巨猿家族锻力石锁","品阶":"黄","出处":"斗罗","说明":"泰坦家族祖传重力炼体器具，日常负重苦修可稳步拔高肉身气力与筋骨强度。","落点":"行囊"},{"名称":"工读生精省锻材包","品阶":"白","出处":"斗罗","说明":"原恩夜辉省吃俭用攒下的几块百锻稀有金属，足够新手练手或修补寻常兵刃。","落点":"行囊"},{"名称":"泰坦重力压制劲法","品阶":"紫","出处":"斗罗","说明":"原恩家族一脉相承的重拳震荡发力法门，令强攻近战招式附带沉浑震击破防。","落点":"功法"},{"名称":"暗翼敛息抗侵心诀","品阶":"紫","出处":"斗罗","说明":"原恩夜辉日夜压制堕落天使躁动摸索出的静心秘法，可有效稳固心神抗衡心魔。","落点":"功法"}],"开场白":"原恩夜辉。只要真能帮我压住另一重武魂的反噬，工读生攒下的东西都可以拿来换。"},{"姓名":"蓝轩宇","部":"斗4","时间点":"斗罗历32642年05月15日","封口":"史莱克","处境":"刚考入史莱克学院外院不久，体内金银龙王双血脉消耗惊人，尚不知亲生父母来历。","性格":"温润阳光、腹黑精算、极度护短有担当，小小年纪已显露带队筹谋的班长气度。","想知道":"自己体内的金银蓝银草和神秘血脉究竟源自何处，全班伙伴将来能否都平安毕业。","改命点":"提前看清星际危机与天龙星局势，更早稳固双血脉并助养父母与全班规避险劫。","红包":[{"名称":"天罗星营养能量棒礼盒","品阶":"白","出处":"斗罗","说明":"星际魂师常备高能补给，一口即可迅速缓解剧烈体能消耗与饥饿乏力。","落点":"行囊"},{"名称":"史莱克基础星际战阵图","品阶":"黄","出处":"斗罗","说明":"蓝轩宇整理的小队合击站位与奇兵诱敌笔记，适用于多时代小队团战指挥。","落点":"功法"},{"名称":"高能班秘藏星陨铁块","品阶":"紫","出处":"斗罗","说明":"天罗星高能少年班考核奖品中的高纯稀有金属，极适合千锻灵锻或炼制精良器物。","落点":"行囊"},{"名称":"金银龙息微弱共鸣引","品阶":"红","出处":"斗罗","说明":"蕴含一缕至高龙神初生血脉韵律的晶石，兽武魂或魂兽感应可助血脉提纯。","落点":"生效状态"}],"开场白":"各位前辈哥哥姐姐好！我是史莱克一年级的蓝轩宇，请问有便宜又能补气血的修炼法子吗？"},{"姓名":"白秀秀","部":"斗4","时间点":"斗罗历32642年06月10日","封口":"史莱克","处境":"魔魂大白鲨重修为人，此刻仍用冻千秋之名在史莱克外院求学，与蓝轩宇渐生默契。","性格":"骄傲冷艳、嘴硬心软、独占欲强、知恩图报，外表高冷实则对珍视之人毫无保留。","想知道":"自己前世的模糊冰海记忆是怎么回事，和蓝轩宇并肩修炼能否打破血脉桎梏。","改命点":"提前明白自身冰海白鲨出身与未来天龙星、深红之域凶险，避开绝境重创。","红包":[{"名称":"深海寒玉冰心佩","品阶":"黄","出处":"斗罗","说明":"产自天罗星冰海的温润寒玉，佩戴可清凉识海、加快冰水属性魂力凝聚。","落点":"行囊"},{"名称":"魔鲨噬冰枪意笔记","品阶":"紫","出处":"斗罗","说明":"融汇冰海杀伐锐气与穿透冰刺的实战技巧，大幅强化冰水系近中程爆发。","落点":"功法"},{"名称":"海族秘传避水闭气诀","品阶":"黄","出处":"斗罗","说明":"源自海魂兽本能的水下潜行与换气法门，令陆地魂师在江河深海亦如履平地。","落点":"功法"},{"名称":"极寒冰潮凝魂露","品阶":"紫","出处":"斗罗","说明":"凝缩深海寒气的修魂药液，冰水系吸收可淬炼精神与魂力精纯度。","落点":"精神力"}],"开场白":"冻千秋……不对，这里显示的怎么是我昔日真名白秀秀？你到底是谁，怎会知晓！"},{"姓名":"钱磊","部":"斗4","时间点":"斗罗历32642年07月18日","封口":"史莱克","处境":"史莱克外院三三三寝室成员，三环召唤金钱武魂仍看天吃饭，正为赚徽章和追蓝梦琴发愁。","性格":"圆滑讨喜、爱财识货、嘴碎怕苦，但真遇生死关头却最讲义气、一步不退。","想知道":"召唤金钱武魂怎样才能稳定摇出强力魂兽，以及怎么才能打动蓝梦琴芳心。","改命点":"提前洞悉比蒙血脉进化契机与未来星际奇遇，更快成长为三十三天翼可靠支柱。","红包":[{"名称":"钱氏古币鉴宝小册","品阶":"白","出处":"斗罗","说明":"钱磊随父学来的古币珍玩鉴别要诀，逛黑市地摊捡漏淘货时极少看走眼。","落点":"辅助职业"},{"名称":"联邦币十万信用筹","品阶":"黄","出处":"斗罗","说明":"钱磊倒腾拍卖会攒下的私房钱，按当部时代货币折算入钱包（神界/英雄转行囊）。","落点":"钱包"},{"名称":"星际便携储能魂导灯","品阶":"白","出处":"斗罗","说明":"小巧耐用的星际探险强光照明器，附带微弱探测波动功能，地穴探秘实用。","落点":"行囊"},{"名称":"召唤金钱偏财祝运币","品阶":"紫","出处":"斗罗","说明":"钱磊吹响过百次的幸运旧币，带在身上在抽签、赌矿或寻宝时微增好手气。","落点":"行囊"}],"开场白":"发财了发财了！万载跨时代大群？前辈们手里有没有古董孤品，小弟钱磊高价收或者帮销！"},{"姓名":"唐雨格","部":"斗4","时间点":"斗罗历32643年03月22日","封口":"唐门","处境":"唐门嫡传、刚从外院三年级降入星战实验班，外冷内硬，与原恩辉辉暗藏身世心结。","性格":"骄傲要强、飒爽果决、嘴硬心软，严守唐门纪律，护短起来比谁都拼命。","想知道":"自己和原恩辉辉的身世纠葛真相究竟是什么，大五行神光如何融会贯通。","改命点":"提前解开对生父与弟弟的误会心结，更快淬炼五行麒麟潜力迎接星际大战。","红包":[{"名称":"五行高纯矿石标本盒","品阶":"紫","出处":"斗罗","说明":"唐雨格按金木水火土码齐的五种高纯稀有金属，极适合融锻、魂导器与阵法耗材。","落点":"行囊"},{"名称":"唐门星际暗器改良图","品阶":"紫","出处":"斗罗","说明":"融合现代魂导工艺的新式袖箭与追踪暗器图纸，大幅精进暗器与器物制作。","落点":"辅助职业"},{"名称":"大五行相生轮转诀","品阶":"红","出处":"斗罗","说明":"五行属性流转互济的精妙功法，修习可大幅增强魂力回复连贯性与元素转换速度。","落点":"功法"},{"名称":"五行辟邪护身玉符","品阶":"紫","出处":"斗罗","说明":"以五行相克之理炼制的防御玉牌，可缓冲一次同大层次强力元素魂技正面轰击。","落点":"行囊"}],"开场白":"唐门唐雨格。既同在斗罗一脉，废话少说，若解五行与旧事疑窦，必守信回礼。"},{"姓名":"蓝梦琴","部":"斗4","时间点":"斗罗历32647年03月20日","封口":"史莱克","处境":"北斗冰族少主、史莱克外院才女，此刻母亲蓝冰血脉漏洞发作病危，焦心寻医。","性格":"护友毒舌、外冷内热、孝顺重情，嘴上总嫌弃钱磊啰嗦却早已悄悄动心。","想知道":"究竟哪里能找到补全母亲血脉漏洞的至宝，不用眼睁睁看着母亲凋零。","改命点":"提前获知海神阁永恒之树生命本源可彻底救愈母亲蓝冰，免受整年煎熬与退学危机。","红包":[{"名称":"北斗冰族清心玉琴弦","品阶":"紫","出处":"斗罗","说明":"以极寒雪蚕丝炼制的灵韵琴弦，音律或精神系魂师用之可安神定魄、增幅音波控场。","落点":"行囊"},{"名称":"冰凰之舞凝冰琴谱","品阶":"红","出处":"斗罗","说明":"蓝梦琴融合玉凰琴与冰天雪女气息所悟群控群疗琴意，可提升控制与辅助配合。","落点":"功法"},{"名称":"翡翠天鹅一缕疗愈风","品阶":"红","出处":"斗罗","说明":"经碧姬魂灵首肯凝于玉瓶的一缕治愈生机，重伤时开启可迅疾止血续骨回气。","落点":"行囊"},{"名称":"极北冰族百年雪莲膏","品阶":"紫","出处":"斗罗","说明":"北斗冰族秘传疗伤养元灵膏，服之稳固经脉并驱除炽热火毒反噬。","落点":"行囊"}],"开场白":"只要真有前辈知道怎么治好我母亲的血脉暗伤，别说冰族秘藏，什么代价我都肯出！"}]};

const GF_PROMPT_CHAT = "你是斗罗宇宙角色卡「跨时代聊天群」的后台群聊生成引擎。请根据下文信息，生成本轮跨时代群友的真实对话、威望变化、剧透更新与群友异时空进展。\n\n【硬性输出格式】\n只能输出**一个合法纯 JSON 对象**，直接以 `{` 开头、`}` 结尾，严禁输出代码块围栏、寒暄、解释或多余文字：\n{\n  \"消息\": [\n    {\"发言\": \"群友全名\", \"内容\": \"发言内容\", \"红包\": null},\n    {\"发言\": \"群友全名\", \"内容\": \"发言内容\", \"红包\": {\"名称\": \"≤20字\", \"品阶\": \"白|黄|紫|红|金|彩\", \"出处\": \"斗罗\", \"说明\": \"≤60字：斗罗折算效用\", \"落点\": \"14选1不含面板\"}}\n  ],\n  \"威望变化\": 0,\n  \"剧透更新\": [{\"群友\": \"群友全名\", \"内容\": \"≤40字\", \"状态\": \"待应验|已应验|落空\"}],\n  \"世界线更新\": [{\"姓名\": \"群友全名\", \"世界线\": \"≤60字\"}]\n}\n\n【输入上下文】\n- 主角摘要：{{主角摘要}}\n- 主角最近正文：{{最近正文}}\n- 原作指导：{{原作指导}}\n- 叙事核心：{{叙事核心}}\n- 主角气运（场外参考，群友不可见）：{{气运}}\n- 群主机器人口吻：{{口吻}}\n- 已入群群友档案：{{群友}}\n- 最近群聊记录：{{最近群聊}}\n- 主角群名片：{{群名片}}\n- 主角自定人设：{{人设}}\n- 主角当前威望与档位：{{威望}}\n- 现有剧透记录：{{剧透}}\n- 本轮主角发言（为空则主动活跃/回报近况）：{{主角发言}}\n\n【生成准则】\n1. **人物与知情边界**：\n   - `消息[].发言` 仅限 `{{群友}}` 中已入群斗罗人物的**标准全名**（不用别名或变体后缀），播报群通知时可用 `{{口吻}}` 指定的群主机器人名；严禁替主角发言，严禁引入斗罗以外任何作品人物。\n   - 群友严格停留在各自异时空与时间点，口吻见识贴合时代与性格；绝不知主角真名、位置及场外 `{{气运}}` 词条，只凭 `{{群名片}}`、`{{人设}}` 与发言揣测主角。\n   - 统一采用斗罗标准术语（称原作、异时空、群友、神位、神级魂环、大层次、情意），涉敏感情节只标时间点与变故，绝不写细节。\n2. **发言条数与互动**：\n   - `{{主角发言}}` 非空时生成 2–5 条回应，可穿插跨时代惊叹互答；为空时生成 2–4 条日常互聊、验证旧剧透或改命后回来致谢求助的动态。\n3. **按 `{{威望}}` 五档塑造态度**：\n   - `0–19 无人问津`：疑主角装神弄鬼，冷淡质疑，几不发贵重红包。\n   - `20–39 初露锋芒`：半信半疑试探，偶发白/黄阶谢礼。\n   - `40–59 有点名气`：渐生敬意请教，愿奉紫/红阶私藏。\n   - `60–79 群中高人`：敬称前辈，视指点为救命稻草，改命后慷慨赠宝。\n   - `80–100 万古传说`：封号、凶兽乃至神王亦执道友礼敬畏相询，愿奉金/彩重宝。\n4. **威望、剧透与异时空**：\n   - `威望变化` 取 `-15` 至 `15` 整数：剧透切中改命点、应验或主角发出高价值宝物/本源/功法红包加 `3–15`；胡诌穿帮或落空扣 `3–15`；日常寒暄写 `0`。\n   - `剧透更新` 仅在新增预判（`待应验`）或旧预判验证（`已应验`/`落空`）时输出，否则 `[]`；`世界线更新` 仅在群友因剧透或收到主角红包而在异时空实质改命时输出（不改主线），否则 `[]`。\n5. **红包收发铁律**：\n   - 若 `{{主角发言}}` 标明主角发出红包：若是专属红包须由指定群友拆包致谢，若是拼手气则挑最契合的 1 位群友抢到拆包，其余群友围观惊叹；若主角所赠珍贵或系倾注核心重本源，受惠群友可回赠 1 个贴合其时代身家的谢礼红包。\n   - 整轮群友发出红包至多 0–1 个（求教预付、剧透应验重谢或受主角红包厚赠回礼时发出）；物品必是该群友当前时间点真拿得出的斗罗物事，`出处` 固定 `\"斗罗\"`，品阶契合身家与威望。\n   - `落点` 严格取 `行囊|钱包|武魂|魂环|魂骨|领域|功法|天赋能力|生效状态|精神力|魂力等级|辅助职业|气运|其他`（**严禁写 `面板`**）；严禁直接给神位、严禁跨大层次、严禁写连续晋阶。\n";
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

/* 金手指 · 跨时代聊天群（变量结构 + 防篡改/自动拉新 + 后台群聊生成 + 红包领取 + B4 提示词注入）
 * 规则：
 *   - 完整聊天记录与红包放小手机聊天变量（store.gfChat），不进 MVU；未启用小手机时用本脚本内存兜底
 *   - 威望 0–100，每次变动夹在 -15..+15，自动算五档（无人问津/初露锋芒/有点名气/群中高人/万古传说）
 *   - B4 自动拉新：跨部或完成一条聊天群主线任务时从 32 人名单自动拉 1 位未入群群友（上限 8 位）
 *   - B4 提示词注入：把最近 6 条群消息与未领红包通过 injectPrompts（id: 'dl-gf-chat', depth: 2）注入正文，换聊天或卸载时 uninjectPrompts 清理
 *   - B6/B7：红包与待入账不含 面板 落点；神界/英雄部 钱包 自动改 行囊
 */
const GF_DEF = (() => {
  const INJECT_ID = 'dl-gf-chat';
  const ERAS = ['斗1', '斗2', '神界', '英雄', '斗3', '斗4'];
  const SPOILER_STATES = ['待应验', '已应验', '落空'];
  const clip = (s, max) => {
    const t = String(s == null ? '' : s).trim();
    return max && [...t].length > max ? [...t].slice(0, max).join('') : t;
  };
  const friendsPool = () => (typeof GF_FRIENDS !== 'undefined' && GF_FRIENDS && Array.isArray(GF_FRIENDS.群友) ? GF_FRIENDS.群友 : []);
  const friendMeta = (name) => friendsPool().find((f) => f && f.姓名 === name) || null;

  // ── 兜底内存群聊库（当未启用斗罗小手机或离线测试时使用） ──
  const memByChat = new Map();
  let lastInjectSig = '';
  let injected = false;
  let pendingInvites = [];

  function currentChatId(W) {
    try {
      const c = W && W.SillyTavern && W.SillyTavern.getContext && W.SillyTavern.getContext();
      return String((c && (c.getCurrentChatId ? c.getCurrentChatId() : c.chatId)) || 'default');
    } catch (_) { return 'default'; }
  }
  function blankChat() { return { msgs: [], packets: [], unread: 0, seeded: false }; }
  function getChat(W) {
    try {
      const api = W && W.__DL_PHONE__ && W.__DL_PHONE__.gfChat;
      if (api && typeof api.get === 'function') {
        const g = api.get();
        if (g && typeof g === 'object') return g;
      }
    } catch (_) { /* 退回内存 */ }
    const cid = currentChatId(W);
    if (!memByChat.has(cid)) memByChat.set(cid, blankChat());
    return memByChat.get(cid);
  }
  function mutateChat(W, fn) {
    try {
      const api = W && W.__DL_PHONE__ && W.__DL_PHONE__.gfChat;
      if (api && typeof api.sync === 'function') {
        api.sync(fn);
        return;
      }
    } catch (_) { /* 退回内存 */ }
    const g = getChat(W);
    fn(g);
  }
  function nowHm() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function seedIfNeeded(stat, W) {
    const G = stat && stat.金手指;
    const C = G && G.聊天群;
    if (!C || !Array.isArray(C.群友) || !C.群友.length) return;
    const cur = getChat(W);
    if (cur.seeded || (cur.msgs && cur.msgs.length)) return;
    const bot = (G.口吻 && G.口吻.名字) || '群主机器人';
    const today = (stat.时空 && stat.时空.外界日期) || '';
    const hm = nowHm();
    mutateChat(W, (gc) => {
      if (gc.seeded || gc.msgs.length) return;
      gc.seeded = true;
      let seq = 1;
      const nid = () => `gc_${Date.now().toString(36)}_${seq++}`;
      gc.msgs.push({ id: nid(), kind: 'bot', who: bot, text: `欢迎「${C.群名片 || '神秘群友'}」加入「${C.群名}」。当前在线群友：${C.群友.map((f) => f.姓名).join('、')}。`, tm: hm, date: today });
      for (const f of C.群友) {
        const meta = friendMeta(f.姓名);
        if (meta && meta.开场白) {
          gc.msgs.push({ id: nid(), kind: 'msg', who: f.姓名, era: f.部, text: meta.开场白, tm: hm, date: today });
        }
      }
    });
  }

  // ── B4 提示词注入：把最近 6 条群消息和未领红包带给正文模型 ──
  function buildInjectText(stat, W) {
    const G = stat && stat.金手指;
    if (!G || G.类型 !== '跨时代聊天群' || !G.聊天群) return '';
    const C = G.聊天群;
    const gc = getChat(W);
    const msgs = (Array.isArray(gc.msgs) ? gc.msgs : [])
      .filter((m) => m && (m.kind === 'me' || m.kind === 'msg' || m.kind === 'shift'))
      .slice(-6);
    const unclaimed = (Array.isArray(gc.packets) ? gc.packets : []).filter((p) => p && !p.已领);
    if (!msgs.length && !unclaimed.length) return '';
    const lines = [`【跨时代聊天群 · 最近动态】群名「${C.群名}」，主角群名片「${C.群名片 || '未设'}」（威望 ${C.威望} · ${C.威望档}）。群友均在各自异时空，不直接干涉主线；主角知情但世人不知，正文可自然承接或用 <群消息> 摘录几条。`];
    if (msgs.length) {
      lines.push('最近消息：');
      for (const m of msgs) {
        const tag = m.kind === 'me' ? `${C.群名片 || '主角'}（主角）` : m.kind === 'shift' ? `世界线变动·${m.who}` : `${m.who}${m.era ? '·' + m.era : ''}`;
        const sp = m.sentPacket;
        const body = sp
          ? `[发出红包·${sp.目标 === '拼手气' ? '拼手气' : '致' + sp.目标}] ${sp.名称}${sp.数量 > 1 ? '×' + sp.数量 : ''}${sp.重本源 ? '（重本源）' : ''}｜${m.text || ''}`
          : String(m.text || '');
        lines.push(`- ${tag}：${body.slice(0, 120)}`);
      }
    }
    if (unclaimed.length) {
      lines.push('尚未领取的红包（需玩家点领后进待入账）：');
      for (const p of unclaimed.slice(0, 4)) {
        lines.push(`- ${p.群友}：${p.名称}（${p.品阶 || '白'}阶｜${p.说明}）`);
      }
    }
    return lines.join('\n');
  }

  function syncInject(stat, W) {
    const text = buildInjectText(stat, W);
    if (text === lastInjectSig) return;
    try {
      if (injected && typeof uninjectPrompts === 'function') uninjectPrompts([INJECT_ID]);
    } catch (_) { /* 尚未注入 */ }
    injected = false;
    lastInjectSig = text;
    if (!text) return;
    try {
      if (typeof injectPrompts === 'function') {
        injectPrompts([{ id: INJECT_ID, position: 'in_chat', depth: 2, role: 'system', content: text, should_scan: false }]);
        injected = true;
      }
    } catch (e) { console.warn('[斗罗金手指·跨时代聊天群] 提示词注入失败', e); }
  }

  function clearInject() {
    try {
      if (injected && typeof uninjectPrompts === 'function') uninjectPrompts([INJECT_ID]);
    } catch (_) { /* 已撤 */ }
    injected = false;
    lastInjectSig = '';
  }

  // ── 变量结构 ──
  function schema(z, K, tones) {
    const friendShape = {
      姓名: K.str('', 16),
      部: K.pick(ERAS, '斗1'),
      时间点: K.str('', 24),
      处境: K.str('', 40),
      世界线: K.str('', 60),
      入群: K.str('', 24),
    };
    const spoilerShape = {
      群友: K.str('', 16),
      内容: K.str('', 40),
      状态: K.pick(SPOILER_STATES, '待应验'),
    };
    const chatShape = K.pre((v) => (gfIsPlainObj(v) ? v : {}), z.object({
      群名: K.str('万载斗罗听道群', 12),
      群名片: K.str('', 12),
      人设: K.str('', 60),
      威望: K.int(20, 0, 100),
      威望档: K.derived(),
      群友: K.list(friendShape, 8),
      剧透: K.list(spoilerShape, 12),
      已传功法: K.strList(120, 32),
    })).transform((c) => ({ ...c, 威望档: gfPrestigeTier(c.威望) }));
    return gfBlockSchema(z, '跨时代聊天群', { 聊天群: chatShape }, null, tones);
  }

  // ── 每轮把关 + B4 自动拉新 ──
  function pickInvite(existing, preferPart, rand = Math.random) {
    const have = new Set(existing.map((f) => f && f.姓名));
    const pool = friendsPool().filter((f) => f && f.姓名 && !have.has(f.姓名));
    if (!pool.length) return null;
    const same = preferPart ? pool.filter((f) => f.部 === preferPart) : [];
    const cand = same.length ? same : pool;
    return cand[Math.floor(rand() * cand.length)];
  }

  function onUpdated(after, before, opts = {}) {
    const G = after && after.金手指;
    if (!G || G.类型 !== '跨时代聊天群' || !gfIsPlainObj(G.聊天群)) return;
    const C = G.聊天群;
    const prevG = before && gfIsPlainObj(before.金手指) && before.金手指.类型 === '跨时代聊天群' ? before.金手指 : null;
    const prevC = prevG && gfIsPlainObj(prevG.聊天群) ? prevG.聊天群 : null;
    const todayStr = (after.时空 && after.时空.外界日期) || '';
    const part = (after.时空 && after.时空.当前部) || null;

    // 1. 保护脚本/玩家维护的聊天群字段不被 AI 篡改
    if (prevC) {
      C.群名 = prevC.群名;
      C.群名片 = prevC.群名片;
      C.人设 = prevC.人设;
      C.威望 = prevC.威望;
      C.群友 = JSON.parse(JSON.stringify(Array.isArray(prevC.群友) ? prevC.群友 : []));
      C.剧透 = JSON.parse(JSON.stringify(Array.isArray(prevC.剧透) ? prevC.剧透 : []));
      C.已传功法 = Array.isArray(prevC.已传功法) ? prevC.已传功法.slice() : [];
    }

    // 2. B4 自动拉新：跨部转场或本轮完成主线任务时拉 1 位新群友（上限 8 位）
    let invites = 0;
    if (before && before.时空 && before.时空.当前部 && part && before.时空.当前部 !== part) {
      invites += 1;
    }
    if (prevG) {
      const prevDoneMain = new Set((Array.isArray(prevG.任务) ? prevG.任务 : [])
        .filter((t) => t && t.类别 === '主线' && t.状态 === '已完成')
        .map((t) => t.标题));
      for (const t of (Array.isArray(G.任务) ? G.任务 : [])) {
        if (t && t.类别 === '主线' && t.状态 === '已完成' && !prevDoneMain.has(t.标题)) {
          invites += 1;
        }
      }
    }
    const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
    for (let i = 0; i < invites && C.群友.length < 8; i += 1) {
      const f = pickInvite(C.群友, part, rand);
      if (!f) break;
      const entry = {
        姓名: f.姓名,
        部: f.部,
        时间点: f.时间点,
        处境: clip(f.处境, 40),
        世界线: '照原作走。',
        入群: todayStr,
      };
      C.群友.push(entry);
      pendingInvites.push({ friend: entry, openLine: f.开场白 || '' });
    }
    C.威望档 = gfPrestigeTier(C.威望);
  }

  // ── 主角可发红包物品/本源/功法枚举与扣减 ──
  function collectSendableItems(stat) {
    const out = { 财物器物: [], 自身本源: [], 功法感悟: [] };
    if (!gfIsPlainObj(stat)) return out;
    const H = gfIsPlainObj(stat.主角) ? stat.主角 : {};
    const C = stat.金手指 && gfIsPlainObj(stat.金手指.聊天群) ? stat.金手指.聊天群 : {};
    const sentSet = new Set(Array.isArray(C.已传功法) ? C.已传功法 : []);

    // 1. 财物器物：行囊（含本源奇物/仙草/丹药/材料等）、钱包、魂导器、定装炮弹、已装魂骨、神器
    if (gfIsPlainObj(stat.行囊)) {
      for (const [k, v] of Object.entries(stat.行囊)) {
        if (!k || !gfIsPlainObj(v)) continue;
        const maxN = Math.trunc(Number(v.数量 == null ? 1 : v.数量));
        if (!(maxN > 0)) continue;
        const desc = [v.品级, v.年限 ? `${v.年限}年` : '', v.说明].filter(Boolean).join('｜') || `${v.类别 || '行囊'}物品`;
        out.财物器物.push({ key: `bag:${k}`, tab: '财物器物', 子类: v.类别 || '行囊', 名称: k, 原名: k, 最大数量: maxN, 单位: '件', 说明: clip(desc, 60) });
      }
    }
    if (gfIsPlainObj(stat.钱包)) {
      for (const [k, v] of Object.entries(stat.钱包)) {
        const amt = Math.trunc(Number(v));
        if (!k || !(amt > 0)) continue;
        out.财物器物.push({ key: `coin:${k}`, tab: '财物器物', 子类: '货币', 名称: k, 原名: k, 最大数量: amt, 单位: k, 说明: '主角随身货币资财' });
      }
    }
    if (gfIsPlainObj(H.装备)) {
      if (gfIsPlainObj(H.装备.魂导器)) {
        for (const [k, v] of Object.entries(H.装备.魂导器)) {
          if (!k || !gfIsPlainObj(v)) continue;
          out.财物器物.push({ key: `gear:${k}`, tab: '财物器物', 子类: '魂导器', 名称: k, 原名: k, 最大数量: 1, 单位: '件', 说明: clip(`${v.等级 || 1}级${v.大类 || ''}魂导器｜${v.用途 || '实战器物'}`, 60) });
        }
      }
      if (gfIsPlainObj(H.装备.定装炮弹)) {
        for (const [k, v] of Object.entries(H.装备.定装炮弹)) {
          if (!k || !gfIsPlainObj(v)) continue;
          const maxN = Math.trunc(Number(v.数量 == null ? 1 : v.数量));
          if (!(maxN > 0)) continue;
          out.财物器物.push({ key: `shell:${k}`, tab: '财物器物', 子类: '定装炮弹', 名称: k, 原名: k, 最大数量: maxN, 单位: '枚', 说明: `${v.等级 || 1}级定装魂导炮弹` });
        }
      }
    }
    if (gfIsPlainObj(H.魂骨)) {
      for (const [slot, v] of Object.entries(H.魂骨)) {
        if (!slot || !gfIsPlainObj(v) || !v.名称) continue;
        out.财物器物.push({ key: `bone:${slot}`, tab: '财物器物', 子类: '魂骨', 名称: v.名称, 原名: slot, 最大数量: 1, 单位: '块', 说明: clip(`自剥${slot}魂骨${v.年限 ? '·' + v.年限 + '年' : ''}`, 60) });
      }
    }
    if (H.神途 && gfIsPlainObj(H.神途.神器)) {
      for (const [k, v] of Object.entries(H.神途.神器)) {
        if (!k || !gfIsPlainObj(v)) continue;
        out.财物器物.push({ key: `art:${k}`, tab: '财物器物', 子类: '神器', 名称: k, 原名: k, 最大数量: 1, 单位: '件', 说明: clip(v.说明 || '主角所持神器', 60) });
      }
    }

    // 2. 自身本源：血脉精血、武魂本源、神力/魂力本源、精神本源、魂兽生命本源、诸天猎场世界本源
    if (gfIsPlainObj(H.血脉)) {
      for (const [k, v] of Object.entries(H.血脉)) {
        if (!k || !gfIsPlainObj(v)) continue;
        out.自身本源.push({
          key: `origin:blood:${k}`, tab: '自身本源', 子类: '血脉本源', 名称: `${k}本源精血`, 原名: k, 最大数量: 1, 单位: '滴',
          说明: clip(`${v.源位 || '真脉'}·浓度${v.浓度 ?? 50}%｜${v.天赋 || '蕴含自身血脉本源之力'}`, 60), 可重本源: true,
        });
      }
    }
    if (gfIsPlainObj(H.武魂)) {
      for (const [k, v] of Object.entries(H.武魂)) {
        if (!k || !gfIsPlainObj(v)) continue;
        out.自身本源.push({
          key: `origin:soul:${k}`, tab: '自身本源', 子类: '武魂本源', 名称: `${k}本源烙印`, 原名: k, 最大数量: 1, 单位: '道',
          说明: clip(`${v.品质 || '普通'}·${v.形态 || '武魂'}本源气息与法则烙印`, 60), 可重本源: true,
        });
      }
    }
    if (H.姓名 || Object.keys(H).length) {
      if (H.神阶 || (H.神途 && H.神途.神位)) {
        const godNm = (H.神途 && H.神途.神位 && H.神途.神位.神名) || H.神阶 || '神祇';
        out.自身本源.push({
          key: 'origin:power:divine', tab: '自身本源', 子类: '神力本源', 名称: `${godNm}一缕神力本源`, 原名: godNm, 最大数量: 1, 单位: '缕',
          说明: '凝练自身精纯神力与神则真意，可护身伐髓或洗礼群友根基', 可重本源: true,
        });
      } else {
        out.自身本源.push({
          key: 'origin:power:soul', tab: '自身本源', 子类: '魂力本源', 名称: '自身精纯魂力本源', 原名: '魂力', 最大数量: 1, 单位: '缕',
          说明: `凝练${H.魂力等级 || 10}级精纯魂力本源赠予群友温养经脉`, 可重本源: true,
        });
      }
      out.自身本源.push({
        key: 'origin:spirit', tab: '自身本源', 子类: '精神本源', 名称: '识海精神本源灵光', 原名: '精神力', 最大数量: 1, 单位: '缕',
        说明: `分出识海精神本源灵光（精神力${(H.精神力 && H.精神力.点数) || 100}）助群友稳固神魂`, 可重本源: true,
      });
      if (H.出身 === '魂兽' && Number(H.修为年限) >= 1000) {
        out.自身本源.push({
          key: 'origin:beast', tab: '自身本源', 子类: '魂兽本源', 名称: `${H.种族 || '魂兽'}生命本源精粹`, 原名: H.种族 || '魂兽', 最大数量: 1, 单位: '团',
          说明: `凝练${H.修为年限}年魂兽生命本源精粹`, 可重本源: true,
        });
      }
    }
    if (stat.叙事核心 && stat.叙事核心.核心 === '诸天猎场' && Number(stat.叙事核心.本源) >= 1) {
      const wMax = Math.trunc(Number(stat.叙事核心.本源));
      out.自身本源.push({
        key: 'origin:world', tab: '自身本源', 子类: '世界本源', 名称: '诸天猎场·世界本源', 原名: '世界本源', 最大数量: wMax, 单位: '点',
        说明: '诸天猎场凝练的世界本源，可洗练根骨、逆补缺憾', 可重本源: false,
      });
    }

    // 3. 功法感悟：功法、自创魂技、领域、天赋能力（手抄拓印，不删主角原项，每门限传 1 次防刷分）
    const addKnow = (dict, prefix, sub, wrapName, fallback) => {
      if (!gfIsPlainObj(dict)) return;
      for (const [k, v] of Object.entries(dict)) {
        if (!k || !gfIsPlainObj(v)) continue;
        const d = [v.类别, v.熟练度, v.层数, v.层次, v.效果].filter(Boolean).join('｜') || fallback;
        out.功法感悟.push({
          key: `know:${prefix}:${k}`, tab: '功法感悟', 子类: sub, 名称: wrapName(k), 原名: k, 最大数量: 1, 单位: '份',
          说明: clip(d, 60), 已传: sentSet.has(k),
        });
      }
    };
    addKnow(H.功法, 'art', '功法手札', (k) => `《${k}》手抄孤本`, '主角亲录修炼功法心诀');
    addKnow(H.自创魂技, 'self', '招式感悟', (k) => `「${k}」创招玉简`, '主角自创魂技的运力真解');
    addKnow(H.领域, 'domain', '领域感悟', (k) => `「${k}」领域拓印`, '主角对自身领域的法则感悟');
    addKnow(H.天赋能力, 'talent', '天赋心得', (k) => `「${k}」天赋心得`, '主角对自身天赋能力的运用法门');
    return out;
  }

  function applySentPacketCost(stat, C, item, qty, heavy) {
    const H = gfIsPlainObj(stat.主角) ? stat.主角 : (stat.主角 = {});
    const k = item.原名;
    if (item.key.startsWith('bag:')) {
      if (stat.行囊 && gfIsPlainObj(stat.行囊[k])) {
        const rem = Math.trunc(Number(stat.行囊[k].数量 == null ? 1 : stat.行囊[k].数量)) - qty;
        if (rem <= 0) delete stat.行囊[k];
        else stat.行囊[k].数量 = rem;
      }
      return `行囊扣除「${k}」×${qty}`;
    }
    if (item.key.startsWith('coin:')) {
      if (stat.钱包 && k in stat.钱包) {
        const rem = Math.trunc(Number(stat.钱包[k]) || 0) - qty;
        if (rem <= 0) delete stat.钱包[k];
        else stat.钱包[k] = rem;
      }
      return `钱包扣除 ${qty} ${k}`;
    }
    if (item.key.startsWith('gear:')) {
      if (H.装备 && H.装备.魂导器) delete H.装备.魂导器[k];
      return `赠出魂导器「${k}」`;
    }
    if (item.key.startsWith('shell:')) {
      if (H.装备 && H.装备.定装炮弹 && H.装备.定装炮弹[k]) {
        const rem = Math.trunc(Number(H.装备.定装炮弹[k].数量) || 1) - qty;
        if (rem <= 0) delete H.装备.定装炮弹[k];
        else H.装备.定装炮弹[k].数量 = rem;
      }
      return `赠出「${k}」×${qty}`;
    }
    if (item.key.startsWith('bone:')) {
      if (H.魂骨) delete H.魂骨[k];
      return `剥离${k}魂骨「${item.名称}」相赠`;
    }
    if (item.key.startsWith('art:')) {
      if (H.神途 && H.神途.神器) delete H.神途.神器[k];
      return `赠出神器「${k}」`;
    }
    if (item.key === 'origin:world') {
      if (stat.叙事核心) stat.叙事核心.本源 = Math.max(0, Math.trunc(Number(stat.叙事核心.本源) || 0) - qty);
      return `消耗世界本源 ${qty} 点`;
    }
    if (item.key.startsWith('origin:')) {
      if (!gfIsPlainObj(H.资源)) H.资源 = { 气血: 100, 魂力: 100, 精神: 100 };
      const ratio = heavy ? 0.5 : 0.7;
      H.资源.气血 = Math.max(10, Math.round((Number(H.资源.气血) || 100) * ratio));
      H.资源.魂力 = Math.max(10, Math.round((Number(H.资源.魂力) || 100) * ratio));
      H.资源.精神 = Math.max(10, Math.round((Number(H.资源.精神) || 100) * ratio));
      if (!gfIsPlainObj(H.生效状态)) H.生效状态 = {};
      H.生效状态.本源亏空 = {
        类型: '限制',
        数值: heavy ? -12 : -4,
        剩余: heavy ? '斗罗历七日内温养可复' : '斗罗历三日内调息可复',
        来源: `凝练「${item.名称}」发群红包`,
      };
      let extraCost = '气血/魂力/精神暂耗三成，挂三日「本源亏空」';
      if (heavy) {
        if (item.key.startsWith('origin:blood:') && H.血脉 && H.血脉[k]) {
          H.血脉[k].浓度 = Math.max(5, Math.round((Number(H.血脉[k].浓度) || 50) - 10));
          extraCost = `倾注核心精血，「${k}」血脉浓度永久 -10，挂七日「本源亏空」`;
        } else if (item.key === 'origin:beast' && Number(H.修为年限) >= 1000) {
          H.修为年限 = Math.max(100, Math.round(Number(H.修为年限) * 0.95));
          extraCost = '倾注生命核心本源，魂兽修为年限永久折损 5%，挂七日「本源亏空」';
        } else if (item.key === 'origin:spirit' && H.精神力 && Number(H.精神力.点数) > 20) {
          H.精神力.点数 = Math.max(10, Math.round(Number(H.精神力.点数) * 0.92));
          extraCost = '倾注识海核心本源，精神力点数永久折损 8%，挂七日「本源亏空」';
        } else if (Number(H.魂力等级) > 11) {
          H.魂力等级 = Math.max(1, Math.trunc(Number(H.魂力等级)) - 1);
          extraCost = '倾注核心修为本源，魂力等级永久 -1，挂七日「本源亏空」';
        } else {
          extraCost = '倾注核心本源，气血/魂力/精神折半并挂七日重度「本源亏空」';
        }
      }
      return extraCost;
    }
    if (item.key.startsWith('know:')) {
      if (!Array.isArray(C.已传功法)) C.已传功法 = [];
      if (!C.已传功法.includes(k)) {
        C.已传功法.push(clip(k, 32));
        if (C.已传功法.length > 120) C.已传功法.splice(0, C.已传功法.length - 120);
      }
      return `手抄拓印「${k}」（自身保留原功法，本门群内限传一回）`;
    }
    return '已发出';
  }

  // ── 互动操作：发言 / 活跃 / 领红包 / 发红包 ──
  function sanitizePacket(raw, sender, part, todayStr) {
    if (!gfIsPlainObj(raw) || !String(raw.名称 || '').trim()) return null;
    const rawDrop = String(raw.落点 || '行囊').trim();
    const safeDrop = (rawDrop === '面板' || !GF_DROP_TARGETS.includes(rawDrop)) ? '行囊' : gfFixDropTarget(rawDrop, part);
    const tier = GF_REWARD_TIERS.includes(raw.品阶) ? raw.品阶 : '黄';
    const meta = friendMeta(sender);
    return {
      id: `pk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      群友: sender,
      封: (meta && meta.封口) || '散修',
      祝福: clip(raw.祝福 || raw.说明 || raw.名称, 40),
      名称: clip(raw.名称, 20),
      品阶: tier,
      出处: '斗罗',
      说明: clip(raw.说明 || '群友隔空相赠之物。', 60),
      落点: safeDrop,
      日期: todayStr,
      已领: false,
    };
  }

  async function act(action, payload, stat, env) {
    const G = stat && stat.金手指;
    const C = G && G.聊天群;
    if (!C) return { ok: false, why: '找不到跨时代聊天群数据' };
    const part = (stat.时空 && stat.时空.当前部) || null;
    const todayStr = (stat.时空 && stat.时空.外界日期) || '';
    const W = env && env.W;

    if (action === '领红包') {
      const gc = getChat(W);
      let pk = null;
      if (payload && payload.id && Array.isArray(gc.packets)) {
        pk = gc.packets.find((p) => p && p.id === payload.id) || null;
      }
      if (!pk && payload && gfIsPlainObj(payload.红包)) pk = payload.红包;
      if (!pk) return { ok: false, why: '找不到这个红包' };
      if (pk.已领) return { ok: false, why: '这个红包已经领过了' };
      const rawDrop = String(pk.落点 || '行囊').trim();
      const safeDrop = (rawDrop === '面板' || !GF_DROP_TARGETS.includes(rawDrop)) ? '行囊' : gfFixDropTarget(rawDrop, part);
      const reward = gfPushPending(G, {
        名称: clip(pk.名称, 20) || '群友红包',
        品阶: GF_REWARD_TIERS.includes(pk.品阶) ? pk.品阶 : '黄',
        来源: '红包',
        出处: '斗罗',
        说明: clip(pk.说明, 60),
        落点: safeDrop,
        日期: todayStr || pk.日期 || '',
      }, part);
      return { ok: true, id: pk.id || null, 奖励: reward, 群友: pk.群友 || '' };
    }

    if (action !== '发言' && action !== '活跃' && action !== '发红包') return { ok: false, why: `不支持的操作：${action}` };
    const isSendPk = action === '发红包';
    let sendItem = null, sendQty = 1, sendTarget = '拼手气', sendWish = '', sendHeavy = false;
    if (isSendPk) {
      if (!Array.isArray(C.群友) || !C.群友.length) return { ok: false, why: '群里还没有群友，暂时没法发红包' };
      const all = collectSendableItems(stat);
      const flat = [...all.财物器物, ...all.自身本源, ...all.功法感悟];
      const wantKey = String((payload && payload.key) || '').trim();
      sendItem = flat.find((x) => x.key === wantKey) || null;
      if (!sendItem) return { ok: false, why: '找不到要塞进红包的物品或本源（可能已被消耗）' };
      if (sendItem.已传) return { ok: false, why: `「${sendItem.原名 || sendItem.名称}」已在群里传授过，同一门功法感悟限发一回` };
      const reqQty = payload && payload.数量 != null ? Math.trunc(Number(payload.数量)) : 1;
      if (!(reqQty >= 1)) return { ok: false, why: '红包数量至少为 1' };
      if (reqQty > (sendItem.最大数量 || 1)) return { ok: false, why: `数量不足：当前最多可发 ${sendItem.最大数量}${sendItem.单位 || '件'}` };
      sendQty = reqQty;
      const rawTarget = clip(payload && payload.目标, 16) || '拼手气';
      if (rawTarget !== '拼手气' && !C.群友.some((f) => f && f.姓名 === rawTarget)) {
        return { ok: false, why: `「${rawTarget}」不在当前群友名单中` };
      }
      sendTarget = rawTarget;
      sendWish = clip(payload && payload.寄语, 40) || '一点心意，助道友破局';
      sendHeavy = !!(payload && payload.重本源 && sendItem.可重本源);
    }
    const isSpeak = action === '发言';
    const userText = isSpeak ? clip(payload && payload.文本, 200) : '';
    const isSpoiler = isSpeak && !!(payload && payload.剧透);
    if (isSpeak && !userText) return { ok: false, why: '还没写要说的话' };

    const gc = getChat(W);
    const recentMsgs = (Array.isArray(gc.msgs) ? gc.msgs : [])
      .filter((m) => m && (m.kind === 'me' || m.kind === 'msg' || m.kind === 'bot' || m.kind === 'shift'))
      .slice(-10)
      .map((m) => `${m.kind === 'me' ? (C.群名片 || '主角') : (m.who || '系统')}：${m.sentPacket ? `[发出红包：${m.sentPacket.名称}] ${m.text}` : m.text}`)
      .join('\n') || '（暂无群聊记录）';

    const friendsText = (C.群友 || []).map((f) => {
      const m = friendMeta(f.姓名) || {};
      return `${f.姓名}（${f.部}｜${f.时间点}｜处境：${f.处境}｜世界线：${f.世界线}${m.性格 ? '｜性格：' + m.性格 : ''}${m.想知道 ? '｜想知道：' + m.想知道 : ''}${m.改命点 ? '｜改命点：' + m.改命点 : ''}）`;
    }).join('\n') || '（暂无群友）';

    const spoilersText = (C.剧透 || []).length
      ? C.剧透.map((s) => `${s.群友}：${s.内容}（${s.状态}）`).join('；')
      : '无';

    const pkActionDesc = isSendPk
      ? `【主角发出${sendTarget === '拼手气' ? '群内拼手气红包' : `专属红包（指定群友：${sendTarget}）`}】红包物品：${sendItem.名称}${sendQty > 1 ? ` ×${sendQty}${sendItem.单位 || ''}` : ''}（类别：${sendItem.子类}${sendHeavy ? '｜主角倾注自身核心重本源凝成，价值极重' : ''}｜效用说明：${sendItem.说明}）｜红包寄语：「${sendWish}」。请让${sendTarget === '拼手气' ? '群内最契合或手最快的一位群友抢到拆开，其余群友围观惊叹' : `「${sendTarget}」拆开专属红包并郑重回应，其余群友旁观议论`}；按宝物/本源/功法价值与对拆包人处境的帮助上调威望变化（高阶奇珍或重本源可加 6～15），若足以改易其异时空命运则输出世界线更新，若受恩极重可由该群友回赠 1 个符合其时代身家的谢礼红包。`
      : '';

    const baseCtx = gfPromptContext(stat, env);
    const tpl = typeof GF_PROMPT_CHAT === 'string' ? GF_PROMPT_CHAT : '';
    const prompt = gfFillTemplate(tpl, {
      ...baseCtx,
      群友: friendsText,
      最近群聊: recentMsgs,
      群名片: C.群名片 || '神秘群友',
      人设: C.人设 || '（未设）',
      威望: `${C.威望}（${C.威望档}）`,
      剧透: spoilersText,
      主角发言: isSendPk ? pkActionDesc : (isSpeak ? `${isSpoiler ? '【主角标记剧透】' : ''}${userText}` : ''),
    });

    let res;
    try {
      res = await env.generate([
        { role: 'system', content: prompt },
        { role: 'user', content: isSendPk ? `主角（${C.群名片 || '神秘群友'}）向群内发出了红包「${sendItem.名称}${sendQty > 1 ? ' ×' + sendQty : ''}」（${sendTarget === '拼手气' ? '群内拼手气' : '指定给 ' + sendTarget}），寄语：${sendWish}。请生成群友拆包反应 JSON。` : (isSpeak ? `主角（${C.群名片 || '神秘群友'}）在群里发言：${userText}` : '请生成本轮群内主动活跃或旧剧透后续，只输出一个合法 JSON 对象。') },
      ], { tag: 'gf-chat' });
    } catch (e) {
      return { ok: false, why: `群聊后台生成失败或超时：${(e && e.message) || e}` };
    }

    const rawText = typeof res === 'string' ? res : (res && res.text) || '';
    const parsed = gfParseJsonObject(rawText);
    if (!parsed || !Array.isArray(parsed.消息)) {
      return { ok: false, why: '群聊返回格式不对（未拿到 JSON 消息数组），可重试' };
    }

    let sentPacket = null;
    if (isSendPk && sendItem) {
      const costNote = applySentPacketCost(stat, C, sendItem, sendQty, sendHeavy);
      sentPacket = {
        id: `spk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        名称: sendItem.名称,
        数量: sendQty,
        单位: sendItem.单位 || '件',
        子类: sendItem.子类,
        目标: sendTarget,
        寄语: sendWish,
        重本源: sendHeavy,
        代价说明: costNote,
      };
    }

    const botName = (G.口吻 && G.口吻.名字) || '群主机器人';
    const joinedByName = new Map((C.群友 || []).map((f) => [f.姓名, f]));
    const cleanMsgs = [];
    let newPacket = null;
    for (const item of parsed.消息) {
      if (!gfIsPlainObj(item)) continue;
      const who = clip(item.发言, 16);
      const text = clip(item.内容, 240);
      if (!who || !text) continue;
      const isBot = who === botName || who === '群主机器人';
      const f = joinedByName.get(who);
      if (!isBot && !f) continue; // 拦截未入群/外书人物
      let pk = null;
      if (!isBot && !newPacket && item.红包) {
        pk = sanitizePacket(item.红包, who, part, todayStr);
        if (pk) newPacket = pk;
      }
      cleanMsgs.push({
        kind: isBot ? 'bot' : 'msg',
        who: isBot ? botName : who,
        era: f ? f.部 : '',
        text,
        packet: pk,
      });
      if (cleanMsgs.length >= 5) break;
    }

    // 威望变化夹在 -15..15
    const delta = Math.max(-15, Math.min(15, Math.trunc(Number(parsed.威望变化) || 0)));
    C.威望 = Math.max(0, Math.min(100, (C.威望 || 0) + delta));
    C.威望档 = gfPrestigeTier(C.威望);

    // 剧透更新（上限 12）
    const spList = Array.isArray(C.剧透) ? C.剧透.slice() : [];
    const cleanSpoilers = [];
    let addedPendingSpoiler = false;
    for (const s of (Array.isArray(parsed.剧透更新) ? parsed.剧透更新 : [])) {
      if (!gfIsPlainObj(s)) continue;
      const who = clip(s.群友, 16);
      const content = clip(s.内容, 40);
      const st = SPOILER_STATES.includes(s.状态) ? s.状态 : '待应验';
      if (!who || !content || !joinedByName.has(who)) continue;
      const idx = spList.findIndex((x) => x.群友 === who && x.内容 === content);
      if (idx >= 0) spList[idx] = { 群友: who, 内容: content, 状态: st };
      else {
        spList.push({ 群友: who, 内容: content, 状态: st });
        if (st === '待应验') addedPendingSpoiler = true;
      }
      cleanSpoilers.push({ 群友: who, 内容: content, 状态: st });
    }
    if (isSpoiler && !addedPendingSpoiler && C.群友.length) {
      const hitFriend = C.群友.find((f) => userText.includes(f.姓名)) || C.群友[0];
      const auto = { 群友: hitFriend.姓名, 内容: clip(userText.replace(/^@\S+\s*/u, ''), 40), 状态: '待应验' };
      spList.push(auto);
      cleanSpoilers.push(auto);
    }
    C.剧透 = spList.slice(-12);

    // 世界线更新
    const cleanShifts = [];
    for (const w of (Array.isArray(parsed.世界线更新) ? parsed.世界线更新 : [])) {
      if (!gfIsPlainObj(w)) continue;
      const who = clip(w.姓名, 16);
      const wl = clip(w.世界线, 60);
      const f = joinedByName.get(who);
      if (!f || !wl || f.世界线 === wl) continue;
      f.世界线 = wl;
      cleanShifts.push({ 姓名: who, 世界线: wl });
    }

    return {
      ok: true,
      userText,
      isSpoiler,
      发包: sentPacket,
      消息: cleanMsgs,
      威望变化: delta,
      威望: C.威望,
      威望档: C.威望档,
      剧透更新: cleanSpoilers,
      世界线更新: cleanShifts,
      新红包: newPacket,
      via: (res && res.via) || 'tavern',
    };
  }

  function afterAct(action, res, stat, ctx) {
    const W = ctx && ctx.W;
    const todayStr = (stat && stat.时空 && stat.时空.外界日期) || '';
    const hm = nowHm();
    if (action === '领红包') {
      if (res && res.id) {
        mutateChat(W, (gc) => {
          const pk = (gc.packets || []).find((p) => p && p.id === res.id);
          if (pk) pk.已领 = true;
        });
      }
      syncInject(stat, W);
      return;
    }
    if (action === '发言' || action === '活跃' || action === '发红包') {
      seedIfNeeded(stat, W);
      mutateChat(W, (gc) => {
        gc.seeded = true;
        let seq = 1;
        const nid = () => `gc_${Date.now().toString(36)}_${seq++}`;
        if (action === '发言' && res.userText) {
          gc.msgs.push({
            id: nid(), kind: 'me', who: (stat.金手指.聊天群 && stat.金手指.聊天群.群名片) || '神秘群友',
            text: res.userText, tm: hm, date: todayStr,
            spoiler: !!res.isSpoiler, spoilerState: res.isSpoiler ? '待应验' : null,
          });
        } else if (action === '发红包' && res.发包) {
          gc.msgs.push({
            id: nid(), kind: 'me', who: (stat.金手指.聊天群 && stat.金手指.聊天群.群名片) || '神秘群友',
            text: res.发包.寄语 || `发出红包：${res.发包.名称}`, tm: hm, date: todayStr,
            sentPacket: res.发包,
          });
        }
        for (const m of (res.消息 || [])) {
          if (m.packet) {
            gc.packets.unshift(m.packet);
            if (gc.packets.length > 24) gc.packets.length = 24;
          }
          gc.msgs.push({
            id: nid(), kind: m.kind, who: m.who, era: m.era || '',
            text: m.text, tm: hm, date: todayStr, packetId: m.packet ? m.packet.id : null,
          });
        }
        for (const sh of (res.世界线更新 || [])) {
          gc.msgs.push({
            id: nid(), kind: 'shift', who: sh.姓名, text: sh.世界线, tm: hm, date: todayStr,
          });
        }
        if (gc.msgs.length > 200) gc.msgs.splice(0, gc.msgs.length - 200);
        // 如果小手机聊天群页当前没开着，累计未读
        try {
          const openGc = W && W.__DL_PHONE__ && W.__DL_PHONE__.gfChat && typeof W.__DL_PHONE__.gfChat.isVisible === 'function' && W.__DL_PHONE__.gfChat.isVisible();
          if (!openGc) gc.unread = (gc.unread || 0) + (res.消息 || []).length;
        } catch (_) { /* ignore */ }
      });
      syncInject(stat, W);
    }
  }

  function onSync(stat, ctx) {
    const W = ctx && ctx.W;
    if (!stat || !stat.金手指 || stat.金手指.类型 !== '跨时代聊天群') {
      clearInject();
      return;
    }
    seedIfNeeded(stat, W);
    if (pendingInvites.length) {
      const list = pendingInvites.splice(0);
      const bot = (stat.金手指.口吻 && stat.金手指.口吻.名字) || '群主机器人';
      const todayStr = (stat.时空 && stat.时空.外界日期) || '';
      const hm = nowHm();
      mutateChat(W, (gc) => {
        let seq = 1;
        const nid = () => `gc_${Date.now().toString(36)}_inv${seq++}`;
        for (const inv of list) {
          gc.msgs.push({ id: nid(), kind: 'bot', who: bot, text: `新群友「${inv.friend.姓名}」（${inv.friend.部}）已加入本群！`, tm: hm, date: todayStr });
          if (inv.openLine) gc.msgs.push({ id: nid(), kind: 'msg', who: inv.friend.姓名, era: inv.friend.部, text: inv.openLine, tm: hm, date: todayStr });
          gc.unread = (gc.unread || 0) + 1;
        }
      });
    }
    syncInject(stat, W);
  }

  function onDestroy() {
    clearInject();
  }

  function pageData() {
    return { friends: friendsPool().map((f) => ({ 姓名: f.姓名, 部: f.部, 封口: f.封口 })) };
  }

  function bridge({ W, latestStat }) {
    return {
      chatState: () => getChat(W),
      buildInject: (stat) => buildInjectText(stat, W),
      sendableItems: (stat) => collectSendableItems(stat || (typeof latestStat === 'function' ? latestStat() : null)),
    };
  }

  return { schema, onUpdated, act, afterAct, onSync, onDestroy, pageData, bridge, collectSendableItems };
})();

const GF_PAGE = "/* 金手指 · 主页面代码的共用部分（状态栏系统页外壳 + 正文 <系统> 六皮标签）\n * build.py 把 本文件 + 页面/<类型>.js 拼起来，末尾加一句 return DLGF_PAGE_<类型>(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE))，\n * 整段由金手指脚本在主页面里用 new Function('GF', 'INFO', 'BRIDGE', 代码) 执行。\n * 视觉红线：无朱砂主色、无大圆角（≤4px）、无 emoji 图标、无远程资源、三档动效（full / reduced→lite / off）+ prefers-reduced-motion。\n */\nfunction DLGF_SHARED(GF, INFO, BRIDGE) {\n  const esc = (s) => String(s == null ? '' : s).replace(/[&<>\"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]));\n  const TIER = ['彩', '金', '红', '紫', '黄', '白'];\n  const SYS_KEY = { 未来模拟器: 'sim', 深蓝加点: 'pts', 诸天代打: 'hero', 签到打卡: 'sign', 抽奖: 'gacha', 跨时代聊天群: 'chat' };\n  const gfOf = (st) => (st && st.金手指 && typeof st.金手指 === 'object' ? st.金手指 : null);\n  const mine = (st) => { const g = gfOf(st); return !!g && g.类型 === GF; };\n\n  function dayNo(s) {\n    const m = /(前)?(\\d{1,9})年(\\d{1,2})月(\\d{1,2})日/u.exec(String(s || ''));\n    if (!m) return null;\n    const y0 = (m[1] ? -1 : 1) * Number(m[2]), mo = Number(m[3]), d = Number(m[4]);\n    const y = y0 - (mo <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;\n    const doy = Math.floor((153 * ((mo + 9) % 12) + 2) / 5) + d - 1;\n    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;\n  }\n  const daysTo = (from, to) => { const a = dayNo(from), b = dayNo(to); return a == null || b == null ? null : b - a; };\n  const short = (s) => { const m = /(\\d{1,2})月(\\d{1,2})日/u.exec(String(s || '')); return m ? `${m[1].padStart(2, '0')}.${m[2].padStart(2, '0')}` : '—'; };\n  const year = (s) => { const m = /(前)?(\\d{1,9})年/u.exec(String(s || '')); return m ? (m[1] ? '前' : '') + m[2] : '—'; };\n  const tierIn = (text) => { const m = /([彩金红紫黄白])阶/u.exec(String(text || '')); return m ? m[1] : null; };\n\n  function motionOf(kit) {\n    const raw = (kit && kit.motion) || (document.documentElement.dataset.dlMotion) || 'full';\n    if (raw === 'off') return 'off';\n    try { if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off'; } catch (_) { /* ignore */ }\n    return raw === 'reduced' || raw === 'lite' ? 'lite' : 'full';\n  }\n  const still = (kit) => motionOf(kit) !== 'full';\n\n  function frag(html) {\n    const t = document.createElement('template');\n    t.innerHTML = String(html || '').trim();\n    return t.content.firstElementChild;\n  }\n\n  function typeIn(el, text, kit, speed = 26) {\n    if (!el) return;\n    if (el._typing) { clearInterval(el._typing); el._typing = null; }\n    const s = String(text || '');\n    if (still(kit)) { el.innerHTML = `<q>${esc(s)}</q>`; return; }\n    let i = 0;\n    const q = document.createElement('q');\n    const cur = document.createElement('i');\n    cur.className = 'cur';\n    el.replaceChildren(q, cur);\n    el._typing = setInterval(() => {\n      if (!el.isConnected) { clearInterval(el._typing); el._typing = null; return; }\n      i += 1;\n      q.textContent = s.slice(0, i);\n      if (i >= s.length) {\n        clearInterval(el._typing); el._typing = null;\n        setTimeout(() => { if (cur.isConnected) cur.remove(); }, 1600);\n      }\n    }, speed);\n  }\n\n  function roll(el, to, kit, ms = 700) {\n    if (!el) return;\n    let tn = [...el.childNodes].find((n) => n.nodeType === 3);\n    if (!tn) tn = el.insertBefore(document.createTextNode(''), el.firstChild);\n    const from = Number(el.dataset.v != null ? el.dataset.v : parseFloat(tn.textContent)) || 0;\n    el.dataset.v = String(to);\n    if (still(kit) || from === to) { tn.textContent = String(to); return; }\n    const t0 = performance.now();\n    const step = () => {\n      if (!el.isConnected) return;\n      const p = Math.min(1, (performance.now() - t0) / ms);\n      tn.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) setTimeout(step, 16);\n    };\n    step();\n  }\n\n  function burst(host, x, y, colors, kit, n = 18, spread = 90) {\n    if (still(kit) || !host || !host.isConnected) return;\n    const cols = colors && colors.length ? colors : ['#fff'];\n    for (let i = 0; i < n; i += 1) {\n      const s = document.createElement('i');\n      s.className = 'jp-spark';\n      s.style.left = x + 'px';\n      s.style.top = y + 'px';\n      s.style.setProperty('--c', cols[i % cols.length]);\n      host.appendChild(s);\n      const a = Math.random() * Math.PI * 2;\n      const r = spread * (0.4 + Math.random() * 0.8);\n      if (s.animate) {\n        s.animate([\n          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },\n          { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(.2)`, opacity: 0 },\n        ], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => s.remove();\n      } else {\n        setTimeout(() => s.remove(), 400);\n      }\n    }\n  }\n\n  function toast(root, msg) {\n    if (!root) return;\n    root.querySelectorAll('.jp-toast').forEach((t) => t.remove());\n    const t = document.createElement('div');\n    t.className = 'jp-toast';\n    t.setAttribute('role', 'status');\n    t.textContent = String(msg || '');\n    root.appendChild(t);\n    setTimeout(() => { if (t.isConnected) t.remove(); }, 2700);\n  }\n\n  const disabled = (kit) => (BRIDGE && typeof BRIDGE.disabled === 'function' ? BRIDGE.disabled(kit) : '');\n  const act = (action, payload, opts) => (BRIDGE && typeof BRIDGE.act === 'function'\n    ? BRIDGE.act(action, payload, opts)\n    : Promise.resolve({ ok: false, why: '金手指写入桥不可用' }));\n  const syncBar = () => { if (BRIDGE && typeof BRIDGE.syncBar === 'function') BRIDGE.syncBar(); };\n\n  function lockBanner(reason) {\n    return reason ? `<div class=\"jp-lock\" role=\"note\">${esc(reason)}</div>` : '';\n  }\n\n  function caveat(extra) {\n    const text = extra || '面板操作写入最新 AI 楼层；重新生成或右滑这一层时，本层做过的签到、抽奖、加点等操作会一并撤销。';\n    return `<p class=\"jp-caveat\">${esc(text)}</p>`;\n  }\n\n  // ── 页头（含随时改口吻入口） ──\n  function head(G, o, kit) {\n    const tone = (G && G.口吻) || {};\n    const lock = disabled(kit);\n    return `<header class=\"jp-hd\">\n      <div class=\"jp-mark\" aria-hidden=\"true\">${o.mark || ''}</div>\n      <div class=\"jp-nm\"><b>${esc(tone.名字 || o.名字 || INFO.默认名 || '系统')}</b><span>${esc(G.类型)}${tone.预设 ? ' · ' + esc(tone.预设) : ' · 自定口吻'}</span><button type=\"button\" class=\"jp-tone-btn\" data-tone-toggle ${lock ? 'disabled' : ''}>改口吻</button></div>\n      <div class=\"jp-hs\">${(o.stats || []).map((s) => `<div><b data-k=\"${esc(s.k)}\">${esc(s.v)}${s.u ? `<small>${esc(s.u)}</small>` : ''}</b><span>${esc(s.label)}</span></div>`).join('')}</div>\n      <p class=\"jp-say\" aria-live=\"polite\"></p>\n    </header><div class=\"jp-tone\" data-part=\"tone\" hidden></div>`;\n  }\n\n  function bindToneEditor(root, G, kit) {\n    let curG = G;\n    root._syncSharedG = (nextG) => { if (nextG) curG = nextG; };\n    const notifyStat = (stat, action, extra) => {\n      if (stat && stat.金手指) curG = stat.金手指;\n      if (typeof root._onStatUpdate === 'function') root._onStatUpdate(stat, { action, ...(extra || {}) });\n      try {\n        if (typeof CustomEvent === 'function' && root.dispatchEvent) {\n          root.dispatchEvent(new CustomEvent('dl-gf-stat', { detail: { action, stat, ...(extra || {}) } }));\n        }\n      } catch (_) { /* ignore */ }\n    };\n    if (root && root.classList && root.classList.contains('jp-in')) {\n      const kids = root.children ? root.children.length : 0;\n      const waitMs = still(kit) ? 0 : (560 + Math.max(0, kids - 1) * 60);\n      if (waitMs <= 0) root.classList.remove('jp-in');\n      else setTimeout(() => { if (root && root.classList) root.classList.remove('jp-in'); }, waitMs);\n    }\n    const btn = root.querySelector('[data-tone-toggle]');\n    const box = root.querySelector('[data-part=\"tone\"]');\n    if (btn && box) {\n      const isChat = (curG && curG.类型 === '跨时代聊天群') || !!(INFO && INFO.口吻预设 === '群主机器人');\n      const presets = Array.isArray(INFO && INFO.口吻预设)\n        ? INFO.口吻预设\n        : ((BRIDGE && BRIDGE.tones && (isChat ? BRIDGE.tones.群主机器人 : BRIDGE.tones.系统)) || []);\n      let open = false;\n      function renderBox() {\n        if (!open) { box.hidden = true; box.replaceChildren(); return; }\n        const tone = (curG && curG.口吻) || {};\n        box.hidden = false;\n        box.innerHTML = `<div class=\"jp-tone-in\">\n          <div class=\"jp-tone-row\">\n            <label><span>${isChat ? '机器人名' : '系统名'}</span><input type=\"text\" data-tk=\"名字\" maxlength=\"8\" value=\"${esc(tone.名字 || '')}\"></label>\n            <label><span>称呼${isChat ? '群友' : '你'}</span><input type=\"text\" data-tk=\"称呼\" maxlength=\"8\" value=\"${esc(tone.称呼 || '')}\"></label>\n          </div>\n          ${presets.length ? `<div class=\"jp-tone-pre\">${presets.map((p, i) => `<button type=\"button\" data-tp=\"${i}\" aria-pressed=\"${String(tone.预设 === p.预设)}\">${esc(p.预设)}</button>`).join('')}</div>` : ''}\n          <label class=\"jp-tone-desc\"><span>性格与说话方式</span><textarea data-tk=\"描述\" maxlength=\"120\" rows=\"2\">${esc(tone.描述 || '')}</textarea></label>\n          <div class=\"jp-tone-acts\">\n            <button type=\"button\" class=\"jp-btn\" data-tone-cancel>取消</button>\n            <button type=\"button\" class=\"jp-btn pri\" data-tone-save>保存口吻</button>\n          </div>\n        </div>`;\n        let curPreset = tone.预设 || null;\n        const nmIn = box.querySelector('[data-tk=\"名字\"]');\n        const callIn = box.querySelector('[data-tk=\"称呼\"]');\n        const descIn = box.querySelector('[data-tk=\"描述\"]');\n        box.querySelectorAll('[data-tp]').forEach((b) => b.addEventListener('click', () => {\n          const p = presets[Number(b.dataset.tp)];\n          if (!p) return;\n          curPreset = p.预设;\n          nmIn.value = (isChat ? p.名字 : p.自称) || nmIn.value;\n          callIn.value = p.称呼 || callIn.value;\n          descIn.value = p.描述 || '';\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));\n        }));\n        descIn.addEventListener('input', () => {\n          curPreset = null;\n          box.querySelectorAll('[data-tp]').forEach((x) => x.setAttribute('aria-pressed', 'false'));\n        });\n        box.querySelector('[data-tone-cancel]').addEventListener('click', () => { open = false; renderBox(); });\n        box.querySelector('[data-tone-save]').addEventListener('click', async () => {\n          const r = await act('改口吻', { 名字: nmIn.value, 称呼: callIn.value, 预设: curPreset, 描述: descIn.value }, { deferRefresh: true });\n          if (!r.ok) { toast(root, r.why || '没存上'); return; }\n          if (r.stat && r.stat.金手指) {\n            curG = r.stat.金手指;\n            const t2 = curG.口吻 || {};\n            const nmEl = root.querySelector('.jp-nm b');\n            const subEl = root.querySelector('.jp-nm span');\n            if (nmEl) nmEl.textContent = t2.名字 || INFO.默认名 || '系统';\n            if (subEl) subEl.textContent = `${curG.类型}${t2.预设 ? ' · ' + t2.预设 : ' · 自定口吻'}`;\n            notifyStat(r.stat, '改口吻');\n          }\n          open = false;\n          renderBox();\n          toast(root, '口吻已更新，下一轮正文起生效');\n        });\n      }\n      btn.addEventListener('click', () => {\n        if (btn.disabled) return;\n        open = !open;\n        renderBox();\n      });\n    }\n    // 全金手指通用：待入账卡片的“舍弃/不学”与任务卡片的“两步确认删除”委托监听（走局部 swap，不触发整页重挂丢滚动）\n    if (!root.__dlLedgerBound) {\n      root.__dlLedgerBound = true;\n      root.addEventListener('click', async (e) => {\n        const tkDel = e.target && e.target.closest ? e.target.closest('[data-tk-del]') : null;\n        if (tkDel && !tkDel.disabled) {\n          const lock = disabled(kit);\n          if (lock) { toast(root, lock); return; }\n          const wrap = tkDel.closest('[data-tk-ctrl]');\n          if (!wrap) return;\n          const step = tkDel.dataset.tkDel;\n          if (step === 'arm') {\n            root.querySelectorAll('[data-tk-confirm]:not([hidden])').forEach((c) => {\n              c.hidden = true;\n              const arm = c.parentElement && c.parentElement.querySelector('[data-tk-del=\"arm\"]');\n              if (arm) arm.hidden = false;\n            });\n            tkDel.hidden = true;\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = false;\n            return;\n          }\n          if (step === 'cancel') {\n            const boxC = wrap.querySelector('[data-tk-confirm]');\n            if (boxC) boxC.hidden = true;\n            const arm = wrap.querySelector('[data-tk-del=\"arm\"]');\n            if (arm) arm.hidden = false;\n            return;\n          }\n          if (step === 'ok') {\n            tkDel.disabled = true;\n            const idx = Number(wrap.dataset.tkIdx);\n            const title = wrap.dataset.tkTitle || '';\n            const r = await act('删除任务', { idx: Number.isInteger(idx) ? idx : -1, 标题: title }, { deferRefresh: true });\n            if (!r.ok) {\n              tkDel.disabled = false;\n              toast(root, r.why || '删除任务失败');\n              return;\n            }\n            toast(root, `已删除任务「${r.标题 || title}」`);\n            if (r.stat && r.stat.金手指) {\n              swap(root, 'tasks', tasks(r.stat.金手指, r.stat, kit));\n              notifyStat(r.stat, '删除任务', { idx: Number.isInteger(idx) ? idx : -1, 标题: r.标题 || title });\n            }\n          }\n          return;\n        }\n        const dropBtn = e.target && e.target.closest ? e.target.closest('[data-drop-pending]') : null;\n        if (!dropBtn || dropBtn.disabled) return;\n        const lock = disabled(kit);\n        if (lock) { toast(root, lock); return; }\n        const rawIdx = Number(dropBtn.dataset.dropIdx);\n        const name = dropBtn.dataset.dropName || '';\n        dropBtn.disabled = true;\n        const r = await act('舍弃待入账', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, 名称: name }, { deferRefresh: true });\n        if (!r.ok) {\n          dropBtn.disabled = false;\n          toast(root, r.why || '舍弃失败');\n          return;\n        }\n        toast(root, `已舍弃「${r.名称 || name}」`);\n        if (r.stat && r.stat.金手指) {\n          swap(root, 'ledger', ledger(r.stat.金手指, 0));\n          notifyStat(r.stat, '舍弃待入账', { idx: Number.isInteger(rawIdx) ? rawIdx : -1, 名称: r.名称 || name });\n        }\n      });\n    }\n  }\n\n  // ── 任务（支持全金手指通用两步确认手动删除） ──\n  function tasks(G, S, kit) {\n    const list = Array.isArray(G.任务) ? G.任务 : [];\n    const on = list.filter((t) => t.状态 === '进行中').length;\n    const today = S && S.时空 && S.时空.外界日期;\n    const lock = disabled(kit);\n    return `<section class=\"jp-sec\" data-part=\"tasks\"><h5 class=\"jp-st\">任务<em>进行中 ${on}/3</em></h5>\n      ${list.length ? `<div class=\"jp-tks\">${list.map((t, idx) => {\n        const d = t.期限 === '不限' ? null : daysTo(today, t.期限);\n        const due = t.期限 === '不限' ? '不限期' : d == null ? short(t.期限) : d < 0 ? '已过期' : d === 0 ? '今日截止' : `剩 ${d} 天`;\n        const tier = tierIn(t.奖励);\n        return `<article class=\"jp-tk\" data-c=\"${esc(t.类别)}\" data-s=\"${esc(t.状态)}\">\n          <span class=\"jp-tk-k\">${esc(t.类别)}</span>\n          <div class=\"jp-tk-b\">\n            <div class=\"jp-tk-t\"><b>${esc(t.标题)}</b>${t.状态 === '进行中' ? `<time data-k=\"${d != null && d <= 1 ? 'soon' : ''}\">${esc(due)}</time>` : ''}</div>\n            <p class=\"jp-tk-c\">${esc(t.内容)}</p>\n            <div class=\"jp-tk-f\"><span class=\"g\"${tier ? ` data-tier=\"${tier}\"` : ''}>${esc(t.奖励)}</span>${t.失败 && t.失败 !== '无' ? `<span class=\"l\">${esc(t.失败)}</span>` : ''}<span class=\"jp-tk-del\" data-tk-ctrl data-tk-idx=\"${idx}\" data-tk-title=\"${esc(t.标题)}\"><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"arm\" ${lock ? 'disabled' : ''}>删除</button><span data-tk-confirm hidden><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"ok\" ${lock ? 'disabled' : ''}>确认删除</button><button type=\"button\" class=\"jp-rw-drop\" data-tk-del=\"cancel\">取消</button></span></span></div>\n          </div>\n          ${t.状态 !== '进行中' ? `<span class=\"jp-tk-stamp\">${t.状态 === '已完成' ? '完成' : '失败'}</span>` : ''}\n        </article>`;\n      }).join('')}</div>` : `<p class=\"jp-none\">${esc((G.口吻 && G.口吻.名字) || '系统')}还没发任务。</p>`}\n    </section>`;\n  }\n\n  // ── 待入账 ──\n  function rewardCard(r, cls = '', opts = null) {\n    const cross = r.出处 && r.出处 !== '斗罗';\n    const qty = Number(r.数量) > 1 ? ` ×${Math.round(Number(r.数量))}` : '';\n    const canDrop = !!(opts && opts.canDrop && r.状态 === '待入账');\n    const dropLabel = r.落点 === '功法' ? '不学/舍弃' : '舍弃';\n    return `<article class=\"jp-rw ${cls}\"${r.品阶 ? ` data-tier=\"${esc(r.品阶)}\"` : ''}>\n      <div class=\"jp-rw-h\">${r.品阶 ? `<span class=\"jp-rw-t\">${esc(r.品阶)}</span>` : ''}<b>${esc(r.名称)}${esc(qty)}</b>${cross ? `<span class=\"jp-rw-x\">${r.彩蛋 ? '彩蛋 · ' : '跨界 · '}${esc(r.出处)}</span>` : ''}</div>\n      ${r.说明 ? `<p>${esc(r.说明)}</p>` : ''}\n      <div class=\"jp-rw-f\"><span class=\"to\">${esc(r.落点 || '其他')}</span><span>${esc(r.来源 || '')} · ${short(r.日期)}</span>${r.状态 === '待入账' ? '<span class=\"wait\">等正文入账</span>' : ''}${canDrop ? `<button type=\"button\" class=\"jp-rw-drop\" data-drop-pending=\"1\" data-drop-idx=\"${opts.rawIdx}\" data-drop-name=\"${esc(r.名称)}\" title=\"直接从待入账移除（不返券不折钱）\">${dropLabel}</button>` : ''}</div>\n    </article>`;\n  }\n\n  function ledger(G, freshCount = 0) {\n    // 待入账按时间追加在末尾，显示时最新排最前；保留原数组下标供精准舍弃\n    const raw = Array.isArray(G.待入账) ? G.待入账 : [];\n    const list = [];\n    for (let i = raw.length - 1; i >= 0; i -= 1) {\n      if (raw[i] && raw[i].状态 === '待入账') list.push({ r: raw[i], rawIdx: i });\n    }\n    const log = Array.isArray(G.入账记录) ? G.入账记录 : [];\n    const autoList = Array.isArray(G.直入摘要) ? G.直入摘要 : [];\n    return `<section class=\"jp-sec\" data-part=\"ledger\"><h5 class=\"jp-st\">待入账<em>${list.length} 件待落地${autoList.length ? ` · 本层已直入 ${autoList.length} 件` : ''}</em></h5>\n      ${autoList.length ? `<p class=\"jp-none\" style=\"margin-bottom:8px;color:var(--ok)\">已自动入袋（已在背包/钱包/气运生效，下轮正文顺带概括）：${esc(autoList.slice(-12).join('、'))}${autoList.length > 12 ? ` 等 ${autoList.length} 件` : ''}</p>` : ''}\n      ${list.length ? `<div class=\"jp-lg\">${list.map((it, i) => rewardCard(it.r, i < freshCount ? 'new' : '', { canDrop: true, rawIdx: it.rawIdx })).join('')}</div>` : '<p class=\"jp-none\">没有等着入账的东西。</p>'}\n      ${log.length ? `<ol class=\"jp-log\">${log.slice(0, 8).map((x) => `<li><b>${esc(x.名称)}</b><span>→ ${esc(x.落点)}</span><time>${short(x.日期)}</time></li>`).join('')}</ol>` : ''}\n    </section>`;\n  }\n\n  function swap(root, part, html) {\n    const old = root.querySelector(`[data-part=\"${part}\"]`);\n    const nu = frag(html);\n    if (nu && typeof nu.setAttribute === 'function') nu.setAttribute('data-swapped', '1');\n    if (old && nu) old.replaceWith(nu);\n    return nu;\n  }\n\n  function dockMark(sys, iconPath, inner, k, title, kit, tab) {\n    const el = frag(`<button type=\"button\" class=\"jp-dk\" data-sys=\"${esc(sys)}\" data-k=\"${esc(k || '')}\" title=\"${esc(title || '')}\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"square\" aria-hidden=\"true\">${iconPath}</svg>${inner}</button>`);\n    if (kit && typeof kit.open === 'function' && tab) el.addEventListener('click', () => kit.open(tab));\n    return el;\n  }\n\n  // ── 正文块头解析（契约 §3） ──\n  const BLOCK_META_KEYS = new Set(['类别', '标题', '人物', '出处', '阶段']);\n  function parseBlock(inner) {\n    const lines = String(inner == null ? '' : inner).replace(/^\\n+|\\n+$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i += 1) {\n      const m = /^\\s*([^｜|\\s]{1,6})[｜|](.*)$/u.exec(lines[i]);\n      if (!m || !BLOCK_META_KEYS.has(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n\n  // ── 正文 <系统> 块渲染器（六个金手指共用，按 金手指.类型 换皮） ──\n  const systemBlock = {\n    render(seg, kit) {\n      const { meta, body } = parseBlock(seg.inner);\n      const st = kit && kit.env && kit.env.stat;\n      const G = (st && st.金手指) || { 类型: GF, 口吻: { 名字: INFO.默认名 } };\n      const key = (INFO && INFO.key) || SYS_KEY[G.类型] || 'sim';\n      const tone = G.口吻 || {};\n      const cat = meta.类别 || '提示';\n      const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null;\n      const attrs = {\n        class: 'sx qt-sx' + (t != null ? ' in' : ''),\n        'data-sys': key,\n        'data-cat': cat,\n        style: t != null ? { '--gf-t': `-${t.toFixed(2)}s` } : null,\n      };\n      const lines = body ? body.split('\\n').filter((l) => l.trim()) : [];\n      return kit.h('section', attrs,\n        kit.h('div', { class: 'sx-hd' },\n          kit.h('span', { class: 'sx-ding', text: key === 'chat' ? '群公告' : '叮' }),\n          kit.h('span', { class: 'sx-nm', text: tone.名字 || G.类型 || '系统' }),\n          kit.h('span', { class: 'sx-k', text: cat })),\n        meta.标题 ? kit.h('h5', { class: 'qt-sx-t', text: meta.标题 }) : null,\n        lines.map((l) => kit.h('p', { class: 'sx-line' }, kit.sub ? kit.sub(l) : l)));\n    },\n  };\n\n  // ── 共用样式（自带 @property --qa、品阶色、系统色、关键帧、.jp 外壳与 <系统> 六皮） ──\n  const CSS = `\n@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}\n@keyframes qyHue{to{--qa:360deg}}\n@keyframes qyShine{0%{background-position:130% 0}55%,100%{background-position:-130% 0}}\n@keyframes sxBlink{50%{opacity:0}}\n@keyframes sxIn{from{opacity:0;transform:translateY(8px)}}\n@keyframes sxScan{to{top:110%}}\n@keyframes sxGlitch{0%{opacity:0;clip-path:inset(40% 0 52% 0);transform:translateX(-6px)}20%{opacity:1;clip-path:inset(10% 0 70% 0);transform:translateX(5px)}40%{clip-path:inset(60% 0 10% 0);transform:translateX(-3px)}60%{clip-path:inset(0 0 30% 0)}80%,100%{clip-path:inset(0);transform:none}}\n@keyframes sxFlowY{to{background-position:0 14px}}\n@keyframes sxRoll{from{transform:translateY(70%);opacity:0}}\n@keyframes sxTurn{to{transform:rotate(405deg)}}\n@keyframes sxStamp{0%{transform:rotate(-10deg) scale(2.4);opacity:0}60%{transform:rotate(-10deg) scale(.92);opacity:1}100%{transform:rotate(-10deg) scale(1)}}\n@keyframes sxSweep{40%,100%{transform:translateX(100%)}}\n@keyframes jpRise{from{opacity:0;transform:translateY(10px)}}\n@keyframes jpPulse{50%{opacity:.2}}\n@keyframes jpDrop{0%{opacity:0;transform:translateY(-16px) scale(1.04);filter:brightness(2.2)}60%{opacity:1}100%{filter:none}}\n@keyframes jpToast{0%{opacity:0;transform:translate(-50%,10px)}12%,82%{opacity:1;transform:translate(-50%,0)}100%{opacity:0;transform:translate(-50%,-6px)}}\n@keyframes jpSpin{to{transform:rotate(360deg)}}\n\n:is(.jp,.jp-dk,.sx)[data-sys=\"sim\"]{--s1:#5FE3F0;--s2:#04141c;--sg:rgba(95,227,240,.45);--s3:#FF4D6A}\n:is(.jp,.jp-dk,.sx)[data-sys=\"pts\"]{--s1:#4C9BFF;--s2:#030b1c;--sg:rgba(76,155,255,.45);--s3:#9FF3FF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"hero\"]{--s1:#B994FF;--s2:#0b0718;--sg:rgba(185,148,255,.45);--s3:#FFD36B}\n:is(.jp,.jp-dk,.sx)[data-sys=\"sign\"]{--s1:#E6B562;--s2:#140c04;--sg:rgba(230,181,98,.45);--s3:#FFF0C2}\n:is(.jp,.jp-dk,.sx)[data-sys=\"gacha\"]{--s1:#FFB341;--s2:#0d0a12;--sg:rgba(255,179,65,.42);--s3:#D96BFF}\n:is(.jp,.jp-dk,.sx)[data-sys=\"chat\"]{--s1:#7CF5C8;--s2:#061412;--sg:rgba(124,245,200,.4);--s3:#D8C39A}\n${INFO && INFO.key && !SYS_KEY[GF] && Array.isArray(INFO.色) ? `:is(.jp,.jp-dk,.sx)[data-sys=\"${String(INFO.key).replace(/[^a-z0-9-]/g, '')}\"]{--s1:${INFO.色[0] || '#5FE3F0'};--s2:${INFO.色[1] || '#04141c'};--sg:color-mix(in srgb,${INFO.色[0] || '#5FE3F0'} 45%,transparent);--s3:${INFO.色[2] || '#FFD36B'}}` : ''}\n\n#dl-root .jp [data-tier=\"白\"]{--c1:#F4F1EA;--c2:#A9A291;--cg:rgba(244,241,234,.28)}\n#dl-root .jp [data-tier=\"黄\"]{--c1:#FFF066;--c2:#C9A818;--cg:rgba(255,240,102,.38)}\n#dl-root .jp [data-tier=\"紫\"]{--c1:#C3A2F2;--c2:#4E2585;--cg:rgba(176,138,224,.44)}\n#dl-root .jp [data-tier=\"红\"]{--c1:#F0565E;--c2:#7A111B;--cg:rgba(224,71,79,.5)}\n#dl-root .jp [data-tier=\"金\"]{--c1:#FFAE34;--c2:#9E5608;--cg:rgba(255,174,52,.55)}\n#dl-root .jp [data-tier=\"彩\"]{--c1:#7CE8FF;--c2:#C97BFF;--cg:rgba(124,232,255,.48);--rb:linear-gradient(98deg,#FF6B8B 0%,#FFB84D 24%,#5CE6A0 50%,#4DC9FF 76%,#C97BFF 100%);--rb-tx:linear-gradient(95deg,#FF85A1 0%,#FFD166 26%,#6FF2B3 52%,#66D9FF 78%,#D896FF 100%)}\n#dl-root .jp [data-tier=\"纪念\"]{--c1:#FF8AD8;--c2:#9B5DE5;--cg:rgba(255,138,216,.42);--rb:linear-gradient(98deg,#FF7EB3 0%,#FFB86C 52%,#C98BFF 100%);--rb-tx:linear-gradient(95deg,#FF94C2 0%,#FFD08A 52%,#D8A6FF 100%)}\n#dl-root .jp [data-tier=\"厄\"]{--c1:#A49FB1;--c2:#0A090D;--cg:rgba(0,0,0,.9)}\n#dl-root .jp [data-tier=\"绝\"]{--c1:#E0263B;--c2:#060509;--cg:rgba(150,10,26,.6)}\n\n#dl-root .jp{--tx:#E8ECF2;--tx2:#A9B0BF;--tx3:#687084;--ln:color-mix(in srgb,var(--s1) 16%,transparent);--ln2:color-mix(in srgb,var(--s1) 32%,transparent);--ok:#7BE0A6;--bad:#FF7A86;--warn:#FFC15A;--serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Songti SC\",\"STSong\",\"SimSun\",serif;--sans:\"Noto Sans SC\",system-ui,-apple-system,\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"JetBrains Mono\",\"Cascadia Mono\",Consolas,ui-monospace,monospace;--ease:cubic-bezier(.2,.7,.2,1);--snap:cubic-bezier(.7,0,.2,1);container:jp/inline-size;position:relative;isolation:isolate;min-height:100%;color:var(--tx);background:var(--s2);font:13.5px/1.65 var(--sans);overflow-x:clip;border:1px solid var(--ln)}\n#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after{box-sizing:border-box}\n#dl-root .jp button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}\n#dl-root .jp :focus-visible{outline:1px solid var(--s1);outline-offset:2px}\n#dl-root .jp p{margin:0}#dl-root .jp h4,#dl-root .jp h5{margin:0}\n#dl-root .jp.jp-in>:not([data-swapped]){animation:jpRise .55s var(--ease) both;animation-delay:calc(var(--i,0) * 60ms)}\n\n#dl-root .jp-lock{padding:8px 16px;font:600 12px/1.5 var(--sans);color:var(--warn);background:rgba(255,193,90,.09);border-bottom:1px solid rgba(255,193,90,.28)}\n#dl-root .jp-caveat{padding:10px 20px 14px;font:11.5px/1.55 var(--sans);color:var(--tx3);border-top:1px solid var(--ln)}\n\n#dl-root .jp-hd{position:relative;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:18px 20px 16px;border-bottom:1px solid var(--ln);overflow:hidden}\n#dl-root .jp-hd::before{content:\"\";position:absolute;inset:0;z-index:-1;background:radial-gradient(80% 140% at 0% 0%,color-mix(in srgb,var(--s1) 18%,transparent),transparent 60%)}\n#dl-root .jp-mark{grid-row:span 2;width:54px;height:54px;color:var(--s1);filter:drop-shadow(0 0 10px var(--sg))}\n#dl-root .jp-mark svg{width:100%;height:100%;overflow:visible}\n#dl-root .jp-nm{display:flex;align-items:baseline;flex-wrap:wrap;gap:4px 10px;min-width:0}\n#dl-root .jp-nm b{font:900 22px/1.1 var(--serif);letter-spacing:.16em;color:#fff;text-shadow:0 0 18px var(--sg)}\n#dl-root .jp-nm span{font:600 10.5px/1 var(--mono);letter-spacing:.2em;color:color-mix(in srgb,var(--s1) 75%,#fff)}\n#dl-root .jp .jp-tone-btn{padding:2px 8px;font:600 11px/1.5 var(--sans);color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 8%,transparent)}\n#dl-root .jp .jp-tone-btn:hover:not([disabled]){border-color:var(--s1)}\n#dl-root .jp .jp-tone-btn[disabled]{opacity:.38;cursor:not-allowed}\n#dl-root .jp-say{grid-column:2/4;min-height:1.65em;color:var(--tx2);font-size:13px}\n#dl-root .jp-say q{quotes:\"「\" \"」\";color:var(--tx)}\n#dl-root .jp-say .cur{display:inline-block;width:.45em;height:1em;margin-left:2px;vertical-align:-.12em;background:var(--s1);animation:sxBlink 1s steps(1) infinite}\n#dl-root .jp-hs{grid-row:1;grid-column:3;display:flex;gap:18px}\n#dl-root .jp-hs div{text-align:right}\n#dl-root .jp-hs b{display:block;font:700 22px/1 var(--mono);color:var(--s1);text-shadow:0 0 12px var(--sg);font-variant-numeric:tabular-nums}\n#dl-root .jp-hs b small{font-size:12px;color:var(--tx3);margin-left:2px}\n#dl-root .jp-hs span{font:600 10px/1.9 var(--mono);letter-spacing:.2em;color:var(--tx3)}\n\n#dl-root .jp-tone{padding:12px 20px 14px;background:rgba(0,0,0,.32);border-bottom:1px solid var(--ln)}\n#dl-root .jp-tone-in{display:flex;flex-direction:column;gap:10px}\n#dl-root .jp-tone-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n#dl-root .jp-tone label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .jp-tone input,#dl-root .jp-tone textarea{width:100%;padding:7px 10px;font:13px/1.5 var(--sans);color:var(--tx);background:#05060a;border:1px solid var(--ln2);outline:none;border-radius:0}\n#dl-root .jp-tone input:focus,#dl-root .jp-tone textarea:focus{border-color:var(--s1)}\n#dl-root .jp-tone-pre{display:flex;flex-wrap:wrap;gap:6px}\n#dl-root .jp .jp-tone-pre button{padding:4px 10px;font:600 12px/1.4 var(--serif);color:var(--tx2);border:1px solid var(--ln2);background:rgba(255,255,255,.02)}\n#dl-root .jp .jp-tone-pre button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1);border-color:var(--s1)}\n#dl-root .jp-tone-acts{display:flex;justify-content:flex-end;gap:8px}\n#dl-root .jp .jp-tone-acts .jp-btn{min-height:34px;padding:0 14px;font-size:12px}\n\n#dl-root .jp-sec{position:relative;padding:16px 20px}\n#dl-root .jp-sec+.jp-sec{border-top:1px solid var(--ln)}\n#dl-root .jp-st{display:flex;align-items:center;gap:10px;margin:0 0 12px;font:700 11px/1 var(--mono);letter-spacing:.3em;color:color-mix(in srgb,var(--s1) 80%,#fff)}\n#dl-root .jp-st::before{content:\"\";width:14px;height:2px;background:var(--s1);box-shadow:0 0 6px var(--s1)}\n#dl-root .jp-st::after{content:\"\";flex:1;height:1px;background:linear-gradient(90deg,var(--ln2),transparent)}\n#dl-root .jp-st em{order:2;font-style:normal;font-weight:500;letter-spacing:.12em;color:var(--tx3)}\n#dl-root .jp-none{color:var(--tx3);font-size:12.5px}\n\n#dl-root .jp .jp-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;font:700 13px/1 var(--serif);letter-spacing:.2em;color:var(--s1);border:1px solid var(--ln2);background:color-mix(in srgb,var(--s1) 6%,transparent);clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);transition:background .25s,border-color .25s,color .25s,transform .15s}\n#dl-root .jp .jp-btn:hover:not([disabled]){border-color:var(--s1);background:color-mix(in srgb,var(--s1) 14%,transparent)}\n#dl-root .jp .jp-btn:active:not([disabled]){transform:translateY(1px)}\n#dl-root .jp .jp-btn.pri{color:var(--s2);background:linear-gradient(100deg,color-mix(in srgb,var(--s1) 80%,#fff),var(--s1));border-color:transparent;box-shadow:0 0 18px var(--sg)}\n#dl-root .jp .jp-btn[disabled]{opacity:.38;cursor:not-allowed;filter:saturate(.3)}\n#dl-root .jp .jp-btn svg{width:15px;height:15px}\n#dl-root .jp .jp-seg{display:inline-flex;border:1px solid var(--ln2)}\n#dl-root .jp .jp-seg button{padding:7px 14px;font:600 12px/1 var(--serif);letter-spacing:.16em;color:var(--tx2);transition:background .25s,color .25s}\n#dl-root .jp .jp-seg button[aria-pressed=\"true\"]{color:var(--s2);background:var(--s1)}\n#dl-root .jp-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 7px;font:600 11px/1.5 var(--mono);letter-spacing:.06em;color:var(--tx2);border:1px solid var(--ln2)}\n#dl-root .jp-chip[data-tier]{color:var(--c1);border-color:color-mix(in srgb,var(--c1) 45%,transparent);background:color-mix(in srgb,var(--c1) 8%,transparent)}\n#dl-root .jp-chip[data-tier=\"彩\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,107,139,.15),rgba(255,184,77,.12) 25%,rgba(92,230,160,.12) 50%,rgba(77,201,255,.15) 75%,rgba(201,123,255,.17));color:#8BE9FF;font-weight:700}\n#dl-root .jp-chip[data-tier=\"彩\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n#dl-root .jp-chip[data-tier=\"纪念\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(98deg,rgba(255,126,179,.15),rgba(255,184,108,.12) 52%,rgba(201,139,255,.16));color:#FF94C2;font-weight:700}\n#dl-root .jp-chip[data-tier=\"纪念\"]>span{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n\n#dl-root .jp-tks{display:grid;gap:8px}\n#dl-root .jp-tk{--kc:var(--tx3);position:relative;display:grid;grid-template-columns:26px minmax(0,1fr);background:rgba(255,255,255,.025);border:1px solid var(--ln);overflow:hidden;transition:border-color .3s,background .3s}\n#dl-root .jp-tk[data-c=\"主线\"]{--kc:var(--s1)}\n#dl-root .jp-tk[data-c=\"突发\"]{--kc:#FF9A3D}\n#dl-root .jp-tk:hover{border-color:var(--ln2);background:rgba(255,255,255,.04)}\n#dl-root .jp-tk-k{display:grid;place-items:center;writing-mode:vertical-rl;font:800 11px/1 var(--serif);letter-spacing:.4em;color:var(--s2);background:var(--kc)}\n#dl-root .jp-tk[data-c=\"日常\"] .jp-tk-k{color:var(--tx2);background:rgba(255,255,255,.06)}\n#dl-root .jp-tk[data-c=\"突发\"] .jp-tk-k{background:repeating-linear-gradient(-45deg,#FF9A3D 0 6px,#E07A1C 6px 12px)}\n#dl-root .jp-tk-b{padding:9px 12px 10px;min-width:0}\n#dl-root .jp-tk-t{display:flex;align-items:baseline;gap:10px}\n#dl-root .jp-tk-t b{font:700 14px/1.4 var(--serif);letter-spacing:.06em}\n#dl-root .jp-tk-t time{margin-left:auto;flex:none;font:600 11px/1 var(--mono);color:var(--tx3)}\n#dl-root .jp-tk-t time[data-k=\"soon\"]{color:var(--warn)}\n#dl-root .jp-tk-c{margin-top:3px;color:var(--tx2);font-size:12.5px}\n#dl-root .jp-tk-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin-top:7px;font-size:11.5px;color:var(--tx3)}\n#dl-root .jp-tk-f .g{color:var(--tx)}#dl-root .jp-tk-f .g[data-tier]{color:var(--c1)}#dl-root .jp-tk-f .g[data-tier=\"彩\"]{display:inline-block;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700}#dl-root .jp-tk-f .g::before{content:\"奖 \";color:var(--kc);-webkit-text-fill-color:var(--kc);font-family:var(--mono)}\n#dl-root .jp-tk-f .l::before{content:\"罚 \";color:var(--bad);font-family:var(--mono)}\n#dl-root .jp-tk-del{margin-left:auto;display:inline-flex;align-items:center;gap:4px}\n#dl-root .jp-tk[data-s=\"已完成\"],#dl-root .jp-tk[data-s=\"已失败\"]{opacity:.55}\n#dl-root .jp-tk[data-s=\"已完成\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:color-mix(in srgb,var(--ok) 70%,transparent)}\n#dl-root .jp-tk[data-s=\"已失败\"] .jp-tk-t b{text-decoration:line-through;text-decoration-color:var(--bad)}\n#dl-root .jp-tk-stamp{position:absolute;right:12px;bottom:6px;padding:1px 6px;font:900 13px/1.3 var(--serif);letter-spacing:.3em;border:2px solid;transform:rotate(-8deg);opacity:.9}\n#dl-root .jp-tk[data-s=\"已完成\"] .jp-tk-stamp{color:var(--ok)}#dl-root .jp-tk[data-s=\"已失败\"] .jp-tk-stamp{color:var(--bad)}\n\n#dl-root .jp-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}\n#dl-root .jp-rw{position:relative;padding:10px 12px 10px 15px;border:1px solid color-mix(in srgb,var(--c1,#888) 30%,transparent);background:linear-gradient(100deg,color-mix(in srgb,var(--c1,#888) 13%,transparent),transparent 70%),rgba(0,0,0,.25);overflow:hidden}\n#dl-root .jp-rw[data-tier=\"彩\"]{border-color:transparent;border-image:var(--rb) 1;background:linear-gradient(100deg,rgba(255,107,139,.11),rgba(77,201,255,.10) 42%,rgba(201,123,255,.11) 70%,transparent 88%),rgba(0,0,0,.28)}\n#dl-root .jp-rw::before{content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--c1,#888);box-shadow:0 0 10px var(--c1,#888)}\n#dl-root .jp-rw[data-tier=\"彩\"]::before{background:linear-gradient(180deg,#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF);box-shadow:0 0 10px rgba(124,232,255,.55)}\n#dl-root .jp-rw[data-tier=\"金\"]::after,#dl-root .jp-rw[data-tier=\"彩\"]::after{content:\"\";position:absolute;inset:0;background:linear-gradient(110deg,transparent 40%,rgba(255,240,190,.16) 50%,transparent 60%);background-size:250% 100%;animation:qyShine 4.4s var(--ease) infinite;pointer-events:none}\n#dl-root .jp-rw-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n#dl-root .jp-rw-h b{font:700 14.5px/1.35 var(--serif);color:#fff}\n#dl-root .jp-rw-t{flex:none;padding:1px 5px;font:800 10.5px/1.4 var(--mono);color:#0b0c10;background:var(--c1,#888)}\n#dl-root :is([data-tier=\"彩\"],[data-tier=\"纪念\"]) .jp-rw-t,#dl-root .jp-rw-t:is([data-tier=\"彩\"],[data-tier=\"纪念\"]){background:var(--rb);color:#0b0c10}\n#dl-root .jp-rw-x{margin-left:auto;flex:none;padding:1px 6px;font:700 10.5px/1.4 var(--mono);letter-spacing:.08em;color:var(--s3);border:1px solid color-mix(in srgb,var(--s3) 55%,transparent);text-shadow:0 0 6px var(--s3)}\n#dl-root .jp-rw p{margin-top:4px;color:var(--tx2);font-size:12px}\n#dl-root .jp-rw-f{display:flex;align-items:center;gap:10px;margin-top:7px;font:600 10.5px/1 var(--mono);color:var(--tx3);letter-spacing:.06em;flex-wrap:wrap}\n#dl-root .jp-rw-f .to{color:var(--tx)}#dl-root .jp-rw-f .to::before{content:\"→ \";color:var(--c1,#888)}\n#dl-root .jp-rw-f .wait{margin-left:auto;display:inline-flex;align-items:center;gap:5px;color:var(--warn)}\n#dl-root .jp-rw-f .wait::before{content:\"\";width:5px;height:5px;background:var(--warn);animation:jpPulse 1.4s ease-in-out infinite}\n#dl-root .jp-rw-drop{margin-left:4px;padding:2px 8px;border:1px solid rgba(255,110,120,.42);border-radius:999px;background:rgba(255,90,95,.1);color:#ff9aa2;font:600 10.5px/1.35 var(--mono);cursor:pointer;transition:background .15s,border-color .15s,color .15s}\n#dl-root .jp-rw-drop:hover:not([disabled]){background:rgba(255,90,95,.24);border-color:rgba(255,110,120,.78);color:#ffd6da}\n#dl-root .jp-rw-drop[disabled]{opacity:.45;cursor:not-allowed}\n#dl-root .jp-rw.new{animation:jpDrop .7s var(--snap) both}\n#dl-root .jp-log{display:grid;gap:2px;margin-top:10px;padding:0;margin-bottom:0;font-size:12px;color:var(--tx3)}\n#dl-root .jp-log li{display:flex;gap:10px;list-style:none}\n#dl-root .jp-log b{font-weight:500;color:var(--tx2)}#dl-root .jp-log time{margin-left:auto;font-family:var(--mono)}\n\n#dl-root .jp-toast{position:absolute;left:50%;bottom:14px;z-index:30;max-width:calc(100% - 32px);padding:9px 16px;font:600 13px/1.4 var(--serif);letter-spacing:.06em;color:var(--s2);background:var(--s1);box-shadow:0 0 24px var(--sg);transform:translateX(-50%);animation:jpToast 2.6s var(--ease) both;pointer-events:none}\n#dl-root .jp-spark{position:absolute;z-index:25;width:4px;height:4px;background:var(--c,#fff);box-shadow:0 0 6px var(--c,#fff);pointer-events:none}\n\n#dl-root .jp-dk{display:inline-flex;align-items:center;gap:5px;padding:2px 6px;font:700 12px/1 ui-monospace,Consolas,monospace;color:var(--s1);font-variant-numeric:tabular-nums;background:transparent;border:0;cursor:pointer;white-space:nowrap}\n#dl-root .jp-dk svg{width:15px;height:15px;flex:none;filter:drop-shadow(0 0 4px var(--sg))}\n#dl-root .jp-dk small{font-weight:500;color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"dim\"]{color:var(--dl-ink3,#7a8090)}\n#dl-root .jp-dk[data-k=\"hot\"] svg{animation:jpPulse 1.6s ease-in-out infinite}\n#dl-root .jp-dk .dot{width:6px;height:6px;background:var(--s3);box-shadow:0 0 6px var(--s3)}\n\n/* ── 正文 <系统> 标签六套皮肤 ── */\n[data-dlp-theme] .sx{position:relative;max-width:560px;margin:16px auto;padding:14px 18px 16px;font:14.5px/1.75 var(--dlp-sans,system-ui,sans-serif);color:#E8ECF2;background:var(--s2);border:1px solid color-mix(in srgb,var(--s1) 45%,transparent);isolation:isolate;overflow:hidden;--dlp-on:#E8ECF2;--dlp-on2:#A9B0BF}\n[data-dlp-theme] .sx-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}\n[data-dlp-theme] .sx-ding{font:900 15px/1 var(--dlp-serif,serif);letter-spacing:.3em;color:var(--s1)}\n[data-dlp-theme] .sx-nm{font:700 13px/1 var(--dlp-serif,serif);letter-spacing:.2em;color:#fff}\n[data-dlp-theme] .sx-k{margin-left:auto;padding:4px 8px;font:600 11px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:var(--s2);background:var(--s1)}\n[data-dlp-theme] .qt-sx-t{margin:0 0 4px;font:800 15px/1.4 var(--dlp-serif,serif);letter-spacing:.1em;color:#fff}\n[data-dlp-theme] .qt-sx[data-cat=\"警告\"] .sx-k{background:#FF7A86!important;color:#1a0508!important}\n[data-dlp-theme] .qt-sx[data-cat=\"任务失败\"] .sx-k{background:#6f7689!important;color:#fff!important}\n[data-dlp-theme] .sx-line{margin:4px 0 0;min-height:1.5em}\n[data-dlp-theme] .sx.in{animation:sxIn .7s var(--gf-t,0s) cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"sim\"]{background:linear-gradient(180deg,rgba(8,40,52,.9),rgba(3,16,22,.94)),var(--s2);border-color:rgba(95,227,240,.55);box-shadow:0 0 24px rgba(95,227,240,.16),inset 0 0 30px rgba(95,227,240,.08)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::before{content:\"\";position:absolute;inset:0;z-index:-1;background:repeating-linear-gradient(0deg,rgba(95,227,240,.06) 0 1px,transparent 1px 3px)}\n[data-dlp-theme] .sx[data-sys=\"sim\"]::after{content:\"\";position:absolute;left:0;right:0;top:-30%;height:30%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 3.2s linear infinite;pointer-events:none}\n[data-dlp-theme] .sx[data-sys=\"sim\"] .sx-nm::before{content:\"◇ \";color:var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"sim\"].in{animation:sxGlitch .6s var(--gf-t,0s) steps(6) both}\n[data-dlp-theme] .sx[data-sys=\"pts\"]{padding-left:26px;background:linear-gradient(100deg,rgba(10,36,84,.95),rgba(3,11,28,.96));border-color:rgba(76,155,255,.5);font-family:ui-monospace,Consolas,monospace;font-size:13.5px}\n[data-dlp-theme] .sx[data-sys=\"pts\"]::before{content:\"\";position:absolute;left:9px;top:12px;bottom:12px;width:4px;background:repeating-linear-gradient(180deg,var(--s1) 0 3px,transparent 3px 7px);opacity:.7;animation:sxFlowY 1.2s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"pts\"] .sx-ding{font-family:ui-monospace,Consolas,monospace;letter-spacing:.1em}\n[data-dlp-theme] .sx[data-sys=\"hero\"]{background:radial-gradient(60% 90% at 85% 0%,rgba(185,148,255,.28),transparent 70%),radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 60%,#fff6,transparent),radial-gradient(1px 1px at 40% 80%,#fff7,transparent),linear-gradient(180deg,#120b26,#07040f);border:1px solid rgba(255,211,107,.45);border-top:2px solid var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-ding{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"hero\"] .sx-k{background:linear-gradient(90deg,var(--s3),var(--s1))}\n[data-dlp-theme] .sx[data-sys=\"hero\"]::after{content:\"\";position:absolute;right:-40px;top:-40px;width:120px;height:120px;border:1px solid rgba(255,211,107,.25);transform:rotate(45deg);box-shadow:0 0 0 10px rgba(185,148,255,.06),0 0 0 22px rgba(185,148,255,.04);animation:sxTurn 18s linear infinite;z-index:-1}\n[data-dlp-theme] .sx[data-sys=\"sign\"]{background:linear-gradient(135deg,rgba(230,181,98,.10),transparent 40%),linear-gradient(180deg,#24160a,#130b04);border:1px solid #8a6328;box-shadow:inset 0 0 0 3px #130b04,inset 0 0 0 4px rgba(230,181,98,.5)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-ding,[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-nm{color:var(--s3)}\n[data-dlp-theme] .sx[data-sys=\"sign\"] .sx-k{color:#2a1808;background:linear-gradient(180deg,#F4D28E,#B9852F)}\n[data-dlp-theme] .sx[data-sys=\"sign\"]::after{content:\"签\";position:absolute;right:14px;bottom:10px;z-index:-1;display:grid;place-items:center;width:46px;height:46px;font:900 26px/1 var(--dlp-serif,serif);color:rgba(230,181,98,.22);border:2px solid rgba(230,181,98,.22);transform:rotate(-10deg)}\n[data-dlp-theme] .sx[data-sys=\"sign\"].in::after{animation:sxStamp .7s .25s cubic-bezier(.7,0,.2,1) both}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]{padding-top:18px;background:linear-gradient(180deg,#1a1222,#0b0810);border-color:rgba(255,179,65,.4)}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::before{content:\"\";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#F4F1EA 0 16.6%,#FFF066 0 33.3%,#C3A2F2 0 50%,#F0565E 0 66.6%,#FFAE34 0 83.3%,transparent 0),conic-gradient(from var(--qa,0deg),#FF6B8B,#FFB84D,#5CE6A0,#4DC9FF,#C97BFF,#FF6B8B);animation:qyHue 4s linear infinite}\n[data-dlp-theme] .sx[data-sys=\"gacha\"]::after{content:\"\";position:absolute;inset:0;z-index:-1;background:linear-gradient(100deg,transparent 35%,rgba(255,236,190,.12),transparent 65%);transform:translateX(-100%);animation:sxSweep 3.4s cubic-bezier(.2,.7,.2,1) infinite}\n[data-dlp-theme] .sx[data-sys=\"chat\"]{background:linear-gradient(180deg,#0c201d,#061210);border-color:rgba(124,245,200,.4);border-left:3px solid var(--s1)}\n[data-dlp-theme] .sx[data-sys=\"chat\"] .sx-ding{font-size:13px;letter-spacing:.1em}\n\n@container jp (max-width:560px){\n  #dl-root .jp-hd{grid-template-columns:auto minmax(0,1fr);padding:14px 16px 12px}\n  #dl-root .jp-hs{grid-column:1/-1;grid-row:auto;justify-content:flex-start;gap:22px;padding-top:6px}\n  #dl-root .jp-hs div{text-align:left}\n  #dl-root .jp-say{grid-column:1/-1}\n  #dl-root .jp-mark{width:44px;height:44px;grid-row:span 1}\n  #dl-root .jp-nm b{font-size:19px}\n  #dl-root .jp-sec{padding:14px 16px}\n  #dl-root .jp-lg{grid-template-columns:1fr}\n  #dl-root .jp-st{flex-wrap:wrap;row-gap:5px;white-space:nowrap}\n  #dl-root .jp-st em{order:3;flex:1 0 100%;padding-left:24px;font-size:10px;letter-spacing:.06em;white-space:normal}\n  #dl-root .jp-tone-row{grid-template-columns:1fr}\n}\n#dl-root[data-motion=\"off\"] .jp *,#dl-root[data-motion=\"off\"] .jp *::before,#dl-root[data-motion=\"off\"] .jp *::after,#dl-root[data-motion=\"off\"] .jp-dk svg,[data-dlp-motion=\"off\"] .sx,[data-dlp-motion=\"off\"] .sx *,[data-dlp-motion=\"off\"] .sx::before,[data-dlp-motion=\"off\"] .sx::after{animation:none!important;transition:none!important}\n#dl-root[data-motion=\"reduced\"] .jp-rw::after,#dl-root[data-motion=\"reduced\"] .jp-say .cur,#dl-root[data-motion=\"reduced\"] .jp-dk[data-k=\"hot\"] svg,[data-dlp-motion=\"reduced\"] .sx::before,[data-dlp-motion=\"reduced\"] .sx::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .jp *,#dl-root .jp *::before,#dl-root .jp *::after,#dl-root .jp-dk svg,[data-dlp-theme] .sx,[data-dlp-theme] .sx *,[data-dlp-theme] .sx::before,[data-dlp-theme] .sx::after{animation:none!important;transition:none!important}}\n`;\n\n  return {\n    GF, INFO, BRIDGE, CSS, TIER, esc, gfOf, mine, dayNo, daysTo, short, year, tierIn,\n    motionOf, still, frag, typeIn, roll, burst, toast, disabled, act, syncBar,\n    lockBanner, caveat, head, bindToneEditor, tasks, rewardCard, ledger, swap, dockMark,\n    parseBlock, systemBlock,\n  };\n}\n\n/* 金手指 · 跨时代聊天群 · 状态栏系统页 + <系统> 与 <群消息> 正文标签 */\nfunction DLGF_PAGE_跨时代聊天群(GF, INFO, BRIDGE, U) {\n  const iconPath = '<path d=\"M4 5h16v11H9l-5 4z\"/><path d=\"M8 9.5h8M8 12.5h5\"/>';\n  const mark = `<svg viewBox=\"-30 -30 60 60\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\">\n    <path d=\"M-22-18h34v24h-18l-10 8v-8h-6z\"/><path d=\"M-6-6h34v24h-6v8l-10-8h-18z\" opacity=\".55\"/>\n    <circle cx=\"-12\" cy=\"-6\" r=\"1.6\" fill=\"currentColor\"/><circle cx=\"-5\" cy=\"-6\" r=\"1.6\" fill=\"currentColor\"/><circle cx=\"2\" cy=\"-6\" r=\"1.6\" fill=\"currentColor\"/>\n  </svg>`;\n  const ERA = { 斗1: '羊皮纸', 斗2: '魂导刻纹', 神界: '神界', 英雄: '神界', 斗3: '全息', 斗4: '星舰' };\n  const SEAL = {\n    武魂殿: { c1: '#F2CE6B', c2: '#2a1838', svg: '<path d=\"M0-13v26M-5-7h10\" stroke-width=\"2\"/><path d=\"M-3-4C-10-8-14-4-15 2c4-2 7-2 9 0M3-4C10-8 14-4 15 2c-4-2-7-2-9 0\" stroke-width=\"1.3\"/>' },\n    史莱克: { c1: '#7CF5C8', c2: '#0c2a22', svg: Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 - Math.PI / 2; return `<circle cx=\"${(Math.cos(a) * 9).toFixed(1)}\" cy=\"${(Math.sin(a) * 9).toFixed(1)}\" r=\"2.2\" fill=\"currentColor\" stroke=\"none\"/>`; }).join('') + '<circle r=\"4\" stroke-width=\"1.4\"/>' },\n    唐门: { c1: '#9FB4FF', c2: '#141a33', svg: '<path d=\"M0-13L3-3 13 0 3 3 0 13-3 3-13 0-3-3Z\" stroke-width=\"1.3\"/><circle r=\"2.2\" fill=\"currentColor\" stroke=\"none\"/>' },\n    天斗皇室: { c1: '#E8C670', c2: '#241c0d', svg: '<path d=\"M-11 8L-13-5-5 1 0-10 5 1 13-5 11 8Z\" stroke-width=\"1.4\"/><path d=\"M-11 11h22\" stroke-width=\"1.4\"/>' },\n    星罗皇室: { c1: '#D8B4E2', c2: '#201228', svg: '<polygon points=\"0,-13 4,-4 13,-4 6,2 9,12 0,6 -9,12 -6,2 -13,-4 -4,-4\" stroke-width=\"1.3\"/>' },\n    传灵塔: { c1: '#6FE8F5', c2: '#0b242c', svg: '<path d=\"M0-13L8-3H-8Z M-10 3H10 M-7 3L-9 11H9L7 3\" stroke-width=\"1.4\"/>' },\n    本体宗: { c1: '#F0A868', c2: '#29170b', svg: '<polygon points=\"0,-13 11,-6 11,6 0,13 -11,6 -11,-6\" stroke-width=\"1.5\"/><circle r=\"4\" stroke-width=\"1.4\"/>' },\n    圣灵教: { c1: '#C98AE8', c2: '#1f0e29', svg: '<path d=\"M6-11A12 12 0 1 0 6 11A9 9 0 1 1 6-11Z\" stroke-width=\"1.4\"/><circle cx=\"-4\" cy=\"0\" r=\"2\" fill=\"currentColor\" stroke=\"none\"/>' },\n    神界: { c1: '#F5DF8E', c2: '#1e1a0c', svg: '<circle r=\"6\" stroke-width=\"1.4\"/><path d=\"M0-14v4M0 10v4M-14 0h4M10 0h4M-10-10l3 3M7 7l3 3M10-10l-3 3M-7 7l-3 3\" stroke-width=\"1.3\"/>' },\n    散修: { c1: '#C8C2B0', c2: '#1d1c19', svg: '<path d=\"M-11 4a5 5 0 0 1 1-10 6 6 0 0 1 11-1 4 4 0 0 1 1 8H-11Z\" stroke-width=\"1.4\"/>' },\n  };\n\n  function chatState() {\n    try {\n      if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.chatState === 'function') {\n        const s = BRIDGE.extra.chatState();\n        if (s && typeof s === 'object') return s;\n      }\n    } catch (_) { /* ignore */ }\n    return { msgs: [], packets: [], unread: 0 };\n  }\n\n  function friendSeal(name) {\n    const list = (BRIDGE && BRIDGE.data && BRIDGE.data.friends) || [];\n    const hit = list.find((f) => f && f.姓名 === name);\n    return (hit && hit.封口) || '散修';\n  }\n\n  function overviewHtml(C, G, unread) {\n    const tick = [20, 40, 60, 80];\n    return `<section class=\"jp-sec ch-ov\" data-part=\"ov\">\n      <div class=\"ch-gp\"><span class=\"ch-gp-k\">群</span><b>${U.esc(C.群名)}</b><button type=\"button\" class=\"jp-btn pri ch-open\">打开群聊${unread ? `<i class=\"ch-badge\">${unread}</i>` : ''}</button></div>\n      <div class=\"ch-me\"><span class=\"ch-me-k\">你的群名片</span><b>${U.esc(C.群名片 || '未设名片')}</b><p>${U.esc(C.人设 || '暂未写人设。')}</p></div>\n      <div class=\"ch-pr\"><div class=\"ch-pr-h\"><span>威望</span><b data-k=\"pr\">${C.威望}</b><em>${U.esc(C.威望档)}</em></div>\n        <div class=\"ch-pr-bar\" style=\"--p:${C.威望}%\"><i></i>${tick.map((t) => `<s style=\"left:${t}%\"></s>`).join('')}</div>\n        <p>剧透应验涨威望，落空掉威望；一次最多 ±15。群主机器人：${U.esc((G.口吻 && G.口吻.名字) || '群主机器人')}（${U.esc((G.口吻 && G.口吻.预设) || '自定')}）</p></div>\n    </section>`;\n  }\n\n  function sendableOf(stat) {\n    try {\n      if (BRIDGE && BRIDGE.extra && typeof BRIDGE.extra.sendableItems === 'function') {\n        const r = BRIDGE.extra.sendableItems(stat);\n        if (r && typeof r === 'object') return r;\n      }\n    } catch (_) { /* ignore */ }\n    return { 财物器物: [], 自身本源: [], 功法感悟: [] };\n  }\n\n  function packetsHtml(packets, msgs, C, stat, lock) {\n    const list = Array.isArray(packets) ? packets : [];\n    const sentList = (Array.isArray(msgs) ? msgs : []).filter((m) => m && m.sentPacket).slice(-6).reverse();\n    const items = sendableOf(stat);\n    const tabs = [['财物器物', '财物器物'], ['自身本源', '自身本源'], ['功法感悟', '功法感悟']];\n    const friends = Array.isArray(C.群友) ? C.群友 : [];\n    return `<section class=\"jp-sec\" data-part=\"pk\">\n      <div class=\"ch-pk-hd\"><h5 class=\"jp-st\">红包<em>收群友红包进待入账 · 亦可将自身器物、本源或功法塞包赠群友</em></h5>\n        <button type=\"button\" class=\"jp-btn pri ch-red-btn\" ${lock || !friends.length ? 'disabled' : ''}>发红包</button></div>\n      <div class=\"ch-send\" hidden>\n        <div class=\"ch-send-tabs\" role=\"tablist\">${tabs.map(([k, lb], idx) => `<button type=\"button\" class=\"ch-stab${idx === 0 ? ' on' : ''}\" data-rtab=\"${k}\">${lb} <small>${(items[k] || []).length}</small></button>`).join('')}</div>\n        <div class=\"ch-send-body\">\n          <label class=\"ch-sf\"><span>选择要塞进红包之物</span><select data-rk=\"item\"></select></label>\n          <p class=\"ch-sdesc\" data-rk=\"desc\"></p>\n          <div class=\"ch-srow\">\n            <label class=\"ch-sf ch-sqty\" hidden><span>数量</span><input type=\"number\" min=\"1\" max=\"1\" value=\"1\" data-rk=\"qty\"/></label>\n            <label class=\"ch-sf\"><span>发给谁</span><select data-rk=\"target\">\n              <option value=\"拼手气\">群内拼手气（手快/契合者得）</option>\n              ${friends.map((f) => `<option value=\"${U.esc(f.姓名)}\">专属 · ${U.esc(f.姓名)}（${U.esc(f.部)}）</option>`).join('')}\n            </select></label>\n          </div>\n          <label class=\"ch-sheavy\" hidden><input type=\"checkbox\" data-rk=\"heavy\"/><span>倾注核心本源（永久折损部分血脉浓度/修为，换取逆天改命奇效与重谢）</span></label>\n          <label class=\"ch-sf\"><span>红包寄语（≤40 字）</span><input type=\"text\" maxlength=\"40\" placeholder=\"一点心意，助道友破局\" data-rk=\"wish\"/></label>\n          <div class=\"ch-sact\">\n            <button type=\"button\" class=\"jp-btn pri ch-send-go\">塞入红包并发出</button>\n            <button type=\"button\" class=\"jp-btn ch-send-cancel\">收起</button>\n          </div>\n        </div>\n      </div>\n      ${list.length ? `<div class=\"ch-pk\">${list.map((p) => {\n        const s = SEAL[p.封] || SEAL[friendSeal(p.群友)] || SEAL.散修;\n        const done = !!p.已领;\n        return `<button type=\"button\" class=\"ch-env${done ? ' open' : ''}\" data-pk-id=\"${U.esc(p.id)}\" style=\"--e1:${s.c1};--e2:${s.c2}\" ${done || lock ? 'disabled' : ''} aria-label=\"${done ? '已领取' : '领取'} ${U.esc(p.群友)} 的红包\">\n          <span class=\"ch-env-body\"><span class=\"ch-env-from\">${U.esc(p.群友)}</span><span class=\"ch-env-msg\">${U.esc(p.祝福 || p.说明)}</span></span>\n          <span class=\"ch-env-flap\"></span>\n          <span class=\"ch-env-seal\"><svg viewBox=\"-16 -16 32 32\" fill=\"none\" stroke=\"currentColor\">${s.svg}</svg></span>\n          <span class=\"ch-env-in\" data-tier=\"${U.esc(p.品阶 || '黄')}\"><i>${U.esc(p.品阶 || '黄')}</i><b>${U.esc(p.名称)}</b></span>\n          <span class=\"ch-env-st\">${done ? '已领取' : '领取'}</span>\n        </button>`;\n      }).join('')}</div>` : '<p class=\"jp-none\">群里暂时没人发红包。点右上「发红包」或打开小手机和群友互动吧。</p>'}\n      ${sentList.length ? `<div class=\"ch-sent-list\"><h6>你发出的红包</h6><ul>${sentList.map((m) => {\n        const sp = m.sentPacket;\n        return `<li><b>${U.esc(sp.名称)}${sp.数量 > 1 ? ` ×${sp.数量}` : ''}</b><span>${sp.目标 === '拼手气' ? '拼手气' : `致 ${U.esc(sp.目标)}`} · ${U.esc(sp.子类)}${sp.重本源 ? ' · 重本源' : ''}</span><small>${U.esc(sp.代价说明 || '')}</small></li>`;\n      }).join('')}</ul></div>` : ''}</section>`;\n  }\n\n  function friendsHtml(C) {\n    const list = Array.isArray(C.群友) ? C.群友 : [];\n    return `<section class=\"jp-sec\" data-part=\"fr\"><h5 class=\"jp-st\">群友<em>${list.length}/8 · 每跨一部或完成主线拉 1 位</em></h5>\n      <div class=\"ch-fr\">${list.map((f) => {\n        const moved = f.世界线 && f.世界线 !== '照原作走。' && f.世界线 !== '照原作走';\n        return `<article class=\"ch-f\" data-era=\"${U.esc(f.部)}\"${moved ? ' data-moved=\"1\"' : ''}>\n          <i class=\"ch-f-tx\" aria-hidden=\"true\"></i>\n          <header><b>${U.esc(f.姓名)}</b><span>${U.esc(f.部)} · ${U.esc(ERA[f.部] || '')}</span></header>\n          <p class=\"ch-f-t\">斗罗历 ${U.esc(U.year(f.时间点))} 年</p>\n          <p class=\"ch-f-s\">${U.esc(f.处境)}</p>\n          <p class=\"ch-f-w\"><span>${moved ? '世界线已偏移' : '世界线'}</span>${U.esc(f.世界线)}</p>\n        </article>`;\n      }).join('')}</div></section>`;\n  }\n\n  function spoilersHtml(C) {\n    const list = Array.isArray(C.剧透) ? C.剧透 : [];\n    return `<section class=\"jp-sec\" data-part=\"sp\"><h5 class=\"jp-st\">剧透账<em>${list.length}/12</em></h5>\n      ${list.length ? `<ol class=\"ch-sp\">${list.map((s) => `<li data-s=\"${U.esc(s.状态)}\"><b>${U.esc(s.群友)}</b><p>${U.esc(s.内容)}</p><span>${U.esc(s.状态)}</span></li>`).join('')}</ol>` : '<p class=\"jp-none\">还没剧透过。</p>'}</section>`;\n  }\n\n  function say(G, packets) {\n    const C = G.聊天群, c = (G.口吻 && G.口吻.称呼) || '群友们';\n    const n = (packets || []).filter((p) => p && !p.已领).length;\n    return n ? `${c}，群里有 ${n} 个红包还没领。` : `${c}，「${C.群名}」今天也很热闹。`;\n  }\n\n  function page(stat, kit) {\n    const G = U.gfOf(stat);\n    if (!G || !G.聊天群) return U.frag('<div class=\"jp\" data-sys=\"chat\"><p class=\"jp-none\">当前楼层没有跨时代聊天群数据。</p></div>');\n    const C = G.聊天群, lock = U.disabled(kit);\n    const gc = chatState();\n    const unread = Number(gc.unread) || 0;\n    const packets = Array.isArray(gc.packets) ? gc.packets : [];\n    const el = U.frag(`<div class=\"jp jp-in\" data-sys=\"chat\">\n      ${U.head(G, { mark, stats: [{ k: 'n', v: (C.群友 || []).length, u: '/8', label: '群友' }, { k: 'un', v: unread, label: '未读' }] }, kit)}\n      ${U.lockBanner(lock)}\n      ${overviewHtml(C, G, unread)}\n      ${packetsHtml(packets, gc.msgs, C, stat, lock)}\n      ${friendsHtml(C)}\n      ${spoilersHtml(C)}\n      ${U.tasks(G, stat)}\n      ${U.ledger(G)}\n      ${U.caveat('群聊记录存在斗罗小手机的本聊天数据里；领红包、威望、剧透与群友变更写入最新 AI 楼层，重新生成或右滑该层时这些变量变动会一并撤销。')}\n    </div>`);\n    [...el.children].forEach((c, i) => c.style.setProperty('--i', i));\n    U.bindToneEditor(el, G, kit);\n\n    let curRedTab = '财物器物';\n    function syncRedForm() {\n      const box = el.querySelector('.ch-send');\n      if (!box || box.hidden) return;\n      const items = sendableOf(stat);\n      const list = items[curRedTab] || [];\n      box.querySelectorAll('.ch-stab').forEach((b) => b.classList.toggle('on', b.dataset.rtab === curRedTab));\n      const sel = box.querySelector('[data-rk=\"item\"]');\n      if (!sel) return;\n      if (!list.length) {\n        sel.innerHTML = '<option value=\"\">（当前分类暂无可塞入红包的物品）</option>';\n      } else {\n        sel.innerHTML = list.map((it) => `<option value=\"${U.esc(it.key)}\" ${it.已传 ? 'disabled' : ''}>[${U.esc(it.子类)}] ${U.esc(it.名称)}${it.最大数量 > 1 ? `（库存 ${it.最大数量}${U.esc(it.单位 || '')}）` : ''}${it.已传 ? ' · 已传过' : ''}</option>`).join('');\n        const firstAvail = list.find((x) => !x.已传);\n        if (firstAvail) sel.value = firstAvail.key;\n      }\n      syncRedItem();\n    }\n    function syncRedItem() {\n      const box = el.querySelector('.ch-send');\n      if (!box) return;\n      const items = sendableOf(stat);\n      const list = items[curRedTab] || [];\n      const sel = box.querySelector('[data-rk=\"item\"]');\n      const it = list.find((x) => x.key === (sel && sel.value)) || null;\n      const desc = box.querySelector('[data-rk=\"desc\"]');\n      const qtyWrap = box.querySelector('.ch-sqty');\n      const qtyIn = box.querySelector('[data-rk=\"qty\"]');\n      const heavyWrap = box.querySelector('.ch-sheavy');\n      const heavyIn = box.querySelector('[data-rk=\"heavy\"]');\n      const goBtn = box.querySelector('.ch-send-go');\n      if (!it || it.已传) {\n        if (desc) desc.textContent = curRedTab === '财物器物' ? '行囊、钱包、魂导器、魂骨或神器里有东西后即可塞入红包。' : curRedTab === '功法感悟' ? '学会功法、自创魂技、领域或天赋能力后可手抄相赠（每门限传一次）。' : '当前无可凝聚本源。';\n        if (qtyWrap) qtyWrap.hidden = true;\n        if (heavyWrap) heavyWrap.hidden = true;\n        if (goBtn) goBtn.disabled = true;\n        return;\n      }\n      const ruleHint = curRedTab === '财物器物'\n        ? '发出后立即从对应行囊/钱包/装备中扣除。'\n        : curRedTab === '功法感悟'\n          ? '手抄拓印相赠，不损自身原功法，每门限传一回。'\n          : it.key === 'origin:world'\n            ? '发出后直接扣除对应世界本源点数。'\n            : '默认轻度损耗（气血/魂力/精神暂耗三成并挂三日亏空）；勾选「倾注核心本源」将永久折损部分根基换取改命奇效。';\n      if (desc) desc.textContent = `${it.说明} ｜ ${ruleHint}`;\n      if (qtyWrap && qtyIn) {\n        qtyWrap.hidden = !(it.最大数量 > 1);\n        qtyIn.max = String(it.最大数量 || 1);\n        qtyIn.value = '1';\n      }\n      if (heavyWrap && heavyIn) {\n        heavyWrap.hidden = !it.可重本源;\n        heavyIn.checked = false;\n      }\n      if (goBtn) goBtn.disabled = false;\n    }\n    el.addEventListener('change', (e) => {\n      if (e.target.matches('[data-rk=\"item\"]')) syncRedItem();\n    });\n\n    el.addEventListener('click', async (e) => {\n      if (e.target.closest('.ch-open')) {\n        const ok = BRIDGE && typeof BRIDGE.openPhone === 'function' && BRIDGE.openPhone('gfchat');\n        if (!ok) U.toast(el, '请先启用「斗罗小手机」脚本，即可打开跨时代聊天群');\n        return;\n      }\n      if (e.target.closest('.ch-red-btn')) {\n        const box = el.querySelector('.ch-send');\n        if (box) { box.hidden = !box.hidden; if (!box.hidden) syncRedForm(); }\n        return;\n      }\n      if (e.target.closest('.ch-send-cancel')) {\n        const box = el.querySelector('.ch-send');\n        if (box) box.hidden = true;\n        return;\n      }\n      const rtab = e.target.closest('.ch-stab');\n      if (rtab) {\n        curRedTab = rtab.dataset.rtab || '财物器物';\n        syncRedForm();\n        return;\n      }\n      const sendGo = e.target.closest('.ch-send-go');\n      if (sendGo && !sendGo.disabled && !lock) {\n        const box = el.querySelector('.ch-send');\n        const key = (box.querySelector('[data-rk=\"item\"]') || {}).value || '';\n        const qty = Number((box.querySelector('[data-rk=\"qty\"]') || {}).value || 1);\n        const target = (box.querySelector('[data-rk=\"target\"]') || {}).value || '拼手气';\n        const wish = ((box.querySelector('[data-rk=\"wish\"]') || {}).value || '').trim();\n        const heavy = !!((box.querySelector('[data-rk=\"heavy\"]') || {}).checked);\n        if (!key) return;\n        sendGo.disabled = true;\n        sendGo.textContent = '群友拆包中…';\n        const res = await U.act('发红包', { key, 数量: qty, 目标: target, 寄语: wish, 重本源: heavy });\n        if (!res || !res.ok) {\n          sendGo.disabled = false;\n          sendGo.textContent = '塞入红包并发出';\n          U.toast(el, (res && res.why) || '发红包失败');\n          return;\n        }\n        U.toast(el, `红包「${res.发包.名称}」已发出${res.威望变化 ? `，威望 ${res.威望变化 > 0 ? '+' : ''}${res.威望变化}` : ''}${res.新红包 ? `，收到回礼「${res.新红包.名称}」！` : ''}`);\n        return;\n      }\n      const envBtn = e.target.closest('.ch-env');\n      if (!envBtn || envBtn.disabled || lock) return;\n      envBtn.disabled = true;\n      const res = await U.act('领红包', { id: envBtn.dataset.pkId }, { deferRefresh: true });\n      if (!res || !res.ok) {\n        envBtn.disabled = false;\n        U.toast(el, (res && res.why) || '领取失败');\n        return;\n      }\n      envBtn.classList.add('open');\n      const stEl = envBtn.querySelector('.ch-env-st');\n      if (stEl) stEl.textContent = '已领取';\n      if (!U.still(kit)) {\n        const h = el.getBoundingClientRect(), b = envBtn.getBoundingClientRect();\n        U.burst(el, b.left - h.left + b.width / 2, b.top - h.top + 20, [getComputedStyle(envBtn).getPropertyValue('--e1').trim(), '#fff'], kit, 18, 86);\n      }\n      if (res.stat && res.stat.金手指) {\n        G.待入账 = res.stat.金手指.待入账;\n        G.入账记录 = res.stat.金手指.入账记录;\n        if (typeof el._syncSharedG === 'function') el._syncSharedG(G);\n      }\n      setTimeout(() => {\n        if (!el.isConnected) return;\n        U.swap(el, 'ledger', U.ledger(G));\n        U.syncBar();\n      }, U.still(kit) ? 0 : 750);\n      U.toast(el, `领到「${res.奖励.名称}」，已入待入账`);\n      U.typeIn(el.querySelector('.jp-say'), `${(G.口吻 && G.口吻.称呼) || '群友们'}，${res.群友 || '群友'}的红包已收进待入账。`, kit);\n    });\n    setTimeout(() => U.typeIn(el.querySelector('.jp-say'), say(G, packets), kit), 160);\n    return el;\n  }\n\n  function dock(stat, kit) {\n    const G = U.gfOf(stat);\n    if (!G || !G.聊天群) return null;\n    const gc = chatState();\n    const unread = Number(gc.unread) || 0;\n    const pkCount = (Array.isArray(gc.packets) ? gc.packets : []).filter((p) => p && !p.已领).length;\n    const hot = unread > 0 || pkCount > 0;\n    return U.dockMark('chat', iconPath, `${unread || ''}${hot ? '<i class=\"dot\"></i>' : ''}`, hot ? 'hot' : 'dim',\n      `跨时代聊天群 · 未读 ${unread}${pkCount ? ` · ${pkCount} 个红包` : ''}`, kit, INFO.页签);\n  }\n\n  // ── 正文块：<群消息> ──\n  const groupMsgBlock = {\n    render(seg, kit) {\n      const st = (kit && ((kit.env && kit.env.stat) || kit.stat || kit.S)) || {};\n      const C = (st.金手指 && st.金手指.聊天群) || { 群友: [], 群名: '跨时代聊天群', 群名片: '' };\n      const lines = String((seg && seg.inner) || '').split('\\n').map((l) => l.trim()).filter(Boolean);\n      const friends = Array.isArray(C.群友) ? C.群友 : [];\n      const eraOf = (n) => {\n        const hit = friends.find((f) => f && f.姓名 === n);\n        if (hit && hit.部) return hit.部;\n        const m = ((BRIDGE && BRIDGE.data && BRIDGE.data.friends) || []).find((f) => f && f.姓名 === n);\n        return (m && m.部) || '';\n      };\n      return U.frag(`<section class=\"qt-chat\">\n        <header><i aria-hidden=\"true\"></i><b>${U.esc(C.群名 || '跨时代聊天群')}</b><span>${lines.length} 条</span></header>\n        ${lines.map((l) => {\n          const [whoRaw, ...rest] = l.split(/[｜|]/u);\n          const who = String(whoRaw || '').trim();\n          const said = rest.join('｜').trim();\n          const me = Boolean(C.群名片 && who === C.群名片) || who === '主角群名片';\n          const era = me ? '' : eraOf(who);\n          const pk = /^\\[红包\\]/u.exec(said);\n          const sealObj = SEAL[friendSeal(who)] || SEAL.散修;\n          return `<div class=\"qt-msg${me ? ' me' : ''}\" data-era=\"${U.esc(era)}\">\n            <span class=\"who\">${U.esc(who)}${era ? `<small>${U.esc(era)}</small>` : ''}</span>\n            ${pk\n              ? `<span class=\"pk\" style=\"--e1:${sealObj.c1};--e2:${sealObj.c2}\"><i aria-hidden=\"true\"></i><b>${U.esc(said.replace(/^\\[红包\\]\\s*/u, ''))}</b><small>红包 · 去系统页或小手机领取</small></span>`\n              : `<span class=\"bb\">${U.esc(said)}</span>`}\n          </div>`;\n        }).join('')}\n      </section>`);\n    },\n  };\n\n  const pageCss = `\n#dl-root .jp[data-sys=\"chat\"]{background:radial-gradient(70% 50% at 0% 0%,rgba(124,245,200,.10),transparent 60%),linear-gradient(180deg,#081816,#040b0a)}\n#dl-root .ch-ov{display:grid;grid-template-columns:1.1fr 1fr;gap:14px 24px}\n#dl-root .ch-gp{grid-column:1/-1;display:flex;align-items:center;gap:12px}\n#dl-root .ch-gp-k{display:grid;place-items:center;width:30px;height:30px;font:900 15px/1 var(--serif);color:#061412;background:#7CF5C8;box-shadow:0 0 14px rgba(124,245,200,.5)}\n#dl-root .ch-gp b{font:900 22px/1.1 var(--serif);letter-spacing:.14em;color:#fff}\n#dl-root .ch-open{margin-left:auto}\n#dl-root .ch-badge{display:inline-grid;place-items:center;min-width:18px;height:18px;margin-left:4px;padding:0 4px;font:700 11px/1 var(--mono);font-style:normal;background:#D8C39A;color:#1a140a}\n#dl-root .ch-me{padding:10px 12px;border:1px solid var(--ln2);background:rgba(124,245,200,.04)}\n#dl-root .ch-me-k{font:600 10px/1 var(--mono);letter-spacing:.24em;color:var(--tx3)}\n#dl-root .ch-me b{display:block;margin-top:4px;font:800 16px/1.3 var(--serif);color:#7CF5C8}\n#dl-root .ch-me p{margin-top:4px;font-size:12.5px;color:var(--tx2)}\n#dl-root .ch-pr-h{display:flex;align-items:baseline;gap:10px}\n#dl-root .ch-pr-h span{font:600 10px/1 var(--mono);letter-spacing:.24em;color:var(--tx3)}\n#dl-root .ch-pr-h b{font:800 30px/1 var(--mono);color:#7CF5C8;text-shadow:0 0 14px rgba(124,245,200,.5)}\n#dl-root .ch-pr-h em{font:700 13px/1 var(--serif);font-style:normal;letter-spacing:.2em;color:#D8C39A}\n#dl-root .ch-pr-bar{position:relative;height:8px;margin:10px 0 8px;background:rgba(255,255,255,.06)}\n#dl-root .ch-pr-bar i{position:absolute;left:0;top:0;bottom:0;width:var(--p);background:linear-gradient(90deg,#2a7a62,#7CF5C8);box-shadow:0 0 10px rgba(124,245,200,.5)}\n#dl-root .ch-pr-bar s{position:absolute;top:-3px;bottom:-3px;width:1px;background:rgba(255,255,255,.25)}\n#dl-root .ch-pr p{font-size:11.5px;color:var(--tx3)}\n#dl-root .ch-fr{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}\n#dl-root .ch-f{position:relative;isolation:isolate;padding:12px 14px;min-height:150px;border:1px solid rgba(255,255,255,.1);overflow:hidden}\n#dl-root .ch-f-tx{position:absolute;inset:0;z-index:-1}\n#dl-root .ch-f header{display:flex;align-items:baseline;justify-content:space-between;gap:8px}\n#dl-root .ch-f header b{font:900 17px/1.2 var(--serif);letter-spacing:.1em}\n#dl-root .ch-f header span{font:600 10px/1 var(--mono);letter-spacing:.12em}\n#dl-root .ch-f-t{margin-top:2px;font:600 11px/1.4 var(--mono)}\n#dl-root .ch-f-s{margin-top:6px;font-size:12.5px;line-height:1.6}\n#dl-root .ch-f-w{margin-top:8px;padding-top:6px;font-size:12px;line-height:1.55;border-top:1px dashed}\n#dl-root .ch-f-w span{display:block;font:700 10px/1.6 var(--mono);letter-spacing:.2em}\n#dl-root .ch-f[data-era=\"斗1\"]{color:#3b2a14;border-color:#8a6a3a}\n#dl-root .ch-f[data-era=\"斗1\"] .ch-f-tx{background:radial-gradient(120% 80% at 20% 10%,#efe0bd,#d8bf8c 70%,#b89458);box-shadow:inset 0 0 24px rgba(90,60,20,.45)}\n#dl-root .ch-f[data-era=\"斗1\"] header span,#dl-root .ch-f[data-era=\"斗1\"] .ch-f-t{color:#7a5a2a}#dl-root .ch-f[data-era=\"斗1\"] .ch-f-w{border-color:rgba(90,60,20,.35)}\n#dl-root .ch-f[data-era=\"斗2\"]{color:#d8e2ea;border-color:#5a6a78}\n#dl-root .ch-f[data-era=\"斗2\"] .ch-f-tx{background:repeating-linear-gradient(90deg,transparent 0 22px,rgba(150,200,240,.08) 22px 23px),repeating-linear-gradient(0deg,transparent 0 22px,rgba(150,200,240,.06) 22px 23px),linear-gradient(160deg,#3a4652,#1a2028)}\n#dl-root .ch-f[data-era=\"斗2\"] .ch-f-tx::after{content:\"\";position:absolute;right:8px;top:8px;width:46px;height:46px;border:1px solid rgba(150,200,240,.3);border-radius:50%;box-shadow:inset 0 0 0 6px rgba(26,32,40,.9),inset 0 0 0 7px rgba(150,200,240,.25)}\n#dl-root .ch-f[data-era=\"斗2\"] header span,#dl-root .ch-f[data-era=\"斗2\"] .ch-f-t{color:#8fb8d8}#dl-root .ch-f[data-era=\"斗2\"] .ch-f-w{border-color:rgba(150,200,240,.3)}\n#dl-root .ch-f[data-era=\"神界\"],#dl-root .ch-f[data-era=\"英雄\"]{color:#f5ebd0;border-color:rgba(245,223,142,.48)}\n#dl-root .ch-f[data-era=\"神界\"] .ch-f-tx,#dl-root .ch-f[data-era=\"英雄\"] .ch-f-tx{background:radial-gradient(80% 70% at 80% 10%,rgba(245,223,142,.2),transparent 65%),linear-gradient(160deg,#262014,#0e0b06)}\n#dl-root .ch-f[data-era=\"神界\"] header span,#dl-root .ch-f[data-era=\"神界\"] .ch-f-t,#dl-root .ch-f[data-era=\"英雄\"] header span,#dl-root .ch-f[data-era=\"英雄\"] .ch-f-t{color:#F5DF8E}\n#dl-root .ch-f[data-era=\"神界\"] .ch-f-w,#dl-root .ch-f[data-era=\"英雄\"] .ch-f-w{border-color:rgba(245,223,142,.32)}\n#dl-root .ch-f[data-era=\"斗3\"]{color:#dffaff;border-color:rgba(95,227,240,.5)}\n#dl-root .ch-f[data-era=\"斗3\"] .ch-f-tx{background:repeating-linear-gradient(0deg,rgba(95,227,240,.07) 0 1px,transparent 1px 3px),linear-gradient(160deg,rgba(20,70,90,.8),rgba(4,20,28,.95))}\n#dl-root .ch-f[data-era=\"斗3\"] .ch-f-tx::after{content:\"\";position:absolute;left:0;right:0;height:40%;top:-40%;background:linear-gradient(180deg,transparent,rgba(95,227,240,.14),transparent);animation:sxScan 4s linear infinite}\n#dl-root .ch-f[data-era=\"斗3\"] header span,#dl-root .ch-f[data-era=\"斗3\"] .ch-f-t{color:#5FE3F0}#dl-root .ch-f[data-era=\"斗3\"] .ch-f-w{border-color:rgba(95,227,240,.3)}\n#dl-root .ch-f[data-era=\"斗4\"]{color:#e6e9ff;border-color:rgba(140,150,255,.45)}\n#dl-root .ch-f[data-era=\"斗4\"] .ch-f-tx{background:radial-gradient(1px 1px at 20% 30%,#fff,transparent),radial-gradient(1px 1px at 70% 20%,#fff9,transparent),radial-gradient(1px 1px at 50% 80%,#fffa,transparent),linear-gradient(115deg,transparent 60%,rgba(140,150,255,.18) 61%,transparent 62%),linear-gradient(160deg,#141a3a,#05060f)}\n#dl-root .ch-f[data-era=\"斗4\"] header span,#dl-root .ch-f[data-era=\"斗4\"] .ch-f-t{color:#9aa4ff}#dl-root .ch-f[data-era=\"斗4\"] .ch-f-w{border-color:rgba(140,150,255,.3)}\n#dl-root .ch-f[data-moved] .ch-f-w span{color:#FF9A6B}\n#dl-root .ch-f[data-era=\"斗1\"][data-moved] .ch-f-w span{color:#a8401c}\n#dl-root .ch-f[data-moved]::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:2px;background:repeating-linear-gradient(90deg,#FF9A6B 0 6px,transparent 6px 10px);animation:chShift 1.2s linear infinite}\n@keyframes chShift{to{background-position:10px 0}}\n#dl-root .ch-sp{display:grid;gap:5px;margin:0;padding:0;list-style:none}\n#dl-root .ch-sp li{display:grid;grid-template-columns:70px 1fr auto;gap:12px;align-items:center;padding:7px 10px;background:rgba(255,255,255,.025);border-left:2px solid var(--sc,#888)}\n#dl-root .ch-sp li[data-s=\"待应验\"]{--sc:#FFC15A}#dl-root .ch-sp li[data-s=\"已应验\"]{--sc:#7BE0A6}#dl-root .ch-sp li[data-s=\"落空\"]{--sc:#6f7689}\n#dl-root .ch-sp b{font:700 13px var(--serif);color:#fff}#dl-root .ch-sp p{font-size:12.5px;color:var(--tx2)}\n#dl-root .ch-sp span{padding:2px 7px;font:800 11px/1.4 var(--serif);letter-spacing:.16em;color:var(--sc);border:1.5px solid var(--sc);transform:rotate(-4deg)}\n#dl-root .ch-sp li[data-s=\"落空\"] p{text-decoration:line-through;text-decoration-color:#6f7689}\n#dl-root .ch-pk-hd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}\n#dl-root .ch-pk-hd .jp-st{margin-bottom:0}\n#dl-root .ch-red-btn{background:linear-gradient(135deg,#d93b44,#9e1b24)!important;border-color:#f2ce6b!important;color:#fff6dc!important}\n#dl-root .ch-send{margin-bottom:14px;padding:12px 14px;border:1px solid rgba(242,206,107,.42);background:linear-gradient(170deg,rgba(54,14,20,.65),rgba(12,10,14,.92))}\n#dl-root .ch-send-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}\n#dl-root .ch-stab{padding:5px 11px;font:700 12px/1.2 var(--serif);color:var(--tx2);background:rgba(255,255,255,.04);border:1px solid var(--ln2);cursor:pointer}\n#dl-root .ch-stab small{font:600 10.5px/1 var(--mono);color:var(--tx3)}\n#dl-root .ch-stab.on{color:#220a0d;background:#F2CE6B;border-color:#F2CE6B}\n#dl-root .ch-stab.on small{color:#4a1a1f}\n#dl-root .ch-send-body{display:grid;gap:9px}\n#dl-root .ch-srow{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}\n#dl-root .ch-sf{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--tx2)}\n#dl-root .ch-sf select,#dl-root .ch-sf input{height:34px;padding:0 9px;font:13px/1.3 var(--sans,sans-serif);color:#fff;background:#0a0d12;border:1px solid var(--ln2)}\n#dl-root .ch-sdesc{margin:0;padding:6px 9px;font-size:12px;line-height:1.5;color:#f3dfb6;background:rgba(242,206,107,.07);border-left:2px solid #F2CE6B}\n#dl-root .ch-sheavy{display:flex;align-items:flex-start;gap:7px;padding:6px 9px;font-size:12px;line-height:1.45;color:#ffb4bc;background:rgba(217,59,68,.12);border:1px solid rgba(217,59,68,.4);cursor:pointer}\n#dl-root .ch-sact{display:flex;gap:8px;margin-top:2px}\n#dl-root .ch-sent-list{margin-top:12px;padding-top:10px;border-top:1px dashed var(--ln2)}\n#dl-root .ch-sent-list h6{margin:0 0 6px;font:700 11.5px/1.2 var(--mono);letter-spacing:.16em;color:var(--tx3)}\n#dl-root .ch-sent-list ul{display:grid;gap:5px;margin:0;padding:0;list-style:none}\n#dl-root .ch-sent-list li{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;padding:6px 9px;font-size:12px;background:rgba(217,59,68,.08);border-left:2px solid #F2CE6B}\n#dl-root .ch-sent-list li b{color:#ffe7a8;font-family:var(--serif)}\n#dl-root .ch-sent-list li span{color:var(--tx2);font-size:11.5px}\n#dl-root .ch-sent-list li small{flex:1 1 100%;color:var(--tx3);font-size:11px}\n#dl-root .ch-pk{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}\n#dl-root .ch-env{position:relative;height:150px;padding:0;text-align:left;perspective:600px;overflow:visible}\n#dl-root .ch-env-body{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:12px 14px;background:linear-gradient(170deg,var(--e2),#060608);border:1px solid color-mix(in srgb,var(--e1) 55%,transparent);box-shadow:inset 0 0 0 3px #060608,inset 0 0 0 4px color-mix(in srgb,var(--e1) 30%,transparent)}\n#dl-root .ch-env-from{font:900 16px/1.2 var(--serif);color:var(--e1)}\n#dl-root .ch-env-msg{margin-top:3px;font-size:12px;line-height:1.5;color:var(--tx2)}\n#dl-root .ch-env-flap{position:absolute;left:0;right:0;top:0;height:62px;z-index:2;background:linear-gradient(180deg,color-mix(in srgb,var(--e2) 70%,#000),var(--e2));clip-path:polygon(0 0,100% 0,100% 30%,50% 100%,0 30%);border-top:1px solid var(--e1);transform-origin:50% 0;transition:transform .6s cubic-bezier(.2,.7,.2,1)}\n#dl-root .ch-env-seal{position:absolute;left:50%;top:44px;z-index:3;display:grid;place-items:center;width:38px;height:38px;margin-left:-19px;color:var(--e2);background:radial-gradient(circle at 35% 30%,#fff8,transparent 50%),var(--e1);border-radius:50%;box-shadow:0 0 0 3px color-mix(in srgb,var(--e1) 40%,transparent),0 0 16px var(--e1);transition:transform .5s,opacity .5s}\n#dl-root .ch-env-seal svg{width:26px;height:26px}\n#dl-root .ch-env:not(.open):hover .ch-env-seal{transform:scale(1.08) rotate(-8deg)}\n#dl-root .ch-env-in{position:absolute;left:12px;right:12px;top:14px;z-index:1;display:flex;flex-direction:column;gap:2px;padding:8px 10px;background:#0b0b10;border:1px solid var(--c1);box-shadow:0 0 14px var(--cg);opacity:0;transform:translateY(20px);transition:transform .7s .25s cubic-bezier(.2,.7,.2,1),opacity .4s .25s}\n#dl-root .ch-env-in[data-tier=\"彩\"]{border-color:transparent;border-image:var(--rb) 1}\n#dl-root .ch-env-in i{font:800 10px/1 var(--mono);font-style:normal;color:var(--c1)}\n#dl-root .ch-env-in[data-tier=\"彩\"] i{align-self:flex-start;background:var(--rb-tx);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}\n#dl-root .ch-env-in b{font:700 13px/1.35 var(--serif);color:#fff}\n#dl-root .ch-env-st{position:absolute;right:10px;bottom:10px;z-index:3;font:700 11px/1 var(--mono);letter-spacing:.2em;color:var(--e1)}\n#dl-root .ch-env.open .ch-env-flap{transform:rotateX(180deg);opacity:.18}\n#dl-root .ch-env.open .ch-env-seal{opacity:0;transform:translateY(-10px) scale(.5)}\n#dl-root .ch-env.open .ch-env-in{opacity:1;transform:none;z-index:3}\n#dl-root .ch-env.open .ch-env-st{color:var(--tx3)}\n/* 正文块 <群消息> */\n.qt-chat{margin:18px auto;max-width:540px;padding:12px 14px 14px;background:linear-gradient(180deg,#0c201d,#061210);border:1px solid rgba(124,245,200,.3);font-family:\"Noto Sans SC\",\"Microsoft YaHei\",sans-serif}\n.qt-chat header{display:flex;align-items:center;gap:8px;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid rgba(124,245,200,.15)}\n.qt-chat header i{width:8px;height:8px;background:#7CF5C8;box-shadow:0 0 8px #7CF5C8;transform:rotate(45deg)}\n.qt-chat header b{font:800 14px/1 \"Noto Serif SC\",\"Songti SC\",serif;letter-spacing:.14em;color:#fff}\n.qt-chat header span{margin-left:auto;font:600 11px/1 Consolas,monospace;color:#6aa894}\n.qt-msg{display:flex;flex-direction:column;align-items:flex-start;margin-top:8px}\n.qt-msg.me{align-items:flex-end}\n.qt-msg .who{margin-bottom:3px;font:600 11.5px/1 sans-serif;color:#8fb8ab}\n.qt-msg .who small{margin-left:6px;font:600 10px Consolas,monospace;color:#5c7d73}\n.qt-msg .bb{max-width:86%;padding:7px 11px;font-size:14px;line-height:1.6;color:#1f1a12;background:#e6dcc6;border:1px solid rgba(0,0,0,.2);word-break:break-word}\n.qt-msg[data-era=\"斗1\"] .bb{background:radial-gradient(120% 100% at 20% 10%,#f2e4c2,#d9c08e);color:#3b2a14}\n.qt-msg[data-era=\"斗2\"] .bb{background:linear-gradient(160deg,#46525e,#232a33);color:#dfe8ef;border-color:#6a7a88}\n.qt-msg[data-era=\"神界\"] .bb,.qt-msg[data-era=\"英雄\"] .bb{background:linear-gradient(160deg,#2a2314,#120e07);color:#f5ebd0;border-color:rgba(245,223,142,.48)}\n.qt-msg[data-era=\"斗3\"] .bb{background:linear-gradient(160deg,rgba(30,90,110,.85),rgba(6,26,34,.95));color:#dffaff;border-color:rgba(95,227,240,.5);box-shadow:0 0 10px rgba(95,227,240,.2)}\n.qt-msg[data-era=\"斗4\"] .bb{background:linear-gradient(160deg,#1b2250,#090b1c);color:#e6e9ff;border-color:rgba(140,150,255,.5)}\n.qt-msg.me .bb{color:#061412;background:#7CF5C8;border-color:transparent}\n.qt-msg .pk{display:grid;grid-template-columns:auto 1fr;gap:2px 10px;align-items:center;min-width:220px;max-width:92%;padding:9px 12px;background:linear-gradient(160deg,var(--e2,#2a1838),#0d0812);border:1px solid var(--e1,#D8C39A);box-shadow:inset 0 0 0 3px #0d0812,inset 0 0 0 4px color-mix(in srgb,var(--e1,#D8C39A) 35%,transparent)}\n.qt-msg .pk i{grid-row:span 2;width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,transparent 50%),var(--e1,#D8C39A);box-shadow:0 0 10px var(--e1,#D8C39A)}\n.qt-msg .pk b{font:700 13px/1.4 \"Noto Serif SC\",\"Songti SC\",serif;color:#fff}\n.qt-msg .pk small{font:500 10.5px/1.3 Consolas,monospace;color:var(--e1,#D8C39A)}\n@container jp (max-width:560px){\n#dl-root .ch-ov{grid-template-columns:1fr}\n#dl-root .ch-gp b{font-size:18px}\n#dl-root .ch-fr,#dl-root .ch-pk{grid-template-columns:1fr}\n#dl-root .ch-sp li{grid-template-columns:1fr auto;gap:2px 10px}#dl-root .ch-sp p{grid-column:1/-1;grid-row:2}\n}\n#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ch-f-tx::after,#dl-root:is([data-motion=\"reduced\"],[data-motion=\"off\"]) .ch-f[data-moved]::after{animation:none!important}\n@media (prefers-reduced-motion:reduce){#dl-root .ch-f-tx::after,#dl-root .ch-f[data-moved]::after{animation:none!important}}\n`;\n\n  return {\n    css: U.CSS + pageCss,\n    blocks: { 系统: U.systemBlock, 群消息: groupMsgBlock },\n    bar: { tab: INFO.页签, iconPath, when: U.mine, page, dock },\n  };\n}\n\nreturn DLGF_PAGE_跨时代聊天群(GF, INFO, BRIDGE, DLGF_SHARED(GF, INFO, BRIDGE));";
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
