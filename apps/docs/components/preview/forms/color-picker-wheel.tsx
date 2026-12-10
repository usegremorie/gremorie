'use client';

import {
  ColorPicker,
  ColorPickerChannelFields,
  ColorPickerContent,
  ColorPickerWheel,
} from '@gremorie/rx-forms';

export function ColorPickerWheelPreview() {
  return (
    <div className="flex flex-wrap justify-center gap-8">
      <ColorPicker
        inline
        defaultValue="#e5484d"
        defaultFormat="hex"
        className="w-64"
      >
        <ColorPickerContent>
          <ColorPickerWheel />
          <ColorPickerChannelFields alpha={false} />
        </ColorPickerContent>
      </ColorPicker>
      <ColorPicker
        inline
        defaultValue="#30a46c"
        defaultFormat="hex"
        className="w-64"
      >
        <ColorPickerContent>
          <ColorPickerWheel variant="disc" />
          <ColorPickerChannelFields alpha={false} />
        </ColorPickerContent>
      </ColorPicker>
    </div>
  );
}
