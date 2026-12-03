'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
} from '@gremorie/rx-display';
import { ArrowUpRightIcon } from 'lucide-react';

const cases = [
  { label: 'Up to 99: circle', count: 8 },
  { label: 'Past 99: pill', count: 328 },
  { label: 'From 1000: compact', count: 12345 },
  { label: 'overflow="cap"', count: 150, overflow: 'cap' as const },
  { label: 'overflow="icon"', count: 328, overflow: 'icon' as const },
];

function Members() {
  return (
    <>
      <Avatar>
        <AvatarFallback>KA</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>NG</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>SP</AvatarFallback>
      </Avatar>
    </>
  );
}

export function AvatarGroupOverflowPreview() {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-4">
      {cases.map(({ label, ...props }) => (
        <div key={label} className="contents">
          <AvatarGroup aria-label="Team">
            <Members />
            <AvatarGroupAction {...props} />
          </AvatarGroup>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      ))}
      <AvatarGroup aria-label="Team">
        <Members />
        <AvatarGroupAction count={180}>
          <ArrowUpRightIcon aria-hidden="true" />
        </AvatarGroupAction>
      </AvatarGroup>
      <span className="text-sm text-muted-foreground">Custom content</span>
    </div>
  );
}
