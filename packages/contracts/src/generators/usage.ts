import type { ComponentContract } from '../types';
import { packagesFor, toWorkbenchEntry } from './workbench';

export type UsageFramework = 'rx' | 'ng';
export type UsageValues = Record<string, string | number | boolean>;

/**
 * What a caller adds around the generated props, per edition: the element's
 * inner content (already in that edition's markup), attributes that are not
 * contract props (e.g. `aria-label`), extra imports, and for Angular the
 * standalone `imports` array entries and the `providers` line those need.
 */
export interface UsageExtras {
  children?: string[];
  attrs?: string[];
  imports?: string[];
  /** Angular only: extra entries for the component's `imports` array. */
  ngImports?: string[];
  /** Angular only: a `viewProviders` expression, e.g. `[provideIcons({ x })]`. */
  ngProviders?: string;
}

const pascal = (s: string) =>
  s.replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase());

/**
 * The prop attributes for one edition: only controllable props (the same set
 * the workbench derives) whose value differs from the contract default, so the
 * snippet shows what the reader changed and nothing else. Demo controls are
 * composition, not API, and never become attributes.
 */
export function usageAttrs(
  contract: ComponentContract,
  values: UsageValues,
  fw: UsageFramework,
): string[] {
  const { controls } = toWorkbenchEntry(contract);
  const out: string[] = [];
  for (const c of controls) {
    if (c.demo) continue;
    const v = values[c.name];
    if (v === undefined || v === '' || v === c.default) continue;
    if (c.kind === 'toggle') {
      if (fw === 'rx') out.push(v ? c.name : `${c.name}={false}`);
      else out.push(`[${c.name}]="${Boolean(v)}"`);
    } else if (c.kind === 'number') {
      out.push(fw === 'rx' ? `${c.name}={${v}}` : `[${c.name}]="${v}"`);
    } else {
      out.push(`${c.name}="${String(v).replace(/"/g, '&quot;')}"`);
    }
  }
  return out;
}

function element(
  tag: string,
  attrs: string[],
  children: string[],
  indent: string,
): string {
  const open =
    attrs.length > 2
      ? `<${tag}\n${attrs.map((a) => `${indent}  ${a}`).join('\n')}\n${indent}`
      : `<${tag}${attrs.map((a) => ` ${a}`).join('')}`;
  if (children.length === 0) {
    return attrs.length > 2 ? `${open}/>` : `${open} />`;
  }
  const inner = children.map((c) => `${indent}  ${c}`).join('\n');
  return `${open}>\n${inner}\n${indent}</${tag}>`;
}

/**
 * Consumer code for one component, generated from its contract and the current
 * control values: the snippet a docs playground shows and the reader copies.
 * React renders an `Example` function returning the element; Angular renders a
 * standalone component whose template holds the element (selector from
 * `contract.tag.ng`), importing the component class from the edition's bundle.
 */
export function toUsageCode(
  contract: ComponentContract,
  values: UsageValues,
  fw: UsageFramework,
  extras: UsageExtras = {},
): string {
  const cls = pascal(contract.name);
  const pkg = packagesFor(contract.category)[fw];
  const attrs = [...usageAttrs(contract, values, fw), ...(extras.attrs ?? [])];
  const children = extras.children ?? [];

  if (fw === 'rx') {
    const tag = contract.tag?.rx ?? cls;
    const imports = [
      `import { ${tag} } from '${pkg}';`,
      ...(extras.imports ?? []),
    ];
    const el = element(tag, attrs, children, '    ');
    return `${imports.join('\n')}\n\nexport function Example() {\n  return (\n    ${el}\n  );\n}`;
  }

  const tag = contract.tag?.ng ?? contract.name;
  const imports = [
    `import { Component } from '@angular/core';`,
    `import { ${cls} } from '${pkg}';`,
    ...(extras.imports ?? []),
  ];
  const deps = [cls, ...(extras.ngImports ?? [])].join(', ');
  const providers = extras.ngProviders
    ? `\n  viewProviders: ${extras.ngProviders},`
    : '';
  const el = element(tag, attrs, children, '    ');
  return `${imports.join('\n')}\n\n@Component({\n  selector: 'app-example',\n  imports: [${deps}],${providers}\n  template: \`\n    ${el}\n  \`,\n})\nexport class Example {}`;
}
