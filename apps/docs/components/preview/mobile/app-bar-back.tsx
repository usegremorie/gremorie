'use client';

import { Button } from '@gremorie/rx-forms';
import {
  AppBar,
  AppBarActions,
  AppBarBack,
  AppBarTitle,
} from '@gremorie/rx-navigation';
import { EllipsisIcon } from 'lucide-react';

import { PhoneScreen } from './phone-screen';

export function AppBarBackPreview() {
  return (
    <PhoneScreen
      header={
        <AppBar large>
          <AppBarBack label="Back to folders" />
          <AppBarTitle as="div">
            Everything to pack for the winter trip
          </AppBarTitle>
          <AppBarActions>
            <Button aria-label="More" size="icon-lg" variant="ghost">
              <EllipsisIcon />
            </Button>
          </AppBarActions>
        </AppBar>
      }
    />
  );
}
