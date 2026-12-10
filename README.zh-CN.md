<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-dark.png" />
  <source media="(prefers-color-scheme: light)" srcset="assets/brand/logo-light.png" />
  <img src="assets/brand/logo-light.png" alt="master-skills logo" width="118" />
</picture>

<h1>master-skills</h1>

<p>
  <strong>面向 <code>agentskills</code> 规范的实证型 Agent Skill 制作、演进与复盘方法论，附三个可独立安装的元 Skill。</strong><br />
  <sub>不绑定特定 Agent 平台 · 省去 1–5 分静态评分表 · 无需自动化搜索 · 以真实任务成品对照为准</sub>
</p>

<p>
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/%E8%A7%84%E8%8C%83-agentskills-0f172a?style=flat-square" alt="agentskills 规范" /></a>
  <a href="docs/zh-CN/04-evaluation-results.md"><img src="https://img.shields.io/badge/%E5%AE%9E%E6%B5%8B-6_%E7%AB%99%E7%82%B9_%C2%B7_66_%E6%AC%A1%E9%9A%94%E7%A6%BB%E4%BC%9A%E8%AF%9D-1e3a5f?style=flat-square" alt="全周期实测" /></a>
  <a href="docs/zh-CN/04-evaluation-results.md"><img src="https://img.shields.io/badge/%E5%9B%9E%E5%BD%92%E9%80%80%E5%8C%96-0%2F6_%28v1%E2%86%92v4%29-334155?style=flat-square" alt="零退化" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/%E8%AE%B8%E5%8F%AF%E5%8D%8F%E8%AE%AE-MIT-475569?style=flat-square" alt="MIT 许可协议" /></a>
</p>

<p>
  <a href="README.md">English</a> · <strong>简体中文</strong>
  &nbsp;&nbsp;|&nbsp;&nbsp;
  <a href="#核心原则">核心原则</a> ·
  <a href="#生命周期与元-skill">生命周期</a> ·
  <a href="#实测表现">实测表现</a> ·
  <a href="#快速开始">快速开始</a> ·
  <a href="#文档导航">文档导航</a>
</p>

</div>

---

## 核心原则

脚本约束过死会压低成品质量，提示词过于宽泛会导致跨任务漂移，针对新样本的修补又常在不经意间破坏旧样本表现。`master-skills` 用四条受控工程准则替代代理打分指标：

1. **基线先行** — 先在独立会话中不加载目标 Skill 跑基线（`v0`），只针对实际观察到的偏差或遗漏编写规则，拒绝凭空堆砌。
2. **文档优先于脚本** — `SKILL.md` 保持精炼（`30–150` 行，硬上限 `< 500` 行）；仅在需要确定性数据清洗、精确对账或严格格式校验时，加入至多 **1** 个无交互小型脚本，不干涉 UI 与排版。
3. **同条件盲测对照** — 固定相同输入、模型、工具权限与初始工作区，直接并排比较真实任务成品，由人工确认而非依赖 1–5 分细项评分表。
4. **回归门禁与即时回滚** — 每轮只解决 `1–2` 处长期共性差异，剔除一次性活动噪声，同步复测旧样本，任一适用检查不通过立即撤销改动。

## 生命周期与元 Skill

```mermaid
flowchart LR
    B(["v0 基线测试<br/>独立隔离会话"]) --> M["skill-maker<br/>01 制作流程"]
    M --> V1["v1 初版<br/>配对对照验收"]
    V1 --> E["skill-evolver<br/>02 迭代流程"]
    E --> G{"回归验证门禁<br/>新样本 + 旧样本"}
    G -->|通过| VN(["v2 .. vN<br/>精炼且稳定"])
    G -->|未通过| RB["立即撤销本轮改动"]
    RB --> E
    V1 -.-> R["skill-review<br/>只读复盘审计"]
    VN -.-> R
    R --> REC(["Markdown 执行记录<br/>技术参数 + 五档定性评级"])
```

三个元 Skill 均严格遵循开放的 `agentskills` 规范（`skills/<name>/SKILL.md`），可独立部署于各类兼容 Coding Agent。

