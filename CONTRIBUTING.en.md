# Contributing

<p align="center"><strong>🇺🇸 English</strong> · <a href="./CONTRIBUTING.md">🇨🇳 简体中文</a></p>

Thanks for helping make this course better! First a few things that make this repository different, then how to submit.

## Read first: this repository is a course

- The repository itself is the **course engine**: the curriculum, the AI mentor rules, the 3D frontend and the trailer. Learners fork it and write their Kotlin code **in their own fork**, together with the AI mentor.
- **Please don't open PRs with your homework (your Kotlin implementation under `dungeon-server/`).** That is your own learning work: keep it in your fork and tag your own milestones when the mentor prompts you.
- `AGENTS.md` defines the mentor's persona and the 5-Gate protocol. Changing it affects every learner, so please open an issue to discuss before sending a change.

## Where to help

Want to help but don't know where to start? Pick one below. Each kind has labeled issues; [filter by `help wanted`](https://github.com/ChenZhu50/dungeon-design-patterns/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) to see them all.

### 🧩 1. Build a bonus level that brings a new pattern into the game (most wanted)

The 5-week main track covers 16 patterns. Eight are still missing: **Factory Method, Template Method, Facade, Proxy, Adapter, Singleton, Mediator, Visitor**. Each level is one pattern plus one new mechanic, e.g. Proxy as fog of war, Mediator as linked traps and doors.

- You only write **one lesson file**: the Gate 1 question, Gate 2 bad code + new requirement + failing tests, the three-tier hints, the 3D change the AI mentor should make, and the Gate 5 review. No frontend code needed.
- The level list, suggested mechanics and the lesson template are in [`curriculum/bonus/`](./curriculum/bonus/README.md) (Chinese; English lessons are welcome too).
- Claim a level by commenting on its [`new-level`](https://github.com/ChenZhu50/dungeon-design-patterns/issues?q=is%3Aissue+is%3Aopen+label%3Anew-level) issue so two people don't build the same one. Ideas outside the list are welcome.

### 📝 2. Weekly reference solutions and community solutions (`help wanted`)

Each week's exercise is the Gate 2 bad code and failing tests in `curriculum/week-0X-*.md`. Send your solution so later learners have something to compare against once they're done.

- **Solutions never go on `master`.** When a learner opens the repo in an AI tool, the mentor can read every file on `master`, so a solution there hands it the answer. Solutions live on the [`solutions`](https://github.com/ChenZhu50/dungeon-design-patterns/tree/solutions) branch, and `AGENTS.md` only lets the AI read a week's solutions after the learner passes that week's Gate 5 or explicitly asks, and only that week.
- Layout:
  - `solutions/week-0X/official/`: the maintainer's reference solution, published after finishing that week.
  - `solutions/week-0X/community/<your-github-id>/`: community solutions, one folder per person.
- A solution contains the refactored `src/main` and `src/test` (that week's tests all green) plus a `README.md` explaining the approach, the trade-offs, and how it differs from other solutions. Kotlin is required; a Java version is optional.
- Open the PR against the **`solutions` base branch**, not `master`.
- Progress is tracked in the issue labeled `solution`.

### 🌏 3. Translation, other languages, AI tool support

| Area | Notes |
| :--- | :--- |
| English curriculum | `curriculum/` is Chinese only. Start with Week 1 as `week-01-weapons.en.md`; a good first contribution |
| Other languages | The course defaults to Kotlin. Java / Python / TypeScript versions of the Gate 2 starter code and tests are welcome |
| AI tool support | Check that `AGENTS.md` works in Cursor, Gemini CLI, Windsurf and others, and add their rule files (e.g. `.cursor/rules`) |

### 🐛 4. Bugs and fixes

| Type | Examples |
| :--- | :--- |
| Bugs | Trailer errors, keys that do nothing, UI overlapping at some resolution, local server fails to start |
| Curriculum fixes | Typos in `curriculum/`, chapters that don't match *Big Talk Design Patterns* (《大话设计模式》), ambiguous test descriptions |
| Docs in sync | Places where `README.en.md` or this file drift from the Chinese versions |

## How to submit

1. Search existing issues; if there's none, open one with an [issue template](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose). Small typo fixes can go straight to a PR.
2. Fork, then branch from `master`, e.g. `fix/backpack-tooltip` or `docs/week1-typo`.
3. Verify locally (see below).
4. Open a PR describing what changed, why, and how you verified it. For anything visual, attach a screenshot or GIF.

## Local development

```bash
git clone https://github.com/<your-username>/dungeon-design-patterns.git
cd dungeon-design-patterns
node trailer/server.mjs              # trailer: http://localhost:8766
node dungeon-3d-showcase/server.mjs  # course sandbox: http://localhost:8765
```

Ports, folder roles and the JSON protocol are documented in [`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md).

## Conventions

- **Folder boundaries**: `trailer/` is the frozen trailer (the GitHub Pages source) and only takes bug fixes. Visual changes that follow the course go in `dungeon-3d-showcase/`.
- **Editing `trailer/` scripts**: bump every `?v=N` in `index.html` and `src/main.js` together, or players who already visited will keep running the cached old scripts.
- **Dependencies**: Three.js is pinned to `0.164.1`. Don't upgrade it casually.
- **No spoilers**: each week's curriculum file is isolated. Don't put a later week's answers in an earlier week's file.
- **Commit messages**: prefer `feat:` / `fix:` / `docs:` / `chore:` prefixes and one clear sentence.
- **3D assets**: only CC0 or MIT-compatible assets, credited in the README.
- **Bilingual docs**: if you change `README.md` or `CONTRIBUTING.md`, update the English file too (or say in the PR that it still needs translating).

## Code of conduct

Be kind and stick to the issue. Be patient with beginners' questions; this is a learning project.

By contributing, you agree that your contribution is licensed under the [MIT License](./LICENSE).
