import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/wallet')({
  component: WalletPage,
})

function WalletPage() {
  return (
    <section className="content-page">
      <span className="page-kicker">Wallet</span>
      <h1>Payments are not available yet.</h1>
      <p>
        MajeekWhot does not currently accept bank transfers or hold real-money
        balances. No payment instructions, account details, or deposit
        confirmations are provided here.
      </p>
      <div className="service-panel">
        <span aria-hidden="true" className="service-icon">
          ✦
        </span>
        <div>
          <strong>Manual bank-transfer flow is not active</strong>A future flow
          requires secure accounts, verified regulatory and payment approvals,
          staff reconciliation against bank records, and an immutable audited
          ledger. Do not send funds to any account claiming to represent
          MajeekWhot.
        </div>
      </div>
    </section>
  )
}
