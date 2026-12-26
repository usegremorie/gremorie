import type { Accent, Translucency } from '@/lib/appearance';
import type { ChannelLabels } from '@gremorie/headless/color-picker';

type Copy = {
  /** The single top-bar button and the panel's accessible name. */
  appearance: string;
  appearanceHint: string;
  close: string;
  /** Short name of the Cor pill; `accent` stays the long name. */
  color: string;
  custom: string;
  accent: string;
  accentHint: string;
  translucency: string;
  translucencyHint: string;
  modes: Record<Translucency, { name: string; hint: string }>;
  tonal: string;
  tonalHint: string;
  /** Why tonal is off while the accent is neutral. */
  tonalNeedsColor: string;
  tall: string;
  tallHint: string;
  mode: string;
  themes: Record<'light' | 'dark' | 'system', string>;
  reset: string;
  menu: string;
  colors: Record<Accent, string>;
  hue: string;
  chroma: string;
  eyeDropper: string;
  format: string;
  /** Names in the picker's sliders, fields and their tooltips. */
  channels: ChannelLabels;
  saveColor: string;
  savedColors: string;
};

const en: Copy = {
  appearance: 'Appearance',
  appearanceHint: 'Color, translucency, control height and mode of the site.',
  close: 'Close',
  color: 'Color',
  custom: 'Custom',
  accent: 'Accent color',
  accentHint: 'Changes primary buttons, switches and focus.',
  translucency: 'Translucency',
  translucencyHint: 'How much of the page shows through the interface.',
  modes: {
    solid: {
      name: 'Solid',
      hint: 'Nothing see-through. Opaque menus and cards.',
    },
    subtle: {
      name: 'Subtle',
      hint: 'Only menus, popovers and the top bar show what is behind.',
    },
    immersive: {
      name: 'Immersive',
      hint: 'The page takes the accent color and the interface turns translucent over it.',
    },
  },
  tonal: 'Tonal',
  tonalHint: 'Grays take a hint of the accent color.',
  tonalNeedsColor: 'Needs a color',
  tall: 'Taller controls',
  tallHint: 'Buttons, fields and selects go from 32 to 36px.',
  mode: 'Mode',
  themes: { light: 'Light', dark: 'Dark', system: 'System' },
  reset: 'Restore defaults',
  menu: 'Menu',
  colors: {
    neutral: 'Neutral',
    violet: 'Violet',
    blue: 'Blue',
    teal: 'Teal',
    green: 'Green',
    orange: 'Orange',
    rose: 'Rose',
    red: 'Red',
  },
  hue: 'Hue',
  chroma: 'Intensity',
  eyeDropper: 'Pick a color from the screen',
  format: 'Color format',
  channels: {
    hue: 'Hue',
    chroma: 'Intensity',
    lightness: 'Lightness',
    saturation: 'Saturation',
    red: 'Red',
    green: 'Green',
    blue: 'Blue',
    hex: 'Hex color',
    degrees: 'degrees',
  },
  saveColor: 'Save color',
  savedColors: 'Saved colors',
};

const pt: Copy = {
  appearance: 'Aparência',
  appearanceHint: 'Cor, translucidez, altura dos controles e modo do site.',
  close: 'Fechar',
  color: 'Cor',
  custom: 'Personalizada',
  accent: 'Cor de destaque',
  accentHint: 'Muda a cor dos botões principais, do switch ligado e do foco.',
  translucency: 'Translucidez',
  translucencyHint: 'Quanto da página aparece através da interface.',
  modes: {
    solid: { name: 'Sólida', hint: 'Nada transparente. Menus e cards opacos.' },
    subtle: {
      name: 'Sutil',
      hint: 'Só menus, popovers e a barra do topo deixam ver o que está atrás.',
    },
    immersive: {
      name: 'Imersiva',
      hint: 'A página ganha a cor de destaque e a interface fica translúcida por cima.',
    },
  },
  tonal: 'Tonal',
  tonalHint: 'Os cinzas ganham um leve tom da cor de destaque.',
  tonalNeedsColor: 'Precisa de uma cor',
  tall: 'Controles mais altos',
  tallHint: 'Botões, campos e selects passam de 32 para 36px.',
  mode: 'Modo',
  themes: { light: 'Claro', dark: 'Escuro', system: 'Sistema' },
  reset: 'Restaurar padrão',
  menu: 'Menu',
  colors: {
    neutral: 'Neutro',
    violet: 'Violeta',
    blue: 'Azul',
    teal: 'Verde-azulado',
    green: 'Verde',
    orange: 'Laranja',
    rose: 'Rosa',
    red: 'Vermelho',
  },
  hue: 'Matiz',
  chroma: 'Intensidade',
  eyeDropper: 'Pegar uma cor da tela',
  format: 'Formato da cor',
  channels: {
    hue: 'Matiz',
    chroma: 'Intensidade',
    lightness: 'Luminosidade',
    saturation: 'Saturação',
    red: 'Vermelho',
    green: 'Verde',
    blue: 'Azul',
    hex: 'Cor em hex',
    degrees: 'graus',
  },
  saveColor: 'Salvar cor',
  savedColors: 'Cores salvas',
};

export const copyFor = (lang: string): Copy => (lang === 'pt' ? pt : en);
