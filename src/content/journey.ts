import {
  journeyChapterIds,
  type JourneyChapterId,
  type JourneyChapterStructure,
} from "@/types/journey";

export { journeyChapterIds };

export const journeyChapterStructure: Record<JourneyChapterId, JourneyChapterStructure> = {
  depart: {
    skills: ["Angular", "Java / Spring", "MySQL", "CI/CD", "SCRUM"],
  },
  expansion: {
    skills: ["HTML/SCSS", "JavaScript", "PHP / Symfony", "Docker", "Kanban"],
  },
  aujourdhui: {
    skills: ["TypeScript", "React", "NestJS", "GraphQL", "Terraform", "Docker"],
  },
};
