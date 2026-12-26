import { useState } from 'react'
import { Board } from '@scoops/core/board'
import { cachedFileRead, fileRead } from './diagrams'

export function FileReadDemo() {
  const [warm, setWarm] = useState(false)
  return <>
    <fieldset className="file-cache-control">
      <legend>File Cache</legend>
      <label><input type="radio" name="file-cache" checked={!warm} onChange={() => setWarm(false)} /> Cold</label>
      <label><input type="radio" name="file-cache" checked={warm} onChange={() => setWarm(true)} /> Warm</label>
    </fieldset>
    <Board key={warm ? 'warm' : 'cold'} diagram={warm ? cachedFileRead : fileRead} />
  </>
}
