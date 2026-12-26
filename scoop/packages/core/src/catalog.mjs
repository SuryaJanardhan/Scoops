import { osLessons } from './os-lessons.mjs'
import { osGroups } from '../../../os/src/content.mjs'
import { cnGroups } from '../../../cn/src/content.mjs'
import { dbmsGroups } from '../../../dbms/src/content.mjs'
import { sqlGroups } from '../../../sql/src/content.mjs'
import { dsaGroups } from '../../../dsa/src/content.mjs'
import { dockerGroups } from '../../../docker/src/content.mjs'
import { k8sGroups } from '../../../kubernetes/src/content.mjs'

export const subjects = [
  { id: 'os', name: 'Operating Systems', summary: 'Processes, memory & the kernel', groups: [
    { topic: 'Foundations', title: 'OS Basics', lessons: osLessons.slice(0, 3) },
    { topic: 'Foundations', title: 'OS Architectures', lessons: osLessons.slice(3) },
    ...osGroups,
  ] },
  { id: 'cn', name: 'Computer Networks', summary: 'Packets, routing & protocols', groups: cnGroups },
  { id: 'dbms', name: 'Database Systems', summary: 'Indexes, transactions & recovery', groups: dbmsGroups },
  { id: 'sql', name: 'SQL', summary: 'Queries, joins & window functions', groups: sqlGroups },
  { id: 'dsa', name: 'Data Structures & Algorithms', summary: 'Graphs, trees & problem solving', groups: dsaGroups },
  { id: 'docker', name: 'Docker', summary: 'Containers, images, volumes & compose', groups: dockerGroups },
  { id: 'kubernetes', name: 'Kubernetes', summary: 'Pods, rollouts, services & scaling', groups: k8sGroups },
].map((subject) => ({
  ...subject,
  lessons: subject.groups.flatMap((group) => group.lessons.map((lesson) => ({
    ...lesson, group: group.title, topic: group.topic,
  }))),
}))

export function lessonHref(subject, id) {
  return id === subject.lessons[0].id ? `/${subject.id}/` : `/${subject.id}/${id}/`
}

export function currentLesson(subject, pathname, hash) {
  const path = pathname.split('/').filter(Boolean)[1]
  return subject.lessons.find(({ id }) => id === (path || (subject.id === 'os' && hash?.slice(1)))) ?? subject.lessons[0]
}
