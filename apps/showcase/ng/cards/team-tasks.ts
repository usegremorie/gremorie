import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideClipboardList,
  lucideCode,
  lucidePenTool,
  lucideServer,
  lucideType,
  lucideUserPlus,
} from '@ng-icons/lucide';
import { Button } from '@gremorie/ng-core';
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  AvatarGroupItem,
  AvatarImage,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FeaturedIcon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@gremorie/ng-display';
import { Checkbox } from '@gremorie/ng-forms';
import {
  BrnDrawerContent,
  BrnHoverCardContent,
  BrnPopoverContent,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTriggerFor,
  Popover,
  PopoverContent,
  PopoverTriggerDirective,
} from '@gremorie/ng-overlays';

import {
  type Person,
  people,
  photo,
  shown,
  tasks,
  totalTasks,
} from './team-tasks.data';

const roleIcon: Record<Person['kind'], string> = {
  design: 'lucidePenTool',
  code: 'lucideCode',
  product: 'lucideClipboardList',
  backend: 'lucideServer',
  content: 'lucideType',
};

/** One avatar: the portrait when there is one, the initials otherwise. */
const avatar = (size: string) => `
  <gr-avatar size="${size}" class="bg-muted">
    @if (person.photo) { <gr-avatar-image [src]="photo(person.photo)" alt="" /> }
    <gr-avatar-fallback>{{ person.initials }}</gr-avatar-fallback>
  </gr-avatar>`;

/**
 * Showcase card: a project's tasks filtered by teammate. Mirrors React
 * `TeamTasks`: photos and initials, a hover card per member, members as filter
 * toggles (the selected one stays in front), the +N count opening a searchable
 * list, and on phones the whole group as one button that opens a bottom sheet.
 */
