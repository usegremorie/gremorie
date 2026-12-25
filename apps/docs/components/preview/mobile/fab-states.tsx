'use client';

import { Fab } from '@gremorie/rx-forms';
import { PlusIcon } from 'lucide-react';

export function FabStatesPreview() {
  return (
    <div className="flex items-center gap-6">
      <Fab icon={PlusIcon} label="New note" position="static" />
      <Fab busy icon={PlusIcon} label="Creating note" position="static" />
      <Fab disabled icon={PlusIcon} label="New note" position="static" />
    </div>
  );
}
