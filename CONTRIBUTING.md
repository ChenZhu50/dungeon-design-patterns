# 参与贡献 (Contributing)

<p align="center"><strong>🇨🇳 简体中文</strong> · <a href="./CONTRIBUTING.en.md">🇺🇸 English</a></p>

谢谢你愿意帮这门课变得更好！先说清楚这个仓库的特殊之处，再说怎么提交。

## 先读：这个仓库是一门「课」

- 仓库本身是**课程引擎**：教案、AI 导师规则、3D 前端和预告片。学习者 Fork 之后，会在**自己的 Fork 里**和 AI 导师一起写 Kotlin 代码。
- **请不要把你的作业（`dungeon-server/` 下的 Kotlin 实现）提 PR 到本仓库。** 那是你自己的学习成果，留在你的 Fork 里，并按 AI 导师提示打上自己的里程碑 Tag。
- `AGENTS.md` 定义了 AI 导师的人格和 5-Gate 闯关协议，改动它会影响所有学习者的体验，提交前请先开 Issue 讨论。

## 欢迎的贡献

| 类型 | 例子 |
| :--- | :--- |
| 🐛 Bug | 预告片报错、按键无效、某个分辨率下 UI 遮挡、本地服务器启动失败 |
| 📚 教案勘误 | `curriculum/` 中的错别字、与《大话设计模式》章节对不上、测试用例描述有歧义 |
| 🤖 AI 工具适配 | 某个 AI 编程工具（Cursor / Codex / Copilot / Antigravity 等）没有正确加载 `AGENTS.md` 的复现与修复 |
| 🌏 翻译 | `README.en.md`、`CONTRIBUTING.en.md` 与中文版不同步的地方 |
| 💡 课程建议 | 某个模式在游戏里更自然的落地方式（请先开 Issue 讨论） |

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