| Skill | 规范文件 | 适用场景 | 核心交付物 |
| :--- | :---: | :--- | :--- |
| **`skill-maker`** | [中文](skills/skill-maker/SKILL.zh-CN.md) · [EN](skills/skill-maker/SKILL.md) | 新建独立 Skill；支持无样本、单样本或 2–3 份代表样本 | 已对照验收的 `v1` Skill + 留存基线与验收成品 |
| **`skill-evolver`** | [中文](skills/skill-evolver/SKILL.zh-CN.md) · [EN](skills/skill-evolver/SKILL.md) | 迭代或精简已有 Skill、底层模型升级后复查，或基于多份样本提炼共性规则 | 过滤一次性噪声并通过回归检查的 `vN` Skill |
| **`skill-review`** | [中文](skills/skill-review/SKILL.zh-CN.md) · [EN](skills/skill-review/SKILL.md) | 在 Skill 制作、迭代或配对测试完成后复盘归档 | 独立 Markdown 执行记录（`skill-review-*.md`） |

<details>
<summary><strong>参考：三种任务类型与三种新建入口</strong></summary>

<br />

| 维度 | 类别 | 工程策略 |
| :--- | :--- | :--- |
| **任务类型** | **固定流程** | 写清核心步骤、业务口径与交付检查；确需数据清洗、对账或格式校验时，最多配 1 个无交互小型脚本。 |
| **任务类型** | **个性规范** | 减少死板步骤，讲清原则取舍并附 1–2 组正反例；默认不写脚本。 |
| **任务类型** | **能力强化** | 先跑基线定位模型真实盲区，仅补充缺失的专门知识或工具用法；模型升级通过基线后及时删减。 |
| **制作入口** | **入口 A · 默认（单样本）** | 用 1 份真实样本在独立会话跑基线，针对观察到的问题起草 `v1` 并配对验收。 |
| **制作入口** | **入口 B · 无样本 / 高成本** | 先基于经验起草并标记待验证；首次真实任务时补跑基线并删去多余条款。 |
| **制作入口** | **入口 C · 高复用 / 高代价** | 用 2–3 份代表样本跑基线提炼共性问题，另留 1 份未见样本用于最终验收复核。 |

</details>

## 实测表现

基于仓库提交 `76af7b8`，在覆盖 **办公、写作、开发、传播、设计五大领域** 与 **三种 Skill 类型** 的 **6 个真实站点** 上完成全周期对照实测：每站运行 1 轮 `skill-maker`（`v0 → v1`）与 3 轮连续 `skill-evolver`（`v1 → v4`），共产出 **24 个 Skill 版本**、执行 **66 次独立隔离会话**。

| `SKILL.md` 平均篇幅 | 一次性噪声过滤 | 最初原样本回归 | `agentskills` 规范检查 | 纯文档 Skill 占比 |
| :---: | :---: | :---: | :---: | :---: |
| **59.0 → 50.3 行**<br /><sub>−14.7% · `v4` 全部 41–56 行</sub> | **6 / 6（100%）**<br /><sub>活动与例会噪声零混入</sub> | **0 / 6（零退化）**<br /><sub>`v4` 完整保留原样本效果</sub> | **24 / 24（100%）**<br /><sub>元数据合规 · 零空目录</sub> | **4 / 6 站点**<br /><sub>仅 `O1`、`D1` 需 1 个脚本</sub> |

<p align="center">
  <img src="assets/eval-results/zh-CN/chart_04_v1_to_v4_lines.png" alt="六站 v1 至 v4 SKILL.md 篇幅变化曲线" width="660" /><br />
  <sub><em>图 1：六个真实站点从 v1 到 v4 的 SKILL.md 篇幅变化轨迹（均值 59.0 → 50.3 行）。</em></sub>
</p>

<details>
<summary><strong>展开预览：视觉类成品四代对照（M3 社媒数据卡片，v0 → v4）</strong></summary>

<p align="center">
  <img src="assets/eval-results/zh-CN/showcase_m3_v1_to_v4.png" alt="M3 数据卡片 v0 至 v4 实测成品对照" width="760" />
</p>

</details>

查看各站耗时与输出 Token 变化、完整验证矩阵及 `G2` 前端页面四代对照，请阅读完整 [**实测结果报告**](docs/zh-CN/04-evaluation-results.md)。

诗人地图的独立复核结果、失败项和复现说明见[已完成的实验复核](experiments/README.md)。

## 快速开始

### 安装

支持 **Claude Code**、**Codex**、**Antigravity**、**Cursor**、**Pi** 及其他兼容 `agentskills` 规范的 Agent。

