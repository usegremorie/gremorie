'use client';

import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@gremorie/rx-feedback';
import { Button } from '@gremorie/rx-forms';
import { SearchXIcon } from 'lucide-react';

export function EmptyNoResultsPreview() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as="h4">No projects match your filters</EmptyTitle>
        <EmptyDescription>Try removing one of them.</EmptyDescription>
      </EmptyHeader>
      <EmptyActions>
        <Button variant="outline">Clear filters</Button>
      </EmptyActions>
    </Empty>
  );
}
