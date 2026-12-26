'use client';

import { parseColor } from '@gremorie/headless/color-picker';
import { cn } from '@gremorie/rx-core';
import {
  Button,
  ColorPicker,
  ColorPickerChannelFields,
  ColorPickerChannelSlider,
  ColorPickerContent,
  ColorPickerEyeDropperTrigger,
  ColorPickerFormatSelect,
  ColorPickerSaveTrigger,
  ColorPickerSavedColors,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  type ColorPickerValueChangeDetails,
} from '@gremorie/rx-forms';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@gremorie/rx-overlays';
import {
  BlendIcon,
  ChevronsUpDownIcon,
  RotateCcwIcon,
  RulerDimensionLineIcon,
  SunMoonIcon,
  SwatchBookIcon,
  XIcon,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useId, useRef, useState } from 'react';

import { copyFor } from './copy';
import { TranslucencyIllustration } from './translucency-illustration';

import {
  ACCENTS,
  APPEARANCE_EVENT,
  DEFAULT_APPEARANCE,
  TRANSLUCENCIES,
  applyAppearance,
  readAppearance,
  seedFromColor,
  writeAppearance,
  type Accent,
  type Appearance,
} from '@/lib/appearance';

const THEMES = ['light', 'dark', 'system'] as const;
type ThemeChoice = (typeof THEMES)[number];
const isThemeChoice = (v: unknown): v is ThemeChoice =>
  THEMES.includes(v as ThemeChoice);

/** Swatch fill: the accent's 500 primitive; neutral is half foreground, half page. */
const swatch = (a: Accent) =>
  a === 'neutral'
    ? 'conic-gradient(var(--foreground) 0 50%, var(--background) 0)'
    : `var(--color-${a}-500)`;

/**
 * What the picker shows for a DS colour: its 500 primitive, read from the
 * stylesheet, so dragging from it starts where the eye already is.
 */
function primitiveColor(a: Accent): string {
  const fallback = 'oklch(0.64 0 0)';
  if (typeof window === 'undefined') return fallback;
  const name = a === 'neutral' ? '--color-gray-500' : `--color-${a}-500`;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return parseColor(value) ? value : fallback;
}

/** One setting row under the translucency cards: icon, name, value. */
const PILL =
  'flex h-11 w-full min-w-0 items-center gap-2.5 rounded-xl bg-muted px-3 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring has-disabled:hover:bg-muted';

/**
 * The site's appearance controls. One button in the top bar opens a panel
 * docked at the bottom of the page, on desktop and on a phone alike:
 *
 *   panel (non-modal bottom drawer: the page stays visible and live above it)
 *   ├─ translucency   three cards with a scene each (solid · subtle · immersive)
 *   ├─ settings       pills: colour (picker in a popover) · tonal · control
 *   │                 height · mode
 *   └─ reset          back to the defaults, keeping the saved colours
 *
 * The page is not dimmed and stays scrollable, so the visitor can look while
 * choosing. A click outside the panel closes it, as do the top-bar button, the
 * close button, Escape and a drag down. A scroll or drag on the page is not a
 * click, so it leaves the panel open. Must sit inside a TooltipProvider.
 */
