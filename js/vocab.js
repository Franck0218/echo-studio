/* =====================================================================
 * Echo Studio · 词汇模块 v5（内置真实课标词书 · 按需加载 · 离线可用）
 * 词书数据：js/dicts/<id>.js（由构建脚本从开源项目 kajweb/dict 生成）
 * 加载方式：动态 <script> 注入（file:// 与 https:// 下均可用，无 CORS 问题）
 * 题型：听音选义 / 看义选词；弱词加权；进度键 dict|<id>|<word>
 * ===================================================================== */
'use strict';

/* 内置阶段样本（无网络时的快速体验词库，321 词） */
const VOCAB_LEVELS = [
  { id: 'primary', name: '小学' },
  { id: 'junior',  name: '初中' },
  { id: 'senior',  name: '高中' },
  { id: 'cet',     name: '大学 (四六级)' },
];

const VOCAB = {
  primary: [
    { w:'boy', zh:'男孩' }, { w:'girl', zh:'女孩' }, { w:'mother', zh:'妈妈' }, { w:'father', zh:'爸爸' },
    { w:'brother', zh:'兄弟' }, { w:'sister', zh:'姐妹' }, { w:'teacher', zh:'老师' }, { w:'student', zh:'学生' },
    { w:'friend', zh:'朋友' }, { w:'doctor', zh:'医生' },
    { w:'cat', zh:'猫' }, { w:'dog', zh:'狗' }, { w:'bird', zh:'鸟' }, { w:'fish', zh:'鱼' },
    { w:'horse', zh:'马' }, { w:'pig', zh:'猪' }, { w:'duck', zh:'鸭子' }, { w:'chicken', zh:'鸡' },
    { w:'panda', zh:'熊猫' }, { w:'tiger', zh:'老虎' },
    { w:'apple', zh:'苹果' }, { w:'banana', zh:'香蕉' }, { w:'orange', zh:'橙子' }, { w:'pear', zh:'梨' },
    { w:'grape', zh:'葡萄' }, { w:'egg', zh:'鸡蛋' }, { w:'cake', zh:'蛋糕' }, { w:'bread', zh:'面包' },
    { w:'rice', zh:'米饭' }, { w:'milk', zh:'牛奶' }, { w:'water', zh:'水' }, { w:'tea', zh:'茶' },
    { w:'head', zh:'头' }, { w:'face', zh:'脸' }, { w:'eye', zh:'眼睛' }, { w:'ear', zh:'耳朵' },
    { w:'nose', zh:'鼻子' }, { w:'mouth', zh:'嘴' }, { w:'hand', zh:'手' }, { w:'foot', zh:'脚' },
    { w:'hair', zh:'头发' }, { w:'arm', zh:'手臂' },
    { w:'book', zh:'书' }, { w:'pen', zh:'钢笔' }, { w:'pencil', zh:'铅笔' }, { w:'ruler', zh:'尺子' },
    { w:'bag', zh:'书包' }, { w:'desk', zh:'课桌' }, { w:'chair', zh:'椅子' }, { w:'bed', zh:'床' },
    { w:'door', zh:'门' }, { w:'window', zh:'窗户' },
    { w:'sun', zh:'太阳' }, { w:'moon', zh:'月亮' }, { w:'star', zh:'星星' }, { w:'sky', zh:'天空' },
    { w:'cloud', zh:'云' }, { w:'rain', zh:'雨' }, { w:'wind', zh:'风' }, { w:'tree', zh:'树' },
    { w:'flower', zh:'花' }, { w:'grass', zh:'草' },
    { w:'one', zh:'一' }, { w:'two', zh:'二' }, { w:'three', zh:'三' }, { w:'four', zh:'四' },
    { w:'five', zh:'五' },
  ],
  junior: [
    { w:'Chinese', zh:'语文' }, { w:'maths', zh:'数学' }, { w:'English', zh:'英语' }, { w:'music', zh:'音乐' },
    { w:'art', zh:'美术' }, { w:'science', zh:'科学' }, { w:'history', zh:'历史' }, { w:'geography', zh:'地理' },
    { w:'kitchen', zh:'厨房' }, { w:'bedroom', zh:'卧室' }, { w:'bathroom', zh:'浴室' }, { w:'garden', zh:'花园' },
    { w:'fridge', zh:'冰箱' }, { w:'sofa', zh:'沙发' },
    { w:'morning', zh:'早晨' }, { w:'afternoon', zh:'下午' }, { w:'evening', zh:'傍晚' }, { w:'night', zh:'夜晚' },
    { w:'week', zh:'星期' }, { w:'month', zh:'月' }, { w:'year', zh:'年' }, { w:'today', zh:'今天' },
    { w:'tomorrow', zh:'明天' }, { w:'yesterday', zh:'昨天' }, { w:'weekend', zh:'周末' }, { w:'holiday', zh:'假日' },
    { w:'weather', zh:'天气' }, { w:'spring', zh:'春天' }, { w:'summer', zh:'夏天' }, { w:'autumn', zh:'秋天' },
    { w:'winter', zh:'冬天' }, { w:'snow', zh:'雪' }, { w:'hot', zh:'热的' }, { w:'cold', zh:'冷的' },
    { w:'warm', zh:'温暖的' }, { w:'cool', zh:'凉爽的' },
    { w:'city', zh:'城市' }, { w:'town', zh:'城镇' }, { w:'country', zh:'国家' }, { w:'cinema', zh:'电影院' },
    { w:'supermarket', zh:'超市' }, { w:'station', zh:'车站' }, { w:'airport', zh:'机场' }, { w:'hospital', zh:'医院' },
    { w:'hotel', zh:'旅馆' },
    { w:'football', zh:'足球' }, { w:'basketball', zh:'篮球' }, { w:'swimming', zh:'游泳' }, { w:'running', zh:'跑步' },
    { w:'happy', zh:'开心的' }, { w:'sad', zh:'悲伤的' }, { w:'tired', zh:'疲倦的' }, { w:'hungry', zh:'饥饿的' },
    { w:'thirsty', zh:'口渴的' }, { w:'clean', zh:'干净的' }, { w:'dirty', zh:'脏的' }, { w:'quiet', zh:'安静的' },
    { w:'loud', zh:'吵闹的' }, { w:'strong', zh:'强壮的' }, { w:'slow', zh:'慢的' }, { w:'fast', zh:'快的' },
    { w:'expensive', zh:'昂贵的' }, { w:'cheap', zh:'便宜的' }, { w:'delicious', zh:'美味的' }, { w:'beautiful', zh:'美丽的' },
    { w:'interesting', zh:'有趣的' }, { w:'boring', zh:'无聊的' }, { w:'easy', zh:'容易的' }, { w:'difficult', zh:'困难的' },
    { w:'bicycle', zh:'自行车' }, { w:'subway', zh:'地铁' }, { w:'taxi', zh:'出租车' }, { w:'ship', zh:'轮船' },
    { w:'money', zh:'钱' }, { w:'phone', zh:'电话' }, { w:'computer', zh:'电脑' }, { w:'photo', zh:'照片' },
    { w:'present', zh:'礼物' }, { w:'trip', zh:'旅行' }, { w:'dream', zh:'梦想' },
  ],
  senior: [
    { w:'ability', zh:'能力' }, { w:'advantage', zh:'优势' }, { w:'attitude', zh:'态度' }, { w:'benefit', zh:'好处' },
    { w:'challenge', zh:'挑战' }, { w:'choice', zh:'选择' }, { w:'concept', zh:'概念' }, { w:'confidence', zh:'自信' },
    { w:'culture', zh:'文化' }, { w:'decision', zh:'决定' }, { w:'effect', zh:'影响' }, { w:'effort', zh:'努力' },
    { w:'environment', zh:'环境' }, { w:'experience', zh:'经验' }, { w:'feature', zh:'特征' }, { w:'goal', zh:'目标' },
    { w:'government', zh:'政府' }, { w:'habit', zh:'习惯' }, { w:'influence', zh:'影响' }, { w:'knowledge', zh:'知识' },
    { w:'opportunity', zh:'机会' }, { w:'progress', zh:'进步' }, { w:'purpose', zh:'目的' }, { w:'resource', zh:'资源' },
    { w:'society', zh:'社会' }, { w:'strategy', zh:'策略' }, { w:'success', zh:'成功' }, { w:'technology', zh:'技术' },
    { w:'tradition', zh:'传统' },
    { w:'ancient', zh:'古代的' }, { w:'common', zh:'普通的' }, { w:'confident', zh:'自信的' }, { w:'curious', zh:'好奇的' },
    { w:'dangerous', zh:'危险的' }, { w:'efficient', zh:'高效的' }, { w:'essential', zh:'必要的' }, { w:'familiar', zh:'熟悉的' },
    { w:'famous', zh:'著名的' }, { w:'frequent', zh:'频繁的' }, { w:'generous', zh:'慷慨的' }, { w:'gradual', zh:'逐渐的' },
    { w:'independent', zh:'独立的' }, { w:'necessary', zh:'必要的' }, { w:'obvious', zh:'明显的' }, { w:'patient', zh:'耐心的' },
    { w:'precious', zh:'珍贵的' }, { w:'remarkable', zh:'显著的' }, { w:'reliable', zh:'可靠的' }, { w:'serious', zh:'严肃的' },
    { w:'significant', zh:'重要的' }, { w:'similar', zh:'相似的' }, { w:'successful', zh:'成功的' }, { w:'traditional', zh:'传统的' },
    { w:'valuable', zh:'宝贵的' }, { w:'various', zh:'各种各样的' },
    { w:'accept', zh:'接受' }, { w:'achieve', zh:'达成' }, { w:'compare', zh:'比较' }, { w:'complain', zh:'抱怨' },
    { w:'confirm', zh:'确认' }, { w:'consider', zh:'考虑' }, { w:'decide', zh:'决定' }, { w:'describe', zh:'描述' },
    { w:'develop', zh:'发展' }, { w:'discover', zh:'发现' }, { w:'encourage', zh:'鼓励' }, { w:'expect', zh:'期待' },
    { w:'explain', zh:'解释' }, { w:'ignore', zh:'忽视' }, { w:'imagine', zh:'想象' }, { w:'improve', zh:'改善' },
    { w:'mention', zh:'提到' }, { w:'organize', zh:'组织' }, { w:'prefer', zh:'更喜欢' }, { w:'prepare', zh:'准备' },
    { w:'prevent', zh:'阻止' }, { w:'realize', zh:'意识到' }, { w:'reduce', zh:'减少' }, { w:'remind', zh:'提醒' },
    { w:'suggest', zh:'建议' }, { w:'support', zh:'支持' },
  ],
  cet: [
    { w:'analysis', zh:'分析' }, { w:'approach', zh:'方法' }, { w:'argument', zh:'论点' }, { w:'assumption', zh:'假设' },
    { w:'behavior', zh:'行为' }, { w:'campaign', zh:'运动' }, { w:'category', zh:'类别' }, { w:'circumstance', zh:'环境' },
    { w:'commitment', zh:'承诺' }, { w:'community', zh:'社区' }, { w:'component', zh:'组成部分' }, { w:'consequence', zh:'结果' },
    { w:'controversy', zh:'争议' }, { w:'criterion', zh:'标准' }, { w:'data', zh:'数据' }, { w:'demand', zh:'需求' },
    { w:'economy', zh:'经济' }, { w:'element', zh:'要素' }, { w:'evidence', zh:'证据' }, { w:'factor', zh:'因素' },
    { w:'framework', zh:'框架' }, { w:'income', zh:'收入' }, { w:'insight', zh:'洞察' }, { w:'institution', zh:'机构' },
    { w:'investment', zh:'投资' }, { w:'issue', zh:'议题' }, { w:'media', zh:'媒体' }, { w:'motivation', zh:'动力' },
    { w:'objective', zh:'目标' }, { w:'outcome', zh:'结果' }, { w:'perspective', zh:'视角' }, { w:'policy', zh:'政策' },
    { w:'principle', zh:'原则' }, { w:'procedure', zh:'程序' }, { w:'profit', zh:'利润' }, { w:'rate', zh:'比率' },
    { w:'region', zh:'地区' }, { w:'regulation', zh:'规定' }, { w:'revenue', zh:'收入' }, { w:'trend', zh:'趋势' },
    { w:'accurate', zh:'准确的' }, { w:'adequate', zh:'充足的' }, { w:'appropriate', zh:'恰当的' }, { w:'available', zh:'可获得的' },
    { w:'consistent', zh:'一致的' }, { w:'crucial', zh:'关键的' }, { w:'distinct', zh:'不同的' }, { w:'domestic', zh:'国内的' },
    { w:'effective', zh:'有效的' }, { w:'enormous', zh:'巨大的' }, { w:'fundamental', zh:'根本的' }, { w:'immense', zh:'巨大的' },
    { w:'inevitable', zh:'不可避免的' }, { w:'innovative', zh:'创新的' }, { w:'intense', zh:'强烈的' }, { w:'legitimate', zh:'合法的' },
    { w:'massive', zh:'大规模的' }, { w:'potential', zh:'潜在的' }, { w:'prior', zh:'优先的' }, { w:'profound', zh:'深刻的' },
    { w:'prominent', zh:'杰出的' }, { w:'relevant', zh:'相关的' }, { w:'substantial', zh:'大量的' }, { w:'sufficient', zh:'足够的' },
    { w:'sustainable', zh:'可持续的' }, { w:'universal', zh:'普遍的' }, { w:'vital', zh:'至关重要的' },
    { w:'acquire', zh:'获得' }, { w:'advocate', zh:'提倡' }, { w:'assess', zh:'评估' }, { w:'assume', zh:'假定' },
    { w:'attempt', zh:'尝试' }, { w:'compensate', zh:'补偿' }, { w:'concentrate', zh:'集中' }, { w:'demonstrate', zh:'证明' },
    { w:'distribute', zh:'分配' }, { w:'emphasize', zh:'强调' }, { w:'establish', zh:'建立' }, { w:'evaluate', zh:'评估' },
    { w:'facilitate', zh:'促进' }, { w:'generate', zh:'产生' }, { w:'identify', zh:'识别' }, { w:'integrate', zh:'整合' },
    { w:'investigate', zh:'调查' }, { w:'justify', zh:'证明…正当' }, { w:'maintain', zh:'维持' }, { w:'negotiate', zh:'谈判' },
    { w:'obtain', zh:'获得' }, { w:'promote', zh:'促进' }, { w:'restrict', zh:'限制' }, { w:'retain', zh:'保留' },
    { w:'transform', zh:'转变' }, { w:'transmit', zh:'传输' },
  ],
};

