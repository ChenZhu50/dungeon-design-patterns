# ⚔️ Week 1 教案：多职业武器库与 HDR 无限词条附魔台

* **核心模式（3 个）**：**简单工厂模式 (Ch1)**、**策略模式 (Ch2)**、**装饰模式 (Ch6)**
* **同步设计原则**：第 0 章（OO 基础）、第 3 章（**单一职责 SRP**）、第 4 章（**开放-封闭 OCP**）、第 5 章（**依赖倒转 DIP & 里氏代换 LSP**）
* **目标里程碑**：`v0.2-w1`（初始化 `dungeon-server` Kotlin 工程，打通前后端联调，解锁 4 种武器流派与任意多层附魔叠加）

---

## Gate 1 · 大鸟开场直觉校准（读完第 0~6 章后开聊）

用大鸟幽默接地气的口吻挑 1~2 个问题跟用户过招（不要背概念）：
1. *“书里第 2 章商场搞打折又搞满减，第 6 章小菜穿西装又套大裤衩——为什么单靠『策略模式』还不够，到了第 6 章末尾大鸟非要把『策略 + 装饰』揉到一块儿用？它俩到底谁管什么？”*
   * **校准点**：**策略是“多选一替换内核”**（一把武器底层只能选一种基础流派公式：暴击剑 or 破甲巨剑 or 双持魔刃 or 远程法杖）；**装饰是“在内核外围无限套娃增强”**（选好底子后，想套烈焰+雷电+吸血甚至叠两层烈焰宝石都行，顺序和层数动态自由）。

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **初始化工程**：按 [`docs/ARCHITECTURE_SPEC.md`](../docs/ARCHITECTURE_SPEC.md) 初始化 `dungeon-server`（锁定本机 JDK 17，配置 Ktor 托管 `../dungeon-3d-showcase`）。
2. **投放小菜初版烂代码**：在 `com.dungeon.core.combat.NaiveDamageCalculator.kt` 中写入如下气味浓郁的一锅炖类：
   ```kotlin
   package com.dungeon.core.combat

   /**
    * 小菜第一版伤害计算器：能跑！但策划一改需求就想撞墙……
    */
   class NaiveDamageCalculator {
       fun calculateDamage(
           baseAtk: Int,
           targetArmor: Int,
           targetShield: Int,
           weaponType: String,         // "SWORD", "GREATSWORD", "DUAL_BLADE"
           hasFire: Boolean,
           hasThunder: Boolean,
           hasVampiric: Boolean,
           isCritRoll: Boolean
       ): NaiveHitResult {
           var dmg = baseAtk
           var shieldDmgBonus = 0
           var healSelf = 0

           // 烂点 1：武器创建与流派算法全部硬编码在一个巨型 if-else 里
           if (weaponType == "SWORD") {
               if (isCritRoll) dmg = (dmg * 1.65).toInt()
               dmg = maxOf(1, dmg - targetArmor)
           } else if (weaponType == "GREATSWORD") {
               dmg += 5 // 破甲：无视 targetArmor
           } else if (weaponType == "DUAL_BLADE") {
               dmg = dmg + 8 - (targetArmor / 2)
           } else {
               throw IllegalArgumentException("未知武器: $weaponType")
           }

           // 烂点 2：每加一种附魔就要改函数签名加 Boolean 参数！而且根本没法给同一把剑镶嵌 2 颗烈焰宝石！
           if (hasFire) {
               dmg += 10
           }
           if (hasThunder) {
               dmg += 8
               shieldDmgBonus += 12
           }
           if (hasVampiric) {
               healSelf = maxOf(2, (dmg * 0.28).toInt())
           }
           return NaiveHitResult(dmg, shieldDmgBonus, healSelf)
       }
   }

   data class NaiveHitResult(val damage: Int, val shieldBonus: Int, val lifeSteal: Int)
   ```
