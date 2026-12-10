# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇺🇸 English</strong> · <a href="./README.md">🇨🇳 简体中文</a> · <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><strong>🎮 Play Live 3D Demo</strong></a>
</p>

> **Say goodbye to boring, isolated console toy demos!**
> An **AI-Mentor-Driven (`AGENTS.md`)** progressive **Kotlin** course engine — build a complete **3D Tactical Dungeon RPG (`Three.js + KayKit GLB`)** over **5 weeks** while naturally mastering **16 game-native GoF Design Patterns + 5 core SOLID/OOP Principles**.

[![Play Live 3D Demo](https://img.shields.io/badge/%F0%9F%8E%AE_Play_Live_3D_Demo-Launch_in_Browser-f59e0b?style=for-the-badge)](https://chenzhu50.github.io/dungeon-design-patterns/)

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D Tactical Dungeon Sandbox Preview

| ❄️ Frost Cavern Biome (Abstract Factory + Fog Proxy) | 🌋 Infernal Forge Biome (Decorator Blade Bloom + Rigged Loadouts) |
| :--------------------------------------------------: | :---------------------------------------------------------------: |
| ![Ice Biome Preview](./docs/images/preview-ice.png)  |       ![Lava Biome Preview](./docs/images/preview-lava.png)       |

---

## 💡 Why This Project Exists

Most design pattern tutorials suffer from **disconnected 30-line console snippets** (`Dog.bark()`, `PizzaFactory`) that you forget tomorrow.

This project takes a **Socratic AI Mentor + Instant 3D Dopamine** approach:

1. **16 Patterns in Their Natural Habitat (Every Refactoring Unlocks 3D Gameplay)**:
   - Instead of forcing enterprise accounting reports into a dungeon crawler, this repository curates the **16 GoF Design Patterns** that genuinely power tactical RPGs: weapon strategies, stackable enchantment decorators, a chain-of-responsibility damage pipeline, multi-biome abstract factories, procedural dungeon builders, deep-cloned monster spawners, 10,000-tile flyweight pools, nested composite loot trees, BFS/DFS iterators, shape×element bridged skills, unit state machines, achievement event buses, macro/replay commands, an interpreter for Boss tactic scripts, and time-rewind mementos.
   - **Zero Frontend Friction**: **100% of the Three.js 3D rendering, skeletal animations, and UnrealBloom VFX are automatically upgraded by your AI teaching assistant**—you focus strictly on pure Kotlin domain code and watch your architecture come alive in 3D every week!
2. **Built-in Anti-Spoiler AI Teaching Constitution ([`AGENTS.md`](./AGENTS.md))**:
   - Compatible out-of-the-box with **Google Antigravity, Claude Code, Cursor, and Codex**.
   - **No Spoon-Fed Answers**: Instead of dumping finished solutions or intimidating blank interfaces, your AI mentor drops **concrete, working-but-spaghetti starter code ("Bad Smell V1") + failing JUnit 5 tests** for a new gameplay feature. You spot the bad smell, refactor it into clean Kotlin patterns with a 3-tier hint ladder, and wrap up each week with an **Idiomatic Kotlin vs. Classic Java GoF** code review.
   - _Note for international learners_: Originally designed as an unofficial companion to _Big Talk Design Patterns_ (《大话设计模式》), this course runs **100% standalone in English**—simply speak to your AI Agent in English!

---

## 🚀 Quick Start (1 Minute)

### Prerequisites

- **JDK 17+** (for weekly Kotlin domain modules & JUnit 5 test suites)
- **Node.js 18+** (to preview the standalone 3D WebGL/Three.js dungeon frontend)
- Any workspace-aware AI Coding Agent (**Antigravity / Claude Code / Cursor / Codex**)

### Step 1: Clone & Play the 3D Dungeon Sandbox

```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git
cd dungeon-design-patterns

# Launch the local 3D tactical sandbox on port 8765
node dungeon-3d-showcase/server.mjs
```

Open `http://localhost:8765` in your browser to orbit the 3D diorama, swap rigged 3D weapons & skeletal attack animations (Strategy), ignite HDR sword blade bloom & lightning arcs (Decorator), and rewind turns (Memento).

### Step 2: Summon Your AI Architecture Mentor for Week 1

1. Open this repository root as your active workspace in your AI coding tool (`AGENTS.md` and `PROGRESS.md` load automatically).
2. Send a message in English (or Chinese) to kick off Week 1:
   > **"Hi Mentor! Let's start Week 1!"**
3. The agent will activate the [`start-week`](./.agents/skills/start-week/SKILL.md) SOP, bootstrap the `dungeon-server` Kotlin + Ktor project, drop the Week 1 spaghetti damage calculator and failing JUnit 5 tests, and hand you the keyboard!

---

## 🗺️ 5-Week _DungeonCraft 3D_ Syllabus (`v0.2` → `v1.0`)

| Week       | 3D Gameplay Milestone                           | Patterns & Principles Covered                                        | Idiomatic Kotlin Highlights                                                                           |
| :--------- | :---------------------------------------------- | :------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------- |
| **Week 1** | ⚔️ Multi-Class Arsenal & Infinite Enchantments  | **Simple Factory**, **Strategy**, **Decorator**, **Chain of Responsibility** + SRP, OCP, DIP, LSP | Zero-boilerplate Decorators via `by` class delegation; higher-order functions vs. Strategy interfaces |
| **Week 2** | 🌋 3-Floor Biome Campaign & Monster Spawners    | **Abstract Factory**, **Builder**, **Prototype**                     | Type-Safe Builder DSLs; exposing the `data class.copy()` shallow-copy trap                            |
| **Week 3** | 🎒 10k-Tile Flyweight Map & Nested Loot Bags    | **Flyweight**, **Composite**, **Iterator**                           | `sealed interface` composite loot trees; lazy `sequence { yield }` BFS/DFS iterators                  |
| **Week 4** | ⚡ Shape×Element Skill Crafter & State Bus      | **Bridge** (+ Composition over Inheritance), **State**, **Observer** | Exhaustive `sealed class` + `when` state machines; decoupled domain event bus                         |
| **Week 5** | ⏳ Macro Combos, 3D Combat Replay & Time Rewind | **Command**, **Memento**, **Interpreter** _(`v1.0` Grand Finale)_ | Narrow-interface immutable snapshots; macro combos & full 3D combat replay engine                     |

---

## 📂 Repository Architecture

```text
dungeon-design-patterns/
├── AGENTS.md                     # 🦅 Master AI Teaching Constitution (Socratic rules, anti-spoiler boundaries, 5-Gate loop)
├── CLAUDE.md                     # Automatic entrypoint for Claude Code
├── PROGRESS.md                   # Persistent learning state machine across chat sessions & tools
├── COURSE_PLAN.md                # 5-week DungeonCraft 3D master curriculum overview
├── curriculum/                   # Isolated weekly lesson runbooks (week-01 to week-05)
├── docs/
│   ├── ARCHITECTURE_SPEC.md      # Cross-platform JDK 17+ setup & decoupled JSON state contract
│   └── 3D_ASSET_MANIFEST.md      # Reference dictionary for all 16 KayKit 3D GLB rigs, weapon nodes & 95 animations
├── .agents/skills/               # Standardized SOP skills for start-week and review-week
├── dungeon-3d-showcase/          # The course's Three.js + KayKit GLB + UnrealBloom 3D frontend (upgraded as your Kotlin progresses)
└── trailer/                      # Frozen full-feature trailer (what the Live Demo deploys; replace it with your finished game)
```

---

## 📜 License, Credits & Disclaimer

- **Code & Curriculum License**: All original code, architecture specs, and curriculum runbooks in this repository are released under the **[MIT License](./LICENSE)**.
- **3D Art Assets Attribution**: The 3D low-poly character and dungeon `.glb` models in `dungeon-3d-showcase/assets/` are created by **[Kay Lousberg (KayKit)](https://kaylousberg.com)** (_Dungeon Remastered_, _Adventurers_, _Skeletons_) and distributed under **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)**. Huge thanks to Kay Lousberg!
- **Disclaimer**: This is an independent, community-created open-source practice engine. It contains zero copyrighted text from any textbook and has no official affiliation with _Big Talk Design Patterns_ (《大话设计模式》), author Cheng Jie, or Tsinghua University Press. Supporting the official published book alongside this hands-on project is warmly encouraged!
