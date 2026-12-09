# 🏗️ 工程搭建规范与前后端通信契约 (ARCHITECTURE_SPEC.md)

> **给接手 Agent 的必读指南**：初始化或修改 Kotlin 工程、以及对接 Three.js 3D 前端时，必须严格遵循本规范，以彻底规避环境报错与前后端耦合。

---

## 一、 跨平台 JDK 17+ 环境自动探测规范（避坑必看）

1. **多版本 Java 共存陷阱与自动探测**：
   * 许多开发者的系统默认 `PATH` 中仍挂载着旧版 `Java 8`（`1.8.0_x`），直接裸跑现代 Gradle 8.x 会因 JVM 版本过低报错！
   * **给接手 Agent 的强制探测流程**：
     1. 先执行 `java -version` 检查默认版本；若低于 **JDK 17**，请自动扫描宿主机的常见 JDK 安装目录（例如 Windows 下的 `C:\Program Files\Eclipse Adoptium\`、`C:\Program Files\Java\`、`~/.jdks/`；macOS 下的 `/Library/Java/JavaVirtualMachines/`；Linux 下的 `/usr/lib/jvm/`）。
     2. 找到本机已安装的 **JDK 17 或 JDK 21** 后，在当前终端会话中临时导出 `JAVA_HOME` 与 `PATH`（切勿将开发者个人的本地绝对路径硬编码提交到 Git 仓库的 `gradle.properties` 中；如需本地固化可写入已被 `.gitignore` 忽略的本地环境变量或指导用户配置 `JAVA_HOME`）。
     3. 同时在 `settings.gradle.kts` 中启用 `org.gradle.toolchains.foojay-resolver-convention` 插件，以便 Gradle 自动解析 `jvmToolchain(17)`。
2. **Gradle Wrapper 自举说明**：
   * 若本机全局未安装 `gradle` 命令，初始化新工程时 Agent 可通过脚本从官方 `https://services.gradle.org/distributions/gradle-8.10.2-bin.zip` 拉取至系统临时目录自举生成标准 `gradlew` / `gradlew.bat` 与 `gradle/wrapper/`，确保任何克隆本仓库的学习者只需运行 `./gradlew test` 和 `./gradlew run` 即可。
3. **Node 环境**：如需独立运行 `dungeon-3d-showcase/server.mjs` 预览 3D 沙盘，需本机具备 `Node.js 18+`。

---

## 二、 两大阶段工程目录总布局

```text
dungeon-design-patterns/
├── dungeon-3d-showcase/          # 【已就绪】Three.js + KayKit GLB 3D 表现层（100% 由 Agent 维护）
│   ├── index.html
│   ├── assets/                   # 16+ 个本地 CC0 .glb 3D 模型
│   └── src/                      # main.js, vfx.js, sfx.js
│
├── dungeon-server/               # 【Week 1 开课时由 Agent 初始化】阶段一 Kotlin 游戏后端
│   ├── gradle.properties         # 锁定 JDK 17 路径
│   ├── build.gradle.kts          # Kotlin + Ktor + kotlinx.serialization + JUnit 5
│   └── src/
│       ├── main/kotlin/com/dungeon/
│       │   ├── core/             # ⭐ 用户的纯设计模式修炼区（0 Web 框架依赖、0 3D 坐标污染！）
│       │   └── server/           # 🤖 Agent 维护的 Ktor HTTP 胶水层与 DTO 映射器（同时托管静态前端）
│       └── test/kotlin/com/dungeon/core/ # 🤖 Agent 投放的每周红灯验收单测
│
└── nebulamart-engine/            # 【Week 6 开课时由 Agent 初始化】阶段二 Kotlin 电商风控与规则中台
    ├── gradle.properties         # 锁定 JDK 17 路径
    ├── build.gradle.kts          # 纯后端 Kotlin + JUnit 5（含 kotlin-reflect 供动态代理/注解使用）
    └── src/
        ├── main/kotlin/com/nebulamart/
        └── test/kotlin/com/nebulamart/
```

---

## 三、 阶段一标准 `build.gradle.kts` 模板（`dungeon-server`）

