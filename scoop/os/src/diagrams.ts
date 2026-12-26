import type { Diagram } from '@scoops/core/diagram'

const readNodes = [
  { name: 'Photo App', color: 'ochre' },
  { name: 'Page Cache', color: 'terracotta' },
  { name: 'SSD', color: 'sage' },
] as const

const request = {
  state: 'request', title: 'The App Calls read(fd, buf, 4096)',
  detail: 'The photo is already open. The kernel looks for the requested bytes in RAM.',
  active: 1,
}

export const fileRead = {
  kind: 'layers',
  title: 'Reading a 4 KiB Chunk of photo.jpg',
  caption: 'The four tiles represent groups of bytes. The cache starts empty, fills from storage, and supplies the app buffer. The app can decode the photo once it has the remaining bytes.',
  nodes: readNodes,
  phases: [
    { ...request, end: 0.24, readings: ['Buffer empty', 'Cache miss', 'Idle'] },
    { state: 'device-read', title: 'Cache Miss: the Kernel Starts I/O', detail: 'The requesting thread sleeps while the SSD reads the data.', end: 0.51, active: 2, readings: ['Waiting for I/O', 'Cache page empty', 'Reading photo.jpg'] },
    { state: 'cache-filled', title: 'The Device Completes the Read', detail: 'The bytes are in the page cache. Completion makes the waiting thread eligible to run.', end: 0.75, active: 1, readings: ['Runnable', '4 KiB in RAM', 'Read complete'] },
    { state: 'cold-copy', title: 'read Returns 4096', detail: 'The kernel copies the cached bytes into the app’s buffer.', end: 1, active: 0, readings: ['Buffer has 4 KiB', '4 KiB retained', 'Idle'] },
  ],
} satisfies Diagram

export const cachedFileRead = {
  kind: 'layers',
  title: 'Reading the Same 4 KiB From Cache',
  caption: 'The page cache already holds the requested bytes. The SSD remains idle while the kernel copies the data into the app buffer.',
  nodes: readNodes,
  phases: [
    { ...request, state: 'warm-request', end: 0.47, readings: ['Buffer empty', 'Cache hit: 4 KiB', 'Idle'] },
    { state: 'warm-copy', title: 'read Returns 4096 Without Disk I/O', detail: 'The kernel copies the existing cached bytes into the app’s buffer.', end: 1, active: 0, readings: ['Buffer has 4 KiB', '4 KiB retained', 'Idle throughout'] },
  ],
} satisfies Diagram

export const interrupt = {
  kind: 'interrupt',
  title: 'An SSD Completion Interrupt',
  caption: 'The SSD sets a completion flag. The controller holds the IRQ pending. The CPU switches from application instructions to the interrupt handler, clears the event, and resumes application code in this example.',
  nodes: [
    { name: 'SSD', color: 'sage' },
    { name: 'IRQ Controller', color: 'ochre' },
    { name: 'CPU Core', color: 'terracotta' },
  ],
  phases: [
    { state: 'io-running', title: 'The SSD Reads While the Core Runs an App', detail: 'The SSD controller and the CPU do work independently.', end: 0.2, active: 0, readings: ['Read in progress', 'No IRQ pending', 'Running app code'] },
    { state: 'irq-pending', title: 'The Controller Records a Pending IRQ', detail: 'The SSD reports completion while the CPU finishes an application instruction.', end: 0.44, active: 1, readings: ['Completion raised', 'IRQ pending', 'Running app code'] },
    { state: 'irq-handler', title: 'The Core Runs the IRQ Handler', detail: 'The CPU enters kernel code. The handler records I/O completion and acknowledges the event.', end: 0.75, active: 2, readings: ['Completing request', 'IRQ in service', 'Running IRQ handler'] },
    { state: 'irq-cleared', title: 'The IRQ Clears and the App Resumes', detail: 'This core resumes the interrupted app. The thread waiting for the read can now be scheduled.', end: 1, active: 2, readings: ['Complete', 'No IRQ pending', 'App code resumed'] },
  ],
} satisfies Diagram

export const rings = {
  kind: 'rings',
  title: 'read(3, buf, 4096) on x86-64 Linux',
  caption: 'The display shows one CPU. On SYSCALL it switches from Ring 3 to Ring 0 and runs the kernel handler. The app observes the return value once user code resumes.',
  nodes: [
    { name: 'Ring 3 · User', color: 'sage' },
    { name: 'Ring 0 · Kernel', color: 'terracotta' },
  ],
  phases: [
    { state: 'user-code', title: 'User Mode: Prepare the Read', detail: 'The app supplies a file descriptor, buffer, and byte count before executing SYSCALL.', end: 0.24, active: 0, readings: ['CPU running app code', 'RAX = 0 (read)'] },
    { state: 'kernel-entry', title: 'SYSCALL Enters Ring 0', detail: 'The CPU loads the kernel entry address. Kernel code saves the state needed to return.', end: 0.46, active: 1, readings: ['App execution suspended', 'CPU running entry code'] },
    { state: 'kernel-result', title: 'The Kernel Services the Read', detail: 'The handler checks the descriptor and buffer, copies cached bytes, and sets the return value.', end: 0.76, active: 1, readings: ['App buffer receives bytes', 'RAX = 4096'] },
    { state: 'user-return', title: 'Application Code Resumes in Ring 3', detail: 'The app can use the 4096 bytes. Its next instruction runs with user privileges.', end: 1, active: 0, readings: ['CPU running app code', 'RAX = 4096 (returned)'] },
  ],
} satisfies Diagram
