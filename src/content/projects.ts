import type { ProjectStructure } from "@/types/projects";

export const projects: ProjectStructure[] = [
  {
    id: "beercaps",
    name: "beercaps",
    url: "https://beercaps.flauercase.dev",
    screenshot: "/projects/beercaps.webp",
    tech: ["TanStack Start", "Supabase pgvector", "Gemini", "three.js"],
  },
  {
    id: "table-des-recettes",
    name: "La table des recettes",
    url: "https://table-des-recettes.flauercase.dev",
    screenshot: "/projects/table-des-recettes.webp",
    tech: ["TanStack Start", "Convex"],
  },
  {
    id: "prosed",
    name: "prosed",
    url: "https://prosed.flauercase.dev",
    screenshot: "/projects/prosed.webp",
    tech: ["TypeScript", "Rust", "Ollama"],
  },
];
