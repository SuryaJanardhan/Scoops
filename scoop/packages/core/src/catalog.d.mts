import type { Group, Reading } from './course-data.mjs'
export type SubjectId = 'os' | 'cn' | 'dbms' | 'sql' | 'dsa' | 'docker' | 'kubernetes' | 'backend' | 'redis' | 'rabbitmq' | 'git' | 'genai' | 'deep-learning' | 'computer-vision'
export interface Lesson extends Partial<Reading> {
  readonly id: string
  readonly title: string
  readonly subjectId: SubjectId
  readonly group: string
  readonly topic: string
  readonly keywords?: string
}
export interface Subject {
  readonly id: SubjectId
  readonly name: string
  readonly summary: string
  readonly groups: readonly (Pick<Group, 'topic' | 'title'> & Partial<Pick<Group, 'questions' | 'practice'>> & { readonly lessons: readonly Pick<Reading, 'id' | 'title'>[] })[]
  readonly lessons: readonly Lesson[]
}
export const subjects: readonly Subject[]
export function lessonHref(subject: Subject, id: string): string
export function currentLesson(subject: Subject, pathname: string, hash?: string): Lesson
