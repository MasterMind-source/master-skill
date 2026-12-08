# master-skills

[English](README.md) · [简体中文](README.zh-CN.md)

本仓库介绍如何制作、迭代和复盘 Agent Skill，并提供三个可独立安装的 Skill。这套方法不依赖静态评分表、自动搜索或特定平台。

## 核心思路

脚本约束过多会影响成品质量，要求过少又容易导致结果不一致。改善新样本的改动也可能影响旧样本。这套方法省去 1–5 分评分，直接对照成品。

- 先做未加载目标 Skill 的基线测试，再针对观察到的具体问题写规则。
- 先写文档。仅在需要数据清洗、对账、格式校验，或文字约束仍无法解决客观错误时，使用 1 个小型脚本。
- 对照真实任务的成品，比较基线与初版，或比较修改前后的结果，由用户确认。
- 有多份样本时逐份做盲测对照，略去一次性要求。每轮复测旧样本，出现退化就撤销本轮改动。

## 仓库目录

### 一、Agent 使用的 Skill 与手册（`skills/` 与 `agent/`）

| 内容 | 简体中文 | English | 适用范围 |
| :--- | :--- | :--- | :--- |
| **`skill-maker`** | [skills/skill-maker/SKILL.zh-CN.md](skills/skill-maker/SKILL.zh-CN.md) | [skills/skill-maker/SKILL.md](skills/skill-maker/SKILL.md) | 新建 Skill，无样本或只有一份样本时也可开始，复用要求高时可用 2–3 份样本 |
| **`skill-evolver`** | [skills/skill-evolver/SKILL.zh-CN.md](skills/skill-evolver/SKILL.zh-CN.md) | [skills/skill-evolver/SKILL.md](skills/skill-evolver/SKILL.md) | 迭代或精简已有 Skill，在模型升级后复查，或用多份参考样本逐步提炼规则 |
| **`skill-review`** | [skills/skill-review/SKILL.zh-CN.md](skills/skill-review/SKILL.zh-CN.md) | [skills/skill-review/SKILL.md](skills/skill-review/SKILL.md) | 在 Skill 制作、迭代或测试完成后复盘，生成 Markdown 执行记录 |
| **01 制作流程参考手册** | [agent/zh-CN/01-skill-creation-playbook.md](agent/zh-CN/01-skill-creation-playbook.md) | [agent/en/01-skill-creation-playbook.md](agent/en/01-skill-creation-playbook.md) | 制作流程的完整执行参考 |
| **02 迭代流程参考手册** | [agent/zh-CN/02-skill-evolution-playbook.md](agent/zh-CN/02-skill-evolution-playbook.md) | [agent/en/02-skill-evolution-playbook.md](agent/en/02-skill-evolution-playbook.md) | 迭代流程的完整执行参考 |

### 二、设计文档（`docs/`）

| 文档 | 简体中文 | English |
| :--- | :--- | :--- |
| **设计理念** | [docs/zh-CN/01-philosophy.md](docs/zh-CN/01-philosophy.md) | [docs/en/01-philosophy.md](docs/en/01-philosophy.md) |
| **具体设计** | [docs/zh-CN/02-design.md](docs/zh-CN/02-design.md) | [docs/en/02-design.md](docs/en/02-design.md) |
| **实测流程** | [docs/zh-CN/03-testing-guide.md](docs/zh-CN/03-testing-guide.md) | [docs/en/03-testing-guide.md](docs/en/03-testing-guide.md) |
| **实测结果** | [docs/zh-CN/04-evaluation-results.md](docs/zh-CN/04-evaluation-results.md) | [docs/en/04-evaluation-results.md](docs/en/04-evaluation-results.md) |

## 安装与使用

`skills/skill-maker`、`skills/skill-evolver` 和 `skills/skill-review` 遵循 `agentskills` 开放规范，可用于 Claude Code、Codex、Antigravity、Cursor、Pi 等兼容的 Agent。

```bash
# 通过 skills CLI 安装
npx skills add MasterMind-source/master-skill
```

也可以将这三个 Skill 目录复制到 Agent 的 Skill 目录，如 `~/.claude/skills/`、`~/.agents/skills/` 或 `.cursor/skills/`。默认加载英文版 `SKILL.md`。如需使用中文版，在安装副本中用同目录的 `SKILL.zh-CN.md` 内容替换 `SKILL.md`。

`skill-maker` 和 `skill-evolver` 默认自主推进到最终验收。启动或中途说“关键节点先让我确认”即可开启确认。

## 许可协议

[MIT](LICENSE)
