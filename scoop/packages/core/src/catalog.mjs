import { computerVisionGroups } from '../../../computer-vision/src/content.mjs'
import { deepLearningGroups } from '../../../deep-learning/src/content.mjs'
import { genaiGroups } from '../../../genai/src/content.mjs'
import { gitGroups } from '../../../git/src/content.mjs'
import { rabbitmqGroups } from '../../../rabbitmq/src/content.mjs'
import { redisGroups } from '../../../redis/src/content.mjs'
import { backendGroups } from '../../../backend/src/content.mjs'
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
  { id: 'backend', name: 'Backend', summary: 'Requests, identity & reliability', groups: backendGroups },
  { id: 'redis', name: 'Redis', summary: 'Caching, data structures & persistence', groups: redisGroups },
  { id: 'rabbitmq', name: 'RabbitMQ', summary: 'Routing, delivery & retries', groups: rabbitmqGroups },
  { id: 'git', name: 'Git', summary: 'Snapshots, branches & recovery', groups: gitGroups },
  { id: 'genai', name: 'Generative AI', summary: 'Transformers, retrieval & agents', groups: genaiGroups },
  { id: 'deep-learning', name: 'Deep Learning', summary: 'Neurons, gradients & convolution', groups: deepLearningGroups },
  { id: 'computer-vision', name: 'Computer Vision', summary: 'Pixels, filters & object detection', groups: computerVisionGroups },
].map((subject) => ({
  ...subject,
  lessons: subject.groups.flatMap((group) => group.lessons.map((lesson) => ({
    ...lesson, subjectId: subject.id, group: group.title, topic: group.topic,
  }))),
}))

export function lessonHref(subject, id) {
  return id === subject.lessons[0].id ? `/${subject.id}/` : `/${subject.id}/${id}/`
}

export function currentLesson(subject, pathname, hash) {
  const path = pathname.split('/').filter(Boolean)[1]
  return subject.lessons.find(({ id }) => id === (path || (subject.id === 'os' && hash?.slice(1)))) ?? subject.lessons[0]
}