/* ================= 内置课标词书（js/dicts/ 按需加载） ================= */
const DICT_CATALOG = [
  { id:'primary', name:'小学核心词汇', group:'义务教育课标', desc:'小学阶段必会基础词', file:'js/dicts/primary.js' },
  { id:'junior', name:'初中词汇', group:'义务教育课标', desc:'中考考纲词汇（约 1400 词）', file:'js/dicts/junior.js' },
  { id:'gaokao', name:'高考核心词汇', group:'高中与大学考试', desc:'高考英语考纲词汇（约 2300 词）', file:'js/dicts/gaokao.js' },
  { id:'cet4', name:'大学英语四级', group:'高中与大学考试', desc:'CET-4 核心词（约 3700 词）', file:'js/dicts/cet4.js' },
  { id:'cet6', name:'大学英语六级', group:'高中与大学考试', desc:'CET-6 核心词（约 2300 词）', file:'js/dicts/cet6.js' },
  { id:'kaoyan', name:'考研英语', group:'高中与大学考试', desc:'考研大纲词汇（约 4500 词）', file:'js/dicts/kaoyan.js' },
  { id:'tem4', name:'专业四级', group:'专业与国际考试', desc:'英语专业四级 TEM-4', file:'js/dicts/tem4.js' },
  { id:'tem8', name:'专业八级', group:'专业与国际考试', desc:'英语专业八级 TEM-8', file:'js/dicts/tem8.js' },
  { id:'ielts', name:'雅思词汇', group:'专业与国际考试', desc:'IELTS 学术类核心词', file:'js/dicts/ielts.js' },
  { id:'toefl', name:'托福词汇', group:'专业与国际考试', desc:'TOEFL 核心词（约 9000 词）', file:'js/dicts/toefl.js' },
];
const dictMem = {};                        // 已加载词书的内存缓存
const dictStatsKey = (id, w) => `dict|${id}|${w}`;

