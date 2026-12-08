import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vite-plus/test";

const SRC_DIR = join(import.meta.dirname);
const EXCLUDED = new Set(["routeTree.gen.ts", "design-guardrails.test.ts"]);

const sourceFiles = readdirSync(SRC_DIR, { recursive: true, encoding: "utf8" })
  .filter((path) => /\.(ts|tsx|css)$/.test(path))
  .filter((path) => !EXCLUDED.has(path.split("/").pop() ?? ""))
  .map((path) => ({ path, content: readFileSync(join(SRC_DIR, path), "utf8") }));

function filesMatching(pattern: RegExp): string[] {
  return sourceFiles.filter(({ content }) => pattern.test(content)).map(({ path }) => path);
}

const FORBIDDEN: Array<{ name: string; pattern: RegExp }> = [
  { name: "parallax hook", pattern: /useScrollY/ },
  { name: "parallax hero wrapper", pattern: /HeroImageParallax/ },
  { name: "background slideshow", pattern: /SLIDESHOW_IMAGES|GlobalBackground/ },
  { name: "Fraunces font", pattern: /fraunces/i },
  { name: "accent line on a block", pattern: /\bborder-[lt]-2\b/ },
  { name: "scroll progress bar", pattern: /ScrollProgressBar/ },
  { name: "background halo", pattern: /radial-gradient/ },
];

it("scans the source tree", () => {
  expect(sourceFiles.length).toBeGreaterThan(0);
});

it.each(FORBIDDEN)("no source file uses the $name", ({ pattern }) => {
  expect(filesMatching(pattern)).toEqual([]);
});
