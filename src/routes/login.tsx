import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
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
    const password = String(form.get('password') ?? '')
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      setError(true)
      setMessage(
        'Authentication is not configured. Add the public Supabase URL and anon key, then try again.',
      )
      setBusy(false)
      return
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError(true)
      setMessage(
        signInError.message === 'Invalid login credentials'
          ? 'Email or password is incorrect.'
          : signInError.message,
      )
      setBusy(false)
      return
    }

    await navigate({ to: '/dashboard' })
  }

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Welcome back</span>
        <h1>Log in</h1>
        <p>Sign in with the email address you used to join the table.</p>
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
          <label className="form-group">
            <span className="form-label">Password</span>
            <input
              autoComplete="current-password"
              className="form-input"
              minLength={12}
              name="password"
              required
              type="password"
            />
          </label>
          <div className="form-trailing-link">
            <Link to="/forgot-password">Forgot password?</Link>
          </div>
          <button
            className="button button-primary form-submit"
            disabled={busy}
            type="submit"
          >
            {busy ? 'Signing in…' : 'Log in'}
          </button>
          {message && <AuthMessage error={error}>{message}</AuthMessage>}
        </form>
        <div className="auth-links">
          <Link to="/register">Create an account</Link>
          <Link to="/">Back to MajeekWhot</Link>
        </div>
      </div>
    </section>
  )
}