/* 按需加载词书：本地 <script> 注入，file:// 与 https:// 下均可用 */
function loadDict(id) {
  return new Promise((res, rej) => {
    if (dictMem[id]) return res(dictMem[id]);
    const item = DICT_CATALOG.find(d => d.id === id);
    if (!item) return rej(new Error('未知词书'));
    const s = document.createElement('script');
    s.src = item.file;
    s.onload = () => {
      const d = (window.ECHO_DICT_DATA || {})[id];
      if (!d || !Array.isArray(d.words) || !d.words.length) {
        return rej(new Error('词书数据缺失或为空'));
      }
      dictMem[id] = d;
      res(d);
    };
    s.onerror = () => rej(new Error('词书文件加载失败（' + item.file + '）'));
    document.head.appendChild(s);
  });
}

/* 单词 → 阶段索引（内置样本用） */
const WORD_LEVEL = {};
for (const lv of VOCAB_LEVELS) VOCAB[lv.id].forEach(x => { WORD_LEVEL[x.w] = lv.id; });
const vocabAll = () => VOCAB_LEVELS.flatMap(lv => VOCAB[lv.id]);

/* 该模块的进度数据（自动建仓） */
function vocabStats() {
  if (!S.modules.vocab) S.modules.vocab = { stats: {} };
  return S.modules.vocab.stats;
}

