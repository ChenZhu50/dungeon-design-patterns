# ⚡ Week 4 教案：“形态×元素”技能搓招台、角色状态机与成就总线

* **核心模式（3 个）**：**桥接模式 (Ch22)**、**状态模式 (Ch16)**、**观察者模式 (Ch14)**
* **同步设计原则**：第 22 章（**合成/聚合复用原则 CARP** —— 优先使用对象组合/聚合，而不是类继承）
* **目标里程碑**：`v0.8-w4`（解锁 `3 种施法形态 × 3 种元素 = 9 种` 自由组合 3D 主动技能、角色冰冻/灼烧/Boss 二阶段狂暴状态机、以及无耦合连杀成就弹窗总线）

---

## Gate 1 · 大鸟开场直觉校准（读完第 14、16、22 章后开聊）

1. *“第 22 章手机品牌（诺基亚/摩托罗拉）乘以手机软件（通讯录/小游戏），如果死磕继承树会产生多少子类？现在咱们策划要做一个主动技能搓招台：**施法空间形态**有 3 种（近战横扫扇形、远程直线飞弹、周围 3×3 范围法阵），**元素内核**有 3 种（烈火灼烧、寒冰冻结、雷电破盾），下周还想再加『暗影』和『神圣』两种元素——用继承怎么死？用桥接怎么破？”*
2. *“策略模式和状态模式长得跟双胞胎似的（类图几乎一模一样）！那第 16 章小菜从上午精神抖擞一步步滑向晚上加班崩溃，它跟第 2 章主动选打折策略的核心区别到底在哪？”*
   * **校准点**：策略是**客户端主动挑选并注入算法**（玩家主动选暴击剑）；状态是**对象随着内部条件变化自动在状态之间流转跃迁，且不同状态下整套行为（能不能走、能不能砍、回合初掉不掉血）全变了**！

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码**：
   * **`NaiveSkillHierarchy.kt`（类爆炸继承树）**：硬写了 `FireSlashSkill`、`IceSlashSkill`、`FireProjectileSkill`、`IceProjectileSkill`、`FireNovaSkill`……9 个子类里充满重复的坐标范围计算代码！
   * **`NaiveActorTurnLogic.kt`（状态面条 `if-else` + 硬编码耦合副作用）**：
     ```kotlin
     // 烂点 1：满屏状态枚举布尔判断，加一个“潜行必暴”状态要改 5 个方法！
     fun actOnTurnStart(actor: NaiveActor) {
         if (actor.state == "DEAD") return
         if (actor.state == "FROZEN") {
             println("被冰冻跳过回合，解冻恢复正常")
             actor.state = "NORMAL"
             return
         } else if (actor.state == "BURNING") {
             actor.hp -= 8
             if (actor.hp <= 0) actor.state = "DEAD"
         } else if (actor.state == "BOSS_PHASE1" && actor.hp < actor.maxHp / 2) {
             actor.state = "BOSS_BERSERK"
             actor.atk *= 2
         }
         // 烂点 2：战斗核心类直接耦合成就系统、音效系统、传送门系统！
         achievementManager.checkKillCount()
         soundPlayer.playHit()
         uiLogger.appendLog("...")
     }
     ```
2. **抛出新需求暴击 + 红灯验收单测 (`SkillStateEventTest.kt`)**：
   * **测试 1（桥接模式正交扩展验收）**：不修改任何已有技能形态类，新增第 4 种元素 **`VENOM`（剧毒元素）**，立即自动支持 `顺劈+剧毒`、`直线飞弹+剧毒`、`3×3 法阵+剧毒` 三种技能并正确命中各自网格坐标上的敌人！
   * **测试 2（角色状态机自动跃迁验收）**：实现 `NormalState`、`FrozenState`（无法移动攻击，吃一回合后自动流转回 `NormalState`）、`BurningState`（持续 2 回合扣血）、`BerserkState`（Boss 血量 `< 50%` 受击后自动跃迁进入二阶段狂暴：伤害 `×1.5` 且免疫冰冻！）与 `DeadState`。
   * **测试 3（观察者领域事件总线解耦验收）**：战斗引擎完全不持有 `AchievementSystem` 或 `PortalController` 引用，仅向 `GameEventBus` 发布 `EnemyKilledEvent` / `BossEnragedEvent`，各订阅者自动解锁“初露锋芒/屠魔勇士”成就并激活过关楼梯。

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 桥接模式：左边抽象 `SkillDeliveryShape`（只管算出打在棋盘哪几个 `(gx, gz)` 坐标上），右边桥接持有 `SkillElementEffect`（只管对命中的倒霉蛋扣多少血、挂什么异常状态）；② 状态模式：让每个 `CombatState` 对象自己决定 `onTurnStart(unit)`、`canAct()`、`modifyOutgoingDamage()` 和下一个状态是谁；③ 观察者模式：建一个泛型的 `EventBus` 支持按事件类型订阅 Lambda 或 `GameEventListener`。
* **Lv2**：给出 `abstract class BridgedSkill(protected val element: ElementEffect)`、`CombatState` 接口与 `GameEventBus` 签名骨架。
* **Lv3**：示范 `FrozenState` 的完整状态流转，其余状态、桥接技能与观察者订阅者由用户独立完成。

---

## Gate 4 · Agent 自动升级的 3D 视觉奖励

测试全绿后，Agent 升级 3D 前端：
1. **底部新增“形态×元素”搓招面板**：玩家任选 `[顺劈 / 飞弹 / 法阵] × [火 / 冰 / 雷 / 毒]`，点击地面即可施放对应的 **3D 扇形火焰斩、3D 直线飞行冰锥、或 3×3 全屏雷暴光柱阵**！
2. **3D 异常状态视觉反馈**：被冰冻的骷髅全身覆盖半透明冰晶材质定格不动；Boss 半血触发 `BossEnragedEvent` 时播放 `'Taunt'` 咆哮动作、体型微涨 15% 并冒出红色狂暴气焰；右上角弹出金色 **“成就解锁 Toast 徽章”**！

---

## Gate 5 · 大鸟双视角 Code Review 与反模式拷问

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **`sealed interface CombatState` + 穷举 `when`**：对比纯粹面向对象状态类分派（扩充新状态零修改）与 Kotlin 函数式 `sealed class` 状态机（一眼看清全局状态流转图，编译器保证绝不漏分支）各自的适用权衡。
   * **观察者与内存泄漏警示**：提醒在真实 Android/服务端长生命周期总线中忘记 `unsubscribe` 导致的内存泄漏问题。
2. **源码印证**：JDBC `DriverManager` 与各数据库 `Driver`（经典桥接）、Spring `ApplicationEventPublisher`（观察者）。
3. **大鸟反模式拷问**：*“如果一个开关只有 `ON` 和 `OFF` 两个状态，且未来一万年都不可能有第三个状态，抽三个 `State` 类是不是走火入魔？”*
