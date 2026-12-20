import { MODULE_1, MODULE_1_LESSONS } from './module1';
import { MODULE_2, MODULE_2_LESSONS } from './module2';
import { MODULE_3, MODULE_3_LESSONS } from './module3';
import { MODULE_4, MODULE_4_LESSONS } from './module4';
import type { LessonDef, ModuleDef } from '../types';

export const MODULES: ModuleDef[] = [MODULE_1, MODULE_2, MODULE_3, MODULE_4];

export const LESSONS: LessonDef[] = [
  ...MODULE_1_LESSONS,
  ...MODULE_2_LESSONS,
  ...MODULE_3_LESSONS,
  ...MODULE_4_LESSONS,
];

export function getLessonById(id: string): LessonDef | undefined {
  return LESSONS.find((l) => l.id === id);
}

export function getModuleById(id: string): ModuleDef | undefined {
  return MODULES.find((m) => m.id === id);
}
