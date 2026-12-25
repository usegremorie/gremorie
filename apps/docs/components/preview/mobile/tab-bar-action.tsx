'use client';

import { Fab } from '@gremorie/rx-forms';
import { TabBar, TabBarItem } from '@gremorie/rx-navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@gremorie/rx-overlays';
import {
  BellIcon,
  FolderPlusIcon,
  HouseIcon,
  LibraryIcon,
  NotebookPenIcon,
  PlusIcon,
  SearchIcon,
} from 'lucide-react';
import { useState } from 'react';

import { PhoneFrame } from './phone-frame';

export function TabBarActionPreview() {
  const [tab, setTab] = useState('home');
  return (
    <PhoneFrame>
      <TabBar
        action={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Fab icon={PlusIcon} label="Create" position="static" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" sideOffset={8}>
              <DropdownMenuItem>
                <NotebookPenIcon /> New note
              </DropdownMenuItem>
              <DropdownMenuItem>
                <FolderPlusIcon /> New folder
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
        aria-label="Example"
        className="absolute"
        onValueChange={setTab}
        value={tab}
        variant="ios"
      >
        <TabBarItem icon={HouseIcon} label="Home" value="home" />
        <TabBarItem icon={SearchIcon} label="Search" value="search" />
        <TabBarItem icon={LibraryIcon} label="Library" value="library" />
        <TabBarItem badge={3} icon={BellIcon} label="Inbox" value="inbox" />
      </TabBar>
    </PhoneFrame>
  );
}
