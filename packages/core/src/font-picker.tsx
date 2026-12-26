import { X } from 'lucide-react'
import { useId, useLayoutEffect, useState } from 'react'

const fonts = [
  ['inter', 'Inter', "'Inter Variable', sans-serif"],
  ['fraunces', 'Fraunces', "'Fraunces Variable', Georgia, serif"],
  ['newsreader', 'Newsreader', "'Newsreader Variable', Georgia, serif"],
  ['literata', 'Literata', "'Literata Variable', Georgia, serif"],
  ['space-grotesk', 'Space Grotesk', "'Space Grotesk Variable', sans-serif"],
  ['bricolage', 'Bricolage Grotesque', "'Bricolage Grotesque Variable', sans-serif"],
  ['serif', 'Source Serif 4', "'Source Serif 4 Variable', Georgia, serif"],
  ['atkinson', 'Atkinson Hyperlegible Next', "'Atkinson Hyperlegible Next Variable', sans-serif"],
  ['geist', 'Geist', "'Geist Variable', sans-serif"],
] as const

type Font = typeof fonts[number][0]
type Scope = 'headings' | 'reading'

const fontFamily = (id: Font) => fonts.find(([value]) => value === id)?.[2] ?? "'Inter Variable', sans-serif"

const presets: { id: string; label: string; vibe: string; headings: Font; reading: Font }[] = [
  { id: 'editorial', label: 'Editorial', vibe: 'Warm magazine feel', headings: 'fraunces', reading: 'inter' },
  { id: 'bookish', label: 'Bookish', vibe: 'Long-form study guide', headings: 'newsreader', reading: 'literata' },
  { id: 'blueprint', label: 'Blueprint', vibe: 'Sharp technical manual', headings: 'space-grotesk', reading: 'inter' },
  { id: 'playful', label: 'Lab Notebook', vibe: 'Expressive & ultra-readable', headings: 'bricolage', reading: 'atkinson' },
  { id: 'classic', label: 'Academic', vibe: 'Quiet textbook calm', headings: 'serif', reading: 'serif' },
  { id: 'minimal', label: 'Minimal', vibe: 'Clean product docs', headings: 'geist', reading: 'geist' },
]

function savedFont(scope: Scope): Font {
  const fallback: Font = scope === 'headings' ? 'newsreader' : 'literata'
  try {
    const saved = localStorage.getItem(`scoops_font_${scope}`)
    return fonts.find(([id]) => id === saved)?.[0] ?? fallback
  } catch {
    return fallback
  }
}

export function FontPicker() {
  const id = useId()
  const [families, setFamilies] = useState(() => ({
    headings: savedFont('headings'),
    reading: savedFont('reading'),
  }))

  useLayoutEffect(() => {
    document.documentElement.dataset.headingFont = families.headings
    document.documentElement.dataset.readingFont = families.reading
  }, [families])

  function selectFont(scope: Scope, font: Font) {
    setFamilies((current) => ({ ...current, [scope]: font }))
    try { localStorage.setItem(`scoops_font_${scope}`, font) } catch { /* The selection still applies to this page. */ }
  }

  function applyPreset(headings: Font, reading: Font) {
    setFamilies({ headings, reading })
    try {
      localStorage.setItem('scoops_font_headings', headings)
      localStorage.setItem('scoops_font_reading', reading)
    } catch { /* The selection still applies to this page. */ }
  }

  return <>
    <button type="button" className="icon-button font-trigger" aria-label="Change fonts" title="Change fonts" popoverTarget={id}>Aa</button>
    <div id={id} popover="auto" className="font-picker" aria-labelledby={`${id}-title`}>
      <div className="font-picker-heading">
        <h2 id={`${id}-title`}>Try Font Pairings</h2>
        <button className="icon-button" type="button" aria-label="Close font picker" popoverTarget={id} popoverTargetAction="hide"><X size={17} aria-hidden="true" /></button>
      </div>
      <div className="font-presets" role="group" aria-label="Curated font pairings">
        {presets.map((preset) => {
          const active = families.headings === preset.headings && families.reading === preset.reading
          return <button
            key={preset.id}
            type="button"
            className="font-preset"
            aria-pressed={active}
            onClick={() => applyPreset(preset.headings, preset.reading)}
          >
            <span className="font-preset-meta">
              <strong>{preset.label}</strong>
              <span>{preset.vibe}</span>
            </span>
            <span className="font-preset-title" style={{ fontFamily: fontFamily(preset.headings) }}>
              From App to Hardware
            </span>
            <span className="font-preset-body" style={{ fontFamily: fontFamily(preset.reading) }}>
              A process calls <code>read(3, buf, 4096)</code> and waits for the kernel to copy 4&nbsp;KiB.
            </span>
          </button>
        })}
      </div>
      <div className="font-custom">
        <div className="font-custom-label">Mix &amp; Match</div>
        {([['headings', 'Headings'], ['reading', 'Body & Interface']] as const).map(([scope, label]) => <div className="font-choice" key={scope}>
          <label htmlFor={`${id}-${scope}`}>{label}</label>
          <select id={`${id}-${scope}`} name={scope} value={families[scope]} onChange={(event) => selectFont(scope, event.target.value as Font)}>
            {fonts.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </div>)}
      </div>
      <div className="font-sample">
        <h3>From App to Hardware</h3>
        <p>A program asks the kernel to read a file. Follow the 4&nbsp;KiB of data back to the app.</p>
      </div>
      <button type="button" className="font-reset" onClick={() => applyPreset('newsreader', 'literata')}>Reset to Bookish</button>
    </div>
  </>
}
