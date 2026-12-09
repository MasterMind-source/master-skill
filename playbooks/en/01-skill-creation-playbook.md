# 01 | Skill Creation Playbook

[简体中文](../zh-CN/01-skill-creation-playbook.md) · [Next · Evolution Playbook](02-skill-evolution-playbook.md) · [Back to README](../../README.md)

> Use this workflow to create a standalone Agent Skill with no samples, one sample, or 2–3 samples for tasks likely to recur often. For direct installation, see [skills/skill-maker/SKILL.md](../../skills/skill-maker/SKILL.md).
>
> To refine or shorten an existing Skill, or derive rules from multiple reference samples, see the [02 Skill Evolution Playbook](02-skill-evolution-playbook.md).

## User Confirmation

- **Default.** Decide the task type, problems to address, and whether to add a script. Continue on your own until the final output comparison.
- **Optional checkpoints.** If the user says "check with me at key points" at the start or during the run, pause after documenting baseline problems and before drafting `SKILL.md` to confirm the list. Also pause before adding a small script to confirm the need for it and its scope.
- If the user says "continue through to verification", return to the default. Always pause at the final output comparison for user confirmation.

## 1. Identify the Task Type and Specific Problems

Use the available real input and expected output. If no sample is available yet, use Entry B and request a real input and expected output at verification. Identify the main task type and any secondary traits.

- For a **fixed workflow**, specify the core steps, required domain rules, and delivery checks. Use at most 1 small script for recurring data cleaning, reconciliation, or format validation.
- For **style and conventions**, minimize fixed steps. Explain the intended style and trade-offs, and give 1–2 pairs of good and bad examples. Skip scripts by default.
- To **add a capability**, first run a baseline test without the target Skill to confirm what the model lacks. Include only the missing domain knowledge or tool instructions. Remove that material once a future model passes the baseline.

Choose an entry and record only the problems you observe. One specific problem is enough to draft V1. If the baseline reliably meets the requirements, suggest skipping Skill creation.

- **Entry A (default, one sample)** uses 1 real sample for a baseline test in a separate session without the target Skill. Run it yourself if you can start a separate session and confirm the Skill stays unloaded. Otherwise, ask the user for a separate run at verification. The current session cannot serve as the baseline.
- **Entry B (high test cost or no sample yet)** starts with a draft based on likely problems. When you first verify it on a real sample, run a baseline test on the same input in a separate session. Remove rules for requirements the baseline already meets. Keep the draft marked as pending verification until that comparison.
- **Entry C (frequent reuse or costly errors)** uses baseline tests on 2–3 representative samples to identify common problems. Hold back 1 unseen sample for verification. Use a resettable test environment or dry-run mode for tasks with side effects.

## 2. Draft `SKILL.md`

Follow the `agentskills` format at `<skill-name>/SKILL.md`. Match `name` to the directory name. In `description`, state what the Skill covers and when it does not apply.

- Aim for 30–150 lines in the body and keep it under 500 lines. If one file is enough, leave out empty `references/` and `assets/` directories.
- Omit general advice the model already follows. Include all core steps, domain rules, and delivery checks for fixed workflows so the Skill works on its own.
- Include brief principles, ways to address the specific problems, and 1–2 pairs of good and bad examples. Leave out numbers and names specific to a single test.
- For writing, organizing text, and code review, start without scripts. Add 1 small, non-interactive script only for multi-source data cleaning, exact numeric reconciliation, strict formatting, or objective errors that persist despite written rules. Keep it limited to data or format. Leave UI and layout choices to the model and keep test-only controls and attributes out of the deliverable.
- Run a 10-second smoke test for every script. A valid sample must exit with `0`, and a sample with a known violation must exit with a nonzero code for the expected reason.

## 3. Compare Outputs and Ask for User Confirmation

1. Load V1 in an isolated session and run the task again. Use the **same input, model, tool permissions, and initial workspace state**. For Entry B, run the matching baseline now. For Entry C, also test the held-out sample.
2. Compare output A (baseline) and output B (with V1). Show the observed problems, draft `SKILL.md`, both outputs, and any script smoke-test results. Skip numeric scores. Always pause for the user to confirm both points.
   - Were the specific problems correctly identified and resolved?
   - Is B clearly better than A, with no loss of quality elsewhere due to overly rigid rules?
3. After confirmation, deliver the Skill. Save the real sample, baseline output, and approved V1 output for future revisions or checks after a model upgrade.

## 4. Revise or Stop

- For an **objective error**, fix the existing script or use 1 small script limited to data or format to enforce the single failing rule.
- If **output quality is poor or the rules are too rigid**, remove the overly specific rules first. Then adjust the principles or improve the examples.
- Debugging and environment setup do not count as revision rounds. Allow at most 2 rounds of output revisions and repeat Step 3 after each one. If B still fails to clearly improve on A after 2 rounds, stop revising and return to Step 1 or end the task.
