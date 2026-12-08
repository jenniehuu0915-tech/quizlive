// QuizLive — a Kahoot-style multilingual quiz server. Zero npm dependencies (Node 18+).
// Run:  node server.js        then open http://localhost:3000
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const QRCode = require('./vendor/QRCode');
const QRErrorCorrectLevel = require('./vendor/QRCode/QRErrorCorrectLevel');

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, ''); // e.g. https://quiz.example.com
const DEEPL_KEY = process.env.DEEPL_API_KEY || '';
const DATA_FILE = path.join(__dirname, 'data', 'quizzes.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const LANGS = ['zh', 'en', 'es', 'pt', 'sv'];

// ---------- quiz storage ----------
function loadQuizzes() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch { return {}; }
}
function saveQuizzes() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify(quizzes, null, 2));
  fs.renameSync(DATA_FILE + '.tmp', DATA_FILE);
}
let quizzes = loadQuizzes();
if (!Object.keys(quizzes).length) {
  const sample = JSON.parse(fs.readFileSync(path.join(__dirname, 'sample-quiz.json'), 'utf8'));
  quizzes[sample.id] = sample;
  saveQuizzes();
}

function cleanText(obj) {
  const out = {};
  for (const l of LANGS) out[l] = String((obj && obj[l]) || '').slice(0, 500);
  return out;
}
function sanitizeQuiz(q) {
  const quiz = {
    id: typeof q.id === 'string' && /^[a-z0-9-]{4,40}$/i.test(q.id) ? q.id : crypto.randomUUID(),
    title: cleanText(q.title),
    sourceLang: LANGS.includes(q.sourceLang) ? q.sourceLang : 'zh',
    updatedAt: Date.now(),
    questions: [],
  };
  for (const qu of (Array.isArray(q.questions) ? q.questions : []).slice(0, 100)) {
    const options = (Array.isArray(qu.options) ? qu.options : []).slice(0, 4).map(cleanText);
    const correct = (Array.isArray(qu.correct) ? qu.correct : [])
      .map(Number).filter(i => Number.isInteger(i) && i >= 0 && i < options.length);
    quiz.questions.push({
      text: cleanText(qu.text),
      options,
      correct: [...new Set(correct)],
      time: Math.min(240, Math.max(5, Number(qu.time) || 20)),
      points: [0, 1, 2].includes(Number(qu.points)) ? Number(qu.points) : 1, // 0 = no points, 2 = double
    });
  }
  return quiz;
}

// ---------- translation ----------
const GT_CODE = { zh: 'zh-CN', en: 'en', es: 'es', pt: 'pt', sv: 'sv' };
const DEEPL_CODE = { zh: 'ZH-HANS', en: 'EN-US', es: 'ES', pt: 'PT-PT', sv: 'SV' };
const tCache = new Map();

