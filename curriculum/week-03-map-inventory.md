# 🎒 Week 3 教案：大型网格享元池与 3D 树状背包战利品

* **核心模式（3 个）**：**享元模式 (Ch26)**、**组合模式 (Ch19)**、**迭代器模式 (Ch20)**
* **目标里程碑**：`v0.6-w3`（解锁可视化树状背包抽屉与宝箱嵌套战利品系统，优化万格大型地牢地形享元内存池，实现 BFS 战棋移动范围高亮遍历）

---

## Gate 1 · 大鸟开场直觉校准（读完第 19、20、26 章后开聊）

1. *“第 26 章讲享元模式最核心的一刀是切分**『内部状态（Intrinsic）』**和**『外部状态（Extrinsic）』**——放到咱们地牢的 10,000 块石砖上，哪些属性是全天下所有熔岩格都能共享一份的？哪些属性是每块砖必须自己单独揣着的？”*
2. *“你在地牢里打开一个『黄金军备箱』，里面除了装着一把大剑和 50 金币，居然还套着一个『炼金药水小皮袋』（皮袋里又装着 2 瓶绿药和 1 瓶蓝药）。怎么设计能让 `totalWeight()` 和 `totalGoldValue()` 算单件物品和算整棵大箱子完全不用写两套逻辑？”*

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码**：
   * **`NaiveFatTileMap.kt`（内存爆炸版地图）**：每生成一个格子 `FatTile(x, z, textureBytes = ByteArray(4096), soundName, walkable, hazardDamage, explored)`，每个格子都各自 new 一份 4KB 地形纹理与静态配置数组——模拟预热 50 张 `100 × 100` 地牢地图时瞬间吃光几百 MB 内存！
   * **`NaiveBagManager.kt`（不支持嵌套且硬编码暴露内部结构的背包）**：分别用 `List<Item>` 和 `Map<String, List<Item>>` 硬写死“最多只能一层袋子套物品”，一旦出现三层嵌套（大宝箱 → 符文盒 → 宝石袋 → 红宝石）直接算错总负重；且外部代码直接拿到内部私有 `ArrayList` 乱遍历。
2. **抛出新需求暴击 + 红灯验收单测 (`MapAndInventoryTest.kt`)**：
   * **测试 1（享元池共享唯一性验收）**：构建 `100 × 100`（10,000 格）地图，断言底层地形元数据实例总数 **`<= 6` 个**（通过引用相等 `===` 断言任意两块石墙格指向同一个 `TileIntrinsicType` 实例），而每格的 `(x, z, explored)` 互不干扰！
   * **测试 2（组合模式任意深度递归验收）**：构建 3 层嵌套背包树（主背包 → 战利品礼盒 → 炼金小袋 → 药水/装备单品），统一调用 `InventoryNode.weight()` 与 `value()` 精确汇总。
   * **测试 3（多策略自定义迭代器验收）**：不暴露背包树内部子节点集合，提供两种遍历器：① **深度优先扁平化叶节点迭代器**（只筛出所有稀有度 `>= EPIC` 的可用单品）；② **地牢网格 BFS 曼哈顿可达范围迭代器**（给定勇者坐标与移动力 `movePoints = 2`，自动绕开石墙遍历出所有可走到的格子！）。

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 把 `FatTile` 劈成两半：不变的 `TileType` 放进 `TileFlyweightFactory` 缓存池复用，变的 `(gx, gz, explored)` 留在轻量级 `GridCell` 里；② 让 `SingleItem`（叶子）和 `ItemContainer`（树枝容器）都实现同一个 `InventoryComponent`；③ 用迭代器封装 DFS 栈或 BFS 队列。
* **Lv2**：给出 `TileFlyweightFactory.getType(kind: TileKind)`、`InventoryComponent` 接口及 `Iterator<InventoryItem>` / `Iterable` 骨架。
* **Lv3**：示范 `ItemContainer` 的组合递归求和，把享元池工厂与稀有度/BFS 迭代器留给用户实现。

---

## Gate 4 · Agent 自动升级的 3D 视觉奖励

测试全绿后，Agent 升级 3D 前端：
1. **3D 战棋蓝色移动范围网格**：利用用户写的 **BFS 可达范围迭代器**，当鼠标悬停在骑士身上或轮到玩家回合时，3D 地面自动高亮所有绕过石柱后的合法移动格与红色可攻击格！
2. **可视化暗黑风树状背包抽屉**：在右上角新增 **`背包`** 按钮，点开即可直观看到树形嵌套的战利品容器、总负重条，并支持直接点击背包里的绿药水饮用（播放 `'Use_Item'` 骨骼动画）！

---

## Gate 5 · 大鸟双视角 Code Review 与反模式拷问

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **`sealed interface` 组合树**：相比传统透明组合模式在叶子节点里写一堆 `throw UnsupportedOperationException("单品不能 add 子节点")`，Kotlin 用 `sealed interface InventoryNode` 搭配安全组合设计既优雅又类型安全。
   * **`sequence { yield(...) }` 协程惰性迭代器**：在 Java 里手写一棵树的 DFS `Iterator` 需要自己维护显式 `Stack` 保存遍历上下文，写起来极容易出 Bug；而在 Kotlin 里只需 5 行 `sequence { for (c in children) yieldAll(...) }` 就能由编译器状态机自动生成零内存浪费的惰性迭代器！（一定要让用户先理解传统 `hasNext/next` 状态机，再领略 `sequence` 的惊艳！）。
2. **源码印证**：JVM `Integer.valueOf(-128..127)` 缓存池与字符串常量池（享元模式本尊）、UI 视图树 `View` 与 `ViewGroup`（组合模式）。
3. **大鸟反模式拷问**：*“如果你的系统总共就实例化 50 个对象，为了省那几 KB 内存专门拆出内部状态和外部状态搞享元池，划算吗？”*（享元会增加系统复杂度，仅在海量细粒度重复对象实测成为内存瓶颈时才出手）。
