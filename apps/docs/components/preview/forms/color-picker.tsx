'use client';

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelFields,
  ColorPickerChannelSlider,
  ColorPickerCloseTrigger,
  ColorPickerContent,
  ColorPickerControl,
  ColorPickerEyeDropperTrigger,
  ColorPickerFormatSelect,
  ColorPickerLabel,
  ColorPickerSaveTrigger,
  ColorPickerSavedColors,
  ColorPickerTrigger,
} from '@gremorie/rx-forms';

export function ColorPickerPreview() {
  return (
    <ColorPicker
      defaultValue="#5b5bd6"
      defaultFormat="rgb"
      defaultSavedColors={['#e5484d', '#f76b15', '#30a46c', '#0090ff']}
    >
      <ColorPickerControl>
        <ColorPickerTrigger />
      </ColorPickerControl>
      <ColorPickerContent>
        <div className="flex items-center justify-between">
          <ColorPickerLabel className="text-base">Brand color</ColorPickerLabel>
          <ColorPickerCloseTrigger className="-mr-1.5" />
        </div>
        <ColorPickerArea />
        <div className="flex items-center gap-3">
          <ColorPickerEyeDropperTrigger variant="ghost" className="-ml-2" />
          <div className="grid flex-1 gap-3">
            <ColorPickerChannelSlider channel="hue" />
            <ColorPickerChannelSlider channel="alpha" />
          </div>
        </div>
        <div className="flex gap-2">
          <ColorPickerFormatSelect />
          <ColorPickerChannelFields />
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">Saved colors</span>
            <ColorPickerSaveTrigger variant="icon" className="-mr-1.5" />
          </div>
          <ColorPickerSavedColors />
        </div>
      </ColorPickerContent>
    </ColorPicker>
  );
}
