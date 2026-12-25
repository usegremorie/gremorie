---
'@gremorie/headless': minor
'@gremorie/rx-forms': minor
'@gremorie/ng-forms': minor
---

Question and QuestionFlow in both editions.

- New `Question` (rx-forms) and `gr-question` (ng-forms): a question with options, a recommended pick, letter or number shortcuts and a free-text "Other" answer, for a model asking the person (human in the loop) and for surveys.
- Single choice on RadioGroup, multiple choice on Checkbox with `min` and `max`; `submitOnSelect` sends on click, Space, Enter or the shortcut, never on arrows.
- `QuestionReceipt` shows the question after it was answered.
- New `QuestionFlow` / `gr-question-flow`: several questions one at a time, survey style, with branching (`next`), progress and Back. Steps are plain data a model can write.
- Angular `gr-checkbox` and `gr-radio-group-item` take `ariaLabelledby` and `ariaDescribedby`.
- New entry point `@gremorie/headless/question` with the shared selection, rules, shortcuts and flow navigation.
