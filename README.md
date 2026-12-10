# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇨🇳 简体中文</strong> · <a href="./README.en.md">🇺🇸 English</a> · <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><strong>🎮 在线试玩 3D 预告片 (Live Demo)</strong></a>
</p>

> **告别“一章写一个一次性玩具小程序”的枯燥学法！**
> 一套由 **AI 导师宪法自驱动** 的《大话设计模式》**Kotlin** 渐进式开源实战课程引擎 —— 用 **5 周时间**从零把一款 **「3D 战棋地下城 (`Three.js + KayKit GLB`)」** 打磨通关，在实战中自然吃透最契合状态、空间与战斗行为建模的 **16 种经典设计模式 + 5 大面向对象设计原则**。

[![Live 3D Demo](https://img.shields.io/badge/%F0%9F%8E%AE_Live_3D_Demo-%E7%82%B9%E5%87%BB%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-f59e0b?style=for-the-badge)](https://chenzhu50.github.io/dungeon-design-patterns/)

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
[![Release](https://img.shields.io/github/v/release/ChenZhu50/dungeon-design-patterns?color=f59e0b)](https://github.com/ChenZhu50/dungeon-design-patterns/releases)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D 战棋沙盘实机预览

<p align="center">
  <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><img src="./docs/images/demo.gif" alt="实机演示：打开背包选择疾风双刃，拖拽烈焰与雷电符文镶嵌，装备后两段连斩，每一段都触发全部符文" width="720"></a>
  <br><sub>▲ 实机录屏：按 <code>B</code> 打开背包 → 选疾风双刃 → 拖拽镶嵌烈焰、雷电符文 → 两段连斩，每段都触发全部符文（策略 + 装饰 + 组合）</sub>
</p>

| ❄️ 极寒冰窟生态族（抽象工厂 + 职责链分层减伤） | 🌋 熔岩地狱生态族（装饰器符文辉光 + 双刃连斩骨骼动作） |
| :---: | :---: |
| ![Ice Biome Preview](./docs/images/preview-ice.png) | ![Lava Biome Preview](./docs/images/preview-lava.png) |

---

## 💡 为什么要做这个开源项目？

绝大多数设计模式教程都是在写 **23 个孤立的控制台小玩具**（今天打印猫狗叫，明天打印烤羊肉串，学完就忘）。

本项目采用 **“AI 导师宪法自驱动 + 3D 游戏正反馈拉满”** 的设计理念：

1. **拒绝硬塞：精选最契合 3D 战棋 RPG 的 16 种模式，每写一个都肉眼可见！**
   - 不在游戏里强塞财务报表或企业审批流，只挑选天然属于战棋引擎的 **16 种经典设计模式**：武器铸造**简单工厂**、武器流派**策略**（含双刃两段连斩）、背包拖拽符文镶嵌**装饰**、「格挡 → 碎盾 → 护甲 → 扣血」逐节点飘字结算**职责链**、多生态关卡**抽象工厂**、随机地牢**建造者**、刷怪笼深拷贝**原型**、万格地形**享元**池、树状**组合**背包、战棋网格 BFS/DFS **迭代器**、形态×元素技能**桥接**、角色异常**状态**机、成就事件总线**观察者**、连招回放**命令**、领主战术脚本**解释器**与时光沙漏悔棋**备忘录**。
   - **零前端负担 + 双前端隔离架构**：仓库内置冻结的完整版试玩预告片（[`trailer/`](./trailer)）以及供课程演进的工作前端（[`dungeon-3d-showcase/`](./dungeon-3d-showcase)）。**所有 Three.js 3D 渲染、骨骼动画与 UnrealBloom 辉光特效均由 AI 助教自动包办升级**——你只需专注编写纯粹的 Kotlin 领域模式内核，单测一绿就能立刻在 3D 沙盘里玩到自己刚写出的新武器、新关卡与时光沙漏！
2. **内置防剧透的“大鸟”AI 教学宪法（[`AGENTS.md`](./AGENTS.md)）**：
   - 兼容 **Google Antigravity、Claude Code、Cursor、Codex** 等主流 AI Coding Agent。
   - **拒绝 AI 直接代写答案**：强制 AI 扮演书中幽默毒舌的老鸟前辈 **“大鸟”**，每周先为你投放一段**能跑但耦合惨烈的“小菜初版 `if-else` 烂代码” + 红灯 JUnit 5 验收测试**，让你亲眼看清坏味道后亲手重构，并在验收后带你做 **“Java 经典结构 → Idiomatic Kotlin 地道语法”** 双视角复盘与工业级源码对标。

---

## 🚀 快速开始（1 分钟上手）

### 前置环境要求

- **JDK 17+**（用于运行每周的 Kotlin 游戏核心与 JUnit 5 测试）
- **Node.js 18+**（用于本地一键预览 3D 战棋前端）
- 一款支持工作区规则的 AI 编程助手（**Antigravity / Claude Code / Cursor / Codex**）

### 📦 安装 (Installation)

**方式一 · 命令行（推荐）**：复制下面这一行到终端运行（macOS / Linux、Windows CMD 或 PowerShell 7+ 都可以，不需要 `npm install`），然后浏览器打开 <http://localhost:8766>：

```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git && cd dungeon-design-patterns && node trailer/server.mjs
```

**方式二 · 不用命令行（界面安装）**：

1. 在本页右上角点绿色的 **Code** 按钮 → **Download ZIP**，下载后解压；
2. Windows：双击 `trailer/启动预告片预览.bat`；macOS / Linux：在解压目录里运行 `node trailer/server.mjs`；
3. 浏览器打开 <http://localhost:8766>。

**方式三 · 免安装**：直接打开 **[🎮 在线试玩](https://chenzhu50.github.io/dungeon-design-patterns/)**。

> 想跟着课程学习的话，先点右上角 **Fork** 把仓库复制到自己账号，再 `git clone` 你自己的 Fork。

### 第一步：试玩完整版 3D 预告片

安装好后，想看随课程每周演进的教学端，运行 `node dungeon-3d-showcase/server.mjs`（端口 8765）。

支持 360° 拖拽旋转沙盘、按 `B` 打开背包拖拽镶嵌符文（装饰模式）、切换单手剑盾/双手重剑/双刃两段连斩（策略模式）、逐级飘字减伤结算（职责链模式）、实时改写领主战术脚本（解释器模式）、按 `Z` 发动时光沙漏回溯（备忘录模式）以及按 `C` 打开 Kotlin/Java 实时代码透视。

### 第二步：召唤你的专属 AI 架构导师开启 Week 1

1. 将本仓库根目录作为工作区（Workspace）在你的 AI 编程工具中打开（工具会自动加载 [`AGENTS.md`](./AGENTS.md) 最高教学宪法与 [`PROGRESS.md`](./PROGRESS.md) 进度状态机）；
2. 配合阅读《大话设计模式》**第 0 ~ 6 章（并跳读第 24 章职责链模式）**后，直接对 Agent 发送：
   > **“大鸟你好，Week 1 的书我看完了，我们开始 Week 1 吧！”**
3. Agent 将自动触发 [`start-week`](./.agents/skills/start-week/SKILL.md) 技能，为你初始化 Kotlin 工程、投放“小菜初版烂代码”与红灯验收单测，开启你的重构闯关之旅！

---

## ⚙️ 配置与 API 参考

完整参考见 **[`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md)**，下面是最常用的部分。

| 配置项 | 默认值 | 说明 |
| :--- | :--- | :--- |
| 环境变量 `PORT` | `8766`（预告片）/ `8765`（课程端） | 本地服务器端口，例：`PORT=9000 node trailer/server.mjs` |
| 监听地址 | `127.0.0.1` | 只允许本机访问 |
| Three.js | `0.164.1` | 通过 `index.html` 的 import map 从 CDN 加载，固定版本 |
| 武器、符文、金币数值 | `trailer/src/main.js` 中的 `WEAPONS`、`RUNES`、`UNSOCKET_COST` | 改完把脚本的 `?v=N` 加 1 |

Week 1 起，Kotlin `dungeon-server` 与 3D 前端通过 JSON 接口通信（同一端口 8765）：

| 接口 | 请求体 | 响应体 | 作用 |
| :--- | :--- | :--- | :--- |
| `GET /api/state` | — | `WorldViewDto` | 读取当前世界状态 |
| `POST /api/action` | `PlayerActionRequest`（`actionType`：`MOVE_OR_ATTACK` / `CAST_SKILL` / `EQUIP_LOADOUT` / `OPEN_BAG` / `UNDO_MEMENTO` / `REPLAY_MACRO` / `NEXT_FLOOR`） | `WorldViewDto` | 执行一个动作，返回新状态与事件列表 |

| 按键 | 作用 |
| :--- | :--- |
| `W` `A` `S` `D` / 方向键 | 移动或攻击 |
| `B` / `I` | 背包（选择武器、镶嵌符文） |
| `Z` | 时光沙漏回溯 |
| `C` | Kotlin / Java 代码透视 |
| `Esc` | 逐层返回 / 菜单 |

完整 JSON 字段与示例见 [`docs/ARCHITECTURE_SPEC.md`](./docs/ARCHITECTURE_SPEC.md)。

---

## 🧯 常见问题与故障排查

<details>
<summary><b>启动时报 <code>EADDRINUSE</code>：端口被占用</b></summary>

8766（预告片）或 8765（课程端）已经被别的程序占用。换一个端口即可：

```bash
PORT=9000 node trailer/server.mjs          # macOS / Linux
$env:PORT=9000; node trailer/server.mjs    # Windows PowerShell
```
</details>

<details>
<summary><b>打开网页后 3D 画面一片黑或一直停在加载</b></summary>

- 确认浏览器开启了硬件加速（Chrome：设置 → 系统 → 使用图形加速功能），并能打开 <https://get.webgl.org/>。
- 页面依赖 jsDelivr CDN 加载 Three.js，网络受限时请换网络或开代理后刷新。
- 不要直接双击 `index.html` 用 `file://` 打开，浏览器会拦截模型加载，请用上面的 `node` 命令启动。
- 按 `F12` 看控制台的红色报错，附在 [Bug 报告](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose) 里。
</details>

<details>
<summary><b>更新代码后画面还是旧的</b></summary>

按 `Ctrl + Shift + R`（macOS：`Cmd + Shift + R`）强制刷新。修改预告片脚本时记得把 `?v=N` 版本号加 1，见 [CONTRIBUTING](./CONTRIBUTING.md)。
</details>

<details>
<summary><b><code>node</code> 不是内部或外部命令 / 版本太旧</b></summary>

安装 [Node.js 18 或更高版本](https://nodejs.org/)，重新打开终端后运行 `node -v` 确认。
</details>

<details>
<summary><b>Week 1 的 <code>gradlew</code> 报 JDK 版本错误</b></summary>

课程需要 **JDK 17+**。运行 `java -version` 确认；装了多个 JDK 时，把 `JAVA_HOME` 指向 17 或更高版本。AI 导师会按 [`ARCHITECTURE_SPEC.md`](./docs/ARCHITECTURE_SPEC.md) 的规则自动探测，探测失败时把报错贴给它即可。
</details>

<details>
<summary><b>AI 工具直接把答案写出来了 / 没有扮演「大鸟」</b></summary>

说明它没读到教学宪法。确认你打开的是**仓库根目录**；Claude Code 读 `CLAUDE.md`，Copilot 读 `.github/copilot-instructions.md`，其他工具读 `AGENTS.md`。也可以直接对它说：「先读 AGENTS.md 和 PROGRESS.md，再继续」。
</details>

<details>
<summary><b>想从头再学一遍</b></summary>

把 `PROGRESS.md` 里的「当前周次」改回 `Week 1 / 5`、Gate 改回 `Gate 0（待开课）`，再对 AI 导师说「开始 Week 1」。
</details>

还有问题？到 [Issues](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose) 提问，或阅读 [配置与接口参考](./docs/CONFIGURATION.md)。

---

## 🗺️ 5 周《DungeonCraft 3D》课程路线图（`v0.2` → `v1.0`）

| 周次 | 3D 战棋进化模块 | 攻克的设计模式与原则（对应《大话设计模式》章号） | Kotlin 进阶特性看点 |
| :--- | :--- | :--- | :--- |
| **Week 1** | ⚔️ 多职业武器库、符文镶嵌与减伤链 | **简单工厂**(Ch1)、**策略**(Ch2)、**装饰**(Ch6)、**职责链**(Ch24) + 四大原则(Ch3-5) | `by` 类委托零样板装饰器；高阶函数 vs 策略接口；`fold` 函数式链 vs `next` 指针职责链 |
| **Week 2** | 🌋 三层主题生态关卡与刷怪笼 | **抽象工厂**(Ch15)、**建造者**(Ch13)、**原型**(Ch9) | Type-Safe Builder DSL；剖析 `data class.copy()` 浅拷贝陷阱 |
| **Week 3** | 🎒 万格地形享元池与树状背包 | **享元**(Ch26)、**组合**(Ch19)、**迭代器**(Ch20) | `sealed interface` 组合树；`sequence { yield }` 惰性 BFS/DFS 迭代器 |
| **Week 4** | ⚡ 形态×元素技能台与状态总线 | **桥接**+合成复用(Ch22)、**状态**(Ch16)、**观察者**(Ch14) | `sealed class` + 穷举 `when` 状态机；解耦领域事件总线 |
| **Week 5** | ⏳ 连招宏、战术 DSL、3D 回放与沙漏 | **命令**(Ch23)、**备忘录**(Ch18)、**解释器**(Ch27) _（`v1.0` 游戏通关）_ | 窄接口隐藏私有不可变快照；指令回放引擎；`sealed interface` AST + 穷举 `when` 迷你 DSL 解释器 |

---

## 📂 仓库架构导航

```text
dungeon-design-patterns/
├── AGENTS.md                     # 🦅 最高教学宪法（大鸟导师人格、禁代写红线、三级提示阶梯、五步闯关协议）
├── CLAUDE.md                     # Claude Code 自动兼容入口
├── PROGRESS.md                   # 动态学习进度存档表（支持跨会话/跨 Agent 无缝续学；Fork 后可自行打卡）
├── COURSE_PLAN.md                # 5 周《DungeonCraft 3D》详细规划总纲
├── curriculum/                   # Week 1 ~ Week 5 按周隔离的详细教案库（防跨周剧透）
├── docs/
│   ├── ARCHITECTURE_SPEC.md      # 跨平台工程规范与前后端解耦 JSON 状态协议
│   ├── CONFIGURATION.md          # 命令、端口、按键、数值与 /api 接口速查
│   └── 3D_ASSET_MANIFEST.md      # KayKit 3D GLB 模型尺寸、子节点武器控制与 95 个骨骼动画字典
├── .agents/skills/               # 开课搭台 (start-week) 与结课验收 (review-week) 标准 SOP 技能
├── dungeon-3d-showcase/          # 课程演进端（端口 8765）：随你每周的 Kotlin 重构进度由 AI 自动升级画面
└── trailer/                      # 冻结的完整版预告片（端口 8766）：在线试玩部署源，全部学完后可替换为你的成品
```

---

## 🤝 参与贡献

最欢迎的两类贡献：**做番外关卡**，把工厂方法、代理、访问者等还没覆盖的设计模式做进游戏（见 [`curriculum/bonus/`](./curriculum/bonus/README.md)）；**提交每周标答与社区解法**（放在 `solutions` 分支）。也欢迎 Bug、教案勘误和翻译。具体做法见 [CONTRIBUTING](./CONTRIBUTING.md#贡献方向)（**请不要把自己的课程作业 PR 到 `master`**）。版本变更见 [CHANGELOG](./CHANGELOG.md)，安全问题见 [SECURITY](./SECURITY.md)。

---

## 📜 开源协议、致谢与免责声明 (License & Disclaimer)

- **代码与教案协议**：本项目所有原创代码、架构文档与课程教案均采用 **[MIT License](./LICENSE)** 开源，欢迎自由 Fork 自学、二次开发或用于技术分享。
- **3D 美术资产致谢**：`dungeon-3d-showcase/assets/` 与 `trailer/assets/` 中的 3D 低多边形角色与地牢模型来自 **[Kay Lousberg (KayKit)](https://kaylousberg.com)**（_Dungeon Remastered_, _Adventurers_, _Skeletons_），基于 **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)** 协议授权分发，特此致谢！
- **非官方配套项目声明**：本项目为开源社区独立原创的面向对象与设计模式实战教学引擎，旨在提供工程化练习靶场；本项目不包含任何原书正文文本，与《大话设计模式》作者程杰先生及清华大学出版社无任何官方关联。**强烈推荐大家购买并阅读《大话设计模式》正版图书配合本仓库实战学习！**
