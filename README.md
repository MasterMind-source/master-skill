# master-skills

[English](README.md) · [简体中文](README.zh-CN.md)

A method for creating and refining Agent Skills, with two standalone Skills you can install. The method requires no numeric scoring, automated search, or specific agent platform.

## Core Idea

Overly rigid scripts can lower output quality, and loose prompts can lead to inconsistent results. A change that helps one sample can also hurt another. Compare the outputs directly and skip the 1–5 scoring rubric.

- Write rules for specific problems observed in baseline tests.
- Start with documentation. Add a small script only when needed to handle data or formatting.
- Compare outputs from real tasks side by side, using the baseline and the initial Skill, or the versions before and after an edit. Ask the user to confirm the result.
- Review one sample at a time, leave out one-off details, retest older samples each round, and undo changes that cause regressions.

## Repository Structure

### 1. For Agents (`skills/` & `agent/`)

| Skill / Playbook | English | 简体中文 | Scope |
| :--- | :--- | :--- | :--- |
| **`skill-maker`** | [skills/skill-maker/SKILL.md](skills/skill-maker/SKILL.md) | [skills/skill-maker/SKILL.zh-CN.md](skills/skill-maker/SKILL.zh-CN.md) | Create a Skill with 0 or 1 sample, or with 2–3 samples for tasks likely to recur often |
| **`skill-evolver`** | [skills/skill-evolver/SKILL.md](skills/skill-evolver/SKILL.md) | [skills/skill-evolver/SKILL.zh-CN.md](skills/skill-evolver/SKILL.zh-CN.md) | Refine or shorten a Skill, review it after a model upgrade, or derive rules from multiple reference samples |
| **Creation Playbook (01)** | [agent/en/01-skill-creation-playbook.md](agent/en/01-skill-creation-playbook.md) | [agent/zh-CN/01-skill-creation-playbook.md](agent/zh-CN/01-skill-creation-playbook.md) | Detailed steps for Workflow 01 |
| **Evolution Playbook (02)** | [agent/en/02-skill-evolution-playbook.md](agent/en/02-skill-evolution-playbook.md) | [agent/zh-CN/02-skill-evolution-playbook.md](agent/zh-CN/02-skill-evolution-playbook.md) | Detailed steps for Workflow 02 |

### 2. Design Docs (`docs/`)

| Document | English | 简体中文 |
| :--- | :--- | :--- |
| **Philosophy** | [docs/en/01-philosophy.md](docs/en/01-philosophy.md) | [docs/zh-CN/01-philosophy.md](docs/zh-CN/01-philosophy.md) |
| **Design** | [docs/en/02-design.md](docs/en/02-design.md) | [docs/zh-CN/02-design.md](docs/zh-CN/02-design.md) |

## Installation

`skills/skill-maker/` and `skills/skill-evolver/` follow the open `agentskills` format. They work with Claude Code, Codex, Antigravity, Cursor, Pi, and other compatible agents.

```bash
# Install via skills CLI
npx skills add MasterMind-source/master-skill
```

You can also copy `skills/skill-maker` and `skills/skill-evolver` to your agent's skills directory, such as `~/.claude/skills/`, `~/.agents/skills/`, or `.cursor/skills/`. To use the Chinese version by default, replace `SKILL.md` with the contents of `SKILL.zh-CN.md` in the same directory.

## License

[MIT](LICENSE)
