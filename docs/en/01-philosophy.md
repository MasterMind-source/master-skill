# Philosophy

[简体中文](../zh-CN/01-philosophy.md) · [Back to README](../../README.md)

When creating or revising an Agent Skill, decide what the Skill needs to specify and what the model can handle on its own. The method here uses real outputs to make that decision and to check whether changes help.

---

## 1. Limits of Common Approaches

1. **Asking the agent to write or edit a Skill in one pass**
   - When creating a Skill, the model may skip real samples, write generic checklists or unnecessary scripts, and finish without testing.
   - If every round of feedback goes straight into the Skill, the file can grow quickly, pick up one-off exceptions, and become less reliable.
2. **Relying on rigid tests and fixed scores**
   - A fixed 1–5 scoring rubric or a rigid test contract can push the model toward changes that pass checks at the expense of the deliverable.
   - Generating and ranking many candidates uses time and tokens, and can still pick up one-off details or miss changes in style or appearance.

---

## 2. Four Trade-Offs

### 1. Control and Model Autonomy
- Specifying every step, widget, and test hook can make tests easier to pass while limiting the quality of the result.
- With too little guidance, data rules and formatting can vary from run to run.
- Start with a document that gives brief principles, concrete practices, and 1–2 pairs of good and bad examples. Leave other choices to the model. Add 1 small script only for recurring data cleaning, exact reconciliation, strict formatting, or objective errors that persist despite written rules. Limit the script to data or format and leave UI and layout choices to the model.

### 2. Early Checks and Time for Revisions
- Writing extensive rules and scripts before running a baseline can leave too little time to improve the output.
- Skipping checks can let common errors recur.
- Run a baseline without the target Skill and write rules for the problems you observe. Count debugging separately and stop to reassess after at most 2 rounds of output revisions.

### 3. Automated Checks and Output Quality
- High scores and passing tests can miss problems in the deliverable. Coarse metrics can also reject genuine improvements.
- Skip fixed scores. Use the same input, model, permissions, and initial workspace state. Compare real outputs side by side, using either the baseline and the Skill or the versions before and after an edit. Ask the user to confirm the result.

### 4. New Samples, Older Samples, and Skill Length
- A fix for a new sample can reduce quality on an older one. Adding rules for individual cases makes `SKILL.md` longer and harder to apply to unseen tasks.
- Work through one sample at a time. Generate an output with the current Skill in an isolated session before viewing the actual output. Record only 1–2 differences that matter for future tasks.
- Leave out one-off details. Before adding a rule, look for overlapping or outdated rules to merge or remove.
- Rerun the current sample and the older sample most likely to be affected. Undo any edit that fails a check, and review obsolete rules after a model upgrade.

---

[Next · Design](02-design.md)
