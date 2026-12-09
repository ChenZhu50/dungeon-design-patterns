# ⛓️ Week 8 教案：可热编排多级风控审批链与智能仓配调度控制塔

* **核心模式（2 个）**：**职责链模式 (Ch24)**、**中介者模式 (Ch25)**
* **目标里程碑**：`v0.8-w8`（构建对标 OkHttp 拦截器链的可插拔电商风控与分级退款审批流水线，以及解耦“仓/骑手/商家/买家”四方异常改派的星型履约调度中枢）

---

## Gate 1 · 大鸟开场直觉校准（读完第 24、25 章后开聊）

1. *“第 24 章小菜加薪 500 块经理批不了转总监、总监批不了转总经理——这叫『纯职责链（找到一个人拍板就结束）』。但在咱们真实后端框架（比如 Servlet `Filter` 或纯 Kotlin 写的名作 **OkHttp 拦截器链**）里，还有一种更常用的『管道式职责链（每个风控节点都检查一道，全通过才放行，甚至还能在返回路上做后置处理）』！你觉得大促期间运营想临时把『羊毛党设备指纹耗时校验』关掉降级保可用性，职责链怎么瞬间显神威？”*
2. *“第 25 章联合国调停各国纠纷——放到咱们订单发货履约异常场景：『1号主仓突然盘点发现缺货』，需要改派『2号邻近仓』补发、通知『同城骑手系统』取消原取件单并重算路线、通知『商家工作台』扣减备货分、给『买家消息中心』发延时补偿券。如果不设中介者，让这四个模块互相持有引用互相调，类图会长成什么鬼样子？”*

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码**：
   * **`NaiveRiskAndRefundService.kt`（200 行僵硬风控面条 `if-else`）**：
     把“黑名单校验 → 高频防刷限流 → 库存水位校验 → 大额优惠券防薅校验 → 退款金额 `< 100` 系统自动秒退 / `100..2000` 店长审批 / `> 2000` 财务总监审批”全写死在一个巨型方法里，不仅没法在单元测试里单独测某一个风控规则，也没法在双十一高峰期动态摘除某个非核心耗时风控节点。
   * **`NaiveSpaghettiFulfillment.kt`（网状紧耦合灾难）**：
     `WarehouseNode` 直接持有 `RiderSystem`、`MerchantDesk`、`BuyerNotifier`；`RiderSystem` 又反过来持有 `WarehouseNode` 和 `BuyerNotifier`（双向循环引用！），改一个骑手拒单改派逻辑要在 4 个类里来回跳！
2. **抛出新需求暴击 + 红灯验收单测 (`RiskChainAndMediatorTest.kt`)**：
   * **测试 1（动态可插拔风控与分级退款审批链验收）**：
     * 支持通过配置列表动态组装风控拦截链（如 `[BlacklistInterceptor, RateLimitInterceptor, CouponAbuseInterceptor, TieredApprovalInterceptor]`）；
     * 任一风控节点命中风险立即短路拦截并返回精确拒单原因码；
     * 运行时动态开启“大促降级开关（移除非核心的 `CouponAbuseInterceptor`）”无需修改任何节点类即可生效；
     * 售后退款按金额阶梯正确流转至 `AutoBotApprover`、`StoreManagerApprover` 或 `FinanceDirectorApprover`。
   * **测试 2（星型履约调度中介者零网状耦合验收）**：
     * `WarehouseColleague`、`RiderColleague`、`MerchantColleague`、`BuyerColleague` 四方组件**彼此之间零直接引用**（架构测试通过反射检查字段类型：任何 Colleague 内部只允许持有 `FulfillmentMediator` 接口，不得持有其他 Colleague 引用！）；
     * 完整跑通两条复杂协同剧本：① **主仓缺货自动改派邻近仓 + 骑手重派 + 买家发补偿券**；② **骑手途中车辆故障上报 → 中介者呼叫备用骑手接力 + 同步更新买家预计送达时间**。

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 职责链有两种经典写法：原书的“链表指针式（`nextHandler: Handler?`）”和现代 Kotlin 工业界最火的 **OkHttp 索引游标式 `Chain.proceed(request)`**（强烈推荐体验或对比这两种写法！）；② 中介者模式：所有参与方遇到变故只管往控制塔发事件 `mediator.notify(sender, FulfillmentSignal.OUT_OF_STOCK)`，跨方编排逻辑全部收拢在 `FulfillmentDispatchHub` 里。
* **Lv2**：给出 `RiskInterceptor` + `RiskChain`（OkHttp 风格游标链）与 `FulfillmentMediator` + `sealed interface FulfillmentSignal` 骨架。
* **Lv3**：示范 `BlacklistInterceptor` 与 `RealRiskChain.proceed()` 的核心 10 行推进代码，把其余风控/审批节点与履约调度中介者留给用户实现。

---

## Gate 4 & Gate 5 · OkHttp 纯血 Kotlin 源码印证与大鸟深度复盘

1. **工业级 Kotlin 源码天花板对标 —— OkHttp `RealInterceptorChain`**：
   * Square 公司的 **OkHttp 4.x/5.x 是全球最著名的纯 Kotlin 开源项目之一**！大鸟在 Gate 5 必须带用户欣赏 OkHttp `Interceptor` 与 `RealInterceptorChain.copy(index = index + 1).proceed(request)` 的设计：为什么这种“不可变游标拷贝链”比传统 `setNext()` 有状态单向链表在**多线程并发复用同一套拦截器实例**时安全百倍！（直击大厂高级面试痛点！）。
2. **中介者 vs 观察者的边界辨析**：
   * 观察者是“一对多单向广播，发布者根本不管谁在听”（适合发积分、记日志）；中介者是“多方有明确业务编排与状态协调规矩的控制塔”（适合缺货改派仓配协同、聊天室、GUI 多控件联动）。
3. **大鸟反模式拷问**：*“中介者把网状耦合解开了，但如果把全公司所有八竿子打不着的业务逻辑全塞进同一个 `GodMediator` 上帝类里，会发生什么恐怖故事？”*（警惕中介者膨胀成无法维护的上帝对象，需按限界上下文拆分）。
