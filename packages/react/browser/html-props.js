/**
 * Accepts the attributes people and assistants write out of HTML habit:
 * `class`, `for` and `style="color: red"`. React stops the whole page on a
 * style in text, and a component would ignore `class`.
 */
export function htmlProps(props) {
  if (!props) return props;
  const { class: className, for: htmlFor, style, ...rest } = props;
  if (className !== undefined) rest.className ??= className;
  if (htmlFor !== undefined) rest.htmlFor ??= htmlFor;
  if (style !== undefined) {
    rest.style = typeof style === 'string' ? styleObject(style) : style;
  }
  return rest;
}

/** "margin-top: 8px" as { marginTop: '8px' }. Variables keep their name. */
function styleObject(text) {
  const declarations = text.matchAll(
    /([\w-]+)\s*:\s*((?:\([^)]*\)|"[^"]*"|'[^']*'|[^;])+)/g,
  );
  return Object.fromEntries(
    Array.from(declarations, ([, name, value]) => [
      name.startsWith('--')
        ? name
        : name
            .replace(/^-ms-/, 'ms-')
            .replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()),
      value.trim(),
    ]),
  );
}
