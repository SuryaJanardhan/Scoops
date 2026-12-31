import { useState } from 'react'
import { Board } from '@scoops/core/board'
import { cachedFileRead, fileRead } from './diagrams'

export function FileReadDemo() {
  const [warm, setWarm] = useState(false)
  return <div className="viz-card" style={{ marginTop: 8 }}>
    <div className="viz-head">
      <strong>Try Both Cases Below</strong>
      <div className="viz-tabs" role="group" aria-label="File cache state">
        <button type="button" className="viz-tab" aria-pressed={!warm} onClick={() => setWarm(false)}>Cold Cache (bytes absent from RAM)</button>
        <button type="button" className="viz-tab" aria-pressed={warm} onClick={() => setWarm(true)}>Warm Cache (bytes already in RAM)</button>
      </div>
    </div>
    <p className="viz-note">
      {warm
        ? <><strong>Warm cache (hit):</strong> You opened this trip photo moments ago, so the kernel kept those 4&nbsp;KiB in RAM. Predict before watching: does the SSD do any work? No, the kernel copies directly from RAM and skips storage.</>
        : <><strong>Cold cache (miss):</strong> Cold means the requested bytes are absent from RAM. Predict before watching: can the photo app decode pixels right away? No, the kernel reads 4&nbsp;KiB from the SSD into RAM first while your app waits.</>}
    </p>
    <Board key={warm ? 'warm' : 'cold'} diagram={warm ? cachedFileRead : fileRead} />
  </div>
}
