import { useCallback, useEffect, useMemo, useState } from 'react'
import { useBrandingTheme } from './hooks/useBrandingTheme.js'
import { Button } from './components/Button.jsx'
import { Footer } from './components/Footer.jsx'
import { Header } from './components/Header.jsx'
import { ThemeStudioPanel } from './components/ThemeStudioPanel.jsx'
import { getBrandRampCodes } from './theme/colorUtils.js'
import { copyTextToClipboard } from './utils/clipboardCopy.js'
import './App.css'

const RAMP_KEYS = ['brand', 'strong', 'muted', 'subtle']

const RAMP_LABELS = {
  brand: 'Brand',
  strong: 'Strong',
  muted: 'Muted',
  subtle: 'Subtle',
}

function MiniCopy({ value, label }) {
  const [done, setDone] = useState(false)

  const onClick = useCallback(() => {
    void copyTextToClipboard(value).then((ok) => {
      if (ok) {
        setDone(true)
        window.setTimeout(() => setDone(false), 1400)
      }
    })
  }, [value])

  return (
    <button
      type="button"
      className={`app__mini-copy${done ? ' app__mini-copy--done' : ''}`}
      onClick={onClick}
      aria-label={done ? `Copied ${value}` : `${label}: copy ${value}`}
    >
      {done ? 'Done' : 'Copy'}
    </button>
  )
}

export default function App() {
  const { draft, setDraft, reset } = useBrandingTheme()
  const [prefersDark, setPrefersDark] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    setPrefersDark(mq.matches)
    const onChange = () => setPrefersDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const activeBrand = useMemo(
    () => draft.brands.find((b) => b.id === draft.activeBrandId) ?? draft.brands[0],
    [draft.brands, draft.activeBrandId],
  )

  const activeBrandIdx = draft.brands.findIndex((b) => b.id === draft.activeBrandId)
  const previewPillLabel = activeBrand
    ? `${activeBrand.label}${activeBrandIdx >= 0 ? ` ${activeBrandIdx + 1}` : ''}`
    : '—'

  const ramp = useMemo(
    () => (activeBrand ? getBrandRampCodes(activeBrand, prefersDark) : null),
    [activeBrand, prefersDark],
  )

  return (
    <div className="app">
      <Header />

      <main className="app__main">
        <header className="app__intro">
          <p className="app__eyebrow">Brand system</p>
          <h1 className="app__title">Palette & preview</h1>
          <p className="app__lead">
            Edit tokens on the left; the preview on the right tracks your active brand ramp and
            component styles in real time.
          </p>
        </header>

        <div className="app__layout">
          <div className="app__workspace">
            <ThemeStudioPanel draft={draft} setDraft={setDraft} onReset={reset} />
          </div>

          <aside className="app__preview" aria-label="Live brand preview">
            <div className="app__preview-card">
              <div className="app__preview-head">
                <div>
                  <h2 className="app__preview-title" id="preview-heading">
                    Live preview
                  </h2>
                  <p className="app__preview-sub">
                    <span className="app__preview-pill">
                      <span className="app__preview-pill-swatch" aria-hidden="true" />
                      <span className="app__preview-pill-text">{previewPillLabel}</span>
                    </span>
                    <span className="app__preview-dot" aria-hidden="true">
                      ·
                    </span>
                    <span>{prefersDark ? 'Dark ramp (muted / subtle)' : 'Light ramp'}</span>
                  </p>
                </div>
              </div>

              {ramp ? (
                <>
                  <div className="app__ramp-strip" aria-hidden="true">
                    <div className="app__ramp-segment app__ramp-segment--brand" title="Brand" />
                    <div className="app__ramp-segment app__ramp-segment--strong" title="Strong" />
                    <div className="app__ramp-segment app__ramp-segment--muted" title="Muted" />
                    <div className="app__ramp-segment app__ramp-segment--subtle" title="Subtle" />
                  </div>

                  <div className="app__table-wrap">
                    <table className="app__ramp-table" aria-labelledby="preview-heading">
                      <thead>
                        <tr>
                          <th scope="col">Token</th>
                          <th scope="col">Sample</th>
                          <th scope="col">Hex</th>
                          <th scope="col">HSL</th>
                          <th scope="col">
                            <span className="app__visually-hidden">Copy</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {RAMP_KEYS.map((key) => {
                          const { hex, hsl } = ramp[key]
                          return (
                            <tr key={key}>
                              <td className="app__ramp-token">{RAMP_LABELS[key]}</td>
                              <td>
                                <span
                                  className={`app__ramp-dot app__ramp-dot--${key}`}
                                  aria-hidden="true"
                                />
                              </td>
                              <td>
                                <code className="app__ramp-mono">{hex}</code>
                              </td>
                              <td>
                                <code className="app__ramp-mono app__ramp-mono--muted">{hsl}</code>
                              </td>
                              <td>
                                <MiniCopy value={hex} label={RAMP_LABELS[key]} />
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : null}

              <div className="app__preview-actions" id="actions">
                <p className="app__preview-actions-label">Components</p>
                <div className="app__preview-buttons">
                  <Button variant="primary">Primary</Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  )
}
