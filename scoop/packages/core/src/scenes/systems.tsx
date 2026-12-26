import { Meter, Note, Strip, Tree, Units, type Scenes } from './parts'

export const systems: Scenes = {
  'process-states-context-switch': (i) => <>
    <Strip label="CPU ownership" items={['A', 'B', 'B', 'A']} focus={[i]} links />
    <Units label="Ready queue" values={['B', '—', 'A', 'B'].slice(i, i + 1)} empty={i === 1 ? [0] : []} />
    <Note>{['A owns the only core.', 'A waits for the drive. B can use the core.', 'The drive wakes A. B still owns the core.', 'A resumes with its saved registers.'][i]}</Note>
  </>,
  'fork-exec-wait': (i) => <>
    <Tree root="Shell · PID 410" branches={['Parent keeps shell', ['411 · shell copy', '411 · wc', '411 · exit status', '411 · reaped'][i]]} focus={i === 3 ? 0 : 1} />
    <Note>{['fork creates a second process.', 'exec replaces the child’s program while preserving its PID.', 'The child has exited. Its parent can collect status 0.', 'wait collected the status. Only the parent remains.'][i]}</Note>
  </>,
  'interprocess-communication': (i) => <>
    <Units label="Pipe · three byte slots" values={[['—','—','—'],['a','b','c'],['c','—','—'],['—','—','—']][i]} empty={i === 1 ? [] : i === 2 ? [1,2] : [0,1,2]} />
    <Strip label="Bytes received so far" items={['a','b','c']} muted={i < 2 ? [0,1,2] : i === 2 ? [2] : []} focus={i === 2 ? [0,1] : i === 3 ? [2] : []} />
    <Note>A two-byte read leaves c in the pipe for the next read.</Note>
  </>,
  'kernel-user-threads-pools': (i, e) => <>
    <Tree root={i === 1 ? 'C waits in queue' : 'Queue empty'} branches={e.rows[i].slice(1,3).map((v,k) => 'Worker '+(k+1)+' · '+v)} focus={[-1,-1,0,1][i]} />
    <Note>{i === 1 ? 'Both workers are occupied. C must wait.' : 'The pool reuses the first available worker.'}</Note>
  </>,
  'fcfs-convoy': (i, e) => <>
    <Units label="CPU schedule · one tick per block" values={['A','A','A','A','A','A','B','C']} focus={[Number(e.rows[i][1])]} />
    <Strip label="Waiting behind the running job" items={e.rows[i][3].split(' → ')} links />
    <Note>B arrives at tick 1 and waits until tick 6. C arrives at 2 and waits until 7.</Note>
  </>,
  'sjf-srtf': (i,e) => <>
    <Units label="SJF · finish A first" values={Array.from('AAAAAAAABB')} focus={[Number(e.rows[i][1])]} />
    <Units label="SRTF · B takes ticks 2 and 3" values={Array.from('AABBAAAAAA')} focus={[Number(e.rows[i][1])]} />
    <Note>Tick {e.rows[i][1]}: {e.rows[i][0]}. The same ten ticks finish B at tick 4 under SRTF and tick 10 under SJF.</Note>
  </>,
  'round-robin': (i,e) => {
    const ticks = e.rows.flatMap(([title, interval], row) => {
      const [start,end] = interval.split('–').map(Number)
      return Array.from({ length: end-start }, () => ({ job: title[0], row }))
    })
    return <>
      <Units label="One core · 9 ticks" values={ticks.map(t => t.job)} focus={ticks.flatMap((t,k)=>t.row===i?[k]:[])} />
      <Strip label="Waiting after dispatch" items={e.rows[i][3].split(' → ')} links />
      <Note>Ticks {e.rows[i][1]} · {e.rows[i][2]}</Note>
    </>
  },
  'priority-aging': (i,e) => <>
    <Meter label="Export priority" value={Number(e.rows[i][1])} max={5} />
    <Meter label="Urgent job priority" value={5} max={5} />
    <Note>{i === 2 ? 'Equal priority. The older export wins the tie.' : 'The urgent job has higher priority. The export keeps aging.'}</Note>
  </>,
  'multilevel-feedback-queue': (i,e) => <>
    <Strip label="High priority" items={e.rows[i][1].split(' → ')} links muted={i===2?[0]:[]} />
    <Strip label="Low priority" items={[e.rows[i][2]]} focus={i===2?[0]:[]} />
    <Note>{['Editor gets a short turn.', 'Build now has the high queue to itself.', 'Build used its allotment and moves down.', 'The editor wakes and preempts Build.', 'A priority boost moves eligible work back up.'][i]}</Note>
  </>,
  'race-conditions': (i,e) => <>
    <Tree root={'Shared count · '+e.rows[i][3]} branches={['A reads 10'+(i>=2?' → 11':''), i===0?'B has no copy':'B reads 10'+(i===3?' → 11':'')]} focus={i%2} />
    <Note>{i===3?'B overwrites 11 with 11. One increment is lost.':'Both threads can read 10 before either writes back.'}</Note>
  </>,
  'locks-atomics': (i,e) => <>
    <Strip label="Mutex owner" items={['A','B']} focus={[i===3?1:0]} />
    <Units label="Protected queue · head first" values={i<2?['X','Y']:['Y']} />
    <Note>Worker B is {e.rows[i][2].toLowerCase()}. Only the owner can change the queue.</Note>
  </>,
  'semaphores-condition-variables': (i,e) => <>
    <Units label="Two buffer slots" values={[['—','—'],['A','—'],['A','B'],['B','—']][i]} empty={i===0?[0,1]:i===2?[]:[1]} />
    <Meter label="Free permits" value={Number(e.rows[i][2])} max={2} />
    <Meter label="Item permits" value={Number(e.rows[i][3])} max={2} />
  </>,
  'producer-consumer-philosophers': (i) => <>
    <Units label="Fork 1 and fork 2 · current holder" values={[[ 'P','free'],['P','P'],['Q','free'],['Q','Q']][i]} empty={i%2?[]:[1]} />
    <Note>{['Q waits for fork 1 without holding fork 2.', 'P has both forks and can eat.', 'P released both. Q takes the lower number first.', 'Q can eat. No circular dependency formed.'][i]}</Note>
  </>,
  'address-spaces-binding': (i,e) => <>
    <Meter label="Offset · limit 2,000" value={Number(e.rows[i][1])} max={2500} />
    <Strip label="Bounds check before addition" items={i===2?['2,200 ≥ 2,000','Reject access']:[i?'20,000':'10,000','+ 1,200',e.rows[i][2]]} focus={[i===2?1:2]} links />
  </>,
  'thrashing-working-set': (i,e) => <>
    <Units label="Before · least recently used first" values={i?e.rows[i-1][2].split(', '):['A','B','C']} focus={[0]} />
    <Units label={'After loading '+e.rows[i][1]} values={e.rows[i][2].split(', ')} focus={[2]} />
    <Note>Four pages compete for three slots. The evicted page will be requested next.</Note>
  </>,
  'drivers-and-dma': (i) => <>
    <Strip label="Control path" items={['Driver','DMA engine','Completion IRQ']} links focus={[i]} />
    <Units label="4 KiB destination · each slot represents 1 KiB" values={['1','2','3','4']} empty={[[0,1,2,3],[2,3],[]][i]} />
    <Note>{['The driver reserves memory.', 'The device writes the buffer while the CPU runs other work. Halfway state shown.', 'The driver can now hand the full buffer to the reader.'][i]}</Note>
  </>,
  'files-directories-inodes': (i) => <>
    <Tree root={i===3?'Inode 42 · reclaimable':'Inode 42'} branches={[['report.txt','agenda.txt','Name removed','No directory link'][i],i===3?'fd 3 closed':'Open fd 3']} focus={i<2?0:i===2?1:-1} />
    <Note>Renaming changes a directory entry. The open descriptor keeps the inode alive through unlink.</Note>
  </>,
  'journaling-wal': (i) => <>
    <Strip label="Journal" items={['Records','Commit','Reclaim']} muted={i===0?[1,2]:i<3?[2]:[]} focus={[[0],[1],[],[2]][i]} />
    <Units label="Home metadata" values={i<2?['Old name','Old inode']:['New name','New inode']} focus={i===2?[0,1]:[]} />
    <Note>{['No durable commit yet.', 'A crash here requires replay.', 'The home blocks now contain the change.', 'The journal space can be reused.'][i]}</Note>
  </>,
  'containers-isolation': (i,e) => <>
    <Tree root="One process · shared host kernel" branches={['Inside · '+e.rows[i][1], 'Host · '+e.rows[i][2]]} focus={-1} />
    <Note>PID namespaces change the process ID you see. A cgroup accounts for its memory.</Note>
  </>,
}
