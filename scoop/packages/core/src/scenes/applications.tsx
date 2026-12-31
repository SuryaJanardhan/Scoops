import { Meter, Note, Strip, Tree, Units, type Scenes } from './parts'

export const applications: Scenes = {
  'container-lifecycle': (i,e) => <>
    <Tree root="Container · PID 1" branches={['Running','Exit 0','Exit 1','Exit 137']} focus={i} />
    <Note>{e.rows[i][1]} · {e.rows[i][3]}. These are alternative outcomes of a run.</Note>
  </>,
  'docker-compose': (i) => <>
    <div className="packet-shell">app_default network
      <Strip label="Service dependencies" items={['api', 'db:5432']} links={i===2} focus={i===1?[1]:i===2?[0,1]:[]} muted={i===3?[0,1]:[]} />
    </div>
    <Note>{['Define the network and services.', 'The API waits for the configured database health check.', 'The API resolves db and connects on port 5432.', 'Compose removes the services and network. The named volume remains.'][i]}</Note>
  </>,
  'requests-limits-hpa': (i) => <>
    <Meter label="CPU vs request · target 70%" value={[40,84,46,24][i]} max={100} unit="%"/>
    <Units label="Replica pool" values={['Pod 1','Pod 2','Pod 3','Pod 4']} empty={i===2?[]:[2,3]} focus={i===2?[2,3]:[]} />
    <Note>{['Two pods serve normal traffic.', 'The controller begins scaling. One calculation gives ceil(2 × 84 / 70) = 3.', 'After further scaling, four pods share the load.', 'After the stabilization window the pool shrinks to two.'][i]}</Note>
  </>,
  'idempotency-retries': (i) => <>
    <Strip label="Request key req-84a" items={['$50','Same $50','Changed $90','Timeout']} focus={[i]} />
    <Units label="Charge ledger" values={['$50','—']} empty={[1]} focus={i===0?[0]:[]} />
    <Note>{['A receipt is stored before the reply is lost.', 'Replay the saved receipt. No additional charge.', 'Reject the conflicting payload for this key.', 'Wait before retrying with the original key.'][i]}</Note>
  </>,
  'pubsub-streams-locks': (i) => <>
    <Tree root={i<2?'lock:bill · tokA':'lock:bill · free'} branches={['Worker A','Worker B']} focus={i===1?1:0}/>
    <Meter label="Lease · initial or expired" value={i<2?10:0} max={10} unit=" s"/>
    <Note>{['A acquires a ten-second lease.', 'B cannot replace a live lease with SET NX.', 'A checks its token and deletes the key atomically.', 'Alternative outcome: after A crashes, the lease expires.'][i]}</Note>
  </>,
  'why-message-queues': (i) => <>
    <Strip label="Order event" items={['Checkout','Broker','Email worker']} links focus={[[0],[1],[2],[1]][i]}/>
    <Units label="Broker delivery state" values={['Ready','Unacked','Removed']} focus={[[ ],[0],[1],[2]][i]} empty={[[0,1,2],[1,2],[0,2],[0,1]][i]} />
    <Note>{['Order saved. No message yet.', 'Checkout returns while the event waits.', 'The worker sends the receipt before acknowledging.', 'ACK removes the completed delivery.'][i]}</Note>
  </>,
  'idempotent-consumers': (i) => <>
    <Strip label="Delivered message IDs" items={['901','901','902']} focus={[i]} />
    <Units label="Processed IDs · unique constraint" values={i===2?['901','902']:['901']} />
    <Note>{['The first transaction commits, then the ACK is lost.', 'The second delivery finds 901. Skip the duplicate update and acknowledge.', '902 is new. Commit its update and record its ID together.'][i]}</Note>
  </>,
  'git-branch-switch': (i) => <>
    <Tree root="Working tree" branches={['feat/nav','fix/bug']} focus={i===1?1:0}/>
    <Strip label="Draft location" items={['Stash','Working tree']} focus={[i===3?1:0]} links={i===3} />
    <Note>{['Save the uncommitted changes including new files.', 'Commit the fix before returning to feature work.', 'The feature branch is checked out again.', 'A clean stash pop restores the edits and drops the entry.'][i]}</Note>
  </>,
  'tokens-context': (i) => <>
    <Strip label="Context supplied to the model" items={['Train 7',i?'Timetable · 08:30':'No timetable']} focus={[i?1:0]} />
    <Units label="Illustrative output pieces" values={['Train','7','leaves','at','08:30']} empty={i<2?[0,1,2,3,4]:[]} focus={i===2?[4]:[]} />
    <Note>{i?'The timetable supplies evidence for the time.':'The question alone supplies no departure time.'}</Note>
  </>,
  'tool-calling': (i) => <>
    <Strip label="lookup(42)" items={['Propose','Authorize','Run','Answer']} links focus={[i]}/>
    <Tree root="Order 42" branches={['Access denied · stop',i>=2?'Shipped · 10:15':'Check owner']} focus={i?1:-1}/>
    <Note>{i<2?'The application checks access before reading the status.':'The answer can now use the timestamp returned by the service.'}</Note>
  </>,
  'agent-loops': (i) => <>
    <Strip label="Decision loop" items={['Observe','Choose tool','Read result','↺']} links focus={i===2?[0]:[1,2]}/>
    <Units label="Evidence collected" values={['Order 42','Books rule']} empty={[[0,1],[1],[]][i]} />
    <Note>{['Look up the order category.', 'Use the category to select a policy.', 'Both facts are present. End the loop and draft a response.'][i]}</Note>
  </>,
  'batches-epochs': (i,e) => <>
    <Meter label="Images processed" value={Number(e.rows[i][1])} max={100}/>
    <Units label="Images per update" values={[16,16,16,16,16,16,4]} empty={[0,1,2,3,4,5,6].filter(k=>k>=Number(e.rows[i][3]))} focus={[Number(e.rows[i][3])-1]} />
    <Note>The last four images form a partial batch and still produce an update.</Note>
  </>,
  'transfer-learning': (i) => <>
    <Strip label="Backbone → classifier" items={['Early layers','Last block',i?'3 labels':'Original head']} links focus={i===1?[2]:i===2?[1,2]:[]} muted={i===1?[0,1]:i===2?[0]:[]} />
    <Note>{['Load the pretrained network.', 'Train only the new output layer. The backbone stays frozen.', 'Unfreeze the last block and use a smaller learning rate.'][i]}</Note>
  </>,
  'resizing-cropping': (i,e) => {
    const step = i === 0 ? 'original' : i === 1 ? 'scaled' : 'padded'
    const widthLabel = i === 0 ? '640 px' : '320 px'
    const heightLabel = i === 0 ? '480 px' : i === 1 ? '240 px (in 320 px square)' : '320 px'
    const coord = i === 0 ? '(200, 100)' : i === 1 ? '(100, 50)' : '(100, 90)'
    const padLabel = i === 1 ? '40 px open space' : i === 2 ? '40 px padding' : ''
    const explain = [
      'Original 640 × 480 grid. The ball starts 200 px right and 100 px down from the top-left corner.',
      'Scale by 0.5 to 320 × 240 inside the 320 × 320 target square. Both x and y halve to (100, 50).',
      'Add 40 px padding above and below. Only y shifts: 50 + 40 = 90. To map back, subtract 40 from y and double both values.',
    ][i]
    return <>
      <div className="resize-layout" data-step={step}>
        <span className="resize-axis-x">{widthLabel}</span>
        <span className="resize-axis-y"><span>{heightLabel}</span></span>
        <div className="resize-square" role="img" aria-label={`${e.rows[i][1]} frame with tracked point at ${coord}`}>
          {i === 2 && <span className="resize-origin resize-origin-square">(0,0)</span>}
          {i > 0 && <div className="resize-pad top">{padLabel}</div>}
          <div className="resize-image">
            <span className="resize-origin">{i === 2 ? 'y=40' : '(0,0)'}</span>
            <span className="resize-guide-x" aria-hidden="true" />
            <span className="resize-guide-y" aria-hidden="true" />
            <i className="resize-point" aria-hidden="true" />
            <span className="resize-coord">{coord}</span>
          </div>
          {i > 0 && <div className="resize-pad bottom">{padLabel}</div>}
          {i === 2 && <span className="resize-pad-span" aria-hidden="true"><span>+40</span></span>}
        </div>
      </div>
      <Note>{e.rows[i][1]} · point {e.rows[i][2]}. {explain}</Note>
    </>
  },
}
