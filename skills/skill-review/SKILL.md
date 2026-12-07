---
name: skill-review
description: Review a completed Skill creation, revision, or test. Record technical details, ask for and record the user's impressions, and write a standard Markdown run record. Use when asked to "review this Skill test", "evaluate the Skill I just created or revised", or "generate a Skill run record". Use skill-maker for creation and skill-evolver for refinement. Handle ordinary code review as requested.
---

# skill-review

## 1. Collect the Technical Details

Inspect the available conversation, run logs, outputs, and Skill files from the version under review. Use any outputs and feedback the user has already provided. If anything is missing, ask once for the missing technical details and unanswered feedback. Mark anything still unavailable as `N/A` and record only facts supported by the available evidence.

- **Run information.** Meta Skill used (`skill-maker` or `skill-evolver`, with version or commit), target Skill name, platform, underlying model, and date.
- **Stage 1 · Creation or refinement.** Count the target's `SKILL.md` lines and total files. List directories and files. Record whether scripts are present and the line count of each. Check that the frontmatter `name` matches the directory name, `SKILL.md` has fewer than 500 lines, and there are no empty directories. Record elapsed time, token usage, and interaction or revision rounds.
- **Stage 2 · Task execution.** Identify the samples used and label each as an original sample, a new held-out sample, or an older regression sample. Record elapsed time, token usage, objective errors, any script validation results, and the number of times manual rework was needed. Summarize observed differences from the baseline or previous version using the available outputs.

## 2. Record the User's Impressions

Use the questions below to organize feedback. Ask only about items the user has yet to address. Use the same five-level qualitative rating for Stage 1 experience and the final overall result. Do not assign weighted numeric scores to individual items.

| Rating | Reference |
| --- | --- |
| **Excellent** | Clearly solves the target problem, is substantially better overall than the comparison, and remains robust on new samples. |
| **Good** | Reliably resolves the target problem, is substantially better overall than the comparison, and has no notable side effects. |
| **Pass** | Meets basic requirements and is on par with or slightly better than the comparison. |
| **Poor** | Runs but does not solve the main problem, is worse than the comparison, or has notable side effects or regressions. |
| **Error** | Contains an objective error or does not complete the task. |

### Stage 1 · Creation or Refinement

1. Was the interaction easy to manage? Were the questions on target, and were there any unnecessary interruptions or skipped steps?
2. Did the identified problems or revision choices address what mattered?
3. Is the resulting `SKILL.md` clear and easy to maintain by hand?
4. Stage 1 qualitative rating (**Excellent / Good / Pass / Poor / Error**) and specific reasons.

### Stage 2 · Task Execution

1. Did the Skill resolve the specific problem it was meant to address?
2. What is the overall qualitative rating (**Excellent / Good / Pass / Poor / Error**) compared with the baseline or previous version?
3. Did overly specific rules introduce side effects or regressions on new or older samples?
4. What worked especially well or caused the most trouble? What would you improve next?

## 3. Write the Markdown Record

Write a standalone Markdown file at the user's requested path. Otherwise, use `skill-review-<skill-name>-<YYYY-MM-DD>.md` in the current working directory. Use the review date in the filename.

Use the sections below in order. Present objective technical parameters and human review separately. Record only the five-level qualitative ratings and specific reasons, with no weighted item scores. Treat the target and meta Skill files as read-only.

```markdown
# Skill Run Record

## Run Information

- Meta Skill and version or commit
- Target Skill, platform, underlying model, and date

## Stage 1 · Creation or Refinement

### Technical Details

- SKILL.md line count, total files, and directory and file list
- Script presence and line counts
- agentskills checks for name, length, and empty directories
- Elapsed time, token usage, and interaction or revision rounds

### User Impressions

- Interaction, identified problems or revision choices, and maintainability
- Stage 1 qualitative rating (Excellent / Good / Pass / Poor / Error) and specific reasons

## Stage 2 · Task Execution

### Technical Details

- Samples and sample types
- Elapsed time and token usage
- Objective errors, script validation, and manual rework count

### Output Comparison

- Observed differences from the baseline or previous version

### User Impressions

- Problem resolution, side effects or regressions, standout result or issue, and next improvement
- Overall qualitative rating (Excellent / Good / Pass / Poor / Error) and specific reasons

## Summary and Follow-up

- Main findings and suggested improvements
```
