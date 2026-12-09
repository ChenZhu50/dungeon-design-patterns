# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇨🇳 简体中文</strong> · <a href="./README.en.md">🇺🇸 English</a>
</p>

> **告别“一章写一个一次性玩具小程序”的枯燥学法！**
> 一套由 **AI 导师宪法自驱动** 的《大话设计模式》**Kotlin** 渐进式开源实战课程引擎 —— 通过 **「3D 战棋地下城 (`Three.js + KayKit GLB`)」** 与 **「企业级电商风控与规则中台」** 两大完整项目，用 9 周时间自然吃透全部 **24 种设计模式 + 6 大面向对象设计原则**。

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D 战棋沙盘实机预览

| ❄️ 极寒冰窟生态族（抽象工厂 + 迷雾代理） | 🌋 熔岩地狱生态族（装饰器附魔辉光 + 骨骼换装） |
| :---: | :---: |
| ![Ice Biome Preview](./docs/images/preview-ice.png) | ![Lava Biome Preview](./docs/images/preview-lava.png) |

---

## 💡 为什么要做这个开源项目？

绝大多数设计模式教程都是 **23 个孤立的控制台小玩具**（今天打印猫狗叫，明天打印烤羊肉串），学完就忘，也写不进简历；而如果强行把 24 种模式硬塞进同一个业务里，又会沦为“拿着锤子找钉子”的过度设计。

本项目做了一次 **“黄金互补拆分 + AI 导师宪法驱动”** 的创新实验：

1. **按模式的天然主场拆分为前后串行的两大项目（零硬塞、零重复）**：
   * **阶段一（Week 1 ~ 5 · 14 个模式）：《DungeonCraft 3D 地下城物语》** —— 专攻最契合状态、空间树、实体克隆与交互行为的 14 个模式。**所有 3D 渲染、骨骼动画与特效均由 AI 助教自动包办升级**，学习者只需编写纯粹的 Kotlin 模式内核，每写完一个模式就能立刻在 3D 画面里解锁新武器、新生态关卡、树状背包与时光倒流回放！
   * **阶段二（Week 6 ~ 9 · 10 个模式）：《NebulaMart 星云电商风控与规则中台》** —— 专攻企业级后端架构与大厂面试最核心的 10 个中间件级模式（**手写动态代理 AOP、OkHttp 级可热编排风控职责链、标准支付结算模板、异构 SDK 防腐适配、运营动态促销 DSL 解释器与跨境财税访问者**），直接沉淀为高含金量的后端简历代表作。
2. **内置防剧透的“大鸟”AI 教学宪法（[`AGENTS.md`](./AGENTS.md)）**：
   * 兼容 **Google Antigravity、Claude Code、Cursor、Codex** 等主流 AI Coding Agent。
   * **拒绝 AI 直接代写答案**：强制 AI 扮演书中幽默毒舌的老鸟前辈 **“大鸟”**，每周先为你生成一段**能跑但耦合惨烈的“小菜初版 `if-else` 烂代码” + 红灯 JUnit 5 验收测试**，让你亲眼看清坏味道后亲手重构，并在验收后带你做 **“Java 经典结构 → Idiomatic Kotlin 地道语法”** 双视角复盘与开源框架（Spring / JDK / OkHttp）源码对标。

---

## 🚀 快速开始（1 分钟上手）

### 前置环境要求
* **JDK 17+**（用于运行每周的 Kotlin 后端与 JUnit 5 测试）
* **Node.js 18+**（用于一键预览内置的 3D 战棋前端沙盘）
* 一款支持工作区规则的 AI 编程助手（**Antigravity / Claude Code / Cursor / Codex**）

### 第一步：克隆仓库并试玩 3D 地下城沙盘
```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git
cd dungeon-design-patterns

# 启动 3D 战棋预览服务（Windows 用户也可直接双击 dungeon-3d-showcase/启动3D游戏预览.bat）
node dungeon-3d-showcase/server.mjs
```
浏览器打开 `http://localhost:8765` 即可试玩（支持 360° 拖拽旋转沙盘、3D 实体武器与骨骼动画切换、UnrealBloom 剑身附魔辉光、时光回溯与 Boss AI 脚本实时热改）。

### 第二步：召唤你的专属 AI 架构导师开启 Week 1
1. 将本仓库根目录作为工作区（Workspace）在你的 AI 编程工具中打开（工具会自动加载 [`AGENTS.md`](./AGENTS.md) 最高教学宪法与 [`PROGRESS.md`](./PROGRESS.md) 进度状态机）；
2. 配合阅读《大话设计模式》第 0 ~ 6 章故事后，直接对 Agent 发送：
   > **“大鸟你好，我已经看完前 6 章了，我们开始 Week 1 吧！”**
