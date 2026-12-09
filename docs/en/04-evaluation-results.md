# Evaluation Results

[简体中文](../zh-CN/04-evaluation-results.md) · [Previous · Testing Guide](03-testing-guide.md) · [Back to README](../../README.md)

This page records the full-cycle results from the first six `master-skill` stations, covering one `skill-maker` round and three consecutive `skill-evolver` rounds. The target Skills progressed from a v0 baseline to v4.

---

## 1. Scope and Isolation

The evaluation used `master-skill` commit `76af7b8` as its baseline. The six stations covered five domains—Office, Writing, Development, Communication, and Design—and three Skill types: fixed workflow, style guideline, and capability enhancement, with two stations per type. Each station completed one `skill-maker` round (v0 → v1) and three `skill-evolver` rounds (v1 → v2 → v3 → v4), producing 24 Skill versions and 66 independent isolated session runs. All test materials came from real public datasets or real open-source repositories.

Creation, refinement, and target-task runs used isolated directories outside the repository and fresh sessions. Original samples, held-out samples, and ground-truth materials were stored separately. The environment used Codex CLI through the `codex-dispatcher` MCP. The underlying model was primarily `gpt-6.2-sol`, with automatic fallback to `gpt-6.1-sol` during upstream interruptions. The model used for each run was recorded.

### Core Statistics

- Mean `SKILL.md` length across the six stations fell from **59.0 lines** at v1 to **50.3 lines** at v4, a **14.7%** reduction. All v4 Skills were **41–56 lines** long.
- All **6/6** deliberately planted one-off promotional noise items were filtered out and kept out of long-term Skills and scripts.
- All **6/6** stations reran the original samples at v4 with no regression.
- All **24/24** versions passed the `agentskills` check, with no empty directories.

---

## 2. Paired Comparison Across the Six `skill-maker` Stations

The table compares a baseline run without the target Skill against a run with v1 loaded. Elapsed time and output tokens were recorded separately for the original and held-out samples.

![Paired elapsed time and output token comparison across six skill-maker stations](../../assets/eval-results/en/chart_01_maker_latency_tokens.png)

| Station | Original sample | Held-out sample | Main difference between baseline and v1 |
| --- | --- | --- | --- |
| **O1** Office · Fixed workflow | `2017-10`, 4,631 orders | `2018-08`, 6,512 orders | v1 standardized the reconciliation difference and passed all 18 checks. The two runs fell from about 258 seconds to 54.5 / 57.1 seconds, with about 82% fewer output tokens. |
| **W3** Writing · Style guideline | “Containers” | “Compound Interest” | v1 removed source traces, encyclopedia-like sequencing, and sentimental endings. The held-out article opened with a practical business context. Original-sample output tokens fell by 52%. |
| **D2** Development · Capability enhancement | `event_codec.py` | `config_patch.py` | v1 avoided the incompatibility between `Meta(gt)` and `Decimal` and handled timezone validation. The original sample went from an initial error and retry to a passing run, with 49% less elapsed time. |
| **M3** Communication · Style guideline | `2017-10` data card | `2018-08` data card | v1 kept both cards within one visual system and adapted to an additional payment category. Held-out task time fell by 49%. |
| **G2** Design · Capability enhancement | `master-skill` overview page | “Containers” brief | v1 fixed note layout and type hierarchy, then carried the reference style across topics. Elapsed time fell by 16%–27%, and output tokens by 47%–50%. |
| **D1** Development · Fixed workflow | `naturalsize(space)` | `intword(separator)` | v1 stabilized the six-section Chinese delivery template and avoided overstated test scope and compiled artifacts. Held-out task time fell by 14%, including the full checks. |

---

## 3. Three Rounds of `skill-evolver` Refinement

The table shows each station's `SKILL.md` line-count trajectory and the v4 results on a new sample and the original sample. Counts are listed as v1 → v2 → v3 → v4.

![Line-count changes from v1 to v4 across six stations](../../assets/eval-results/en/chart_04_v1_to_v4_lines.png)

![Net line changes and multi-round verification pass rates across six stations](../../assets/eval-results/en/chart_05_v4_full_matrix.png)

