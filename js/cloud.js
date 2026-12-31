/* =====================================================================
 * Echo Studio · 可选云同步模块（技术研发组）
 * 基于 Supabase（REST API 直连，无 SDK 依赖）：
 *   - 认证：邮箱注册 / 登录（Supabase Auth）
 *   - 存储：progress 表（user_id 主键 + payload JSONB）
 *   - 策略：手动上传 / 手动恢复 / 可选自动同步（防抖上传当前档案）
 * 未配置时本模块完全静默，应用以纯离线模式运行。
 * 配置方法见 docs/CLOUD_SETUP.md
 * ===================================================================== */
'use strict';

const CloudSync = (() => {
  const CFG_KEY = 'echo_cloud_cfg';
  const TOK_KEY = 'echo_cloud_tok';
  let token = null, userId = null, timer = null;

  function cfg() {
    try { return JSON.parse(localStorage.getItem(CFG_KEY) || 'null'); } catch { return null; }
  }
  function saveCfg(c) { localStorage.setItem(CFG_KEY, JSON.stringify(c)); }

  function rest(path, opts = {}) {
    const c = cfg();
    if (!c || !c.url || !c.key) throw new Error('未配置云端服务');
    const headers = Object.assign({ apikey: c.key, 'Content-Type': 'application/json' }, opts.headers || {});
    if (token) headers['Authorization'] = 'Bearer ' + token;
    return fetch(c.url + path, { ...opts, headers }).then(async r => {
      const t = await r.text();
      let j = null;
      try { j = t ? JSON.parse(t) : null; } catch {}
      if (!r.ok) throw new Error((j && (j.msg || j.message || j.error_description)) || ('HTTP ' + r.status));
      return j;
    });
  }

  async function signUp(email, pwd) {
    const j = await rest('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password: pwd }) });
    if (j && j.access_token) {
      token = j.access_token; userId = j.user.id;
      localStorage.setItem(TOK_KEY, JSON.stringify({ token, userId }));
    }
    return j;
  }
  async function signIn(email, pwd) {
    const j = await rest('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password: pwd }) });
    token = j.access_token; userId = j.user.id;
    localStorage.setItem(TOK_KEY, JSON.stringify({ token, userId }));
    return j;
  }
  function restore() {
    try {
      const t = JSON.parse(localStorage.getItem(TOK_KEY) || 'null');
      if (t) { token = t.token; userId = t.userId; }
    } catch {}
  }
  function isAuthed() { return !!(token && userId); }
  function signOut() { token = userId = null; localStorage.removeItem(TOK_KEY); }

  /* 上传当前档案（覆盖云端） */
  async function push() {
    if (!isAuthed()) throw new Error('未登录');
    const payload = { name: DB.active, data: S, updatedAt: new Date().toISOString() };
    await rest('/rest/v1/progress', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ user_id: userId, payload }),
    });
  }

  /* 拉取云端档案 */
  async function pull() {
    if (!isAuthed()) throw new Error('未登录');
    const rows = await rest('/rest/v1/progress?user_id=eq.' + userId + '&select=payload');
    return rows && rows[0] && rows[0].payload ? rows[0].payload : null;
  }

  /* 自动同步：答题后防抖上传（由 app.save() 调用） */
  function schedulePush() {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => { push().catch(() => {}); }, 4000);
  }

  restore();
  return { cfg, saveCfg, signUp, signIn, signOut, restore, isAuthed, push, pull, schedulePush };
})();
window.CloudSync = CloudSync;
