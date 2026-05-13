import { NEUTRAL_KEY_TO_CSS_VAR } from './neutralKeys.js'

function prefersDarkScheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function activeBrand(theme) {
  const match = theme.brands.find((b) => b.id === theme.activeBrandId)
  return match ?? theme.brands[0] ?? null
}

/**
 * Writes brand HSL ingredients and neutral colors onto `root` (usually document.documentElement).
 * Components keep using the same CSS variables; light vs dark neutrals follow the OS color scheme.
 */
export function applyBrandingTheme(root, theme) {
  const brand = activeBrand(theme)
  if (!brand) return

  root.style.setProperty('--brand-hue', String(brand.hue))
  root.style.setProperty('--brand-saturation', `${brand.saturation}%`)
  root.style.setProperty('--brand-lightness', `${brand.lightness}%`)

  const neutrals = prefersDarkScheme() ? theme.dark : theme.light
  for (const [key, cssVar] of Object.entries(NEUTRAL_KEY_TO_CSS_VAR)) {
    const raw = neutrals[key]
    if (typeof raw === 'string' && raw.trim()) {
      const t = raw.trim()
      const value = t.startsWith('#') ? t : `hsl(${t})`
      root.style.setProperty(cssVar, value)
    }
  }
}

export function subscribeColorScheme(onChange) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  const handler = () => onChange(prefersDarkScheme())
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}
