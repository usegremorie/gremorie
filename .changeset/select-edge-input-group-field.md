---
'@gremorie/rx-forms': patch
'@gremorie/ng-forms': patch
'@gremorie/rx-ai': patch
---

Select (React): a list opened near a window edge stays inside the window, so every option can be reached. It used to follow the trigger past the edge.

InputGroup and NumberField, both editions: same height (32px), border and focus, error and disabled states as Input. They used to be 36px tall with a visible border and a shadow. To keep 36px, add `data-control-height="36"` to `<html>`: every control follows, so rows stay aligned. Disabling the control now fades the whole group, addons included. PromptInput looks the same as before.
