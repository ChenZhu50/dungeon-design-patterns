# 🏆 Week 9 教案（全书大满贯毕业周）：动态促销 DSL 规则解释器、跨境财税访问者与全景总复盘

* **核心模式（2 个）**：**解释器模式 (Ch27)**、**访问者模式 (Ch28)** + **第 29 章（超级模式大赛全书总复盘）**
* **目标里程碑**：`v1.0-mart`（**全课程 9 周 24 模式 + 6 大原则圆满毕业！** 交付极具简历辨识度的运营自定义促销规则 AST 解释引擎与多维跨境财税审计报表访问者）

---

## Gate 1 · 大鸟开场直觉校准（读完第 27、28、29 章后开聊）

1. *“咱们终于杀到《大话设计模式》最后两座大山了！第 27 章解释器模式平时业务用得少，一旦用对地方就是简历上的核武器——以前每次双十一运营搞个新花样：『如果是黑金 VIP，或者购物车满 500 且件数 >= 3，就打 85 折再减 30』，程序员就得连夜改代码重新发版；如果咱们亲手写一个微型 **促销规则 DSL 解释器** 让运营自己敲一行表达式实时生效，需要拆哪几种语法树节点（终结符 vs 非终结符）？”*
2. *“第 28 章男人和女人对成功、失败、恋爱的不同反应——为什么大鸟说**访问者模式（Visitor）适合『数据结构极其稳定，但作用在结构上的操作经常花样翻新』**的场景？放到咱们电商订单结算单里：商品明细种类很稳定（就『国内普通实物』、『跨境保税进口品』、『虚拟会员订阅』三种），但月底财务要算跨境综合税、风控要算毛利合规线、技术要导出 Markdown 和 JSON 对账单——用 Visitor 双分派怎么做到连商品类的一根汗毛都不碰就能无限加新报表？”*

---

## Gate 2 · 投放“小菜初版烂代码”与终极大考需求

1. **投放小菜初版烂代码**：
   * **`NaiveHardcodedPromotions.kt`**：硬编码了 `applyDouble11Rule()`、`apply618Rule()`、`applyBlackFridayRule()` 几十个死方法，运营每改一个门槛数字或 `AND/OR` 组合就得改源码重编译。
   * **`NaiveBloatedLineItems.kt`**：在 `PhysicalGoodsItem`、`CrossBorderBondedItem`、`DigitalVipSubscriptionItem` 三个核心商品类里，塞满了 `calculateCustomsTax()`、`auditProfitMargin()`、`toMarkdownRow()`、`toJsonNode()`、`calculateCarbonFootprint()`……导致商品模型类膨胀到几百行，财务改个报表格式居然要动核心交易商品类（严重违反单一职责与开放-封闭原则）！
