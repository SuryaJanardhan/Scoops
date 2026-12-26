export interface OsLesson {
  readonly id: 'what-is-an-os' | 'hardware-and-interrupts' | 'user-and-kernel-mode' | 'kernel-architectures'
  readonly title: string
  readonly group: 'OS Basics' | 'OS Architectures'
  readonly keywords: string
}
export const osLessons: readonly OsLesson[]
