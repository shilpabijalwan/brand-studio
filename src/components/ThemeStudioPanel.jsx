import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Button } from './Button.jsx'
import { NEUTRAL_KEY_TO_CSS_VAR, NEUTRAL_LABELS } from '../theme/neutralKeys.js'
import { hexToHslNumbers, hexToHslTriplet, hslNumbersToHex, hslTripletToHex } from '../theme/colorUtils.js'
import { copyTextToClipboard } from '../utils/clipboardCopy.js'
import './ThemeStudioPanel.css'

const NEUTRAL_KEYS = Object.keys(NEUTRAL_KEY_TO_CSS_VAR)

function updateNeutral(mode, key, value, setDraft) {
  setDraft((prev) => ({
    ...prev,
    [mode]: {
      ...prev[mode],
      [key]: value,
    },
  }))
}

function updateBrand(brandId, patch, setDraft) {
  setDraft((prev) => ({
    ...prev,
    brands: prev.brands.map((b) => (b.id === brandId ? { ...b, ...patch } : b)),
  }))
}

function CopyHexButton({ label, hex }) {
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!done) return undefined
    const id = window.setTimeout(() => setDone(false), 1500)
    return () => window.clearTimeout(id)
  }, [done])

  const handleClick = () => {
    void copyTextToClipboard(hex).then((ok) => {
      if (ok) setDone(true)
    })
  }

  return (
    <button
      type="button"
      className={`theme-studio__copy${done ? ' theme-studio__copy--done' : ''}`}
      onClick={handleClick}
      aria-label={done ? `Copied ${hex}` : `${label}, copy hex ${hex}`}
    >
      {done ? 'Copied' : 'Copy'}
    </button>
  )
}

/**
 * Local-only color studio: color pickers + tabs. Updates CSS variables live.
 */
