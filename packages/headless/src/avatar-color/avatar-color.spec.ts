import { describe, expect, it } from 'vitest';

import {
  AVATAR_HUES,
  avatarHueFromSeed,
  fnv1a,
  resolveAvatarColor,
} from './avatar-color';

describe('fnv1a', () => {
  it('matches the reference 32-bit FNV-1a values', () => {
    expect(fnv1a('')).toBe(0x811c9dc5);
    expect(fnv1a('a')).toBe(0xe40c292c);
    expect(fnv1a('foobar')).toBe(0xbf9cf968);
  });

  it('hashes UTF-8 bytes, so accented names are stable', () => {
    expect(fnv1a('João')).toBe(fnv1a('João'));
    expect(fnv1a('João')).not.toBe(fnv1a('Joao'));
  });
});

describe('AVATAR_HUES', () => {
  it('is the 8 decorative hues, in order', () => {
    expect(AVATAR_HUES).toEqual([
      'red',
      'orange',
      'amber',
      'green',
      'teal',
      'blue',
      'violet',
      'pink',
    ]);
  });
});

describe('avatarHueFromSeed', () => {
  it('gives the same person the same color every time', () => {
    expect(avatarHueFromSeed('Maya Chen')).toBe(avatarHueFromSeed('Maya Chen'));
  });

  it('ignores surrounding space and case', () => {
    expect(avatarHueFromSeed('  maya chen ')).toBe(
      avatarHueFromSeed('Maya Chen'),
    );
  });

  it('always returns one of the palette hues', () => {
    for (const name of ['Ana Lima', 'Bruno Costa', 'Zoe Park', 'x', '李雷']) {
      expect(AVATAR_HUES).toContain(avatarHueFromSeed(name));
    }
  });

  it('spreads names across the palette', () => {
    const names = Array.from({ length: 400 }, (_, i) => `Person ${i}`);
    const used = new Set(names.map(avatarHueFromSeed));
    expect(used.size).toBe(AVATAR_HUES.length);
  });

  it('is pinned for known names (a change would recolor every avatar)', () => {
    expect(avatarHueFromSeed('Ana Lima')).toBe('amber');
    expect(avatarHueFromSeed('Bruno Costa')).toBe('green');
    expect(avatarHueFromSeed('Felipe Souza')).toBe('red');
  });
});

describe('resolveAvatarColor', () => {
  it('auto hashes the seed', () => {
    expect(resolveAvatarColor('auto', 'Maya Chen')).toBe(
      avatarHueFromSeed('Maya Chen'),
    );
  });

  it('a fixed hue or neutral wins over the seed', () => {
    expect(resolveAvatarColor('blue', 'Maya Chen')).toBe('blue');
    expect(resolveAvatarColor('neutral', 'Maya Chen')).toBe('neutral');
  });

  it('auto with no usable seed is neutral', () => {
    expect(resolveAvatarColor('auto', undefined)).toBe('neutral');
    expect(resolveAvatarColor('auto', '   ')).toBe('neutral');
  });
});
