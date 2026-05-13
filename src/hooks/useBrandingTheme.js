import { useCallback, useEffect, useState } from 'react'
import { applyBrandingTheme, subscribeColorScheme } from '../theme/applyTheme.js'
import defaultTheme from '../theme/defaultTheme.json'

/**
 * In-memory theme only: edits apply to CSS variables live. Reset restores bundled defaults.
 */
export function useBrandingTheme() {
  const [draft, setDraft] = useState(() => structuredClone(defaultTheme))

  const apply = useCallback((theme) => {
    applyBrandingTheme(document.documentElement, theme)
  }, [])

  useEffect(() => {
    apply(draft)
  }, [draft, apply])

  useEffect(() => {
    return subscribeColorScheme(() => apply(draft))
  }, [draft, apply])

  const reset = useCallback(() => {
    setDraft(structuredClone(defaultTheme))
  }, [])

  return { draft, setDraft, reset }
}
