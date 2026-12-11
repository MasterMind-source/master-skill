<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="assets/brand/logo-light.png" />
  <img src="assets/brand/logo-light.png" alt="master-skills logo" width="118" />
</picture>

<h1>master-skills</h1>

<p>
  <strong>Evidence-driven methodology &amp; standalone meta-skills for creating, evolving, and auditing <code>agentskills</code> packages.</strong><br />
  <sub>Platform-agnostic · No 1–5 scoring rubrics · No automated prompt search · Verified by side-by-side real outputs</sub>
</p>

<p>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/spec-agentskills-0f172a?style=flat-square" alt="agentskills spec" /></a>
  <a href="docs/en/04-evaluation-results.md"><img src="https://img.shields.io/badge/eval-6_stations_%C2%B7_66_isolated_runs-1e3a5f?style=flat-square" alt="Empirical evaluation" /></a>
  <a href="docs/en/04-evaluation-results.md"><img src="https://img.shields.io/badge/regressions-0%2F6_across_v1%E2%86%92v4-334155?style=flat-square" alt="Zero regressions" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT License" /></a>
</p>

<p>
  <strong>English</strong> · <a href="README.zh-CN.md">简体中文</a>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#core-principles">Principles</a> ·
  <a href="#lifecycle--skills">Lifecycle</a> ·
  <a href="#results--showcase">Results &amp; Showcase</a> ·
  <a href="#quick-start">Quick Start</a> ·
  <a href="#documentation">Docs</a>
</p>

</div>

---

## Core Principles

Over-constrained scripts degrade deliverable quality; under-specified prompts drift across runs; edits that fix a new sample silently regress older ones. `master-skills` replaces proxy scores with four controlled engineering rules:

1. **Baseline-First Rules** — Run an isolated baseline (`v0`) without the target Skill first, then write rules strictly for observed deviations or omissions.
2. **Docs Before Scripts** — Keep `SKILL.md` concise (`30–150` lines, hard cap `< 500`). Add at most **1** small, non-interactive script strictly for deterministic data cleaning, reconciliation, or format validation—never UI or layout.
3. **Paired Blind Comparison** — Evaluate real task outputs side-by-side under identical inputs, model, permissions, and initial workspace state, with human confirmation instead of 1–5 rubrics.
4. **Regression-Guarded Evolution** — Address only `1–2` durable gaps per round, filter one-off case noise, retest prior samples, and roll back immediately if any applicable check fails.

## Lifecycle & Skills

```mermaid
flowchart LR
    B(["v0 Baseline<br/>Isolated Session"]) --> M["skill-maker<br/>Workflow 01"]
    M --> V1["v1 Draft<br/>Paired Check"]
    V1 --> E["skill-evolver<br/>Workflow 02"]
    E --> G{"Regression Gate<br/>New + Prior Sample"}
    G -->|Pass| VN(["v2 .. vN<br/>Compact & Verified"])
    G -->|Fail| RB["Immediate Rollback"]
    RB --> E
    V1 -.-> R["skill-review<br/>Read-Only Audit"]
    VN -.-> R
    R --> REC(["Markdown Run Record<br/>Telemetry + 5-Tier Rating"])
```

All three Skills follow the open `agentskills` format (`skills/<name>/SKILL.md`) and install independently across compatible coding agents.

| Skill | Specification | When to Use | Core Deliverable |
| :--- | :---: | :--- | :--- |
| **`skill-maker`** | [EN](skills/skill-maker/SKILL.md) · [中文](skills/skill-maker/SKILL.zh-CN.md) | Create a standalone Skill with 0, 1, or 2–3 representative samples | Verified `v1` Skill + saved baseline & approved outputs |
| **`skill-evolver`** | [EN](skills/skill-evolver/SKILL.md) · [中文](skills/skill-evolver/SKILL.zh-CN.md) | Refine or slim down an existing Skill, reassess after a model upgrade, or extract rules across multiple samples | Regression-checked `vN` Skill with one-off noise filtered |
| **`skill-review`** | [EN](skills/skill-review/SKILL.md) · [中文](skills/skill-review/SKILL.zh-CN.md) | Audit a completed creation, revision, or paired test run | Standalone Markdown record (`skill-review-*.md`) |

<details>
<summary><strong>Reference: 3 Task Types &amp; 3 Creation Entries</strong></summary>

<br />

