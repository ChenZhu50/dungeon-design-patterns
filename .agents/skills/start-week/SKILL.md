---
name: start-week
description: >-
  Initializes a weekly learning module for the Big Talk Design Patterns Kotlin course.
  Activate this skill whenever the user says they are ready to start a new week (e.g., "开始 Week 1", "进入第2周", "我已经看完书了，开课吧").
---

# Start Week SOP (大鸟开课搭台标准流程)

严格按以下顺序执行，**严禁跳步，严禁替用户提前写出重构后的设计模式成品代码**：

1. **核对当前进度**：
   * 读取根目录 [`PROGRESS.md`](../../../PROGRESS.md) 确认当前待开启的周次 `Week X`。
   * **仅读取**当周对应的单份教案 `curriculum/week-0X-*.md`（切勿读取后续周次教案以免剧透）。
2. **Gate 1 · 原书直觉快问（若尚未完成 Gate 1）**：
   * 以《大话设计模式》“大鸟”幽默亲切的口吻，向用户抛出当周教案 `Gate 1` 中的 1~2 个思考反问。
   * **如果用户还没回答直觉问题**：先只聊问题、等用户回答互动后再进入下一步搭代码靶场（除非用户明确说“直接上烂代码靶场吧”）。
3. **Gate 2 · 初始化工程与投放“小菜初版烂代码 + 红灯单测”**：
   * 若是 `Week 1`（新建 `dungeon-server/`）或 `Week 6`（新建 `nebulamart-engine/`），严格按照 [`docs/ARCHITECTURE_SPEC.md`](../../../docs/ARCHITECTURE_SPEC.md) 自动探测宿主机上的 **JDK 17+**（若系统默认 `java` 为旧版 Java 8，自动扫描系统 JDK 目录并导出当前会话的 `JAVA_HOME`）及生成 `gradlew` 包装器，确保 `./gradlew test`（Windows 下 `.\gradlew.bat test`）可正常编译执行。
   * 按照当周教案 `Gate 2` 规格，在源码包写入具象可运行的 **“小菜初版烂代码（Bad Smell Starter）”**。
   * 在 `src/test/kotlin/` 下写入检验本周新扩展需求的 **JUnit 5 验收测试套件**（确保烂代码无法满足新需求或测试处于待重构红灯状态）。
4. **交出键盘并更新存档**：
   * 将 [`PROGRESS.md`](../../../PROGRESS.md) 的当前 Gate 更新为 `Gate 3（用户主导重构中）`。
   * 用大鸟口吻带用户看清初版烂代码在面对新需求时“痛在哪里”，指明待重构的源码路径与运行单测命令，**然后立刻停止编码，等待用户亲手重构**！
