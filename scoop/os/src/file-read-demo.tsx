import { useState } from 'react'
import { Board } from '@scoops/core/board'
import { cachedFileRead, fileRead } from './diagrams'

export function FileReadDemo() {
  const [warm, setWarm] = useState(false)
  return <div className="viz-card" style={{ marginTop: 8 }}>
    <div className="viz-head">
      <strong>Try Both Cases Below</strong>
      <div className="viz-tabs" role="group" aria-label="File cache state">
        <button type="button" className="viz-tab" aria-pressed={!warm} onClick={() => setWarm(false)}>Cold Cache (Not in RAM yet)</button>
        <button type="button" className="viz-tab" aria-pressed={warm} onClick={() => setWarm(true)}>Warm Cache (Already in RAM)</button>
      </div>
    </div>
    <p className="viz-note">
      {warm
        ? <><strong>Warm cache:</strong> You already opened this photo moments ago, so the kernel kept a copy in fast RAM. It skips the slow SSD completely and hands the 4&nbsp;KiB straight back.</>
        : <><strong>Cold cache:</strong> First time opening this photo. RAM does not have its bytes yet, so the kernel must ask the SSD to read 4&nbsp;KiB into RAM before your app can see it.</>}
    </p>
    <Board key={warm ? 'warm' : 'cold'} diagram={warm ? cachedFileRead : fileRead} />
  </div>
}