export function ThemeStudioPanel({ draft, setDraft, onReset }) {
  const formId = useId()
  const tabRefs = useRef([])
  const [toast, setToast] = useState(null)
  const [neutralMode, setNeutralMode] = useState('light')
  const toastTimer = useRef(0)

  const showToast = useCallback((message) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(null), 2800)
  }, [])

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current)
  }, [])

  const handleReset = useCallback(() => {
    onReset()
    showToast('Palette restored to bundled defaults.')
  }, [onReset, showToast])

  const brandIds = useMemo(() => draft.brands.map((b) => b.id), [draft.brands])

  const onTabKeyDown = useCallback(
    (e, index) => {
      const n = brandIds.length
      if (n === 0) return
      let next = null
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = index + 1
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = index - 1
      } else if (e.key === 'Home') {
        next = 0
      } else if (e.key === 'End') {
        next = n - 1
      }
      if (next !== null) {
        e.preventDefault()
        const i = ((next % n) + n) % n
        const id = brandIds[i]
        setDraft((prev) => ({ ...prev, activeBrandId: id }))
        requestAnimationFrame(() => tabRefs.current[i]?.focus())
      }
    },
    [brandIds, setDraft],
  )

  const activeBrand = draft.brands.find((b) => b.id === draft.activeBrandId)

  return (
    <section id="studio" className="theme-studio" aria-labelledby={`${formId}-title`}>
      <div className="theme-studio__head">
        <div className="theme-studio__head-text">
          <p className="theme-studio__eyebrow">Design tokens</p>
          <h2 className="theme-studio__title" id={`${formId}-title`}>
            Theme studio
          </h2>
          <p className="theme-studio__subtitle">
            Native color pickers and sliders. <strong>Reset</strong> restores defaults. Neutrals:
            switch light / dark below.
          </p>
        </div>
        <div className="theme-studio__toolbar">
          {activeBrand ? (
            <span className="theme-studio__live-badge" title="Currently driving the UI">
              <span className="theme-studio__live-dot" aria-hidden="true" />
              Active: {activeBrand.label}
            </span>
          ) : null}
          <Button type="button" variant="secondary" onClick={handleReset}>
            Reset to defaults
          </Button>
        </div>
      </div>

      {toast ? (
        <div className="theme-studio__toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}

      <div className="theme-studio__grid">
        <fieldset className="theme-studio__fieldset theme-studio__fieldset--wide theme-studio__reveal">
          <legend className="theme-studio__legend">Brand presets</legend>
          <p className="theme-studio__hint">
            Choose which preset drives the UI, then set its main color (or fine‑tune with the
            sliders). Strong, muted, and subtle ramps still come from CSS using the same hue.
          </p>

          <div
            className="theme-studio__tabs"
            role="tablist"
            aria-label="Active brand preset"
          >
            {draft.brands.map((b, index) => {
              const active = draft.activeBrandId === b.id
              const tabHex = hslNumbersToHex(b.hue, b.saturation, b.lightness)
              return (
                <button
                  key={b.id}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`${b.label}, ${tabHex}`}
                  id={`${formId}-tab-${b.id}`}
                  className={`theme-studio__tab theme-studio__tab--swatch-only${
                    active ? ' theme-studio__tab--active' : ''
                  }`}
                  onClick={() => setDraft((prev) => ({ ...prev, activeBrandId: b.id }))}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                >
                  <span
                    className="theme-studio__tab-swatch"
                    style={{
                      backgroundColor: `hsl(${b.hue} ${b.saturation}% ${b.lightness}%)`,
                    }}
                  />
                </button>
              )
            })}
          </div>

          <div className="theme-studio__brand-cards">
            {draft.brands.map((b) => {
              const hex = hslNumbersToHex(b.hue, b.saturation, b.lightness)
              const isActive = draft.activeBrandId === b.id
              return (
                <div
                  key={b.id}
                  className={`theme-studio__brand-card theme-studio__reveal-child${
                    isActive ? ' theme-studio__brand-card--active' : ''
                  }`}
                >
                  <div className="theme-studio__brand-card-top">
                    <label className="theme-studio__picker-hit" htmlFor={`${formId}-brand-${b.id}-color`}>
                      <span className="theme-studio__visually-hidden">Main color for this preset</span>
                      <input
                        id={`${formId}-brand-${b.id}-color`}
                        className="theme-studio__picker theme-studio__picker--hero"
                        type="color"
                        value={hex}
                        onChange={(e) => {
                          const { h, s, l } = hexToHslNumbers(e.target.value)
                          updateBrand(b.id, { hue: h, saturation: s, lightness: l }, setDraft)
                        }}
                      />
                    </label>
                    <div className="theme-studio__brand-meta">
                      <div className="theme-studio__brand-meta-row">
                        <CopyHexButton label={`Brand color ${hex}`} hex={hex} />
                      </div>
                      <input
                        className="theme-studio__input theme-studio__input--label"
                        type="text"
                        value={b.label}
                        onChange={(e) => updateBrand(b.id, { label: e.target.value }, setDraft)}
                        aria-label="Display name for this preset"
                      />
                    </div>
                  </div>

                  <div className="theme-studio__sliders" aria-label={`HSL fine tune for ${hex}`}>
                    <div className="theme-studio__slider-row">
                      <label className="theme-studio__slider-label" htmlFor={`${formId}-brand-${b.id}-h`}>
                        Hue
                      </label>
                      <input
                        id={`${formId}-brand-${b.id}-h`}
                        className="theme-studio__range"
                        type="range"
                        min={0}
                        max={360}
                        value={b.hue}
                        onChange={(e) =>
                          updateBrand(b.id, { hue: Number(e.target.value) }, setDraft)
                        }
                      />
                      <span className="theme-studio__slider-value">{b.hue}°</span>
                    </div>
                    <div className="theme-studio__slider-row">
                      <label className="theme-studio__slider-label" htmlFor={`${formId}-brand-${b.id}-s`}>
                        Saturation
                      </label>
                      <input
                        id={`${formId}-brand-${b.id}-s`}
                        className="theme-studio__range"
                        type="range"
                        min={0}
                        max={100}
                        value={b.saturation}
                        onChange={(e) =>
                          updateBrand(b.id, { saturation: Number(e.target.value) }, setDraft)
                        }
                      />
                      <span className="theme-studio__slider-value">{b.saturation}%</span>
                    </div>
                    <div className="theme-studio__slider-row">
                      <label className="theme-studio__slider-label" htmlFor={`${formId}-brand-${b.id}-l`}>
                        Lightness
                      </label>
                      <input
                        id={`${formId}-brand-${b.id}-l`}
                        className="theme-studio__range"
                        type="range"
                        min={0}
                        max={100}
                        value={b.lightness}
                        onChange={(e) =>
                          updateBrand(b.id, { lightness: Number(e.target.value) }, setDraft)
                        }
                      />
                      <span className="theme-studio__slider-value">{b.lightness}%</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="theme-studio__fieldset theme-studio__fieldset--neutrals theme-studio__reveal theme-studio__reveal--delay-1">
          <legend className="theme-studio__legend">Neutrals</legend>
          <div
            className="theme-studio__segment"
            role="tablist"
            aria-label="Neutral colors for light or dark appearance"
          >
            <button
              type="button"
              role="tab"
              aria-selected={neutralMode === 'light'}
              className={`theme-studio__segment-btn${
                neutralMode === 'light' ? ' theme-studio__segment-btn--active' : ''
              }`}
              onClick={() => setNeutralMode('light')}
            >
              Light theme
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={neutralMode === 'dark'}
              className={`theme-studio__segment-btn${
                neutralMode === 'dark' ? ' theme-studio__segment-btn--active' : ''
              }`}
              onClick={() => setNeutralMode('dark')}
            >
              Dark theme
            </button>
          </div>
          <p className="theme-studio__hint">
            {neutralMode === 'light'
              ? 'Surfaces and text for light UI. Click swatch to pick a color; copy hex for hand-off.'
              : 'Same roles when the OS prefers dark mode.'}
          </p>
          <ul className="theme-studio__neutral-grid">
            {NEUTRAL_KEYS.map((key) => {
              const hex = hslTripletToHex(draft[neutralMode][key])
              const mode = neutralMode
              return (
                <li key={`${mode}-${key}`} className="theme-studio__neutral-card">
                  <div className="theme-studio__neutral-card-head">
                    <span className="theme-studio__neutral-name">{NEUTRAL_LABELS[key]}</span>
                    <code className="theme-studio__neutral-triplet">{draft[mode][key]}</code>
                  </div>
                  <div className="theme-studio__neutral-picker-row">
                    <label className="theme-studio__neutral-picker-line" htmlFor={`${formId}-${mode}-${key}`}>
                      <span className="theme-studio__visually-hidden">
                        {NEUTRAL_LABELS[key]} {mode}
                      </span>
                      <input
                        id={`${formId}-${mode}-${key}`}
                        className="theme-studio__picker theme-studio__picker--row"
                        type="color"
                        value={hex}
                        onChange={(e) =>
                          updateNeutral(mode, key, hexToHslTriplet(e.target.value), setDraft)
                        }
                      />
                      <span className="theme-studio__neutral-hex">{hex}</span>
                    </label>
                    <CopyHexButton label={NEUTRAL_LABELS[key]} hex={hex} />
                  </div>
                </li>
              )
            })}
          </ul>
        </fieldset>
      </div>
    </section>
  )
}
