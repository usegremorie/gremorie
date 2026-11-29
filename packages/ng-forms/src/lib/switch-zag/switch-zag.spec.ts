import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { SwitchZag } from './switch-zag';

const tick = () => new Promise((r) => setTimeout(r, 0));

@Component({
  standalone: true,
  imports: [SwitchZag, ReactiveFormsModule],
  template: `
    <label for="wifi">Wi-Fi</label>
    <gr-switch-zag
      id="wifi"
      name="wifi"
      [(checked)]="checked"
      [disabled]="disabled()"
    />
    <gr-switch-zag ariaLabel="Form" [formControl]="control" />
  `,
})
class Host {
  checked = signal(false);
  disabled = signal(false);
  control = new FormControl(true);
}

async function render() {
  TestBed.configureTestingModule({ imports: [Host] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  await fixture.whenStable();
  await tick();
  fixture.detectChanges();
  const inputs = fixture.nativeElement.querySelectorAll(
    'input',
  ) as NodeListOf<HTMLInputElement>;
  return {
    fixture,
    host: fixture.componentInstance,
    a: inputs[0],
    b: inputs[1],
  };
}

async function settle(fixture: {
  detectChanges(): void;
  whenStable(): Promise<unknown>;
}) {
  await tick();
  fixture.detectChanges();
  await fixture.whenStable();
}

describe('SwitchZag (spike)', () => {
  it('exposes a switch named by its label', async () => {
    const { a } = await render();
    expect(a.getAttribute('role')).toBe('switch');
    expect(a.type).toBe('checkbox');
    expect(a.id).toBe('wifi');
    expect(a.name).toBe('wifi');
    expect(a.labels?.[0]?.textContent).toBe('Wi-Fi');
    expect(a.checked).toBe(false);
  });

  it('toggles on click and writes back through [(checked)]', async () => {
    const { fixture, host, a } = await render();
    a.click();
    await settle(fixture);
    expect(host.checked()).toBe(true);
    expect(a.checked).toBe(true);
    const control = fixture.nativeElement.querySelector(
      '[data-slot="switch-control"]',
    );
    expect(control.getAttribute('data-state')).toBe('checked');
  });

  it('follows the model when the parent changes it', async () => {
    const { fixture, host, a } = await render();
    host.checked.set(true);
    await settle(fixture);
    expect(a.checked).toBe(true);
  });

  it('does not toggle when disabled', async () => {
    const { fixture, host, a } = await render();
    host.disabled.set(true);
    await settle(fixture);
    expect(a.disabled).toBe(true);
    a.click();
    await settle(fixture);
    expect(host.checked()).toBe(false);
  });

  it('works as a form control', async () => {
    const { fixture, host, b } = await render();
    expect(b.checked).toBe(true);
    expect(b.getAttribute('aria-label')).toBe('Form');
    b.click();
    await settle(fixture);
    expect(host.control.value).toBe(false);
    host.control.disable();
    await settle(fixture);
    expect(b.disabled).toBe(true);
  });
});
