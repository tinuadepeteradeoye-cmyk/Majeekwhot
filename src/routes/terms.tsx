import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/terms')({
  component: TermsPage,
})

function TermsPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">Legal information</span>
      <h1>Terms and conditions</h1>
      <p>MajeekWhot is a product of NaijaGamers Limited (RC 8730245).</p>
      <p>
        The platform terms are not yet finalized or published. Do not create an
        account or use this early foundation as a live gaming service.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ✦
        </span>
        <div>
          <strong>Draft pending legal review</strong>
          Final terms will be published before account services or gameplay
          launch.
        </div>
      </div>
    </section>
  )
}
