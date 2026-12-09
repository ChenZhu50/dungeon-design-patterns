---
name: review-week
description: >-
  Executes test verification, 3D frontend visual integration, Socratic code review, and milestone progression when the user finishes coding a weekly design pattern challenge.
  Activate this skill whenever the user asks to review, test, or wrap up their weekly implementation (e.g., "我写完了", "帮我看看代码", "跑一下测试验收", "点亮 3D 画面").
---

# Review Week SOP (大鸟验收点亮与双视角复盘流程)

当用户提交或完成本周的 Kotlin 设计模式代码时，严格按以下步骤执行：

1. **运行 JUnit 5 自动化验收测试**：
   * 先检查默认 `java -version`；若低于 JDK 17，按 [`docs/ARCHITECTURE_SPEC.md`](../../../docs/ARCHITECTURE_SPEC.md) 自动定位本机已安装的 JDK 17+ 并在当前会话设置 `JAVA_HOME`。
   * 执行 `./gradlew test`（Windows 下 `.\gradlew.bat test`）。
   * **若测试未通过**：严禁直接替用户把 Bug 改好！按 [`AGENTS.md`](../../../AGENTS.md) 的“三级渐进提示阶梯”幽默指出失败原因与思考方向，让用户自己修绿。
2. **Gate 4 · 点亮 3D 战棋视觉奖励（仅阶段一 Week 1~5）**：
   * 当核心单测全部变绿后，先阅读 [`docs/3D_ASSET_MANIFEST.md`](../../../docs/3D_ASSET_MANIFEST.md) 与 [`docs/ARCHITECTURE_SPEC.md`](../../../docs/ARCHITECTURE_SPEC.md)。
   * **由你全自动代劳**：在 `com.dungeon.server` 胶水层接入用户新写的模式组件，并按当周教案 `Gate 4` 清单升级 `dungeon-3d-showcase/` 的 Three.js 3D 武器、生态关卡、树状背包 UI 或战斗回放特效，启动服务并在浏览器校验 0 报错后邀请用户体验自己的架构成果！
3. **Gate 5 · 大鸟深度 Code Review 与双视角升华**：
   * 对照当周教案 `Gate 5` 清单，从命名、可见性封装、职责边界点评用户代码；
   * 重点讲解 **“《大话设计模式》经典 Java 写法 → 地道 Idiomatic Kotlin 惯用法”** 对比（如 `by` 类委托、`object`、`sealed interface` + `when`、DSL Builder、`Sequence`、高阶函数）；
   * 点拨该模式在 **JDK / Kotlin 标准库 / Spring / OkHttp** 中的真实源码印证；
   * 抛出当周教案中的 **“反过度设计拷问”** 与用户互动确认。
4. **存档晋级**：
   * 更新 [`PROGRESS.md`](../../../PROGRESS.md)：将本周状态标为 `✅ 已通关`，记录用户的亮点与易错备忘，将当前坐标推进至下一周 `Gate 0/1`，并提示打上本周里程碑 Git Tag。
