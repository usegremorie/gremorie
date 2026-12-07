import type { ReactNode } from 'react';

/**
 * One row of a showcase column:
 *   a card          fills the column
 *   { pair }        two cards side by side, half the column each
 *   { split }       two sub-columns; in the masonry they are read left then
 *                   right, one after the other
 */
export type ShowcaseRow =
  | ReactNode
  | { pair: readonly [ReactNode, ReactNode] }
  | { split: readonly [readonly ShowcaseRow[], readonly ShowcaseRow[]] };

export interface ShowcaseColumn {
  key: string;
  /** Kept for the column map; the masonry places every card one column wide. */
  span?: 1 | 2;
  rows: readonly ShowcaseRow[];
}

const isPair = (
  row: ShowcaseRow,
): row is { pair: readonly [ReactNode, ReactNode] } =>
  typeof row === 'object' && row !== null && 'pair' in row;

const isSplit = (
  row: ShowcaseRow,
): row is {
  split: readonly [readonly ShowcaseRow[], readonly ShowcaseRow[]];
} => typeof row === 'object' && row !== null && 'split' in row;

/** Flattens the rows into the blocks the masonry stacks, in reading order. */
function blocks(rows: readonly ShowcaseRow[]): ReactNode[] {
  return rows.flatMap((row) => {
    if (isPair(row)) {
      return [
        <div key="pair" className="grid grid-cols-2 items-start gap-4">
          {row.pair[0]}
          {row.pair[1]}
        </div>,
      ];
    }
    if (isSplit(row)) return [...blocks(row.split[0]), ...blocks(row.split[1])];
    return [row];
  });
}

/**
 * The showcase masonry: as many columns as fit, each at least 375px (the
 * phone screen every card is designed for), stretched to fill the width.
 * Cards stack down a column and never split; there is no sideways scroll.
 * One column on phones, more as the page widens.
 */
export function Masonry({
  columns,
  className,
}: {
  columns: readonly ShowcaseColumn[];
  className?: string;
}) {
  const items = columns.flatMap((column) =>
    blocks(column.rows).map((block, i) => ({
      key: `${column.key}-${i}`,
      block,
    })),
  );
  return (
    <div
      data-slot="showcase-masonry"
      className={[
        '[--showcase-column:375px] [column-width:var(--showcase-column)] gap-6 md:gap-10',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map(({ key, block }) => (
        <div
          key={key}
          data-slot="showcase-item"
          className="mb-6 break-inside-avoid md:mb-10"
        >
          {block}
        </div>
      ))}
    </div>
  );
}
