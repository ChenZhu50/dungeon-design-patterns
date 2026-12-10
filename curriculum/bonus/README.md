# 🧩 番外关卡 (Bonus Levels)

主线 5 周覆盖了 16 种模式（15 个 GoF 模式 + 简单工厂）。番外关卡把剩下的模式也做进地下城，每关一个模式、一个新玩法，**由社区认领共建**。

> 给 AI 导师：本目录的教案**只在学习者主动要求某一关、并且已学完该关的前置周次时**才读取，读取时也只读那一关。

## 待认领的关卡

| 模式 | 原书章节 | 前置周次 | 游戏里的落点（建议，可以改） | 状态 |
| :--- | :--- | :--- | :--- | :--- |
| 工厂方法 Factory Method | Ch8 | Week 2 | **祭坛**：药水祭坛、卷轴祭坛各自决定产出什么，新增一种祭坛不用改旧代码。正好对照 Week 1 简单工厂的局限 | 🟡 待认领 |
| 模板方法 Template Method | Ch10 | Week 1 | **回合流程骨架**：回合开始 → 行动 → 结算 → 回合结束，每种怪物 AI 只重写其中几步 | 🟡 待认领 |
| 外观 Facade | Ch12 | Week 2 | **一键开新局**：把建造者、刷怪笼、初始装备、存档封装成 `GameSession.newRun(seed)` | 🟡 待认领 |
| 代理 Proxy | Ch7 | Week 3 | **战争迷雾**：没探索的房间用虚拟代理，走近才加载真正的怪物与模型；商人拿到的背包是只读的保护代理 | 🟡 待认领 |
| 适配器 Adapter | Ch17 | Week 2 | **第三方怪物包**：外部 JSON 怪物数据的字段名、坐标系都和自家不一样，适配到 `Monster` 接口 | 🟡 待认领 |
| 单例 Singleton | Ch21 | Week 5 | **全局音效总线 / 游戏时钟**；重点拷问：为什么随机数种子**不该**做成单例（备忘录要回滚它）。对照 Kotlin `object` | 🟡 待认领 |
| 中介者 Mediator | Ch25 | Week 4 | **机关联动**：压力板、闸门、刷怪笼互不引用，全部通过 `DungeonMediator` 协调；和 Week 4 观察者做对比 | 🟡 待认领 |
| 访问者 Visitor | Ch28 | Week 3 | **战报面板**：对单位和背包组合树做伤害统计、估价、存档序列化，元素类一行不改 | 🟡 待认领 |

每一关对应一个带 `new-level` 标签的 [Issue](https://github.com/ChenZhu50/dungeon-design-patterns/issues?q=is%3Aissue+is%3Aopen+label%3Anew-level)，在 Issue 里留言认领，避免撞车。

## 一关需要交什么

只需要**一份教案** `curriculum/bonus/<模式英文名>.md`（例如 `factory-method.md`），照 [`_TEMPLATE.md`](./_TEMPLATE.md) 写，格式和主线 `curriculum/week-0X-*.md` 一致：

1. **Gate 1**：一个让学习者先凭直觉回答的问题，对应原书章节的故事。
2. **Gate 2**：一段**能跑但很烂**的 Kotlin 初版代码 + 一个让它改不动的新需求 + 一组 JUnit 5 红灯测试。
3. **Gate 3**：三级提示（职责拆解 → 接口签名 → 只示范第一个子类）。
4. **Gate 4**：测试全绿后，AI 导师要在 `dungeon-3d-showcase/` 里加什么画面（用 `docs/3D_ASSET_MANIFEST.md` 里已有的模型与动画）。
5. **Gate 5**：Java 经典写法 vs 地道 Kotlin 对照、真实开源项目里的例子、一个「这里其实不该用这个模式」的反问。

**不需要**写前端代码、**不需要**写这一关的答案（答案走 `solutions` 分支，见 [CONTRIBUTING](../../CONTRIBUTING.md#贡献方向)）。

## 规则

- 只用 `docs/3D_ASSET_MANIFEST.md` 里已有的模型和动画；要新增模型请先开 Issue，并且只接受 CC0 资产。
- 不改 `trailer/`，不改主线 5 周的教案。
- 领域代码（`com.dungeon.core`）里不出现前端词汇，接口沿用 `docs/ARCHITECTURE_SPEC.md` 的 JSON 协议；需要新的 `actionType` 或事件，在教案里写清楚。