| Dimension | Category | Engineering Strategy |
| :--- | :--- | :--- |
| **Task Type** | **Fixed Workflow** | Specify core steps, domain rules, and delivery checks; allow at most 1 small validation/data script when warranted. |
| **Task Type** | **Style & Conventions** | Minimize rigid steps; state principles, trade-offs, and 1–2 good/bad example pairs; skip scripts by default. |
| **Task Type** | **Capability Enhancement** | Baseline first to locate real model blind spots; add only missing domain knowledge or tool usage; prune after model upgrades. |
| **Creation Entry** | **Entry A · Default (1 Sample)** | Run 1 isolated baseline without the target Skill, draft `v1` for observed problems, verify side-by-side. |
| **Creation Entry** | **Entry B · No Sample / High Cost** | Draft from experience as *pending verification*; pair with a baseline on the first real task and prune redundant rules. |
| **Creation Entry** | **Entry C · High Reuse / High Stakes** | Baseline 2–3 representative samples to identify shared gaps; hold back 1 unseen sample for verification. |

</details>

## Results & Showcase

Evaluated end-to-end at baseline commit `76af7b8` across **6 real-world stations** covering **5 domains** (Office, Writing, Development, Communication, Design) and all **3 Skill types**—**24 Skill versions** and **66 isolated sessions** from `v0` baseline to `v4`.

| Mean `SKILL.md` Length | One-Off Noise Filtered | Original-Sample Regressions | `agentskills` Compliance | Pure-Markdown Ratio |
| :---: | :---: | :---: | :---: | :---: |
| **59.0 → 50.3 lines**<br /><sub>−14.7% · all `v4` in 41–56 lines</sub> | **6 / 6 (100%)**<br /><sub>Zero promo/meeting noise leaked</sub> | **0 / 6 (Zero)**<br /><sub>Full quality retained at `v4`</sub> | **24 / 24 (100%)**<br /><sub>Valid frontmatter · 0 empty dirs</sub> | **4 / 6 Stations**<br /><sub>Only `O1`, `D1` needed 1 script</sub> |

### Visual Deliverable Screenshots (`v0 → v4`)

<table>
  <tr>
    <td align="center" valign="top" width="38%">
      <a href="assets/eval-results/en/showcase_m3_v1_to_v4.png"><img src="assets/eval-results/en/showcase_m3_v1_to_v4.png" alt="M3 data card evolution from v0 baseline to v4" width="330" /></a><br />
      <sub><strong>M3 · Editorial Data Card</strong> (<code>56 → 54 lines</code>)<br />Unified visual series, Top 3–5 generalization &amp; zero promo noise</sub>
    </td>
    <td align="center" valign="top" width="62%">
      <a href="assets/eval-results/en/showcase_g2_v1_to_v4.png"><img src="assets/eval-results/en/showcase_g2_v1_to_v4.png" alt="G2 frontend editorial page evolution from v0 baseline to v4" width="540" /></a><br />
      <sub><strong>G2 · Tufte Editorial Page</strong> (<code>39 → 48 lines</code>)<br />Cross-topic style transfer, three-line tables &amp; 390px mobile scroll</sub>
    </td>
  </tr>
</table>

### 6-Station Benchmark Results

| Station | Domain · Type | `SKILL.md` (`v1 → v4`) | Key Observed Results |
| :--- | :--- | :---: | :--- |
| **O1** | Office · Fixed workflow | `39 → 41` (+5%) | Standardized reconciliation; **258s → 56s**, **−82% output tokens**, 20/20 checks pass |
| **W3** | Writing · Style guideline | `54 → 48` (−11%) | Removed source traces &amp; AI clichés; **−52% output tokens** on original sample |
| **D2** | Dev · Capability enhancement | `84 → 55` (−35%) | Fixed `msgspec` `Decimal`/TZ blind spots; first-try pass, **−49% latency** |
| **M3** | Comm · Style guideline | `56 → 54` (−4%) | Consistent editorial data-card series; **−49% held-out latency**, promo noise filtered |
| **G2** | Design · Capability enhancement | `39 → 48` (+23%) | Cross-topic style transfer + 390px layout; **−16%–27% latency**, **−47%–50% tokens** |
| **D1** | Dev · Fixed workflow | `82 → 56` (−32%) | Stable 6-section delivery + test-scope gate; **−14% held-out latency**, 100% check pass |

<table>
  <tr>
    <td align="center" valign="top" width="44%">
      <a href="assets/eval-results/en/chart_01_maker_latency_tokens.png"><img src="assets/eval-results/en/chart_01_maker_latency_tokens.png" alt="Paired elapsed time and output token comparison across six skill-maker stations" width="370" /></a><br />
      <sub><em>Paired latency &amp; output tokens (v0 baseline vs. v1)</em></sub>
    </td>
    <td align="center" valign="top" width="56%">
      <a href="assets/eval-results/en/chart_04_v1_to_v4_lines.png"><img src="assets/eval-results/en/chart_04_v1_to_v4_lines.png" alt="SKILL.md line counts across four generations (v1 to v4)" width="490" /></a><br />
      <sub><em>SKILL.md line convergence across v1 → v4 (mean 59.0 → 50.3)</em></sub>
    </td>
  </tr>
</table>

<details>
<summary><strong>More: Full v1 → v4 net line change &amp; verification pass-rate matrix</strong></summary>

