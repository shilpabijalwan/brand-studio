/**
 * Convert HSL (0–360, 0–100, 0–100) to #rrggbb for <input type="color">.
 */
export function hslNumbersToHex(h, s, l) {
  const hue = ((Number(h) % 360) + 360) % 360
  const sat = Math.min(100, Math.max(0, Number(s)))
  const light = Math.min(100, Math.max(0, Number(l)))
  const hh = hue / 360
  const ss = sat / 100
  const ll = light / 100

  let r
  let g
  let b
  if (ss === 0) {
    r = g = b = ll
  } else {
    const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss
    const p = 2 * ll - q
    r = hueToRgb(p, q, hh + 1 / 3)
    g = hueToRgb(p, q, hh)
    b = hueToRgb(p, q, hh - 1 / 3)
  }
  return rgbToHex(Math.round(r * 255), Math.round(g * 255), Math.round(b * 255))
}

function hueToRgb(p, q, t) {
  let tt = t
  if (tt < 0) tt += 1
  if (tt > 1) tt -= 1
  if (tt < 1 / 6) return p + (q - p) * 6 * tt
  if (tt < 1 / 2) return q
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
  return p
}

function rgbToHex(r, g, b) {
  const to = (n) => n.toString(16).padStart(2, '0')
  return `#${to(r)}${to(g)}${to(b)}`
}

/**
 * Parse #rgb or #rrggbb → HSL numbers for theme JSON.
 */
export function hexToHslNumbers(hex) {
  const n = normalizeHex(hex)
  if (n === null) return { h: 0, s: 0, l: 50 }
  const r = n >> 16
  const g = (n >> 8) & 0xff
  const b = n & 0xff
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const d = max - min
  let h = 0
  const l = (max + min) / 2
  let s = 0
  if (d > 1e-6) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6
        break
      case gn:
        h = ((bn - rn) / d + 2) / 6
        break
      default:
        h = ((rn - gn) / d + 4) / 6
        break
    }
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

function normalizeHex(hex) {
  if (typeof hex !== 'string') return null
  let h = hex.trim()
  if (!h.startsWith('#')) return null
  h = h.slice(1)
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]
  }
  if (h.length !== 6 || !/^[0-9a-fA-F]+$/.test(h)) return null
  return parseInt(h, 16)
}

/**
 * Parse stored neutral "222 22% 14%" → #rrggbb for color input.
 */
export function hslTripletToHex(triplet) {
  if (typeof triplet !== 'string') return '#808080'
  const m = triplet.trim().match(
    /^(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)%\s+(-?\d+(?:\.\d+)?)%$/,
  )
  if (!m) return '#808080'
  return hslNumbersToHex(Number(m[1]), Number(m[2]), Number(m[3]))
}

/**
 * Color input value → stored HSL triple string.
 */
export function hexToHslTriplet(hex) {
  const { h, s, l } = hexToHslNumbers(hex)
  return `${h} ${s}% ${l}%`
}

function clampChannel(n, min = 0, max = 100) {
  return Math.min(max, Math.max(min, Number(n)))
}

/**
 * Brand ramp HSL + hex — matches `src/styles/branding.css` (light :root + dark muted/subtle overrides).
 */
export function getBrandRampCodes(brand, prefersDarkScheme = false) {
  const h = ((Number(brand.hue) % 360) + 360) % 360
  const s = clampChannel(brand.saturation)
  const l = clampChannel(brand.lightness)

  const brandHsl = { h, s, l }
  const strongHsl = { h, s, l: clampChannel(l - 8) }

  let mutedHsl
  let subtleHsl
  if (prefersDarkScheme) {
    mutedHsl = { h, s: clampChannel(s - 10), l: clampChannel(l + 8) }
    subtleHsl = { h, s: clampChannel(s - 15), l: clampChannel(l - 6) }
  } else {
    mutedHsl = { h, s: clampChannel(s - 18), l: clampChannel(l + 32) }
    subtleHsl = { h, s: clampChannel(s - 25), l: clampChannel(l + 38) }
  }

  const pack = (x) => ({
    hsl: `${Math.round(x.h)} ${Math.round(x.s)}% ${Math.round(x.l)}%`,
    hex: hslNumbersToHex(x.h, x.s, x.l),
  })

  return {
    brand: pack(brandHsl),
    strong: pack(strongHsl),
    muted: pack(mutedHsl),
    subtle: pack(subtleHsl),
  }
}
