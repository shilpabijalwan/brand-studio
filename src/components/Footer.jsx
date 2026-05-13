import './Footer.css'

/**
 * Page footer; subtle brand accent (decorative circle uses --color-brand).
 */
export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <p className="site-footer__copy">
          © {year} Brand Studio — tune live in Theme studio; ramp in{' '}
          <code className="site-footer__code">src/styles/branding.css</code>
        </p>
        <p className="site-footer__credit">
          Built and maintained by <strong>Shilpa Bijalwan</strong>
        </p>
        <div className="site-footer__accent" aria-hidden="true" />
      </div>
    </footer>
  )
}
