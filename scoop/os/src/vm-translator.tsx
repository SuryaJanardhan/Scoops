import { useState } from 'react'
import { IllustrationStage, TelemetryStrip } from '@scoops/core/illustrations'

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
    pa: 'Frame 9 + 52 = 36,916',
    summary: 'VPN 3 is already cached in the TLB. The MMU skips the RAM page-table walk and storage completely.',
  },
  miss: {
    label: 'TLB Miss (Resident)',
    latency: '~100 ns',
    tlb: 'miss',
    pt: 'hit',
    disk: 'skip',
    pa: 'Frame 9 + 52 = 36,916',
    summary: 'TLB missed, so hardware walks the page table in RAM, finds Present=1 (Frame 9), refills the TLB, and finishes without disk I/O.',
  },
  fault: {
    label: 'Page Fault (On Disk)',
    latency: '~10 ms',
    tlb: 'miss',
    pt: 'miss',
    disk: 'miss',
    pa: 'Frame 12 + 52 = 49,204',
    summary: 'Present=0 triggers a kernel trap. The OS reads Page 3 from SSD into free Frame 12, updates the PTE and TLB, and retries the load instruction.',
  },
}

export function VmTranslator() {
  const [mode, setMode] = useState<Scenario>('hit')
  const s = scenarios[mode]
  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Address Translation Path (4 KiB Pages · VPN 3, Offset 52)</strong>
        <div className="viz-tabs" role="group" aria-label="Translation outcome">
          {(['hit', 'miss', 'fault'] as const).map((key) => (
            <button key={key} type="button" className="viz-tab" aria-pressed={mode === key} onClick={() => setMode(key)}>
              {scenarios[key].label}
            </button>
          ))}
        </div>
      </div>
      <IllustrationStage
        label={`Offset 52 (0x034) stays unchanged in every outcome`}
        animated={false}
        legend={[
          { tone: 'sage', label: 'Hit / completed step' },
          { tone: 'accent', label: 'Miss or trap requiring extra work' },
          { tone: 'muted', label: 'Skipped (not needed)' },
        ]}
      >
        <div className="vm-pipeline" style={{ padding: '4px 0' }}>
          <div className="vm-node" data-state="hit">
            <strong>1. Virtual Addr</strong>
            <code>VPN 3 | Off 52</code>
            <span>Offset never changes</span>
          </div>
          <div className="vm-node" data-state={s.tlb}>
            <strong>2. TLB Cache</strong>
            <code>{s.tlb === 'hit' ? '3 → Frame 9' : 'MISS'}</code>
            <span>{s.tlb === 'hit' ? 'Fast shortcut' : 'Walk RAM table'}</span>
          </div>
          <div className="vm-node" data-state={s.pt}>
            <strong>3. Page Table</strong>
            <code>{s.pt === 'skip' ? 'Skipped' : s.pt === 'hit' ? 'Present=1 · F9' : 'Present=0 (Trap)'}</code>
            <span>{s.pt === 'skip' ? 'Not needed' : s.pt === 'hit' ? 'Refill TLB' : 'OS fault handler'}</span>
          </div>
          <div className="vm-node" data-state={s.disk}>
            <strong>4. Backing SSD</strong>
            <code>{s.disk === 'skip' ? 'Idle' : 'Load → Frame 12'}</code>
            <span>{s.disk === 'skip' ? 'Already in RAM' : 'Update PTE & retry'}</span>
          </div>
        </div>
      </IllustrationStage>
      <TelemetryStrip
        metrics={[
          { label: 'Outcome', value: s.label, tone: mode === 'hit' ? 'sage' : mode === 'miss' ? 'ochre' : 'accent' },
          { label: 'Typical Cost', value: s.latency, tone: mode === 'hit' ? 'sage' : mode === 'miss' ? 'ochre' : 'accent' },
          { label: 'Physical Addr', value: s.pa, tone: 'slate' },
        ]}
      />
      <p className="viz-note">{s.summary}</p>
    </figure>
  )
}
