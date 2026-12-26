# Star cat · 浮动看板猫 starter

给你的静态网站加一只**会看着你的 Live2D 看板猫**：8 种猫咪品种可切换（黑猫 / 白猫 / 三花 / 橘猫 / 暹罗 / 英短蓝猫 / 狸花 / 布偶猫）、眼神跟随鼠标、单击喵+爱心、双击小鱼干+闭眼抬爪招手感谢、闲置会闭眼睡觉、悬停链接说台词、可关闭可重开。手机触屏完整可用。

![demo](https://img.shields.io/badge/依赖-零构建-orange) ![license](https://img.shields.io/badge/license-MIT-lightgrey)

本站实例：[hsh-personal-blog.pages.dev](https://hsh-personal-blog.pages.dev)（右下角那只就是）。

**在线演示（不用 clone，点开就能玩）：[hshspacex.github.io/starcat-starter](https://hshspacex.github.io/starcat-starter/)**

## 3 分钟接入

1. **拷贝两个目录**：把本仓库的 `js/` 和 `vendor/` 原样拷进你的网站根目录（两者必须同级，cat.js 按相对路径找 `vendor/l2dwidget/runner.html`）。
2. **每个页面加一行**（放在 `</body>` 前）：

   ```html
   <script src="js/cat.js?v=1" defer></script>
   ```

3. 完事。本地预览：仓库根目录跑 `python3 -m http.server 8000`，开 `http://localhost:8000/`。

> 提示：`?v=1` 是缓存版本号，以后改了 cat.js 记得 bump（如 `?v=2`），否则访客可能吃旧缓存。

## 你会得到什么

| 交互 | 行为 |
|---|---|
| 移动鼠标 | 猫的眼神跟随（方向投影算法，无死区） |
| 悬停猫 | 猫左侧浮现「🐾 品种名」按钮，点击切换（8 种猫循环），选择记在 localStorage 跨页保持 |
| 单击猫 | 喵 + 飘爱心 |
| 双击猫 | 小鱼干 + 闭眼抬爪招手感谢（只抬一只爪子左右挥动，另一只不动） |
| 45 秒无操作 | 闭眼睡觉（闭眼 + 慢呼吸 + 变暗 + zzZ），动一下就醒 |
| 悬停页面链接 | 弹台词气泡（普通/站内/外链分风格） |
| 猫右上 × | 关闭（右下角 🐾 重开，状态持久化） |
| 触屏设备 | 不跟随鼠标，换猫按钮常显，点按/双击同样生效 |

## 目录结构

```
js/cat.js                    # 全部逻辑（14KB，零依赖）
vendor/l2dwidget/runner.html # iframe 引导页（拉起 widget 实例）
vendor/l2dwidget/lib/        # L2Dwidget 3.1.4（Cubism 2 运行时）
vendor/l2dwidget/model/hijiki/   # 黑猫（原版）
vendor/l2dwidget/model/tororo/   # 白猫（原版）
vendor/l2dwidget/model/calico/   # 三花（新增品种）
vendor/l2dwidget/model/orange/   # 橘猫（新增品种）
vendor/l2dwidget/model/siamese/  # 暹罗（新增品种）
vendor/l2dwidget/model/british/  # 英短蓝猫（新增品种）
vendor/l2dwidget/model/lihua/    # 狸花（新增品种）
vendor/l2dwidget/model/ragdoll/  # 布偶猫（长毛，新增品种）
preview/                     # 各品种运行时截图（由 L2Dwidget 实际渲染得到）
index.html                   # demo 页
```

## 品种模型（Live2D，可动）

在原有 hijiki（黑猫）/ tororo（白猫）之外，新增 6 个**可动的 Live2D Cubism 2 品种模型**：与看板猫共用同一套骨骼网格（`.moc`）与动作（`mtn/`），每个品种拥有独立绘制的贴图 `texture_00.webp`（1024×1024 WebP q90，约 135~200KB，全部 8 只猫的贴图体积都在这个区间）、模型描述 `xxx.model.json` 与 `xxx.pose.json`。放入页面后与黑猫白猫完全一致：会呼吸、眨眼、眼神跟随鼠标，单击/双击/睡觉等互动全部生效，可用「🐾」按钮循环切换。

**加载速度**：`cat.js` 一执行就会并行预热运行库与当前品种的 `.moc`/贴图/动作（与 iframe 启动链重叠，不额外阻塞），首屏渲染后约 3 秒起在空闲时逐个预取其余品种（约 0.9 秒一只，`saveData`/2G 网络下自动跳过），因此**首次出现更快、之后换猫几乎秒切**；全部贴图已压到约 135~200KB（WebP），原版 hijiki/tororo 贴图也做了同样处理。

| 目录 | 品种 | 特征 |
|---|---|---|
| `model/calico/` | 三花猫 Calico | 白底橘/黑斑块，左眼蓝、右眼琥珀异瞳，尾巴橘黑相间 |
| `model/orange/` | 橘猫 Orange Tabby | 暖橘虎斑，额头 M 纹 + 胸腹/四肢/尾巴环纹，奶油色嘴套与肚皮，琥珀金眼 |
| `model/siamese/` | 暹罗猫 Siamese | 奶油色身体 + 深棕重点色（面罩、耳、四肢、尾巴），宝石蓝眼 |
| `model/british/` | 英短蓝猫 British Shorthair | 均匀蓝灰短毛、圆脸，铜橙色眼睛，浅色嘴套 |
| `model/lihua/` | 狸花猫 Li Hua | 棕褐底深色鱼骨虎斑（额头 M、颊纹、胸带、腿环、尾环），黄绿眼、砖红鼻 |
| `model/ragdoll/` | 布偶猫 Ragdoll（长毛） | 奶白长毛 + 蓬松大围兜，蓝灰重点色双耳与蓬松长尾，蓝灰眼周面罩 + 白色倒 V 开脸，天蓝眼、粉鼻 |

| 三花 | 橘猫 | 暹罗 |
|---|---|---|
| ![三花](preview/calico.jpg) | ![橘猫](preview/orange.jpg) | ![暹罗](preview/siamese.jpg) |
| **英短蓝猫** | **狸花** | **布偶猫** |
| ![英短蓝猫](preview/british.jpg) | ![狸花](preview/lihua.jpg) | ![布偶猫](preview/ragdoll.jpg) |

> 预览图均为 L2Dwidget 3.1.4 实际运行时的页面截图。新模型纹理由原模型贴图重绘/生成而来（骨架与 UV 布局沿用原版，毛色与花纹为各品种重新绘制/生成，其中布偶猫为 AI 生成的长毛蓝双贴图并做了 UV 对齐与眼睑融合处理）——因此视觉上与原版看板猫是同一只猫的不同品种配色，而不是重新绑定的新骨架。

## 自定义

**换猫 / 加猫**——编辑 `js/cat.js` 顶部：

```js
var MODELS = [
  { name: '黑猫', model: 'hijiki/hijiki.model.json' },
  { name: '白猫', model: 'tororo/tororo.model.json' },
  { name: '三花', model: 'calico/calico.model.json' },
  { name: '橘猫', model: 'orange/orange.model.json' },
  { name: '暹罗', model: 'siamese/siamese.model.json' },
  { name: '英短蓝猫', model: 'british/british.model.json' },
  { name: '狸花', model: 'lihua/lihua.model.json' },
  { name: '布偶猫', model: 'ragdoll/ragdoll.model.json' },
];
```

`model` 是相对 `vendor/l2dwidget/model/` 的路径。任何 **Cubism 2** 模型（`.moc` + `.model.json` 引用的 pose/texture/motion 结构）放进 `model/你的目录/` 后加一行即可。给猫改名/改介绍语——打开 `js/cat.js`，改第 18-19 行：

```js
var NAME = 'Star cat';                        // 猫的名字
var INTRO = '一只幻想居住在SpaceX的喵';        // 介绍语（悬停/无障碍标签用）
```

按钮上显示的品种名（黑猫/白猫/三花/橘猫/暹罗/英短蓝猫/狸花/布偶猫）在更上面的 `MODELS` 数组的 `name` 字段，一并可改。

**消息通知**——cat.js 预留了钩子位（搜「消息通知钩子」），轮询你自己的未读数接口，有未读时在猫上方弹气泡即可。

**调试**——任意页面 URL 加 `?catdebug=1`：忽略关闭状态、左上角显示挂载徽章与坐标状态。

## 架构（为什么是 iframe）

猫跑在独立 iframe 里（`runner.html`），父页 `cat.js` 只做交互编排，两边用 `postMessage` 通信：

- **单例引擎**：L2Dwidget 一个页面只能 init 一次、不可重挂；iframe 让 widget 实例与你的页面解耦，路由跳转、DOM 重渲染都不影响猫；
- **指针穿透**：iframe 设 `pointer-events:none`，猫不挡你页面任何点击；
- **自愈**：MutationObserver + 3 秒巡检，猫被脚本或浏览器扩展干掉会自动重挂；
- **眼神跟随**：父页把鼠标位置发给 iframe，用「方向投影」（单位向量 ×4000px）算注视目标，避免中心/边缘死区。

## 技术选型小史

- ~~oneko 像素猫~~：太复古，画风不符；
- ~~BongoCat + l2d-widget 新版运行时（Cubism 6）~~：该运行时有 minify bug（上游 issue #102），猫静默加载失败；
- ✅ **L2Dwidget 3.1.4（Cubism 2）+ hijiki/tororo**：博客圈验证过的最稳组合，核心 26KB + 151KB，模型全静态自托管，零外部依赖、零构建。

## 模型出处与许可

本仓库分三部分，许可各不相同，使用前请分别留意。

### 1. 代码部分（MIT）

`js/cat.js`、`vendor/l2dwidget/runner.html`、`index.html`、README 等本仓库自行编写的代码采用 **MIT** 许可，可自由使用、修改、再分发。

### 2. L2Dwidget 运行时（MIT）

`vendor/l2dwidget/lib/` 下的 L2Dwidget 3.1.4 来自 xiazeyu 的 [live2d-widget](https://github.com/xiazeyu/live2d-widget) 项目，**MIT** 许可，已内置无需另行下载。

### 3. hijiki / tororo 模型（⚠️ GPL-2.0，请谨慎再分发）

两只猫模型来自社区合集 [xiazeyu/live2d-widget-models](https://github.com/xiazeyu/live2d-widget-models)，以 npm 包形式分发：

- `live2d-widget-model-hijiki`（黑猫）
- `live2d-widget-model-tororo`（白猫）

> 二者其实是**同一基础模型的两种配色**（部件结构完全一致，仅毛色与瞳色不同）。

> 新增的 6 个品种模型（`calico/` `orange/` `siamese/` `british/` `lihua/` `ragdoll/`）是在 tororo 贴图基础上重绘/生成的衍生配色，骨架 `.moc`、动作 `.mtn` 与 pose 均沿用原模型，**同样受 GPL-2.0 约束**，再分发时请一并遵守上述要求。

**关键点：这两个 npm 包声明的许可证是 GPL-2.0**（`author` 字段为空，合集仓库未逐个标注原始画师）。这意味着：

- 模型本身的版权归各原始创作者所有，合集方只是打包分发；
- GPL-2.0 具有传染性——**当你再分发模型文件时**（比如把本仓库公开、或随你的项目一起发布），需遵循 GPL-2.0：保留原有许可声明、随附许可文本、且不得对模型附加额外限制；
- 这与本仓库代码的 MIT 许可**冲突并存**：代码可按 MIT 用，但 `vendor/l2dwidget/model/` 里的模型文件受 GPL-2.0 约束。

**实践建议：**

- 个人博客展示、学习用途：一般无实际风险，正常使用即可；
- **公开仓库再分发 / 商用**：GPL-2.0 的合规成本较高。若想彻底规避，建议把模型换成 [Live2D 官网](https://www.live2d.com/) 提供的、明确标注可自由使用的官方示例模型（如 Hiyori Proximity 等免费样板），或自行委托画师定制；
- 无论哪种用途，都建议在作品里保留模型来源署名。

## 常见问题

- **猫不出现？** 检查 `js/cat.js` 与 `vendor/` 是否同级；F12 看 runner.html 是否 404；URL 加 `?catdebug=1` 看徽章。
- **想懒加载省流量？** 模型约 1.3MB。可把脚本放进 `requestIdleCallback` 或首次点击后再注入，cat.js 本身零依赖随时可挂。
- **会拖慢页面吗？** 不会阻塞渲染（`defer` + iframe 隔离），首屏多两个小脚本请求。
