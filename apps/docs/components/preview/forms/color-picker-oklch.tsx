'use client';

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelFields,
  ColorPickerChannelSlider,
  ColorPickerContent,
} from '@gremorie/rx-forms';

export function ColorPickerOklchPreview() {
  return (
    <ColorPicker
      inline
      space="oklch"
      defaultValue="oklch(0.55 0.2 260)"
      defaultFormat="oklch"
      className="w-72"
    >
      <ColorPickerContent>
        <ColorPickerArea />
        <ColorPickerChannelSlider channel="hue" />
        <ColorPickerChannelFields alpha={false} />
      </ColorPickerContent>
    </ColorPicker>
  );
}