```bash
# 推荐：通过 skills CLI 一键安装
npx skills add MasterMind-source/master-skill
```

<details>
<summary><strong>手动安装与切换简体中文版</strong></summary>

将 `skills/` 下的目录复制到 Agent 的本地 Skill 目录（`~/.claude/skills/`、`~/.agents/skills/` 或 `.cursor/skills/`）：

```bash
git clone https://github.com/MasterMind-source/master-skill.git
cp -r master-skill/skills/* ~/.agents/skills/
```

安装副本默认加载英文版 `SKILL.md`。如需切换为简体中文版，在本地安装目录执行：

```bash
for s in skill-maker skill-evolver skill-review; do
  cp ~/.agents/skills/$s/SKILL.zh-CN.md ~/.agents/skills/$s/SKILL.md
done
```

</details>

### 典型调用方式

```text
# 新建 Skill
“用 skill-maker 把这套月度对账流程做成一个可复用的 Skill。”

# 迭代或精简已有 Skill
“用 skill-evolver 结合这三份参考成品优化当前 Skill，并删去冗余约束。”

# 复盘归档
“用 skill-review 复盘刚才的 Skill 测试，生成一份 Markdown 执行记录。”
```

> [!TIP]
> **确认节点控制：** `skill-maker` 与 `skill-evolver` 默认自主推进至最终成品对照验收。启动或中途说 `“关键节点先让我确认”`，即可在起草 `SKILL.md` 前、新增脚本前或实施改动前暂停；说 `“后面不用停，直接跑到验收”` 可随时切回自主推进。

## 文档导航

### 阅读路线图

| 分类 | 序号 | 文档 | 链接 | 核心内容 |
| :--- | :---: | :--- | :---: | :--- |
| **设计文档** | 01 | **设计理念** | [中文](docs/zh-CN/01-philosophy.md) · [EN](docs/en/01-philosophy.md) | 为什么用真实成品对照取代僵硬脚本与静态打分表 |
| **设计文档** | 02 | **具体设计** | [中文](docs/zh-CN/02-design.md) · [EN](docs/en/02-design.md) | `skill-maker`、`skill-evolver` 与 `skill-review` 的完整机制 |
| **设计文档** | 03 | **实测流程** | [中文](docs/zh-CN/03-testing-guide.md) · [EN](docs/en/03-testing-guide.md) | 两阶段隔离测试规范与 15 个参考测题槽位 |
| **设计文档** | 04 | **实测结果** | [中文](docs/zh-CN/04-evaluation-results.md) · [EN](docs/en/04-evaluation-results.md) | 六站 `v0 → v4` 量化数据、图表与视觉成品对照 |
| **操作手册** | 01 | **Skill 制作流程参考手册** | [中文](playbooks/zh-CN/01-skill-creation-playbook.md) · [EN](playbooks/en/01-skill-creation-playbook.md) | 01 制作流程的完整执行规范 |
| **操作手册** | 02 | **Skill 迭代流程参考手册** | [中文](playbooks/zh-CN/02-skill-evolution-playbook.md) · [EN](playbooks/en/02-skill-evolution-playbook.md) | 02 迭代流程的完整执行规范 |

<details>
<summary><strong>仓库目录结构</strong></summary>

```text
master-skill/
├── skills/                             # 可独立安装的 Agent Skill（agentskills 规范）
│   ├── skill-maker/                    # 01 制作流程：从基线到初版验收
│   ├── skill-evolver/                  # 02 迭代流程：多样本提炼、精简与回归保护
│   └── skill-review/                   # 事后复盘：技术参数采集与五档定性归档
├── playbooks/                          # 完整操作参考手册（zh-CN/, en/）
├── docs/                               # 设计理念、架构说明与实测报告（zh-CN/, en/）
├── assets/
│   ├── brand/                          # 适配明暗主题的 Logo 与个人形象素材
│   └── eval-results/                   # 中英文评测图表与视觉成品对照拼图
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
  <img src="assets/brand/mascot-light.png" alt="Master 个人形象" height="128" />
</picture>

<p>
  <strong>由 <a href="https://github.com/MasterMind-source">Master</a> 维护</strong> · 基于 <a href="LICENSE">MIT 许可协议</a> 开源<br />
  <sub><em>保持精炼，以真实产出为准，遇退化即回滚。</em></sub>
</p>

</div>
