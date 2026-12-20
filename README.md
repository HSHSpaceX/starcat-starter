# Star cat · 浮动看板猫 starter

给你的静态网站加一只**会看着你的 Live2D 看板猫**：黑猫/白猫可切换、眼神跟随鼠标、单击喵+爱心、双击小鱼干+打滚、闲置会睡觉、悬停链接说台词、可关闭可重开。手机触屏完整可用。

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
| 悬停猫 | 猫左侧浮现「🐾 黑猫/白猫」按钮，点击切换，选择记在 localStorage 跨页保持 |
| 单击猫 | 喵 + 飘爱心 |
| 双击猫 | 小鱼干 + 360° 打滚 |
| 45 秒无操作 | 睡觉（变暗 + zzZ），动一下就醒 |
| 悬停页面链接 | 弹台词气泡（普通/站内/外链分风格） |
| 猫右上 × | 关闭（右下角 🐾 重开，状态持久化） |
| 触屏设备 | 不跟随鼠标，换猫按钮常显，点按/双击同样生效 |

## 目录结构

```
js/cat.js                    # 全部逻辑（14KB，零依赖）
vendor/l2dwidget/runner.html # iframe 引导页（拉起 widget 实例）
vendor/l2dwidget/lib/        # L2Dwidget 3.1.4（Cubism 2 运行时）
vendor/l2dwidget/model/hijiki/  # 黑猫
vendor/l2dwidget/model/tororo/  # 白猫
cats.html                    # 六种猫咪品种图鉴页
cats/                        # 图鉴插画（静态品种概念稿）
index.html                   # demo 页
```

## 品种图鉴

仓库另附一页 [品种图鉴](cats.html)，收录六种常见猫咪品种的插画（延续看板猫的柔和画风）：

| 文件 | 品种 | 特征 |
|---|---|---|
| `cats/calico.jpg` | 三花猫 Calico | 白底黑橘斑块，常为异瞳，多为母猫 |
| `cats/orange-tabby.jpg` | 橘猫 Orange Tabby | 橘色虎斑，额头 M 形纹，性格黏人 |
| `cats/siamese.jpg` | 暹罗猫 Siamese | 重点色短毛，蓝宝石蓝眼 |
| `cats/british-shorthair.jpg` | 英短蓝猫 British Shorthair | 蓝灰短毛，圆脸铜眼，敦实沉稳 |
| `cats/ragdoll.jpg` | 布偶猫 Ragdoll | 长毛重点色，蓝眼，体态松软 |
| `cats/li-hua.jpg` | 狸花猫 Li Hua | 本土棕褐虎斑，条纹清晰，机敏健壮 |

> 这些是**静态品种概念插画**，用于外观参考，并非可动的 Live2D 模型；页面右下角的看板猫仍由 `vendor/` 下的 hijiki / tororo 模型驱动。

## 自定义

**换猫 / 加猫**——编辑 `js/cat.js` 顶部：

```js
var MODELS = [
  { name: '黑猫', model: 'hijiki/hijiki.model.json' },
  { name: '白猫', model: 'tororo/tororo.model.json' },
];
```

`model` 是相对 `vendor/l2dwidget/model/` 的路径。任何 **Cubism 2** 模型（`.moc` + `.model3.json` 引用的 pose/texture/motion 结构）放进 `model/你的目录/` 后加一行即可。给猫改名/改介绍语——打开 `js/cat.js`，改第 18-19 行：

```js
var NAME = 'Star cat';                        // 猫的名字
var INTRO = '一只幻想居住在SpaceX的喵';        // 介绍语（悬停/无障碍标签用）
```

按钮上显示的黑猫/白猫字样在更上面的 `MODELS` 数组的 `name` 字段，一并可改。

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
