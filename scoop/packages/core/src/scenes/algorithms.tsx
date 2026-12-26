import { Meter, Note, Strip, Tree, Units, type Scenes } from './parts'

export const algorithms: Scenes = {
  'recursion-call-stack': (i) => <>
    <Strip label="Stack · newest frame on top" vertical items={['f(1)','f(2)','f(3)','f(4)'].slice(Math.min(i,3))} focus={[0]} />
    <Note>{['The base case is reached.', '1 returns to f(2).', '2 × 1 returns to f(3).', '3 × 2 returns to f(4).', '4 × 6 returns 24 and the final frame leaves the stack.'][i]}</Note>
  </>,
  'arrays-dynamic-arrays': (i) => <>
    <Units label={'Capacity '+(i?6:3)} values={i?['A','B','C',i===2?'D':'—','—','—']:['A','B','C']} empty={i===1?[3,4,5]:[4,5]} focus={[[],[0,1,2],[3]][i]} />
    <Note>{['All three slots are occupied.', 'Copy three existing items into the larger allocation.', 'D takes slot 3. Two slots remain available.'][i]}</Note>
  </>,
  'prefix-sums-kadane': (i,e) => <>
    <Units label="Best subarray ending here" values={['−2','3','−1','4']} focus={[[0],[1],[1,2],[1,2,3]][i]} empty={[0,1,2,3].filter(k=>k>i)} />
    <Strip label="Prefix totals · include the initial zero" items={[0,'−2',1,0,4]} focus={[i===0?0:1,i+1]} />
    <Note>Ending sum {e.rows[i][2]} · best so far {e.rows[i][3]}. The highlighted prefix totals bound this segment.</Note>
  </>,
  'floyd-reversal': (i) => <>
    <Strip label="Reversed links" items={[...Array.from('ABC').slice(0,i).reverse(),'null']} links focus={i?[0]:[]}/>
    <Strip label="Unread links" items={[...Array.from('ABC').slice(i),'null']} links />
    <Note>{['Save B before redirecting A.', 'A points to null. Save C before redirecting B.', 'B points to A. C is the last unread node.', 'C is the new head. The original nodes are reused.'][i]}</Note>
  </>,
  'monotonic-stack-queue': (i,e) => <>
    <Units label="Daily temperatures" values={[70,72,71,75]} focus={[i]} empty={[0,1,2,3].filter(k=>k>i)} />
    <Strip label="Waiting days · top first" vertical items={e.rows[i][1].split(', ').reverse().map(day=>'Day '+day)} />
    <Note>{e.rows[i][2]==='—'?'No earlier waiting day is cooler.':e.rows[i][2]+' · warmer day found.'}</Note>
  </>,
  'hash-tables': (i) => <>
    <Strip label="Start at key modulo 10" items={i?['22 mod 10','Slot 2 busy','Probe 3']:['12 mod 10','Slot 2 free']} links />
    <Units label="Slots 0 to 4" values={['—','—',12,i?22:'—','—']} empty={i?[0,1,4]:[0,1,3,4]} focus={[i?3:2]} />
    <Note>{i===2?'Compare the full key at slot 3 to confirm the match.':'A collision changes where the key is stored.'}</Note>
  </>,
  'frequency-two-sum': (i) => <>
    <Units label="Target 9 · distinct indices" values={[2,7,11,15]} focus={i?[0,1]:[0]} empty={i?[2,3]:[1,2,3]} />
    <Strip label="Complement lookup" items={i?['9 − 7 = 2','2 at index 0','Return [0, 1]']:['9 − 2 = 7','Missing','Store 2 → 0']} links />
  </>,
  'tree-traversals': (i,e) => <>
    <Tree root="A" branches={['B → D','C']} focus={[-1,0,1,0][i]} />
    <Strip label={'Queue after visiting '+e.rows[i][2]} items={e.rows[i][3].split(', ')} links />
    <Note>Visited in order · {['A','A → B','A → B → C','A → B → C → D'][i]}</Note>
  </>,
  'binary-search-trees': (i) => <>
    <Tree root="8" branches={['4','Greater than 8']} focus={i?0:-1} />
    <Tree root="4" branches={['Less than 4','6']} focus={i===2?1:-1} />
    <Note>{['6 is smaller than 8. Follow the left edge.', '6 is greater than 4. Turn right.', 'The search ends at the matching node.'][i]}</Note>
  </>,
  'binary-heaps': (i) => <>
    <Strip label="Stream · keep the two largest" items={[7,2,9,5]} focus={i?[i+1]:[0,1]}/>
    <Strip label="Minimum at root · child below" items={i?[7,9]:[2,7]} vertical focus={[0]}/>
    <Note>{['The cutoff is 2.', '9 replaces 2. Restore the heap with 7 at the root.', '5 is below 7, so both retained values stay.'][i]}</Note>
  </>,
  'kahn-topological-order': (i,e) => <>
    <Tree root="A" branches={['B → D','C → D']} focus={[-1,-1,0,1][i]} />
    <Meter label="Prerequisites still blocking D" value={Number(e.rows[i][3])} max={2}/>
    <Strip label="Ready to remove" items={e.rows[i][1].split(', ')} focus={[0]} />
  </>,
  'dsu-mst': (i,e) => <>
    <Strip label="Connected component" items={['A','B','C','D'].slice(0,i===0?2:i===3?4:3)} links />
    <Meter label="Tree cost" value={Number(e.rows[i][3])} max={7}/>
    <Note>{['AB joins two singletons. C and D remain separate.', 'BC brings C into the tree.', 'AC would close A → B → C → A. Skip its cost of 3.', 'CD adds the last site. Total cost is 1 + 2 + 4.'][i]}</Note>
  </>,
  'compare-sort-select': (i) => <>
    <Units label="Partition around pivot 7" values={[2,4,7,9]} focus={[2]} empty={i?[0,1,3]:[]} />
    <Note>{i?'Exactly one item is larger. The pivot is second-largest, so stop.':'Two smaller items lie to the left. One larger item lies to the right.'}</Note>
  </>,
  'greedy-intervals': (i) => <>
    <div className="meeting-chart">
      {[[2,3],[1,4],[3,5]].map(([start,end],k)=><div key={start} style={{gridColumn:start+' / '+end,gridRow:k+1}}
        data-status={k>i?'pending':k===1?'conflict':'kept'}>[{start}, {end})</div>)}
    </div>
    <Note>{['The first meeting ends earliest at 3.', 'The long meeting overlaps the selected slot.', 'Starting exactly at 3 is allowed. Two meetings fit.'][i]}</Note>
  </>,
  backtracking: (i,e) => <>
    <Tree root="Choose A" branches={['Include A','Skip A']} focus={i<2?0:1} />
    <Tree root="Then choose B" branches={['Include B','Skip B']} focus={i%2} />
    <Note>Current subset · {e.rows[i][3]}</Note>
  </>,
  'one-dimensional-dp': (i,e) => <>
    <Units label="Selected houses in this prefix" values={[2,7,9,3,1]} focus={[[0],[1],[0,2],[0,2],[0,2,4]][i]} empty={[0,1,2,3,4].filter(k=>k>i)} />
    <Meter label="Best sum so far" value={Number(e.rows[i][2])} max={12}/>
    <Note>{e.rows[i][3]}. Highlighted houses never share an edge.</Note>
  </>,
}
