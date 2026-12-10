import { defineContract } from '../../types';

/**
 * Avatar - a user / entity portrait with image + fallback.
 * React: `@gremorie/rx-display` (wraps `@radix-ui/react-avatar`).
 * Angular: `@gremorie/ng-display` (hand-rolled image-load lifecycle).
 */
export const avatar = defineContract({
  name: 'avatar',
  category: 'display',
  status: 'stable',
  anatomy: `
    <avatar> (root circle: size, propagated via data-size)
    ├─ avatar-image (portrait; hidden until loaded)
    ├─ avatar-fallback (initials/icon while loading or on error)
    └─ avatar-badge (small status dot, bottom-right)

    Grouping (AvatarGroup, AvatarGroupItem, AvatarGroupAction,
    AvatarGroupCount) has its own contract: avatar-group.`,
  props: [
    {
      name: 'size',
      type: "'sm' | 'default' | 'lg'",
      default: 'default',
      options: ['sm', 'default', 'lg'],
      desc: '24 / 32 / 40px; propagated to subparts via data-size. Use a size-12+ class for an xl avatar.',
    },
    {
      name: 'src',
      type: 'string',
      adapts: { rx: 'forwarded Radix Image prop' },
      desc: 'AvatarImage: image source.',
    },
    {
      name: 'alt',
      type: 'string',
      default: '',
      adapts: { rx: 'forwarded Radix Image prop' },
      desc: 'AvatarImage: alt text.',
    },
    {
      name: 'color',
      type: "'auto' | 'neutral' | 'red' | 'orange' | 'amber' | 'green' | 'teal' | 'blue' | 'violet' | 'pink'",
      default: 'auto',
      options: [
        'auto',
        'neutral',
        'red',
        'orange',
        'amber',
        'green',
        'teal',
        'blue',
        'violet',
        'pink',
      ],
      desc: 'AvatarFallback: auto picks a decorative hue from seed (soft fill, solid initials), so a person keeps one color everywhere; a hue fixes it; neutral is the gray fallback.',
    },
    {
      name: 'seed',
      type: 'string',
      desc: "AvatarFallback: a stable id for the person (like the user id) for auto color, so the color survives a name change. Defaults to the fallback's text, which suits prototypes; initials collide.",
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'host class' },
      desc: 'Merged onto the part.',
    },
  ],
  guidance: {
    summary:
      'A user / entity portrait that never renders as a broken image or empty circle.',
    whenToUse: [
      'Show a person or entity by photo, with graceful initials/icon fallback.',
      'Stack collaborators with AvatarGroup + an overflow count.',
      'Surface presence/status with AvatarBadge.',
    ],
    whenNotToUse: [
      {
        text: 'A non-portrait status or count label',
        use: 'badge',
      },
    ],
    rules: [
      'AvatarFallback renders while the image loads and stays if it errors or src is missing.',
      'Initials are colored by default: pass seed (a stable id, like the user id) so the same person gets the same hue in every group and list, even after a name change; use color="neutral" for the gray fallback.',
      'size on the root propagates to AvatarImage, AvatarFallback and AvatarBadge via data-size; in a group, AvatarGroupAction and AvatarGroupCount follow the size of the avatars.',
      'To stack people, use AvatarGroup (see the avatar-group contract).',
    ],
    example:
      '<avatar size="lg"><avatar-image src="/me.png" alt="Me" /><avatar-fallback>CN</avatar-fallback></avatar>',
  },
  preview: {
    rx: 'layout-display-display-avatar--workbench',
    ng: 'layout-display-display-avatar--workbench',
  },
  tag: { rx: 'Avatar', ng: 'gr-avatar' },
  example: {
    size: 'default',
    src: 'https://github.com/shadcn.png',
    alt: 'User avatar',
  },
  figma: { nodeId: null },
});
