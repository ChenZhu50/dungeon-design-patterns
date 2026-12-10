# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇺🇸 English</strong> · <a href="./README.md">🇨🇳 简体中文</a> · <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><strong>🎮 Play Live 3D Trailer</strong></a>
</p>

> **Say goodbye to boring, isolated console toy demos!**
> An **AI-Mentor-Driven (`AGENTS.md`)** progressive **Kotlin** course engine — build a complete **3D Tactical Dungeon RPG (`Three.js + KayKit GLB`)** over **5 weeks** while naturally mastering **16 game-native Design Patterns + 5 core SOLID/OOP Principles**.

[![Play Live 3D Demo](https://img.shields.io/badge/%F0%9F%8E%AE_Play_Live_3D_Demo-Launch_in_Browser-f59e0b?style=for-the-badge)](https://chenzhu50.github.io/dungeon-design-patterns/)

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D Tactical Dungeon Sandbox Preview

| ❄️ Frost Cavern Biome (Abstract Factory + Damage Mitigation Chain) | 🌋 Infernal Forge Biome (Decorator Rune Bloom + Dual-Blade Combo) |
| :---: | :---: |
| ![Ice Biome Preview](./docs/images/preview-ice.png) | ![Lava Biome Preview](./docs/images/preview-lava.png) |

---

## 💡 Why This Project Exists

Most design pattern tutorials suffer from **disconnected 30-line console snippets** (`Dog.bark()`, `PizzaFactory`) that you forget the very next day.

This project takes a **Socratic AI Mentor + Instant 3D Dopamine** approach:

1. **16 Patterns in Their Natural Habitat (Every Refactoring Unlocks 3D Gameplay)**:
   - Instead of forcing enterprise accounting reports into a dungeon crawler, this repository curates **16 classic Design Patterns** that genuinely power tactical RPGs: weapon **Simple Factories**, weapon stance **Strategies** (including dual-blade 2-hit combos), drag-and-drop rune **Decorators**, a `Block → Shield → Armor → HP` **Chain of Responsibility** with per-stage floating damage numbers, multi-biome **Abstract Factories**, procedural dungeon **Builders**, deep-cloned monster **Prototypes**, 10,000-tile **Flyweight** pools, nested **Composite** loot trees, BFS/DFS grid **Iterators**, shape×element **Bridged** skills, unit **State** machines, achievement **Observer** event buses, macro/replay **Commands**, a live Boss tactic script **Interpreter**, and time-rewind **Mementos**.
   - **Zero Frontend Friction + Frozen Trailer Architecture**: The repo includes both a frozen full-feature playable trailer ([`trailer/`](./trailer)) and a live course sandbox ([`dungeon-3d-showcase/`](./dungeon-3d-showcase)). **100% of the Three.js 3D rendering, skeletal animations, and UnrealBloom VFX are automatically upgraded by your AI teaching assistant** as your Kotlin domain code passes each week's JUnit tests!
2. **Built-in Anti-Spoiler AI Teaching Constitution ([`AGENTS.md`](./AGENTS.md))**:
   - Compatible out-of-the-box with **Google Antigravity, Claude Code, Cursor, and Codex**.
   - **No Spoon-Fed Answers**: Instead of dumping finished solutions or intimidating blank interfaces, your AI mentor drops **concrete, working-but-spaghetti starter code ("Bad Smell V1") + failing JUnit 5 tests** for a new gameplay feature. You spot the bad smell, refactor it into clean Kotlin patterns with a 3-tier hint ladder, and wrap up each week with an **Idiomatic Kotlin vs. Classic Java GoF** code review.
   - _Note for international learners_: Originally designed as an unofficial companion to _Big Talk Design Patterns_ (《大话设计模式》), this course runs **100% standalone in English**—simply speak to your AI Agent in English!

---

## 🚀 Quick Start (1 Minute)

### Prerequisites

- **JDK 17+** (for weekly Kotlin domain modules & JUnit 5 test suites)
- **Node.js 18+** (to preview the local 3D WebGL/Three.js dungeon frontends)
- Any workspace-aware AI Coding Agent (**Antigravity / Claude Code / Cursor / Codex**)

### Step 1: Play the 3D Trailer (Online or Locally)

Click **[🎮 Play Live 3D Demo](https://chenzhu50.github.io/dungeon-design-patterns/)** in your browser with zero setup, or clone and run locally:

```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git
cd dungeon-design-patterns

# Play the frozen full-feature trailer on port 8766
node trailer/server.mjs

# Or launch the course working sandbox on port 8765 (evolves alongside your Kotlin code)
node dungeon-3d-showcase/server.mjs
```

Orbit the 3D diorama, press `B` to open the backpack and drag-and-drop elemental runes into weapon sockets (Decorator), swap between Sword & Shield, Greatsword, and Dual-Blade 2-hit combos (Strategy), watch hits step through Block → Shield → Armor → HP (Chain of Responsibility), hot-edit the Boss's tactical DSL script on its unit frame (Interpreter), press `Z` to rewind time with the chronomancy hourglass (Memento), or press `C` to inspect live Kotlin/Java pattern code!

### Step 2: Summon Your AI Architecture Mentor for Week 1

1. Open this repository root as your active workspace in your AI coding tool (`AGENTS.md` and `PROGRESS.md` load automatically).
2. Send a message in English (or Chinese) to kick off Week 1:
   > **"Hi Mentor! Let's start Week 1!"**
3. The agent will activate the [`start-week`](./.agents/skills/start-week/SKILL.md) SOP, bootstrap the `dungeon-server` Kotlin + Ktor project, drop the Week 1 spaghetti damage calculator and failing JUnit 5 tests, and hand you the keyboard!

---

## 🗺️ 5-Week _DungeonCraft 3D_ Syllabus (`v0.2` → `v1.0`)

| Week | 3D Gameplay Milestone | Patterns & Principles Covered | Idiomatic Kotlin Highlights |
| :--- | :--- | :--- | :--- |
| **Week 1** | ⚔️ Arsenal, Rune Socketing & Damage Chain | **Simple Factory**, **Strategy**, **Decorator**, **Chain of Responsibility** + SRP, OCP, DIP, LSP | Zero-boilerplate Decorators via `by` delegation; functional `fold` pipeline vs. `next`-pointer Chain of Responsibility |
| **Week 2** | 🌋 3-Floor Biome Campaign & Monster Spawners | **Abstract Factory**, **Builder**, **Prototype** | Type-Safe Builder DSLs; exposing the `data class.copy()` shallow-copy trap |
| **Week 3** | 🎒 10k-Tile Flyweight Map & Nested Loot Bags | **Flyweight**, **Composite**, **Iterator** | `sealed interface` composite loot trees; lazy `sequence { yield }` BFS/DFS iterators |
| **Week 4** | ⚡ Shape×Element Skill Crafter & State Bus | **Bridge** (+ Composition over Inheritance), **State**, **Observer** | Exhaustive `sealed class` + `when` state machines; decoupled domain event bus |
| **Week 5** | ⏳ Macro Combos, Boss DSL, 3D Replay & Rewind | **Command**, **Memento**, **Interpreter** _(`v1.0` Grand Finale)_ | Narrow-interface immutable snapshots; 3D command replay; `sealed interface` AST + exhaustive `when` DSL interpreter |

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
│   └── 3D_ASSET_MANIFEST.md      # Reference dictionary for KayKit 3D GLB rigs, weapon nodes & 95 animations
├── .agents/skills/               # Standardized SOP skills for start-week and review-week
├── dungeon-3d-showcase/          # Course working frontend (port 8765, upgraded weekly as your Kotlin progresses)
└── trailer/                      # Frozen full-feature trailer (port 8766, deployed to Live Demo; replace with your finished build)
```

---

## 📜 License, Credits & Disclaimer

- **Code & Curriculum License**: All original code, architecture specs, and curriculum runbooks in this repository are released under the **[MIT License](./LICENSE)**.
- **3D Art Assets Attribution**: The 3D low-poly character and dungeon `.glb` models in `dungeon-3d-showcase/assets/` and `trailer/assets/` are created by **[Kay Lousberg (KayKit)](https://kaylousberg.com)** (_Dungeon Remastered_, _Adventurers_, _Skeletons_) and distributed under **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)**. Huge thanks to Kay Lousberg!
- **Disclaimer**: This is an independent, community-created open-source practice engine. It contains zero copyrighted text from any textbook and has no official affiliation with _Big Talk Design Patterns_ (《大话设计模式》), author Cheng Jie, or Tsinghua University Press. Supporting the official published book alongside this hands-on project is warmly encouraged!
