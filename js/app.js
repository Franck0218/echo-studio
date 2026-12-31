/* =====================================================================
 * Echo Studio 回声练习室 · 核心逻辑 v3（技术研发组）
 * 依赖：js/data.js + js/tips.js + js/cloud.js（需先加载）
 * 能力：TTS / 语音识别 / 录音回放 / 多档案 / 可选云同步
 *       SRS v2（错误率+遗忘时间）/ 训练阶段 / 5 种题型 / 句子跟读
 *       每日目标 / 学习建议 / 趋势图 / 进度导入导出
 * ===================================================================== */
'use strict';

const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ================= 状态持久化（多档案 · 每答一题自动保存） ================= */
const KEY = 'ipa_trainer_v1';              // key 保持不变：老用户数据无缝迁移
const PROFILE_DEFAULTS = {
  days: [], daily: { date: '', n: 0 }, seen: false,
  modules: { phonetics: { stats: {}, phonStats: {}, history: [] } },
};
/* 旧版扁平档案结构 → 模块化结构 */
function migrateProfile(p) {
  p = p || {};
  if (p.modules) {
    return { days: p.days || [], daily: p.daily || { date: '', n: 0 }, seen: !!p.seen, modules: p.modules };
  }
  return {
    days: p.days || [], daily: p.daily || { date: '', n: 0 }, seen: !!p.seen,
    modules: { phonetics: { stats: p.stats || {}, phonStats: p.phonStats || {}, history: p.history || [] } },
  };
}
const DEFAULTS = {
  profiles: { '我的档案': structuredClone(PROFILE_DEFAULTS) },
  active: '我的档案',
  settings: { rate: 0.85, accent: 'en-US', autoPlay: true, voiceURI: '' },
};
const DAILY_GOAL = 15;

function loadDB() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.profiles && Object.keys(raw.profiles).length) {
      const profiles = {};
      for (const [name, p] of Object.entries(raw.profiles)) profiles[name] = migrateProfile(p);
      const act = profiles[raw.active] ? raw.active : Object.keys(profiles)[0];
      return { profiles, active: act, settings: { ...DEFAULTS.settings, ...(raw.settings || {}) } };
    }
    if (raw && raw.stats) {
      /* 旧版单档案结构 → 自动迁移为多档案 + 模块化 */
      return {
        profiles: { '我的档案': migrateProfile(raw) },
        active: '我的档案',
        settings: { ...DEFAULTS.settings, ...(raw.settings || {}) },
      };
    }
  } catch {}
  return structuredClone(DEFAULTS);
}
let DB = loadDB();
let S = DB.profiles[DB.active];            // 当前档案数据（引用，随 DB 一并持久化）

/* 模块数据访问：P() 为音标精练模块；其他模块用 档案.modules.模块id */
function P() {
  if (!S.modules.phonetics) S.modules.phonetics = { stats: {}, phonStats: {}, history: [] };
  return S.modules.phonetics;
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(DB));
  renderStreak();
  renderProfileBadge();
  if (window.CloudSync && CloudSync.isAuthed() && CloudSync.cfg() && CloudSync.cfg().auto) CloudSync.schedulePush();
}
function markToday() {
  const today = new Date().toISOString().slice(0, 10);
  if (!S.days.includes(today)) S.days.push(today);
}
function switchProfile(name) {
  DB.active = name;
  S = DB.profiles[name];
  save();
  toast('已切换到档案「' + name + '」');
  switchView('progress');
}
function renderProfileBadge() {
  const b = $('#profileBadge');
  if (b) { b.textContent = '👤 ' + DB.active; b.classList.remove('hidden'); }
}
function statOf(map, id) {
  if (!map[id]) map[id] = { a: 0, c: 0, streak: 0, last: 0 };
  return map[id];
}
function bumpDaily() {
  const today = new Date().toISOString().slice(0, 10);
  if (!S.daily || S.daily.date !== today) S.daily = { date: today, n: 0 };
  S.daily.n++;
}
function record(map, id, ok) {
  const st = statOf(map, id);
  st.a++; if (ok) st.c++; st.streak = ok ? st.streak + 1 : 0;
  st.last = Date.now();
  bumpDaily();
  markToday();
  save();
}

/* ================= 进度导入 / 导出（按当前档案） ================= */
function exportProgress() {
  const payload = { profileName: DB.active, ...S, settings: DB.settings };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'echo-studio-progress.json';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('进度文件已导出，请妥善保存');
}
function importProgress(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (d.modules) {
        S.modules = d.modules;
      } else if (d.stats && d.phonStats) {
        S.modules.phonetics = { stats: d.stats, phonStats: d.phonStats, history: d.history || [] };
      } else throw new Error('bad format');
      S.days = d.days || [];
      S.daily = d.daily || { date: '', n: 0 };
      S.seen = !!d.seen;
      if (d.settings) DB.settings = { ...DEFAULTS.settings, ...d.settings };
      save();
      closeSettings();
      switchView('progress');
      toast('进度导入成功，已恢复到当前档案');
    } catch { toast('导入失败：文件格式不正确'); }
  };
  r.readAsText(file);
}

/* ================= 语音合成 ================= */
const synth = ('speechSynthesis' in window) ? speechSynthesis : null;
let voices = [];
function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices().filter(v => /^en/i.test(v.lang));
}
if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
function pickVoice() {
  if (DB.settings.voiceURI) {
    const chosen = voices.find(v => v.voiceURI === DB.settings.voiceURI);
    if (chosen) return chosen;
  }
  const acc = DB.settings.accent;
  return voices.find(v => v.lang.replace('_', '-') === acc && /Google|Microsoft|Natural/i.test(v.name))
      || voices.find(v => v.lang.replace('_', '-') === acc)
      || voices[0] || null;
}
function speak(text, rate) {
  if (!synth) { toast('当前浏览器不支持语音合成，请换 Chrome / Edge'); return Promise.resolve(); }
  return new Promise(res => {
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : DB.settings.accent;
    u.rate = rate ?? DB.settings.rate;
    u.pitch = 1;
    u.onend = u.onerror = () => setTimeout(res, 120);
    synth.speak(u);
  });
}
const speakSlow = t => speak(t, Math.max(0.5, DB.settings.rate * 0.6));

/* A/B 对比听：连播两个词（对比式聆听） */
async function playAB(w1, w2) {
  await speak(w1);
  await wait(280);
  await speak(w2);
}

/* ================= 加权选题（SRS v2：错误率 + 遗忘时间） ================= */
function weightOf(id, map) {
  const st = map && map[id];
  if (!st || !st.a) return 3;                       // 未练过的内容优先安排
  const err = 1 - st.c / st.a;
  const days = Math.max(0, (Date.now() - (st.last || 0)) / 86400000);
  if (err < 0.25 && st.streak >= 5) {
    /* 已稳定掌握：降低频率，久未复习则缓慢回升（间隔复习） */
    return Math.min(1.5, 0.3 + days / 10);
  }
  return 1 + err * 4 + Math.min(days / 7, 1);       // 久未练习适度加权
}
function pickWeighted(list, map) {
  const ws = list.map(x => weightOf(x.id, map));
  let r = Math.random() * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}
