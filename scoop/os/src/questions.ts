import type { Question } from '@scoops/core/course-data.mjs'

export const basicsQuestions: readonly Question[] = [
  {
    title: 'The file bytes are already in the OS cache. Which part can the kernel skip?',
    options: ['Checking the file descriptor', 'Sending a read command to the storage device', 'Returning the result to the app'],
    answer: 1,
    reason: 'The kernel can serve the bytes from memory on a cache hit.',
  },
  {
    title: 'What does a device interrupt signal after a read?',
    options: ['The photo has been decoded', 'The waiting app has seized the CPU', 'The device has an event for the kernel to handle'],
    answer: 2,
    reason: 'The handler sees the completion event and can make the waiting thread runnable.',
  },
  {
    title: 'Can a system call switch to kernel mode without a context switch?',
    options: ['Yes, the same thread can enter and leave the kernel', 'No, privilege always belongs to a different thread', 'Only if a device raises an interrupt first'],
    answer: 0,
    reason: 'CPU privilege and the identity of the running thread are independent.',
    interview: true,
  },
]

export const architectureQuestions: readonly Question[] = [
  {
    title: 'Where does a loadable driver run in a typical monolithic kernel?',
    options: ['In the calling app', 'In kernel space', 'In a separate user-space server'],
    answer: 1,
    reason: 'Loading a module dynamically leaves its privileged placement unchanged.',
  },
  {
    title: 'How can separate user-space services exchange requests in a microkernel design?',
    options: ['Through interprocess communication', 'By assuming a common address space', 'By making user code privileged'],
    answer: 0,
    reason: 'IPC lets services communicate across process boundaries.',
  },
  {
    title: 'Why might a hybrid design keep a frequently used service in kernel space?',
    options: ['To guarantee that the service can never crash', 'To remove the need for permission checks', 'To reduce crossings on a frequent request path'],
    answer: 2,
    reason: 'Keeping related services on the same side can avoid some message and scheduling costs.',
    interview: true,
  },
]
