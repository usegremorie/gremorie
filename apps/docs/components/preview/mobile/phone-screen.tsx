import type { ReactNode } from 'react';

/** Coloured content, so the translucent bar has something to show through. */
const TILES = [
  'bg-(--chart-1)',
  'bg-(--chart-2)',
  'bg-(--chart-3)',
  'bg-(--chart-4)',
  'bg-(--chart-5)',
];

/** A phone-sized scrolling screen: `header` sticks to its top. */
export function PhoneScreen({ header }: { header: ReactNode }) {
  return (
    // The frame clips, the inner element scrolls: a blurred bar inside one
    // element that does both paints over the rounded corners.
    <div
      data-phone
      className="isolate h-[480px] w-full max-w-[375px] overflow-hidden rounded-[2.5rem] border border-border bg-background max-sm:max-w-none max-sm:rounded-none max-sm:border-0"
    >
      <div
        aria-label="Example screen"
        className="h-full overflow-y-auto"
        role="region"
        // Keyboard users need focus on the region to scroll it.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        {header}
        <div className="space-y-3 px-4 pb-6">
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className={`h-20 rounded-xl ${TILES[i % 5]}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
