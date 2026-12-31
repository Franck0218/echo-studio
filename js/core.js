/* =====================================================================
 * Echo Studio · 模块注册中心（架构内核）
 * 任何新学习模块（词汇/语法/口语…）只需：
 *   1. EchoRegistry.registerView({ id, label, module, render })  → 自动生成页签与页面
 *   2. EchoRegistry.registerModule({ id, name, mainView, summary }) → 自动汇入"我的进度"
 *   3. 进度数据存放在 档案.modules[模块id]，与其他模块互不影响
 * 共享设施（语音、SRS、打卡、每日目标、导入导出）自动继承，见 js/app.js
 * ===================================================================== */
'use strict';

window.EchoRegistry = {
  views: [],
  modules: [],
  registerView(v) {
    if (this.views.some(x => x.id === v.id)) return;
    this.views.push(v);
  },
  registerModule(m) {
    if (this.modules.some(x => x.id === m.id)) return;
    this.modules.push(m);
  },
};
