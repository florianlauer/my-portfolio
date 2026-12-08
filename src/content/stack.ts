import type { StackGroupStructure } from "@/types/stack";

export { stackFamilyOrder, type StackFamilyKey } from "@/types/stack";

export const stackGroupStructure: StackGroupStructure[] = [
  {
    family: "frontend",
    itemIds: [
      "react",
      "typescript",
      "tanstack-start",
      "nextjs",
      "vite",
      "vitest",
      "tailwind",
      "shadcn",
      "angular",
      "styled-components",
    ],
  },
  {
    family: "mobile",
    itemIds: ["capacitor", "capacitor-plugin", "bitrise", "expo", "tauri", "swift"],
  },
  {
    family: "backend",
    itemIds: ["nestjs", "nodejs", "convex", "graphql", "express", "better-auth", "python", "kafka"],
  },
  {
    family: "data",
    itemIds: ["postgresql", "mysql", "drizzle", "supabase", "prisma"],
  },
  {
    family: "infra",
    itemIds: [
      "terraform",
      "docker",
      "github-actions",
      "aws",
      "vercel",
      "dokploy",
      "datadog",
      "nix",
    ],
  },
  {
    family: "integrations",
    itemIds: ["hubspot", "chargebee", "mixpanel", "intercom", "contentful"],
  },
  {
    family: "ai",
    itemIds: [
      "coding-agents",
      "agent-skills",
      "harness",
      "multi-agent",
      "mcp",
      "remote-dev",
      "agent-evals",
      "llm-apis",
      "modal",
    ],
  },
  {
    family: "methods",
    itemIds: ["ddd", "hexagonal", "tdd", "cqrs", "clean-architecture", "microservices"],
  },
];
