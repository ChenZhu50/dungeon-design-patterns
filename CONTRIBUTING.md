# 参与贡献 (Contributing)

<p align="center"><strong>🇨🇳 简体中文</strong> · <a href="./CONTRIBUTING.en.md">🇺🇸 English</a></p>

谢谢你愿意帮这门课变得更好！先说清楚这个仓库的特殊之处，再说怎么提交。

## 先读：这个仓库是一门「课」

- 仓库本身是**课程引擎**：教案、AI 导师规则、3D 前端和预告片。学习者 Fork 之后，会在**自己的 Fork 里**和 AI 导师一起写 Kotlin 代码。
- **请不要把你的作业（`dungeon-server/` 下的 Kotlin 实现）提 PR 到本仓库。** 那是你自己的学习成果，留在你的 Fork 里，并按 AI 导师提示打上自己的里程碑 Tag。
- `AGENTS.md` 定义了 AI 导师的人格和 5-Gate 闯关协议，改动它会影响所有学习者的体验，提交前请先开 Issue 讨论。

## 贡献方向

想帮忙但不知道从哪下手？按下面挑一个。每一类都有对应标签的 Issue，[筛选 `help wanted`](https://github.com/ChenZhu50/dungeon-design-patterns/issues?q=is%3Aissue+is%3Aopen+label%3A%22help+wanted%22) 就能看到全部。

### 🧩 1. 做一个番外关卡，把新的设计模式做进游戏（最欢迎）

主线 5 周覆盖了 16 种模式，还有 **工厂方法、模板方法、外观、代理、适配器、单例、中介者、访问者** 8 个没做。每一关就是一个模式加一个新玩法，比如代理模式做「战争迷雾」，中介者模式做「机关联动」。

- 你只需要写**一份教案**：Gate 1 问题、Gate 2 烂代码 + 新需求 + 红灯测试、三级提示、AI 导师要加的 3D 画面、Gate 5 复盘。不用写前端代码。
- 关卡清单、每关的玩法建议和教案模板见 [`curriculum/bonus/`](./curriculum/bonus/README.md)。
- 在带 [`new-level`](https://github.com/ChenZhu50/dungeon-design-patterns/issues?q=is%3Aissue+is%3Aopen+label%3Anew-level) 标签的 Issue 里留言认领，避免撞车。你也可以提议清单之外的玩法。

### 📝 2. 每周标答与社区解法（`help wanted`）

每周的题目就是 `curriculum/week-0X-*.md` 里 Gate 2 的初版烂代码和红灯测试。欢迎提交你的解法，让后来的学习者做完之后有东西可以对照。

- **标答不放在 `master`**。学习者用 AI 工具打开仓库时，AI 导师能读到 `master` 上的所有文件，放在这里等于把答案递到它手上。所以标答统一放在 [`solutions`](https://github.com/ChenZhu50/dungeon-design-patterns/tree/solutions) 分支，`AGENTS.md` 规定 AI 只有在学习者通过这一周的 Gate 5、或明确要求看标答时才能去读，并且只读这一周。
- 目录约定：
  - `solutions/week-0X/official/`：维护者学完这一周后整理的官方标答。
  - `solutions/week-0X/community/<你的 GitHub ID>/`：社区解法，每人一个目录。
- 一份解法包含：重构后的 `src/main` 与 `src/test`（这一周的测试全绿），加一份 `README.md` 写清楚思路、取舍、和其他解法哪里不一样。Kotlin 必须，Java 对照版可选。
- 提 PR 时把 **base 分支选成 `solutions`**，不要提到 `master`。
- 进度在带 `solution` 标签的跟踪 Issue 里维护。

### 🌏 3. 翻译、其他语言版本、AI 工具适配

| 方向 | 说明 |
| :--- | :--- |
| 课程英文版 | `curriculum/` 目前只有中文，从 Week 1 开始翻译成 `week-01-weapons.en.md`，适合第一次贡献 |
| 其他语言版本 | 课程默认 Kotlin。欢迎做 Java / Python / TypeScript 版本的 Gate 2 初版代码与测试 |
| AI 工具适配 | 在 Cursor、Gemini CLI、Windsurf 等工具上实测 `AGENTS.md` 是否生效，补上各自的规则文件（如 `.cursor/rules`） |

### 🐛 4. Bug 与勘误

| 类型 | 例子 |
| :--- | :--- |
| Bug | 预告片报错、按键无效、某个分辨率下 UI 遮挡、本地服务器启动失败 |
| 教案勘误 | `curriculum/` 中的错别字、与《大话设计模式》章节对不上、测试用例描述有歧义 |
| 文档同步 | `README.en.md`、`CONTRIBUTING.en.md` 与中文版不同步的地方 |

## 提交流程

1. 先搜索已有 Issue，没有就用 [Issue 模板](https://github.com/ChenZhu50/dungeon-design-patterns/issues/new/choose) 新建一个。小的错别字可以直接提 PR。
2. Fork → 从 `master` 新建分支，比如 `fix/backpack-tooltip` 或 `docs/week1-typo`。
3. 本地验证（见下方）。
4. 提交 PR，说明改了什么、为什么改、怎么验证的；涉及画面的请附截图或 GIF。

## 本地开发

```bash
git clone https://github.com/<你的用户名>/dungeon-design-patterns.git
cd dungeon-design-patterns
node trailer/server.mjs              # 预告片 http://localhost:8766
node dungeon-3d-showcase/server.mjs  # 课程演进端 http://localhost:8765
```

端口、目录职责和 JSON 协议见 [`docs/CONFIGURATION.md`](./docs/CONFIGURATION.md)。

## 约定

- **目录边界**：`trailer/` 是冻结的预告片（GitHub Pages 部署源），只接受 Bug 修复；课程中的画面演进只改 `dungeon-3d-showcase/`。
- **改了 `trailer/` 的脚本**：把 `index.html` 与 `src/main.js` 里所有 `?v=N` 一起加 1，否则线上用户会拿到缓存的旧脚本。
- **依赖版本**：Three.js 固定 `0.164.1`，不要随手升级。
- **不剧透**：`curriculum/` 每周的教案相互隔离，不要在前几周的文件里写后几周的答案。
- **Commit 信息**：推荐 `feat:` / `fix:` / `docs:` / `chore:` 前缀，一句话说清改动。
- **3D 资产**：只使用 CC0 或兼容 MIT 的资产，并在 README 致谢中注明来源。
- **中英双语**：改了 `README.md` 或 `CONTRIBUTING.md`，请同步改对应的英文文件（或在 PR 里说明还需要翻译）。

## 行为准则

请友善、就事论事。对初学者的问题保持耐心——这本来就是一个学习项目。

提交贡献即表示你同意你的贡献以 [MIT License](./LICENSE) 授权。
