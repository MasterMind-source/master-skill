# 02 | Skill Evolution Playbook

> Use this workflow to refine or shorten an existing Agent Skill, review it after a model upgrade, or derive rules from multiple reference samples. For direct installation, see [skills/skill-evolver/SKILL.md](../../skills/skill-evolver/SKILL.md).
>
> For a new Skill with no samples or just one, start with the [01 Skill Creation Playbook](01-skill-creation-playbook.md).

## 1. Choose a Starting Point

- With **multiple reference samples**, work through them one at a time, whether or not a Skill already exists. Start with the first sample you have yet to use to revise the current version. If you have only Sample 1, keep V0 as a draft pending verification. Stop early once the main task types are covered and two consecutive rounds reveal no new gaps. When you have enough samples, hold back 1 unseen sample for verification.
- For **a single issue or an existing diff**, make one round of revisions. Find the cause first. Apply clear long-term requirements in this round and watch for other issues to recur. Reuse the real sample, baseline output, and user-approved output saved by `skill-maker` when available.
- To **shorten a Skill**, compare the current version with the baseline to see what the Skill contributes. Then compare the shortened version with the current one to check that it preserves the important results. Check domain rules, required steps, and delivery requirements separately.
- If **feedback is vague**, collect 1 output the user was unhappy with or run 1 common task. Agree with the user on what should change before editing.
- **After a model upgrade**, compare the current version with the baseline on representative tasks. Then compare the shortened version with the current one to verify that the proposed removals preserve output quality. A single passing run is insufficient to remove a script that checks for an intermittent objective error.

## 2. Identify Differences That Matter

- **Compare one sample at a time.**
  1. If there is no draft, read only Sample 1 and write an initial version with the essential rules.
  2. For Sample N, load the current Skill in a separate session that has never seen the sample's actual output. Provide only the task input. Look at the actual output after the session generates its own. If you cannot confirm isolation, ask the user for an independent run and mark the result as pending verification.
- **Check what information was available.** Confirm what context, feedback, or permissions the model had before generation. Record only 1–2 differences that matter for future tasks.
- Leave out one-off details such as temporary event banners or case-specific names. If useful, save them in working notes outside the Skill body, templates, and checklists.

## 3. Revise in Order

Address only the 1–2 confirmed differences in this round. Leave other choices to the model.

1. **Principles.** State the trade-offs and, if useful, give a brief pair of good and bad examples. Merge overlapping rules or remove outdated ones before adding text.
2. **Steps.** Add 1 step only if a critical one is missing. Remove redundant or overly rigid steps.
3. **Validation script.** Add 1 script limited to checking data or format only if an objective requirement keeps failing across two consecutive rounds of written rules. Document how to run it and which test inputs to use. Verify that a valid sample exits with `0` and a sample with a known violation exits with a nonzero code for the expected reason. Record environment errors separately.

## 4. Compare Outputs and Roll Back Failed Changes

1. In isolated sessions, use the **same input, model, tool permissions, and initial workspace state**. Make sure the target Skill does not load automatically during baseline tests. Use dry-run mode or a resettable environment for tasks with side effects. Rerun the current sample and at least 1 older sample most likely to be affected. Mark the older-sample check as not applicable if there is no older sample.
2. The round passes if the answer to each applicable question is yes.
   - Did the edit address the targeted difference? When shortening, did the key results hold with less text or fewer steps?
   - Did the older sample retain its prior quality?
   - Did all validation scripts, if any, pass?
3. For a single round of revisions, show the diff and results and ask the user to confirm. Across multiple samples, a candidate that passes verification still needs user confirmation before merging. Confirm stylistic trade-offs early. If the user rejects an earlier change, recheck later rounds that depended on it. If any applicable check fails, undo the round immediately.
4. If a record is useful, use one line in the format `Sample | Excluded details | Added/removed | Verification | Decision` or use Git commits when approved.
