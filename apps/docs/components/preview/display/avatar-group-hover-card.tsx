'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupItem,
  AvatarImage,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@gremorie/rx-display';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@gremorie/rx-overlays';

const people = [
  { name: 'shadcn', handle: '@shadcn', initials: 'SC' },
  { name: 'Lee Robinson', handle: '@leerob', initials: 'LR' },
  { name: 'Evil Rabbit', handle: '@evilrabbit', initials: 'ER' },
  { name: 'Max Leiter', handle: '@maxleiter', initials: 'ML' },
];

export function AvatarGroupHoverCardPreview() {
  return (
    <AvatarGroup aria-label="Speakers">
      {people.map((person) => (
        <HoverCard key={person.handle} openDelay={100} closeDelay={100}>
          <HoverCardTrigger asChild>
            <AvatarGroupItem aria-label={person.name}>
              <Avatar>
                <AvatarImage
                  src={`https://github.com/${person.handle.slice(1)}.png`}
                  alt=""
                />
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
            </AvatarGroupItem>
          </HoverCardTrigger>
          <HoverCardContent className="w-72">
            <Item size="sm" className="p-0">
              <ItemContent>
                <ItemTitle>{person.name}</ItemTitle>
                <ItemDescription>{person.handle} on GitHub</ItemDescription>
              </ItemContent>
              {/* Optional media slot: a photo, a featured icon, a chart, or nothing. */}
              <ItemMedia variant="avatar">
                <Avatar size="lg">
                  <AvatarImage
                    src={`https://github.com/${person.handle.slice(1)}.png`}
                    alt=""
                  />
                  <AvatarFallback>{person.initials}</AvatarFallback>
                </Avatar>
              </ItemMedia>
            </Item>
          </HoverCardContent>
        </HoverCard>
      ))}
      <AvatarGroupAction count={176} />
    </AvatarGroup>
  );
}