/* 注册到模块中心 */
EchoRegistry.registerModule({
  id: 'vocab',
  name: '词汇',
  mainView: 'vocab',
  summary() {
    const st = vocabStats();
    const total = Object.values(st).reduce((s, x) => s + x.a, 0);
    const correct = Object.values(st).reduce((s, x) => s + x.c, 0);
    const perLevel = VOCAB_LEVELS.map(lv => {
      const words = VOCAB[lv.id].filter(x => st[x.w]);
      if (!words.length) return null;
      return `${lv.name} ${words.length}/${VOCAB[lv.id].length}`;
    }).filter(Boolean);
    const dictLines = DICT_CATALOG.map(d => {
      const words = (dictMem[d.id] || { words: [] }).words.filter(x => st[dictStatsKey(d.id, x.w)]);
      if (!words.length || !dictMem[d.id]) return null;
      return `${d.name} ${words.length}/${dictMem[d.id].words.length}`;
    }).filter(Boolean);
    const parts = [...perLevel, ...dictLines].join(' · ');
    return {
      total, correct,
      line: `${parts || '未开始'} · 累计 ${total} 题 · 正确率 ${total ? Math.round(100 * correct / total) + '%' : '—'}`,
    };
  },
});
EchoRegistry.registerView({ id: 'vocab', label: '词汇练习', icon: '📖', module: 'vocab', render: renderVocab });

