import {
  journeyChapterIds,
  type JourneyChapterId,
  type JourneyChapterStructure,
} from "@/types/journey";

export { journeyChapterIds };

export const journeyChapterStructure: Record<JourneyChapterId, JourneyChapterStructure> = {
  depart: {
    year: 2017,
    month: 4,
    skills: ["Angular", "Java / Spring", "MySQL", "CI/CD", "SCRUM"],
  },
  expansion: {
    year: 2019,
    month: 2,
    skills: ["HTML/SCSS", "JavaScript", "PHP / Symfony", "Docker", "Kanban"],
  },
  sencrop: {
    year: 2019,
    month: 10,
    skills: ["TypeScript", "React", "NestJS", "GraphQL", "Terraform", "Docker"],
  },
  leadership: {
    year: 2022,
    month: 9,
    skills: ["Management", "Design system", "Architecture"],
  },
};
