export type LessonTestType =
  | "stdout_contains"
  | "stdout_exact"
  | "stdout_regex"
  | "code_contains";

export interface LessonTest {
  id: string;
  description: string;
  type: LessonTestType;
  expected: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  explanationMarkdown: string;
  exercise: string;
  hints: string[];
  keyTakeaway: string;
  starterCode: string;
  solutionCode: string;
  tests: LessonTest[];
}

export interface Module {
  id: string;
  number: string;
  title: string;
  slug: string;
  levelId: string;
  description: string;
  plannedLessonCount: number;
  group?: string;
  lessons: Lesson[];
}

export interface Level {
  id: string;
  numeral: string;
  category: string;
  title: string;
  summary: string;
  moduleIds: string[];
}

export interface SideTrack {
  id: string;
  title: string;
  description: string;
  badge: string;
  href: string;
  icon: "vscode" | "terminal" | "container";
}