2. **抛出终极大考需求 + 红灯验收单测 (`PromoDslAndVisitorTest.kt`)**：
   * **大考 1（手写动态促销 DSL 词法解析与 AST 解释器验收）**：
     支持解析并针对 `CartContext(memberTier, totalCents, itemCount, tags)` 实时求值以下语法规则：
     * 条件布尔表达式：支持 `TIER == 'VIP'`、`TOTAL >= 50000`、`COUNT >= 3`、`HAS_TAG 'NEW_USER'`，以及括号优先级 `(...)`、`AND`、`OR`、`NOT` 非终结符组合！
     * 动作计算表达式：`-> DISCOUNT 0.85`、`-> MINUS 3000`、以及复合动作 `-> DISCOUNT 0.85 MINUS 3000`！
     * 例如输入文本：`"TIER == 'VIP' AND (TOTAL >= 50000 OR COUNT >= 3) -> DISCOUNT 0.85 MINUS 3000"`，解释器自动构建 AST 并算出折后应付金额；遇到非法语法抛出带位置提示的 `DslSyntaxException`！
   * **大考 2（双分派 Visitor 财税核算与多格式对账报表导出验收）**：
     * 清理三种订单结算节点类，使其仅保留自身领域数据与一行 `fun <R> accept(visitor: SettlementVisitor<R>): R`；
     * 独立实现三个无侵入访问者：
       1. `CrossBorderTaxVisitor`（国内实物算 13% 增值税、跨境保税品算 9.1% 跨境综合税、虚拟会员算 6% 现代服务税）；
       2. `GrossMarginRiskAuditVisitor`（识别是否存在倒贴钱的负毛利异常单品并输出审计告警）；
       3. `MarkdownStatementExportVisitor`（生成格式精美的财务结算对账单 Markdown 表格）。

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 解释器分成两小步：先用简单的 Tokenizer 把字符串切成词法 Token 列表，再用**递归下降（Recursive Descent）**拼出 `ConditionExpr`（`OrExpr` -> `AndExpr` -> `NotExpr` -> 括号/原子比较终结符）与 `PricingAction` AST 节点；② 访问者双分派精髓：`item.accept(visitor)` 内部调用 `visitor.visitPhysicalGoods(this)`，把运行时的静态重载绑定变成两次动态多态分派！
* **Lv2**：给出 `ConditionExpression` / `RuleAst` 接口与递归下降优先级拆分提示（`parseOr` 调 `parseAnd`，`parseAnd` 调 `parsePrimary`），以及泛型 `SettlementVisitor<R>` 接口签名。
* **Lv3**：示范 `Tokenizer` 切词与单个原子表达式 `TotalAtLeastExpr`，把 `AND/OR/括号` 组合 AST 与三个财务访问者留给用户冲刺完成！

---

## Gate 4 & Gate 5 · 终极双视角升华、全书 30 章大复盘与简历包装

1. **Java 经典 GoF Visitor vs Kotlin 代数数据类型（`sealed interface` + `when`）巅峰对决**：
   * 这是高级 Kotlin 面试必聊的灵魂话题！大鸟必须带用户透彻对比**“表达式问题（The Expression Problem）”**的二维矩阵：
     * **当节点种类固定（就这 3 种商品），频繁新增操作（加各种税费/报表）时**：
       * 经典 GoF `Visitor` 接口（双分派）与 Kotlin `sealed interface SettlementNode` + 外部独立函数 `when (node) { is Physical -> ... }` 都能做到**不改商品类、编译期强制检查所有商品分支**！而且 Kotlin `sealed` + `when` 甚至连 `accept()` 样板方法都省了！
       * **反过来**，如果需要频繁新增第 4、第 5 种新商品节点，无论 GoF Visitor 还是 `sealed + when` 都会迫使你修改所有已有操作（此时传统多态虚方法反而占优）！能讲透这一层，面试官当场刮目相看！
2. **第 29 章“OOTV 杯超级模式大赛”毕业总检阅**：
   * 带用户回望这 9 周亲手敲出来的两座大厦：
     * **《DungeonCraft 3D v1.0》**（14 个模式：武器策略与附魔装饰、三层生态抽象工厂与刷怪笼深拷贝、万格享元地图与树状组合背包迭代器、形态×元素桥接技能与状态机事件总线、连招回放命令与悔棋备忘录）；
     * **《NebulaMart v1.0》**（10 个模式：高并发雪花单例、插件支付工厂方法与结算模板方法、异构物流防腐适配器、一站式下单门面、手写动态代理 AOP 框架、OkHttp 级可插拔风控职责链、仓配改派调度中介者、运营动态促销 DSL 解释器与跨境财税访问者）。
3. **协助生成简历项目亮点摘要（STAR 法则）**：
   * 在 `nebulamart-engine/README.md` 与 `dungeon-server/README.md` 中帮用户汇总漂亮的架构图与简历 Bullet Points，打上终极毕业 Tag `v1.0-graduation`，更新 [`PROGRESS.md`](../PROGRESS.md) 宣告全课程满分结业！
