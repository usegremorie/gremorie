'use client';

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@gremorie/rx-feedback';
import { ActivityIcon } from 'lucide-react';

export function EmptyOutlinePreview() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <ActivityIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as="h4">No activity today</EmptyTitle>
        <EmptyDescription>What your team does shows up here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
