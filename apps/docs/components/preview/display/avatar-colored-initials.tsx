'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from '@gremorie/rx-display';

// The id seeds the color, so it stays when a name changes.
const PEOPLE = [
  { id: 'usr_1', name: 'Ana Souza' },
  { id: 'usr_2', name: 'Bruno Lima' },
  { id: 'usr_3', name: 'Carla Dias' },
  { id: 'usr_4', name: 'Diego Rocha' },
  { id: 'usr_5', name: 'Elisa Prado' },
  { id: 'usr_6', name: 'Felipe Moura' },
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
        {PEOPLE.map((person) => (
          <Avatar key={person.id}>
            <AvatarFallback seed={person.id}>
              {initialsOf(person.name)}
            </AvatarFallback>
          </Avatar>
        ))}
      </div>
      <AvatarGroup aria-label="Team">
        {PEOPLE.slice(0, 4).map((person) => (
          <Avatar key={person.id}>
            <AvatarFallback seed={person.id}>
              {initialsOf(person.name)}
            </AvatarFallback>
          </Avatar>
        ))}
        <AvatarGroupCount count={2} />
      </AvatarGroup>
    </div>
  );
}
