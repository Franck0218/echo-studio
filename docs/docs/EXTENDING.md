# 扩展开发指南（给未来的模块开发者）

Echo Studio 采用**插件式模块架构**：核心只提供共享设施，所有学习内容都是可插拔模块。新增"语法""口语"等模块时，核心代码无需改动。

## 架构总览

```
js/core.js    模块注册中心（EchoRegistry）
js/app.js     核心引擎（共享设施 + 音标精练模块）
js/data.js    音标模块数据      js/tips.js   学习方法数据
js/vocab.js   词汇模块（扩展示例）
js/cloud.js   可选云同步
index.html    壳（页签/页面由注册中心自动生成）
```

## 共享设施（新模块免费继承）

| 设施 | 说明 |
|---|---|
| `speak(text)` / `speakSlow(text)` | 语音合成（自动应用音色/口音/语速设置） |
| `playAB(w1, w2)` | A/B 对比听（两段音频连播） |
| `startFollow(onResult, onFail)` | 麦克风语音识别 + 录音回放（跟读类模块直接用） |
| `record(map, id, ok)` | 记一次作答：自动计入档案、每日目标、连续练习、云端自动同步 |
| `pickWeighted(list, map)` | SRS v2 加权抽题（错误率 + 遗忘时间） |
| `shuffle / lev / toast / dailyText` | 工具函数 |
| `switchView(id)` | 页面跳转 |
| 导入导出 / 多档案 / 云同步 | 对模块数据透明，无需关心 |

## 新增一个模块的三步

### 第 1 步：准备数据文件

```js
/* js/grammar.js */
const GRAMMAR_POINTS = [ { id:'g1', title:'一般现在时', tip:'…' }, … ];
```

### 第 2 步：注册模块与视图

```js
EchoRegistry.registerModule({
  id: 'grammar',
  name: '语法',
  mainView: 'grammar',
  summary() {           // "我的进度"页自动汇总
    const st = S.modules.grammar?.stats || {};
    const total = Object.values(st).reduce((s,x)=>s+x.a,0);
    const correct = Object.values(st).reduce((s,x)=>s+x.c,0);
    return { total, correct, line: `累计 ${total} 题 · 正确率 ${total?Math.round(100*correct/total)+'%':'—'}` };
  },
});
EchoRegistry.registerView({
  id: 'grammar', label: '语法练习', module: 'grammar', render: renderGrammar,
});
```

### 第 3 步：实现视图并引入脚本

实现 `renderGrammar()`（用共享设施出题、调 `record()` 记进度），在 `index.html` 中 `<script src="js/grammar.js">`（放在 `core.js` 之后、`app.js` 之前）。

完成——页签自动出现，进度自动汇入"我的进度"，打卡/每日目标/导入导出/云同步自动生效。

## 进度数据结构（每个档案）

```js
{
  days: [...], daily: {...}, seen: true,
  modules: {
    phonetics: { stats: {}, phonStats: {}, history: [] },  // 音标模块
    vocab:     { stats: {} },                              // 词汇模块
    grammar:   { stats: {} },                              // 未来模块…
  }
}
```

各模块在自己命名空间下自由存取，互不影响。注意保持向后兼容：给模块数据加字段没问题，改已有字段含义前先写迁移逻辑。

## 设计约定

1. **模块间不互相 import**——需要共享的东西放到核心（app.js）或注册中心（core.js）
2. **出题逻辑与数据分离**——数据放模块自己的 data 文件，便于扩充词库/题库
3. **反馈文案克制**——见 PRD 的文案规范
4. **新题型优先复用 opt-grid/quiz-card 结构**，保证交互一致
5. 每次改动跑一遍 `docs/TEST_REPORT.m`� - 回下有这里到。
  ​ A shares  present. Clone down to A.share.result.end  
"}
