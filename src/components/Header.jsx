import './Header.css'

/**
 * Top bar: uses surface + border tokens; logo mark uses the brand ramp.
 */
export function Header() {
  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner">
        <a className="site-header__logo" href="/">
          <span className="site-header__mark" aria-hidden="true" />
          <span className="site-header__title">Brand Studio</span>
        </a>
        {/* <nav className="site-header__nav" aria-label="Primary">
          <a className="site-header__link" href="#studio">
            Tokens
          </a>
          <a className="site-header__link" href="#actions">
            Actions
          </a>
        </nav> */}
      </div>
    </header>
  )
}