/* ---------- 视图 ---------- */
let vMode = 'learn';                      // learn = 学单词卡片 / quiz = 做题练习
let vq = null, vType = 'listen', vLevel = 'all', vqCount = 0, vCorrect = 0, vLocked = false, vDictReady = {};
let vLearn = { idx: 0, order: null, shuffle: false };

function isDictMode() { return vLevel.startsWith('dict:'); }
function vocabPool() {
  if (isDictMode()) {
    const id = vLevel.slice(5);
    return (dictMem[id] || { words: [] }).words;
  }
  return vLevel === 'all' ? vocabAll() : (VOCAB[vLevel] || vocabAll());
}
function vocabStatId(x) {
  return isDictMode() ? dictStatsKey(vLevel.slice(5), x.w) : x.w;
}
function vocabCurName() {
  if (isDictMode()) {
    const d = DICT_CATALOG.find(x => x.id === vLevel.slice(5));
    return d ? d.name : '';
  }
  return (VOCAB_LEVELS.find(l => l.id === vLevel) || {}).name || '';
}
function learnedMap() {
  if (!S.modules.vocab) S.modules.vocab = { stats: {} };
  if (!S.modules.vocab.learned) S.modules.vocab.learned = {};
  return S.modules.vocab.learned;
}
function isLearned(x) { return !!learnedMap()[vocabStatId(x)]; }
function toggleLearned(x) {
  const m = learnedMap();
  const k = vocabStatId(x);
  if (m[k]) delete m[k]; else m[k] = 1;
  save();
}
function learnedCount(pool) {
  const m = learnedMap();
  return pool.filter(x => m[vocabStatId(x)]).length;
}
function nextVocabWord() {
  /* 弱词加权：错误率高的词更常出现 */
  const pool = vocabPool();
  const scored = pool.map(x => {
    const st = vocabStats()[vocabStatId(x)];
    if (!st || !st.a) return { x, w: 2.5 };
    const err = 1 - st.c / st.a;
    return { x, w: 1 + err * 4 };
  });
  const sum = scored.reduce((s, o) => s + o.w, 0);
  let r = Math.random() * sum;
  for (const o of scored) { r -= o.w; if (r <= 0) return o.x; }
  return pool[pool.length - 1];
}

