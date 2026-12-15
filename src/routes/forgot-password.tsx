import { useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/forgot-password')({
  component: ForgotPasswordPage,
})

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError(false)

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '')
      .trim()
      .toLowerCase()
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      setError(true)
      setMessage('Authentication service is not configured.')
      setBusy(false)
      return
    }

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(
      email,
      {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      },
    )

    if (resetError) {
      setError(true)
      setMessage(resetError.message)
      setBusy(false)
      return
    }

    setMessage(
      'If an account exists for that address, password-reset instructions will be sent.',
    )
    setBusy(false)
  }

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Account recovery</span>
        <h1>Reset your password</h1>
        <p>
          We’ll send a secure recovery link if an account matches the address.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-group">
            <span className="form-label">Email address</span>
            <input
              autoComplete="email"
              className="form-input"
              name="email"
              required
              type="email"
            />
          </label>
          <button
            className="button button-primary form-submit"
            disabled={busy}
            type="submit"
          >
            {busy ? 'Sending…' : 'Send recovery link'}
          </button>
          {message && <AuthMessage error={error}>{message}</AuthMessage>}
        </form>
        <div className="auth-links">
          <Link to="/login">Back to log in</Link>
        </div>
      </div>
    </section>
  )
}
