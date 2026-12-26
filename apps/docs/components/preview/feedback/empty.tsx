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
import { FolderIcon } from 'lucide-react';

export function EmptyPreview() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as="h3">No projects yet</EmptyTitle>
        <EmptyDescription>
          Create your first project to invite people and share files.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyActions>
        <Button>Create project</Button>
        <Button variant="outline">Import project</Button>
      </EmptyActions>
    </Empty>
  );
}
