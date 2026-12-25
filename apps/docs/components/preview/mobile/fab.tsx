'use client';

import { Fab } from '@gremorie/rx-forms';
import { PlusIcon } from 'lucide-react';

import { PhoneFrame } from './phone-frame';

export function FabPreview() {
  return (
    <PhoneFrame>
      <Fab className="absolute" icon={PlusIcon} label="New note" />
    </PhoneFrame>
  );
}
