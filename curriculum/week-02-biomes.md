# 🌋 Week 2 教案：三层主题生态关卡、随机地牢生成与怪物刷怪笼

* **核心模式（3 个）**：**抽象工厂模式 (Ch15)**、**建造者模式 (Ch13)**、**原型模式 (Ch9)**
* **目标里程碑**：`v0.4-w2`（从单房间进化为 **3 层连续闯关地牢**：幽暗地墓 → 极寒冰窟 → 熔岩地狱，支持随机房间布局生成与刷怪笼深拷贝批量刷怪）

---

## Gate 1 · 大鸟开场直觉校准（读完第 9、13、15 章后开聊）

1. *“第 9 章小菜复印简历，改了新简历的工作经历，怎么把上一份简历也给篡改了？在咱们 Kotlin 里，很多新手以为 `data class` 自带一个 `.copy()` 方法就万事大吉了——你猜猜如果怪物身上背着一个 `mutableListOf("护盾词条")` 的 Buff 列表，调 `.copy()` 刷出 5 只怪会发生什么惨剧？”*
2. *“第 15 章讲换数据库，放到咱们 3 层地牢里：第一层是幽暗骷髅墓穴，第二层是极寒冰窟，第三层是熔岩地狱——怎样从架构上保证绝不会在熔岩地狱的宝箱里开出冰霜药水、或者刷出寒冰史莱姆？”*

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码 (`NaiveFloorGenerator.kt`)**：
   * **烂点 1（跨生态混搭 Bug）**：生成关卡时到处散落着 `if (floorTheme == "ICE") ... else if (floorTheme == "LAVA")` 来分别 new 小怪、new 关底领主、new 地面陷阱、new 生态宝箱——故意在代码里留一个手滑 Bug（熔岩层忘了改宝箱分支，刷出了寒冰陷阱）。
   * **烂点 2（多参数望远镜构造函数灾难）**：`DungeonFloor` 构造函数塞了 11 个参数 `(width, height, hasShrine, trapCount, chestCount, bossPos, entrancePos, lightingTheme, ...)`，调用处一排 `true, 3, 1, ...` 根本看不懂谁是谁，且没有连通性兜底校验（可能生成把出生点堵死的死路地图）。
   * **烂点 3（`data class.copy()` 浅拷贝血案）**：
     ```kotlin
     data class MonsterUnit(
         var id: String,
         val name: String,
         var hp: Int,
         val buffs: MutableList<String>, // 致命可变引用！
         val dropTable: MutableList<String>
     )
     // 小菜刷怪笼：直接调 copy() 刷出 3 只精英巡逻怪
     fun spawnSquad(template: MonsterUnit): List<MonsterUnit> =
         (1..3).map { idx -> template.copy(id = "mob-$idx") }
     ```
2. **抛出新需求暴击 + 红灯验收单测 (`FloorCreationTest.kt`)**：
   * **测试 1（原型深拷贝验收）**：从精英怪原型克隆出 `mob-1` 和 `mob-2`，击碎 `mob-1` 的 `"ARCANE_SHIELD"` Buff 或修改其掉落表，断言 `mob-2` 和原始母版的 Buff 与掉落表**毫发无损**！
   * **测试 2（抽象工厂成套一致性验收）**：扩展第 3 套生态族 **`CRYPT`（幽暗古墓：骷髅士兵 + 亡灵死骑领主 + 尖刺陷阱 + 古墓遗物箱）**，只需传入 `BiomeFactory` 接口即可一键产出整套同主题实体，零 `if-else` 分支污染。
   * **测试 3（建造者分步校验验收）**：构建复杂关卡与开局角色配置，若未设置出口或起点与 Boss 之间无连通路径，`build()` 必须自动打通走廊或抛出明确构建异常。

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：三件事分开治！①“同一主题的一整家子对象必须配套出生”找 **抽象工厂**；②“一个复杂大对象需要分七八步组装、最后一步还要检查合法性”找 **建造者（以及 Director 指挥者决定简单层 vs 地狱层建造配方）**；③“拿捏好属性的精英怪当母版批量影分身”找 **原型模式**。
* **Lv2**：给出 `DungeonBiomeFactory`（含 `createMinionPrototype()`, `createBoss()`, `createHazard()`, `createChestLoot()`）、`MonsterPrototype.deepClone(newId: String)` 与 `DungeonFloorBuilder` 的签名提示。
* **Lv3**：示范 `IceBiomeFactory` 的完整实现，把 `LavaBiomeFactory`、`CryptBiomeFactory` 及深拷贝逻辑留给用户。

---

## Gate 4 · Agent 自动升级的 3D 视觉奖励

测试全绿后，Agent 升级 3D 前端（参见 [`docs/3D_ASSET_MANIFEST.md`](../docs/3D_ASSET_MANIFEST.md)）：
1. 拉取 KayKit `stairs_walled.gltf.glb` 放入 `assets/`：击败当层领主后，右上角地砖降下 **3D 发光下楼石梯**！
2. 玩家踩上石梯即可真实闯关穿梭 **第 1 层（幽暗古墓紫雾）→ 第 2 层（极寒冰窟飘雪）→ 第 3 层（熔岩地狱火星）**，且每层刷出由原型模式克隆的 **2~3 只独立巡逻精英小队**！

---

## Gate 5 · 大鸟双视角 Code Review 与反模式拷问

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **具名默认参数 vs Type-Safe DSL Builder**：在 Kotlin 里，如果只是参数多、没有复杂的跨步骤状态组装，直接用主构造函数的**具名参数 + 默认值**就能平替 80% 的传统 Java Builder！而当构建过程真的包含分步 DSL 逻辑（如添加多个房间、自动铺设走廊并最终校验连通图）时，用 Kotlin 带接收者的 Lambda（`buildDungeonFloor { size(8, 8); addShrine(); connectRooms() }`）比 Java 链式 `.setX().setY().build()` 优雅得多！
   * **不可变集合防御浅拷贝**：除了手写深拷贝外，在 Kotlin 中尽量在领域模型里使用不可变 `List<Buff>` 配合状态演进，能从根源上减少可变引用共享 Bug。
2. **源码印证**：JDK `StringBuilder` / OkHttp `Request.Builder`（建造者）、Spring 跨环境 Bean 族配置（抽象工厂）。
3. **大鸟反模式拷问**：*“如果一个普通 `User(name, age, email)` 类没有任何复杂的分步构建校验，你在 Kotlin 里还照搬 Java 写个 50 行的静态内部 `User.Builder` 类，同事会怎么看你？”*
