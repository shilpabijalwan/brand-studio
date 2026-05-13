import './Button.css'

/** Only these class names exist in Button.css; anything else falls back to primary. */
const VARIANTS = ['primary', 'secondary', 'outline']

/**
 * Styled button; colors come from branding tokens (--color-brand, etc.).
 */
export function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...rest
}) {
  const safeVariant = VARIANTS.includes(variant) ? variant : 'primary'
  const classes = ['btn', `btn--${safeVariant}`, className].filter(Boolean).join(' ')

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  )
}
