import { Link } from '@tanstack/react-router'
import { Brand } from './Brand'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Brand />
          <p>
            A home for Nigerian card-game culture and friendly competition.
            Built to play fair, play responsibly, and keep the game joyful.
          </p>
        </div>
        <nav aria-label="Footer navigation" className="footer-links">
          <Link className="footer-link" to="/games">
            Games
          </Link>
          <Link className="footer-link" to="/tournaments">
            Tournaments
          </Link>
          <Link className="footer-link" to="/responsible-gaming">
            Responsible gaming
          </Link>
          <Link className="footer-link" to="/terms">
            Terms
          </Link>
          <Link className="footer-link" to="/privacy">
            Privacy
          </Link>
        </nav>
      </div>
      <div className="container footer-bottom">
        <span>
          © {new Date().getFullYear()} <strong>NaijaGamers Limited</strong> (RC
          8730245) · MajeekWhot
        </span>
        <span>Free to play · Virtual coins only · No cash play</span>
      </div>
    </footer>
  )
}
