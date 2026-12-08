import { describe, expect, it } from "vite-plus/test";
import de from "./de.json";
import en from "./en.json";
import fr from "./fr.json";

describe("stack item labels", () => {
  it.each([
    ["fr", fr],
    ["en", en],
    ["de", de],
  ])("put any detail in one trailing ' (…)' group in %s", (_, messages) => {
    const withDetail = Object.values(messages.stack.itemLabels).filter((label) =>
      label.includes("("),
    );
    for (const label of withDetail) expect(label).toMatch(/^[^()]+ \([^()]+\)$/);
  });
});
