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
index.html                   # demo 页
```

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

- **L2Dwidget**（widget 运行时）：xiazeyu 的 live2d-widget 项目 3.1.4 版（MIT），本仓库已内置，无需另行下载。
- **hijiki / tororo 模型**：来自 [xiazeyu/live2d-widget-models](https://github.com/xiazeyu/live2d-widget-models) 等公开 Live2D 示例模型集，模型版权归各自创作者所有。个人博客、学习用途一般没问题；**商用请先向模型作者/上游确认授权**，或在接入前换成已获授权的模型（Live2D 官网提供的示例模型集里有可自由使用的 demo 模型）。
- 本仓库其余代码（cat.js、runner、README）：MIT。

## 常见问题

- **猫不出现？** 检查 `js/cat.js` 与 `vendor/` 是否同级；F12 看 runner.html 是否 404；URL 加 `?catdebug=1` 看徽章。
- **想懒加载省流量？** 模型约 1.3MB。可把脚本放进 `requestIdleCallback` 或首次点击后再注入，cat.js 本身零依赖随时可挂。
- **会拖慢页面吗？** 不会阻塞渲染（`defer` + iframe 隔离），首屏多两个小脚本请求。
