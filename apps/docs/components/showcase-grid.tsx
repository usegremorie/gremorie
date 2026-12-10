'use client';

// The showcase cards and their columns live with the workbench showcase
// (apps/showcase) so the site and the Storybook render the very same files
// in the very same places.
import { showcaseColumns } from '../../showcase/rx/columns';
import { Masonry } from '../../showcase/rx/masonry';

import { Assistant } from '@/components/preview/blocks/assistant';

/**
 * The showcase: the workbench cards in a masonry that fills the page width,
 * as many columns as fit (one on phones), with no sideways scroll.
 */
export function ShowcaseGrid() {
  return (
    <div data-slot="showcase-grid">
      <Masonry
        columns={showcaseColumns(
          <Assistant key="assistant" initialView="empty" />,
        )}
      />
    </div>
  );
}