3. Agent 将自动触发 [`start-week`](./.agents/skills/start-week/SKILL.md) 技能，为你初始化 Kotlin 工程、投放“小菜初版烂代码”与红灯验收单测，开启你的重构闯关之旅！

---

## 🗺️ 9 周双项目课程路线图（100% 覆盖全书 30 章）

| 周次 | 实战项目 | 攻克的设计模式与原则（对应《大话设计模式》章号） | Kotlin 进阶与工业界源码看点 |
| :--- | :--- | :--- | :--- |
| **Week 1** | 🏰 DungeonCraft 3D | **简单工厂**(Ch1)、**策略**(Ch2)、**装饰**(Ch6) + 四大原则(Ch3-5) | `by` 类委托零样板装饰器；高阶函数 vs 策略接口 |
| **Week 2** | 🏰 DungeonCraft 3D | **抽象工厂**(Ch15)、**建造者**(Ch13)、**原型**(Ch9) | Type-Safe Builder DSL；剖析 `data class.copy()` 浅拷贝陷阱 |
| **Week 3** | 🏰 DungeonCraft 3D | **享元**(Ch26)、**组合**(Ch19)、**迭代器**(Ch20) | `sealed interface` 组合树；`sequence { yield }` 惰性迭代器 |
| **Week 4** | 🏰 DungeonCraft 3D | **桥接**+合成复用(Ch22)、**状态**(Ch16)、**观察者**(Ch14) | `sealed class` + 穷举 `when` 状态机；响应式事件总线 |
| **Week 5** | 🏰 DungeonCraft 3D | **命令**(Ch23)、**备忘录**(Ch18) *（阶段一 v1.0 通关）* | 窄接口隐藏私有不可变快照；宏连招与 3D 战局录像回放 |
| **Week 6** | 💼 NebulaMart 中台 | **单例**(Ch21)、**工厂方法**(Ch8)、**模板方法**(Ch10) | `object` 字节码剖析；对标 Spring `FactoryBean` & `JdbcTemplate` |
| **Week 7** | 💼 NebulaMart 中台 | **适配器**(Ch17)、**外观**(Ch12)+迪米特(Ch11)、**代理**(Ch7) | 扩展函数防腐层；**手写 JVM 动态代理轻量 AOP 鉴权/防重/审计框架** |
| **Week 8** | 💼 NebulaMart 中台 | **职责链**(Ch24)、**中介者**(Ch25) | 对标纯 Kotlin 名作 **OkHttp `RealInterceptorChain`**；仓配调度塔 |
| **Week 9** | 💼 NebulaMart 中台 | **解释器**(Ch27)、**访问者**(Ch28) + 全书总复盘(Ch29) | **手写运营动态促销 DSL 规则引擎**；双分派 Visitor vs `sealed` 模式匹配 |

---

## 📂 仓库架构导航

```text
dungeon-design-patterns/
├── AGENTS.md                     # 🦅 最高教学宪法（大鸟导师人格、禁代写红线、三级提示阶梯、五步闯关协议）
├── CLAUDE.md                     # Claude Code 自动兼容入口
├── PROGRESS.md                   # 动态学习进度存档表（支持跨会话/跨 Agent 无缝续学；Fork 后可自行打卡）
├── COURSE_PLAN.md                # 9 周课程详细规划总纲
├── curriculum/                   # Week 1 ~ Week 9 按周隔离的详细教案库（防跨周剧透）
├── docs/
│   ├── ARCHITECTURE_SPEC.md      # 跨平台工程规范与前后端解耦 JSON 状态协议
│   └── 3D_ASSET_MANIFEST.md      # 16 个 KayKit 3D GLB 模型尺寸、子节点武器与 95 个骨骼动画字典
├── .agents/skills/               # 开课搭台 (start-week) 与结课验收 (review-week) 标准 SOP 技能
└── dungeon-3d-showcase/          # 开箱即玩的 Three.js + KayKit GLB + UnrealBloom 3D 战棋表现层
```

---

## 📜 开源协议、致谢与免责声明 (License & Disclaimer)

* **代码与教案协议**：本项目所有原创代码、架构文档与课程教案均采用 **[MIT License](./LICENSE)** 开源，欢迎自由 Fork 自学、二次开发或用于技术分享。
* **3D 美术资产致谢**：`dungeon-3d-showcase/assets/` 中的 3D 低多边形角色与地牢模型来自 **[Kay Lousberg (KayKit)](https://kaylousberg.com)**（*Dungeon Remastered*, *Adventurers*, *Skeletons*），基于 **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)** 协议授权分发，特此致谢！
* **非官方配套项目声明**：本项目为开源社区独立原创的面向对象与设计模式实战教学引擎，旨在提供工程化练习靶场；本项目不包含任何原书正文文本，与《大话设计模式》作者程杰先生及清华大学出版社无任何官方关联。**强烈推荐大家购买并阅读《大话设计模式》正版图书配合本仓库实战学习！**
