# Design

[简体中文](../zh-CN/02-design.md) · [Previous · Philosophy](01-philosophy.md) · [Back to README](../../README.md)

- Use **`skill-maker` (Workflow 01)** to create a standalone Agent Skill.
- Use **`skill-evolver` (Workflow 02)** to refine or shorten an existing Skill, reassess it after a model upgrade, or derive rules from multiple reference samples.
- Use **`skill-review`** to document a completed Skill creation, revision, or test.

All three follow the `agentskills` format and start with `SKILL.md`. Add `references/`, `scripts/`, or `assets/` only when the Skill needs files in those directories.

Creation and refinement proceed independently until final verification, which always requires user confirmation. Say "check with me at key points" at the start or during the run to pause before drafting from baseline findings or adding a small script in `skill-maker`, or before applying the selected changes in `skill-evolver`. Say "continue through to verification" to return to the default.

---

## 1. Creation Workflow (`skill-maker`)

1. **Identify the task type and specific problems**
   - Choose the main type. A task can have traits of more than one type.
     - For a **fixed workflow**, specify core steps, domain rules, and delivery checks. Use 1 small script as needed for recurring data cleaning, reconciliation, or format validation.
     - For **style and conventions**, minimize fixed steps. Explain the intended style and trade-offs, and give 1–2 pairs of good and bad examples. Skip scripts by default.
     - To **add a capability**, run a baseline test without the target Skill to confirm what the model lacks. Add only the missing domain knowledge or tool instructions. Remove that material when a future model passes the baseline on its own.
   - Choose a starting point based on the samples and cost of testing.
     - **Entry A (default, one sample)** uses 1 baseline test in an isolated session without the target Skill. Record only the problems you observe.
     - **Entry B (high test cost or no sample yet)** starts with a draft based on likely problems. At the first verification on a real sample, run a baseline on the same input and remove rules for requirements the baseline already meets.
     - **Entry C (frequent reuse or costly errors)** uses baseline tests on 2–3 representative samples to identify common problems. Hold back 1 unseen sample for verification.
2. **Draft `SKILL.md`**
   - Aim for 30–150 lines in the body and keep it under 500 lines. Omit general advice the model already follows. Include the steps and domain rules that let a fixed workflow run on its own.
   - Include brief principles, ways to address the specific problems, and 1–2 pairs of good and bad examples.
   - If you add a small script, limit it to data or format and leave UI and layout choices to the model. Run a 10-second smoke test. A valid sample must exit with `0`, and a sample with a known violation must exit with a nonzero code for the expected reason.
3. **Compare outputs and ask for user confirmation**
   - Rerun the task in an isolated session with the same input, model, tool permissions, and initial workspace state. Compare the baseline output with the output from the draft Skill. Ask the user to confirm that the problems were resolved and that the output is clearly better without losing quality elsewhere to overly rigid rules.
   - Save the real sample, baseline output, and approved V1 output for future revisions or checks after a model upgrade.
4. **Revise or stop**
   - Count debugging separately. Revise the output at most 2 times. If it still shows no clear improvement over the baseline, reassess the problems or end the task.

---

## 2. Evolution Workflow (`skill-evolver`)

1. **Choose a starting point**
   - With **multiple reference samples**, review them one at a time. Hold back 1 unseen sample when enough are available.
   - For **a single issue or an existing diff**, make one round of revisions for clear long-term requirements. Watch for other issues to recur.
   - To **shorten a Skill or review it after a model upgrade**, first compare the current version with the baseline to see what the Skill contributes. Then check that the shortened version keeps the important results.
   - If **feedback is vague**, use 1 available output the user was unhappy with or run 1 common task. Identify the specific difference to address.
2. **Identify differences that matter**
   - With multiple samples, generate an output with the current Skill in an isolated session before viewing the actual sample output. Check what information was available before generation and record only 1–2 differences that matter for future tasks.
   - Leave out one-off details such as temporary event requirements or case-specific names. If useful, save them in working notes outside the Skill body, templates, and checklists.
3. **Revise in order**
   - Start with the principles, adding a brief pair of examples if helpful. Look for overlapping or outdated rules to merge or remove before adding text. Adjust steps next. Add 1 script limited to checking data or format only if an objective error keeps recurring across two consecutive rounds of written rules.
4. **Verify and roll back failed changes**
   - Under the same conditions, rerun the current sample and at least 1 older sample most likely to be affected. Check whether the targeted difference improved, the older sample retained its quality, and any validation scripts passed. Mark checks that do not apply. If any applicable check fails, undo the round immediately. At final verification, show the diff and results, then wait for user confirmation before merging.

---

## 3. Post-run Review (`skill-review`)

1. **Collect technical details.** Inspect available records and files for the run environment, Skill size and format checks, time and token usage, samples, validation results, and manual rework. Ask once for missing details and unanswered feedback together. Mark remaining gaps as `N/A`.
2. **Record user feedback.** Use fixed questions about the creation or refinement process and the resulting work. Reuse feedback already given and record the user's five-level qualitative rating: Excellent, Good, Pass, Poor, or Error.
3. **Write the run record.** Save a standalone Markdown file with run information, technical details and user feedback for both stages, an output comparison, and suggested improvements. Keep observed results and user feedback in separate sections. Record the five-level rating and specific reasons without weighted item scores. This qualitative rating does not require a static fine-grained scoring table. Treat the target and meta Skill files as read-only.

---

Skills for agents

- [skills/skill-maker/SKILL.md](../../skills/skill-maker/SKILL.md)
- [skills/skill-evolver/SKILL.md](../../skills/skill-evolver/SKILL.md)
- [skills/skill-review/SKILL.md](../../skills/skill-review/SKILL.md)

---

[Next · Testing Guide](03-testing-guide.md)
