---
name: skill-maker
description: Create a standalone Agent Skill, even with no samples or just one. Use when the user asks to "create a new Skill" or "turn this workflow into a reusable Skill". Write rules for observed problems, add small scripts as needed, and compare outputs from real tasks. Use skill-evolver to refine an existing Skill or derive rules from multiple reference samples. Use skill-review to record a completed run. Handle one-off coding or writing tasks directly.
---

# skill-maker

## User Confirmation

- **Default.** Decide the task type, problems to address, and whether to add a script. Continue on your own until the final output comparison.
- **Optional checkpoints.** If the user says "check with me at key points" at the start or during the run, pause after documenting baseline problems and before drafting `SKILL.md` to confirm the list. Also pause before adding a small script to confirm the need for it and its scope.
- If the user says "continue through to verification", return to the default. Always pause at the final output comparison for user confirmation.

## Workflow

### 1. Identify the Task Type and Specific Problems

Use the available real input and expected output. If no sample is available yet, use Entry B and request a real input and expected output at verification. Identify the main task type and any secondary traits.

- For a **fixed workflow**, specify the core steps, required domain rules, and delivery checks. Use at most 1 small script for recurring data cleaning, reconciliation, or format validation.
- For **style and conventions**, minimize fixed steps. Explain the intended style and trade-offs, and give 1–2 pairs of good and bad examples. Skip scripts by default.
- To **add a capability**, first run a baseline test without the target Skill to confirm what the model lacks. Include only the missing domain knowledge or tool instructions. Remove that material when a future model passes the baseline on its own.

Choose an entry and record only the problems you observe. One specific problem is enough to draft V1. If the baseline reliably meets the requirements, suggest skipping Skill creation.

- **Entry A (default, one sample)** uses 1 baseline test in a separate session with the target Skill disabled. Run it yourself if you can start a separate session and confirm the Skill stays unloaded. Otherwise, ask the user for a separate run at verification. The current session cannot serve as the baseline. Compare the baseline output with what the task requires and record specific deviations, omissions, or quality issues.
- **Entry B (high test cost or no sample yet)** starts with a draft based on likely problems. When you first test V1 on a real sample, run a baseline test on the same input in a separate session. Remove rules for requirements the baseline already meets reliably. Mark V1 as a draft pending verification until you have made that comparison.
- **Entry C (frequent reuse or costly errors)** uses baseline tests on 2–3 representative samples to identify common problems. Hold back 1 unseen sample for verification. If the task sends messages, changes data, or has other side effects, use dry-run mode or a resettable test environment for both sets of runs.

### 2. Draft `SKILL.md`

Follow the `agentskills` format at `<skill-name>/SKILL.md`. Match `name` to the directory name. In `description`, state what the Skill covers and when it does not apply.

- Aim for 30–150 lines in the body and keep it under 500 lines. Create `references/` or `assets/` only when there is something to put in them.
- Omit general guidance the model already follows, such as keeping code clean and avoiding invented data. For fixed workflows, include all core steps, domain rules such as merge keys or counting rules, and delivery checks so the Skill works on its own.
- Include brief principles, ways to address the specific problems, and 1–2 pairs of good and bad examples. Draw examples from the baseline in Entries A and C. In Entry B, use user-provided or clearly labeled examples. Leave out numbers and names specific to a single test.
- For writing, organizing text, and code review, start without scripts.
- Add 1 small, non-interactive script only for multi-source data cleaning, exact numeric reconciliation, strict formatting, or objective errors that persist despite written rules. Keep scripts limited to data or format. Leave UI and layout choices to the model and keep test-only controls and attributes out of the deliverable.
- Run a 10-second smoke test for every script you include. A valid sample must exit with `0`, and a sample with a known violation must exit with a nonzero code for the expected reason.

### 3. Compare Outputs and Ask for User Confirmation

1. Load V1 in a separate session and run the task again. Use the **same input, model, tool permissions, and initial workspace state** for both runs. For Entry B, run the matching baseline now. For Entry C, also test the held-out sample.
2. Compare output A (baseline) and output B (with V1). Show the observed problems, draft `SKILL.md`, both outputs, and any script smoke-test results. Skip numeric scores. Always wait for the user to confirm both of the following.
   - Were the specific problems correctly identified and resolved?
   - Is B clearly better than A, with other aspects of quality preserved?
3. After confirmation, deliver the Skill. Save the real sample, baseline output, and approved V1 output for future revisions or tests after a model upgrade.

### 4. Revise or Stop

If verification falls short, diagnose the cause before editing.

- For an **objective error**, fix the existing script or use 1 small script limited to data or format to enforce the single failing rule.
- If **output quality is poor or the rules are too rigid**, remove the overly specific rules first. Then adjust the principles or improve the examples.
- Script debugging and environment setup do not count as revision rounds. Once the tests can run, allow at most 2 rounds of output revisions and repeat Step 3 after each one. If B still fails to clearly improve on A after 2 rounds, stop revising and return to Step 1 or end the task.

## Good and Bad Examples

- **Structure and length**
  - **Bad.** Split the guidance across several documents and add a 150-line helper script full of generic advice before testing a real sample. Another mistake is to omit essential workflow steps and domain rules, leaving the Skill dependent on the original task description.
  - **Good.** Use a real baseline test to write V1. Keep the core steps, domain rules, fixes for observed problems, and 1–2 focused pairs of examples.
- **Scripts and deliverables**
  - **Bad.** Require `data-testid` attributes or native `<select>` elements in `SKILL.md` just to make a test pass.
  - **Good.** Let the model choose the UI and layout. Use a small script only for data cleaning, reconciliation, or format validation.