@Component({
  selector: 'showcase-team-tasks',
  standalone: true,
  imports: [
    Avatar,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupAction,
    AvatarGroupCount,
    AvatarGroupItem,
    AvatarImage,
    BrnDrawerContent,
    BrnHoverCardContent,
    BrnPopoverContent,
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    Checkbox,
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    Drawer,
    DrawerContent,
    DrawerDescription,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
    FeaturedIcon,
    HoverCard,
    HoverCardContent,
    HoverCardTriggerFor,
    Item,
    ItemContent,
    ItemDescription,
    ItemMedia,
    ItemTitle,
    NgIcon,
    Popover,
    PopoverContent,
    PopoverTriggerDirective,
  ],
  providers: [
    provideIcons({
      lucideClipboardList,
      lucideCode,
      lucidePenTool,
      lucideServer,
      lucideType,
      lucideUserPlus,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <gr-card>
      <gr-card-header>
        <gr-card-title>Website redesign</gr-card-title>
        <gr-card-description>
          {{ totalTasks }} tasks · {{ openCount() }} open
        </gr-card-description>
        <gr-card-action>
          <ai-button variant="outline" size="sm">
            <ng-icon name="lucideUserPlus" aria-hidden="true" />
            Invite
          </ai-button>
        </gr-card-action>
      </gr-card-header>
      <gr-card-content class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-3">
          <!-- Desktop: members are filter toggles with a hover card. -->
          <gr-avatar-group
            aria-label="Filter by teammate"
            class="max-sm:hidden"
          >
            @for (person of members; track person.id) {
              <gr-hover-card>
                <button
                  gr-avatar-group-item
                  [aria-label]="person.name"
                  [attr.aria-pressed]="selected() === person.id"
                  [grHoverCardTriggerFor]="card"
                  [showDelay]="150"
                  [hideDelay]="100"
                  (click)="toggle(person.id)"
                >
                  ${avatar('default')}
                </button>
                <ng-template #card brnHoverCardContent>
                  <gr-hover-card-content class="w-64">
                    <gr-item size="sm" class="p-0">
                      <gr-item-content>
                        <gr-item-title>{{ person.name }}</gr-item-title>
                        <gr-item-description>{{
                          person.role
                        }}</gr-item-description>
                      </gr-item-content>
                      <gr-featured-icon size="sm" color="gray">
                        <ng-icon
                          [name]="roleIcon[person.kind]"
                          aria-hidden="true"
                        />
                      </gr-featured-icon>
                    </gr-item>
                  </gr-hover-card-content>
                </ng-template>
              </gr-hover-card>
            }
            <gr-popover align="start">
              <button
                gr-avatar-group-action
                grPopoverTrigger
                [count]="hiddenCount"
              ></button>
              <ng-template brnPopoverContent>
                <gr-popover-content class="w-64 p-0">
                  <gr-command>
                    <gr-command-input placeholder="Search people" />
                    <gr-command-list>
                      <gr-command-empty>No one found.</gr-command-empty>
                      <gr-command-group>
                        <div cmdk-group-heading>{{ people.length }} people</div>
                        @for (person of people; track person.id) {
                          <gr-command-item [value]="person.name">
                            ${avatar('sm')}
                            <span class="flex-1 truncate">{{
                              person.name
                            }}</span>
                            <span class="text-muted-foreground text-xs">{{
                              person.role
                            }}</span>
                          </gr-command-item>
                        }
                      </gr-command-group>
                    </gr-command-list>
                  </gr-command>
                </gr-popover-content>
              </ng-template>
            </gr-popover>
          </gr-avatar-group>

          <!-- Phones: the whole group is one button that opens a bottom sheet. -->
          <gr-drawer direction="bottom">
            <button
              gr-drawer-trigger
              type="button"
              [attr.aria-label]="'See all ' + people.length + ' people'"
              class="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:hidden"
            >
              <gr-avatar-group aria-hidden="true" [animated]="false">
                @for (person of members; track person.id) {
                  ${avatar('default')}
                }
                <gr-avatar-group-count [count]="hiddenCount" />
              </gr-avatar-group>
            </button>
            <ng-template brnDrawerContent>
              <gr-drawer-content class="max-h-[80vh]">
                <gr-drawer-header>
                  <h2 gr-drawer-title>Website redesign</h2>
                  <p gr-drawer-description>{{ people.length }} people</p>
                </gr-drawer-header>
                <div class="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
                  @for (person of people; track person.id) {
                    <gr-item size="sm">
                      <gr-item-media variant="avatar"
                        >${avatar('default')}</gr-item-media
                      >
                      <gr-item-content>
                        <gr-item-title>{{ person.name }}</gr-item-title>
                        <gr-item-description>{{
                          person.role
                        }}</gr-item-description>
                      </gr-item-content>
                    </gr-item>
                  }
                </div>
              </gr-drawer-content>
            </ng-template>
          </gr-drawer>

          <p class="truncate text-muted-foreground text-xs" aria-live="polite">
            {{ selectedName() ? selectedName() + "'s tasks" : 'Everyone' }}
          </p>
        </div>

        <ul class="flex flex-col divide-y divide-border" aria-label="Tasks">
          @for (task of visible(); track task.id) {
            <li class="flex items-center gap-3 py-2.5">
              <gr-checkbox
                [id]="'team-task-' + task.id"
                [checked]="done().has(task.id)"
                (checkedChange)="setDone(task.id, $event === true)"
              />
              <label
                [attr.for]="'team-task-' + task.id"
                [class]="
                  done().has(task.id)
                    ? 'flex-1 truncate text-muted-foreground text-sm line-through'
                    : 'flex-1 truncate text-sm'
                "
                >{{ task.title }}</label
              >
              @let person = byId(task.assignee);
              ${avatar('sm')}
              <span
                class="w-12 text-right text-muted-foreground text-xs tabular-nums"
                >{{ task.due }}</span
              >
            </li>
          } @empty {
            <li class="py-6 text-center text-muted-foreground text-sm">
              No tasks for {{ selectedName() }}.
            </li>
          }
        </ul>
      </gr-card-content>
    </gr-card>
  `,
})
export class TeamTasks {
  protected readonly people = people;
  protected readonly members = shown.map((id) => this.byId(id));
  protected readonly hiddenCount = people.length - shown.length;
  protected readonly totalTasks = totalTasks;
  protected readonly roleIcon = roleIcon;
  protected readonly photo = photo;

  protected readonly selected = signal<string | null>(null);
  protected readonly done = signal(
    new Set(tasks.filter((t) => t.done).map((t) => t.id)),
  );

  protected readonly visible = computed(() => {
    const id = this.selected();
    return id ? tasks.filter((t) => t.assignee === id) : tasks;
  });
  protected readonly openCount = computed(
    () => tasks.length - this.done().size,
  );
  protected readonly selectedName = computed(
    () => people.find((p) => p.id === this.selected())?.name ?? '',
  );

  protected byId(id: string): Person {
    const person = people.find((p) => p.id === id);
    if (!person) throw new Error(`Unknown teammate: ${id}`);
    return person;
  }

  protected toggle(id: string) {
    this.selected.update((current) => (current === id ? null : id));
  }

  protected setDone(id: string, checked: boolean) {
    this.done.update((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}