async function translateOne(text, from, to) {
  if (!text.trim() || from === to) return text;
  const key = `${from}|${to}|${text}`;
  if (tCache.has(key)) return tCache.get(key);
  let result = null, lastErr;
  const providers = [];
  if (DEEPL_KEY) providers.push(async () => {
    const host = DEEPL_KEY.endsWith(':fx') ? 'api-free.deepl.com' : 'api.deepl.com';
    const r = await fetch(`https://${host}/v2/translate`, {
      method: 'POST',
      headers: { 'Authorization': `DeepL-Auth-Key ${DEEPL_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: [text], source_lang: from.toUpperCase(), target_lang: DEEPL_CODE[to] }),
    });
    if (!r.ok) throw new Error('DeepL ' + r.status);
    return (await r.json()).translations[0].text;
  });
  providers.push(async () => {
    const u = `https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=${GT_CODE[from]}&tl=${GT_CODE[to]}&q=${encodeURIComponent(text)}`;
    const r = await fetch(u);
    if (!r.ok) throw new Error('Google ' + r.status);
    const j = await r.json();
    return j[0].map(seg => seg[0]).join('');
  });
  providers.push(async () => {
    const u = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${GT_CODE[from]}|${GT_CODE[to]}`;
    const r = await fetch(u);
    if (!r.ok) throw new Error('MyMemory ' + r.status);
    const j = await r.json();
    if (j.responseStatus !== 200) throw new Error('MyMemory ' + j.responseDetails);
    return j.responseData.translatedText;
  });
  for (const p of providers) {
    try { result = await p(); if (result) break; } catch (e) { lastErr = e; }
  }
  if (!result) throw lastErr || new Error('translation failed');
  tCache.set(key, result);
  return result;
}

// ---------- live games ----------
const games = new Map(); // pin -> game

function newPin() {
  let pin;
  do { pin = String(crypto.randomInt(100000, 1000000)); } while (games.has(pin));
  return pin;
}

function createGame(quiz) {
  const game = {
    pin: newPin(),
    hostToken: crypto.randomBytes(16).toString('hex'),
    quiz: JSON.parse(JSON.stringify(quiz)),
    phase: 'lobby', // lobby | question | reveal | leaderboard | final
    qIndex: -1,
    qStartedAt: 0,
    timer: null,
    players: new Map(), // id -> {id, name, lang, score, streak, answers: {qIndex: {choice, ms, correct, gained}}, lastGain, connected}
    hostClients: new Set(),
    playerClients: new Map(), // id -> Set(res)
    lastActivity: Date.now(),
  };
  games.set(game.pin, game);
  return game;
}

function currentQuestion(g) { return g.quiz.questions[g.qIndex]; }

function rankings(g) {
  return [...g.players.values()]
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .map((p, i) => ({ rank: i + 1, id: p.id, name: p.name, score: p.score, lang: p.lang, lastGain: p.lastGain || 0 }));
}

function answerStats(g) {
  const q = currentQuestion(g);
  const counts = q ? q.options.map(() => 0) : [];
  let answered = 0;
  for (const p of g.players.values()) {
    const a = p.answers[g.qIndex];
    if (a) { answered++; if (a.choice >= 0) counts[a.choice]++; }
  }
  return { counts, answered, total: g.players.size };
}

function hostState(g) {
  const q = currentQuestion(g);
  const showCorrect = g.phase === 'reveal';
  return {
    role: 'host', pin: g.pin, phase: g.phase, qIndex: g.qIndex, qCount: g.quiz.questions.length,
    title: g.quiz.title,
    question: q ? { text: q.text, options: q.options, time: q.time, points: q.points, correct: showCorrect ? q.correct : null } : null,
    qStartedAt: g.qStartedAt, serverNow: Date.now(),
    players: [...g.players.values()].map(p => ({ id: p.id, name: p.name, lang: p.lang, connected: p.playerClientsCount > 0 })),
    stats: answerStats(g),
    rankings: ['leaderboard', 'final', 'reveal'].includes(g.phase) ? rankings(g) : null,
  };
}

function playerState(g, p) {
  const q = currentQuestion(g);
  const a = q ? p.answers[g.qIndex] : null;
  const ranks = rankings(g);
  const me = ranks.find(r => r.id === p.id);
  return {
    role: 'player', pin: g.pin, phase: g.phase, qIndex: g.qIndex, qCount: g.quiz.questions.length,
    title: g.quiz.title,
    me: { id: p.id, name: p.name, lang: p.lang, score: p.score, rank: me ? me.rank : null, streak: p.streak, total: ranks.length },
    question: q && g.phase !== 'lobby' ? {
      text: q.text, options: q.options, time: q.time, points: q.points,
      multi: q.correct.length > 1,
      correct: ['reveal', 'leaderboard', 'final'].includes(g.phase) ? q.correct : null,
    } : null,
    answer: a ? { choice: a.choice, correct: g.phase === 'question' ? null : a.correct, gained: g.phase === 'question' ? null : a.gained } : null,
    qStartedAt: g.qStartedAt, serverNow: Date.now(),
    podium: g.phase === 'final' ? ranks.slice(0, 3) : null,
  };
}

function sse(res, data) {
  try { res.write(`data: ${JSON.stringify(data)}\n\n`); } catch { /* client gone */ }
}

function broadcast(g) {
  g.lastActivity = Date.now();
  const hs = hostState(g);
  for (const res of g.hostClients) sse(res, hs);
  for (const [id, set] of g.playerClients) {
    const p = g.players.get(id);
    if (!p) continue;
    const ps = playerState(g, p);
    for (const res of set) sse(res, ps);
  }
}

function clearTimer(g) { if (g.timer) { clearTimeout(g.timer); g.timer = null; } }

function startQuestion(g, index) {
  clearTimer(g);
  g.qIndex = index;
  g.phase = 'question';
  // 3 s "get ready" lead-in is handled on clients via qStartedAt in the future
  g.qStartedAt = Date.now() + 3000;
  const q = currentQuestion(g);
  g.timer = setTimeout(() => reveal(g), 3000 + q.time * 1000 + 300);
  broadcast(g);
}

function reveal(g) {
  if (g.phase !== 'question') return;
  clearTimer(g);
  const q = currentQuestion(g);
  for (const p of g.players.values()) {
    if (!p.answers[g.qIndex]) {
      p.answers[g.qIndex] = { choice: -1, ms: null, correct: false, gained: 0 };
      p.streak = 0; p.lastGain = 0;
    }
  }
  g.phase = 'reveal';
  broadcast(g);
}

function submitAnswer(g, p, choice) {
  if (g.phase !== 'question') return { error: 'not accepting answers' };
  const q = currentQuestion(g);
  const now = Date.now();
  if (now < g.qStartedAt) return { error: 'too early' };
  if (p.answers[g.qIndex]) return { error: 'already answered' };
  if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return { error: 'bad choice' };
  const ms = now - g.qStartedAt;
  const limit = q.time * 1000;
  const correct = q.correct.includes(choice);
  let gained = 0;
  if (correct && q.points > 0) {
    // Kahoot-style: up to 1000 points, decreasing with response time down to 500
    gained = Math.round(1000 * (1 - Math.min(ms, limit) / limit / 2)) * q.points;
    p.streak += 1;
  } else {
    p.streak = 0;
  }
  p.score += gained;
  p.lastGain = gained;
  p.answers[g.qIndex] = { choice, ms, correct, gained };
  const st = answerStats(g);
  if (st.answered >= st.total) setTimeout(() => reveal(g), 600);
  broadcast(g);
  return { ok: true };
}

// clean up idle games after 6 h
setInterval(() => {
  const cutoff = Date.now() - 6 * 3600 * 1000;
  for (const [pin, g] of games) if (g.lastActivity < cutoff) { clearTimer(g); games.delete(pin); }
}, 10 * 60 * 1000).unref();

// ---------- helpers ----------
function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) if (a.family === 'IPv4' && !a.internal) out.push(a.address);
  }
  return out;
}

