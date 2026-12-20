'use client';

import {
  CONTRACTS,
  toUsageCode,
  toWorkbenchEntry,
  type UsageValues,
  type WorkbenchControl,
} from '@gremorie/contracts';
import { Card } from '@gremorie/rx-display';
import { TooltipProvider } from '@gremorie/rx-overlays';
import {
  ChevronsUpDownIcon,
  SunMoonIcon,
  SwatchBookIcon,
  TextCursorInputIcon,
  ToggleLeftIcon,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useMemo, useState } from 'react';

import { PLAYGROUNDS, type PlaygroundSpec } from './registry';

import { copyFor } from '@/components/appearance/copy';
import { CodeCard } from '@/components/landing/code-card';
import { type Framework } from '@/components/landing/framework-tabs';
import {
  PropertyGroup,
  PropertySelect,
  PropertySwitch,
  PropertyText,
} from '@/components/landing/property-list';
import {
  ACCENTS,
  APPEARANCE_EVENT,
  DEFAULT_APPEARANCE,
  applyAppearance,
  readAppearance,
  writeAppearance,
  type Appearance,
} from '@/lib/appearance';

const COPY = {
  en: {
    props: 'Props',
    content: 'Content',
    appearance: 'Appearance',
    demo: { label: 'Label', icon: 'Icon' } as Record<string, string>,
    unknown: 'No playground for',
  },
  pt: {
    props: 'Props',
    content: 'Conteúdo',
    appearance: 'Aparência',
    demo: { label: 'Texto', icon: 'Ícone' } as Record<string, string>,
    unknown: 'Sem playground para',
  },
};

const THEMES = ['light', 'dark', 'system'] as const;

const KIND_ICON = {
  select: ChevronsUpDownIcon,
  toggle: ToggleLeftIcon,
  text: TextCursorInputIcon,
  number: TextCursorInputIcon,
};

/** Seed values: the contract example first, then each control's default. */
function initialValues(controls: WorkbenchControl[], example: UsageValues) {
  const v: UsageValues = {};
  for (const c of controls) {
    const seed = example[c.name] ?? c.default;
    v[c.name] =
      seed ??
      (c.kind === 'toggle'
        ? false
        : c.kind === 'select'
          ? (c.options?.[0] ?? '')
          : '');
  }
  return v;
}

function ControlRow({
  control,
  label,
  spec,
  value,
  onChange,
  idPrefix,
}: {
  control: WorkbenchControl;
  label: string;
  spec: PlaygroundSpec;
  value: string | number | boolean;
  onChange: (v: string | number | boolean) => void;
  idPrefix: string;
}) {
  const icon = spec.icons?.[control.name] ?? KIND_ICON[control.kind];
  const id = `${idPrefix}-${control.name}`;
  if (control.kind === 'toggle') {
    return (
      <PropertySwitch
        checked={Boolean(value)}
        icon={icon}
        id={id}
        label={label}
        onCheckedChange={onChange}
      />
    );
  }
  if (control.kind === 'select') {
    return (
      <PropertySelect
        icon={icon}
        label={label}
        onValueChange={onChange}
        options={(control.options ?? []).map((o) => ({ value: o, label: o }))}
        value={String(value)}
      />
    );
  }
  return (
    <PropertyText
      icon={icon}
      id={id}
      label={label}
      onValueChange={(v) => onChange(control.kind === 'number' ? Number(v) : v)}
      value={String(value)}
    />
  );
}

/**
 * Live playground for a component page, driven by its contract:
 *
 *   Playground
 *   ├─ stage      the REAL React component, re-rendered on every change
 *   ├─ controls   Props (contract props) · Content (contract demo controls)
 *   │             · Appearance (site mode and accent color)
 *   └─ code       install command + consumer code, React | Angular tabs,
 *                 generated from the same values (only non-default props)
 *
 * Mode and accent change the whole page, the same choice the top-bar
 * Appearance panel makes (the theme is one per document, so a preview cannot
 * carry its own). Both stay in step through the appearance change event.
 *
 * Usage in MDX: `<Playground name="button" />` (`locale="pt"` on PT pages).
 */