<p align="center">
  <img src="assets/eval-results/en/chart_05_v4_full_matrix.png" alt="Net line changes and multi-round verification pass rates across six stations" width="660" />
</p>

</details>

See the full [**Evaluation Results**](docs/en/04-evaluation-results.md) for per-round logs, regression details, and environment notes.

See also the [five-group poet map experiment archive](experiments/v13-poet-map/README.md) and [remaining experiments](experiments/BACKLOG.zh-CN.md) (in Chinese).

## Quick Start

### Install

Compatible with **Claude Code**, **Codex**, **Antigravity**, **Cursor**, **Pi**, and other `agentskills`-compatible agents.

```bash
# Recommended: install via skills CLI
npx skills add MasterMind-source/master-skill
```

<details>
<summary><strong>Manual installation &amp; switching to Simplified Chinese</strong></summary>

Copy the directories under `skills/` into your agent's skills folder (`~/.claude/skills/`, `~/.agents/skills/`, or `.cursor/skills/`):

```bash
git clone https://github.com/MasterMind-source/master-skill.git
cp -r master-skill/skills/* ~/.agents/skills/
```

The English `SKILL.md` loads by default. To switch installed copies to Simplified Chinese:

```bash
for s in skill-maker skill-evolver skill-review; do
  cp ~/.agents/skills/$s/SKILL.zh-CN.md ~/.agents/skills/$s/SKILL.md
done
```

</details>

### Usage

```text
# Create a new Skill
"Turn this monthly reconciliation workflow into a reusable Skill using skill-maker."

# Refine or slim down an existing Skill
"Use skill-evolver to refine this Skill with these three reference outputs and prune redundant rules."

# Audit a completed run
"Run skill-review on this completed test and generate a Markdown run record."
```

> [!TIP]
> **Checkpoint control:** `skill-maker` and `skill-evolver` run autonomously to final output verification by default. Say `"check with me at key points"` at launch or mid-run to pause before drafting `SKILL.md`, adding scripts, or applying edits; say `"continue through to verification"` to resume autonomous execution.

## Documentation

### Reading Roadmap

| Category | # | Document | Links | Focus |
| :--- | :---: | :--- | :---: | :--- |
| **Docs** | 01 | **Philosophy** | [EN](docs/en/01-philosophy.md) · [中文](docs/zh-CN/01-philosophy.md) | Why paired output comparison beats rigid scripts and static rubrics |
| **Docs** | 02 | **Design** | [EN](docs/en/02-design.md) · [中文](docs/zh-CN/02-design.md) | Detailed mechanics across `skill-maker`, `skill-evolver`, and `skill-review` |
| **Docs** | 03 | **Testing Guide** | [EN](docs/en/03-testing-guide.md) · [中文](docs/zh-CN/03-testing-guide.md) | Two-stage isolated test protocol and 15 reference test slots |
| **Docs** | 04 | **Evaluation Results** | [EN](docs/en/04-evaluation-results.md) · [中文](docs/zh-CN/04-evaluation-results.md) | 6-station `v0 → v4` quantitative data, charts, and visual showcases |
| **Playbooks** | 01 | **Skill Creation Playbook** | [EN](playbooks/en/01-skill-creation-playbook.md) · [中文](playbooks/zh-CN/01-skill-creation-playbook.md) | Complete step-by-step specification for Workflow 01 |
| **Playbooks** | 02 | **Skill Evolution Playbook** | [EN](playbooks/en/02-skill-evolution-playbook.md) · [中文](playbooks/zh-CN/02-skill-evolution-playbook.md) | Complete step-by-step specification for Workflow 02 |

<details>
<summary><strong>Repository Structure</strong></summary>

```text
master-skill/
├── skills/                             # Installable Agent Skills (agentskills spec)
│   ├── skill-maker/                    # Workflow 01: create standalone Skills
│   ├── skill-evolver/                  # Workflow 02: refine, slim, & regression-check
│   └── skill-review/                   # Post-run audit & Markdown run record
├── playbooks/                          # Full operational reference manuals (en/, zh-CN/)
├── docs/                               # Methodology, architecture & benchmarks (en/, zh-CN/)
├── assets/
│   ├── brand/                          # Adaptive light/dark logo & character assets
│   └── eval-results/                   # Benchmark charts & visual deliverable comparisons
├── LICENSE
├── README.md
└── README.zh-CN.md
```

</details>

---

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/mascot-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="assets/brand/mascot-light.png" />
  <img src="assets/brand/mascot-light.png" alt="Master character" height="128" />
</picture>

<p>
  <strong>Maintained by <a href="https://github.com/MasterMind-source">Master</a></strong> · Released under the <a href="LICENSE">MIT License</a><br />
  <sub><em>Keep Skills compact. Test against reality. Roll back regressions.</em></sub>
</p>

</div>