function renderVocab() {
  const dictLabels = DICT_CATALOG.map(d =>
    `<option value="dict:${d.id}">${d.name}（内置）</option>`).join('');
  /* 词库中心按行业惯例分组展示 */
  const groups = [...new Set(DICT_CATALOG.map(d => d.group))];
  const dictPanel = groups.map(g => `
    <div style="margin-bottom:14px">
      <div style="font-size:13px;color:var(--muted);font-weight:700;margin-bottom:6px">${g}</div>
      ${DICT_CATALOG.filter(d => d.group === g).map(d => `
        <div class="mastery-row" style="border-bottom:none;padding:6px 0">
          <span class="name">${d.name}<br><span class="hint">${d.desc}</span></span>
          <span class="spacer"></span>
          <button class="chip-link" data-dictuse="${d.id}">开始练习</button>
        </div>`).join('')}
    </div>`).join('');
  $('#view-vocab').innerHTML = `
    <div class="row" style="margin-bottom:14px">
      <h2 class="sec-title">📖 词汇练习</h2>
      <div class="spacer"></div>
      <div class="subtabs">
        <button data-vmode="learn" class="${vMode === 'learn' ? 'active' : ''}">学单词</button>
        <button data-vmode="quiz" class="${vMode === 'quiz' ? 'active' : ''}">练题目</button>
      </div>
    </div>
    <div class="row" style="margin-bottom:14px">
      <label class="hint">词库：
        <select id="vLevelSel">
          <option value="all">阶段精选样本（321 词）</option>
          ${VOCAB_LEVELS.map(lv => `<option value="${lv.id}">${lv.name}阶段（${VOCAB[lv.id].length} 词）</option>`).join('')}
          ${dictLabels}
        </select>
      </label>
      <label class="hint" id="vTypeWrap" style="${vMode === 'quiz' ? '' : 'display:none'}">题型：
        <select id="vTypeSel">
          <option value="listen">听音选义（播放单词 → 选中文释义）</option>
          <option value="read">看义选词（中文 → 选单词）</option>
        </select>
      </label>
    </div>
    <p class="hint" style="margin-bottom:14px" id="vocabHint"></p>
    <div id="vocabBody"></div>
    <div class="panel" style="margin-top:16px">
      <h3 style="font-size:15px;margin:0 0 10px">📚 词库中心</h3>
      <p class="hint" style="margin-bottom:10px">按学习阶段与考试类型分组，全部内置、离线可用。数据来自开源项目 kajweb/dict（仅用于个人学习）。</p>
      ${dictPanel}
    </div>`;
  $('#vLevelSel').value = vLevel;
  $('#vLevelSel').onchange = e => {
    vLevel = e.target.value;
    vqCount = 0; vCorrect = 0;
    vLearn = { idx: 0, order: null, shuffle: vLearn.shuffle };
    nextVocab();
  };
  $$('#view-vocab .subtabs [data-vmode]').forEach(b => b.onclick = () => {
    vMode = b.dataset.vmode;
    renderVocab();
  });
  $$('#view-vocab [data-dictuse]').forEach(b => b.onclick = () => {
    vLevel = 'dict:' + b.dataset.dictuse;
    vqCount = 0; vCorrect = 0;
    vLearn = { idx: 0, order: null, shuffle: vLearn.shuffle };
    $('#vLevelSel').value = vLevel;
    nextVocab();
  });
  nextVocab();
}

function renderVocabHint() {
  const h = $('#vocabHint');
  if (h) h.textContent = vMode === 'learn'
    ? '💡 单词卡片：点击卡片听发音，结合释义记忆，已掌握的做好标记。空格听发音 · ←/→ 翻页'
    : '💡 做题巩固：真实词书已内置，离线可用。拿不准的词会更频繁出现。快捷键：空格重听 · 1-4 作答 · 回车下一题';
}

