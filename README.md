# master-skills

[English](README.md) · [简体中文](README.zh-CN.md)

A method for creating, refining, and reviewing Agent Skills, with three standalone Skills you can install. The method requires no numeric scoring, automated search, or specific agent platform.

## Core Idea

Overly rigid scripts can lower output quality, and loose prompts can lead to inconsistent results. A change that helps one sample can also hurt another. Compare the outputs directly and skip the 1–5 scoring rubric.

- Run a baseline without the target Skill, then write rules for the specific problems you observe.
- Start with documentation. Add 1 small script only for data cleaning, reconciliation, format validation, or objective errors that persist despite written rules.
- Compare outputs from real tasks side by side, using the baseline and the initial Skill, or the versions before and after an edit. Ask the user to confirm the result.
- Compare multiple samples one at a time in blind tests, leave out one-off details, retest older samples each round, and undo changes that cause regressions.

## Repository Structure

### 1. For Agents (`skills/` & `agent/`)

| Skill / Playbook | English | 简体中文 | Scope |
| :--- | :--- | :--- | :--- |
| **`skill-maker`** | [skills/skill-maker/SKILL.md](skills/skill-maker/SKILL.md) | [skills/skill-maker/SKILL.zh-CN.md](skills/skill-maker/SKILL.zh-CN.md) | Create a Skill with 0 or 1 sample, or with 2–3 samples for tasks likely to recur often |
| **`skill-evolver`** | [skills/skill-evolver/SKILL.md](skills/skill-evolver/SKILL.md) | [skills/skill-evolver/SKILL.zh-CN.md](skills/skill-evolver/SKILL.zh-CN.md) | Refine or shorten a Skill, reassess it after a model upgrade, or derive rules from multiple reference samples |
| **`skill-review`** | [skills/skill-review/SKILL.md](skills/skill-review/SKILL.md) | [skills/skill-review/SKILL.zh-CN.md](skills/skill-review/SKILL.zh-CN.md) | Review a completed Skill creation, revision, or test and write a Markdown run record |
| **Creation Playbook (01)** | [agent/en/01-skill-creation-playbook.md](agent/en/01-skill-creation-playbook.md) | [agent/zh-CN/01-skill-creation-playbook.md](agent/zh-CN/01-skill-creation-playbook.md) | Detailed steps for Workflow 01 |
| **Evolution Playbook (02)** | [agent/en/02-skill-evolution-playbook.md](agent/en/02-skill-evolution-playbook.md) | [agent/zh-CN/02-skill-evolution-playbook.md](agent/zh-CN/02-skill-evolution-playbook.md) | Detailed steps for Workflow 02 |

### 2. Design Docs (`docs/`)

| Document | English | 简体中文 |
| :--- | :--- | :--- |
| **Philosophy** | [docs/en/01-philosophy.md](docs/en/01-philosophy.md) | [docs/zh-CN/01-philosophy.md](docs/zh-CN/01-philosophy.md) |
| **Design** | [docs/en/02-design.md](docs/en/02-design.md) | [docs/zh-CN/02-design.md](docs/zh-CN/02-design.md) |
| **Testing Guide** | [docs/en/03-testing-guide.md](docs/en/03-testing-guide.md) | [docs/zh-CN/03-testing-guide.md](docs/zh-CN/03-testing-guide.md) |
| **Evaluation Results** | [docs/en/04-evaluation-results.md](docs/en/04-evaluation-results.md) | [docs/zh-CN/04-evaluation-results.md](docs/zh-CN/04-evaluation-results.md) |

## Installation and Use

`skills/skill-maker`, `skills/skill-evolver`, and `skills/skill-review` follow the open `agentskills` format. They work with Claude Code, Codex, Antigravity, Cursor, Pi, and other compatible agents.

```bash
# Install via skills CLI
npx skills add MasterMind-source/master-skill
```

You can also copy the three Skill directories to your agent's skills directory, such as `~/.claude/skills/`, `~/.agents/skills/`, or `.cursor/skills/`. The English `SKILL.md` loads by default. To use Chinese, replace its contents in the installed copy with the contents of `SKILL.zh-CN.md` from the same directory.

`skill-maker` and `skill-evolver` proceed on their own until final verification by default. Say "check with me at key points" to enable optional confirmation at the start or during the run.

## License

[MIT](LICENSE)
