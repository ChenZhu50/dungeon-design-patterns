# ⚙️ 配置与接口参考 (Configuration & API Reference)

本页是仓库里所有可配置项、命令、端口、按键和前后端接口的速查表。工程规范的完整说明见 [`ARCHITECTURE_SPEC.md`](./ARCHITECTURE_SPEC.md)。

- [命令速查](#命令速查)
- [端口与环境变量](#端口与环境变量)
- [目录职责](#目录职责)
- [预告片操作按键](#预告片操作按键)
- [预告片数值配置](#预告片数值配置)
- [前端依赖与缓存版本号](#前端依赖与缓存版本号)
- [前后端 JSON 接口](#前后端-json-接口)
- [AI 导师配置文件](#ai-导师配置文件)
- [GitHub Pages 部署](#github-pages-部署)

---

## 命令速查

| 命令 | 作用 | 前置要求 |
| :--- | :--- | :--- |
| `node trailer/server.mjs` | 启动冻结的完整版预告片 → <http://localhost:8766> | Node.js 18+ |
| `node dungeon-3d-showcase/server.mjs` | 启动随课程演进的 3D 前端 → <http://localhost:8765> | Node.js 18+ |
| 双击 `trailer/启动预告片预览.bat` | Windows 下一键启动预告片 | Node.js 18+ |
| 双击 `dungeon-3d-showcase/启动3D游戏预览.bat` | Windows 下一键启动课程演进端 | Node.js 18+ |
| `./gradlew test`（Windows：`.\gradlew.bat test`） | 运行当周 JUnit 5 验收测试（Week 1 开课后由 AI 导师生成工程） | JDK 17+ |
| `./gradlew run`（Windows：`.\gradlew.bat run`） | 启动 Kotlin + Ktor 服务，同端口托管前端与 `/api/*` → <http://localhost:8765> | JDK 17+ |

两个 Node 服务器都只用 Node 内置模块，**不需要 `npm install`**。

## 端口与环境变量

| 变量 | 默认值 | 作用于 | 说明 |
| :--- | :--- | :--- | :--- |
| `PORT` | `8766` | `trailer/server.mjs` | 预告片端口 |
| `PORT` | `8765` | `dungeon-3d-showcase/server.mjs` | 课程演进端端口；Week 1 起由 Ktor 在同一端口接管 |

服务器只监听 `127.0.0.1`，局域网其他设备无法访问。端口被占用时换一个即可：

```bash
# macOS / Linux
PORT=9000 node trailer/server.mjs

# Windows PowerShell
$env:PORT=9000; node trailer/server.mjs

# Windows CMD
set PORT=9000 && node trailer/server.mjs
```

静态服务器的缓存策略：`.glb` 与 `.png` 缓存 1 小时，其余文件 `no-cache`。

## 目录职责

| 路径 | 职责 | 谁来改 |
| :--- | :--- | :--- |
| `trailer/` | 冻结的完整版预告片，GitHub Pages 唯一部署源 | 只修 Bug；学完课程后整体替换为你的成品 |
| `dungeon-3d-showcase/` | 课程演进端，每周 Gate 4 由 AI 导师升级画面 | AI 导师 |
| `dungeon-server/`（Week 1 生成） | Kotlin + Ktor 工程；`com.dungeon.core` 是学习者的练习区，`com.dungeon.server` 是胶水层 | core：学习者；server：AI 导师 |
| `curriculum/` | 每周教案，相互隔离防剧透 | 维护者 |
| `docs/` | 工程规范、3D 资产清单、本参考页、README 截图与演示动图 | 维护者 |
| `.agents/skills/` | `start-week`（开课搭台）与 `review-week`（结课验收）技能 | 维护者 |

## 预告片操作按键

| 输入 | 作用 | 对应模式 |
| :--- | :--- | :--- |
| `W` `A` `S` `D` / 方向键 | 按相机朝向移动一格；走向敌人即攻击 | — |
| 鼠标拖拽 / 滚轮 | 旋转、缩放 3D 沙盘 | — |
| `B` 或 `I` | 打开背包：选择武器、拖拽或点击镶嵌符文 | 组合 · 策略 · 装饰 |
| `Z` | 时光沙漏：回到上一回合 | 备忘录 |
| `C` | 打开 Kotlin / Java 代码透视 | — |
| `Esc` | 逐层关闭背包、弹窗、代码透视；都关了再按打开菜单 | — |

系统开启「减少动态效果」（`prefers-reduced-motion: reduce`）时，相机震动与命中停顿会自动关闭。

## 预告片数值配置

数值写在 `trailer/src/main.js` 的 `WEAPONS`、`RUNES`、`UNSOCKET_COST` 常量里，改完记得把版本号加 1（见下一节）。

| 武器 | 每回合段数 | 攻击倍率 | 暴击率 × 暴击伤害 | 特性 | 符文槽 |
| :--- | :---: | :---: | :---: | :--- | :---: |
| 🛡️ 骑士剑盾 | 1 | ×1.0 | 25% × 1.6 | 举盾格挡：受到的伤害 −30% | 2 |
| ⚔️ 破军巨剑 | 1 | ×1.7 | 10% × 1.5 | 纯高攻，没有格挡 | 1 |
| 🗡️ 疾风双刃 | 2 | 每段 ×0.65 | 40% × 1.5 | 每一段都触发全部符文 | 2 |

| 符文 | 每一击的效果 |
| :--- | :--- |
| 🔥 烈焰符文 | +8 火焰伤害 |
| ⚡ 雷电符文 | +6 雷伤，额外击碎 10 点护盾 |
| 🩸 鲜血符文 | 按造成伤害的 28% 回复生命 |

| 经济 | 数值 |
| :--- | :--- |
| 初始金币 | 20 |
| 开宝箱 / 击杀小怪 / 击杀领主 | +40 / +15 / +60 |
| 拆下一颗已镶嵌的符文（`UNSOCKET_COST`） | −15 |

金币、背包、武器槽位和随机数种子都保存在世界状态里，所以时光沙漏回溯时会一起回滚。

## 前端依赖与缓存版本号

前端不使用打包工具，依赖通过 CDN 加载：

| 依赖 | 版本 | 说明 |
| :--- | :--- | :--- |
| Three.js | `0.164.1` | 通过 `index.html` 的 import map 加载；**固定版本，不要升级** |
| GSAP | `3.12.5` | 动画补间 |
| canvas-confetti | `1.9.3` | 通关彩带 |
| Tailwind CSS | CDN | 界面样式 |
| lucide | `0.379.0` | 图标 |

`trailer/index.html` 引用 `src/main.js?v=N`，`main.js` 又以 `./vfx.js?v=N`、`./sfx.js?v=N` 导入特效与音效模块。**修改任何预告片脚本时，把这几处的 `N` 一起加 1**，否则已经访问过的玩家会继续用缓存里的旧脚本。

## 前后端 JSON 接口

Week 1 起，由 Kotlin `dungeon-server` 驱动 `dungeon-3d-showcase/`。两端只通过下面的 JSON 协议通信，学习者在 `com.dungeon.core` 里怎么重构类图都不会影响 3D 画面。

| 方法与路径 | 请求体 | 响应体 | 用途 |
| :--- | :--- | :--- | :--- |
| `GET /api/state` | — | `WorldViewDto` | 读取当前世界状态 |
| `POST /api/action` | `PlayerActionRequest` | `WorldViewDto` | 执行一个玩家动作并返回新状态与事件列表 |

`PlayerActionRequest.actionType` 的取值：

| 取值 | 含义 | 相关字段 |
| :--- | :--- | :--- |
| `MOVE_OR_ATTACK` | 移动一格或攻击相邻敌人 | `dx`, `dz` |
| `CAST_SKILL` | 释放「形态 × 元素」技能 | `skillShape`, `skillElement` |
| `EQUIP_LOADOUT` | 切换武器与符文 | `weaponType`, `enchantments` |
| `OPEN_BAG` | 读取背包组合树 | — |
| `UNDO_MEMENTO` | 时光沙漏回溯 | — |
| `REPLAY_MACRO` | 回放连招宏 | — |
| `NEXT_FLOOR` | 进入下一层 | — |

`WorldViewDto` 的主要字段：`turn`、`floor`、`biome`、`canUndo`、`bannerMessage`、`hero`、`enemies[]`、`grid`、`inventoryTree`、`events[]`。`events[]` 里的每一项（如 `HERO_ATTACK`、`SHIELD_BROKEN`、`LIFE_STEAL`）由前端翻译成骨骼动作、飘字与粒子特效。完整 JSON 示例见 [`ARCHITECTURE_SPEC.md` 第四节](./ARCHITECTURE_SPEC.md#四-前后端解耦-json-状态契约dungeon-server--dungeon-3d-showcase)。

## AI 导师配置文件

| 文件 | 读取者 | 作用 |
| :--- | :--- | :--- |
| [`AGENTS.md`](../AGENTS.md) | 所有支持工作区规则的 AI 工具 | 最高教学宪法：导师人格、禁代写红线、三级提示阶梯、5-Gate 协议 |
| [`CLAUDE.md`](../CLAUDE.md) | Claude Code | 入口，指向 `AGENTS.md` 与 `PROGRESS.md` |
| [`.github/copilot-instructions.md`](../.github/copilot-instructions.md) | GitHub Copilot | 入口摘要，指向 `AGENTS.md` |
| [`PROGRESS.md`](../PROGRESS.md) | 所有 AI 工具（每次会话第一个读） | 进度存档：当前周次、Gate 状态、点评备忘 |
| [`llms.txt`](../llms.txt) | 通用大模型 / 搜索引擎 | 仓库的 AI 可读索引 |
| `.agents/skills/*/SKILL.md` | 支持技能的 AI 工具 | 开课与结课的标准流程 |

想从头重学一遍：把 `PROGRESS.md` 的「当前周次」改回 `Week 1 / 5`、Gate 改回 `Gate 0（待开课）` 即可。

## GitHub Pages 部署

`.github/workflows/deploy-pages.yml` 只在 `master` 分支上 `trailer/**` 或工作流文件本身变更时触发，把 `trailer/` 目录原样发布到 <https://chenzhu50.github.io/dungeon-design-patterns/>。Fork 后想发布自己的成品：在仓库 Settings → Pages 把 Source 设为 GitHub Actions，然后用你的成品替换 `trailer/` 并推送。
