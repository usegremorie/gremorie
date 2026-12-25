import type { ReactNode } from 'react';

/** Coloured content, so the translucent bar has something to show through. */
const TILES = [
  'bg-(--chart-1)',
  'bg-(--chart-2)',
  'bg-(--chart-3)',
  'bg-(--chart-4)',
  'bg-(--chart-5)',
];

/** A phone-sized frame so a fixed bottom bar renders inside the preview. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    // clip-path: overflow alone lets a blurred bar paint over the round corners.
    <div
      data-phone
      className="relative h-[480px] w-full max-w-[375px] overflow-hidden rounded-[2.5rem] border border-border bg-background max-sm:max-w-none max-sm:rounded-none max-sm:border-0 sm:[clip-path:inset(0_round_2.5rem)]"
    >
      <div className="space-y-3 p-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`h-20 rounded-xl ${TILES[i % 5]}`} />
        ))}
      </div>
      {children}
    </div>
  );
}
