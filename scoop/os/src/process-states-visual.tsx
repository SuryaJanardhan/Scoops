import { useState } from 'react'
import {
  FlowPath,
  IllustNode,
  IllustrationStage,
  TelemetryStrip,
  type Tone,
} from '@scoops/core/illustrations'

type ProcState = 'new' | 'ready' | 'running' | 'waiting' | 'terminated'
type TransitionId = 'idle' | 'admit' | 'dispatch' | 'io-wait' | 'preempt' | 'io-done' | 'exit' | 'storm'

interface ProcessPcb {
  readonly id: 'photo' | 'music'
  readonly name: 'PhotoApp' | 'MusicPlayer'
  readonly pid: number
  readonly state: ProcState
  readonly mode: 'User (Ring 3)' | 'Kernel (Ring 0)'
  readonly pc: number
  readonly sp: number
  readonly note: string
}

interface SimState {
  readonly procs: readonly [ProcessPcb, ProcessPcb]
  readonly readyOrder: readonly ('photo' | 'music')[]
  readonly switches: number
  readonly modeFlips: number
  readonly quantumMs: number
  readonly switchCostMs: number
  readonly lastEvent: TransitionId
  readonly scenario: 'balanced' | 'storm' | 'custom'
  readonly message: string
}

const STATE_META: Record<ProcState, { label: string; tone: Tone; bg: string; border: string; text: string }> = {
  new: {
    label: 'New',
    tone: 'muted',
    bg: 'var(--bg)',
    border: 'var(--line)',
    text: 'var(--muted)',
  },
  ready: {
    label: 'Ready',
    tone: 'ochre',
    bg: 'var(--basics-bg)',
    border: 'var(--basics-border)',
    text: 'var(--ochre)',
  },
  running: {
    label: 'Running',
    tone: 'sage',
    bg: 'var(--takeaway-bg)',
    border: 'var(--takeaway-border)',
    text: 'var(--sage)',
  },
  waiting: {
    label: 'Waiting',
    tone: 'slate',
    bg: 'color-mix(in srgb, var(--slate) 14%, var(--surface))',
    border: 'color-mix(in srgb, var(--slate) 48%, var(--line))',
    text: 'var(--slate)',
  },
  terminated: {
    label: 'Terminated',
    tone: 'accent',
    bg: 'var(--note-bg)',
    border: 'var(--note-border)',
    text: 'var(--accent-strong)',
  },
}

function hex(value: number): string {
  return `0x${value.toString(16).toUpperCase()}`
}

function createInitialState(
  quantumMs = 20,
  switchCostMs = 1,
  scenario: SimState['scenario'] = 'balanced',
): SimState {
  return {
    procs: [
      {
        id: 'photo',
        name: 'PhotoApp',
        pid: 201,
        state: 'running',
        mode: 'User (Ring 3)',
        pc: 0x4012a0,
        sp: 0x7fff84c0,
        note: 'Opening cover.jpg',
      },
      {
        id: 'music',
        name: 'MusicPlayer',
        pid: 207,
        state: 'ready',
        mode: 'User (Ring 3)',
        pc: 0x502840,
        sp: 0x7fff3180,
        note: 'Audio frame queued',
      },
    ],
    readyOrder: ['music'],
    switches: 0,
    modeFlips: 0,
    quantumMs,
    switchCostMs,
    lastEvent: 'dispatch',
    scenario,
    message: 'PhotoApp owns the CPU core while MusicPlayer waits in the Ready Queue.',
  }
}

function findProc(procs: readonly [ProcessPcb, ProcessPcb], id: 'photo' | 'music'): ProcessPcb {
  return procs[0].id === id ? procs[0] : procs[1]
}

function updateProcs(
  procs: readonly [ProcessPcb, ProcessPcb],
  updater: (p: ProcessPcb) => ProcessPcb,
): readonly [ProcessPcb, ProcessPcb] {
  return [updater(procs[0]), updater(procs[1])]
}

