# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇺🇸 English</strong> · <a href="./README.md">🇨🇳 简体中文</a>
</p>

> **Say goodbye to 23 boring, isolated console toy demos!**
> An **AI-Mentor-Driven (`AGENTS.md`)** progressive **Kotlin** course engine for mastering all **24 GoF Design Patterns + 6 SOLID/OOP Principles** over 9 weeks — built across two cohesive capstone projects: a **3D Tactical Dungeon RPG (`Three.js + KayKit GLB`)** and an **Enterprise E-Commerce Risk & Rule Engine**.

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D Tactical Dungeon Sandbox Preview

| ❄️ Frost Cavern Biome (Abstract Factory + Fog Proxy) | 🌋 Infernal Forge Biome (Decorator Blade Bloom + Rigged Loadouts) |
| :---: | :---: |
| ![Ice Biome Preview](./docs/images/preview-ice.png) | ![Lava Biome Preview](./docs/images/preview-lava.png) |

---

## 💡 Why This Project Exists

Most design pattern repositories fall into one of two traps:
1. **23 Disconnected Toy Snippets**: Printing `Dog.bark()` or `PizzaFactory` in isolated `main()` functions that you forget the next day and can never put on a resume.
2. **Forced Over-Engineering**: Shoehorning all 23 Gang of Four patterns into a single app where half of them don't belong.

This repository solves both with **Complementary Dual-Project Splitting + an Anti-Spoiler AI Teaching Constitution**:

1. **Every Pattern Lives in Its Natural Engineering Home (Zero Shoehorning)**:
   * **Phase 1 (Weeks 1–5 · 14 Patterns): *DungeonCraft 3D*** — Master the 14 patterns that naturally power stateful entities, spatial trees, deep cloning, and turn-based actions. **100% of the Three.js 3D rendering, skeletal animations, and UnrealBloom VFX are automatically maintained by your AI teaching assistant**—you focus purely on clean Kotlin domain architecture while watching your code come alive in 3D every week!
   * **Phase 2 (Weeks 6–9 · 10 Patterns): *NebulaMart Enterprise Engine*** — Master the 10 heavyweight backend & interview patterns (**hand-rolled JVM Dynamic Proxy AOP, OkHttp-style pluggable Risk Interceptor Chains, Payment Settlement Templates, Anti-Corruption SDK Adapters, a live Promotion Rule DSL Interpreter, and Cross-Border Tax Audit Visitors**) to produce a high-signal backend portfolio project.
2. **Built-in Socratic AI Mentor Constitution ([`AGENTS.md`](./AGENTS.md))**:
   * Works out-of-the-box with **Google Antigravity, Claude Code, Cursor, and Codex**.
   * **No Spoon-Fed Answers**: Instead of dumping finished code or intimidating blank interfaces, your AI mentor drops **concrete, working-but-spaghetti starter code ("Bad Smell V1") + failing JUnit 5 tests** for a new feature request. You spot the bad smell, refactor it into clean Kotlin patterns with a 3-tier hint ladder, and finish each week with an **Idiomatic Kotlin vs. Classic Java GoF** review and real-world **JDK / Spring / OkHttp** source code walkthroughs.
   * *Note for international learners*: Originally designed as an unofficial companion to the classic book *Big Talk Design Patterns* (《大话设计模式》), this course works **100% standalone in English** (or alongside *Head First Design Patterns* / *GoF Design Patterns*)—just speak to your AI Agent in English!

---

## 🚀 Quick Start (1 Minute)

### Prerequisites
* **JDK 17+** (for weekly Kotlin domain modules & JUnit 5 test suites)
* **Node.js 18+** (to preview the standalone 3D WebGL/Three.js dungeon frontend)
* Any workspace-aware AI Coding Agent (**Antigravity / Claude Code / Cursor / Codex**)

### Step 1: Clone & Play the 3D Dungeon Sandbox
```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git
cd dungeon-design-patterns

# Launch the local 3D tactical sandbox on port 8765
node dungeon-3d-showcase/server.mjs
```
Open `http://localhost:8765` in your browser to orbit the 3D diorama, swap rigged 3D weapons & skeletal attack animations (Strategy), ignite HDR sword blade bloom & lightning arcs (Decorator), rewind turns (Memento), and hot-edit the Boss AI DSL script (Interpreter).

### Step 2: Summon Your AI Architecture Mentor for Week 1
1. Open this repository root as your active workspace in your AI coding tool (`AGENTS.md` and `PROGRESS.md` load automatically).
2. Send a message in English (or Chinese) to kick off Week 1:
   > **"Hi Mentor! Let's start Week 1!"**
