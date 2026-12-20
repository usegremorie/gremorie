import { describe, expect, it } from 'vitest';

import { button } from '../contracts/forms/button.contract';
import { toUsageCode, usageAttrs } from './usage';

describe('usageAttrs', () => {
  it('emits only props that differ from the contract default', () => {
    const values = { variant: 'default', size: 'default', disabled: false };
    expect(usageAttrs(button, values, 'rx')).toEqual([]);
    expect(usageAttrs(button, values, 'ng')).toEqual([]);
  });

  it('writes booleans per edition and never emits demo or adapts props', () => {
    const values = {
      variant: 'outline',
      size: 'lg',
      disabled: true,
      label: 'Save',
      icon: true,
      asChild: true,
    };
    expect(usageAttrs(button, values, 'rx')).toEqual([
      'variant="outline"',
      'size="lg"',
      'disabled',
    ]);
    expect(usageAttrs(button, values, 'ng')).toEqual([
      'variant="outline"',
      'size="lg"',
      '[disabled]="true"',
    ]);
  });
});

describe('toUsageCode', () => {
  it('renders a React example with the package import and children', () => {
    const code = toUsageCode(button, { variant: 'secondary' }, 'rx', {
      children: ['Save changes'],
    });
    expect(code).toBe(
      [
        "import { Button } from '@gremorie/rx-forms';",
        '',
        'export function Example() {',
        '  return (',
        '    <Button variant="secondary">',
        '      Save changes',
        '    </Button>',
        '  );',
        '}',
      ].join('\n'),
    );
  });

  it('renders an Angular standalone component with the contract selector', () => {
    const code = toUsageCode(button, { disabled: true }, 'ng', {
      children: ['Save changes'],
      ngImports: ['NgIcon'],
      ngProviders: '[provideIcons({ lucideDownload })]',
    });
    expect(code).toContain("import { Button } from '@gremorie/ng-forms';");
    expect(code).toContain('imports: [Button, NgIcon],');
    expect(code).toContain(
      'viewProviders: [provideIcons({ lucideDownload })],',
    );
    expect(code).toContain(`<${button.tag?.ng} [disabled]="true">`);
    expect(code).toContain('export class Example {}');
  });

  it('breaks the attributes onto their own lines past two', () => {
    const code = toUsageCode(
      button,
      { variant: 'outline', size: 'sm', disabled: true },
      'rx',
      { children: ['Go'] },
    );
    expect(code).toContain(
      '    <Button\n      variant="outline"\n      size="sm"\n      disabled\n    >',
    );
  });
});
