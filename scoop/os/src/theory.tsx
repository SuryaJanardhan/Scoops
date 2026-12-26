import type { ReactNode } from 'react'
import type { Diagram } from '@scoops/core/diagram'
import type { OsLesson } from '@scoops/core/os-lessons.mjs'
import { fileRead, interrupt, rings } from './diagrams'

interface LessonTheory {
  intro: string
  diagram?: Diagram
  story: { title: string; text: string }
  definition: { term: string; text: string }
  sections: readonly { title: string; body: ReactNode }[]
  table: { label: string; columns: readonly string[]; rows: readonly (readonly string[])[] }
  takeaway: string
}

export const theory: Record<OsLesson['id'], LessonTheory> = {
  'what-is-an-os': {
    intro: 'Open a photo and follow the request through the software that manages the machine.',
    diagram: fileRead,
    story: {
      title: 'You Open a Photo',
      text: 'The photo app understands image formats. It leaves storage permissions, cached data, and the device itself to the kernel. The scene follows a read where the file is already open and the bytes still need to come from storage.',
    },
    definition: {
      term: 'Operating System',
      text: 'System software that manages hardware resources and provides services to applications. Its privileged core is the kernel. System services and utilities can also run in user space.',
    },
    sections: [
      { title: 'From Click to Bytes', body: <ol>
        <li>The app opens the file. The OS resolves the path, checks the requested access, and returns a <strong>file descriptor</strong> the app can use for later requests.</li>
        <li>The app calls <code>read</code> with that descriptor, a buffer, and a byte count. The kernel checks the request and looks for the data in its cache.</li>
        <li>On a cache miss, the kernel can ask a storage driver to start I/O. The waiting thread can sleep, leaving the CPU available for other work. After completion, the thread becomes eligible to run and the app receives the bytes.</li>
        <li>The app decodes the bytes as an image. A cache hit can skip the device trip entirely.</li>
      </ol> },
      { title: 'What the OS Gives Each Program', body: <p>Several programs can use one machine because the OS presents interfaces through which it can share resources. A running program gets CPU time, an address space, and access to files or devices it has permission to use. The OS keeps the bookkeeping needed to enforce those boundaries as programs start, wait, and exit.</p> },
    ],
    table: {
      label: 'How the OS Manages Shared Resources',
      columns: ['Resource', 'What the OS Manages', 'What the Program Uses'],
      rows: [
        ['CPU', 'Which runnable thread gets a core', 'Threads that can make progress over time'],
        ['Memory', 'Address mappings and access permissions', 'A virtual address space'],
        ['Storage', 'Where file data lives and who can open it', 'Files, directories, and descriptors'],
      ],
    },
    takeaway: 'The kernel coordinates and protects shared resources. The application decides what to do with the result.',
  },
  'hardware-and-interrupts': {
    intro: 'Trace a storage completion through an interrupt controller and see how the CPU can work while a device is busy.',
    diagram: interrupt,
    story: {
      title: 'Storage Is Busy. The CPU Can Keep Working.',
      text: 'Reading a drive can take far longer than an instruction. The kernel submits the request, then the scheduler can give the core to another runnable thread. When the device finishes, it signals an interrupt so the kernel can handle the event.',
    },
    definition: {
      term: 'Hardware Interrupt',
      text: 'An asynchronous event from hardware that causes a CPU core to transfer control to an interrupt handler when the interrupt is deliverable. An interrupt controller helps route and prioritize such events.',
    },
    sections: [
      { title: 'What the Hardware Does', body: <p>A CPU core executes instructions. RAM holds code and data the CPU can access. A device controller handles work for hardware such as storage or a network adapter. With direct memory access (DMA), a controller can move data to or from designated memory buffers after the driver sets up the operation. The interrupt in this scene carries the completion signal. The data is already available in the buffer.</p> },
      { title: 'What the Kernel Does', body: <p>On interrupt entry, the processor and kernel preserve enough execution state to resume work later. A handler identifies the event and acknowledges it as required. It may record completion, wake a waiting thread, or defer longer work. Waking a thread makes it runnable. The scheduler decides when it gets a CPU core.</p> },
      { title: 'Polling, Interrupts & the Timer', body: <p>Polling checks for work at repeated intervals. It can be sensible when events arrive frequently and the CPU already has a reason to stay active. Interrupts let the CPU do other work between events. A timer can also interrupt a core after a configured interval so the kernel gets a chance to reconsider which thread is running.</p> },
    ],
    table: {
      label: 'Three Ways the CPU Can Enter the Kernel',
      columns: ['Event', 'Triggered By', 'Example'],
      rows: [
        ['Hardware interrupt', 'A device or timer, asynchronously', 'A storage device reports that a read finished'],
        ['Exception', 'The instruction currently executing', 'A virtual memory access triggers a page fault'],
        ['System call', 'A deliberate instruction in a program', 'An app requests bytes from a file'],
      ],
    },
    takeaway: 'An interrupt tells the kernel that something happened. The handler and scheduler decide what to do next.',
  },
  'user-and-kernel-mode': {
    intro: 'Follow an x86 system call from Ring 3 into Ring 0 and back on the same CPU core.',
    diagram: rings,
    story: {
      title: 'An App Needs a Privileged Service',
      text: 'Imagine two apps sharing a machine. If either could rewrite memory mappings or send arbitrary commands to devices, it could disrupt the other. The CPU restricts those operations. An app can still request a service through an entry point that the kernel configures.',
    },
    definition: {
      term: 'System Call',
      text: 'A controlled entry from application code into the kernel to request an OS service. The CPU changes privilege at entry. The kernel decides whether to carry out the requested operation.',
    },
    sections: [
      { title: 'Reading the Privilege Rings', body: <p>The drawing shows x86 privilege levels. Ring 0 is the most privileged and Ring 3 the least privileged. In the common two-level setup shown here, apps execute at Ring 3 and the kernel at Ring 0. Rings 1 and 2 are present in the x86 model and unused in this example. Other processor families name their privilege levels differently.</p> },
      { title: 'What Changes at the Boundary', body: <ol>
        <li>A library wrapper or the app supplies a system call number and arguments according to the OS calling convention.</li>
        <li>A dedicated instruction transfers control to a kernel entry point. The kernel saves the execution state it needs to resume the app.</li>
        <li>The kernel checks arguments, user memory, and permissions as appropriate. If the request can run, it performs the work or arranges for it to finish later.</li>
        <li>When the calling thread returns to user mode, it can inspect the result or error. If it had to wait for I/O, the scheduler may have run other threads in the meantime.</li>
      </ol> },
      { title: 'Mode Switch & Context Switch', body: <p>A mode switch changes the CPU’s privilege level. A context switch changes which thread is running on the core. A quick system call can enter and leave the kernel in the same thread. A blocking read can involve both operations because the scheduler may switch to a different thread while the reader waits.</p> },
    ],
    table: {
      label: 'User and Kernel Mode Compared',
      columns: ['Mode', 'Typical Code', 'Privileged Operations'],
      rows: [
        ['User mode', 'Apps, libraries, user-space services', 'Requests kernel services through controlled entry points'],
        ['Kernel mode', 'Kernel handlers, scheduler, many drivers', 'Can configure protected CPU and device state'],
      ],
    },
    takeaway: 'The hardware controls where privileged execution begins. The kernel controls what the request can do.',
  },
  'kernel-architectures': {
    intro: 'Compare three ways an operating system can place its file services and drivers across the privilege boundary.',
    story: {
      title: 'Where Should the File Service Run?',
      text: 'The app wants the same bytes in each design. The route changes depending on where the OS puts the file service and driver. Moving a service to user space can give it its own failure boundary. It can also add communication and coordination along the read path.',
    },
    definition: {
      term: 'Kernel Architecture',
      text: 'The organization of an operating system’s privileged code and user-space services, including how components request work from one another.',
    },
    sections: [
      { title: 'Monolithic Kernel', body: <p>Core services such as filesystem code and many drivers run in kernel space. They can call one another directly. Loadable modules can still be added and removed at runtime while running with kernel privileges. A fault in privileged code can affect the whole system.</p> },
      { title: 'Microkernel', body: <p>A small privileged core provides fundamental mechanisms such as scheduling, address spaces, and interprocess communication. Dedicated user-space servers can implement file or device services. The OS may isolate or restart a failed service if its design supports recovery. Calls across those boundaries depend on messaging and scheduling.</p> },
      { title: 'Hybrid Kernel', body: <p>A hybrid design uses ideas from both approaches and keeps selected services in privileged space. The exact split varies by system, so draw the real boundary before drawing conclusions about isolation or speed. Ask which components communicate across it, how often they do so, and what happens when one fails.</p> },
    ],
    table: {
      label: 'Kernel Architecture Trade-Offs',
      columns: ['Design', 'Typical Service Placement', 'Trade-Off to Inspect'],
      rows: [
        ['Monolithic', 'Core services and many drivers in kernel space', 'Direct calls and a larger privileged failure domain'],
        ['Microkernel', 'Small core with more services in user space', 'More isolation boundaries and more messaging'],
        ['Hybrid', 'Selected services in kernel space alongside user-space services', 'Depends on which boundaries the design actually draws'],
      ],
    },
    takeaway: 'Follow a real request across privilege and process boundaries to understand a design’s trade-offs.',
  },
}
