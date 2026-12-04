'use client';

import { Label, NumberField } from '@gremorie/rx-forms';

export function NumberFieldDecimalPreview() {
  return (
    <div className="flex w-48 flex-col gap-2">
      <Label htmlFor="nf-rate">Rate</Label>
      <NumberField id="nf-rate" defaultValue={1.5} min={0} max={5} step={0.1} />
    </div>
  );
}