export function Playground({
  name,
  locale = 'en',
}: {
  name: string;
  locale?: 'en' | 'pt';
}) {
  const c = COPY[locale];
  const t = copyFor(locale);
  const contract = CONTRACTS.find((x) => x.name === name);
  const spec = PLAYGROUNDS[name];
  const entry = useMemo(
    () => (contract ? toWorkbenchEntry(contract) : undefined),
    [contract],
  );
  const [values, setValues] = useState<UsageValues>(() =>
    entry ? initialValues(entry.controls, entry.example) : {},
  );
  const [edition, setEdition] = useState<Framework>('react');

  const { theme, setTheme } = useTheme();
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setAppearance(readAppearance());
    setMounted(true);
    const onChange = (e: Event) =>
      setAppearance((e as CustomEvent<Appearance>).detail);
    window.addEventListener(APPEARANCE_EVENT, onChange);
    return () => window.removeEventListener(APPEARANCE_EVENT, onChange);
  }, []);

  if (!contract || !entry || !spec) {
    return (
      <p>
        {c.unknown} {name}
      </p>
    );
  }

  const set = (k: string, v: string | number | boolean) =>
    setValues((prev) => ({ ...prev, [k]: v }));

  const setAccent = (accent: string) => {
    const current = readAppearance();
    const next: Appearance = {
      ...current,
      accent: accent as Appearance['accent'],
      seed: accent === 'custom' ? current.seed : '',
    };
    applyAppearance(next);
    writeAppearance(next);
  };

  const props = entry.controls.filter((x) => !x.demo);
  const demo = entry.controls.filter((x) => x.demo);
  const accentOptions = [
    ...ACCENTS.map((a) => ({ value: a, label: t.colors[a] })),
    ...(appearance.accent === 'custom'
      ? [{ value: 'custom', label: t.custom }]
      : []),
  ];
  const usage = (fw: 'rx' | 'ng') =>
    toUsageCode(contract, values, fw, spec.extras(values, fw));

  return (
    <TooltipProvider>
      <div className="not-prose @container my-6 flex flex-col gap-4">
        <div className="grid gap-4 @xl:grid-cols-[minmax(0,1fr)_16rem]">
          <div
            className="flex min-h-56 items-center justify-center rounded-xl border bg-background p-8"
            data-slot="playground-stage"
          >
            {spec.render(values)}
          </div>
          <Card className="gap-5 p-4" data-slot="playground-controls">
            <PropertyGroup title={c.props}>
              {props.map((x) => (
                <ControlRow
                  control={x}
                  idPrefix={`pg-${name}`}
                  key={x.name}
                  label={x.name}
                  onChange={(v) => set(x.name, v)}
                  spec={spec}
                  value={values[x.name] ?? ''}
                />
              ))}
            </PropertyGroup>
            {demo.length > 0 && (
              <PropertyGroup title={c.content}>
                {demo.map((x) => (
                  <ControlRow
                    control={x}
                    idPrefix={`pg-${name}`}
                    key={x.name}
                    label={c.demo[x.name] ?? x.name}
                    onChange={(v) => set(x.name, v)}
                    spec={spec}
                    value={values[x.name] ?? ''}
                  />
                ))}
              </PropertyGroup>
            )}
            <PropertyGroup title={c.appearance}>
              <PropertySelect
                icon={SunMoonIcon}
                label={t.mode}
                onValueChange={setTheme}
                options={THEMES.map((m) => ({ value: m, label: t.themes[m] }))}
                // The server cannot know the mode: empty until mounted.
                value={mounted ? (theme ?? 'system') : ''}
              />
              <PropertySelect
                icon={SwatchBookIcon}
                label={t.color}
                onValueChange={setAccent}
                options={accentOptions}
                value={appearance.accent}
              />
            </PropertyGroup>
          </Card>
        </div>
        <CodeCard
          code={{
            react: { code: usage('rx'), language: 'tsx' },
            angular: { code: usage('ng'), language: 'typescript' },
          }}
          command={{
            react: entry.commands.rx.registry,
            angular: entry.commands.ng.registry,
          }}
          edition={edition}
          onEditionChange={setEdition}
        />
      </div>
    </TooltipProvider>
  );
}
