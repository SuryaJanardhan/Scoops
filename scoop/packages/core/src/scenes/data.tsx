import { Meter, Note, Strip, Tree, Units, type Scenes } from './parts'

export const databases: Scenes = {
  'files-vs-dbms': (i) => <>
    <Tree root={i?'Seat 1 · reserved by A':'Seat 1 · available'} branches={['Buyer A',i===2?'Buyer B · rejected':'Buyer B']} focus={i-1} />
    <Note>{i===2?'B’s conditional update matches zero rows.':'Both buyers target the same row. Only a positive remaining count permits a reservation.'}</Note>
  </>,
  'cardinality-er-mapping': (i) => <>
    <Tree root="Order 72" branches={['(72, 1)','(72, 2)']} focus={i-1}/>
    <Note>{['Parent row Order(72) defines the owner primary key.', 'Weak child OrderLine(72, 1) pairs OrderId 72 with partial key LineNo 1.', 'Weak child OrderLine(72, 2) reuses OrderId 72 with partial key LineNo 2.'][i]}</Note>
  </>,
  'relational-algebra': (i) => <>
    <Strip label="Source · employee / department" items={['Ada / 10','Ben / 20','Chi / 10']} muted={i?[1]:[]} />
    <Strip label={['Scan','Select 10','Join Sales','Project names'][i]} items={[['Ada / 10','Ben / 20','Chi / 10'],['Ada / 10','Chi / 10'],['Ada / Sales','Chi / Sales'],['Ada','Chi']][i]} />
  </>,
  'functional-dependencies': (i) => <>
    <Strip label="Student determines department" items={['Student','Department']} links muted={i?[]:[1]} focus={i===1?[1]:[]} />
    <Strip label="The pair determines grade" items={['Student + Course','Grade']} links muted={i<2?[1]:[]} focus={i===2?[1]:[]} />
    <Note>Closure contains {2+i} of the 4 attributes.</Note>
  </>,
  'first-second-normal-form': (i) => <>
    {i===0?<Strip label="One repeating field" items={['Ada','Math, Art']}/>:
      <Tree root={i===1?'Enrollment rows':'Student 7 · Ada'} branches={i===1?['7 · Ada · Math','7 · Ada · Art']:['7 · Math','7 · Art']} focus={-1}/>}
    <Note>{['Courses share one field.', 'The name repeats on both rows.', 'The name now belongs to one student record.'][i]}</Note>
  </>,
  'buffer-pool': (i) => <>
    <Units label="Buffer pool · two frames" values={['Page 9',i===2?'Page 12':'Page 3']} focus={i?[1]:[]} />
    <Strip label="Page 12 request" items={['Inspect pins','Evict 3','Pin 12']} focus={[i]} links />
    <Note>The pin on page 9 protects it from replacement throughout.</Note>
  </>,
  'extendible-hashing': (i) => <>
    <Tree root={'Directory depth '+(i?2:1)} branches={i===0?['0 → even','1 → odd']:['00 → even A','01 → odd',i===2?'10 → even B':'10 → even A','11 → odd']} focus={i===2?2:-1}/>
    <Note>{i===2?'00 and 10 now select different buckets. Both odd entries still share one bucket.':'The low bits of each hash select the directory entry.'}</Note>
  </>,
  'query-lifecycle': (i) => <>
    <Tree root={['Bind amount > 100','Choose access path','Index range > 100'][i]} branches={i===0?['orders.amount','Constant 100']:i===1?['Scan all','Index range']:['Matching orders','Look up customers']} focus={i===0?-1:1} />
    <Note>{['Identify the column before planning.', 'For a selective predicate the optimizer may choose the index.', 'Only the qualifying orders need customer lookups.'][i]}</Note>
  </>,
  acid: (i,e) => <>
    <Meter label="Account A" value={Number(e.rows[i][1])} max={100}/>
    <Meter label="Account B" value={Number(e.rows[i][2])} max={100}/>
    <Note>{['Committed total 150.', 'The debit is pending. Other readers at Read Committed still see the old balances.', 'The credit restores the total to 150 inside the transaction.', 'Commit publishes 70 and 80 together.'][i]}</Note>
  </>,
  'transaction-schedules': (i) => <>
    <Strip label="T1 · row A" items={['Begin','Write','Commit']} links focus={[Math.min(2,i)]} />
    <Strip label="T2 · row B" items={['Begin','Read','Write','Commit']} links focus={[i]} />
    <Note>{['Original data visible.', 'A is still private to T1.', 'A is committed. B is pending.', 'Both writes have committed.'][i]}</Note>
  </>,
  'conflict-serializability': (i) => <>
    <Strip label="A · write before read" items={['T1','T2']} links focus={[1]} />
    {i>0 && <Strip label="B · opposite dependency" items={['T2','T1']} links focus={[1]} />}
    <Note>{i?'T1 → T2 → T1 forms a cycle. Neither serial order respects both dependencies.':'T1 must come before T2.'}</Note>
  </>,
  'two-phase-locking': (i) => <>
    <Tree root={['Two locks granted','T1 waits for T2','T1 ⇄ T2 · cycle','T2 rolled back'][i]} branches={['A held by T1',i===3?'B held by T1':'B held by T2']} focus={[-1,1,0,1][i]} />
    <Note>{['Each transaction holds one lock.', 'T1 needs B.', 'T2 now needs A. Neither can finish.', 'Aborting T2 frees B for T1.'][i]}</Note>
  </>,
  'steal-no-force-wal': (i) => <>
    <Units label="Where the new value exists" values={['RAM','Log','Disk page']} empty={[[1,2],[2],[]][i]} focus={[i]} />
    <Note>{['The buffer can still be lost.', 'Commit is durable. Redo can reconstruct page 7.', 'The page has caught up with the log.'][i]}</Note>
  </>,
  'select-distinct-where': (i) => <>
    <Strip label="Employee · department ID" items={['Ada 10','Ben 20','Chi 10','Dee 20','Eli 30','Gia NULL']} muted={i?[4,5]:[]} />
    <Units label={['All rows','Salary ≥ 95,000','Unique departments'][i]} values={[[10,20,10,20,30,'NULL'],[10,20,10,20],[10,20]][i]} />
  </>,
  'keyset-pagination': (i,e) => <>
    <Units label="Ordered by hire date and ID" values={['Ada','Ben','Chi','Dee','Eli','Gia']} focus={[2*i,2*i+1]} empty={Array.from({length:i*2},(_,k)=>k)} />
    <Note>Start after {e.rows[i][1].toLowerCase()}. The highlighted pair is the next page.</Note>
  </>,
  'union-union-all': (i) => <>
    <Tree root="Two overlapping employee lists" branches={['Engineering · Ada, Chi','High salary · Ada, Chi']} focus={-1}/>
    <Units label={i?'Keep every occurrence':'Keep each name once'} values={i?['Ada','Chi','Ada','Chi']:['Ada','Chi']} focus={i?[2,3]:[]} />
  </>,
  'ctes-recursion': (i) => <>
    <Strip label="Follow manager_id" items={['Chi · 3','Ada · 1','NULL']} links focus={[i]} />
    <Note>{['Seed the chain with Chi.','Chi’s manager ID matches Ada’s employee ID.', 'Ada has no manager. The recursive lookup adds no row.'][i]}</Note>
  </>,
  'views-triggers-transactions': (i) => <>
    <Meter label="Order 101 · local amount" value={i===1?999:120} max={1000} />
    <Meter label="Committed amount" value={120} max={1000} />
    <Note>{['Start with the stored order.', 'Only the transaction sees the pending update.', 'Rollback discards the change and restores 120.'][i]}</Note>
  </>,
}
