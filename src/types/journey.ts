export const journeyChapterIds = ["depart", "expansion", "sencrop", "leadership"] as const;
export type JourneyChapterId = (typeof journeyChapterIds)[number];

export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type JourneyChapterStructure = {
  year: number;
  month: Month;
  skills: string[];
};
