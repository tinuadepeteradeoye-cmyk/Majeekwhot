import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { useAuth } from '#/features/auth/AuthProvider'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/reset-password')({
  component: ResetPasswordPage,
})

function ResetPasswordPage() {
  const navigate = useNavigate()
  const { ready, user } = useAuth()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    setError(false)

    const form = new FormData(event.currentTarget)
    const password = String(form.get('password') ?? '')
    const confirmation = String(form.get('confirmation') ?? '')

    if (password !== confirmation) {
      setError(true)
      setMessage('The passwords do not match.')
      setBusy(false)
      return
    }

    const supabase = getSupabaseBrowserClient()
    if (!supabase) {
      setError(true)
      setMessage('Authentication service is not configured.')
      setBusy(false)
      return
    }

    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(true)
      setMessage(updateError.message)
      setBusy(false)
      return
    }

    await navigate({ to: '/dashboard', replace: true })
  }

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Account recovery</span>
        <h1>Choose a new password</h1>
        {!ready ? (
          <p>Verifying your recovery session…</p>
        ) : !user ? (
          <>
            <p>Your recovery link has expired or is no longer valid.</p>
            <div className="auth-links">
              <Link to="/forgot-password">Request another recovery link</Link>
            </div>
          </>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="form-group">
              <span className="form-label">New password</span>
              <input
                autoComplete="new-password"
                className="form-input"
                minLength={12}
                name="password"
                required
                type="password"
              />
            </label>
            <label className="form-group">
              <span className="form-label">Confirm new password</span>
              <input
                autoComplete="new-password"
                className="form-input"
                minLength={12}
                name="confirmation"
                required
                type="password"
              />
            </label>
            <button
              className="button button-primary form-submit"
              disabled={busy}
              type="submit"
            >
              {busy ? 'Updating…' : 'Update password'}
            </button>
            {message && <AuthMessage error={error}>{message}</AuthMessage>}
          </form>
        )}
      </div>
    </section>
  )
}
