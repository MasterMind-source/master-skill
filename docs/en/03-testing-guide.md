# Testing Guide

[简体中文](../zh-CN/03-testing-guide.md) · [Previous · Design](02-design.md) · [Back to README](../../README.md)

Use real tasks to test how well `skill-maker` and `skill-evolver` work, then use `skill-review` to review and document the results.
This workflow is for manual comparison and self-testing by the open-source community. It requires no heavy automation framework. Trigger accuracy and behavior with multiple Skills loaded are outside the current scope.

---

## 1. Basic Principles

- **Test in two stages.** Use Stage 1 to assess the creation or refinement process and Stage 2 to assess how the target Skill performs on real tasks.
- **Isolate sessions and materials.** Run tests in fresh sessions in an independent temporary directory outside the repository. Keep held-out samples, known pitfalls, and deliberately planted one-off noise out of any directory the agent under test can read ahead of time.
- **Keep comparison conditions fixed.** Use the same platform, underlying model, tool permissions, and initial workspace state for each comparison. When testing across environments, record the details of each environment before running.
- **Record technical details and human ratings separately.** Record technical details as measured. Compare outputs by hand and give a qualitative rating with specific reasons. Use **Excellent / Good / Pass / Poor / Error** and skip weighted item scores.

---

## 2. Four Steps for Testing

### Step 0 · Prepare the Workspace and Materials

- Create an independent temporary directory outside the repository. Put the original input samples for the creation or refinement run in the test workspace.
- Store held-out samples, known pitfalls, one-off noise, and review notes separately where the agent under test cannot access them. Provide only the inputs needed when the corresponding test starts.
- Record the meta Skill version or commit, platform, and underlying model. Save a clean initial workspace state for the Stage 2 groups to reuse.

### Step 1 · Run Stage 1 (Creation or Refinement)

- Start a fresh session, load only `skill-maker` or `skill-evolver`, and run the full creation or refinement workflow as you would in practice.
- Test the default autonomous mode as needed, or say "check with me at key points" to test optional confirmation.
- Save the new or revised target Skill. Record elapsed time, token usage, and interaction or revision rounds.

### Step 2 · Run Stage 2 (Paired Comparisons on Real Tasks)

Use a fresh, independent session for each run and start from the same initial workspace state every time. Save each group's outputs by sample for manual comparison.

**Group A (Control)**

- For `skill-maker`, run without the target Skill to get a baseline. For `skill-evolver`, load the previous version.
- Run the original and held-out samples separately. For `skill-evolver`, also rerun at least 1 older sample to check for regressions.

**Group B (Experimental)**

- Load the new or revised Skill from Step 1 and run the same samples as Group A, including any applicable older samples, from the same initial workspace state.

**Group C (Optional, Skill Written Directly by the Model)**

- Ask the same model to write a Skill directly from the same requirements without loading `skill-maker`. Load that Skill and run the same samples to compare its results with those of the Skill created using `skill-maker`.

**Optional Rerun**

- If results from a single run may reflect random variation, repeat all of Step 2 once to check whether the observed differences hold.

### Step 3 · Review and Archive with `skill-review`

- After testing, run `skill-review` to collect technical details for both stages from run records and outputs. Include elapsed time, token usage, objective errors, script validation results if applicable, and manual rework counts.
- Have a person compare the groups' outputs and answer the fixed `skill-review` questions. Give five-level qualitative ratings and specific reasons for the Stage 1 experience and the overall Stage 2 result.
- Save a standalone Markdown run record with run information, technical details and user feedback for both stages, and a summary of the output comparison. Keep it for local reference or share it as feedback with the open-source community.

---

## 3. Principles for Planning Test Topics

### Three Independent Dimensions

- **5 business domains.** Office, Development, Design, Communication/Distribution, and Writing determine the range of topics.
- **3 Skill types.** Fixed workflow, Style guideline, and Capability enhancement determine how the rules are structured and what to check.
- **2 test processes.** Creation (`skill-maker`) and refinement (`skill-evolver`) correspond to the two stages of work.

### Two Principles for Organizing Tests

- **Pair creation and refinement on the same task.** Use `skill-maker` to create the first version from scratch. Compare a run with the first version loaded against a baseline run without the target Skill. Use `skill-evolver` to refine that version with new samples, one-off noise, vague feedback, or a request to simplify it. Compare results before and after refinement and rerun older samples.
- **Use an orthogonal matrix for minimum coverage.** Select tasks from the 15 combinations of 5 domains × 3 Skill types and add tasks as needed. Cover all 5 domains and test each Skill type in at least 2 different domains. Reuse the selected tasks for creation and refinement to avoid running all 30 combinations.

---

Skills for agents

- [skills/skill-maker/SKILL.md](../../skills/skill-maker/SKILL.md)
- [skills/skill-evolver/SKILL.md](../../skills/skill-evolver/SKILL.md)
- [skills/skill-review/SKILL.md](../../skills/skill-review/SKILL.md)
