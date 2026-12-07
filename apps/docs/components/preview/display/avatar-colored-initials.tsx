'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@gremorie/rx-display';

const PEOPLE = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Dias',
  'Diego Rocha',
  'Elisa Prado',
  'Felipe Moura',
];

const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

export function AvatarColoredInitialsPreview() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex gap-2">
        {PEOPLE.map((name) => (
          <Avatar key={name}>
            <AvatarFallback seed={name}>{initialsOf(name)}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <AvatarGroup aria-label="Team">
        {PEOPLE.slice(0, 4).map((name) => (
          <Avatar key={name}>
            <AvatarFallback seed={name}>{initialsOf(name)}</AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount count={2} />
      </AvatarGroup>
    </div>
  );
}
