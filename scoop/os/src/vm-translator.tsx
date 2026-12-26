import { useState } from 'react'

type Scenario = 'hit' | 'miss' | 'fault'

const scenarios: Record<Scenario, {
  label: string
  latency: string
  tlb: 'hit' | 'miss'
  pt: 'skip' | 'hit' | 'miss'
  disk: 'skip' | 'miss'
  pa: string
  summary: string
}> = {
  hit: {
    label: 'TLB Hit',
    latency: '~1 ns',
    tlb: 'hit',
    pt: 'skip',
    disk: 'skip',
    pa: 'Frame 12 + 0x0A4',
    summary: 'VPN 5 is already cached in the TLB. The MMU skips RAM page-table walks and disk completely.',
  },
  miss: {
    label: 'TLB Miss (Resident)',
    latency: '~100 ns',
    tlb: 'miss',
    pt: 'hit',
    disk: 'skip',
    pa: 'Frame 12 + 0x0A4',
    summary: 'TLB missed, so hardware walks the page table in RAM, finds Present=1 (Frame 12), refills the TLB, and finishes.',
  },
  fault: {
    label: 'Page Fault (On Disk)',
    latency: '~10 ms',
    tlb: 'miss',
    pt: 'miss',
    disk: 'miss',
    pa: 'Frame 19 + 0x0A4',
    summary: 'Present=0 triggers a kernel trap. The OS reads the page from SSD into Frame 19, updates the PTE + TLB, and retries the instruction.',
  },
}

export function VmTranslator() {
  const [mode, setMode] = useState<Scenario>('hit')
  const s = scenarios[mode]
  return <figure className="viz-card">
    <div className="viz-head">
      <strong>Interactive Virtual Memory Translation Path</strong>
      <div className="viz-tabs" role="group" aria-label="Translation outcome">
        {(['hit', 'miss', 'fault'] as const).map((key) => (
          <button key={key} type="button" className="viz-tab" aria-pressed={mode === key} onClick={() => setMode(key)}>
            {scenarios[key].label}
          </button>
        ))}
      </div>
    </div>
    <div className="vm-pipeline">
      <div className="vm-node" data-state="hit">
        <strong>1. Virtual Addr</strong>
        <code>VPN 5 | Off 0x0A4</code>
        <span>Offset never changes</span>
      </div>
      <div className="vm-node" data-state={s.tlb}>
        <strong>2. TLB Cache</strong>
        <code>{s.tlb === 'hit' ? '5 → Frame 12' : 'MISS'}</code>
        <span>{s.tlb === 'hit' ? 'Fast path' : 'Walk RAM table'}</span>
      </div>
      <div className="vm-node" data-state={s.pt}>
        <strong>3. Page Table</strong>
        <code>{s.pt === 'skip' ? 'Skipped' : s.pt === 'hit' ? 'Present=1 · F12' : 'Present=0 (Trap)'}</code>
        <span>{s.pt === 'skip' ? 'Not needed' : s.pt === 'hit' ? 'Fill TLB' : 'OS fault handler'}</span>
      </div>
      <div className="vm-node" data-state={s.disk}>
        <strong>4. Backing Disk</strong>
        <code>{s.disk === 'skip' ? 'Idle' : 'Read → Frame 19'}</code>
        <span>{s.disk === 'skip' ? 'Already in RAM' : 'Update PTE & retry'}</span>
      </div>
    </div>
    <dl className="viz-hud">
      <div><dt>Outcome</dt><dd>{s.label}</dd></div>
      <div><dt>Typical Cost</dt><dd>{s.latency}</dd></div>
      <div><dt>Physical Address</dt><dd>{s.pa}</dd></div>
    </dl>
    <p className="viz-note">{s.summary}</p>
  </figure>
}
