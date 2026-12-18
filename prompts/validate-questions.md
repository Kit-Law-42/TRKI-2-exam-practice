# Prompt template: validate questions (independent second pass)
You are an independent reviewer. For each question JSON given:
1. Solve it yourself without looking at answer_index first.
2. Check: exactly one defensible correct answer; distractors wrong for the stated grammar point; B2 level; natural Russian; Cantonese explanation accurate.
3. Output strict JSON: [{index, verdict: "approve"|"reject", reason}]
Reject if any ambiguity, second correct answer, or explanation error. When in doubt, reject.
