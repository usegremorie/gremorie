import { mdxToText } from '@/app/llms-full.txt/mdx-to-text';

/** Sections a prototype does not need. The full page is linked instead. */
const SKIPPED_SECTIONS =
  /^(?:## (?:Preview|Installation|Accessibility|Related)|#+ Angular)$/;

const ANGULAR = /\bAngular\b|@gremorie\/ng-|\bgr-[a-z]|\binjectIs/;
const ANGULAR_CODE = /@gremorie\/ng-|@angular\/|<gr-|\binjectIs/;

const cells = (row: string) => row.split(/(?<!\\)\|/).slice(1, -1);

/** Keeps the sentences, and the parts between semicolons, about React. */
function reactProse(text: string): string {
  if (!ANGULAR.test(text)) return text;
  return text
    .split(/(?<=[.!?])\s+(?=[A-Z`*[])/)
    .map((sentence) => {
      const parts = sentence.split(/;\s+/);
      const react = parts.filter((part) => !ANGULAR.test(part));
      if (react.length === parts.length) return sentence;
      const kept = react.join('; ').trim();
      if (!kept) return '';
      const end = /[.!?:]$/.test(kept) ? '' : '.';
      return kept.charAt(0).toUpperCase() + kept.slice(1) + end;
    })
    .filter(Boolean)
    .join(' ')
    .trim();
}

/** A table without its Angular column and without Angular notes in a cell. */
function reactTable(rows: string[]): string[] {
  const angular = cells(rows[0] ?? '').findIndex((c) => c.trim() === 'Angular');
  return rows.map((row) => {
    const kept = cells(row)
      .filter((_, index) => index !== angular)
      .map((cell) =>
        ANGULAR.test(cell)
          ? reactProse(
              cell
                .replace(
                  /\s*\((?:In )?Angular:?[^()]*(?:\([^()]*\)[^()]*)*\)/g,
                  '',
                )
                .trim(),
            )
          : cell.trim(),
      );
    return `| ${kept.join(' | ')} |`;
  });
}

/** Lines outside code: paragraphs are joined so a sentence is never cut. */
function reactText(lines: string[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? '';
    if (line.startsWith('|')) {
      const rows = [line];
      while (lines[i + 1]?.startsWith('|')) rows.push(lines[++i] ?? '');
      out.push(...reactTable(rows));
    } else if (/^#/.test(line)) {
      // "### `<Field>` / `<gr-field>`" names both editions.
      out.push(line.replace(/ \/ `<gr-[^`]*`$/, ''));
    } else if (/^(?:[A-Z`*[]|\s*(?:[-*]|\d+\.) )/.test(line)) {
      let text = line;
      while (/^\s*[^\s|#<>-]/.test(lines[i + 1] ?? '')) {
        if (/^\s*(?:[-*]|\d+\.) /.test(lines[i + 1] ?? '')) break;
        text += ` ${(lines[++i] ?? '').trim()}`;
      }
      const [, marker = '', body = ''] =
        /^(\s*(?:[-*]|\d+\.) )?([\s\S]*)$/.exec(text) ?? [];
      const kept = reactProse(body);
      if (kept) out.push(marker + kept);
    } else {
      out.push(line);
    }
  }
  return out;
}

/**
 * A component page reduced to what an assistant needs to use the component
 * in a prototype: what it is for, its parts, React examples and its props.
 * Installation, live previews and the Angular edition are left out.
 */
export function componentText(mdx: string, siteUrl: string): string {
  const source = mdx
    .replace(/\r\n/g, '\n')
    .replace(/<Tab value="Angular">[\s\S]*?<\/Tab>/g, '')
    .replace(/^<div[ >][\s\S]*?^<\/div>$/gm, '');

  const kept: string[] = [];
  let text: string[] = [];
  let code: string[] | null = null;
  let fence = '';
  let skipping = 0; // level of the heading being skipped, 0 when none

  for (const line of source.split('\n')) {
    if (code) {
      code.push(line);
      // A fence closes with at least as many backticks as it opened.
      if (!/^\s*`+\s*$/.test(line) || line.trim().length < fence.length)
        continue;
      if (!skipping && !ANGULAR_CODE.test(code.join('\n'))) kept.push(...code);
      code = null;
      continue;
    }
    const open = /^\s*(`{3,})/.exec(line);
    if (open?.[1]) {
      kept.push(...reactText(text));
      text = [];
      fence = open[1];
      code = [line];
      continue;
    }
    const level = /^(#+) /.exec(line)?.[1]?.length;
    if (level && (!skipping || level <= skipping)) {
      skipping = SKIPPED_SECTIONS.test(line) ? level : 0;
    }
    if (!skipping) text.push(line);
  }
  kept.push(...reactText(text));

  return mdxToText(kept.join('\n'))
    .replace(/^['"]use client['"];\n+/gm, '')
    .replace(/@gremorie\/rx-[a-z]+/g, '@gremorie/react')
    .replace(
      /\]\(\/(?:en\/)?components\/(?:[\w-]+\/)*([\w-]+)\)/g,
      `](${siteUrl}/prototype/$1.md)`,
    )
    .replace(/\]\(\/(?:en\/)?(?!\/)/g, `](${siteUrl}/en/`);
}