function qrSvg(text) {
  const qr = new QRCode(-1, QRErrorCorrectLevel.M);
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount(), pad = 2, size = n + pad * 2;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c + pad} ${r + pad}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

function readBody(req, limit = 1e6) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json' };

function serveStatic(req, res, pathname) {
  if (pathname === '/') pathname = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, pathname));
  if (!file.startsWith(PUBLIC_DIR)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(buf);
  });
}

// ---------- routes ----------
const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(String(req.url).replace(/^\/+/, '/'), 'http://x'); }
  catch { res.writeHead(400); return res.end(); }
  let p;
  try { p = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }
  try {
    if (!p.startsWith('/api/')) return serveStatic(req, res, p);

    if (p === '/api/info' && req.method === 'GET') {
      return json(res, 200, { port: PORT, publicUrl: PUBLIC_URL, lan: lanAddresses(), langs: LANGS, deepl: !!DEEPL_KEY });
    }
    if (p === '/api/qr' && req.method === 'GET') {
      const text = String(url.searchParams.get('text') || '').slice(0, 500);
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' });
      return res.end(qrSvg(text || ' '));
    }

    // quizzes
    if (p === '/api/quizzes' && req.method === 'GET') {
      const list = Object.values(quizzes).sort((a, b) => b.updatedAt - a.updatedAt)
        .map(q => ({ id: q.id, title: q.title, sourceLang: q.sourceLang, count: q.questions.length, updatedAt: q.updatedAt }));
      return json(res, 200, list);
    }
    if (p === '/api/quizzes' && req.method === 'POST') {
      const quiz = sanitizeQuiz(await readBody(req));
      quizzes[quiz.id] = quiz; saveQuizzes();
      return json(res, 200, quiz);
    }
    let m;
    if ((m = p.match(/^\/api\/quizzes\/([\w-]+)$/))) {
      if (req.method === 'GET') return quizzes[m[1]] ? json(res, 200, quizzes[m[1]]) : json(res, 404, { error: 'not found' });
      if (req.method === 'DELETE') { delete quizzes[m[1]]; saveQuizzes(); return json(res, 200, { ok: true }); }
    }

    // translation: { from, to?: [..], texts: [..] } -> { translations: { lang: [..] } }
    if (p === '/api/translate' && req.method === 'POST') {
      const body = await readBody(req);
      const from = LANGS.includes(body.from) ? body.from : 'zh';
      const targets = (Array.isArray(body.to) ? body.to : LANGS).filter(l => LANGS.includes(l) && l !== from);
      const texts = (Array.isArray(body.texts) ? body.texts : []).slice(0, 60).map(t => String(t || '').slice(0, 500));
      const translations = {}; const errors = [];
      await Promise.all(targets.map(async l => {
        translations[l] = await Promise.all(texts.map(t => translateOne(t, from, l).catch(e => { errors.push(`${l}: ${e.message}`); return ''; })));
      }));
      return json(res, 200, { translations, errors: [...new Set(errors)].slice(0, 5) });
    }

    // games
    if (p === '/api/games' && req.method === 'POST') {
      const body = await readBody(req);
      const quiz = quizzes[body.quizId];
      if (!quiz || !quiz.questions.length) return json(res, 400, { error: 'quiz not found or empty' });
      const g = createGame(quiz);
      return json(res, 200, { pin: g.pin, hostToken: g.hostToken });
    }
    if ((m = p.match(/^\/api\/games\/(\d{6})(\/\w+)?$/))) {
      const g = games.get(m[1]);
      const action = m[2] || '';
      if (!g) return json(res, 404, { error: 'game not found' });

      if (action === '' && req.method === 'GET') {
        return json(res, 200, { pin: g.pin, phase: g.phase, title: g.quiz.title });
      }

      if (action === '/events' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.write('retry: 2000\n\n');
        const ka = setInterval(() => { try { res.write(': ka\n\n'); } catch {} }, 15000);
        const token = url.searchParams.get('token');
        const pid = url.searchParams.get('player');
        if (token && token === g.hostToken) {
          g.hostClients.add(res);
          sse(res, hostState(g));
          req.on('close', () => { clearInterval(ka); g.hostClients.delete(res); });
        } else if (pid && g.players.has(pid)) {
          const pl = g.players.get(pid);
          if (!g.playerClients.has(pid)) g.playerClients.set(pid, new Set());
          g.playerClients.get(pid).add(res);
          pl.playerClientsCount = g.playerClients.get(pid).size;
          broadcast(g);
          req.on('close', () => {
            clearInterval(ka);
            const set = g.playerClients.get(pid);
            if (set) { set.delete(res); pl.playerClientsCount = set.size; }
            broadcast(g);
          });
        } else {
          sse(res, { error: 'unauthorized' });
          clearInterval(ka); res.end();
        }
        return;
      }

      if (action === '/join' && req.method === 'POST') {
        const body = await readBody(req);
        // rejoin with an existing id
        if (body.playerId && g.players.has(body.playerId)) {
          const pl = g.players.get(body.playerId);
          if (LANGS.includes(body.lang)) pl.lang = body.lang;
          broadcast(g);
          return json(res, 200, { playerId: pl.id, name: pl.name });
        }
        const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 20);
        if (!name) return json(res, 400, { error: 'name_required' });
        if (g.phase === 'final') return json(res, 400, { error: 'game_over' });
        if ([...g.players.values()].some(x => x.name.toLowerCase() === name.toLowerCase())) return json(res, 409, { error: 'name_taken' });
        if (g.players.size >= 300) return json(res, 400, { error: 'game_full' });
        const id = crypto.randomBytes(8).toString('hex');
        g.players.set(id, { id, name, lang: LANGS.includes(body.lang) ? body.lang : 'en', score: 0, streak: 0, answers: {}, lastGain: 0, playerClientsCount: 0 });
        broadcast(g);
        return json(res, 200, { playerId: id, name });
      }

      if (action === '/lang' && req.method === 'POST') {
        const body = await readBody(req);
        const pl = g.players.get(body.playerId);
        if (!pl) return json(res, 404, { error: 'player not found' });
        if (LANGS.includes(body.lang)) pl.lang = body.lang;
        broadcast(g);
        return json(res, 200, { ok: true });
      }

      if (action === '/answer' && req.method === 'POST') {
        const body = await readBody(req);
        const pl = g.players.get(body.playerId);
        if (!pl) return json(res, 404, { error: 'player not found' });
        const r = submitAnswer(g, pl, Number(body.choice));
        return json(res, r.error ? 400 : 200, r);
      }

      if (action === '/host' && req.method === 'POST') {
        const body = await readBody(req);
        if (body.token !== g.hostToken) return json(res, 403, { error: 'forbidden' });
        switch (body.action) {
          case 'start':
            if (g.phase === 'lobby') startQuestion(g, 0);
            break;
          case 'skip': // end the timer early
            reveal(g);
            break;
          case 'leaderboard':
            if (g.phase === 'reveal') { g.phase = 'leaderboard'; broadcast(g); }
            break;
          case 'next':
            if (['reveal', 'leaderboard'].includes(g.phase)) {
              if (g.qIndex + 1 < g.quiz.questions.length) startQuestion(g, g.qIndex + 1);
              else { clearTimer(g); g.phase = 'final'; broadcast(g); }
            }
            break;
          case 'kick': {
            const id = String(body.playerId || '');
            if (g.players.delete(id)) {
              for (const r of g.playerClients.get(id) || []) { sse(r, { kicked: true }); try { r.end(); } catch {} }
              g.playerClients.delete(id);
              broadcast(g);
            }
            break;
          }
          case 'end':
            clearTimer(g); g.phase = 'final'; broadcast(g);
            break;
          default:
            return json(res, 400, { error: 'unknown action' });
        }
        return json(res, 200, { ok: true });
      }
    }
    json(res, 404, { error: 'not found' });
  } catch (e) {
    console.error(e);
    json(res, 500, { error: e.message });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  QuizLive is running!\n`);
  console.log(`  Host (this computer):  http://localhost:${PORT}`);
  for (const ip of lanAddresses()) console.log(`  On your network:       http://${ip}:${PORT}`);
  if (PUBLIC_URL) console.log(`  Public URL:            ${PUBLIC_URL}`);
  console.log(`\n  Players' phones must be on the same Wi-Fi (or set PUBLIC_URL when deployed online).\n`);
});

process.on('uncaughtException', e => console.error('Unexpected error:', e));
