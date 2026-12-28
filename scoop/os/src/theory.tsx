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
      term: 'The Basic Idea: What Is an Operating System?',
      text: 'An Operating System (OS) is the trusted manager sitting between your apps and your computer hardware. It decides which program gets the CPU right now, keeps each app inside its own private slice of RAM, and safely handles files on storage so one buggy app cannot crash or spy on another. Its always-on, privileged core is called the kernel.',
    },
    story: {
      title: 'The Problem: Why Can’t Your Photo App Just Grab the SSD?',
      text: 'Suppose you open vacation.jpg while Spotify is playing and Chrome has 15 tabs open. Your photo app is great at turning pixel data into colors on screen, it has no idea who else is reading the SSD right now, which folder you are allowed to touch, or which byte addresses belong to Chrome. Instead of letting every app poke hardware directly (instant chaos), the OS puts a single gatekeeper in charge: the kernel. And to keep repeated reads fast, the kernel keeps recently read file chunks inside RAM, that shortcut is called the page cache. First time you open the photo, the cache is Cold (empty, must read the slow SSD). Second time, the cache is Warm (copy is already sitting in RAM, SSD stays asleep).',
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
      text: 'Think about ordering food at a busy café. You would never stand frozen at the counter staring at the espresso machine for three minutes ignoring everyone else. You take a buzzer, sit down, and answer texts. When the latte is ready, the buzzer rings, you stop for two seconds, grab your cup, and get back to what you were doing. In a computer, the SSD is the espresso machine, your CPU core is you, and the interrupt is that buzzer. Once the driver tells the SSD where in RAM to put the bytes (using DMA, Direct Memory Access, so the SSD writes straight into RAM without bothering the CPU for every byte), the CPU runs Music or Chrome freely until the “done!” interrupt fires.',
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
      text: 'Think of a bank teller window. You (an app in User Mode) need cash withdrawn from your vault (the SSD). You cannot walk behind the counter and grab bills yourself, security rules forbid it. Instead, you slide a signed slip through the slot (a system call with the request number in register RAX, like 0 for read). The teller (the kernel in Ring 0) verifies your ID and balance, opens the vault safely, hands back the result (like 4096 bytes), and sends you back out to the lobby (Ring 3). Even if you misbehave, you cannot reach anyone else’s drawer.',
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
      text: 'Imagine a bustling restaurant kitchen. Putting the grill, fryer, and dishwashing all right next to each other inside one tight room (Monolithic) means chefs pass plates directly in one second (super fast!) but if the fryer catches fire, the whole kitchen shuts down. Putting each station in its own separate fireproof booth (Microkernel) means a fryer fire stays trapped in one booth and gets restarted easily, but chefs have to walk messages back and forth across doorways for every single plate. Most real-world systems pick a compromise depending on whether raw speed or strict safety matters most.',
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
          <li><strong>Monolithic (e.g., Linux):</strong> File systems, networking, and most drivers all live together inside Ring 0. They call each other like ordinary functions (blazing fast!) though a severe bug in one kernel driver can crash the entire OS (kernel panic).</li>
          <li><strong>Microkernel (e.g., QNX, seL4):</strong> Only the bare essentials stay inside Ring 0 (scheduling, memory protection, and message passing). File systems and drivers run as separate user-space programs. If the sound driver crashes, the kernel just restarts that one service without rebooting the whole machine.</li>
          <li><strong>Hybrid (e.g., Windows NT, macOS XNU):</strong> Borrows from both worlds, keeps speed-critical subsystems in kernel space while isolating selected services outside. You have to look at the real diagram of each OS to know which boundary actually exists.</li>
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
