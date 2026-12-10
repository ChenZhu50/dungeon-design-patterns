# Contributing

<p align="center"><strong>🇺🇸 English</strong> · <a href="./CONTRIBUTING.md">🇨🇳 简体中文</a></p>

Thanks for helping make this course better! First a few things that make this repository different, then how to submit.

## Read first: this repository is a course

- The repository itself is the **course engine**: the curriculum, the AI mentor rules, the 3D frontend and the trailer. Learners fork it and write their Kotlin code **in their own fork**, together with the AI mentor.
- **Please don't open PRs with your homework (your Kotlin implementation under `dungeon-server/`).** That is your own learning work: keep it in your fork and tag your own milestones when the mentor prompts you.
- `AGENTS.md` defines the mentor's persona and the 5-Gate protocol. Changing it affects every learner, so please open an issue to discuss before sending a change.

## Contributions we welcome

| Type | Examples |
| :--- | :--- |
| 🐛 Bugs | Trailer errors, keys that do nothing, UI overlapping at some resolution, local server fails to start |
| 📚 Curriculum fixes | Typos in `curriculum/`, chapters that don't match *Big Talk Design Patterns* (《大话设计模式》), ambiguous test descriptions |
| 🤖 AI tool support | Reproductions and fixes when an AI coding tool (Cursor / Codex / Copilot / Antigravity …) doesn't load `AGENTS.md` correctly |
| 🌏 Translation | Places where `README.en.md` or this file drift from the Chinese versions |
| 💡 Course ideas | A more natural way to fit a pattern into the game (please open an issue first) |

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
