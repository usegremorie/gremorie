'use client';

import { Label, NumberField } from '@gremorie/rx-forms';

export function NumberFieldPreview() {
  return (
    <div className="flex w-48 flex-col gap-2">
      <Label htmlFor="nf-quantity">Quantity</Label>
      <NumberField id="nf-quantity" defaultValue={1} min={0} max={99} />
    </div>
  );
}
