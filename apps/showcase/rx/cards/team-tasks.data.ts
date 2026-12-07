// Team tasks card data. The Angular card keeps an identical copy in
// apps/showcase/ng/cards/team-tasks.data.ts; keep the two in sync.

export interface Person {
  id: string;
  name: string;
  initials: string;
  role: string;
  /** Icon of the role in the hover card. */
  kind: 'design' | 'code' | 'product' | 'backend' | 'content';
  /** Unsplash photo id of the portrait; no photo shows the initials. */
  photo?: string;
}

export interface Task {
  id: string;
  title: string;
  assignee: string;
  due: string;
  done?: boolean;
}

/** Portrait photos from Unsplash, cropped to the face. */
export const photo = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=96&h=96&fit=crop&crop=faces`;

export const people: readonly Person[] = [
  {
    id: 'maya',
    name: 'Maya Chen',
    initials: 'MC',
    role: 'Product designer',
    kind: 'design',
    photo: '1534528741775-53994a69daeb',
  },
  {
    id: 'rafael',
    name: 'Rafael Ortiz',
    initials: 'RO',
    role: 'Frontend engineer',
    kind: 'code',
    photo: '1507003211169-0a1dd7228f2d',
  },
  {
    id: 'priya',
    name: 'Priya Nair',
    initials: 'PN',
    role: 'Product manager',
    kind: 'product',
  },
  {
    id: 'tom',
    name: 'Tom Becker',
    initials: 'TB',
    role: 'Backend engineer',
    kind: 'backend',
    photo: '1500648767791-00dcc994a43e',
  },
  {
    id: 'lina',
    name: 'Lina Haddad',
    initials: 'LH',
    role: 'Content designer',
    kind: 'content',
  },
  {
    id: 'sam',
    name: 'Sam Okafor',
    initials: 'SO',
    role: 'QA engineer',
    kind: 'code',
  },
  {
    id: 'nora',
    name: 'Nora Lindqvist',
    initials: 'NL',
    role: 'Researcher',
    kind: 'product',
    photo: '1438761681033-6461ffad8d80',
  },
  {
    id: 'kenji',
    name: 'Kenji Mori',
    initials: 'KM',
    role: 'Frontend engineer',
    kind: 'code',
  },
  {
    id: 'iris',
    name: 'Iris Duval',
    initials: 'ID',
    role: 'Brand designer',
    kind: 'design',
    photo: '1494790108377-be9c29b29330',
  },
  {
    id: 'omar',
    name: 'Omar Saleh',
    initials: 'OS',
    role: 'Data analyst',
    kind: 'backend',
    photo: '1527980965255-d3b416303d12',
  },
  {
    id: 'zoe',
    name: 'Zoe Park',
    initials: 'ZP',
    role: 'Mobile engineer',
    kind: 'code',
    photo: '1544005313-94ddf0286df2',
  },
  {
    id: 'leo',
    name: 'Leo Ferraz',
    initials: 'LF',
    role: 'Platform engineer',
    kind: 'backend',
    photo: '1506794778202-cad84cf45f1d',
  },
];

/** The members shown in the group; the rest sit behind the +N. */
export const shown = ['maya', 'rafael', 'priya', 'tom', 'lina'] as const;

/** Tasks in the whole project; the list shows the ones due this week. */
export const totalTasks = 12;

export const tasks: readonly Task[] = [
  {
    id: 't1',
    title: 'Audit navigation labels',
    assignee: 'priya',
    due: 'Dec 9',
  },
  { id: 't2', title: 'Pricing page layout', assignee: 'maya', due: 'Dec 10' },
  {
    id: 't3',
    title: 'Hero illustration pass',
    assignee: 'maya',
    due: 'Dec 8',
    done: true,
  },
  {
    id: 't4',
    title: 'Migrate forms to new tokens',
    assignee: 'rafael',
    due: 'Dec 11',
  },
  {
    id: 't5',
    title: 'Plan comparison endpoint',
    assignee: 'tom',
    due: 'Dec 12',
  },
];
