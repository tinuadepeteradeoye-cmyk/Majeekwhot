import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/responsible-gaming')({
  component: ResponsibleGamingPage,
})

function ResponsibleGamingPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">Play well</span>
      <h1>Responsible gaming</h1>
      <p>
        MajeekWhot is being built for free-to-play entertainment. We want games
        to stay enjoyable, balanced, and safe for everyone who is eligible to
        participate.
      </p>
      <h2>Free to play, virtual coins only</h2>
      <p>
        Virtual coins are for in-game use only. They are not money, cannot be
        redeemed for cash, and do not represent a cash balance. Real-money
        deposits, stakes, and payouts are not enabled.
      </p>
      <h2>Take a break when you need one</h2>
      <p>
        Set healthy limits around your screen time, take regular breaks, and
        step away if play stops feeling fun. The platform’s account controls are
        not yet available while authentication is being built.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ✦
        </span>
        <div>
          <strong>Not a real-money gaming service</strong>
          No cash play or cash prizes are available. Any future regulated
          features will remain disabled until required approvals are verified.
        </div>
      </div>
    </section>
  )
}
