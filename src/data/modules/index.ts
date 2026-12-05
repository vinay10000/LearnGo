import type { Lesson, Module } from "@/types/curriculum";
import { ALL_MODULE_META, ROADMAP_LEVELS } from "@/data/roadmap";
import { MODULE_01_LESSONS } from "./01-go-fundamentals";
import { MODULE_02_LESSONS } from "./02-operators";
import { MODULE_03_LESSONS } from "./03-control-flow-statements";
import { MODULE_04_LESSONS } from "./04-functions";
import { MODULE_05_LESSONS } from "./05-data-structures";
import { MODULE_06_LESSONS } from "./06-strings-and-runes";
import { MODULE_07_LESSONS } from "./07-pointers";
import { MODULE_08_LESSONS } from "./08-structs-and-methods";
import { MODULE_09_LESSONS } from "./09-oop-concepts";
import { MODULE_10_LESSONS } from "./10-interfaces";
import { MODULE_11_LESSONS } from "./11-error-handling";
import { MODULE_12_LESSONS } from "./12-packages-and-modules";
import { MODULE_13_LESSONS } from "./13-concurrency-in-go";
import { MODULE_14_LESSONS } from "./14-memory-management-and-gc";
import { MODULE_15_LESSONS } from "./15-file-handling";
import { MODULE_16_LESSONS } from "./16-json-xml-serialization";
import { MODULE_17_LESSONS } from "./17-standard-library";
import { MODULE_18_LESSONS } from "./18-dsa-using-go";
import { MODULE_19_LESSONS } from "./19-testing-and-debugging";
import { MODULE_20_LESSONS } from "./20-http-and-networking";
import { MODULE_21_LESSONS } from "./21-microservices-architecture";
import { MODULE_22_LESSONS } from "./22-grpc-development";
import { MODULE_23_LESSONS } from "./23-caching-and-messaging";
import { MODULE_24_LESSONS } from "./24-security";
import { MODULE_25_LESSONS } from "./25-go-performance-optimization";
import { MODULE_26_LESSONS } from "./26-devops-and-deployment";
import { MODULE_27_LESSONS } from "./27-advanced-go-concepts";
import { MODULE_28_LESSONS } from "./28-software-architecture-and-design-patterns";
import { MODULE_29_LESSONS } from "./29-packages-and-organization";
import { MODULE_30_LESSONS } from "./30-real-world-patterns";
import { MODULE_31_LESSONS } from "./31-go-language-deep-dives";
import { MODULE_32_LESSONS } from "./32-capstone-web-crawler";
import { MODULE_33_LESSONS } from "./33-build-a-url-shortener";
import { MODULE_34_LESSONS } from "./34-build-a-task-queue";
import { MODULE_35_LESSONS } from "./35-build-an-in-memory-cache";
import { MODULE_36_LESSONS } from "./36-build-a-log-aggregator";
import { MODULE_37_LESSONS } from "./37-build-a-billing-rest-api";
import { MODULE_38_LESSONS } from "./38-docker-for-go-developers";
import { MODULE_39_LESSONS } from "./39-cloud-patterns-for-go";
import { MODULE_40_LESSONS } from "./40-introduction-to-microservices";
import { MODULE_41_LESSONS } from "./41-kubernetes-for-go-developers";
import { MODULE_42_LESSONS } from "./42-take-your-billing-api-to-production";

