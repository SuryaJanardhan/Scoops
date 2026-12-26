// Course text has topic, group, and lesson headings. Each lesson has four
// paragraphs and a table or trace. Group questions and practice follow ##.
export function readCourse(text) {
  const groups = []
  let topic, group, lesson, example
  for (const raw of text.trim().split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('# ')) {
      topic = line.slice(2)
    } else if (line.startsWith('## ')) {
      group = { topic, title: line.slice(3), questions: [], practice: [], lessons: [] }
      groups.push(group)
      lesson = undefined
      example = undefined
    } else if (line.startsWith('### ')) {
      const [id, title] = fields(line.slice(4))
      lesson = { id, title, paragraphs: [], sections: [], example: undefined }
      group.lessons.push(lesson)
      example = undefined
    } else if (line.startsWith('? ')) {
      const [title, correct, wrong1, wrong2, reason] = fields(line.slice(2))
      const options = [correct, wrong1, wrong2]
      const answer = (groups.length + group.questions.length) % options.length
      options.splice(0, 1)
      options.splice(answer, 0, correct)
      group.questions.push({ title, options, answer, reason, interview: group.questions.length === 2 })
    } else if (line.startsWith('+ ')) {
      group.practice.push(fields(line.slice(2)))
    } else if (line.startsWith('! ')) {
      const [title, text] = fields(line.slice(2))
      lesson.sections.push({ title, text })
    } else if (line.startsWith('@ ')) {
      const [mode, caption, ...columns] = fields(line.slice(2))
      example = { mode, caption, columns, rows: [] }
      lesson.example = example
    } else if (example) {
      example.rows.push(fields(line))
    } else {
      lesson.paragraphs.push(line)
    }
  }
  for (const group of groups) {
    if (!group.topic || !group.lessons.length || group.questions.length !== 3) throw new Error(`Incomplete group: ${group.title}`)
    if (group.questions.some(({ title, options, reason }) => !title || !reason || options.some((option) => !option) || new Set(options).size !== 3)) {
      throw new Error(`Incomplete question: ${group.title}`)
    }
    for (const lesson of group.lessons) {
      const { id, title, paragraphs, example } = lesson
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || !title || paragraphs.length !== 4 ||
          lesson.sections.some(({ title, text }) => !title || !text) || !example || !['trace', 'table'].includes(example.mode) || !example.caption ||
          example.columns.length < 2 || example.rows.length < 2 ||
          example.rows.some((row) => row.length !== example.columns.length || row.some((value) => !value))) {
        throw new Error(`Incomplete lesson: ${lesson.title ?? lesson.id}`)
      }
    }
  }
  return groups
}

function fields(line) {
  return line.split(' | ').map((part) => part.trim())
}
