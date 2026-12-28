import { useState } from 'react'

export function PixelPicker() {
  const [selected, setSelected] = useState(5)
  const [bgr, setBgr] = useState(false)
  const pixels = [[0,0,0],[50,80,110],[80,105,135],[70,85,90],[140,155,160],[255,0,0],[180,140,90],[255,255,255],[230,205,150]]
  const value = pixels[selected]
  return <figure className="viz-card">
    <figcaption>Inspect One Pixel</figcaption>
    <p className="viz-note">Choose a square. The first coordinate counts columns from the left. The second counts rows from the top. Both start at zero.</p>
    <div className="matrix-pair">
      <div className="pixel-pick">{pixels.map((rgb,i)=><button type="button" key={i} onClick={()=>setSelected(i)} aria-pressed={selected===i}
        style={{background:'rgb('+rgb.join(' ')+')',color:rgb[1]>130?'#111':'#fff'}}>{i%3}, {Math.floor(i/3)}</button>)}</div>
      <div>
        <code>image[{Math.floor(selected/3)}, {selected%3}]</code>
        <div className="viz-tabs">{['RGB','BGR'].map((order,i)=><button type="button" key={order} className="viz-tab" aria-pressed={bgr===Boolean(i)} onClick={()=>setBgr(Boolean(i))}>{order}</button>)}</div>
        <output>({(bgr?[...value].reverse():value).join(', ')})</output>
      </div>
    </div>
    <p className="viz-note">Changing the storage order swaps the first and last numbers. The selected pixel keeps its color.</p>
  </figure>
}

export function EdgeLab() {
  const [bridge,setBridge]=useState(false)
  const [high,setHigh]=useState(70)
  const values=[90,45,bridge?45:0,45]
  const mask=values.map((value,i)=>{
    if(value<30) return false
    return values.some((v,j)=>v>=high && values.slice(Math.min(i,j),Math.max(i,j)+1).every(n=>n>=30))
  })
  return <figure className="viz-card">
    <figcaption>Which Weak Edges Survive?</figcaption>
    <p className="viz-note">These four neighboring responses have already been thinned. A value below 30 breaks the chain. A weaker response survives if a connected chain reaches a strong one.</p>
    <label className="lab-range">Strong edge threshold · {high}
      <input type="range" min="31" max="100" value={high} onChange={event=>setHigh(Number(event.target.value))}/>
    </label>
    <button className="viz-tab" type="button" aria-pressed={bridge} onClick={()=>setBridge(!bridge)}>{bridge?'Remove bridge':'Connect the gap'}</button>
    <div className="request-strip">{values.map((v,i)=><span key={i} data-pass={mask[i]}>{v}<br/>{mask[i]?'Keep':'Drop'}</span>)}</div>
    <p role="status" className="viz-note">{high>90?'No response reaches the strong threshold.':high<=45?'Every 45 is strong enough by itself.':bridge?'The last 45 now connects to 90.':'The zero separates the last 45 from the strong edge.'}</p>
    <button type="button" className="viz-tab" onClick={()=>{setBridge(false);setHigh(70)}}>Restore thresholds and gap</button>
  </figure>
}
