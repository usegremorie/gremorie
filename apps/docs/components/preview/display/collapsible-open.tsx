'use client';

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@gremorie/rx-display';
import { Button } from '@gremorie/rx-forms';
import { ChevronDown } from 'lucide-react';

export function CollapsibleOpenPreview() {
  return (
    <Collapsible defaultOpen className="w-full max-w-md">
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between">
          Show full bio
          <ChevronDown className="size-4 transition-transform data-[state=open]:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-2 rounded-md border p-4 text-sm text-muted-foreground">
        Ana leads the platform team. She works on code and infrastructure,
        reviews releases, and writes the guides new teammates start from.
      </CollapsibleContent>
    </Collapsible>
  );
}
