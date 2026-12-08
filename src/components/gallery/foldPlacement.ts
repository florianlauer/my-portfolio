type PhotoSize = { width: number; height: number };

type FoldPlacement = {
  columnTops: ReadonlySet<number>;
  eager: ReadonlySet<number>;
};

const GRID_COLUMN_COUNTS = [2, 3, 4] as const;
const BREAK_SHIFT_FROM_ROW_GAPS = 1;

/** Index of the first item of each column once CSS columns balance items of these heights. */
export function columnStarts(heights: readonly number[], columnCount: number): number[] {
  if (heights.length === 0) return [];
  let columnHeight = Math.max(sum(heights) / columnCount, ...heights);
  for (;;) {
    const starts = [0];
    let filled = 0;
    let smallestOverflow = Infinity;
    heights.forEach((height, index) => {
      if (filled > 0 && filled + height > columnHeight) {
        starts.push(index);
        smallestOverflow = Math.min(smallestOverflow, filled + height - columnHeight);
        filled = 0;
      }
      filled += height;
    });
    if (starts.length <= columnCount) return starts;
    columnHeight += smallestOverflow;
  }
}

export function foldPlacement(photos: readonly PhotoSize[]): FoldPlacement {
  const heights = photos.map(({ width, height }) => height / width);
  const columnTops = new Set<number>();
  const eager = new Set<number>();
  for (const columnCount of GRID_COLUMN_COUNTS) {
    for (const start of columnStarts(heights, columnCount)) {
      columnTops.add(start);
      eager.add(start);
      if (start > 0) eager.add(start - BREAK_SHIFT_FROM_ROW_GAPS);
    }
  }
  return { columnTops, eager };
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