```kotlin
plugins {
    kotlin("jvm") version "2.0.21"
    kotlin("plugin.serialization") version "2.0.21"
    application
}

group = "com.dungeon"
version = "0.2.0"

repositories {
    mavenCentral()
}

dependencies {
    val ktorVersion = "2.3.12"
    implementation("io.ktor:ktor-server-core-jvm:$ktorVersion")
    implementation("io.ktor:ktor-server-netty-jvm:$ktorVersion")
    implementation("io.ktor:ktor-server-content-negotiation-jvm:$ktorVersion")
    implementation("io.ktor:ktor-serialization-kotlinx-json-jvm:$ktorVersion")

    testImplementation(kotlin("test"))
    testImplementation("org.junit.jupiter:junit-jupiter:5.11.0")
}

kotlin {
    jvmToolchain(17)
}

application {
    mainClass.set("com.dungeon.server.ApplicationKt")
}

tasks.test {
    useJUnitPlatform()
}
```

### 单端口一体托管设计（免跨域烦恼）
在 `com.dungeon.server.ApplicationKt`（由 Agent 编写维护）中，Ktor 监听 `http://127.0.0.1:8765`：
* `staticFiles("/", File("../dungeon-3d-showcase")) { default("index.html") }` 直接托管 Three.js 前端与 `.glb` 模型资产；
* `/api/*` 暴露游戏状态与指令接口。用户只需运行 `.\gradlew.bat run`，打开 `http://localhost:8765` 即可游玩由自己写的 Kotlin 代码驱动的 3D 战棋！

---

## 四、 前后端解耦 JSON 状态契约（`dungeon-server` ⇄ `dungeon-3d-showcase`）

为了保证用户在 `com.dungeon.core` 里随意重构类图（从初版烂代码重构为策略、装饰、桥接、状态、命令模式）时不会破坏 3D 前端渲染，Agent 负责在 `com.dungeon.server.DtoMapper` 中将核心领域状态转换为以下标准 JSON 协议：

### 1. `GET /api/state` & `POST /api/action` 响应结构 (`WorldViewDto`)
```json
{
  "turn": 3,
  "floor": 1,
  "biome": "ice",
  "canUndo": true,
  "bannerMessage": "圣殿骑士发动烈焰暴击，对霜语巫妖造成 34 点伤害！",
  "hero": {
    "gx": 2,
    "gz": 5,
    "facing": "NORTH",
    "hp": 112,
    "maxHp": 120,
    "atk": 22,
    "gold": 55,
    "stance": "crit",
    "enchantments": ["fire", "vamp"],
    "statusEffects": ["NORMAL"],
    "alive": true
  },
  "enemies": [
    {
      "id": "boss-1",
      "kind": "BOSS_LICH",
      "name": "霜语巫妖·领主",
      "gx": 6,
      "gz": 1,
      "hp": 131,
      "maxHp": 165,
      "shield": 0,
      "armor": 6,
      "statusEffects": ["BURNING"],
      "alive": true
    }
  ],
  "grid": {
    "width": 8,
    "height": 8,
    "cells": [
      { "gx": 1, "gz": 6, "type": "FLOOR", "explored": true, "prop": null }
    ]
  },
  "inventoryTree": {
    "name": "冒险者主背包",
    "totalWeight": 12,
    "totalValue": 140,
    "children": []
  },
  "events": [
    { "type": "HERO_ATTACK", "anim": "1H_Melee_Attack_Chop", "vfx": "SLASH_FIRE", "targetGx": 6, "targetGz": 1, "amount": 34, "isCrit": true },
    { "type": "SHIELD_BROKEN", "targetGx": 6, "targetGz": 1, "amount": 25 },
    { "type": "LIFE_STEAL", "targetGx": 2, "targetGz": 5, "amount": 9 }
  ]
}
```

### 2. `POST /api/action` 请求结构 (`PlayerActionRequest`)
```json
{
  "actionType": "MOVE_OR_ATTACK | CAST_SKILL | EQUIP_LOADOUT | OPEN_BAG | UNDO_MEMENTO | REPLAY_MACRO | NEXT_FLOOR",
  "dx": 0,
  "dz": -1,
  "weaponType": "SWORD_SHIELD",
  "enchantments": ["FIRE", "THUNDER"],
  "skillShape": "CLEAVE",
  "skillElement": "ICE"
}
```

> **核心隔离原则**：`com.dungeon.core` 包内**严禁出现** `AnimClip`、`ThreeJs`、`HexColor` 等前端表现词汇！所有业务事件到 3D 骨骼动作与粒子特效的翻译，一律由 Agent 在 `server` 包或前端 `main.js` 中完成。
