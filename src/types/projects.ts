import type { Messages } from "use-intl";

export type ProjectId = keyof Messages["projects"]["items"];

export type ProjectStructure = {
  id: ProjectId;
  url: string;
  screenshot: string;
  tech: string[];
};