3. **抛出新需求暴击 + 红灯验收单测 (`WeaponPipelineTest.kt`)**：
   * 策划新需求：
     1. 新增第 4 种武器流派 **`ARCANE_STAFF`（奥术法杖：射程 2 格，基础法伤加成 +12，无视物理护甲）**；
     2. 新增第 4 种附魔词条 **`FROST`（寒霜附魔：附加 +6 冰伤，并在命中结果中打上 `"CHILLED"` 减速标签）**；
     3. **支持同一种附魔宝石重复镶嵌叠加**（例如同时镶嵌 **2 颗烈焰宝石 + 1 颗寒霜宝石 + 1 颗吸血宝石**，且吸血必须按所有附魔叠加后的总伤害比例计算！）；
     4. 新增新武器或新附魔词条时，**严禁修改已有武器策略类与已有装饰器类的代码**（符合开放-封闭原则）。
   * 编写 `WeaponPipelineTest.kt` 校验上述场景，**停手交棒给用户重构**！

---

## Gate 3 · 三级渐进提示锦囊（仅在用户求助时按级释放）

* **Lv1（职责拆解）**：看看 `calculateDamage` 的那串参数：`weaponType` 决定了“基础这一刀怎么算护甲和暴击”（策略模式），而后面那一串 `Boolean` 是在基础结果上“一层层往外贴特效和增伤”（装饰模式）。至于怎么根据前端传来的 `"ARCANE_STAFF"` 字符串变出具体策略对象？交给第 1 章的简单工厂！
* **Lv2（骨架签名）**：提示提取统一计算接口（让策略和装饰器实现**同一个接口**，这是装饰模式的灵魂！）：
  ```kotlin
  data class CombatContext(val baseAtk: Int, val targetArmor: Int, val isCritRoll: Boolean)
  data class HitResult(
      val totalDamage: Int,
      val shieldBonus: Int = 0,
      val lifeSteal: Int = 0,
      val tags: Set<String> = emptySet()
  )

  interface WeaponAttack {
      val range: Int
      fun execute(ctx: CombatContext): HitResult
  }
  ```
* **Lv3（示范破冰）**：示范 `FireEnchantDecorator` 怎么包裹 `inner: WeaponAttack`，把 `Thunder`、`Vampiric`、`Frost` 与 `WeaponSimpleFactory` 留给用户亲手完成。

---

## Gate 4 · Agent 自动升级的 3D 视觉奖励

当用户的 `WeaponPipelineTest` 全部绿灯后，Agent 自动执行：
1. 将用户的 `WeaponSimpleFactory` + 装饰器组装链挂载到 `dungeon-server` 的 `/api/action` 接口；
2. 升级 `dungeon-3d-showcase`：
   * 底部武器栏新增第 4 个槽位 **`奥术法杖`**（切换时在骑士 `handslot.r` 挂载发光法杖模型，允许点击 **2 格距离** 内的敌人远程释放 `'Spellcast_Shoot'` 飞弹光球！）；
   * 附魔栏新增 **`寒霜易伤`** 按钮与 **“叠层计数徽章（×1 / ×2）”**，叠加多层烈焰时剑身 UnrealBloom 辉光强度与火焰粒子翻倍！

---

## Gate 5 · 大鸟双视角 Code Review 与反模式拷问

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **亮点 ① `by` 类委托消除装饰器样板代码**：原书 Java 必须写一个 `EnchantmentDecorator` 抽象基类把接口所有方法（比如 `range`、`weaponName`）手动转发一遍；在 Kotlin 里直接写：
     `class FireEnchant(private val inner: WeaponAttack, private val bonus: Int = 10) : WeaponAttack by inner` —— 不需要修改的方法自动委托给 `inner`，清爽十倍！
   * **亮点 ② 高阶函数与策略模式**：如果策略接口**只有一个方法**（没有 `range` 等多属性），Kotlin 完全可以用函数类型 `(CombatContext) -> HitResult` 替代一堆单方法策略类；但当策略携带多个内聚属性（攻击距离 `range`、动作类型、伤害公式）时，标准策略接口/密封类依然更清晰。
2. **源码印证**：`java.io.BufferedInputStream(FileInputStream(...))`（教科书级装饰器）与 Kotlin 集合的 `Comparator` 策略。
3. **大鸟反模式拷问**：*“如果咱们游戏从头到尾就只有『普通攻击』和『重击』两种死规矩，且永远不搞宝石自由镶嵌，你还建 8 个类搞工厂+策略+装饰吗？”*（明确边界：简单稳定分支直接用 `when` 表达式，切忌过度设计）。
