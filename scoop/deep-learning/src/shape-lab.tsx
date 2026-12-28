import { useState } from 'react'

export function ShapeLab() {
  const [channels, setChannels] = useState(1)
  const [batch, setBatch] = useState(1)
  return <figure className="viz-card">
    <figcaption>Build a Batch of 3 × 3 Images</figcaption>
    <div className="viz-tabs" role="group" aria-label="Image type">
      {[1,3].map(n=><button key={n} type="button" aria-pressed={channels===n} className="viz-tab" onClick={()=>setChannels(n)}>{n===1?'Grayscale':'RGB'}</button>)}
    </div>
    <label className="lab-range">Images in the batch · {batch}
      <input type="range" min="1" max="4" value={batch} onChange={event=>setBatch(Number(event.target.value))} />
    </label>
    <div className="batch-grid">
      {Array.from({length:batch},(_,image)=><div key={image}>
        <strong>Image {image+1}</strong>
        <div className="channel-planes">
          {(channels===1?['Gray']:['R','G','B']).map(channel=><div key={channel}>
            <div className="sample-plane" data-channel={channel}>{Array.from({length:9},(_,i)=><i key={i} />)}</div>{channel}
          </div>)}
        </div>
      </div>)}
    </div>
    <output>{batch} × 3 × 3 × {channels} = {batch*9*channels} values</output>
    <p className="viz-note">Each square represents one measurement. RGB stores three measurements at the same pixel, one for each color channel.</p>
  </figure>
}

export function StrideLab() {
  const [stride, setStride] = useState(1)
  const [padding, setPadding] = useState(0)
  const [position, setPosition] = useState(0)
  const size = 5 + 2 * padding
  const side = Math.floor((size-3)/stride)+1
  const x = position % side * stride
  const y = Math.floor(position / side) * stride
  return <figure className="viz-card">
    <figcaption>Which Pixels Produce This Output?</figcaption>
    <div className="viz-tabs">
      {[1,2].map(n=><button key={n} className="viz-tab" type="button" aria-pressed={stride===n} onClick={()=>{setStride(n);setPosition(0)}}>Stride {n}</button>)}
      <button className="viz-tab" type="button" aria-pressed={padding===1} onClick={()=>{setPadding(1-padding);setPosition(0)}}>Pad each side by 1</button>
    </div>
    <p className="viz-note">Choose an output cell to highlight the 3 × 3 input patch it uses. The dashed border marks added padding. Output numbers identify positions, not pixel intensities.</p>
    <div className="matrix-pair">
      <div><strong>Input · {size} × {size}</strong>
        <div className="patch-view" style={{gridTemplateColumns:`repeat(${size}, 1fr)`}}>
          {Array.from({length:size*size},(_,i)=>{
            const col=i%size
            const row=Math.floor(i/size)
            return <i key={i} data-padding={col<padding||row<padding||col>=size-padding||row>=size-padding}
              data-covered={col>=x&&col<x+3&&row>=y&&row<y+3} />
          })}
        </div>
      </div>
      <div><strong>Output · {side} × {side}</strong>
        <div className="patch-view" style={{gridTemplateColumns:`repeat(${side}, 1fr)`}}>
          {Array.from({length:side*side},(_,i)=><button type="button" key={i} aria-label={`Output row ${Math.floor(i/side)+1}, column ${i%side+1}`}
            aria-pressed={position===i} onClick={()=>setPosition(i)}>{i+1}</button>)}
        </div>
      </div>
    </div>
    <output>The filter fits in {side} positions per axis, producing {side*side} values.</output>
  </figure>
}
