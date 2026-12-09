# 🛡️ Week 7 教案：异构外部生态适配、一站式交易门面与手写动态代理 AOP

* **核心模式（3 个）**：**适配器模式 (Ch17)**、**外观模式 (Ch12)**、**代理模式 (Ch7 —— 后端简历王牌：手写动态代理 AOP)**
* **同步设计原则**：第 11 章（**迪米特法则 LoD / 最少知识原则** —— 只与你的直接朋友通信）
* **目标里程碑**：`v0.6-w7`（构建跨境异构物流防腐层、收敛一站式下单门面、手写一套支持 `@RequireRole` / `@Idempotent` / `@TimedAudit` 注解的无侵入动态代理 AOP 拦截器！）

---

## Gate 1 · 大鸟开场直觉校准（读完第 7、11、12、17 章后开聊）

1. *“姚明刚去 NBA 需要翻译（适配器），咱们做电商中台也得接顺丰老旧 XML 接口和海外 FedEx 英文结构体接口——为什么大厂架构师总嘴里念叨**『防腐层（Anti-Corruption Layer）』**？它跟第 17 章适配器是什么关系？”*
2. *“装饰模式（Week 1 学的）和代理模式（第 7 章）都是『包着一个同接口对象转发调用』，面试十有八九会问它俩到底啥区别！而且今天咱们要玩票大的：不准在业务支付和改价代码里写一行权限判断和耗时日志，怎么靠**动态代理**把它们变魔术似地织进去（也就是 Spring AOP 的老底）？”*

---

## Gate 2 · 投放“小菜初版烂代码”与新需求暴击

1. **投放小菜初版烂代码 (`NaiveOrderController.kt` & `ThirdPartySdks.kt`)**：
   * Agent 预先在 `external` 包提供两个**不可修改**的模拟第三方 SDK 类：
     * `LegacySfXmlSdk`（方法名叫 `createWaybillXml(xmlPayload: String): Int`，返回 `100` 代表成功，字段全是拼音/旧格式）；
     * `GlobalFedexV3Sdk`（方法名叫 `dispatchParcel(weightKg: Double, zipCode: String, cents: Long): FedexTicket`）。
   * **烂点 1（严重违背迪米特法则 + 异构 SDK 污染核心域）**：下单入口直接按顺序手动调用 `inventorySubSystem.check()` → `inventorySubSystem.lock()` → `couponSubSystem.verify()` → `paymentProcessor.pay()` → 然后在业务代码里直接 `if (region == "CN") sfSdk.createWaybillXml(...) else fedexSdk.dispatchParcel(...)` 拼字符串！
   * **烂点 2（横切关注点硬编码入侵）**：`MerchantAdminServiceImpl` 的 `adjustProductPrice()`、`issueManualRefund()`、`exportSensitiveUsers()` 三个方法开头全都复制粘贴了：
     `if (currentUser.role != "ADMIN") throw SecurityException(...)`、`if (executedRequestIds.contains(reqId)) throw DuplicateRequestException(...)`、`val start = System.nanoTime() ... println("耗时...")`！业务代码只有 3 行，权限/防重/监控套话占了 20 行！
2. **抛出新需求暴击 + 红灯验收单测 (`GatewayAndAopProxyTest.kt`)**：
   * **测试 1（适配器防腐层验收）**：定义干净的内部领域接口 `ShippingGateway`，分别编写顺丰与 FedEx 适配器（不得修改 `external` 包下的第三方 SDK 源码），统一处理单位换算与异常翻译。
   * **测试 2（外观模式收敛验收）**：封装 `OrderCheckoutFacade`，使外部调用方只需与 `OrderCheckoutFacade` 一个朋友打交道即可完成“锁库存 → 结算支付 → 预约对应区域物流 → 返回统一履约单”。
   * **测试 3（手写轻量级 AOP 动态代理引擎验收 —— 核心挑战！）**：
     定义注解 `@RequireRole("ADMIN")`、`@Idempotent`、`@TimedAudit`，编写通用的 `AopProxyFactory.wrap<T>(target: T, auditCollector: ...): T`（基于 JVM `java.lang.reflect.Proxy` `InvocationHandler`）：
     * `MerchantAdminServiceImpl` 里**只保留纯粹的 3 行核心业务逻辑**；
     * 通过代理对象调用时：普通角色调用 `@RequireRole("ADMIN")` 方法自动抛出 `AccessDeniedException`；同一 `requestId` 重复提交 `@Idempotent` 方法自动拦截防重；所有 `@TimedAudit` 方法自动将方法名与微秒耗时写入 `AuditCollector`！

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 适配器就是“左手实现咱们自己的干净接口 `ShippingGateway`，右手抱紧难用的第三方 SDK 实例做参数翻译”；② 外观模式就是给那四五个复杂的子系统请一个“大堂接待经理 `CheckoutFacade`”；③ 动态代理核心：利用 `Proxy.newProxyInstance(cls.classLoader, arrayOf(cls)) { _, method, args -> ... }` 在反射调用 `method.invoke(target, ...)` 前后检查方法（或实现类对应方法）上的注解！
* **Lv2**：提醒 JVM 动态代理的一个经典细节坑：**接口方法上的注解 vs 实现类方法上的注解**怎么拿，以及 `InvocationTargetException` 拆包（`e.targetException`）——如果反射 `method.invoke` 内部业务抛出了异常，必须抛出 `e.cause / e.targetException`，否则单测捕获到的是被包装后的反射异常！
* **Lv3**：示范 `@TimedAudit` 在 `InvocationHandler` 中的拦截与 `InvocationTargetException` 拆包，把 `@RequireRole`、`@Idempotent` 防重锁以及两个物流适配器留给用户亲手攻克。

---

## Gate 4 & Gate 5 · 源码对标与大鸟深度复盘

1. **Java 教材 vs 地道 Kotlin 升华**：
   * **装饰 vs 代理的本质区分**：装饰侧重**调用方主动组装叠加强化业务功能**（不知道具体叠几层）；代理侧重**控制访问、隔离与非业务横切面拦截**（调用方往往以为自己调的就是原对象）。
   * **Kotlin `by` 静态类委托 vs JVM 动态代理**：如果只代理某**一个**特定接口，Kotlin `class SecureServiceProxy(private val real: AdminService) : AdminService by real` 比 Java 静态代理省事太多；但如果要为**全系统成百上千个不同 Service 接口**统一织入 `@Idempotent` / `@Transactional`，就必须上 JVM 动态代理（或字节码织入 CGLIB/ByteBuddy）！
   * **Kotlin 扩展函数作为轻量级数据适配器**：展示如何用 `fun FedexTicket.toDomainWaybill(): Waybill` 优雅完成 DTO 适配。
2. **工业级源码印证**：这周你手写的 `AopProxyFactory` 就是 **Spring AOP (`JdkDynamicAopProxy`)**、`@PreAuthorize` 鉴权与 `@Transactional` 声明式事务的微缩真身！写进简历面试必加分！
3. **大鸟反模式拷问**：*“动态代理反射拦截这么酷，那我把核心计价循环里每秒调用 500 万次的小函数也套三层反射动态代理，会出什么事？”*
