'use client';

import { Button } from '@gremorie/rx-forms';
import { AppBar, AppBarActions, AppBarTitle } from '@gremorie/rx-navigation';
import { EllipsisIcon, SearchIcon } from 'lucide-react';

import { PhoneScreen } from './phone-screen';

export function AppBarPreview() {
  return (
    <PhoneScreen
      header={
        <AppBar large>
          <AppBarTitle as="div">Notes</AppBarTitle>
          <AppBarActions>
            <Button aria-label="Search" size="icon-lg" variant="ghost">
              <SearchIcon />
            </Button>
            <Button aria-label="More" size="icon-lg" variant="ghost">
              <EllipsisIcon />
            </Button>
          </AppBarActions>
        </AppBar>
      }
    />
  );
}
