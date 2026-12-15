import { Link } from '@tanstack/react-router'

export function Brand() {
  return (
    <Link aria-label="MajeekWhot home" className="brand" to="/">
      <span aria-hidden="true" className="brand-mark">
        <svg fill="none" viewBox="0 0 24 24">
          <path
            d="M5 18V6l7 8 7-8v12"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
          <path
            d="M4 20h16"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.5"
          />
        </svg>
      </span>
      <span className="brand-wordmark">
        MAJEEK<span>WHOT</span>
      </span>
    </Link>
  )
}
