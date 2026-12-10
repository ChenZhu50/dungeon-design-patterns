# 更新日志 (Changelog)

本项目的所有重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [语义化版本 SemVer](https://semver.org/lang/zh-CN/)。

> 版本说明：`v0.1.x` 是仓库本身（课程引擎 + 预告片）的发布版本。学习者在自己 Fork 中按周打的里程碑 Tag（如 `v0.2-week1`）由 AI 导师在结课验收时提示，与本仓库的发布版本相互独立。

## [Unreleased]

### 新增
- README（中英文）加入演示动图、一行复制即可运行的安装命令、「常见问题与故障排查」、Release 徽章与「参与贡献」小节；新增「📦 安装」（命令行 / Download ZIP / 在线）与「⚙️ 配置与 API 参考」小节。
- `CONTRIBUTING.en.md` 英文贡献指南；`SECURITY.md` 增加英文版。
- 番外关卡 `curriculum/bonus/`：8 个待认领的设计模式关卡与教案模板；`solutions` 分支用于每周标答与社区解法；`AGENTS.md` 增加两者的读取规则；CONTRIBUTING 增加「贡献方向」。

## [0.1.0] - 2026-12-10

首个公开版本：完整的 5 周课程骨架 + 可在线试玩的 3D 预告片。

### 新增
- **3D 战棋预告片**（`trailer/`，GitHub Pages 在线试玩）：Three.js + KayKit GLB 的地下城沙盘，覆盖课程的核心模式。
  - 三把差异化武器（策略模式）：骑士剑盾（平衡，受到的伤害 −30%）、破军巨剑（纯高攻）、疾风双刃（两段连斩，每段都触发符文）。
  - 背包系统（组合模式）：开局符文都在背包里，拖拽或点击镶嵌；鼠标悬停才显示符文说明；每把武器有各自的符文槽，拆下已镶嵌的符文需要花费金币。
  - 符文按每一击叠加（装饰模式）：烈焰、雷电（破盾）、鲜血（吸血）。
  - 「格挡 → 碎盾 → 护甲 → 扣血」逐节点飘字结算（职责链模式）。
  - 领主战术脚本可在线改写（解释器模式）；按 `Z` 时光沙漏回溯，金币、背包与随机种子一并回滚（备忘录模式）。
  - 按 `C` 打开 Kotlin / Java 代码透视。
- **课程**：精选 16 种设计模式 + 5 大设计原则，5 周路线图；Week 1 新增职责链（Ch24），Week 5 规划解释器（Ch27）。
- **AI 导师宪法**：`AGENTS.md`（大鸟人格、禁代写红线、三级提示阶梯、5-Gate 闯关协议）、`PROGRESS.md` 进度存档、`start-week` / `review-week` 技能。
- **文档与社区**：`docs/CONFIGURATION.md` 配置参考、`CONTRIBUTING.md`、`SECURITY.md`、Issue 模板、`llms.txt`、`.github/copilot-instructions.md`。

### 体验优化
- 画面：4× MSAA + UnrealBloom 辉光 + 暗角，火把与关键光塑造体积感。
- 打击感：相机震动、命中停顿、受击闪白、击退与落地挤压；尊重系统的「减少动态效果」设置。
- HUD：底部装备摘要、右下沙漏、区域徽章；字号下限约 18px@1080p，状态不只靠颜色区分；窄屏下事件横幅自动换行到 Boss 血条下方。
- 界面层级：背包、菜单按栈管理，`Esc` 逐层返回并恢复焦点。

### 缺陷修复
- 阵亡骑士播放完死亡动画后不再重新站起。
- 1024px / 1736px 宽度下事件横幅不再遮挡 Boss 血条。
- 部署后浏览器缓存旧脚本的问题：脚本与模块导入统一加版本号。

### 兼容与迁移
- Three.js 固定在 `0.164.1`，请勿直接升级（后期处理与材质参数依赖该版本）。
- GitHub Pages 只部署 `trailer/`；课程期间的画面升级只改 `dungeon-3d-showcase/`。

### 安装与升级
```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git && cd dungeon-design-patterns && node trailer/server.mjs
```
浏览器打开 <http://localhost:8766>。需要 Node.js 18+；开始 Week 1 还需要 JDK 17+。

[Unreleased]: https://github.com/ChenZhu50/dungeon-design-patterns/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/ChenZhu50/dungeon-design-patterns/releases/tag/v0.1.0