function nextVocab() {
  renderVocabHint();
  if (vMode === 'learn') return renderVocabLearn();
  return renderVocabQuiz();
}

/* ---------- 学单词（卡片浏览） ---------- */
function learnOrder() {
  if (!vLearn.order || !vLearn.order.length) {
    vLearn.order = vLearn.shuffle ? shuffle(vocabPool()) : [...vocabPool()];
    vLearn.idx = 0;
  }
  return vLearn.order;
}
function renderVocabLearn() {
  const body = $('#vocabBody');
  if (isDictMode() && !dictMem[vLevel.slice(5)]) {
    const id = vLevel.slice(5);
    const d = DICT_CATALOG.find(x => x.id === id);
    body.innerHTML = `<div class="quiz-card panel"><p class="hint">正在加载「${d ? d.name : id}」…</p></div>`;
    loadDict(id).then(() => { vLearn.order = null; renderVocabLearn(); })
      .catch(err => { body.innerHTML = `<div class="quiz-card panel"><p class="hint">加载失败：${err.message}</p></div>`; });
    return;
  }
  const order = learnOrder();
  if (!order.length) {
    body.innerHTML = `<div class="quiz-card panel"><p class="hint">该词库暂无可用词汇，请切换其他词库。</p></div>`;
    return;
  }
  if (vLearn.idx >= order.length) vLearn.idx = 0;
  const x = order[vLearn.idx];
  const learned = isLearned(x);
  const done = learnedCount(order);
  body.innerHTML = `
    <div class="panel">
      <div class="row" style="margin-bottom:10px">
        <span class="hint">${vocabCurName()} · 第 ${vLearn.idx + 1} / ${order.length} 词</span>
        <div class="spacer"></div>
        <span class="hint">已掌握 ${done} 词</span>
      </div>
      <div class="progress-bar"><i style="width:${Math.round(100 * done / order.length)}%"></i></div>
      <div class="learn-card" id="learnCard" title="点击卡片听发音">
        <div class="v-word">${x.w}</div>
        <div class="v-zh">${x.zh}</div>
        <div class="hint" style="margin-top:10px">👆 点击卡片听发音</div>
      </div>
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn" id="lPlay">🔊 发音</button>
        <button class="btn sec" id="lSlow">🐢 慢速</button>
        <button class="btn sec" id="lShuffle">🔀 随机顺序</button>
      </div>
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn sec" id="lPrev">← 上一个</button>
        <button class="btn" id="lNext">下一个 →</button>
      </div>
      <div class="row" style="justify-content:center;margin-top:12px">
        <button class="btn ${learned ? 'no' : 'ok'}" id="lMark">${learned ? '✓ 已掌握（点击取消）' : '标记为已掌握'}</button>
        <label class="hint" style="cursor:pointer"><input type="checkbox" id="lHide" ${vLearn.hideDone ? 'checked' : ''}> 只看未掌握</label>
      </div>
    </div>`;
  const speakCur = () => speak(x.w);
  $('#learnCard').onclick = speakCur;
  $('#lPlay').onclick = speakCur;
  $('#lSlow').onclick = speakSlow.bind(null, x.w);
  $('#lPrev').onclick = () => learnNav(-1);
  $('#lNext').onclick = () => learnNav(1);
  $('#lMark').onclick = () => { toggleLearned(x); renderVocabLearn(); };
  $('#lShuffle').onclick = () => { vLearn.shuffle = !vLearn.shuffle; vLearn.order = null; vLearn.idx = 0; renderVocabLearn(); };
  const hide = $('#lHide');
  if (hide) hide.onchange = e => {
    vLearn.hideDone = e.target.checked;
    if (vLearn.hideDone) {
      vLearn.order = order.filter(w => !isLearned(w));
      vLearn.idx = 0;
    } else {
      vLearn.order = null;
    }
    renderVocabLearn();
  };
  if (DB.settings.autoPlay) speak(x.w);
}
function learnNav(delta) {
  const order = learnOrder();
  if (!order.length) return;
  if (vLearn.hideDone) vLearn.order = order.filter(w => !isLearned(w));
  const pool = vLearn.hideDone ? vLearn.order : order;
  if (!pool.length) return;
  vLearn.idx = (vLearn.idx + delta + pool.length) % pool.length;
  if (vLearn.hideDone) {
    // 只看未掌握模式下重新渲染
  }
  renderVocabLearn();
}
function learnSpeak() {
  const order = learnOrder();
  const x = order[vLearn.idx];
  if (x) speak(x.w);
}

