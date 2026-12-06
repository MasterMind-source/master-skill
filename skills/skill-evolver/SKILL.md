---
name: skill-evolver
description: Refine or shorten an existing Agent Skill, reassess it after a model upgrade, or derive rules from multiple reference samples. Use when the user asks to "improve this Skill", "refine this Skill using these samples", or "slim down this Skill". Use skill-maker for a new Skill with no samples or just one. Use skill-review to record a completed run. Handle ordinary one-off tasks directly.
---

# skill-evolver

## User Confirmation

- **Default.** Decide what to revise and how, including style choices. Continue on your own until the final output comparison.
- **Optional checkpoint.** If the user says "check with me at key points" at the start or during the run, pause before editing to confirm the 1–2 differences to address and the approach (change principles, change steps, shorten substantially, or add a validation script).
- If the user says "continue through to verification", return to the default. Always pause at final verification for user confirmation before merging.

## 1. Choose a Starting Point

- With **multiple reference samples**, start with the first sample you have yet to use to revise the current version. Review one sample at a time, whether or not a Skill already exists. If you have only Sample 1, keep V0 as a draft pending verification. You may stop early once the main task types are covered and two consecutive rounds reveal no new gaps. When you have enough samples, hold back 1 unseen sample for final verification.
- For **a single issue or an existing diff**, make one round of revisions. Find the cause first. Apply clear long-term requirements in this round and watch for other issues to recur. Reuse the real sample, baseline output, and user-approved output saved by `skill-maker` when available.
- To **shorten an existing Skill**, first compare the current version with a baseline run without the Skill to see what it contributes. Then compare the shortened version with the current one to check that it preserves the important results. Check domain rules, required steps, and explicit delivery requirements separately.
- If **feedback is vague**, such as "too stiff", use 1 available output the user was unhappy with or run 1 common task. Identify the specific difference to address.
- **After a model upgrade**, compare the current version with the baseline on representative tasks. Then compare the shortened version with the current one to verify that the proposed removals preserve output quality. A single passing run is insufficient to remove a script that checks for an intermittent objective error.

## 2. Identify Differences That Matter

- **Compare one sample at a time.**
  1. If there is no draft, read only Sample 1 and select the essential rules for the initial version. Apply the optional checkpoint before writing the draft.
  2. For Sample N, load the current Skill in a separate session that has never seen the sample's actual output. Provide only the task input. Look at the actual output after the session generates its own. If you cannot confirm isolation, mark the result as pending verification and request an independent run at final verification.
- **Check what information was available.** Past outputs may reflect extra feedback, context, or permissions absent from the original request. They may also be one of several valid ways to do the task. Once you know what was available before generation, record only 1–2 differences that matter for future tasks.
- Leave out one-off details such as temporary event banners or case-specific names. If useful, save them in working notes outside the Skill body, templates, and checklists.

## 3. Revise in Order

Address only the 1–2 differences selected for this round. Leave other choices to the model.

1. **Principles come first.** State the trade-off and, if useful, give a brief pair of good and bad examples. Check for overlapping or outdated rules before adding a new one.
2. **Steps come next.** Add 1 step only if a critical one is missing. Remove redundant or overly rigid steps.
3. **Add a validation script last.** Add 1 script limited to checking data or format only if an objective requirement keeps failing across two consecutive rounds of written rules. Document how to run it and which test inputs to use. Verify that a valid sample exits with `0` and a sample with a known violation exits with a nonzero code for the expected reason. Record environment errors separately.

## 4. Compare Outputs and Roll Back Failed Changes

1. Use isolated sessions with the **same input, model, tool permissions, and initial workspace state**. Make sure the target Skill does not load automatically during baseline tests. Use dry-run mode or a resettable environment for tasks that write data or send messages.
   - Compare outputs A and B. To check the Skill's overall effect, use the baseline for A and the current version for B. To verify an edit, use the version before the change for A and the version after it for B. When shortening a Skill, use the current version for A and the shortened one for B.
   - Rerun the current sample and at least 1 older sample most likely to be affected by the edit. Mark the older-sample check as not applicable if there is no older sample.
2. The round passes if the answer to each applicable question is yes.
   - Did the edit address the targeted difference? When shortening, did the key results hold with less text or fewer steps?
   - Did the older sample retain its prior quality?
   - Did all validation scripts, if any, pass?
3. Act on the verification results.
   - At final verification, show the diff and results, and wait for user confirmation before merging. This applies to both single-round and multi-sample revisions. If the user rejects an earlier change, recheck later rounds that depended on it.
   - If any applicable check fails, undo the round's edit immediately.
   - If a record is useful, use one line in the format `Sample | Excluded details | Added/removed | Verification | Reason for decision` or use Git commits when approved.

## Example

Keep a sponsor banner requested for one release note in that task. If several tasks repeatedly miss a required field specified by the user, add the requirement to the Skill and retest the older sample most likely to be affected.
