import type { ReactNode } from 'react'
import type { Diagram } from '@scoops/core/diagram'
import type { OsLesson } from '@scoops/core/os-lessons.mjs'
import { fileRead, interrupt, rings } from './diagrams'
import {
  BoundaryCrossingsSvg,
  InterruptTimelineSvg,
  ModeVsContextDiagram,
  ReadJourneyDiagram,
  ResourceSlicesDiagram,
} from './foundation-visuals'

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
    intro: 'Every time you double-click a photo, press play on a song, or open a browser tab, dozens of programs compete for the exact same CPU, memory, and storage. Here is the software referee that makes all of it feel effortless.',
    diagram: fileRead,
    definition: {
      term: 'Operating System',
      text: 'An operating system (OS) manages the computer’s hardware for all running programs. It shares processor time, separates each program’s memory, and checks access to files. The kernel is the part of the OS that runs with special permission to control hardware.',
    },
    story: {
      title: 'The Problem: Why Can’t Your Photo App Just Grab the SSD?',
      text: 'You open a trip photo while music plays and your browser holds 15 tabs. Your photo app knows how to turn file bytes into colors on screen, but it cannot know who else is using the SSD right now, which folders your account may read, or which RAM addresses belong to your browser. Letting every app poke hardware directly would corrupt files and crash neighbors. So the OS puts one gatekeeper in charge: the kernel. To keep repeated reads fast, the kernel also keeps recently read file chunks inside RAM in a shortcut called the page cache. Cold means the bytes are absent from RAM (must read the SSD). Warm means a copy is already in RAM (SSD stays idle).',
    },
    sections: [
      {
        title: 'From Double-Click to Pixels on Screen',
        body: <>
          <p>Even reading a single 4&nbsp;KiB chunk of a photo is a clean four-step conversation between your app and the kernel:</p>
          <ReadJourneyDiagram />
          <ol>
            <li><strong>Ask to open the file:</strong> Your app calls <code>open("trip.jpg")</code>. The kernel checks that the file exists and that you actually have permission to read it. If yes, it hands back a small ticket number called a <strong>file descriptor</strong> (say, <code>3</code>), just a short label so future calls don’t have to re-check the full file path every time.</li>
            <li><strong>Ask for bytes:</strong> The app calls <code>read(3, buf, 4096)</code>, meaning “give me 4,096 bytes from ticket 3 and place them in my memory buffer.”</li>
            <li><strong>Check the RAM cache first:</strong> If those bytes are already in RAM (a <em>warm</em> cache hit), the kernel copies them right into the app’s buffer and returns almost instantly. If not (a <em>cold</em> cache miss), the kernel asks the SSD driver to fetch the block from storage. While the slow SSD works, the kernel puts your photo thread to sleep so the CPU can keep playing music or scrolling Chrome instead of staring at a blank wall.</li>
            <li><strong>Decode and display:</strong> Once the SSD finishes, the bytes sit in RAM, the photo app wakes up, receives the 4,096 bytes, and turns them into visible colors.</li>
          </ol>
        </>,
      },
      {
        title: 'What the OS Gives Each Program',
        body: <>
          <p>A single laptop only has one set of physical hardware, yet every running app feels like it owns the whole computer. That illusion is built by dividing each shared resource cleanly behind the scenes:</p>
          <ResourceSlicesDiagram />
          <p>Without this referee, one infinite loop would freeze your entire laptop, one typo in a pointer would corrupt another app’s memory, and any downloaded program could read every file on your drive.</p>
        </>,
      },
    ],
    table: {
      label: 'How the OS Manages Shared Resources',
      columns: ['Resource', 'What the OS Manages Behind the Scenes', 'What Your Program Sees'],
      rows: [
        ['CPU', 'Gives tiny turns (time slices) to every ready thread', 'Smooth progress alongside other apps'],
        ['Memory (RAM)', 'Private page mappings & permission checks', 'Its own clean virtual address space'],
        ['Storage (SSD)', 'Where bytes live, caching, and who may read them', 'Simple files, folders & ticket numbers (fds)'],
      ],
    },
    takeaway: 'Your app decides what the data means (pixels, songs, web pages). The OS kernel decides who gets hardware, when, and safely.',
  },
  'hardware-and-interrupts': {
    intro: 'SSDs and networks are thousands of times slower than a CPU. So why doesn’t your whole computer freeze every time a file loads?',
    diagram: interrupt,
    definition: {
      term: 'The Basic Idea: What Is a Hardware Interrupt?',
      text: 'A hardware interrupt is a doorbell tap from a physical device (like an SSD, keyboard, or timer) telling the CPU, “Hey, something just finished or happened, handle it now.” Instead of wasting billions of CPU cycles checking “are you done yet?”, the CPU works on other programs until the device rings the bell.',
    },
    story: {
      title: 'The Problem: Waiting Without Wasting the Whole CPU',
      text: 'You order coffee at a busy hostel canteen. You do not stand frozen at the counter staring at the kettle for three minutes while ignoring every message on your phone. You take a token, sit down, and reply to friends. When the coffee is ready, the counter rings a bell, you pause for two seconds to grab your cup, and return to your chat. Here the SSD is the kettle, the CPU core is you, and the interrupt is the bell. Once the driver tells the SSD which RAM address should hold the bytes (using DMA, Direct Memory Access, so storage writes straight into RAM without bothering the CPU for each byte), the CPU runs Music or your browser freely until the completion interrupt fires.',
    },
    sections: [
      {
        title: 'Watch the CPU While the SSD Copies Data',
        body: <>
          <p>Look how little time the CPU actually spends waiting on the slow storage drive:</p>
          <InterruptTimelineSvg />
          <p>Notice the subtle handoff at the end: the interrupt handler does <em>not</em> blindly force the photo app back onto the CPU immediately. It simply marks the photo thread as <strong>Ready</strong> (no longer blocked) and quickly clears the doorbell. Then the OS scheduler picks whichever ready thread deserves the CPU next.</p>
        </>,
      },
      {
        title: 'Why We Keep a Timer Interrupt Too',
        body: <p>What if one stubborn app runs a pure math loop forever and never touches the disk or network? No device interrupt would ever fire for it! That’s why every computer includes a hardware timer that quietly rings the CPU doorbell every few milliseconds, forcing control back into the kernel so the scheduler can say, “Time’s up, let another app have a turn.” Meanwhile, checking a device over and over in a tight loop (called <strong>polling</strong>) only makes sense when events arrive so rapidly that ringing the doorbell each time would actually cost more than peeking.</p>,
      },
    ],
    table: {
      label: 'Three Ways Control Enters the Kernel',
      columns: ['Trigger', 'Who Rings It', 'Real Example'],
      rows: [
        ['Hardware interrupt', 'External device or timer (unpredictable timing)', 'SSD finishes reading 4 KiB into RAM'],
        ['Exception / Fault', 'The currently running CPU instruction itself', 'Code touches a memory page not yet in RAM'],
        ['System call', 'The app asking politely on purpose', 'Photo app calls read() for file bytes'],
      ],
    },
    takeaway: 'DMA moves the bulk data quietly in the background; the interrupt simply rings the bell when it’s done so the CPU stays productive.',
  },
  'user-and-kernel-mode': {
    intro: 'If every app ran with total control over the hardware, one bug (or one malicious script) could wipe your disk or steal your passwords. Here is the hardware wall that stops it.',
    diagram: rings,
    definition: {
      term: 'The Basic Idea: User Mode, Kernel Mode & System Calls',
      text: 'Modern CPUs run code at different trust levels. User mode (Ring 3 on x86) is the restricted playground where normal apps run, they cannot touch hardware or another app’s RAM directly. Kernel mode (Ring 0) has full hardware power. A system call is the single guarded doorway that lets an app ask the kernel to do something risky on its behalf.',
    },
    story: {
      title: 'The Problem: Giving Apps Power Without Giving Away the Keys',
      text: 'At a bank teller counter, you (a User Mode app) need cash from the vault (the SSD). You cannot walk behind the glass and grab bills yourself. Instead, you hand a signed withdrawal slip through the slot: that is a system call carrying the request number in register RAX (0 for read on x86-64 Linux). The exact same thread steps briefly into the teller role inside the kernel (Ring 0), validates descriptor 3 and the buffer, copies the 4,096 bytes, writes the return count into RAX, and steps back out to User Mode (Ring 3). Even a buggy app can only touch what its slip allows.',
    },
    sections: [
      {
        title: 'Why Are There Only Two Active Rings When x86 Draws Four?',
        body: <p>Classic x86 chips defined Rings 0, 1, 2, and 3, like four concentric castle walls. In practice, almost every modern OS (Linux, Windows, macOS) ignores Rings 1 and 2 and just uses <strong>Ring 0 (kernel)</strong> and <strong>Ring 3 (apps)</strong>. Why? Because keeping a clean two-level split makes the OS portable to other processors (like ARM phones and Apple Silicon, which natively use a simple User/Kernel split) and avoids confusing extra crossings.</p>,
      },
      {
        title: 'Mode Switch vs Context Switch: Two Things Interviews Love Testing',
        body: <>
          <p>Students mix these up constantly, yet the picture makes them impossible to confuse:</p>
          <ModeVsContextDiagram />
          <p>A fast system call (like reading bytes already in warm RAM) only needs a <strong>mode switch</strong>: the exact same thread hops into Ring 0, copies bytes, and hops straight back out. A slow blocking call (like waiting on the SSD) triggers a <strong>context switch</strong> too: the kernel saves Thread A’s registers and gives the CPU core to Thread B until the SSD is ready.</p>
        </>,
      },
    ],
    table: {
      label: 'User Mode vs Kernel Mode at a Glance',
      columns: ['Level', 'What Runs Here', 'What It Is Allowed to Do'],
      rows: [
        ['User mode (Ring 3)', 'Browsers, games, Python/Node apps, libraries', 'Run own code & memory; must use syscalls for hardware'],
        ['Kernel mode (Ring 0)', 'Scheduler, memory manager, file system, drivers', 'Configure CPU page tables, talk to disks & network cards'],
      ],
    },
    takeaway: 'CPU hardware guards the doorway so apps cannot sneak into Ring 0. Kernel code validates every request before touching hardware.',
  },
  'kernel-architectures': {
    intro: 'Every OS needs file systems, device drivers, networking, and scheduling. The big architectural debate is simple: should all of those live inside the powerful kernel, or outside as normal isolated programs?',
    definition: {
      term: 'The Basic Idea: Kernel Architecture',
      text: 'A kernel architecture describes which OS services run inside privileged kernel space (fast direct function calls, bigger crash risk) versus out in separate user-space server processes (safer crash isolation, extra message-passing hops).',
    },
    story: {
      title: 'The Problem: Speed vs Containing a Crash',
      text: 'In a busy mess kitchen, putting the stove, fryer, and dish station inside one shared room (Monolithic) lets cooks pass plates directly in a single step, which is fast as long as everything behaves. A serious fire at one station, though, shuts down the whole kitchen. Putting each station in its own separate booth (Microkernel) traps a fire inside one booth so staff can restart just that station, while every plate requires handing messages back and forth across doorways. Real deployments choose a balance based on hardware speed, driver trust, and how strict crash isolation must be.',
    },
    sections: [
      {
        title: 'Compare How Many Doorways One Read Crosses',
        body: <>
          <p>Every time a request leaves user space and enters the kernel (or sends a message to another server process), the CPU pays a tiny switching cost. Count the hops:</p>
          <BoundaryCrossingsSvg />
        </>,
      },
      {
        title: 'The Three Classic Designs in Plain English',
        body: <ol>
          <li><strong>Monolithic (e.g., Linux):</strong> File systems, networking, and most drivers share Ring 0. A file read crosses from Ring 3 to Ring 0 once, then calls VFS, filesystem, and driver as direct functions inside the same address space. Fast on typical server hardware, though a severe bug in a loaded kernel driver can trigger a kernel panic affecting the whole OS.</li>
          <li><strong>Microkernel (e.g., QNX, seL4):</strong> Only scheduling, memory protection, and message passing stay in Ring 0. File systems and drivers live as separate Ring 3 server processes, so one file read crosses between user and kernel multiple times via IPC messages. A crashed driver server can restart on its own, assuming the IPC overhead fits the workload.</li>
          <li><strong>Hybrid (e.g., Windows NT, macOS XNU):</strong> Keeps latency-sensitive paths inside Ring 0 while placing selected services in separate user-space processes. Actual crossing counts and isolation depend on which specific OS subsystem handles the request.</li>
        </ol>,
      },
    ],
    table: {
      label: 'Kernel Architecture Trade-Offs',
      columns: ['Design', 'Where Services Live', 'Big Win', 'Main Cost'],
      rows: [
        ['Monolithic', 'Core services & most drivers in Ring 0', 'Fastest direct calls', 'One driver bug can crash the whole OS'],
        ['Microkernel', 'Tiny Ring 0 core; services in Ring 3', 'Tight isolation & easy restarts', 'Extra IPC message hops'],
        ['Hybrid', 'Speed-critical in Ring 0, others outside', 'Practical balance', 'More complex boundary rules'],
      ],
    },
    takeaway: 'Never memorize buzzwords alone, follow one real file read across the Ring 3 ↔ Ring 0 boundary and count the hops and failure points.',
  },
}
