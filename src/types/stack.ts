export type StackFamilyKey =
  | "frontend"
  | "mobile"
  | "backend"
  | "data"
  | "infra"
  | "integrations"
  | "ai"
  | "methods";

export const stackFamilyOrder: readonly StackFamilyKey[] = [
  "frontend",
  "mobile",
  "backend",
  "data",
  "infra",
  "integrations",
  "ai",
  "methods",
] as const;