/* ---------- 做题练习 ---------- */
function renderVocabQuiz() {
  const area = $('#vocabBody');
  if (!area) return;
  /* 词书模式：先按需加载 */
  if (isDictMode() && !dictMem[vLevel.slice(5)]) {
    const id = vLevel.slice(5);
    const d = DICT_CATALOG.find(x => x.id === id);
    area.innerHTML = `<div class="quiz-card panel"><p class="hint" id="vLoading">正在加载「${d ? d.name : id}」…</p></div>`;
    loadDict(id).then(() => { if ($('#vocabBody')) renderVocabQuiz(); })
      .catch(err => {
        const a = $('#vocabBody');
        if (a) a.innerHTML = `<div class="quiz-card panel"><p class="hint">加载失败：${err.message}</p></div>`;
      });
    return;
  }
  const target = nextVocabWord();
  if (!target) {
    area.innerHTML = `<div class="quiz-card panel"><p class="hint">该词库暂无可用词汇，请切换其他词库。</p></div>`;
    return;
  }
  const distract = shuffle(vocabAll().filter(x => x.w !== target.w && x.zh !== target.zh)).slice(0, 3);
  const options = shuffle([target, ...distract]);
  const answer = options.indexOf(target);
  vq = { target, options, answer };
  vLocked = false;
  vqCount++;

  const st = vocabStats()[vocabStatId(target)];
  const lvName = vocabCurName();
  const prompt = vType === 'listen'
    ? `<p class="hint" style="margin-top:8px">仔细听，你听到的单词是什么意思？</p>`
    : `<div class="big-word">${target.zh}</div><p class="hint">对应的英文单词是？</p>`;
  area.innerHTML = `
    <div class="quiz-card panel">
      <div class="q-meta"><span>第 ${vqCount} 题 · ${dailyText()}</span><span>本次正确 ${vCorrect}/${vqCount - 1 || 0}</span></div>
      ${prompt}
      <div class="opt-grid four">
        ${options.map((o, i) => `
          <button class="opt" data-i="${i}"><span class="key">快捷键 ${i + 1}</span>${vType === 'listen' ? o.zh : o.w}</button>`).join('')}
      </div>
      <div class="row" style="justify-content:center;margin-top:16px">
        <button class="btn sec" id="vPlay">🔊 听发音</button>
        <button class="btn sec" id="vSlow">🐢 慢速</button>
      </div>
      <div class="feedback" id="vFb" aria-live="polite"></div>
      <p class="hint">${lvName} · ${st ? `练过 ${st.a} 次 · 正确 ${Math.round(100 * st.c / st.a)}%` : '首次出现'}</p>
      <button class="btn big hidden" id="vNext" style="margin-top:10px">下一题 →</button>
    </div>`;
  area.querySelectorAll('.opt').forEach(b => b.onclick = () => answerVocab(+b.dataset.i));
  $('#vPlay').onclick = () => speak(vq.target.w);
  $('#vSlow').onclick = speakSlow.bind(null, vq.target.w);
  $('#vNext').onclick = renderVocabQuiz;
  if (vType === 'listen' && DB.settings.autoPlay) speak(vq.target.w);
}

function answerVocab(i) {
  if (!vq || vLocked) return;
  if (i < 0 || i >= vq.options.length) return;
  vLocked = true;
  const ok = i === vq.answer;
  record(vocabStats(), vocabStatId(vq.target), ok);
  if (ok) vCorrect++;
  $$('#vocabBody .opt').forEach((b, idx) => {
    if (idx === vq.answer) b.classList.add('correct');
    else if (idx === i && !ok) b.classList.add('wrong');
    b.disabled = true;
  });
  const fb = $('#vFb');
  fb.className = 'feedback ' + (ok ? 'good' : 'badc');
  fb.textContent = ok ? '✅ 正确。' : `❌ 正确答案：「${vq.target.w}」（${vq.target.zh}）。`;
  speak(vq.target.w);
  $('#vNext').classList.remove('hidden');
  $('#vNext').focus();
}
