'use client';

import {
  ColorPicker,
  ColorPickerChannelFields,
  ColorPickerContent,
  ColorPickerFormatSelect,
  ColorPickerGrid,
} from '@gremorie/rx-forms';

export function ColorPickerGridPreview() {
  return (
    <ColorPicker
      inline
      defaultValue="#0090ff"
      defaultFormat="hex"
      className="w-80"
    >
      <ColorPickerContent>
        <ColorPickerGrid />
        <div className="flex gap-2">
          <ColorPickerFormatSelect />
          <ColorPickerChannelFields alpha={false} />
        </div>
      </ColorPickerContent>
    </ColorPicker>
  );
}
