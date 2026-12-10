import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { NumberField } from './number-field';

@Component({
  standalone: true,
  imports: [NumberField],
  template: `
    <gr-number-field
      aria-label="Count"
      [value]="value()"
      (valueChange)="changes.push($event)"
      [min]="min()"
      [max]="max()"
      [step]="step()"
      [disabled]="disabled()"
    />
  `,
})
class Host {
  readonly value = signal<number | null>(5);
  readonly min = signal<number | undefined>(undefined);
  readonly max = signal<number | undefined>(undefined);
  readonly step = signal(1);
  readonly disabled = signal(false);
  readonly changes: (number | null)[] = [];
}

@Component({
  standalone: true,
  imports: [NumberField, ReactiveFormsModule],
  template: `<gr-number-field aria-label="Count" [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<number | null>(3);
}

function mount<T>(component: new () => T) {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const input = el.querySelector('input') as HTMLInputElement;
  const button = (label: string) =>
    el.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;
  const key = (k: string, shiftKey = false) => {
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true }),
    );
    fixture.detectChanges();
  };
  const type = (text: string) => {
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const blur = () => {
    input.dispatchEvent(new FocusEvent('blur'));
    fixture.detectChanges();
  };
  return { fixture, input, button, key, type, blur };
}

describe('gr-number-field', () => {
  it('is a text spinbutton with no native spinner', () => {
    const { fixture, input } = mount(Host);
    fixture.componentInstance.min.set(0);
    fixture.componentInstance.max.set(10);
    fixture.detectChanges();
    expect(input.type).toBe('text');
    expect(input.getAttribute('inputmode')).toBe('decimal');
    expect(input.getAttribute('role')).toBe('spinbutton');
    expect(input.getAttribute('aria-valuenow')).toBe('5');
    expect(input.getAttribute('aria-valuemin')).toBe('0');
    expect(input.getAttribute('aria-valuemax')).toBe('10');
    expect(input.getAttribute('aria-label')).toBe('Count');
    expect(input.value).toBe('5');
  });

  it('steps with the arrow keys and emits the value', () => {
    const { fixture, input, key } = mount(Host);
    key('ArrowUp');
    expect(fixture.componentInstance.changes.at(-1)).toBe(6);
    key('ArrowDown');
    key('ArrowDown');
    expect(input.value).toBe('4');
    key('PageUp');
    expect(input.value).toBe('14');
  });

  it('goes to min and max with Home and End', () => {
    const { fixture, input, key } = mount(Host);
    fixture.componentInstance.min.set(1);
    fixture.componentInstance.max.set(9);
    fixture.detectChanges();
    key('End');
    expect(input.value).toBe('9');
    key('Home');
    expect(input.value).toBe('1');
  });

  it('commits typed text on blur, accepting a comma', () => {
    const { fixture, input, type, blur } = mount(Host);
    fixture.componentInstance.step.set(0.1);
    fixture.detectChanges();
    type('1,5');
    blur();
    expect(fixture.componentInstance.changes.at(-1)).toBe(1.5);
    expect(input.value).toBe('1.5');
  });

  it('clamps on Enter', () => {
    const { fixture, input, type, key } = mount(Host);
    fixture.componentInstance.max.set(10);
    fixture.detectChanges();
    type('50');
    key('Enter');
    expect(input.value).toBe('10');
  });

  it('reverts invalid text', () => {
    const { input, type, blur } = mount(Host);
    type('abc');
    blur();
    expect(input.value).toBe('5');
  });

  it('commits an empty field as null', () => {
    const { fixture, input, type, blur } = mount(Host);
    type('');
    blur();
    expect(fixture.componentInstance.changes.at(-1)).toBeNull();
    expect(input.hasAttribute('aria-valuenow')).toBe(false);
  });

  it('has step buttons out of the tab order that stop at the limits', () => {
    const { fixture, input, button } = mount(Host);
    fixture.componentInstance.value.set(9);
    fixture.componentInstance.max.set(10);
    fixture.detectChanges();
    const up = button('Increase');
    expect(up.tabIndex).toBe(-1);
    expect(button('Decrease').tabIndex).toBe(-1);
    up.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    up.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    fixture.detectChanges();
    expect(input.value).toBe('10');
    expect(up.disabled).toBe(true);
  });

  it('disables everything when disabled', () => {
    const { fixture, input, button } = mount(Host);
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
    expect(button('Increase').disabled).toBe(true);
    expect(button('Decrease').disabled).toBe(true);
  });

  it('works with reactive forms', () => {
    const { fixture, input, key } = mount(FormHost);
    expect(input.value).toBe('3');
    key('ArrowUp');
    expect(fixture.componentInstance.control.value).toBe(4);
    fixture.componentInstance.control.setValue(8);
    fixture.detectChanges();
    expect(input.value).toBe('8');
    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(input.disabled).toBe(true);
  });
});
