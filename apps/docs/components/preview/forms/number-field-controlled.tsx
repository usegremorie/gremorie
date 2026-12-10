'use client';

import { Label, NumberField } from '@gremorie/rx-forms';
import * as React from 'react';

export function NumberFieldControlledPreview() {
  const [guests, setGuests] = React.useState<number | null>(2);
  return (
    <div className="flex w-56 flex-col gap-2">
      <Label htmlFor="nf-guests">Guests</Label>
      <NumberField
        id="nf-guests"
        value={guests}
        onValueChange={setGuests}
        min={1}
        max={12}
      />
      <p className="text-sm text-muted-foreground">
        {guests === null ? 'No guests yet' : `${guests} guests`}
      </p>
    </div>
  );
}
