# ⏳ Week 5 教案（阶段一通关周）：连招宏录制、3D 战斗录像回放与时光沙漏

* **核心模式（2 个）**：**命令模式 (Ch23)**、**备忘录模式 (Ch18)**
* **目标里程碑**：`v1.0-game`（**第一阶段《DungeonCraft 3D》正式通关毕业！** 解锁自定义战术连招宏、整局 3D 战斗录像自动回放、以及任意回合时光沙漏悔棋）

---

## Gate 1 · 大鸟开场直觉校准（读完第 18、23 章后开聊）

1. *“第 23 章路边摊烤羊肉串 vs 正规烤肉店服务员记菜单——把『勇者往前走一步』或『放一个冰霜法阵』从直接调方法变成一个 `GameCommand` 对象揣在列表里，除了能排队执行，还能顺手白嫖哪两个超酷的游戏功能？”*（提示：**连招宏 MacroCommand** 与 **战斗录像回放 Replay**！）
2. *“第 18 章原书讲的就是打 Boss 前存档读档！但大鸟特意强调：**不能破坏 `GameWorld` / `Hero` 的封装性**（也就是说外面的存档管理员 `Caretaker` 不能把英雄的血量、Buff 私房钱全扒光暴露在外面随便改）。在 Kotlin 里怎么设计能让外部只能『保管快照盒子』，只有 `GameWorld` 自己能『拆开快照盒子还原』？”*

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码 (`NaiveDirectController.kt`)**：
   * 前端每发一个请求，`Controller` 直接调 `world.moveHero()` 或 `world.attack()`——执行完就烟消云散，既没有动作历史队列，也没法把“冲锋一步 + 寒冰法阵 + 重剑旋风斩”录制成一键三连招。
   * **破坏封装且残缺的伪存档**：小菜写了一个 `PublicWorldDump`，把英雄和怪物的内部可变字段直接暴露成 `public var` 拷来拷去，而且漏存了地图迷雾探索数组和宝箱开启状态，导致“悔棋回退了血量，但刚开过的宝箱却空了（白嫖刷装备 Bug / 丢道具 Bug）”！
2. **抛出新需求暴击 + 红灯验收单测 (`CommandMementoTest.kt`)**：
   * **测试 1（命令队列与宏连招 `MacroCommand` 验收）**：实现 `MoveCommand`、`AttackCommand`、`CastSkillCommand` 与组合多个子命令的 `MacroCommand`；当宏连招中途某一步非法（如被墙挡住或法力不足）时，能安全中止或结合备忘录原子回滚！
   * **测试 2（备忘录严格封装与时光倒流验收）**：执行 5 个回合的走位、开箱、挂异常状态、扣血后，连续 `undo()` 回退 3 次再重新走另一条路线（自动截断旧未来分支），断言英雄坐标、HP、背包树、怪物状态与迷雾探索图 **100% 比特级精确还原**，且 `HistoryCaretaker` 无法读取或篡改 `WorldMemento` 内部状态字段！
   * **测试 3（全自动录像回放引擎验收）**：记录开局初始种子快照 + 命令历史序列，一键从头重演整场战斗得到完全一致的终局状态！

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 命令模式：`CommandExecutor`（相当于烤肉店服务员 `Invoker`）只认识 `GameCommand.execute(world)`，而在每次 `execute` 前先喊 `HistoryCaretaker` 拍一张 `world.createMemento()` 快照存栈；② 备忘录保护封装绝招：**窄接口对宽接口**（给外部管理员一个空的标记接口 `interface WorldMemento`，真正的快照数据放在 `private data class InternalSnapshot(...) : WorldMemento` 里，只有 `DungeonWorld` 自己认识并能转型还原！）。
* **Lv2**：给出 `GameCommand`、`MacroCommand(private val steps: List<GameCommand>)`、窄接口 `WorldMemento` 与 `HistoryCaretaker` 签名。
* **Lv3**：示范窄接口 `WorldMemento` 的私有实现技巧，把具体命令类、宏命令与录像重放器留给用户实现。

---

## Gate 4 · Agent 自动升级的 3D 视觉奖励（阶段一毕业礼！）

测试全绿后，Agent 完成 `DungeonCraft 3D v1.0` 终极前端升级：
1. **3D 战斗精彩回放剧场（Replay Mode）**：在界面新增 **`🎬 战局回放`** 与 **`⚡ 录制/施放三连招`** 按钮！通关击败第 3 层熔岩领主后，点击“战局回放”，镜头自动切入微距环绕运镜，3D 骑士按玩家刚刚打出的全套 `GameCommand` 队列自动重现整场走位、开箱与旋风斩绝杀！
2. **时光沙漏时间轴滑块**：全部接通后端 Kotlin 的 `HistoryCaretaker`，随时拖动回合滑块在 3D 空间里逆转生死！

---

## Gate 5 · 大鸟双视角 Code Review 与阶段一毕业典礼

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **窄接口 + `private` 实现类 / `internal` 模块可见性**：表扬用标记接口 `sealed interface WorldMemento` 隐藏私有快照类的地道设计。
   * **命令模式在函数式时代的演进**：对比纯动作闭包 `() -> Unit` 与携带元数据（指令名称、可序列化参数供网络传输与录像持久化保存）的 `sealed interface GameCommand` —— 正因为我们要做 **3D 录像回放序列化**，面向对象/代数数据类型的 `GameCommand` 在这里完胜匿名 Lambda！
2. **《DungeonCraft 3D》14 模式满贯毕业总结**：
   * 祝贺“小菜”正式通关 **《DungeonCraft 3D v1.0》**（已通过一款完整的 3D 战棋游戏彻底吃透最契合游戏与交互状态建模的 **14 种经典设计模式 + 5 大面向对象设计原则**）！
   * 协助用户在 `dungeon-server/README.md` 整理架构类图与成果总结，提示打上毕业里程碑 Git Tag `v1.0`，更新 [`PROGRESS.md`](../PROGRESS.md) 宣告本仓库课程圆满结业！
