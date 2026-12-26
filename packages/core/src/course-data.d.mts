export interface Question {
  readonly title: string
  readonly options: readonly string[]
  readonly answer: number
  readonly reason: string
  readonly interview?: boolean
}
export interface Example {
  readonly mode: 'trace' | 'table'
  readonly caption: string
  readonly columns: readonly string[]
  readonly rows: readonly (readonly string[])[]
}
export interface Reading {
  readonly id: string
  readonly title: string
  readonly paragraphs: readonly [string, string, string, string]
  readonly sections: readonly { readonly title: string; readonly text: string }[]
  readonly example: Example
}
export interface Group {
  readonly topic: string
  readonly title: string
  readonly questions: readonly Question[]
  readonly practice: readonly (readonly string[])[]
  readonly lessons: readonly Reading[]
}
export function readCourse(text: string): readonly Group[]