| Station | Target Skill | Line-count trajectory | Net change | v4 new sample | Original-sample regression run |
| --- | --- | --- | ---: | --- | --- |
| **O1** | `monthly-order-reconciliation` | 39 → 40 → 40 → **41** | +2 (+5%) | `2018-04`: 64.8 seconds. Payment share, average order value, Top 5 states, and all 20 checks passed. | `2017-10`: 4,631 orders, 100 anomalies, and all 20 checks passed. |
| **W3** | `plain-business-column-style` | 54 → 55 → 55 → **48** | −6 (−11%) | “Barcodes”: 115.2 seconds, 942 words, 8 paragraphs, one clear throughline, and no promotional noise. | “Containers”: 854 words, 7 paragraphs, with no source traces or return of generic AI phrasing. |
| **D2** | `msgspec-v023-patterns` | 84 → 65 → 69 → **55** | −29 (−35%) | `immutable_registry.py`: 86.8 seconds. Checks for `frozen`, `replace`, `asdict`, and `ValidationError` passed, with 7 tests passing. | `event_codec.py`: 204.5 seconds, with 19 tests passing on the first run. |
| **M3** | `editorial-data-card` | 56 → 56 → 56 → **54** | −2 (−4%) | `2018-04`: 173.9 seconds, 1080×1350, including average order value `R$ 167.13`, an observation sentence, and minimum-size protection for small shares. | `2017-10`: 187.3 seconds. Missing average order value remained compatible with the original layout, and all five categories were retained. |
| **G2** | `tufte-editorial-page` | 39 → 46 → 47 → **48** | +9 (+23%) | “Barcodes”: title quote, vector barcode, timeline, and horizontally scrollable three-line table passed at 1440×900 and 390px. | `master-skill` overview page: no regression on desktop or a 390px narrow viewport. |
| **D1** | `python-lib-change-delivery` | 82 → 65 → 65 → **56** | −26 (−32%) | `metric(space)`: 248 targeted and 756 scope tests passed. The report example and validation script passed. | `naturalsize(space)`: 83 targeted and 756 scope tests passed. The validation script exited with code 0. |

### Results Across the Three Refinement Rounds

- All six one-off noise items across O1, W3, M3, and D1 were filtered. They included a meeting header, promotional content, a campaign badge, and a release greeting.
- Every station reran its original sample at v4, retaining the core capabilities and constraints.
- Only O1 and D1 kept one small non-interactive script each. The other four Skills remained documentation-only. Positive and negative smoke checks passed for both scripts.

---

## 4. Visual Output Across Four Generations

The comparison boards show the v0 baseline, v1, v2, and v4 outputs. The effects of v3 are also represented in the v1-to-v4 metrics and full matrix.

### M3 · Social Media Data Cards

M3 evolved from a baseline where layouts and charts differed between two monthly cards to a consistent editorial visual series. Later versions generalized the category count to Top 3–5 and filtered one-off promotional badges.

![M3 data card output comparison from v0 to v4](../../assets/eval-results/en/showcase_m3_v1_to_v4.png)

### G2 · Frontend Style Continuity

G2 began by carrying the reference-page style forward, then added three-line tables, aligned numerals, and restrained monospaced code blocks. Both new and original samples were checked on desktop and at a 390px viewport.

![G2 frontend page output comparison from v0 to v4](../../assets/eval-results/en/showcase_g2_v1_to_v4.png)

---

## 5. Findings from Non-visual Stations and Environment Notes

- **O1 · Office fixed workflow**: A fixed difference definition and reconciliation sequence removed inconsistencies across periods. Refinement added a Top 5 customer-state summary and filtered one-off meeting headers.
- **W3 · Writing style guideline**: The baseline showed source traces, encyclopedia-like sequencing, and uniform paragraph rhythm. Later versions used more varied paragraph lengths and concrete openings, while preserving the original sample's style.
- **D2 · Development capability enhancement**: Effective rules addressed real gaps, including `Decimal` validation and recursive `Struct` handling. Removing guidance that had proven unnecessary shortened new-sample runs while retaining passing old tests.
- **D1 · Development fixed workflow**: A fixed report structure and test-scope record reduced formatting drift. Refinement added targeted and scope-test recording gates, and the validation script covered both positive and negative cases.
- **Model fallback records**: During upstream interruptions, the dispatcher could fall back from `gpt-6.2-sol` to `gpt-6.1-sol`. Each group's actual model should be recorded when comparing results.
- **Concurrency and rendering environment**: Batches dispatching five or more tasks in parallel encountered first-token timeouts. Headless Chromium used for M3 and G2 occasionally required extra investigation of process cleanup or parameters. Record this time as execution-environment behavior and review it separately from Skill performance.

---

[Previous · Testing Guide](03-testing-guide.md) · [Back to README](../../README.md)
