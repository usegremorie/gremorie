import { TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';

import { avatarHueFromSeed } from '@gremorie/headless/avatar-color';

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  type AvatarColor,
} from './avatar';

@Component({
  standalone: true,
  imports: [Avatar, AvatarImage, AvatarFallback],
  template: `
    <gr-avatar [size]="size()">
      <gr-avatar-image [src]="src()" alt="me" />
      <gr-avatar-fallback>CN</gr-avatar-fallback>
    </gr-avatar>
  `,
})
class Host {
  // Signals, not plain fields: the suite runs zoneless, where mutating a plain
  // field after the first render marks nothing dirty and the view never updates.
  readonly size = signal<'sm' | 'default' | 'lg'>('lg');
  readonly src = signal<string | undefined>(undefined);
}

describe('Avatar', () => {
  function render() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture;
  }

  it('renders the root with size propagated via data-size', () => {
    const fixture = render();
    const root = fixture.nativeElement.querySelector(
      '[data-slot="avatar"]',
    ) as HTMLElement;
    expect(root).not.toBeNull();
    expect(root.getAttribute('data-size')).toBe('lg');
    expect(root.className).toContain('rounded-full');
  });

  it('shows the fallback when there is no image source', () => {
    const fixture = render();
    const fallback = fixture.nativeElement.querySelector(
      '[data-slot="avatar-fallback"]',
    ) as HTMLElement;
    expect(fallback).not.toBeNull();
    expect(fallback.textContent?.trim()).toBe('CN');
  });

  it('renders an <img> once a source is provided', () => {
    const fixture = render();
    fixture.componentInstance.src.set('https://example.com/a.png');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector(
      '[data-slot="avatar-image"]',
    ) as HTMLImageElement;
    expect(img).not.toBeNull();
    expect(img.getAttribute('alt')).toBe('me');
  });

  it('removing the source after a load shows the fallback again', () => {
    const fixture = render();
    fixture.componentInstance.src.set('https://example.com/a.png');
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector(
      '[data-slot="avatar-image"]',
    ) as HTMLImageElement;
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-slot="avatar-fallback"]'),
    ).toBeNull();

    fixture.componentInstance.src.set(undefined);
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-slot="avatar-fallback"]'),
    ).not.toBeNull();
  });

  it('a new source shows the fallback until it loads', () => {
    const fixture = render();
    fixture.componentInstance.src.set('https://example.com/a.png');
    fixture.detectChanges();
    (
      fixture.nativeElement.querySelector(
        '[data-slot="avatar-image"]',
      ) as HTMLImageElement
    ).dispatchEvent(new Event('load'));
    fixture.detectChanges();

    fixture.componentInstance.src.set('https://example.com/b.png');
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('[data-slot="avatar-fallback"]'),
    ).not.toBeNull();
  });

  it('class on the image is merged onto the <img>', () => {
    TestBed.configureTestingModule({ imports: [ImageClassHost] });
    const fixture = TestBed.createComponent(ImageClassHost);
    fixture.detectChanges();
    const img = fixture.nativeElement.querySelector(
      '[data-slot="avatar-image"]',
    ) as HTMLImageElement;
    expect(img.className).toContain('grayscale');
    expect(img.className).toContain('size-full');
    expect(img.parentElement?.className).toBe('contents');
  });
});

@Component({
  standalone: true,
  imports: [Avatar, AvatarImage],
  template: `
    <gr-avatar>
      <gr-avatar-image src="https://example.com/a.png" class="grayscale" />
    </gr-avatar>
  `,
})
class ImageClassHost {}

@Component({
  standalone: true,
  imports: [Avatar, AvatarFallback],
  template: `
    <gr-avatar id="seeded">
      <gr-avatar-fallback [color]="color()" seed="Maya Chen"
        >MC</gr-avatar-fallback
      >
    </gr-avatar>
    <gr-avatar id="text"
      ><gr-avatar-fallback>Ana Lima</gr-avatar-fallback></gr-avatar
    >
    <gr-avatar id="icon">
      <gr-avatar-fallback><svg aria-hidden="true"></svg></gr-avatar-fallback>
    </gr-avatar>
    <gr-avatar id="icon-text">
      <gr-avatar-fallback><svg aria-hidden="true"></svg>AB</gr-avatar-fallback>
    </gr-avatar>
    <gr-avatar id="classed">
      <gr-avatar-fallback seed="Maya Chen" class="bg-primary"
        >MC</gr-avatar-fallback
      >
    </gr-avatar>
  `,
})
class ColorHost {
  readonly color = signal<AvatarColor>('auto');
}

describe('AvatarFallback color', () => {
  async function render() {
    TestBed.configureTestingModule({ imports: [ColorHost] });
    const fixture = TestBed.createComponent(ColorHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }
  const span = (el: HTMLElement, id: string) =>
    el.querySelector(`#${id} [data-slot="avatar-fallback"]`) as HTMLElement;

  it('auto: colors the initials from the seed, soft fill + solid text', async () => {
    const fixture = await render();
    const el = span(fixture.nativeElement, 'seeded');
    const hue = avatarHueFromSeed('Maya Chen');
    expect(el.dataset['color']).toBe(hue);
    expect(el.className).toContain(`bg-decorative-${hue}`);
    expect(el.className).toContain(`text-decorative-${hue}-foreground`);
    expect(el.className).not.toContain('bg-muted');
  });

  it('auto with no seed hashes the text it shows', async () => {
    const fixture = await render();
    expect(span(fixture.nativeElement, 'text').dataset['color']).toBe(
      avatarHueFromSeed('Ana Lima'),
    );
  });

  it('a fixed hue ignores the seed; neutral keeps the gray fallback', async () => {
    const fixture = await render();
    fixture.componentInstance.color.set('teal');
    fixture.detectChanges();
    let el = span(fixture.nativeElement, 'seeded');
    expect(el.dataset['color']).toBe('teal');
    expect(el.className).toContain('bg-decorative-teal');
    fixture.componentInstance.color.set('neutral');
    fixture.detectChanges();
    el = span(fixture.nativeElement, 'seeded');
    expect(el.dataset['color']).toBe('neutral');
    expect(el.className).toContain('bg-muted');
    expect(el.className).toContain('text-muted-foreground');
  });

  it('an icon fallback with no seed stays neutral', async () => {
    const fixture = await render();
    expect(span(fixture.nativeElement, 'icon').dataset['color']).toBe(
      'neutral',
    );
  });

  it('an icon next to the letters with no seed stays neutral, like React', async () => {
    const fixture = await render();
    expect(span(fixture.nativeElement, 'icon-text').dataset['color']).toBe(
      'neutral',
    );
  });

  it('class still wins over the color classes', async () => {
    const fixture = await render();
    const el = span(fixture.nativeElement, 'classed');
    expect(el.className).toContain('bg-primary');
    expect(el.className).not.toMatch(/\bbg-decorative-/);
  });

  it('the host is display: contents, so the fill covers the whole circle', async () => {
    const fixture = await render();
    const host = span(fixture.nativeElement, 'classed').parentElement!;
    expect(host.tagName).toBe('GR-AVATAR-FALLBACK');
    expect(host.className).toBe('contents');
  });
});