const LESSONS_BY_MODULE: Record<string, Lesson[]> = {
  "01-go-fundamentals": MODULE_01_LESSONS,
  "02-operators": MODULE_02_LESSONS,
  "03-control-flow-statements": MODULE_03_LESSONS,
  "04-functions": MODULE_04_LESSONS,
  "05-data-structures": MODULE_05_LESSONS,
  "06-strings-and-runes": MODULE_06_LESSONS,
  "07-pointers": MODULE_07_LESSONS,
  "08-structs-and-methods": MODULE_08_LESSONS,
  "09-oop-concepts": MODULE_09_LESSONS,
  "10-interfaces": MODULE_10_LESSONS,
  "11-error-handling": MODULE_11_LESSONS,
  "12-packages-and-modules": MODULE_12_LESSONS,
  "13-concurrency-in-go": MODULE_13_LESSONS,
  "14-memory-management-and-gc": MODULE_14_LESSONS,
  "15-file-handling": MODULE_15_LESSONS,
  "16-json-xml-serialization": MODULE_16_LESSONS,
  "17-standard-library": MODULE_17_LESSONS,
  "18-dsa-using-go": MODULE_18_LESSONS,
  "19-testing-and-debugging": MODULE_19_LESSONS,
  "20-http-and-networking": MODULE_20_LESSONS,
  "21-microservices-architecture": MODULE_21_LESSONS,
  "22-grpc-development": MODULE_22_LESSONS,
  "23-caching-and-messaging": MODULE_23_LESSONS,
  "24-security": MODULE_24_LESSONS,
  "25-go-performance-optimization": MODULE_25_LESSONS,
  "26-devops-and-deployment": MODULE_26_LESSONS,
  "27-advanced-go-concepts": MODULE_27_LESSONS,
  "28-software-architecture-and-design-patterns": MODULE_28_LESSONS,
  "29-packages-and-organization": MODULE_29_LESSONS,
  "30-real-world-patterns": MODULE_30_LESSONS,
  "31-go-language-deep-dives": MODULE_31_LESSONS,
  "32-capstone-web-crawler": MODULE_32_LESSONS,
  "33-build-a-url-shortener": MODULE_33_LESSONS,
  "34-build-a-task-queue": MODULE_34_LESSONS,
  "35-build-an-in-memory-cache": MODULE_35_LESSONS,
  "36-build-a-log-aggregator": MODULE_36_LESSONS,
  "37-build-a-billing-rest-api": MODULE_37_LESSONS,
  "38-docker-for-go-developers": MODULE_38_LESSONS,
  "39-cloud-patterns-for-go": MODULE_39_LESSONS,
  "40-introduction-to-microservices": MODULE_40_LESSONS,
  "41-kubernetes-for-go-developers": MODULE_41_LESSONS,
  "42-take-your-billing-api-to-production": MODULE_42_LESSONS,
};

export const MODULES: Module[] = ALL_MODULE_META.map((meta) => ({
  ...meta,
  lessons: LESSONS_BY_MODULE[meta.id] ?? [],
}));

export function getModuleBySlug(slug: string): Module | undefined {
  return MODULES.find((m) => m.slug === slug);
}

export function getModuleById(id: string): Module | undefined {
  return MODULES.find((m) => m.id === id);
}

export function getLessonBySlug(
  moduleSlug: string,
  lessonSlug: string
): { mod: Module; lesson: Lesson; index: number } | undefined {
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return undefined;
  const index = mod.lessons.findIndex((l) => l.slug === lessonSlug);
  if (index === -1) return undefined;
  return { mod, lesson: mod.lessons[index], index };
}

export interface SearchableLesson {
  moduleSlug: string;
  moduleTitle: string;
  moduleNumber: string;
  lessonSlug: string;
  lessonTitle: string;
  lessonId: string;
}

export function getAllLessonsFlat(): SearchableLesson[] {
  const items: SearchableLesson[] = [];
  for (const mod of MODULES) {
    for (const lesson of mod.lessons) {
      items.push({
        moduleSlug: mod.slug,
        moduleTitle: mod.title,
        moduleNumber: mod.number,
        lessonSlug: lesson.slug,
        lessonTitle: lesson.title,
        lessonId: lesson.id,
      });
    }
  }
  return items;
}

export function getLevelModules(levelId: string): Module[] {
  const level = ROADMAP_LEVELS.find((l) => l.id === levelId);
  if (!level) return [];
  return level.moduleIds
    .map((id) => getModuleById(id))
    .filter((m): m is Module => Boolean(m));
}
