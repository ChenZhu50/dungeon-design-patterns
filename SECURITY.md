# 安全策略 (Security Policy)

## 支持的版本

| 版本 | 是否接收安全修复 |
| :--- | :--- |
| `master` 分支 / 最新 Release | ✅ |
| 更早的 Tag | ❌ |

## 项目的攻击面

这是一个学习项目，绝大部分内容是文档和本地运行的代码：

- `trailer/` 和 `dungeon-3d-showcase/` 是纯静态前端，由 `server.mjs`（Node.js 内置 `http` 模块，无第三方依赖）在 `127.0.0.1` 上提供服务，只读取自身目录下的文件。
- 在线预告片托管在 GitHub Pages，没有后端、账号、Cookie 或数据收集。
- 课程中由 AI 导师生成的 `dungeon-server`（Kotlin + Ktor）默认只监听本机 `127.0.0.1:8765`，不应暴露到公网。
- 前端通过 CDN 加载 Three.js、GSAP、Tailwind、lucide，版本均已固定。

我们关心的问题包括但不限于：本地静态服务器的路径穿越、预告片页面的 XSS、CDN 依赖被投毒或版本被替换、`AGENTS.md` / 技能文件中可能诱导 AI 工具执行危险命令的内容。

## 如何报告漏洞

**请不要在公开 Issue 中披露漏洞细节。**

1. 首选：在本仓库的 **Security → Report a vulnerability** 私密提交（GitHub Private Vulnerability Reporting）。
2. 如果该入口不可用：开一个只写「需要私下联系报告安全问题」的 Issue（不要写细节），维护者会回复联系方式。

请尽量附上：受影响的文件与版本 / commit、复现步骤、影响评估，以及你建议的修复方式（如果有）。

## 响应时间

这是个人维护的开源项目，我们会尽力在 **7 天内**确认收到报告，并在确认问题后尽快修复、发布新版本，同时在 Release 说明中致谢报告者（除非你希望匿名）。
