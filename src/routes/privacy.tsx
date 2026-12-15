import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/privacy')({
  component: PrivacyPage,
})

function PrivacyPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">Your information</span>
      <h1>Privacy</h1>
      <p>MajeekWhot is a product of NaijaGamers Limited (RC 8730245).</p>
      <p>
        The privacy policy is not yet finalized or published. This foundation
        does not collect account credentials or personal profile details.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ✦
        </span>
        <div>
          <strong>Privacy policy pending review</strong>A reviewed policy will
          be available before registration or other personal-data services are
          enabled.
        </div>
      </div>
    </section>
  )
}