3. The agent will activate the [`start-week`](./.agents/skills/start-week/SKILL.md) SOP, bootstrap the `dungeon-server` Kotlin + Ktor project, drop the Week 1 spaghetti damage calculator and failing JUnit 5 tests, and hand you the keyboard!

---

## 🗺️ 9-Week Syllabus (All 24 Patterns + 6 SOLID/OOP Principles)

| Week | Project | Patterns & Principles Covered | Idiomatic Kotlin & Industry Source Highlights |
| :--- | :--- | :--- | :--- |
| **Week 1** | 🏰 DungeonCraft 3D | **Simple Factory**, **Strategy**, **Decorator** + SRP, OCP, DIP, LSP | Zero-boilerplate Decorators via `by` class delegation; higher-order functions vs. Strategy interfaces |
| **Week 2** | 🏰 DungeonCraft 3D | **Abstract Factory**, **Builder**, **Prototype** | Type-Safe Builder DSLs; exposing the `data class.copy()` shallow-copy trap |
| **Week 3** | 🏰 DungeonCraft 3D | **Flyweight**, **Composite**, **Iterator** | `sealed interface` composite loot trees; lazy `sequence { yield }` BFS/DFS iterators |
| **Week 4** | 🏰 DungeonCraft 3D | **Bridge** (+ Composition over Inheritance), **State**, **Observer** | Exhaustive `sealed class` + `when` state machines; decoupled domain event bus |
| **Week 5** | 🏰 DungeonCraft 3D | **Command**, **Memento** *(Phase 1 v1.0 Finale)* | Narrow-interface immutable snapshots; macro combos & full 3D combat replay engine |
| **Week 6** | 💼 NebulaMart Engine | **Singleton**, **Factory Method**, **Template Method** | Decompiling `object` bytecode; Spring `FactoryBean` & `JdbcTemplate` callbacks |
| **Week 7** | 💼 NebulaMart Engine | **Adapter**, **Facade** (+ Law of Demeter), **Proxy** | Extension-function anti-corruption layers; **hand-rolled JVM Dynamic Proxy AOP framework** |
| **Week 8** | 💼 NebulaMart Engine | **Chain of Responsibility**, **Mediator** | Modeled on pure-Kotlin **OkHttp `RealInterceptorChain`**; fulfillment dispatch hub |
| **Week 9** | 💼 NebulaMart Engine | **Interpreter**, **Visitor** + Grand Architecture Review | **Custom Promotion Rule AST/DSL Engine**; Double-Dispatch Visitor vs. `sealed` pattern matching |

---

## 📂 Repository Architecture

```text
dungeon-design-patterns/
├── AGENTS.md                     # 🦅 Master AI Teaching Constitution (Socratic rules, anti-spoiler boundaries, 5-Gate loop)
├── CLAUDE.md                     # Automatic entrypoint for Claude Code
├── PROGRESS.md                   # Persistent learning state machine across chat sessions & tools
├── COURSE_PLAN.md                # Full 9-week master curriculum overview
├── curriculum/                   # Isolated weekly lesson runbooks (week-01 to week-09)
├── docs/
│   ├── ARCHITECTURE_SPEC.md      # Cross-platform JDK 17+ setup & decoupled JSON state contract
│   └── 3D_ASSET_MANIFEST.md      # Reference dictionary for all 16 KayKit 3D GLB rigs, weapon nodes & 95 animations
├── .agents/skills/               # Standardized SOP skills for start-week and review-week
└── dungeon-3d-showcase/          # Ready-to-play Three.js + KayKit GLB + UnrealBloom 3D tactical frontend
```

---

## 📜 License, Credits & Disclaimer

* **Code & Curriculum License**: All original code, architecture specs, and curriculum runbooks in this repository are released under the **[MIT License](./LICENSE)**.
* **3D Art Assets Attribution**: The 3D low-poly character and dungeon `.glb` models in `dungeon-3d-showcase/assets/` are created by **[Kay Lousberg (KayKit)](https://kaylousberg.com)** (*Dungeon Remastered*, *Adventurers*, *Skeletons*) and distributed under **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)**. Huge thanks to Kay Lousberg!
* **Disclaimer**: This is an independent, community-created open-source practice engine. It contains zero copyrighted text from any textbook and has no official affiliation with *Big Talk Design Patterns* (《大话设计模式》), author Cheng Jie, or Tsinghua University Press. Supporting the official published book alongside this hands-on project is warmly encouraged!
