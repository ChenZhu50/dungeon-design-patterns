# 💳 Week 6 教案（阶段二开篇）：高并发全局基建、插件化支付网关与标准结算骨架

* **所属项目**：阶段二 —— **《NebulaMart 星云电商风控与动态规则中台》**（新建独立纯后端工程 `nebulamart-engine/`）
* **核心模式（3 个）**：**单例模式 (Ch21)**、**工厂方法模式 (Ch8)**、**模板方法模式 (Ch10)**
* **目标里程碑**：`v0.3-w6`（搭建企业级交易底座，解决多线程并发发号冲突、消除多支付渠道 80% 重复结算流程、实现支付插件零修改接入）

---

## Gate 1 · 大鸟开场直觉校准（读完第 8、10、21 章后开聊）

1. *“恭喜通关 3D 地下城！从这周起咱们穿上西装进军企业级后端架构！第 8 章讲学雷锋——咱们 Week 1 学过简单工厂，每次加新武器都要去改工厂类里的 `when` 分支；到了企业支付中台，第三方渠道团队要独立开发『跨境 ApplePay 插件包』，怎么用**工厂方法**做到连咱们核心包里的一行 `when` 都不用改？”*
2. *“在 Kotlin 里写个 `object IdGenerator` 一行就是单例，爽是真爽！但如果面试官坏笑着问你：『`object` 底层编译成 Java 字节码到底是饿汉还是懒汉？如果需要传参初始化配置中心单例，`object` 传不了构造函数参数怎么办？』——你准备怎么接招？”*

---

## Gate 2 · 初始化 `nebulamart-engine` 并投放“小菜初版烂代码”

   * **初始化工程**：在工作区根目录下的 `nebulamart-engine/` 中按 [`docs/ARCHITECTURE_SPEC.md`](../docs/ARCHITECTURE_SPEC.md) 创建纯 Kotlin + JUnit 5 工程（配置 `jvmToolchain(17)`，引入 `kotlin("reflect")` 供后续周次使用），并由 Agent 预先放好干净的基础值对象（`Money`, `Order`, `OrderItem`, `MemberTier`）。
2. **投放小菜初版烂代码**：
   * **`NaiveOrderIdGenerator.kt`（线程不安全懒汉单例）**：
     ```kotlin
     class NaiveOrderIdGenerator private constructor() {
         private var seq = 0L
         fun nextId(): Long {
             seq += 1 // 烂点 1：既无线程安全同步，getInstance() 在多线程下还会创建出多个实例导致订单号重复撞车！
             return seq
         }
         companion object {
             private var instance: NaiveOrderIdGenerator? = null
             fun getInstance(): NaiveOrderIdGenerator {
                 if (instance == null) {
                     Thread.sleep(5) // 放大并发竞态窗口
                     instance = NaiveOrderIdGenerator()
                 }
                 return instance!!
             }
         }
     }
     ```
   * **`NaivePaymentService.kt`（复制粘贴灾难 + 僵硬简单工厂）**：
     `AlipayHandler`、`WechatPayHandler`、`StripePayHandler` 三个类里，每个类都把 `1.校验签名与金额合法性` → `2.冻结订单待扣款额度` → `3.调各自渠道接口扣款` → `4.记录对账流水日志` → `5.发送支付回执` 这 5 步复制粘贴了一遍（而且小菜在写 `WechatPayHandler` 时手滑漏写了第 4 步对账流水！）；外面还套着一个每次加新支付方式都必须修改源码的 `if (channel == "ALIPAY")` 分发器。
3. **抛出新需求暴击 + 红灯验收单测 (`InfraAndPaymentTest.kt`)**：
   * **测试 1（高并发单例唯一性与发号无重复压测）**：启动 32 个并发线程（`CountDownLatch` 同一起跑线）同时获取生成器并生成 10,000 个雪花订单 ID，断言生成器实例全局唯一，且 10,000 个 ID `Set.size == 10000` 零碰撞！同时实现一个支持首次传参初始化的 `PlatformConfigCenter` 单例。
   * **测试 2（模板方法固化标准结算骨架 + 可选钩子 Hook 验收）**：提炼统一支付结算抽象骨架（将主流程方法声明为不可重写的 `final` / Kotlin 默认不可 override！），并设计一个可选钩子 `requiresCurrencyConversion(): Boolean`（仅跨境 `Stripe` 渠道返回 `true` 触发汇率换算步骤，国内渠道自动跳过）。
   * **测试 3（工厂方法零修改扩展插件验收）**：在测试包中模拟外部团队新增 `CryptoUsdtPaymentGatewayFactory` 与网关实现，不修改 `main` 源码中的任何已有类即可注册并走通完整结算模板流程！

---

## Gate 3 · 三级渐进提示锦囊

* **Lv1**：① 无参单例直接用 Kotlin `object` + `AtomicLong`/同步雪花算法，带参懒加载单例思考伴生对象里的双重检查锁（`@Volatile` + `synchronized`）或函数式 `by lazy`；② 把 5 步结算流程提进 `AbstractPaymentProcessor.process(order)`（Kotlin 方法默认就是 `final`，天然防止子类篡改主干顺序！），只把第 3 步 `doChannelCharge()` 留作 `protected abstract`；③ 为每个支付渠道配备对应的 `PaymentGatewayFactory` 接口实现。
* **Lv2**：给出 `PaymentGatewayFactory`、`AbstractPaymentProcessor`（含 `protected open fun beforeChargeHook()`）签名骨架。
* **Lv3**：示范 `AlipayProcessor` + `AlipayFactory`，把 `Wechat`、`Stripe`（带跨境汇率钩子）与并发安全单例留给用户。

---

## Gate 4 & Gate 5 · 沙盘联调、源码对标与大鸟反模式拷问

1. **Java 教材 vs 地道 Kotlin 深度拆解**：
   * **`object` 的字节码真相**：带用户看清 Kotlin `object` 编译后就是 `public static final INSTANCE = new ...`（基于 JVM 类加载 `<clinit>` 锁保证天然线程安全的饿汉式）；而带参单例在 Kotlin 中经典写法是 `companion object` + `@Volatile` 双重检查锁。
   * **继承式模板方法 vs Kotlin 高阶函数模板**：在传统 Java 里必须靠建抽象父类继承来写模板方法；而在现代 Kotlin（以及 Spring `JdbcTemplate.execute { conn -> ... }`）中，完全可以把可变步骤作为 Lambda 参数传进一个普通函数！引导用户对比“什么时候用抽象类继承模板（有多个强关联钩子步骤），什么时候直接用高阶函数（只有一个核心回调点）”。
2. **工业级源码印证**：Spring `AbstractPlatformTransactionManager`（标准模板方法管事务开启/提交/回滚）、Spring `FactoryBean`（工厂方法）。
3. **大鸟反模式拷问**：*“单例这么方便，那我把 `OrderService`、`Cart`、甚至当前登录用户的状态全写成全局 `object` 单例好不好？”*（严厉警示：滥用有状态全局单例会导致单元测试无法 Mock 隔离以及可怕的并发串号事故！）。
