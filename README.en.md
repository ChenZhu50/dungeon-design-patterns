# 🦅 Dungeon Design Patterns (`dungeon-design-patterns`)

<p align="center">
  <strong>🇺🇸 English</strong> · <a href="./README.md">🇨🇳 简体中文</a> · <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><strong>🎮 Play Live 3D Trailer</strong></a>
</p>

> **Say goodbye to boring, isolated console toy demos!**
> An **AI-Mentor-Driven (`AGENTS.md`)** progressive **Kotlin** course engine — build a complete **3D Tactical Dungeon RPG (`Three.js + KayKit GLB`)** over **5 weeks** while naturally mastering **16 game-native Design Patterns + 5 core SOLID/OOP Principles**.

[![Play Live 3D Demo](https://img.shields.io/badge/%F0%9F%8E%AE_Play_Live_3D_Demo-Launch_in_Browser-f59e0b?style=for-the-badge)](https://chenzhu50.github.io/dungeon-design-patterns/)

![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)
[![Release](https://img.shields.io/github/v/release/ChenZhu50/dungeon-design-patterns?color=f59e0b)](https://github.com/ChenZhu50/dungeon-design-patterns/releases)
![Language: Kotlin](https://img.shields.io/badge/Kotlin-2.0%2B-7F52FF.svg)
![3D Frontend: Three.js](https://img.shields.io/badge/3D_Engine-Three.js_%2B_KayKit_GLB-38bdf8.svg)
![AI Agent Ready](https://img.shields.io/badge/AI_Mentor-AGENTS.md_%7C_CLAUDE.md-10b981.svg)

---

## ✨ 3D Tactical Dungeon Sandbox Preview

<p align="center">
  <a href="https://chenzhu50.github.io/dungeon-design-patterns/"><img src="./docs/images/demo.gif" alt="Gameplay: open the backpack, pick the twin blades, drag fire and thunder runes into their sockets, equip, then a two-hit combo where every hit triggers both runes" width="720"></a>
  <br><sub>▲ Real gameplay: press <code>B</code> → pick the Twin Blades → drag Fire and Thunder runes into the sockets → a 2-hit combo where every hit triggers every rune (Strategy + Decorator + Composite)</sub>
</p>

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

## 🚀 Quick Start

Pick a path first:

| I want to… | Where to go | Time |
| :--- | :--- | :--- |
| 🎮 **See what the game looks like** | Open the **[live demo](https://chenzhu50.github.io/dungeon-design-patterns/)**, or run it locally with [Path B](#-path-b-just-play-the-3d-trailer) | 1 minute |
| 📚 **Learn all 16 design patterns with the AI mentor** | Follow the four steps in [Path A](#-path-a-take-the-course-with-the-ai-mentor) | 5 weeks, reading 2–3 book chapters each week |

### 📚 Path A: Take the course with the AI mentor

There are no videos and no ready-made code to copy. You open this repository on your own computer in an AI coding tool, and the AI plays "Big Bird" (大鸟), the senior engineer from the book. Each week it hands you some bad code and a set of failing tests; you refactor it yourself while it asks questions, gives hints and wires your code into the 3D game.

**① Get three things ready**

| You need | What it's for | How to check |
| :--- | :--- | :--- |
| JDK 17 or newer | Runs your Kotlin code and tests | Run `java -version` in a terminal |
| Node.js 18 or newer | Previews the 3D game in your browser | Run `node -v` |
| An AI coding tool that reads repository rules | Acts as your mentor | Claude Code, Cursor, Codex, GitHub Copilot (VS Code) or Antigravity |

You'll also want a copy of *Big Talk Design Patterns* (《大话设计模式》); each week starts with reading its chapters.

**② Fork and clone your own copy**

Click **Fork** at the top right of this page to copy the repository to your GitHub account, then clone **your** copy:

```bash
git clone https://github.com/<your-github-username>/dungeon-design-patterns.git
cd dungeon-design-patterns
```

Why fork: your code and your progress (tracked in `PROGRESS.md`) live in your own repository, so you can commit as you go and continue on another machine.

**③ Open the folder in your AI tool**

Open the whole `dungeon-design-patterns` folder you just cloned (the folder itself, not a subfolder inside it):

| Tool | How to open it |
| :--- | :--- |
| Claude Code | Run `claude` inside the folder |
| Codex CLI | Run `codex` inside the folder |
| Cursor / Antigravity | **File → Open Folder**, pick the folder, then open the AI chat panel |
| GitHub Copilot | Open the folder in VS Code and switch Copilot Chat to **Agent** mode |

No setup needed. `AGENTS.md` at the repository root (Claude Code reads `CLAUDE.md`, Copilot reads `.github/copilot-instructions.md`) tells the AI how to mentor you. If it doesn't introduce itself as Big Bird, tell it: "Read AGENTS.md and PROGRESS.md first."

**④ Read, then start**

Read **chapters 0–6** of the book and skim **chapter 24 (Chain of Responsibility)**, then tell the AI:

> Hi Big Bird, I've finished the Week 1 reading. Let's start Week 1!

The mentor answers in English when you write in English.

### 🔁 How each week works

Every week follows the same five gates, and your progress is saved in `PROGRESS.md` automatically. If you stop halfway, open the AI tool again next time and it picks up where you left off.

| Gate | The AI mentor | You |
| :--- | :--- | :--- |
| **Gate 1** Warm-up | Asks you 1–2 questions based on the book's story | Answer in your own words |
| **Gate 2** The exercise | In Week 1, sets up the Kotlin project first; then writes working-but-bad code, a new requirement and a set of **failing** tests, and tells you which file to change | Figure out exactly what's wrong with the code |
| **Gate 3** Refactor | Gives hints in three levels when you're stuck; it won't write the solution unless you ask | **Refactor it yourself** until `./gradlew test` (Windows: `.\gradlew.bat test`) passes |
| **Gate 4** 3D reward | Wires your code into the game, upgrades the 3D scene and starts the server | Play the weapon, level or skill you just built in your browser |
| **Gate 5** Review | Reviews your code against the book's Java version and idiomatic Kotlin, then asks "did this really need the pattern?" | Answer, commit, and tag the week |

The chapters and patterns for each week are in the 5-week syllabus below. Once you finish a week, you can compare your answer with the reference solutions on the [`solutions` branch](https://github.com/ChenZhu50/dungeon-design-patterns/tree/solutions).

### 🎮 Path B: Just play the 3D trailer

#### 📦 Installation

**Option 1 · Command line (recommended)**: paste this one line into a terminal (macOS / Linux shell, Windows CMD or PowerShell 7+; no `npm install` needed), then open <http://localhost:8766>:

```bash
git clone https://github.com/ChenZhu50/dungeon-design-patterns.git && cd dungeon-design-patterns && node trailer/server.mjs
```

**Option 2 · No command line (via the GitHub UI)**:

1. Click the green **Code** button at the top right of this page → **Download ZIP**, then unzip it.
2. Windows: double-click `trailer/启动预告片预览.bat`. macOS / Linux: run `node trailer/server.mjs` in the unzipped folder.
3. Open <http://localhost:8766> in your browser.

**Option 3 · Zero install**: open the **[🎮 Live 3D Demo](https://chenzhu50.github.io/dungeon-design-patterns/)**.

#### How to play

| Input | What happens | Pattern behind it |
| :--- | :--- | :--- |
| `W` `A` `S` `D` / arrow keys | Move; walking into an enemy attacks it | — |
| `B` | Open the backpack: switch weapons, drag runes into weapon sockets (removing one costs gold) | Strategy · Decorator · Composite |
| When you attack | Damage resolves block → shield → armor → HP, with a number for each step | Chain of Responsibility |
| Boss fight | Rewrite the boss's tactics script in a panel | Interpreter |
| `Z` | Hourglass: rewind to the previous turn | Memento |
| `C` | Open the Kotlin / Java code X-ray | — |

The trailer shows what you'll have built by the end of the course. During the course you build these features yourself, week by week, in `dungeon-3d-showcase/`.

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

## 🧯 FAQ & Troubleshooting

<details>
<summary><b><code>EADDRINUSE</code>: the port is already in use</b></summary>

Port 8766 (trailer) or 8765 (course sandbox) is taken by another program. Pick another port:

```bash
PORT=9000 node trailer/server.mjs          # macOS / Linux
$env:PORT=9000; node trailer/server.mjs    # Windows PowerShell
```
</details>

<details>
<summary><b>The 3D view is black or stuck on the loading screen</b></summary>

- Make sure hardware acceleration is on (Chrome: Settings → System → Use graphics acceleration) and that <https://get.webgl.org/> works.
- Three.js loads from the jsDelivr CDN; if your network blocks it, switch networks and reload.
- Don't open `index.html` via `file://`; the browser blocks model loading. Start it with the `node` command above.
- Press `F12` and attach any red console errors to a [bug report](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose).
</details>

<details>
<summary><b>I changed the code but still see the old version</b></summary>

Hard-reload with `Ctrl + Shift + R` (macOS: `Cmd + Shift + R`). When editing trailer scripts, bump every `?v=N`; see [CONTRIBUTING](./CONTRIBUTING.en.md).
</details>

<details>
<summary><b><code>node</code> is not recognized, or it is too old</b></summary>

Install [Node.js 18 or newer](https://nodejs.org/), open a new terminal and check with `node -v`.
</details>

<details>
<summary><b>Week 1's <code>gradlew</code> complains about the JDK version</b></summary>

The course needs **JDK 17+**. Check with `java -version`; with several JDKs installed, point `JAVA_HOME` at 17 or newer. The mentor auto-detects the JDK following [`ARCHITECTURE_SPEC.md`](./docs/ARCHITECTURE_SPEC.md); if that fails, paste the error to it.
</details>

<details>
<summary><b>The AI tool just wrote the answer / isn't acting as the mentor</b></summary>

It didn't load the teaching rules. Make sure you opened the **repository's top-level folder** (the one containing `AGENTS.md`): Claude Code reads `CLAUDE.md`, Copilot reads `.github/copilot-instructions.md`, other tools read `AGENTS.md`. You can also tell it: "Read AGENTS.md and PROGRESS.md first, then continue."
</details>

<details>
<summary><b>I want to restart the course from scratch</b></summary>

In `PROGRESS.md`, set the current week back to `Week 1 / 5` and the gate to `Gate 0`, then tell your mentor "Let's start Week 1".
</details>

Still stuck? Ask in [Issues](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose) or read the [Configuration & API reference](./docs/CONFIGURATION.md).

---

## ⚙️ Configuration & API Reference

The full reference is **[`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md)**; the most common parts are below.

| Setting | Default | Notes |
| :--- | :--- | :--- |
| `PORT` env var | `8766` (trailer) / `8765` (course sandbox) | Local server port, e.g. `PORT=9000 node trailer/server.mjs` |
| Bind address | `127.0.0.1` | Local machine only |
| Three.js | `0.164.1` | Loaded from a CDN via the import map in `index.html`; pinned |
| Weapon, rune and gold numbers | `WEAPONS`, `RUNES`, `UNSOCKET_COST` in `trailer/src/main.js` | Bump the scripts' `?v=N` after editing |

From Week 1, the Kotlin `dungeon-server` and the 3D frontend talk over a JSON API on the same port (8765):

| Endpoint | Request body | Response body | Purpose |
| :--- | :--- | :--- | :--- |
| `GET /api/state` | — | `WorldViewDto` | Read the current world state |
| `POST /api/action` | `PlayerActionRequest` (`actionType`: `MOVE_OR_ATTACK` / `CAST_SKILL` / `EQUIP_LOADOUT` / `OPEN_BAG` / `UNDO_MEMENTO` / `REPLAY_MACRO` / `NEXT_FLOOR`) | `WorldViewDto` | Run one action; returns the new state and an event list |

| Key | Action |
| :--- | :--- |
| `W` `A` `S` `D` / arrow keys | Move or attack |
| `B` / `I` | Backpack (pick a weapon, socket runes) |
| `Z` | Rewind time (hourglass) |
| `C` | Kotlin / Java code X-ray |
| `Esc` | Back out one layer / menu |

Full JSON fields and examples: [`docs/ARCHITECTURE_SPEC.md`](./docs/ARCHITECTURE_SPEC.md).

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
│   ├── CONFIGURATION.md          # Commands, ports, controls, numbers & /api reference
│   └── 3D_ASSET_MANIFEST.md      # Reference dictionary for KayKit 3D GLB rigs, weapon nodes & 95 animations
├── .agents/skills/               # Standardized SOP skills for start-week and review-week
├── dungeon-3d-showcase/          # Course working frontend (port 8765, upgraded weekly as your Kotlin progresses)
└── trailer/                      # Frozen full-feature trailer (port 8766, deployed to Live Demo; replace with your finished build)
```

---

## 🤝 Contributing

Two kinds of help are most wanted: **bonus levels** that bring the remaining patterns (Factory Method, Proxy, Visitor and more) into the game (see [`curriculum/bonus/`](./curriculum/bonus/README.md)), and **weekly reference and community solutions** on the `solutions` branch. Bug reports, curriculum fixes and translations are welcome too. See [CONTRIBUTING](./CONTRIBUTING.en.md#where-to-help) (**don't open PRs with your course homework against `master`**). See [CHANGELOG](./CHANGELOG.md) for releases and [SECURITY](./SECURITY.md) for reporting vulnerabilities.

---

## 📜 License, Credits & Disclaimer

- **Code & Curriculum License**: All original code, architecture specs, and curriculum runbooks in this repository are released under the **[MIT License](./LICENSE)**.
- **3D Art Assets Attribution**: The 3D low-poly character and dungeon `.glb` models in `dungeon-3d-showcase/assets/` and `trailer/assets/` are created by **[Kay Lousberg (KayKit)](https://kaylousberg.com)** (_Dungeon Remastered_, _Adventurers_, _Skeletons_) and distributed under **[CC0 1.0 Universal (Public Domain)](https://creativecommons.org/publicdomain/zero/1.0/)**. Huge thanks to Kay Lousberg!
- **Disclaimer**: This is an independent, community-created open-source practice engine. It contains zero copyrighted text from any textbook and has no official affiliation with _Big Talk Design Patterns_ (《大话设计模式》), author Cheng Jie, or Tsinghua University Press. Supporting the official published book alongside this hands-on project is warmly encouraged!
