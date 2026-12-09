import type { StackGraph } from "@/types/stack-graph";

export const stackGraph = {
  familyColors: [
    { family: "frontend", color: "oklch(76% 0.085 85)" },
    { family: "mobile", color: "oklch(76% 0.085 52)" },
    { family: "backend", color: "oklch(76% 0.085 245)" },
    { family: "data", color: "oklch(76% 0.085 205)" },
    { family: "infra", color: "oklch(76% 0.085 165)" },
    { family: "integrations", color: "oklch(76% 0.085 305)" },
    { family: "ai", color: "oklch(76% 0.085 22)" },
    { family: "methods", color: "oklch(76% 0.085 135)" },
  ],

  nodes: [
    // ── Frontend ──────────────────────────────────────────────────
    { id: "react", family: "frontend", level: "expert" },
    { id: "nextjs", family: "frontend", level: "advanced" },
    { id: "typescript", family: "frontend", level: "expert" },
    { id: "tanstack-start", family: "frontend", level: "advanced" },
    { id: "vite", family: "frontend", level: "advanced" },
    { id: "vitest", family: "frontend", level: "advanced" },
    { id: "tailwind", family: "frontend", level: "intermediate" },
    { id: "shadcn", family: "frontend", level: "basics" },
    { id: "angular", family: "frontend", level: "intermediate" },
    { id: "styled-components", family: "frontend", level: "advanced" },

    // ── Mobile & desktop ──────────────────────────────────────────
    { id: "capacitor", family: "mobile", level: "expert" },
    { id: "capacitor-plugin", family: "mobile", level: "intermediate" },
    { id: "bitrise", family: "mobile", level: "expert" },
    { id: "expo", family: "mobile", level: "intermediate" },
    { id: "tauri", family: "mobile", level: "intermediate" },
    { id: "swift", family: "mobile", level: "basics" },

    // ── Backend & API ─────────────────────────────────────────────
    { id: "nodejs", family: "backend", level: "expert" },
    { id: "nestjs", family: "backend", level: "expert" },
    { id: "express", family: "backend", level: "advanced" },
    { id: "graphql", family: "backend", level: "advanced" },
    { id: "convex", family: "backend", level: "advanced" },
    { id: "better-auth", family: "backend", level: "intermediate" },
    { id: "python", family: "backend", level: "intermediate" },
    { id: "kafka", family: "backend", level: "basics" },

    // ── Data ──────────────────────────────────────────────────────
    { id: "postgresql", family: "data", level: "advanced" },
    { id: "mysql", family: "data", level: "advanced" },
    { id: "drizzle", family: "data", level: "advanced" },
    { id: "prisma", family: "data", level: "basics" },
    { id: "supabase", family: "data", level: "intermediate" },

    // ── Infra / DevOps ────────────────────────────────────────────
    { id: "terraform", family: "infra", level: "intermediate" },
    { id: "docker", family: "infra", level: "advanced" },
    { id: "github-actions", family: "infra", level: "advanced" },
    { id: "aws", family: "infra", level: "advanced" },
    { id: "datadog", family: "infra", level: "advanced" },
    { id: "vercel", family: "infra", level: "advanced" },
    { id: "dokploy", family: "infra", level: "intermediate" },
    { id: "nix", family: "infra", level: "basics" },

    // ── Integrations SaaS ─────────────────────────────────────────
    { id: "hubspot", family: "integrations", level: "advanced" },
    { id: "chargebee", family: "integrations", level: "advanced" },
    { id: "mixpanel", family: "integrations", level: "expert" },
    { id: "intercom", family: "integrations", level: "advanced" },
    { id: "contentful", family: "integrations", level: "advanced" },

    // ── AI & agents ───────────────────────────────────────────────
    { id: "coding-agents", family: "ai", level: "expert" },
    { id: "agent-skills", family: "ai", level: "expert" },
    { id: "harness", family: "ai", level: "advanced" },
    { id: "multi-agent", family: "ai", level: "advanced" },
    { id: "agent-evals", family: "ai", level: "intermediate" },
    { id: "remote-dev", family: "ai", level: "advanced" },
    { id: "mcp", family: "ai", level: "advanced" },
    { id: "llm-apis", family: "ai", level: "intermediate" },
    { id: "modal", family: "ai", level: "intermediate" },

    // ── Méthodes & Architecture ──────────────────────────────────
    { id: "tdd", family: "methods", level: "advanced" },
    { id: "ddd", family: "methods", level: "advanced" },
    { id: "hexagonal", family: "methods", level: "expert" },
    { id: "cqrs", family: "methods", level: "intermediate" },
    { id: "clean-architecture", family: "methods", level: "expert" },
    { id: "microservices", family: "methods", level: "advanced" },
  ],

  edges: [
    // ── Frontend core ─────────────────────────────────────────────
    { source: "react", target: "nextjs" },
    { source: "react", target: "typescript" },
    { source: "nextjs", target: "typescript" },
    { source: "vite", target: "react" },
    { source: "tanstack-start", target: "react" },
    { source: "tanstack-start", target: "vite" },
    { source: "tanstack-start", target: "typescript" },
    { source: "vitest", target: "vite" },
    { source: "shadcn", target: "react" },
    { source: "shadcn", target: "tailwind" },
    { source: "angular", target: "typescript" },
    { source: "styled-components", target: "react" },

    // ── Backend core ──────────────────────────────────────────────
    { source: "nodejs", target: "nestjs" },
    { source: "nodejs", target: "express" },
    { source: "nestjs", target: "graphql" },
    { source: "express", target: "graphql" },
    { source: "nodejs", target: "typescript" },
    { source: "convex", target: "typescript" },
    { source: "better-auth", target: "convex" },

    // ── Data ──────────────────────────────────────────────────────
    { source: "postgresql", target: "prisma" },
    { source: "postgresql", target: "drizzle" },
    { source: "mysql", target: "prisma" },
    { source: "supabase", target: "postgresql" },
    { source: "nodejs", target: "kafka" },

    // ── Mobile & desktop ──────────────────────────────────────────
    { source: "capacitor", target: "react" },
    { source: "capacitor", target: "capacitor-plugin" },
    { source: "capacitor", target: "bitrise" },
    { source: "expo", target: "react" },
    { source: "tauri", target: "typescript" },
    { source: "swift", target: "capacitor-plugin" },
    { source: "swift", target: "expo" },

    // ── Infra ─────────────────────────────────────────────────────
    { source: "docker", target: "nestjs" },
    { source: "docker", target: "aws" },
    { source: "terraform", target: "aws" },
    { source: "github-actions", target: "docker" },
    { source: "github-actions", target: "aws" },
    { source: "nix", target: "docker" },
    { source: "vercel", target: "nextjs" },
    { source: "vercel", target: "tanstack-start" },
    { source: "dokploy", target: "docker" },

    // ── Cross-family ──────────────────────────────────────────────
    { source: "react", target: "nodejs" },
    { source: "nextjs", target: "nodejs" },
    { source: "nestjs", target: "postgresql" },
    { source: "nestjs", target: "kafka" },
    { source: "express", target: "postgresql" },
    { source: "datadog", target: "nestjs" },
    { source: "datadog", target: "aws" },
    { source: "tanstack-start", target: "convex" },
    { source: "expo", target: "convex" },

    // ── Integrations ──────────────────────────────────────────────
    { source: "hubspot", target: "nestjs" },
    { source: "chargebee", target: "nestjs" },
    { source: "contentful", target: "nextjs" },
    { source: "mixpanel", target: "react" },
    { source: "intercom", target: "react" },

    // ── AI & agents ───────────────────────────────────────────────
    { source: "coding-agents", target: "harness" },
    { source: "coding-agents", target: "agent-skills" },
    { source: "coding-agents", target: "multi-agent" },
    { source: "agent-skills", target: "agent-evals" },
    { source: "coding-agents", target: "mcp" },
    { source: "coding-agents", target: "remote-dev" },
    { source: "remote-dev", target: "dokploy" },
    { source: "remote-dev", target: "nix" },
    { source: "mcp", target: "typescript" },
    { source: "llm-apis", target: "modal" },
    { source: "llm-apis", target: "tauri" },
    { source: "python", target: "modal" },

    // ── Méthodes & Architecture ──────────────────────────────────
    { source: "tdd", target: "nestjs" },
    { source: "tdd", target: "vitest" },
    { source: "ddd", target: "nestjs" },
    { source: "hexagonal", target: "nestjs" },
    { source: "hexagonal", target: "ddd" },
    { source: "cqrs", target: "ddd" },
    { source: "cqrs", target: "nestjs" },
    { source: "clean-architecture", target: "hexagonal" },
    { source: "clean-architecture", target: "nestjs" },
    { source: "microservices", target: "nestjs" },
    { source: "microservices", target: "docker" },
    { source: "microservices", target: "kafka" },
  ],
  presets: {
    perso: [
      "typescript",
      "react",
      "tanstack-start",
      "vite",
      "convex",
      "better-auth",
      "vitest",
      "vercel",
      "dokploy",
      "nix",
      "expo",
      "coding-agents",
      "agent-skills",
      "harness",
      "multi-agent",
      "agent-evals",
      "remote-dev",
      "mcp",
      "llm-apis",
      "modal",
    ],
    pro: [
      "typescript",
      "react",
      "nextjs",
      "styled-components",
      "capacitor",
      "bitrise",
      "nodejs",
      "nestjs",
      "graphql",
      "postgresql",
      "drizzle",
      "docker",
      "aws",
      "datadog",
      "tdd",
      "ddd",
      "hexagonal",
      "coding-agents",
      "agent-skills",
      "harness",
      "multi-agent",
      "mcp",
    ],
  },
} as const satisfies StackGraph;

// Dev-only validation — catches orphan references at build time
if (import.meta.env.DEV) {
  const nodeIds = new Set(stackGraph.nodes.map((n) => n.id));
  for (const edge of stackGraph.edges) {
    if (!nodeIds.has(edge.source))
      throw new Error(`[stack-graph] Unknown edge source: ${edge.source}`);
    if (!nodeIds.has(edge.target))
      throw new Error(`[stack-graph] Unknown edge target: ${edge.target}`);
  }
  for (const id of Object.values(stackGraph.presets).flat()) {
    if (!nodeIds.has(id)) throw new Error(`[stack-graph] Unknown preset id: ${id}`);
  }
}
