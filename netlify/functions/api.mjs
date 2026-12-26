// 소울싱크 페스타 2027 기록 저장. 기록 하나마다 열쇠를 따로 써서 여러 명이 동시에 남겨도 덮어쓰지 않는다.
import { getStore } from '@netlify/blobs';
import { scryptSync, randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { HIDDEN } from '../hidden.mjs';

const START = Date.UTC(2026, 11, 31, 15); // 2027-01-01 00:00 한국 시간
const now = () => globalThis.__festaNow ?? Date.now();
const today = () => Math.floor((now() - START) / 864e5) + 1; // 0 이하면 시작 전
const db = () => getStore({ name: 'soulsync-festa-2027', consistency: 'strong' });
const env = k => globalThis.Netlify?.env.get(k) ?? process.env[k];
const sha = s => createHash('sha256').update(s).digest('hex');
const pinHash = (pin, salt) => scryptSync(pin, salt, 32).toString('hex');
const out = (body, status = 200, cache) => Response.json(body, { status, headers: cache ? { 'Cache-Control': 'public, max-age=0', 'Netlify-CDN-Cache-Control': `public, s-maxage=${cache}` } : { 'Cache-Control': 'no-store' } });
const no = (msg, status = 400) => out({ error: msg }, status);
const clean = (s, n) => String(s ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);

async function join(req) {
  const b = await req.json(), nick = clean(b.nick, 12), pin = String(b.pin ?? '');
  if (!nick) return no('별명을 적어 주세요.');
  if (!/^\d{4}$/.test(pin)) return no('숫자 4자리를 적어 주세요.');
  const s = db(), id = Buffer.from(nick).toString('hex'), key = 'u/' + id;
  let u = await s.get(key, { type: 'json' }), fresh = false;
  if (!u) {
    const salt = randomBytes(16).toString('hex');
    const r = await s.setJSON(key, { nick, salt, hash: pinHash(pin, salt), at: now() }, { onlyIfNew: true });
    fresh = r.modified; u = await s.get(key, { type: 'json' });
  }
  if (!fresh) {
    const { blobs } = await s.list({ prefix: `f/${id}/` });
    if (blobs.filter(x => now() - +x.key.split('/')[2].split('-')[0] < 6e5).length >= 5) return no('여러 번 달라서 잠시 쉬어 갈게요. 10분 뒤에 다시 해 주세요.', 429);
    if (!timingSafeEqual(Buffer.from(u.hash, 'hex'), Buffer.from(pinHash(pin, u.salt), 'hex'))) {
      await s.set(`f/${id}/${now()}-${randomBytes(3).toString('hex')}`, '1');
      return no('이미 있는 별명이에요. 본인이면 숫자를 다시 확인하고, 처음이면 다른 별명을 써 주세요.', 409);
    }
  }
  const token = randomBytes(24).toString('hex');
  await s.setJSON('t/' + sha(token), { id, nick });
  return out({ token, nick, fresh, days: await mine(s, id), day: today() });
}
async function mine(s, id) {
  const all = await Promise.all([1, 2, 3, 4, 5, 6, 7].map(d => s.get(`d/${d}/${id}`, { type: 'json' })));
  return Object.fromEntries(all.map((x, i) => [i + 1, x]).filter(x => x[1]));
}
async function who(req, s) {
  const t = (req.headers.get('authorization') ?? '').replace('Bearer ', '');
  return /^[0-9a-f]{48}$/.test(t) ? s.get('t/' + sha(t), { type: 'json' }) : null;
}
async function done(req) {
  const s = db(), me = await who(req, s);
  if (!me) return no('다시 들어와 주세요.', 401);
  const b = await req.json(), d = +b.day;
  if (!Number.isInteger(d) || d < 1 || d > 7 || d > today()) return no('아직 열리지 않은 날이에요.', 403);
  await s.setJSON(`d/${d}/${me.id}`, { before: clean(b.before, 10), after: clean(b.after, 10), note: clean(b.note, 100), how: clean(b.how, 10), at: now() });
  return out({ days: await mine(s, me.id), day: today() });
}
async function lake() {
  const { blobs } = await db().list({ prefix: 'd/' }), m = new Map();
  for (const { key } of blobs) {
    const [, d, id] = key.split('/'), n = Buffer.from(id, 'hex').toString();
    if (HIDDEN.includes(n)) continue;
    m.set(n, [...(m.get(n) ?? []), +d]);
  }
  return out({ day: today(), people: [...m].map(([n, d]) => ({ n, d })) }, 200, 15);
}
export function parseCsv(t) {
  const rows = [[]]; let v = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { v += '"'; i++ } else q = false } else v += c }
    else if (c === '"') q = true;
    else if (c === ',') { rows.at(-1).push(v); v = '' }
    else if (c === '\n') { rows.at(-1).push(v); v = ''; rows.push([]) }
    else if (c !== '\r') v += c;
  }
  rows.at(-1).push(v); return rows;
}
export function toRooms(csv) {
  return parseCsv(csv).map(([n = '', t = '', open = '', link = '']) => {
    const m = t.trim().match(/^(\d{1,2}):(\d{2})/); link = link.trim();
    return m && +m[1] < 24 && open.includes('모두') && !n.includes('예시') && /^https:\/\/[^\s"<>]+$/.test(link) ? { n: clean(n, 20), t: m[1].padStart(2, '0') + ':' + m[2], u: link } : null;
  }).filter(Boolean).sort((a, b) => a.t.localeCompare(b.t));
}
// 미트라 시간표: '모두에게 공개'로 적은 줄의 이름, 시간, 줌 링크만 내보낸다
async function rooms() {
  const s = db();
  try {
    const q = new URLSearchParams({ tqx: 'out:csv', headers: '0', range: 'A4:G200', sheet: '시간 신청', tq: 'select A,B,C,G' });
    const r = await fetch(`https://docs.google.com/spreadsheets/d/${env('FESTA_SHEET_ID')}/gviz/tq?${q}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('csv')) throw Error('sheet ' + r.status);
    const list = toRooms(await r.text());
    await s.setJSON('rooms', list); return out({ rooms: list }, 200, 60);
  } catch (e) {
    console.error('rooms', e.message);
    const old = await s.get('rooms', { type: 'json' });
    return old ? out({ rooms: old }, 200, 30) : no('시간표를 불러오지 못했어요.', 502);
  }
}
export default async req => {
  const p = new URL(req.url).pathname.replace('/api/', ''), k = req.method + ' ' + p;
  try {
    if (k === 'POST join') return await join(req);
    if (k === 'POST done') return await done(req);
    if (k === 'GET me') { const s = db(), me = await who(req, s); return me ? out({ nick: me.nick, days: await mine(s, me.id), day: today() }) : no('다시 들어와 주세요.', 401) }
    if (k === 'GET lake') return await lake();
    if (k === 'GET rooms') return await rooms();
    return no('없는 주소예요.', 404);
  } catch (e) { console.error(k, e); return no('잠시 연결이 고르지 않아요. 조금 뒤에 다시 해 주세요.', 500) }
};
export const config = { path: '/api/*', rateLimit: { windowSize: 60, windowLimit: 120, aggregateBy: ['ip', 'domain'] } };