const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ================= UI 通用 ================= */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}
function renderStreak() {
  $('#streakBadge').textContent = `连续练习 ${computeStreak()} 天`;
}
function computeStreak() {
  const days = [...S.days].sort();
  let streak = 0, d = new Date();
  for (;;) {
    const key = d.toISOString().slice(0, 10);
    if (days.includes(key)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

/* ================= 训练主页（移动端 Hub） ================= */
function renderHub() {
  const streak = computeStreak();
  const today = new Date().toISOString().slice(0, 10);
  const todayN = (S.daily && S.daily.date === today) ? S.daily.n : 0;
  const goalPct = Math.min(100, Math.round(100 * todayN / DAILY_GOAL));
  const learned = Object.keys(learnedMap()).length;
  /* 弱项建议 */
  const weak = [...CONTRASTS].sort((a, b) => masteryOf(a) - masteryOf(b))
    .find(g => { const st = P().stats[g.id]; return st && st.a; });
  const weakTip = weak ? `建议优先：/${weak.a}/ vs /${weak.b}/` : '先从音标听辨开始';

  const cards = [
    { view: 'train', icon: '🎧', name: '音标听辨', desc: '最小对立组 · 每日 15 题', tag: weakTip },
    { view: 'speak', icon: '🎤', name: '跟读打分', desc: '听示范 → 复现 → 对照反馈', tag: '需麦克风' },
    { view: 'vocab', icon: '📖', name: '词汇学练', desc: '2.5 万+ 课标词 · 学单词/做题', tag: `已掌握 ${learned} 词` },
    { view: 'test', icon: '📝', name: '阶段测评', desc: '15 题混合卷 · 检验阶段成果', tag: streak >= 3 ? '建议每周一次' : '建议先练几天' },
    { view: 'methods', icon: '💡', name: '学习方法', desc: '中文母语者技巧与免费课程', tag: '' },
  ];
  $('#view-home').innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <h2 class="sec-title">今日训练</h2>
      <div class="spacer"></div>
      <span class="badge">🔥 连续 ${streak} 天</span>
    </div>
    <div class="panel" style="margin-bottom:16px">
      <div class="row">
        <b>今日目标 ${todayN} / ${DAILY_GOAL} 题</b>
        <div class="progress-bar" style="flex:1"><i style="width:${goalPct}%"></i></div>
      </div>
      <p class="hint" style="margin-top:8px">${goalPct >= 100 ? '今日目标已完成，做一次阶段测评收尾吧。' : '完成 15 题即达成今日目标（听辨 + 跟读 + 词汇合计）。'}</p>
    </div>
    <div class="hub-grid">
      ${cards.map(c => `
        <div class="hub-card" data-view="${c.view}">
          <div class="hub-ico">${c.icon}</div>
          <div class="hub-body">
            <div class="hub-name">${c.name}</div>
            <div class="hub-desc">${c.desc}</div>
            ${c.tag ? `<div class="hub-tag">${c.tag}</div>` : ''}
          </div>
          <span class="hub-arrow">→</span>
        </div>`).join('')}
    </div>
    <p class="hint" style="margin-top:14px">数据实时保存在本机档案「${DB.active}」，详细统计见「我的进度」。</p>`;
  $$('#view-home [data-view]').forEach(el => el.onclick = () => switchView(el.dataset.view));
}
function dailyText() {
  const today = new Date().toISOString().slice(0, 10);
  const n = (S.daily && S.daily.date === today) ? S.daily.n : 0;
  return `今日 ${Math.min(n, DAILY_GOAL)}/${DAILY_GOAL} 题`;
}

/* ================= 学习阶段（对应 30 天计划） ================= */
const STAGES = PLAN.map(w => ({ week: w.week, goal: w.goal, groups: w.groups }));

/* ================= 音标库 ================= */
let learnFilter = 'v';
function renderLearn() {
  const v = $('#view-learn');
  v.innerHTML = `
    <h2 class="sec-title">📚 44 个国际音标 · 点击卡片听发音，"详解"里有口型要点与拼写规律</h2>
    <div class="subtabs">
      <button data-f="v" class="${learnFilter==='v'?'active':''}">元音 20 个</button>
      <button data-f="c" class="${learnFilter==='c'?'active':''}">辅音 24 个</button>
    </div>
    <div class="ph-grid">${PHONEMES.filter(p => p.t === learnFilter).map(p => `
      <div class="ph-card ${p.t==='v'?'vowel':'cons'}">
        <div class="sym">/${p.s}/</div>
        <div class="ex">${p.words.slice(0,3).join(' · ')}</div>
        <button class="play" data-sym="${p.s}">🔊 听发音</button>
        <div><button class="sec-btn" data-detail="${p.s}" style="font-size:12px;color:var(--muted);margin-top:6px;text-decoration:underline">详解</button></div>
      </div>`).join('')}
    </div>
    <div id="phDetail"></div>
    <p class="hint" style="margin-top:16px">ℹ️ 口音体系说明：本练习室采用英式 44 音标体系。美式口音的主要差异——/ɒ/ 读作 /ɑː/、/ʊə/ 常读作 /ʊr/、词尾 r 需要卷舌——已在相关音标的详解中标注，可在设置中切换示范口音。</p>`;
  v.querySelectorAll('.play').forEach(b => b.onclick = () => {
    const p = PHONEMES.find(x => x.s === b.dataset.sym);
    speak(p.words[Math.floor(Math.random() * p.words.length)]);
  });
  v.querySelectorAll('.subtabs button').forEach(b =>
    b.onclick = () => { learnFilter = b.dataset.f; renderLearn(); });
  v.querySelectorAll('[data-detail]').forEach(b =>
    b.onclick = () => showDetail(b.dataset.detail));
}
function showDetail(sym) {
  const p = PHONEMES.find(x => x.s === sym);
  const cn = (typeof PHON_CN !== 'undefined' && PHON_CN[p.s]) || '';
  const box = $('#phDetail');
  box.innerHTML = `
    <div class="ph-detail">
      <h3>/${p.s}/　${p.t === 'v' ? '元音' : '辅音'}</h3>
      <div class="tip">💡 ${p.tip}</div>
      ${cn ? `<div class="cn-tip">${cn}</div>` : ''}
      <div class="sp-tip">📝 常见拼写：${p.sp.map(x => `<b>${x}</b>`).join(' · ')}　<span class="hint">（例：${p.words.slice(0,3).join('、')}）</span></div>
      <div class="word-chips">${p.words.map(w => `<button data-w="${w}">${w} 🔊</button>`).join('')}</div>
    </div>`;
  box.querySelectorAll('[data-w]').forEach(b => b.onclick = () => speak(b.dataset.w));
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* ================= 听辨练习 ================= */
let T = { mode: 'pair', qCount: 0, correct: 0, cur: null, locked: false, filter: 'all', stage: null, force: null };
function renderTrain() {
  $('#view-train').innerHTML = `
    <div class="row" style="margin-bottom:16px">
      <h2 class="sec-title">🎧 听辨练习 · 最小对立组</h2>
      <div class="spacer"></div>
      <label class="hint">题型：
        <select id="trainMode">
          <option value="pair">听音选词（2 选 1 · 基础）</option>
          <option value="spell">听音选词（4 选 1 · 进阶）</option>
          <option value="symbol">听音选音标（4 选 1）</option>
          <option value="ipa">看音标选词（练音标拼读）</option>
          <option value="phonics">拼读规律（字母组合 → 音标）</option>
        </select>
      </label>
      <label class="hint">范围：
        <select id="trainRange">
          <option value="all">全部练习</option>
          <option value="v">元音专项</option>
          <option value="c">辅音专项</option>
          ${STAGES.map((s, i) => `<option value="s${i}">${s.week}</option>`).join('')}
        </select>
      </label>
    </div>
    <p class="hint" style="margin-bottom:14px">💡 错误率高的组合会更频繁出现，帮助集中巩固；答错后建议用「A/B 对比听」连播两个词，用耳朵感受差异。快捷键：空格重听 · 1-4 作答 · 回车下一题</p>
    <div id="trainArea"></div>`;
  $('#trainMode').value = T.mode;
  $('#trainRange').value = T.stage != null ? 's' + T.stage : T.filter;
  $('#trainMode').onchange = e => { T.mode = e.target.value; nextTrainQ(); };
  $('#trainRange').onchange = e => {
    const val = e.target.value;
    if (val.startsWith('s')) { T.stage = +val.slice(1); T.filter = 'all'; }
    else { T.stage = null; T.filter = val; }
    T.qCount = 0; T.correct = 0;
    nextTrainQ();
  };
  nextTrainQ();
}
function trainGroups() {
  if (T.stage != null) {
    const ids = STAGES[T.stage].groups;
    return CONTRASTS.filter(g => ids.includes(g.id));
  }
  return CONTRASTS.filter(g => {
    if (T.filter === 'all') return true;
    const pa = PHONEMES.find(p => p.s === g.a);
    return pa && pa.t === T.filter;
  });
}
function stageMastery() {
  const ids = STAGES[T.stage].groups;
  const ms = CONTRASTS.filter(g => ids.includes(g.id)).map(g => masteryOf(g));
  return ms.reduce((a, b) => a + b, 0) / Math.max(ms.length, 1);
}
function nextTrainQ() {
  const area = $('#trainArea');
  if (!area) return;
  const pool = trainGroups();
  if (!pool.length) { area.innerHTML = '<p class="hint">该范围暂无素材</p>'; return; }
  let g;
  if (T.force && CONTRASTS.some(c => c.id === T.force)) g = CONTRASTS.find(c => c.id === T.force);
  else g = pickWeighted(pool, P().stats);
  T.force = null;
  let phonics = null;
  const pi = Math.floor(Math.random() * g.words.length);
  const pair = g.words[pi];
  const side = Math.random() < 0.5 ? 0 : 1;
  const word = pair[side];

  let options, answer;
  if (T.mode === 'pair') {
    options = [pair[0], pair[1]];
    answer = side;
  } else if (T.mode === 'spell') {
    const pool4 = [];
    CONTRASTS.forEach(c => c.words.forEach(p => { pool4.push(p[0]); pool4.push(p[1]); }));
    const distract = shuffle(pool4.filter(w => w.toLowerCase() !== word.toLowerCase())).slice(0, 3);
    options = shuffle([word, ...distract]);
    answer = options.indexOf(word);
  } else if (T.mode === 'ipa') {
    const options4 = shuffle([word, ...shuffle(WORD_LIST.filter(w => w !== word)).slice(0, 3)]);
    options = options4;
    answer = options.indexOf(word);
  } else if (T.mode === 'phonics') {
    const sym = pickWeighted(PHONEMES.map(p => ({ id: p.s })), P().phonStats).id;
    const ph = PHONEMES.find(x => x.s === sym);
    const pat = ph.sp[Math.floor(Math.random() * ph.sp.length)];
    const distract = shuffle(PHONEMES.filter(x => x.s !== sym && !x.sp.includes(pat))).slice(0, 3).map(x => x.s);
    options = shuffle([sym, ...distract]);
    answer = options.indexOf(sym);
    phonics = { pattern: pat, sym };
  } else {
    const correctSym = side === 0 ? g.a : g.b;
    const distract = shuffle(PHONEMES.filter(p => p.s !== correctSym)).slice(0, 3).map(p => p.s);
    options = shuffle([correctSym, ...distract]);
    answer = options.indexOf(correctSym);
  }
  T.cur = { g, word, options, answer, side, phonics };
  T.locked = false;
  T.qCount++;

  const stageBar = T.stage != null
    ? `<div class="progress-bar"><i style="width:${Math.round(100 * stageMastery())}%"></i></div>
       <p class="hint">本阶段掌握度 ${Math.round(100 * stageMastery())}%（达到 80% 可进入下一阶段）</p>`
    : '';
  const prompt = T.mode === 'symbol' ? `<div class="big-word">${word}</div><p class="hint">这个词包含哪个音标？</p>`
              : T.mode === 'ipa'    ? `<div class="big-ipa">/${WORD_IPA[word]}/</div><p class="hint">这个读音对应哪个单词？</p>`
              : T.mode === 'phonics'? `<div class="big-ipa">「${phonics.pattern}」</div><p class="hint">这个字母组合（如 ${PHONEMES.find(x => x.s === phonics.sym).words[0]}）通常读哪个音标？</p>`
              : T.mode === 'spell'  ? `<p class="hint" style="margin-top:8px">只靠耳朵判断——你听到的是哪个词？（注意形近词干扰）</p>`
                                    : `<p class="hint" style="margin-top:8px">仔细听，你听到的是哪个词？</p>`;
  area.innerHTML = `
    <div class="quiz-card panel">
      <div class="q-meta"><span>第 ${T.qCount} 题 · ${dailyText()}</span><span>本次正确 ${T.correct}/${T.qCount - 1 || 0}</span></div>
      ${stageBar}
      ${prompt}
      <div class="opt-grid ${options.length > 2 ? 'four' : ''}">
        ${options.map((o, i) => `
          <button class="opt" data-i="${i}"><span class="key">快捷键 ${i + 1}</span>${o}</button>`).join('')}
      </div>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn sec" id="replayBtn">🔁 再听一遍</button>
        <button class="btn sec" id="slowBtn">🐢 慢速</button>
      </div>
      <div class="feedback" id="trainFb" aria-live="polite"></div>
      <div class="row" style="justify-content:center" id="fbBtns"></div>
      <button class="btn big hidden" id="nextBtn" style="margin-top:10px">下一题 →</button>
    </div>`;

  area.querySelectorAll('.opt').forEach(b => b.onclick = () => answerTrain(+b.dataset.i));
  $('#replayBtn').onclick = () => speak(T.cur.word);
  $('#slowBtn').onclick = speakSlow.bind(null, T.cur.word);
  $('#nextBtn').onclick = nextTrainQ;
  if (DB.settings.autoPlay) speak(word);
}
function answerTrain(i) {
  if (!T.cur || T.locked) return;
  if (i < 0 || i >= T.cur.options.length) return;
  T.locked = true;
  const ok = i === T.cur.answer;
  if (T.cur.phonics) record(P().phonStats, T.cur.phonics.sym, ok);
  else record(P().stats, T.cur.g.id, ok);
  if (ok) T.correct++;
  $$('#trainArea .opt').forEach((b, idx) => {
    if (idx === T.cur.answer) b.classList.add('correct');
    else if (idx === i && !ok) b.classList.add('wrong');
    b.disabled = true;
  });
  const fb = $('#trainFb');
  const g = T.cur.g;
  let cheers;
  if (T.cur.phonics) {
    cheers = ok ? '✅ 正确。' : `❌ 正确答案是「/${T.cur.phonics.sym}/」。`;
  } else {
    const st = P().stats[g.id];
    cheers = ok ? '✅ 正确。' : `❌ 听到的是「${T.cur.options[T.cur.answer]}」。${g.tip}`;
    if (ok && st.streak === 3) cheers += '　连续正确 3 次，这一组已接近掌握。';
    if (ok && st.streak >= 5) cheers += '　连续正确 5 次，这一组进入巩固期，可以少花些时间。';
  }
  fb.className = 'feedback ' + (ok ? 'good' : 'badc');
  fb.textContent = cheers;

  const btns = $('#fbBtns');
  if (T.mode === 'pair') {
    const ab = document.createElement('button');
    ab.className = 'btn sec';
    ab.textContent = 'A/B 对比听（两词连播）';
    ab.onclick = () => playAB(T.cur.options[0], T.cur.options[1]);
    btns.appendChild(ab);
  } else {
    const again = document.createElement('button');
    again.className = 'btn sec';
    again.textContent = '重听目标词';
    again.onclick = () => speak(T.cur.word);
    btns.appendChild(again);
  }
  speak(T.cur.options[T.cur.answer]);
  $('#nextBtn').classList.remove('hidden');
  $('#nextBtn').focus();
}

/* ================= 跟读练习（单词 + 句子） ================= */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let speakTab = 'word';
let speakSel = null, curSpeakWord = null;
let sentFilter = 'all', curSent = null;
let recBlob = null, listening = false, recognition = null, mediaRecorder = null, chunks = [], micStream = null;

function renderSpeak() {
  const v = $('#view-speak');
  v.innerHTML = `
    <h2 class="sec-title">🎤 跟读练习 · 听示范 → 复现 → 对照反馈</h2>
    <div class="subtabs">
      <button data-tab="word" class="${speakTab==='word'?'active':''}">单词跟读</button>
      <button data-tab="sent" class="${speakTab==='sent'?'active':''}">句子跟读（影子法）</button>
    </div>
    <div id="speakBody"></div>`;
  v.querySelectorAll('.subtabs button').forEach(b => b.onclick = () => { speakTab = b.dataset.tab; renderSpeak(); });
  speakTab === 'word' ? renderSpeakWord() : renderSpeakSent();
}

/* ---------- 单词跟读 ---------- */
function renderSpeakWord() {
  const body = $('#speakBody');
  const weak = [...PHONEMES].sort((a, b) => accOf(b) - accOf(a));
  body.innerHTML = `
    ${SR ? '' : `<p class="hint" style="background:#fff7ed;padding:10px;border-radius:8px;margin-bottom:12px">⚠️ 当前浏览器不支持语音识别（仅 Chrome / Edge 支持）。你仍可播放示范音、录音回放并手动自评。</p>`}
    <div class="row" style="margin-bottom:14px">
      <label class="hint">目标音标：
        <select id="speakSel">
          ${weak.map(p => `<option value="${p.s}">/${p.s}/ ${accLabel(p.s)}</option>`).join('')}
        </select>
      </label>
      <span class="hint">按掌握度从低到高排列，建议优先练习排在前面的音标</span>
    </div>
    <div class="panel">
      <div class="word-chips" id="speakWords" style="margin-bottom:16px"></div>
      <div class="quiz-card">
        <div class="big-word" id="speakWord">—</div>
        <p class="hint" id="speakTip" style="max-width:520px;margin:0 auto 16px"></p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="spPlay">听示范</button>
          <button class="btn sec" id="spSlow">慢速</button>
          <button class="btn ok" id="spGo">跟读</button>
          <button class="btn sec" id="spMine" disabled>听我的录音</button>
        </div>
        <div class="row" style="justify-content:center;margin-top:10px">
          <button class="btn ok" id="spSelfOk" style="font-size:13px">读对了</button>
          <button class="btn no" id="spSelfNo" style="font-size:13px">还没读好</button>
        </div>
        <div class="feedback" id="spFb" aria-live="polite"></div>
        <div class="score-ring" id="spScore"></div>
      </div>
    </div>`;
  const sel = $('#speakSel');
  if (!speakSel) speakSel = weak[0].s;
  sel.value = speakSel;
  sel.onchange = () => { speakSel = sel.value; renderSpeakWords(); };
  renderSpeakWords();
  $('#spPlay').onclick = () => speak(curSpeakWord);
  $('#spSlow').onclick = () => speakSlow(curSpeakWord);
  $('#spGo').onclick = () => startFollow(
    alts => scoreSpeech(curSpeakWord, alts),
    msg => feedbackSpeak(msg, 'badc', null));
  $('#spMine').onclick = () => { if (recBlob) new Audio(URL.createObjectURL(recBlob)).play(); };
  $('#spSelfOk').onclick = () => { record(P().phonStats, speakSel, true); feedbackSpeak('已记录：这一发音已掌握。', 'good', 100); };
  $('#spSelfNo').onclick = () => { record(P().phonStats, speakSel, false); feedbackSpeak('已记录：建议多听示范，注意口型要点。', 'badc', 0); };
}
function accOf(sym) {
  const st = P().phonStats[sym];
  return st && st.a ? st.c / st.a : 2;
}
function accLabel(sym) {
  const st = P().phonStats[sym];
  if (!st || !st.a) return '(未练)';
  return `${Math.round(100 * st.c / st.a)}%`;
}
function renderSpeakWords() {
  const p = PHONEMES.find(x => x.s === speakSel);
  $('#speakWords').innerHTML = p.words.map((w, i) =>
    `<button data-i="${i}">${w}</button>`).join('');
  $$('#speakWords button').forEach(b => b.onclick = () => setSpeakWord(p.words[+b.dataset.i]));
  setSpeakWord(p.words[0]);
  $('#speakTip').textContent = '💡 ' + p.tip;
}
function setSpeakWord(w) {
  curSpeakWord = w;
  $('#speakWord').textContent = w;
  feedbackSpeak('', '', null);
}
function feedbackSpeak(text, cls, score) {
  const fb = $('#spFb'); if (fb) { fb.className = 'feedback ' + cls; fb.textContent = text; }
  const sc = $('#spScore'); if (!sc) return;
  if (score === null) { sc.textContent = ''; return; }
  sc.className = 'score-ring ' + (score >= 100 ? 'good' : score >= 60 ? 'mid' : 'bad');
  sc.textContent = score >= 100 ? '完全匹配' : score >= 60 ? '比较接近，再试一次' : '差异较明显，先听示范、注意口型要点';
}
function lev(a, b) {
  const m = [...Array(a.length + 1)].map((_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i-1][j] + 1, m[i][j-1] + 1, m[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return m[a.length][b.length];
}
function scoreSpeech(word, alts) {
  const norm = s => (s.match(/[a-z']+/g) || []).join(' ').replace(/'/g, '');
  const target = norm(word);
  const exact = alts.some(a => norm(a) === target);
  const close = alts.some(a => lev(norm(a), target) <= 1);
  record(P().phonStats, speakSel, exact || close);
  const heard = alts[0] ? `识别结果：「${alts[0]}」` : '';
  if (exact)      feedbackSpeak(`识别完全匹配。${heard}`, 'good', 100);
  else if (close) feedbackSpeak(`比较接近。${heard}`, 'mid', 60);
  else            feedbackSpeak(`${heard || '没有识别到内容'}。建议听示范后注意口型要点再试`, 'badc', 0);
}

/* ---------- 句子跟读（影子法） ---------- */
function renderSpeakSent() {
  const body = $('#speakBody');
  body.innerHTML = `
    <p class="hint" style="margin-bottom:12px">学音标的终点是流利的句子：<b>影子跟读法</b>——播放整句，滞后半秒像影子一样跟读。每句聚焦一组易混音，读通一句即同时巩固两组音。</p>
    <div class="row" style="margin-bottom:14px">
      <label class="hint">句子范围：
        <select id="sentSel">
          <option value="all">全部句子（优先安排弱项）</option>
          ${CONTRASTS.map(c => `<option value="${c.id}">/${c.a}/ vs /${c.b}/</option>`).join('')}
        </select>
      </label>
      <button class="btn sec" id="sentNext">换一句</button>
    </div>
    ${SR ? '' : `<p class="hint" style="background:#fff7ed;padding:10px;border-radius:8px;margin-bottom:12px">⚠️ 此浏览器不支持语音识别，可用示范音 + 录音回放 + 手动自评。</p>`}
    <div class="panel">
      <div class="quiz-card">
        <div class="big-sent" id="sentText">—</div>
        <p class="hint" id="sentTip" style="margin:8px 0 16px"></p>
        <div class="row" style="justify-content:center">
          <button class="btn" id="stPlay">听整句</button>
          <button class="btn sec" id="stSlow">慢速</button>
          <button class="btn ok" id="stGo">影子跟读</button>
          <button class="btn sec" id="stMine" disabled>听我的录音</button>
        </div>
        <div class="row" style="justify-content:center;margin-top:10px">
          <button class="btn ok" id="stSelfOk" style="font-size:13px">读顺了</button>
          <button class="btn no" id="stSelfNo" style="font-size:13px">还没读顺</button>
        </div>
        <div class="feedback" id="stFb" aria-live="polite"></div>
        <div class="score-ring" id="stScore"></div>
        <p class="hint" id="stMissed" style="max-width:520px;margin:8px auto"></p>
      </div>
    </div>`;
  $('#sentSel').value = sentFilter;
  $('#sentSel').onchange = e => { sentFilter = e.target.value; pickSentence(); };
  $('#sentNext').onclick = pickSentence;
  $('#stPlay').onclick = () => speak(curSent.t);
  $('#stSlow').onclick = () => speakSlow(curSent.t);
  $('#stGo').onclick = () => startFollow(
    alts => scoreSentence(alts),
    msg => sentFeedback(msg, 'badc', null, ''));
  $('#stMine').onclick = () => { if (recBlob) new Audio(URL.createObjectURL(recBlob)).play(); };
  $('#stSelfOk').onclick = () => { record(P().phonStats, curSent.g, true); sentFeedback('已记录：整句复现完整。', 'good', 100, ''); };
  $('#stSelfNo').onclick = () => { record(P().phonStats, curSent.g, false); sentFeedback('已记录：建议先听两遍示范，再跟读。', 'badc', 0, ''); };
  pickSentence();
}
function pickSentence() {
  const pool = sentFilter === 'all' ? SENTENCES : SENTENCES.filter(s => s.g === sentFilter);
  curSent = pool[Math.floor(Math.random() * pool.length)];
  const cg = CONTRASTS.find(c => c.id === curSent.g);
  $('#sentText').textContent = curSent.t;
  $('#sentTip').textContent = cg ? `本句聚焦：/${cg.a}/ vs /${cg.b}/ — ${cg.tip}` : '';
  sentFeedback('', '', null, '');
  if (DB.settings.autoPlay) speak(curSent.t);
}
function sentFeedback(text, cls, score, missedHtml) {
  const fb = $('#stFb'); if (fb) { fb.className = 'feedback ' + cls; fb.textContent = text; }
  const sc = $('#stScore'); if (sc) {
    if (score === null) { sc.textContent = ''; }
    else {
      sc.className = 'score-ring ' + (score >= 90 ? 'good' : score >= 60 ? 'mid' : 'bad');
      sc.textContent = `${score}%  ` + (score >= 90 ? '整句复现完整' : score >= 60 ? '有几个词未复现，建议重点跟读' : '先慢速听两遍，再跟读');
    }
  }
  const mp = $('#stMissed'); if (mp) mp.innerHTML = missedHtml;
}
function scoreSentence(alts) {
  const norm = s => (s.toLowerCase().match(/[a-z']+/g) || []);
  const tw = norm(curSent.t);
  const hw = alts[0] ? norm(alts[0]) : [];
  let matched = 0;
  const missed = [];
  const pool = [...hw];
  tw.forEach(w => {
    const i = pool.findIndex(x => x === w || lev(x, w) <= 1);
    if (i >= 0) { matched++; pool.splice(i, 1); } else missed.push(w);
  });
  const pct = Math.round(100 * matched / Math.max(tw.length, 1));
  record(P().phonStats, curSent.g, pct >= 70);
  const missedHtml = missed.length
    ? `未复现的词：<b>${missed.map(w => `<span style="color:var(--bad)">${w}</span>`).join('、')}</b>（可回放录音对比，重点复现这几个词）`
    : (alts[0] ? '每个词都已复现。' : '');
  sentFeedback(`识别结果：「${alts[0] || '（未识别到内容）'}」`, pct >= 90 ? 'good' : 'mid', pct, missedHtml);
}

/* ---------- 语音识别 + 录音（单词/句子共用） ---------- */
async function startFollow(onResult, onFail) {
  if (!SR) { toast('此浏览器不支持语音识别，请用 Chrome 或 Edge，或手动自评'); return; }
  if (listening) return;
  listening = true;
  const goBtn = $('#spGo') || $('#stGo');
  goBtn.innerHTML = '<span class="rec-dot"></span> 正在聆听，请朗读';
  feedbackSpeak('正在聆听，请对着麦克风朗读…', '', null);
  sentFeedback('正在聆听，请像回声一样跟读整句…', '', null, '');

  recBlob = null;
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    chunks = [];
    mediaRecorder = new MediaRecorder(micStream);
    mediaRecorder.ondataavailable = e => chunks.push(e.data);
    mediaRecorder.onstop = () => {
      recBlob = new Blob(chunks, { type: 'audio/webm' });
      const mine = $('#spMine') || $('#stMine');
      if (mine) mine.disabled = false;
    };
    mediaRecorder.start();
  } catch { /* 麦克风被拒：仅识别 */ }

  const done = () => {
    listening = false;
    if ($('#spGo')) $('#spGo').textContent = '跟读';
    if ($('#stGo')) $('#stGo').textContent = '影子跟读';
    try { mediaRecorder && mediaRecorder.state !== 'inactive' && mediaRecorder.stop(); } catch {}
    micStream && micStream.getTracks().forEach(t => t.stop());
    micStream = null;
  };

  recognition = new SR();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 5;
  recognition.onresult = e => {
    done();
    onResult([...e.results[0]].map(r => r.transcript.toLowerCase()));
  };
  recognition.onerror = e => {
    done();
    onFail && onFail(e.error === 'not-allowed'
      ? '需要麦克风权限：请在浏览器地址栏允许麦克风后重试'
      : '识别失败（' + e.error + '），可改用手动自评');
  };
  recognition.onend = () => {
    if (listening) { done(); onFail && onFail('没有听清，请靠近麦克风、放慢语速再试一次'); }
  };
  try { recognition.start(); } catch { done(); }
}

/* ================= 阶段测评 ================= */
let exam = null;
function renderTest() {
  $('#view-test').innerHTML = `
    <h2 class="sec-title">📝 阶段测评 · 15 题混合卷</h2>
    <p class="hint" style="margin-bottom:14px">包含"听音选词（2选1 / 4选1）""听音选音标""看音标选词"四类题型，弱项出现频率更高。完成后生成报告并计入历史。</p>
    <div id="examArea"></div>`;
  if (exam && !exam.finished) renderExamQ();
  else exam = null;
  if (!exam) $('#examArea').innerHTML = `
    <div class="quiz-card panel">
      <p style="font-size:16px;margin-bottom:16px">准备好看清当前的听辨水平了吗？</p>
      <button class="btn big" id="startExam">开始测评（15 题）</button>
      ${P().history.length ? `<p class="hint" style="margin-top:14px">历史最好成绩：${Math.max(...P().history.map(h => h.score))} / 15，已测 ${P().history.length} 次（趋势见「我的进度」页）</p>` : ''}
    </div>`;
  const b = $('#startExam');
  if (b) b.onclick = startExam;
}
function startExam() {
  const qs = [];
  const mk = () => {
    const g = pickWeighted(CONTRASTS, P().stats);
    const pi = Math.floor(Math.random() * g.words.length);
    const pair = g.words[pi];
    const side = Math.random() < 0.5 ? 0 : 1;
    const word = pair[side];
    const roll = Math.random();
    if (roll < 0.30) {
      return { type: 'pair', g, word, options: [pair[0], pair[1]], answer: side, done: false };
    }
    if (roll < 0.55) {
      const pool4 = [];
      CONTRASTS.forEach(c => c.words.forEach(p => { pool4.push(p[0]); pool4.push(p[1]); }));
      const distract = shuffle(pool4.filter(w => w.toLowerCase() !== word.toLowerCase())).slice(0, 3);
      const options = shuffle([word, ...distract]);
      return { type: 'spell', g, word, options, answer: options.indexOf(word), done: false };
    }
    if (roll < 0.75) {
      const options = shuffle([word, ...shuffle(WORD_LIST.filter(w => w !== word)).slice(0, 3)]);
      return { type: 'ipa', g, word, options, answer: options.indexOf(word), done: false };
    }
    const correctSym = side === 0 ? g.a : g.b;
    const options = shuffle([correctSym, ...shuffle(PHONEMES.filter(p => p.s !== correctSym)).slice(0, 3).map(p => p.s)]);
    return { type: 'symbol', g, word, options, answer: options.indexOf(correctSym), done: false };
  };
  for (let i = 0; i < 15; i++) qs.push(mk());
  exam = { qs, idx: 0, correct: 0, finished: false };
  renderExamQ();
}
function renderExamQ() {
  const q = exam.qs[exam.idx];
  const prompt = q.type === 'symbol' ? `<div class="big-word">${q.word}</div><p class="hint">这个词包含哪个音标？</p>`
              : q.type === 'ipa'    ? `<div class="big-ipa">/${WORD_IPA[q.word]}/</div><p class="hint">这个读音对应哪个单词？</p>`
              : q.type === 'spell'  ? `<p class="hint" style="margin-top:8px">只靠耳朵判断——你听到的是哪个词？</p>`
                                    : `<p class="hint" style="margin-top:8px">仔细听，你听到的是哪个词？</p>`;
  $('#examArea').innerHTML = `
    <div class="quiz-card panel">
      <div class="q-meta"><span>第 ${exam.idx + 1} / ${exam.qs.length} 题</span><span>得分 ${exam.correct}</span></div>
      <div class="progress-bar"><i style="width:${100 * exam.idx / exam.qs.length}%"></i></div>
      ${prompt}
      <div class="opt-grid ${q.options.length > 2 ? 'four' : ''}">
        ${q.options.map((o, i) => `<button class="opt" data-i="${i}"><span class="key">${i + 1}</span>${o}</button>`).join('')}
      </div>
      <div class="row" style="justify-content:center;margin-top:14px">
        <button class="btn sec" id="exReplay">🔁 再听一遍</button>
        <button class="btn sec" id="exSlow">🐢 慢速</button>
      </div>
      <div class="feedback" id="exFb" aria-live="polite"></div>
      <button class="btn big hidden" id="exNext">下一题 →</button>
    </div>`;
  $$('#examArea .opt').forEach(b => b.onclick = () => answerExam(+b.dataset.i));
  $('#exReplay').onclick = () => speak(q.word);
  $('#exSlow').onclick = () => speakSlow(q.word);
  $('#exNext').onclick = () => {
    exam.idx++;
    exam.idx >= exam.qs.length ? finishExam() : renderExamQ();
  };
  if (DB.settings.autoPlay) speak(q.word);
}
function answerExam(i) {
  const q = exam.qs[exam.idx];
  if (q.done) return;
  q.done = true;
  const ok = i === q.answer;
  record(P().stats, q.g.id, ok);
  if (ok) exam.correct++;
  $$('#examArea .opt').forEach((b, idx) => {
    if (idx === q.answer) b.classList.add('correct');
    else if (idx === i && !ok) b.classList.add('wrong');
    b.disabled = true;
  });
  const fb = $('#exFb');
  fb.className = 'feedback ' + (ok ? 'good' : 'badc');
  fb.textContent = ok ? '✅ 正确。'
                      : `❌ 正确答案是「${q.options[q.answer]}」。${q.g.tip}`;
  speak(q.options[q.answer]);
  $('#exNext').classList.remove('hidden');
  $('#exNext').focus();
}
function finishExam() {
  exam.finished = true;
  const score = exam.correct, total = exam.qs.length;
  P().history.push({ date: new Date().toISOString().slice(0, 10), score, total });
  save();

  const weakGroups = CONTRASTS.filter(g => {
    const st = P().stats[g.id];
    return st && st.a >= 3 && st.c / st.a < 0.6;
  }).slice(0, 3);

  $('#examArea').innerHTML = `
    <div class="quiz-card panel report">
      <p>测评完成。</p>
      <div class="score">${score} / ${total}</div>
      <p class="hint">${score >= 13 ? '成绩很好，听辨已经比较扎实' : score >= 9 ? '表现不错，建议针对弱项再作巩固' : '基础仍在建立，把建议加练的组合多过几遍'}</p>
      <ul>
        ${weakGroups.length ? weakGroups.map(g => `<li>建议加练：<b>/${g.a}/ vs /${g.b}/</b>（${g.tip}）</li>`).join('')
                            : '<li>暂无明显弱项，按当前节奏继续即可。</li>'}
        <li>已累计测评 ${P().history.length} 次，趋势见「我的进度」页</li>
      </ul>
      <button class="btn" id="reTest">再测一次</button>
      <button class="btn sec" id="goTrain">去练弱项</button>
    </div>`;
  $('#reTest').onclick = startExam;
  $('#goTrain').onclick = () => switchView(isMobileNow() ? 'home' : 'train');
}

/* ================= 我的进度 ================= */
function masteryOf(g) {
  const st = P().stats[g.id];
  if (!st || !st.a) return 0;
  const acc = st.c / st.a;
  return Math.min(1, acc * 0.6 + Math.min(st.streak, 5) / 5 * 0.4);
}
function renderProgress() {
  const total = CONTRASTS.reduce((s, g) => s + (P().stats[g.id]?.a || 0), 0);
  const correct = CONTRASTS.reduce((s, g) => s + (P().stats[g.id]?.c || 0), 0);
  const mastered = CONTRASTS.filter(g => masteryOf(g) >= 0.8).length;
  const sorted = [...CONTRASTS].sort((a, b) => masteryOf(a) - masteryOf(b));
  const days = [...S.days].sort();
  let streak = 0, d = new Date();
  for (;;) {
    if (days.includes(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  const todayN = (S.daily && S.daily.date === new Date().toISOString().slice(0, 10)) ? S.daily.n : 0;
  const dailyPct = Math.min(100, Math.round(100 * todayN / DAILY_GOAL));
  const goalMet = todayN >= DAILY_GOAL;

  const weakGroup = sorted[0];
  const weakPhon = [...PHONEMES].sort((a, b) => accOf(b) - accOf(a))[0];
  const weakPhonAcc = accOf(weakPhon.s);

  const hist = P().history.slice(-10);
  const trend = hist.map(h => `
    <div class="trend-col" title="${h.date}：${h.score}/${h.total}">
      <i style="height:${Math.round(100 * h.score / h.total)}%"></i>
      <span>${h.score}</span>
    </div>`).join('');

  $('#view-progress').innerHTML = `
    <h2 class="sec-title">📈 我的进度 · 档案「${DB.active}」· ${days.length ? `最近一次：${days[days.length-1]}` : '还没有记录，先去练一题吧'}</h2>
    <div class="panel">
      <div class="row">
        <b>今日目标：${dailyText()}</b>
        <div class="progress-bar" style="flex:1"><i style="width:${dailyPct}%"></i></div>
        ${goalMet ? '<span class="good-note">今日目标已完成，可以做一次阶段测评收尾</span>'
                  : '<span class="hint">完成 15 题即达成今日目标（听辨 + 跟读合计）</span>'}
      </div>
    </div>
    <div class="stat-cards">
      <div class="stat-card"><b>${total}</b><span>累计练习题数</span></div>
      <div class="stat-card"><b>${total ? Math.round(100 * correct / total) + '%' : '—'}</b><span>总正确率</span></div>
      <div class="stat-card"><b>${mastered} / ${CONTRASTS.length}</b><span>已掌握对立组</span></div>
      <div class="stat-card"><b>${streak}</b><span>连续练习天数</span></div>
    </div>
    ${EchoRegistry.modules.length ? `<div class="panel">
      <h3 style="margin-bottom:10px;font-size:15px">学习模块（各模块进度自动汇总）</h3>
      <div class="row">
        ${EchoRegistry.modules.map(m => {
          const sm = m.summary ? m.summary() : null;
          return `<div class="stat-card" style="text-align:left;flex:1;min-width:200px">
            <b style="font-size:15px">${m.name}</b>
            <span>${sm ? sm.line : '暂无数据'}</span>
            ${m.mainView ? `<button class="chip-link" data-modview="${m.mainView}" style="margin-top:8px">进入模块</button>` : ''}
          </div>`;
        }).join('')}
      </div>
    </div>` : ''}
    <div class="panel">
      <h3 style="margin-bottom:10px;font-size:15px">今日建议</h3>
      <div class="row">
        <span class="hint">优先练习：/<b>${weakGroup.a}</b>/ vs /<b>${weakGroup.b}</b>/（${masteryOf(weakGroup) ? Math.round(100*masteryOf(weakGroup)) + '%' : '未练'}）</span>
        <button class="btn go-train" data-g="${weakGroup.id}">练习这一组</button>
        <span class="hint" style="margin-left:14px">跟读建议：/<b>${weakPhon.s}</b>/（${weakPhonAcc <= 1 ? Math.round(100*weakPhonAcc) + '%' : '未练'}）</span>
        <button class="btn sec" id="goSpeak">去跟读</button>
      </div>
    </div>
    ${hist.length ? `<div class="panel">
      <h3 style="margin-bottom:10px;font-size:15px">阶段测评趋势（最近 ${hist.length} 次，满分 15）</h3>
      <div class="trend">${trend}</div>
    </div>` : ''}
    <div class="panel">
      <h3 style="margin-bottom:10px;font-size:15px">学习阶段（对应 30 天计划，达到 80% 进入下一阶段）</h3>
      ${STAGES.map((s, i) => {
        const ms = CONTRASTS.filter(g => s.groups.includes(g.id)).map(g => masteryOf(g));
        const avg = ms.reduce((a, b) => a + b, 0) / Math.max(ms.length, 1);
        return `<div class="mastery-row">
          <span class="name">${s.week}</span>
          <span class="bar"><i style="width:${Math.round(100 * avg)}%"></i></span>
          <span class="pct">${Math.round(100 * avg)}%</span>
          <button class="chip-link" data-stage="${i}">进入本阶段</button>
        </div>`;
      }).join('')}
    </div>
    <div class="panel">
      <h3 style="margin-bottom:8px;font-size:15px">各对立组掌握度（从弱到强）</h3>
      ${sorted.map(g => {
        const m = masteryOf(g), st = P().stats[g.id];
        return `<div class="mastery-row">
          <span class="name">/${g.a}/ vs /${g.b}/</span>
          <span class="bar"><i style="width:${Math.round(100 * m)}%"></i></span>
          <span class="pct">${st ? `${st.c}/${st.a} · ${Math.round(100*m)}%` : '未练'}</span>
        </div>`;
      }).join('')}
    </div>
    <div class="panel">
      <h3 style="margin-bottom:10px;font-size:15px">音标正确率（红色为薄弱项，含跟读与拼读数据）</h3>
      <div class="ph-acc-grid">
        ${PHONEMES.map(p => {
          const st = P().phonStats[p.s];
          const acc = st && st.a ? Math.round(100 * st.c / st.a) : null;
          return `<div class="ph-acc ${acc !== null && acc < 70 ? 'weak' : ''}" title="${st ? `练过 ${st.a} 次` : '未练过'}">
            <b>/${p.s}/</b>${acc !== null ? acc + '%' : '—'}</div>`;
        }).join('')}
      </div>
    </div>`;

  $$('#view-progress .go-train').forEach(b => b.onclick = () => goTrainGroup(b.dataset.g));
  $$('#view-progress [data-stage]').forEach(b => b.onclick = () => {
    T.stage = +b.dataset.stage; T.filter = 'all';
    switchView('train');
  });
  $$('#view-progress [data-modview]').forEach(b => b.onclick = () => switchView(b.dataset.modview));
  const gs = $('#goSpeak');
  if (gs) gs.onclick = () => switchView('speak');
}

/* ================= 学习方法 ================= */
function goTrainGroup(groupId) {
  T.filter = 'all';
  T.stage = null;
  T.force = groupId;
  switchView('train');
}
function renderTips() {
  const v = $('#view-methods');
  v.innerHTML = `
    <h2 class="sec-title">📖 学习方法 · 为中文母语者整理的发音要点</h2>
    <p class="hint" style="margin-bottom:16px">整理自 BBC Learning English、英语兔、赖世雄美语、Rachel's English 等主流教学体系，只保留经过验证、对中文母语者真正有效的方法。</p>

    <div class="panel">
      <h3 style="font-size:15px;margin-bottom:12px">常见难点与对策（点击卡片底部按钮直达对应练习）</h3>
      <div class="tips-grid">
        ${PITFALLS.map(p => `
          <div class="tip-card">
            <div class="tip-title">${p.icon} ${p.title}</div>
            <div class="tip-why"><b>为什么难：</b>${p.why}</div>
            <ul class="tip-fix">${p.fix.map(f => `<li>${f}</li>`).join('')}</ul>
            ${p.go ? `<button class="btn go-train" data-g="${p.go}">练习这一组</button>` : '<span class="hint">建议先完成音标库的 /ə/ 跟读</span>'}
          </div>`).join('')}
      </div>
    </div>

    <div class="panel">
      <h3 style="font-size:15px;margin-bottom:12px">十种有效的练习方法（其中一半已内置于本工具）</h3>
      <div class="tips-grid">
        ${METHODS.map(m => `
          <div class="tip-card">
            <div class="tip-title">${m.icon} ${m.name}</div>
            <div class="tip-why">${m.how}</div>
            <div class="tip-why" style="color:var(--acc)">✦ ${m.tip}</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="panel">
      <h3 style="font-size:15px;margin-bottom:4px">30 天练习计划（已内置为"学习阶段"，可在听辨练习页或本页选择）</h3>
      <p class="hint" style="margin-bottom:12px">每周只攻一个混淆矩阵，各周内容可循环 2–3 轮加深。</p>
      ${PLAN.map(w => `
        <div class="plan-row">
          <div class="plan-week">${w.week}<br><span class="hint">${w.goal}</span></div>
          <div class="plan-body">
            <div>${w.groups.map(g => {
              const cg = CONTRASTS.find(c => c.id === g);
              return cg ? `<button class="chip-link" data-g="${g}">/${cg.a}/vs/${cg.b}</button>` : '';
            }).join('')}</div>
            <div class="hint" style="margin-top:6px">${w.daily}</div>
          </div>
        </div>`).join('')}
    </div>

    <div class="panel">
      <h3 style="font-size:15px;margin-bottom:12px">视频课程推荐（全部官方免费渠道，链接已验证可访问）</h3>
      <div class="tips-grid">
        ${COURSES.map(c => `
          <div class="tip-card">
            <div class="tip-title">📺 ${c.name}</div>
            <div class="hint">${c.plat}</div>
            <div class="tip-why">${c.why}</div>
            <div class="tip-why" style="color:var(--acc)">✦ ${c.fit}</div>
            <a class="btn" href="${c.url}" target="_blank" rel="noopener">前往学习 ↗</a>
          </div>`).join('')}
      </div>
      <p class="hint" style="margin-top:12px;background:#f0fdf4;padding:10px;border-radius:8px">${PAID_NOTE}</p>
    </div>`;
  v.querySelectorAll('.go-train').forEach(b => b.onclick = () => goTrainGroup(b.dataset.g));
  v.querySelectorAll('.chip-link[data-g]').forEach(b => b.onclick = () => goTrainGroup(b.dataset.g));
}

/* ================= 设置 ================= */
function openSettings() {
  $('#rateSlider').value = DB.settings.rate;
  $('#rateVal').textContent = DB.settings.rate;
  $('#accentSel').value = DB.settings.accent;
  $('#autoPlayChk').checked = DB.settings.autoPlay;
  const vs = $('#voiceSel');
  vs.innerHTML = '<option value="">自动（跟随口音偏好）</option>' +
    voices.map(v => `<option value="${v.voiceURI}">${v.name}（${v.lang}）</option>`).join('');
  vs.value = DB.settings.voiceURI || '';
  const ps = $('#profileSel');
  ps.innerHTML = Object.keys(DB.profiles).map(n => `<option value="${n}">${n}</option>`).join('');
  ps.value = DB.active;
  const c = CloudSync.cfg() || {};
  $('#cloudUrl').value = c.url || '';
  $('#cloudKey').value = '';                       // 已保存的 Key 不回显明文，留空即沿用旧值
  $('#cloudKey').placeholder = c.key ? '已保存（••••••，输入新值可覆盖）' : '公开 Key（sb_publishable_... 或旧版 eyJ...）';
  $('#cloudAuto').checked = !!c.auto;
  $('#cloudStatus').textContent = CloudSync.isAuthed()
    ? '已登录云端，可上传或恢复当前档案进度。'
    : (c.url ? '云端服务已配置，请先注册/登录（数据按账号隔离，行级安全策略保证他人无法读取你的进度）。'
             : '未配置：填入 Supabase 项目地址与公开 Key（配置方法见 docs/CLOUD_SETUP.md）。');
  /* 未登录前禁用上传/恢复/自动同步 */
  const authed = CloudSync.isAuthed();
  $('#cloudPush').disabled = !authed;
  $('#cloudPull').disabled = !authed;
  $('#cloudAuto').disabled = !authed;
  $('#cloudOut').disabled = !authed;
  $('#srHint').textContent = synth
    ? `检测到 ${voices.length} 个英语语音（当前：${pickVoice()?.name || '默认'}）`
    : '当前浏览器不支持语音合成，请换 Chrome / Edge';
  $('#modal').classList.remove('hidden');
}
function closeSettings() { $('#modal').classList.add('hidden'); }

/* ================= 视图切换（模块注册中心驱动） ================= */
const BUILTIN_VIEWS = [
  { id: 'home',     label: '训练',     icon: '🏠', module: 'hub',       render: renderHub, mobileOnly: true },
  { id: 'learn',    label: '音标库',   icon: '📚', module: 'phonetics', render: renderLearn },
  { id: 'train',    label: '听辨练习', icon: '🎧', module: 'phonetics', render: renderTrain, hideOnMobile: true },
  { id: 'speak',    label: '跟读练习', icon: '🎤', module: 'phonetics', render: renderSpeak, hideOnMobile: true },
  { id: 'test',     label: '阶段测评', icon: '📝', module: 'phonetics', render: renderTest, hideOnMobile: true },
  { id: 'progress', label: '我的进度', icon: '📈', module: 'core',      render: renderProgress },
  { id: 'methods',  label: '学习方法', icon: '💡', module: 'phonetics', render: renderTips, hideOnMobile: true },
];
const allViews = () => BUILTIN_VIEWS.concat(EchoRegistry.views);
/* 界面模式：auto（跟随窗口宽度）/ mobile（强制手机版）/ desktop（强制电脑版） */
function isMobileNow() {
  const m = DB.settings.viewMode || 'auto';
  if (m === 'mobile') return true;
  if (m === 'desktop') return false;
  return window.matchMedia('(max-width: 768px)').matches;
}
function applyViewMode() {
  document.body.classList.toggle('is-mobile', isMobileNow());
  const m = DB.settings.viewMode || 'auto';
  const glyphs = { auto: '🔄', mobile: '📱', desktop: '🖥️' };
  const names = { auto: '自动（跟随窗口宽度）', mobile: '手机版', desktop: '电脑版' };
  const b = $('#btnViewMode');
  if (b) {
    b.textContent = glyphs[m] || '🔄';
    b.title = '界面模式：' + (names[m] || '') + '（点击切换）';
  }
  const sel = $('#viewModeSel');
  if (sel) sel.value = m;
}
function rebuildForMode() {
  const cur = (document.querySelector('.view.active')?.id || '').replace('view-', '');
  buildTabs();
  switchView(cur || (isMobileNow() ? 'home' : 'learn'));
}

function buildTabs() {
  const tabs = $('#tabs');
  const main = document.querySelector('main');
  const mobile = isMobileNow();
  tabs.innerHTML = '';
  main.innerHTML = '';
  /* 页面容器全部创建（保证所有视图均可渲染）；底部按钮按平台过滤 */
  allViews().forEach(v => {
    const sec = document.createElement('section');
    sec.id = 'view-' + v.id;
    sec.className = 'view';
    main.appendChild(sec);
  });
  const visible = allViews().filter(v => mobile ? !v.hideOnMobile : !v.mobileOnly);
  visible.forEach((v, i) => {
    const b = document.createElement('button');
    b.dataset.view = v.id;
    b.innerHTML = `<span class="t-ico">${v.icon || '•'}</span><span class="t-label">${v.label}</span>`;
    b.setAttribute('aria-label', v.label);
    b.onclick = () => switchView(v.id);
    if (i === 0) b.classList.add('active');
    tabs.appendChild(b);
  });
  const firstView = visible[0] || allViews()[0];
  /* 容器与按钮就绪；具体渲染由调用方 switchView 完成 */
}
function switchView(name) {
  const v = allViews().find(x => x.id === name);
  if (!v) return;
  $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $$('.view').forEach(sec => sec.classList.toggle('active', sec.id === 'view-' + name));
  v.render();
}

/* ================= 初始化 ================= */
function init() {
  $$('#tabs button').forEach(b => b.onclick = () => switchView(b.dataset.view));
  $('#btnSettings').onclick = openSettings;
  $('#modalClose').onclick = closeSettings;
  $('#modal').onclick = e => { if (e.target.id === 'modal') closeSettings(); };
  $('#rateSlider').oninput = e => {
    DB.settings.rate = +e.target.value;
    $('#rateVal').textContent = e.target.value;
    save();
  };
  $('#accentSel').onchange = e => { DB.settings.accent = e.target.value; save(); };
  $('#autoPlayChk').onchange = e => { DB.settings.autoPlay = e.target.checked; save(); };
  $('#voiceSel').onchange = e => { DB.settings.voiceURI = e.target.value; save(); toast('音色已更新，可点例词试听'); };
  $('#viewModeSel').onchange = e => {
    DB.settings.viewMode = e.target.value;
    save();
    applyViewMode();
    rebuildForMode();
    toast('界面模式：' + ({ auto: '自动', mobile: '手机版', desktop: '电脑版' })[DB.settings.viewMode]);
  };
  $('#btnViewMode').onclick = () => {
    const order = ['auto', 'mobile', 'desktop'];
    const cur = DB.settings.viewMode || 'auto';
    DB.settings.viewMode = order[(order.indexOf(cur) + 1) % 3];
    save();
    applyViewMode();
    rebuildForMode();
    toast('界面模式：' + ({ auto: '自动', mobile: '手机版', desktop: '电脑版' })[DB.settings.viewMode]);
  };
  $('#btnExport').onclick = exportProgress;
  $('#importFile').onchange = e => e.target.files[0] && importProgress(e.target.files[0]);

  /* 学习档案 */
  $('#profileSel').onchange = e => switchProfile(e.target.value);
  $('#profileNew').onclick = () => {
    const name = prompt('新档案名称：', '档案 ' + (Object.keys(DB.profiles).length + 1));
    if (!name) return;
    if (DB.profiles[name]) { toast('同名档案已存在'); return; }
    DB.profiles[name] = { ...structuredClone(PROFILE_DEFAULTS) };
    switchProfile(name);
    openSettings();
  };
  $('#profileDel').onclick = () => {
    if (Object.keys(DB.profiles).length <= 1) { toast('至少保留一个档案'); return; }
    if (!confirm(`删除档案「${DB.active}」及其全部进度？建议先导出备份。`)) return;
    const keep = Object.keys(DB.profiles).find(n => n !== DB.active);
    delete DB.profiles[DB.active];
    switchProfile(keep);
  };

  /* 云端同步（可选） */
  const cloudSaveCfg = () => CloudSync.saveCfg({
    url: $('#cloudUrl').value.trim(),
    key: $('#cloudKey').value.trim() || (CloudSync.cfg() && CloudSync.cfg().key) || '',   // 留空沿用已保存的 Key
    auto: $('#cloudAuto').checked,
  });
  $('#cloudUrl').onchange = $('#cloudKey').onchange = $('#cloudAuto').onchange = () => {
    cloudSaveCfg();
    $('#cloudStatus').textContent = '云端配置已保存。';
  };
  $('#cloudSignUp').onclick = async () => {
    try {
      cloudSaveCfg();
      await CloudSync.signUp($('#cloudEmail').value.trim(), $('#cloudPwd').value);
      toast('云端账号已就绪');
      openSettings();          // 刷新按钮可用状态
    } catch (e) { $('#cloudStatus').textContent = '注册失败：' + e.message; }
  };
  $('#cloudSignIn').onclick = async () => {
    try {
      cloudSaveCfg();
      await CloudSync.signIn($('#cloudEmail').value.trim(), $('#cloudPwd').value);
      toast('登录成功');
      openSettings();          // 刷新按钮可用状态
    } catch (e) { $('#cloudStatus').textContent = '登录失败：' + e.message; }
  };
  $('#cloudOut').onclick = () => { CloudSync.signOut(); $('#cloudStatus').textContent = '已退出登录。'; };
  $('#cloudPush').onclick = async () => {
    try { await CloudSync.push(); $('#cloudStatus').textContent = '已上传当前档案到云端（' + new Date().toLocaleTimeString() + '）。'; }
    catch (e) { $('#cloudStatus').textContent = '上传失败：' + e.message; }
  };
  $('#cloudPull').onclick = async () => {
    try {
      const p = await CloudSync.pull();
      if (!p || !p.data) { $('#cloudStatus').textContent = '云端暂无进度数据。'; return; }
      if (!confirm(`用云端档案「${p.name}」覆盖当前档案「${DB.active}」？`)) return;
      Object.assign(S, {
        stats: p.data.stats || {}, phonStats: p.data.phonStats || {},
        history: p.data.history || [], days: p.data.days || [],
        daily: p.data.daily || { date: '', n: 0 }, seen: true,
      });
      save();
      switchView('progress');
      $('#cloudStatus').textContent = '已从云端恢复。';
    } catch (e) { $('#cloudStatus').textContent = '恢复失败：' + e.message; }
  };

  $('#btnReset').onclick = () => {
    if (confirm(`确定清空当前档案「${DB.active}」的全部数据吗？此操作不可恢复，建议先导出备份。`)) {
      DB.profiles[DB.active] = { ...structuredClone(PROFILE_DEFAULTS) };
      S = DB.profiles[DB.active];
      localStorage.removeItem(KEY);
      save();
      closeSettings();
      toast('已清空全部数据');
      renderStreak();
    }
  };

  /* 首次使用引导 */
  if (!S.seen) {
    $('#onboard').classList.remove('hidden');
    $('#onboardStart').onclick = () => {
      S.seen = true;
      save();
      $('#onboard').classList.add('hidden');
      switchView(isMobileNow() ? 'home' : 'train');
    };
  }

  /* 全局快捷键 */
  document.addEventListener('keydown', e => {
    if (e.target.matches('input,select,textarea')) return;
    const active = $('.view.active').id;
    if (e.code === 'Space') {
      e.preventDefault();
      if (active === 'view-train' && T.cur) speak(T.cur.word);
      if (active === 'view-test' && exam && !exam.finished) speak(exam.qs[exam.idx].word);
      if (active === 'view-speak') {
        if (speakTab === 'word' && curSpeakWord) speak(curSpeakWord);
        if (speakTab === 'sent' && curSent) speak(curSent.t);
      }
      if (active === 'view-vocab' && vMode === 'learn') learnSpeak();
    }
    if (active === 'view-vocab' && vMode === 'learn') {
      if (e.code === 'ArrowLeft') learnNav(-1);
      if (e.code === 'ArrowRight') learnNav(1);
    }
    if (/^[1-4]$/.test(e.key)) {
      const idx = +e.key - 1;
      if (active === 'view-train') answerTrain(idx);
      else if (active === 'view-test' && exam && !exam.finished) answerExam(idx);
    }
    if (e.key === 'Enter') {
      if (e.target.matches('button')) return;
      const nb = $('#nextBtn'), ex = $('#exNext');
      if (nb && !nb.classList.contains('hidden')) nb.click();
      else if (ex && !ex.classList.contains('hidden')) ex.click();
    }
  });

  /* PWA：仅在 https 环境注册（file:// 本地使用无需离线缓存） */
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  /* 跨越移动/桌面断点时重建导航（仅自动模式；手动模式固定不受窗口影响） */
  const mq = window.matchMedia('(max-width: 768px)');
  mq.addEventListener('change', () => {
    if ((DB.settings.viewMode || 'auto') !== 'auto') return;
    const cur = (document.querySelector('.view.active')?.id || 'view-learn').replace('view-', '');
    buildTabs();
    switchView(cur);
  });

  applyViewMode();
  renderStreak();
  renderProfileBadge();
  buildTabs();
  switchView(isMobileNow() ? 'home' : 'learn');
}
init();
