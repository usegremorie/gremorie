'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
} from '@gremorie/rx-display';

export function AvatarGroupPreview() {
  return (
    <AvatarGroup aria-label="Team">
      <Avatar>
        <AvatarFallback>KA</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>NG</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>SP</AvatarFallback>
      </Avatar>
      <AvatarGroupAction count={3} />
    </AvatarGroup>
  );
}
