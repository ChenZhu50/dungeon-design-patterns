# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇨🇳 简体中文</strong> · <a href="./README.en.md">🇺🇸 English</a> · <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><strong>🎮 在线试玩 3D 沙盘 (Live Demo)</strong></a>
</p>

> **告别“一章写一个一次性玩具小程序”的枯燥学法！**
> 一套由 **AI 导师宪法自驱动** 的《大话设计模式》**Kotlin** 渐进式开源实战课程引擎 —— 用 **5 周时间**从零把一款 **「3D 战棋地下城 (`Three.js + KayKit GLB`)」** 打磨通关，在实战中自然吃透最契合状态、空间与行为建模的 **16 种经典设计模式 + 5 大面向对象设计原则**。

[![Live 3D Demo](https://img.shields.io/badge/%F0%9F%8E%AE_Live_3D_Demo-%E7%82%B9%E5%87%BB%E5%9C%A8%E7%BA%BF%E8%AF%95%E7%8E%A9-f59e0b?style=for-the-badge)](https://chenzhu50.github.io/dungeon-design-patterns/)

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D 战棋沙盘实机预览

|      ❄️ 极寒冰窟生态族（抽象工厂 + 迷雾代理）       |    🌋 熔岩地狱生态族（装饰器附魔辉光 + 骨骼换装）     |
| :-------------------------------------------------: | :---------------------------------------------------: |
| ![Ice Biome Preview](./docs/images/preview-ice.png) | ![Lava Biome Preview](./docs/images/preview-lava.png) |

---

## 💡 为什么要做这个开源项目？

绝大多数设计模式教程是设计 **23 个孤立的控制台小玩具**（今天打印猫狗叫，明天打印烤羊肉串，学完就忘）。

本项目采用 **“AI 导师宪法自驱动 + 3D 正反馈拉满”** 的设计理念：

1. **拒绝硬塞：精选最契合 3D 战棋 RPG 的 16 种模式，每写一个都肉眼可见！**
   - 不强行在游戏里塞财务报表或企业审批流，只挑选天然属于游戏引擎的 16 种模式（武器策略、附魔装饰、伤害结算职责链、多关卡抽象工厂、地牢建造者、刷怪笼深拷贝、万格享元地图、树状组合背包、网格迭代器、形态×元素技能桥接、角色状态机、成就事件总线、连招回放命令、Boss 战术脚本解释器与悔棋备忘录）。
   - **零前端负担**：**所有 Three.js 3D 渲染、骨骼动画与 UnrealBloom 辉光特效均由 AI 助教自动包办升级**——你只需专注编写纯粹的 Kotlin 领域模式内核，单测一绿就能立刻在 3D 沙盘里玩到自己刚写出的新武器、新关卡与时光沙漏！
2. **内置防剧透的“大鸟”AI 教学宪法（[`AGENTS.md`](./AGENTS.md)）**：
   - 兼容 **Google Antigravity、Claude Code、Cursor、Codex** 等主流 AI Coding Agent。
   - **拒绝 AI 直接代写答案**：强制 AI 扮演书中幽默毒舌的老鸟前辈 **“大鸟”**，每周先为你投放一段**能跑但耦合惨烈的“小菜初版 `if-else` 烂代码” + 红灯 JUnit 5 验收测试**，让你亲眼看清坏味道后亲手重构，并在验收后带你做 **“Java 经典结构 → Idiomatic Kotlin 地道语法”** 双视角复盘与工业级源码对标。

---

## 🚀 快速开始（1 分钟上手）

### 前置环境要求

- **JDK 17+**（用于运行每周的 Kotlin 游戏核心与 JUnit 5 测试）
- **Node.js 18+**（用于一键预览内置的 3D 战棋前端沙盘）
- 一款支持工作区规则的 AI 编程助手（**Antigravity / Claude Code / Cursor / Codex**）

### 第一步：克隆仓库并试玩 3D 地下城沙盘

```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git
cd dungeon-design-patterns

# 启动 3D 战棋预览服务（Windows 用户也可直接双击 dungeon-3d-showcase/启动3D游戏预览.bat）
node dungeon-3d-showcase/server.mjs
```

浏览器打开 `http://localhost:8765` 即可试玩（支持 360° 拖拽旋转沙盘、3D 实体武器与骨骼动画切换、UnrealBloom 剑身附魔辉光、时光回溯与 Boss AI 战术切换）。

### 第二步：召唤你的专属 AI 架构导师开启 Week 1

1. 将本仓库根目录作为工作区（Workspace）在你的 AI 编程工具中打开（工具会自动加载 [`AGENTS.md`](./AGENTS.md) 最高教学宪法与 [`PROGRESS.md`](./PROGRESS.md) 进度状态机）；
2. 配合阅读《大话设计模式》第 0 ~ 6 章故事后，直接对 Agent 发送：
   > **“大鸟你好，我已经看完前 6 章了，我们开始 Week 1 吧！”**
3. Agent 将自动触发 [`start-week`](./.agents/skills/start-week/SKILL.md) 技能，为你初始化 Kotlin 工程、投放“小菜初版烂代码”与红灯验收单测，开启你的重构闯关之旅！

---

## 🗺️ 5 周《DungeonCraft 3D》课程路线图（`v0.2` → `v1.0`）

| 周次       | 3D 战棋进化模块                  | 攻克的设计模式与原则（对应《大话设计模式》章号）                  | Kotlin 进阶特性看点                                                 |
| :--------- | :------------------------------- | :---------------------------------------------------------------- | :------------------------------------------------------------------ |
| **Week 1** | ⚔️ 多职业武器库与无限附魔台      | **简单工厂**(Ch1)、**策略**(Ch2)、**装饰**(Ch6)、**职责链**(Ch24) + 四大原则(Ch3-5) | `by` 类委托实现零样板装饰器；高阶函数 vs 策略接口                   |
| **Week 2** | 🌋 三层主题生态关卡与刷怪笼      | **抽象工厂**(Ch15)、**建造者**(Ch13)、**原型**(Ch9)               | Type-Safe Builder DSL；剖析 `data class.copy()` 浅拷贝陷阱          |
| **Week 3** | 🎒 万格地形享元池与树状背包      | **享元**(Ch26)、**组合**(Ch19)、**迭代器**(Ch20)                  | `sealed interface` 组合树；`sequence { yield }` 惰性 BFS/DFS 迭代器 |
| **Week 4** | ⚡ 形态×元素技能台与状态总线     | **桥接**+合成复用(Ch22)、**状态**(Ch16)、**观察者**(Ch14)         | `sealed class` + 穷举 `when` 状态机；解耦领域事件总线               |
| **Week 5** | ⏳ 连招宏录制、3D 回放与时光沙漏 | **命令**(Ch23)、**备忘录**(Ch18)、**解释器**(Ch27) _（`v1.0` 游戏通关）_ | 窄接口隐藏私有不可变快照；宏连招与全自动 3D 战局录像回放            |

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
│   └── 3D_ASSET_MANIFEST.md      # 16 个 KayKit 3D GLB 模型尺寸、子节点武器与 95 个骨骼动画字典
├── .agents/skills/               # 开课搭台 (start-week) 与结课验收 (review-week) 标准 SOP 技能
├── dungeon-3d-showcase/          # 课程用的 Three.js + KayKit GLB + UnrealBloom 3D 战棋表现层（每周随你的 Kotlin 进度升级）
└── trailer/                      # 冻结的完整版预告片（在线试玩部署的就是它，学完后换成你的成品）
```

---

## 📜 开源协议、致谢与免责声明 (License & Disclaimer)

- **代码与教案协议**：本项目所有原创代码、架构文档与课程教案均采用 **[MIT License](./LICENSE)** 开源，欢迎自由 Fork 自学、二次开发或用于技术分享。
- **3D 美术资产致谢**：`dungeon-3d-showcase/assets/` 中的 3D 低多边形角色与地牢模型来自 **[Kay Lousberg (KayKit)](https://kaylousberg.com)**（_Dungeon Remastered_, _Adventurers_, _Skeletons_），基于 **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)** 协议授权分发，特此致谢！
- **非官方配套项目声明**：本项目为开源社区独立原创的面向对象与设计模式实战教学引擎，旨在提供工程化练习靶场；本项目不包含任何原书正文文本，与《大话设计模式》作者程杰先生及清华大学出版社无任何官方关联。**强烈推荐大家购买并阅读《大话设计模式》正版图书配合本仓库实战学习！**
