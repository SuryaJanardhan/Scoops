import { useState } from 'react'

const layouts = [
  { name: 'Monolithic', user: 'App', kernel: 'File System · Driver · Core', note: 'After kernel entry, the filesystem and driver can call each other within the privileged address space.' },
  { name: 'Microkernel', user: 'App · File Server · Driver', kernel: 'Scheduling · Memory · IPC', note: 'User-space services communicate through IPC that the kernel mediates. A file server or driver can have its own address space.' },
  { name: 'Hybrid', user: 'App · Selected Services', kernel: 'Core · Selected Drivers & Services', note: 'Follow the actual split in the system you are studying. This example keeps selected drivers and services in kernel space.' },
]

export function Architecture() {
  const [selection, setSelection] = useState(0)

  return <figure className="architecture" aria-labelledby="architecture-caption">
    <fieldset>
      <legend className="sr-only">Inspect a Kernel Architecture</legend>
      {layouts.map((layout, index) => <label key={layout.name}>
        <input type="radio" name="architecture" checked={selection === index} onChange={() => setSelection(index)} />
        <span className="architecture-name">{layout.name}</span>
        <span className="architecture-layer architecture-user"><strong>User Space</strong>{layout.user}</span>
        <span className="architecture-layer architecture-kernel"><strong>Kernel Space</strong>{layout.kernel}</span>
      </label>)}
    </fieldset>
    <figcaption id="architecture-caption"><strong>Illustrative Service Placement</strong><span aria-live="polite">{layouts[selection].note}</span></figcaption>
  </figure>
}
