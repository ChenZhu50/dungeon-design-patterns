# 📝 每周标答与社区解法 (Weekly Solutions)

> ⚠️ **剧透警告**：这里是答案。请先在 `master` 上和 AI 导师一起做完这一周（通过 Gate 5）再来看。
> **Spoiler warning**: these are answers. Finish the week with your AI mentor (pass Gate 5) before reading.

这个分支只放答案，所以不和 `master` 合并。学习者在 `master` 上学习时，AI 导师读不到这里；按 `AGENTS.md` 的规则，只有学习者通过当周 Gate 5、或明确要求看标答时，AI 才会来读**当周**的内容。

## 目录

```text
solutions/
├── week-01/
│   ├── official/                # 官方标答（维护者学完这一周后发布）
│   └── community/
│       └── <GitHub ID>/         # 社区解法，每人一个目录
├── week-02/ …
└── week-05/
```

| 周次 | 题目（Gate 2 初版代码与红灯测试） | 官方标答 | 社区解法 |
| :--- | :--- | :---: | :---: |
| Week 1 | [`week-01-weapons.md`](https://github.com/ChenZhu50/dungeon-design-patterns/blob/master/curriculum/week-01-weapons.md) | ⏳ | 0 |
| Week 2 | `week-02-biomes.md` | ⏳ | 0 |
| Week 3 | `week-03-map-inventory.md` | ⏳ | 0 |
| Week 4 | `week-04-skills-states.md` | ⏳ | 0 |
| Week 5 | `week-05-command-memento.md` | ⏳ | 0 |

## 提交一份社区解法

1. Fork 仓库，从 **`solutions`** 分支新建你的分支。
2. 在 `solutions/week-0X/community/<你的 GitHub ID>/` 下放：
   - `src/main/kotlin/...`：重构后的代码
   - `src/test/kotlin/...`：这一周的验收测试（必须全绿，可以加你自己的测试）
   - `README.md`：用了哪些模式、为什么这样拆、做了哪些取舍、和其他解法哪里不一样
   - 可选：`java/` 目录放对照原书的 Java 写法
3. 提 PR 时 **base 分支选 `solutions`**，标题写 `solution(week-0X): <你的 ID>`。
4. 顺手把上面表格里的社区解法数量加 1。

评审只看三件事：测试全绿、思路说清楚、没有明显的过度设计。同一周欢迎很多种不同的解法，风格不一样正好给后来的人对照。

## Submitting a community solution (English)

Fork the repo, branch from **`solutions`**, and add `solutions/week-0X/community/<your-github-id>/` with the refactored `src/main`, that week's tests in `src/test` (all green), and a `README.md` on your approach and trade-offs (Java version optional). Open the PR against the **`solutions`** base branch, titled `solution(week-0X): <your-id>`.