function compactQueueNames(
  procs: readonly [ProcessPcb, ProcessPcb],
  ids: readonly ('photo' | 'music')[],
): string {
  if (ids.length === 0) return 'Empty'
  if (ids.length === 1) return findProc(procs, ids[0]).name
  return ids.map((id) => (id === 'photo' ? 'Photo' : 'Music')).join(', ')
}

export function ProcessStatesVisual() {
  const [sim, setSim] = useState<SimState>(() => createInitialState())

  const running = sim.procs.find((p) => p.state === 'running')
  const waitingProcs = sim.procs.filter((p) => p.state === 'waiting')
  const exitedOrNew = sim.procs.filter((p) => p.state === 'terminated' || p.state === 'new')
  const readyProcs = sim.readyOrder.filter((id) => findProc(sim.procs, id).state === 'ready')

  const canAdmit = exitedOrNew.length > 0
  const canDispatch = !running && readyProcs.length > 0
  const canIoWait = Boolean(running)
  const canPreempt = Boolean(running)
  const canIoDone = waitingProcs.length > 0
  const canExit = Boolean(running)

  const totalCycle = sim.quantumMs + sim.switchCostMs
  const usefulPct = Math.max(0, Math.min(100, (sim.quantumMs / totalCycle) * 100))
  const overheadPct = Math.max(0, Math.min(100, (sim.switchCostMs / totalCycle) * 100))
  const overheadTone: Tone = overheadPct >= 25 ? 'accent' : overheadPct >= 10 ? 'ochre' : 'sage'

  function handleAdmit() {
    setSim((prev) => {
      const target = prev.procs.find((p) => p.state === 'terminated' || p.state === 'new')
      if (!target) return prev
      const nextReady = [...prev.readyOrder.filter((id) => id !== target.id), target.id]
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) =>
          p.id !== target.id
            ? p
            : {
                ...p,
                state: 'ready',
                mode: 'User (Ring 3)',
                pc: p.id === 'photo' ? 0x401000 : 0x502600,
                sp: p.id === 'photo' ? 0x7fff8500 : 0x7fff31c0,
                note: 'Admitted to Ready Queue',
              },
        ),
        readyOrder: nextReady,
        lastEvent: 'admit',
        message: `Admit: ${target.name} (PID ${target.pid}) loaded into the Ready Queue with a fresh PC and SP.`,
      }
    })
  }

  function handleDispatch() {
    setSim((prev) => {
      if (prev.procs.some((p) => p.state === 'running')) return prev
      const nextId = prev.readyOrder.find((id) => findProc(prev.procs, id).state === 'ready')
      if (!nextId) return prev
      const target = findProc(prev.procs, nextId)
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) =>
          p.id !== nextId
            ? p
            : {
                ...p,
                state: 'running',
                mode: 'User (Ring 3)',
                pc: p.pc + 0x10,
                note: 'Dispatched onto CPU Core',
              },
        ),
        readyOrder: prev.readyOrder.filter((id) => id !== nextId),
        switches: prev.switches + 1,
        lastEvent: 'dispatch',
        message: `Dispatch: Scheduler loaded ${target.name}'s saved registers onto the core and resumed execution.`,
      }
    })
  }

  function handleIoRequest() {
    setSim((prev) => {
      const active = prev.procs.find((p) => p.state === 'running')
      if (!active) return prev
      const nextId = prev.readyOrder.find((id) => findProc(prev.procs, id).state === 'ready')
      const nextProc = nextId ? findProc(prev.procs, nextId) : undefined
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) => {
          if (p.id === active.id) {
            return {
              ...p,
              state: 'waiting',
              mode: 'Kernel (Ring 0)',
              pc: p.pc + 0x24,
              sp: p.sp - 0x40,
              note: 'Blocked on SSD read',
            }
          }
          if (nextId && p.id === nextId) {
            return {
              ...p,
              state: 'running',
              mode: 'User (Ring 3)',
              pc: p.pc + 0x14,
              note: 'Running while peer waits',
            }
          }
          return p
        }),
        readyOrder: nextId ? prev.readyOrder.filter((id) => id !== nextId) : prev.readyOrder,
        switches: prev.switches + 1,
        modeFlips: prev.modeFlips + 1,
        lastEvent: 'io-wait',
        message: nextProc
          ? `I/O Request: ${active.name} blocked on storage, so the kernel saved its PCB and switched to ${nextProc.name}.`
          : `I/O Request: ${active.name} blocked on storage. Ready Queue is empty, so the core is now idle.`,
      }
    })
  }

  function handlePreempt() {
    setSim((prev) => {
      const active = prev.procs.find((p) => p.state === 'running')
      if (!active) return prev
      const nextId = prev.readyOrder.find((id) => findProc(prev.procs, id).state === 'ready')
      if (!nextId) {
        return {
          ...prev,
          procs: updateProcs(prev.procs, (p) =>
            p.id !== active.id
              ? p
              : {
                  ...p,
                  mode: 'User (Ring 3)',
                  pc: p.pc + 0x30,
                  note: 'Kept core (mode switch only)',
                },
          ),
          modeFlips: prev.modeFlips + 1,
          lastEvent: 'preempt',
          message: `Timer fired, but no other task is Ready. The kernel returned to ${active.name} via a mode switch only (0 context switches added).`,
        }
      }
      const nextProc = findProc(prev.procs, nextId)
      const tailQueue = [...prev.readyOrder.filter((id) => id !== nextId && id !== active.id), active.id]
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) => {
          if (p.id === active.id) {
            return {
              ...p,
              state: 'ready',
              mode: 'Kernel (Ring 0)',
              pc: p.pc + 0x20,
              sp: p.sp - 0x20,
              note: 'Preempted; saved to PCB',
            }
          }
          if (p.id === nextId) {
            return {
              ...p,
              state: 'running',
              mode: 'User (Ring 3)',
              pc: p.pc + 0x18,
              note: 'Turn started after preempt',
            }
          }
          return p
        }),
        readyOrder: tailQueue,
        switches: prev.switches + 1,
        modeFlips: prev.modeFlips + 1,
        lastEvent: 'preempt',
        message: `Timer Preempt: Quantum ended for ${active.name}. Kernel saved its registers and switched to ${nextProc.name}.`,
      }
    })
  }

  function handleIoComplete() {
    setSim((prev) => {
      const target = prev.procs.find((p) => p.state === 'waiting')
      if (!target) return prev
      const currentRunner = prev.procs.find((p) => p.state === 'running')
      const nextReady = [...prev.readyOrder.filter((id) => id !== target.id), target.id]
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) =>
          p.id !== target.id
            ? p
            : {
                ...p,
                state: 'ready',
                mode: 'User (Ring 3)',
                sp: p.sp + 0x40,
                note: 'Data arrived; queued Ready',
              },
        ),
        readyOrder: nextReady,
        modeFlips: prev.modeFlips + 1,
        lastEvent: 'io-done',
        message: currentRunner
          ? `I/O Complete: ${target.name} moved to Ready (not Running). ${currentRunner.name} keeps the CPU core for now.`
          : `I/O Complete: ${target.name} is now Ready. Click Dispatch to run it on the idle core.`,
      }
    })
  }

  function handleExit() {
    setSim((prev) => {
      const active = prev.procs.find((p) => p.state === 'running')
      if (!active) return prev
      return {
        ...prev,
        procs: updateProcs(prev.procs, (p) =>
          p.id !== active.id
            ? p
            : {
                ...p,
                state: 'terminated',
                mode: 'Kernel (Ring 0)',
                pc: p.pc + 0x08,
                note: 'Exited with status 0',
              },
        ),
        switches: prev.switches + 1,
        modeFlips: prev.modeFlips + 1,
        lastEvent: 'exit',
        message: `Exit: ${active.name} finished and moved to Terminated. The core is now idle until Dispatch or Admit.`,
      }
    })
  }

  function applyScenario(kind: 'balanced' | 'storm') {
    if (kind === 'balanced') {
      setSim(createInitialState(20, 1, 'balanced'))
      return
    }
    setSim((prev) => {
      const firstReady = prev.procs.find((p) => p.state === 'ready')
      const runningProc = prev.procs.find((p) => p.state === 'running')
      const nextProcs =
        runningProc && firstReady
          ? updateProcs(prev.procs, (p) => {
              if (p.id === runningProc.id) {
                return { ...p, state: 'ready', mode: 'Kernel (Ring 0)', pc: p.pc + 0x40, note: 'Thrashing in storm' }
              }
              return { ...p, state: 'running', mode: 'User (Ring 3)', pc: p.pc + 0x40, note: 'Cut off every 2 ms' }
            })
          : prev.procs
      const nextReadyOrder =
        runningProc && firstReady
          ? [runningProc.id]
          : prev.readyOrder
      return {
        ...prev,
        procs: nextProcs,
        readyOrder: nextReadyOrder,
        quantumMs: 2,
        switchCostMs: 2,
        switches: prev.switches + 12,
        modeFlips: prev.modeFlips + 12,
        lastEvent: 'storm',
        scenario: 'storm',
        message: 'Rapid Preemption Storm: 2 ms quantum with a 2 ms switch cost burns 50% of the CPU just saving and restoring registers.',
      }
    })
  }

  const cpuTitle = running ? running.name : 'Idle'
  const cpuSub = running ? `PID ${running.pid} · ${running.mode.startsWith('User') ? 'User' : 'Kernel'}` : 'Waiting for Dispatch'
  const cpuBadge = running ? `PID ${running.pid}` : 'IDLE'
  const cpuTone: Tone = sim.scenario === 'storm' && overheadPct >= 25 ? 'accent' : running ? 'sage' : 'muted'

  const stageLabel =
    sim.lastEvent === 'storm'
      ? 'Preemption storm · overhead spiking'
      : sim.lastEvent === 'io-wait'
        ? 'I/O wait · switched to ready task'
        : sim.lastEvent === 'io-done'
          ? 'I/O complete · queued as Ready'
          : sim.lastEvent === 'preempt'
            ? 'Timer interrupt · state saved'
            : sim.lastEvent === 'admit'
              ? 'Process admitted to Ready Queue'
              : sim.lastEvent === 'exit'
                ? 'Process exited · CPU idle'
                : 'Single-core state machine'

  const waitingNames = compactQueueNames(sim.procs, waitingProcs.map((p) => p.id))
  const readyNames = compactQueueNames(sim.procs, readyProcs)

  return (
    <figure className="viz-card">
      <div className="viz-head">
        <strong>Interactive Process State &amp; Context Switch Lab</strong>
        <div className="viz-tabs" role="group" aria-label="Workload preset">
          <button
            type="button"
            className="viz-tab"
            aria-pressed={sim.scenario === 'balanced'}
            onClick={() => applyScenario('balanced')}
          >
            Balanced
          </button>
          <button
            type="button"
            className="viz-tab"
            aria-pressed={sim.scenario === 'storm'}
            data-danger="true"
            style={
              sim.scenario === 'storm'
                ? undefined
                : { borderColor: 'var(--note-border)', color: 'var(--accent-strong)' }
            }
            onClick={() => applyScenario('storm')}
          >
            Rapid Preemption Storm
          </button>
          <button
            type="button"
            className="viz-tab"
            aria-pressed={false}
            onClick={() => setSim(createInitialState(sim.quantumMs, sim.switchCostMs, sim.scenario))}
          >
            Reset
          </button>
        </div>
      </div>

      <IllustrationStage
        label={stageLabel}
        surface="dots"
        legend={[
          { tone: 'sage', label: 'Running on CPU core' },
          { tone: 'ochre', label: 'Ready Queue (waiting for CPU)' },
          { tone: 'slate', label: 'Waiting / Blocked on I/O' },
          { tone: 'accent', label: 'Preemption / exit / overhead' },
        ]}
      >
        <svg
          viewBox="0 0 640 278"
          className="illust-svg"
          role="img"
          aria-label="Single-core process state diagram connecting New, Ready Queue, CPU Core, Waiting I/O, and Terminated"
        >
          {/* Endpoint chips: New / Disk & Terminated */}
          <g transform="translate(66, 58)">
            <rect
              x={-44}
              y={-16}
              width={88}
              height={32}
              rx={8}
              fill={exitedOrNew.some((p) => p.state === 'new') ? 'var(--basics-bg)' : 'var(--surface)'}
              stroke={sim.lastEvent === 'admit' ? 'var(--ochre)' : 'var(--line)'}
              strokeWidth={sim.lastEvent === 'admit' ? 1.8 : 1.2}
            />
            <text y={4} textAnchor="middle" fill="var(--strong)" fontSize="10.2" fontWeight={700}>
              New / Disk
            </text>
          </g>

          <g transform="translate(574, 58)">
            <rect
              x={-44}
              y={-16}
              width={88}
              height={32}
              rx={8}
              fill={exitedOrNew.some((p) => p.state === 'terminated') ? 'var(--note-bg)' : 'var(--surface)'}
              stroke={sim.lastEvent === 'exit' ? 'var(--accent)' : 'var(--line)'}
              strokeWidth={sim.lastEvent === 'exit' ? 1.8 : 1.2}
            />
            <text
              y={4}
              textAnchor="middle"
              fill={exitedOrNew.some((p) => p.state === 'terminated') ? 'var(--accent-strong)' : 'var(--strong)'}
              fontSize="10.2"
              fontWeight={700}
            >
              Terminated
            </text>
          </g>

          {/* State transition flow arrows */}
          <FlowPath
            id="psc-admit"
            d="M 66 74 Q 66 156 125 198"
            tone="ochre"
            active={sim.lastEvent === 'admit'}
            dashed={sim.lastEvent !== 'admit'}
            label="Admit"
            labelX={66}
            labelY={134}
            duration="1.7s"
          />
          <FlowPath
            id="psc-dispatch"
            d="M 183 188 Q 214 102 287 72"
            tone="sage"
            active={sim.lastEvent === 'dispatch' || sim.lastEvent === 'storm'}
            dashed={sim.lastEvent !== 'dispatch' && sim.lastEvent !== 'storm'}
            label="Dispatch"
            labelX={206}
            labelY={114}
            duration={sim.lastEvent === 'storm' ? '0.65s' : '1.6s'}
            packetCount={sim.lastEvent === 'storm' ? 2 : 1}
          />
          <FlowPath
            id="psc-preempt"
            d="M 294 92 Q 252 148 189 200"
            tone="accent"
            active={sim.lastEvent === 'preempt' || sim.lastEvent === 'storm'}
            dashed={sim.lastEvent !== 'preempt' && sim.lastEvent !== 'storm'}
            label="Preempt"
            labelX={258}
            labelY={160}
            duration={sim.lastEvent === 'storm' ? '0.65s' : '1.4s'}
            packetCount={sim.lastEvent === 'storm' ? 2 : 1}
          />
          <FlowPath
            id="psc-io-wait"
            d="M 353 72 Q 426 102 457 188"
            tone="slate"
            active={sim.lastEvent === 'io-wait'}
            dashed={sim.lastEvent !== 'io-wait'}
            label="I/O Wait"
            labelX={434}
            labelY={114}
            duration="1.5s"
          />
          <FlowPath
            id="psc-io-done"
            d="M 454 206 Q 320 242 186 206"
            tone="ochre"
            active={sim.lastEvent === 'io-done'}
            dashed={sim.lastEvent !== 'io-done'}
            label="I/O Done"
            labelX={320}
            labelY={232}
            duration="1.6s"
          />
          <FlowPath
            id="psc-exit"
            d="M 353 58 L 528 58"
            tone="accent"
            active={sim.lastEvent === 'exit'}
            dashed={sim.lastEvent !== 'exit'}
            label="Exit"
            labelX={442}
            labelY={58}
            duration="1.5s"
          />

          {/* Primary isometric nodes */}
          <IllustNode
            x={320}
            y={66}
            icon="cpu"
            title={cpuTitle}
            sub={cpuSub}
            badge={cpuBadge}
            tone={cpuTone}
            active={Boolean(running)}
            load={running ? Math.round(usefulPct) : 0}
            iconSize={46}
          />
          <IllustNode
            x={156}
            y={206}
            icon="queue"
            title="Ready Queue"
            sub={readyNames}
            badge={`${readyProcs.length} ready`}
            tone="ochre"
            active={readyProcs.length > 0}
            iconSize={44}
          />
          <IllustNode
            x={484}
            y={206}
            icon="disk"
            title="Waiting / I/O"
            sub={waitingNames}
            badge={`${waitingProcs.length} blocked`}
            tone="slate"
            active={waitingProcs.length > 0}
            iconSize={44}
          />
        </svg>
      </IllustrationStage>

      {/* Trigger buttons for state transitions */}
      <div className="lab-actions" role="group" aria-label="Trigger process state event">
        <button type="button" className="lab-action-btn" disabled={!canAdmit} onClick={handleAdmit}>
          Admit
        </button>
        <button type="button" className="lab-action-btn" disabled={!canDispatch} onClick={handleDispatch}>
          Dispatch
        </button>
        <button type="button" className="lab-action-btn" disabled={!canIoWait} onClick={handleIoRequest}>
          I/O Request
        </button>
        <button
          type="button"
          className="lab-action-btn"
          data-danger={sim.scenario === 'storm' ? 'true' : undefined}
          disabled={!canPreempt}
          onClick={handlePreempt}
        >
          Timer Preempt
        </button>
        <button type="button" className="lab-action-btn" disabled={!canIoDone} onClick={handleIoComplete}>
          I/O Complete
        </button>
        <button type="button" className="lab-action-btn" disabled={!canExit} onClick={handleExit}>
          Exit
        </button>
      </div>

      {/* Live event narration */}
      <p
        role="status"
        style={{
          margin: 0,
          padding: '8px 11px',
          borderRadius: 8,
          background: sim.scenario === 'storm' ? 'var(--note-bg)' : 'var(--section-well)',
          border: `1px solid ${sim.scenario === 'storm' ? 'var(--note-border)' : 'var(--line)'}`,
          fontSize: 13,
          color: 'var(--text)',
          lineHeight: 1.5,
        }}
      >
        {sim.message}
      </p>

      {/* Knobs: Quantum & Context Switch Cost */}
      <div className="lab-controls">
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Time Quantum</span>
            <strong>{sim.quantumMs} ms</strong>
          </span>
          <input
            type="range"
            min={1}
            max={40}
            step={1}
            value={sim.quantumMs}
            onChange={(e) => {
              const q = Number(e.target.value)
              setSim((prev) => ({
                ...prev,
                quantumMs: q,
                scenario: q <= 4 && prev.switchCostMs >= 1 ? 'storm' : 'custom',
                message: `Time quantum set to ${q} ms. Each cycle runs ${q} ms of app code and spends ${prev.switchCostMs} ms switching.`,
              }))
            }}
          />
        </label>
        <label className="lab-control">
          <span className="lab-control-head">
            <span>Context Switch Cost</span>
            <strong>{sim.switchCostMs.toFixed(1)} ms</strong>
          </span>
          <input
            type="range"
            min={0.2}
            max={4}
            step={0.2}
            value={sim.switchCostMs}
            onChange={(e) => {
              const c = Number(e.target.value)
              setSim((prev) => ({
                ...prev,
                switchCostMs: c,
                scenario: prev.quantumMs <= 4 && c >= 1 ? 'storm' : 'custom',
                message: `Save/restore cost set to ${c.toFixed(1)} ms. Notice how switch overhead shifts immediately.`,
              }))
            }}
          />
        </label>
      </div>

      {/* Live telemetry counters + split utilization bar */}
      <TelemetryStrip
        metrics={[
          { label: 'On Core', value: cpuTitle, tone: cpuTone },
          { label: 'Context Switches', value: String(sim.switches), tone: sim.switches > 6 ? 'accent' : 'ochre' },
          { label: 'Useful CPU', value: `${usefulPct.toFixed(1)}%`, tone: 'sage', meter: usefulPct },
          { label: 'Switch Overhead', value: `${overheadPct.toFixed(1)}%`, tone: overheadTone, meter: overheadPct },
        ]}
      />

      <div aria-label="CPU time split between useful work and context switch overhead" style={{ display: 'grid', gap: 5 }}>
        <div
          style={{
            display: 'flex',
            height: 10,
            borderRadius: 999,
            overflow: 'hidden',
            border: '1px solid var(--line)',
            background: 'var(--sunken)',
          }}
        >
          <span
            style={{
              width: `${usefulPct}%`,
              background: 'var(--sage)',
              transition: 'width .2s ease',
            }}
          />
          <span
            style={{
              width: `${overheadPct}%`,
              background: overheadPct >= 25 ? 'var(--accent-strong)' : 'var(--ochre)',
              transition: 'width .2s ease',
            }}
          />
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '4px 12px',
            font: '600 11px/1.3 "JetBrains Mono", monospace',
            color: 'var(--muted)',
          }}
        >
          <span>Useful work: {sim.quantumMs} ms ({usefulPct.toFixed(1)}%)</span>
          <span>Save / restore: {sim.switchCostMs.toFixed(1)} ms ({overheadPct.toFixed(1)}%) · Mode flips: {sim.modeFlips}</span>
        </div>
      </div>

      {/* Crisp HTML PCB register snapshots */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))',
          gap: 10,
        }}
      >
        {sim.procs.map((proc) => {
          const meta = STATE_META[proc.state]
          return (
            <div
              key={proc.id}
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: meta.bg,
                border: `1px solid ${meta.border}`,
                display: 'grid',
                gap: 7,
                minWidth: 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--strong)' }}>
                  {proc.name}{' '}
                  <small style={{ font: '500 11px/1 "JetBrains Mono", monospace', color: 'var(--muted)' }}>
                    PID {proc.pid}
                  </small>
                </span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 999,
                    border: `1px solid ${meta.border}`,
                    background: 'var(--surface)',
                    color: meta.text,
                    font: '700 10.5px/1.3 "JetBrains Mono", monospace',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {meta.label}
                </span>
              </div>
              <dl
                style={{
                  margin: 0,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '6px 10px',
                  fontFamily: '"JetBrains Mono", monospace',
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <dt style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--muted)' }}>PC</dt>
                  <dd style={{ margin: 0, fontSize: 12, fontWeight: 600, color: 'var(--strong)', overflowWrap: 'anywhere' }}>{hex(proc.pc)}</dd>
                </div>
                <div style={{ minWidth: 0 }}>
                  <dt style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--muted)' }}>SP</dt>
                  <dd style={{ margin: 0, fontSize: 12, fontWeight: 600, color: 'var(--strong)', overflowWrap: 'anywhere' }}>{hex(proc.sp)}</dd>
                </div>
                <div style={{ minWidth: 0 }}>
                  <dt style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--muted)' }}>Mode</dt>
                  <dd style={{ margin: 0, fontSize: 11.5, fontWeight: 600, color: proc.mode.startsWith('Kernel') ? 'var(--accent-strong)' : 'var(--strong)' }}>
                    {proc.mode}
                  </dd>
                </div>
                <div style={{ minWidth: 0 }}>
                  <dt style={{ fontSize: 9.5, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--muted)' }}>Status</dt>
                  <dd style={{ margin: 0, fontSize: 11.5, color: 'var(--muted)', overflowWrap: 'anywhere' }}>{proc.note}</dd>
                </div>
              </dl>
            </div>
          )
        })}
      </div>

      <p className="viz-note">
        <strong>Try breaking it:</strong> Click <em>I/O Request</em>, then <em>I/O Complete</em> to see PhotoApp return to Ready instead of interrupting MusicPlayer. Next hit <em>Rapid Preemption Storm</em> to watch save/restore overhead eat half of the CPU.
      </p>
    </figure>
  )
}