export function AppearanceControls({ lang }: { lang: string }) {
  const t = copyFor(lang);
  const { theme, setTheme } = useTheme();
  const [state, setState] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const tonalId = useId();
  const tallId = useId();

  // vaul keeps a non-modal drawer open on outside presses, so the outside
  // click is handled here. A click counts only when the press also started
  // outside: picking an option in the colour popover or the mode select
  // unmounts it before the click lands, and that must not close the panel.
  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null) =>
      target instanceof Element &&
      target.closest(
        '[data-slot="appearance-panel"], [data-slot="appearance-trigger"], [data-radix-popper-content-wrapper]',
      ) !== null;
    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = !inside(e.target);
    };
    const onClick = (e: MouseEvent) => {
      if (pressedOutside && !inside(e.target)) setOpen(false);
      pressedOutside = false;
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('click', onClick, true);
    };
  }, [open]);

  // The pre-paint script already applied the saved choice to <html>. After
  // hydration the controls read it back and apply it again, in case React
  // redrew <html> and dropped the attributes.
  useEffect(() => {
    const saved = readAppearance();
    setState(saved);
    applyAppearance(saved);
    setMounted(true);
  }, []);

  const stateRef = useRef(state);
  stateRef.current = state;

  // A choice saved elsewhere (a component playground) shows here too.
  useEffect(() => {
    const onChange = (e: Event) => {
      const next = (e as CustomEvent<Appearance>).detail;
      stateRef.current = next;
      setState(next);
    };
    window.addEventListener(APPEARANCE_EVENT, onChange);
    return () => window.removeEventListener(APPEARANCE_EVENT, onChange);
  }, []);

  const update = (patch: Partial<Appearance>, save = true) => {
    const next = { ...stateRef.current, ...patch };
    stateRef.current = next;
    setState(next);
    applyAppearance(next);
    if (save) writeAppearance(next);
  };

  // The picker edits a custom seed: hue and intensity, capped where the screen
  // would clip the colour. While dragging the page follows; the choice is
  // saved when the drag ends.
  const pickerValue =
    state.accent === 'custom'
      ? state.seed
      : mounted
        ? primitiveColor(state.accent)
        : 'oklch(0.64 0 0)';
  const pick = (d: ColorPickerValueChangeDetails, save: boolean) => {
    const seed = seedFromColor(d.value);
    if (
      stateRef.current.accent === 'custom' &&
      stateRef.current.seed === seed &&
      !save
    )
      return;
    update({ accent: 'custom', seed }, save);
  };

  // The server cannot know the theme: the first render shows no mode, so the
  // markup hydrates; the real one shows once mounted.
  const themeChoice: ThemeChoice | undefined =
    mounted && isThemeChoice(theme) ? theme : undefined;

  const neutral = state.accent === 'neutral';
  const colorName =
    state.accent === 'custom' ? t.custom : t.colors[state.accent];
  const colorFill =
    state.accent === 'custom' ? state.seed : swatch(state.accent);
  const isDefault =
    state.accent === DEFAULT_APPEARANCE.accent &&
    state.translucency === DEFAULT_APPEARANCE.translucency &&
    !state.tonal &&
    !state.tall &&
    (themeChoice === undefined || themeChoice === 'system');

  const reset = () => {
    // Saved colours are the visitor's own palette: a reset keeps them.
    update({ ...DEFAULT_APPEARANCE, saved: stateRef.current.saved });
    setTheme('system');
  };

  return (
    <Drawer modal={false} onOpenChange={setOpen} open={open}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DrawerTrigger asChild>
            <Button
              aria-label={t.appearance}
              data-slot="appearance-trigger"
              size="icon-sm"
              variant="ghost"
            >
              <SwatchBookIcon aria-hidden="true" />
            </Button>
          </DrawerTrigger>
        </TooltipTrigger>
        <TooltipContent>{t.appearance}</TooltipContent>
      </Tooltip>

      <DrawerContent
        className="bg-popover-surface text-popover-foreground shadow-lg data-[vaul-drawer-direction=bottom]:rounded-t-2xl"
        data-slot="appearance-panel"
      >
        <DrawerTitle className="sr-only">{t.appearance}</DrawerTitle>
        <DrawerDescription className="sr-only">
          {t.appearanceHint}
        </DrawerDescription>
        <DrawerClose asChild>
          <Button
            aria-label={t.close}
            className="absolute top-3 right-3"
            size="icon-sm"
            variant="ghost"
          >
            <XIcon aria-hidden="true" />
          </Button>
        </DrawerClose>

        <div className="mx-auto grid w-full max-w-4xl gap-5 px-4 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
          {/* Translucency: the main choice, as cards with a scene each. */}
          <div className="grid gap-2">
            <div
              aria-label={t.translucency}
              className="grid grid-cols-3 gap-2 sm:mx-auto sm:flex sm:gap-4"
              data-slot="appearance-translucency"
              role="radiogroup"
            >
              {TRANSLUCENCIES.map((mode) => (
                <button
                  aria-checked={state.translucency === mode}
                  className="group/mode grid justify-items-center gap-1.5 rounded-xl p-1 outline-none"
                  key={mode}
                  onClick={() => update({ translucency: mode })}
                  role="radio"
                  type="button"
                >
                  <span className="block w-full rounded-[0.6rem] outline-offset-2 transition-[outline-color] group-focus-visible/mode:outline-2 group-focus-visible/mode:outline-ring group-aria-checked/mode:outline-2 group-aria-checked/mode:outline-foreground sm:w-32">
                    <TranslucencyIllustration
                      className="aspect-[88/60] h-auto w-full"
                      mode={mode}
                    />
                  </span>
                  <span className="text-muted-foreground text-xs transition-colors group-hover/mode:text-foreground group-aria-checked/mode:font-medium group-aria-checked/mode:text-foreground">
                    {t.modes[mode].name}
                  </span>
                </button>
              ))}
            </div>
            <p
              aria-live="polite"
              className="text-balance text-center text-muted-foreground text-xs"
            >
              {t.modes[state.translucency].hint}
            </p>
          </div>

          {/* Settings: colour, tonal, control height and mode, one pill each. */}
          <div
            className="grid gap-2 sm:grid-cols-2"
            data-slot="appearance-settings"
          >
            <Popover>
              <PopoverTrigger asChild>
                <button className={PILL} type="button">
                  <span
                    aria-hidden="true"
                    className="size-4 shrink-0 rounded-full ring-1 ring-border"
                    style={{ background: colorFill }}
                  />
                  <span className="font-medium">{t.color}</span>
                  <span className="ml-auto truncate text-muted-foreground">
                    {colorName}
                  </span>
                  <ChevronsUpDownIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="w-[min(25rem,calc(100vw-2rem))] p-3"
                side="top"
              >
                <p className="font-medium text-sm">{t.accent}</p>
                <p className="mb-3 text-muted-foreground text-xs">
                  {t.accentHint}
                </p>
                <ColorPicker
                  inline
                  space="oklch"
                  value={pickerValue}
                  defaultFormat="hex"
                  onValueChange={(d) => pick(d, false)}
                  onValueChangeEnd={(d) => pick(d, true)}
                  savedColors={state.saved}
                  onSavedColorsChange={(saved) => update({ saved })}
                  channelLabels={t.channels}
                >
                  {/* Every part but the colour map: the accent keeps its
                      lightness, so hue and intensity are the two choices left.
                      The DS colours come first, the most common pick. */}
                  <ColorPickerContent className="w-full">
                    <div
                      className="flex flex-wrap gap-2"
                      data-slot="appearance-swatches"
                    >
                      <div
                        aria-label={t.accent}
                        className="contents"
                        role="radiogroup"
                      >
                        {ACCENTS.map((a) => (
                          <button
                            aria-checked={state.accent === a}
                            aria-label={t.colors[a]}
                            className="size-7 rounded-full ring-1 ring-border ring-inset outline-offset-2 transition-[outline-color] focus-visible:outline-2 focus-visible:outline-ring aria-checked:outline-2 aria-checked:outline-foreground"
                            key={a}
                            onClick={() => update({ accent: a, seed: '' })}
                            role="radio"
                            style={{ background: swatch(a) }}
                            title={t.colors[a]}
                            type="button"
                          />
                        ))}
                      </div>
                      <ColorPickerSavedColors
                        aria-label={t.savedColors}
                        className="contents"
                      >
                        <ColorPickerSaveTrigger aria-label={t.saveColor} />
                      </ColorPickerSavedColors>
                    </div>
                    <div className="flex items-center gap-3">
                      <ColorPickerEyeDropperTrigger
                        aria-label={t.eyeDropper}
                        className="-ml-2"
                        variant="ghost"
                      />
                      <div className="grid flex-1 gap-3">
                        <ColorPickerChannelSlider
                          aria-label={t.hue}
                          channel="hue"
                        />
                        <ColorPickerChannelSlider
                          aria-label={t.chroma}
                          channel="chroma"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <ColorPickerFormatSelect aria-label={t.format} />
                      <ColorPickerChannelFields alpha={false} />
                    </div>
                  </ColorPickerContent>
                </ColorPicker>
              </PopoverContent>
            </Popover>

            {/* Tonal only tints the grays toward a colour: with the neutral
                accent there is none, so the switch is off and says why. */}
            <Tooltip>
              <TooltipTrigger asChild>
                <label
                  className={cn(
                    PILL,
                    'cursor-pointer has-disabled:cursor-default',
                  )}
                  htmlFor={tonalId}
                >
                  <BlendIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="font-medium">{t.tonal}</span>
                  <span className="sr-only" id={`${tonalId}-hint`}>
                    {neutral ? `${t.tonalNeedsColor}. ` : ''}
                    {t.tonalHint}
                  </span>
                  {neutral && (
                    <span
                      aria-hidden="true"
                      className="ml-auto truncate text-muted-foreground"
                    >
                      {t.tonalNeedsColor}
                    </span>
                  )}
                  <Switch
                    aria-describedby={`${tonalId}-hint`}
                    checked={state.tonal && !neutral}
                    className={neutral ? undefined : 'ml-auto'}
                    disabled={neutral}
                    id={tonalId}
                    onCheckedChange={(tonal) => update({ tonal })}
                  />
                </label>
              </TooltipTrigger>
              <TooltipContent>{t.tonalHint}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <label className={cn(PILL, 'cursor-pointer')} htmlFor={tallId}>
                  <RulerDimensionLineIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground"
                  />
                  <span className="font-medium">{t.tall}</span>
                  <span className="sr-only" id={`${tallId}-hint`}>
                    {t.tallHint}
                  </span>
                  <Switch
                    aria-describedby={`${tallId}-hint`}
                    checked={state.tall}
                    className="ml-auto"
                    id={tallId}
                    onCheckedChange={(tall) => update({ tall })}
                  />
                </label>
              </TooltipTrigger>
              <TooltipContent>{t.tallHint}</TooltipContent>
            </Tooltip>

            <Select
              onValueChange={(v) => isThemeChoice(v) && setTheme(v)}
              value={themeChoice ?? ''}
            >
              <SelectTrigger
                aria-label={t.mode}
                className={cn(
                  PILL,
                  'border-0 bg-muted hover:bg-accent data-[size=default]:h-11 [&>svg:last-child]:hidden',
                )}
              >
                <SunMoonIcon
                  aria-hidden="true"
                  className="text-muted-foreground"
                />
                <span className="font-medium">{t.mode}</span>
                <span className="ml-auto truncate text-muted-foreground">
                  <SelectValue />
                </span>
                <ChevronsUpDownIcon
                  aria-hidden="true"
                  className="text-muted-foreground"
                />
              </SelectTrigger>
              <SelectContent position="popper" side="top">
                {THEMES.map((v) => (
                  <SelectItem key={v} value={v}>
                    {t.themes[v]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-center">
            <Button
              disabled={isDefault}
              onClick={reset}
              size="sm"
              variant="ghost"
            >
              <RotateCcwIcon aria-hidden="true" />
              {t.reset}
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
