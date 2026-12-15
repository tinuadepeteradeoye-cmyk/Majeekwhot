import { useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/register')({
  component: RegisterPage,
})

function RegisterPage() {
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
    const displayName = String(form.get('displayName') ?? '').trim()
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

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (signUpError) {
      setError(true)
      setMessage(signUpError.message)
      setBusy(false)
      return
    }

    if (data.session) {
      await navigate({ to: '/dashboard' })
      return
    }

    setMessage(
      'If the address can be registered, check its inbox for a verification link to finish creating your account.',
    )
    setBusy(false)
  }

  return (
    <section className="auth-layout">
      <div className="auth-card">
        <Brand />
        <span className="page-kicker">Make yourself at home</span>
        <h1>Join the table</h1>
        <p>
          Create your web account. Mobile platform accounts remain separate.
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-group">
            <span className="form-label">Display name</span>
            <input
              autoComplete="nickname"
              className="form-input"
              maxLength={40}
              minLength={2}
              name="displayName"
              required
              type="text"
            />
          </label>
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
              autoComplete="new-password"
              className="form-input"
              minLength={12}
              name="password"
              required
              type="password"
            />
            <span className="form-hint">Use at least 12 characters.</span>
          </label>
          <button
            className="button button-primary form-submit"
            disabled={busy}
            type="submit"
          >
            {busy ? 'Creating account…' : 'Create account'}
          </button>
          {message && <AuthMessage error={error}>{message}</AuthMessage>}
        </form>
        <div className="auth-links">
          <Link to="/login">Already have an account? Log in</Link>
          <Link to="/">Back to MajeekWhot</Link>
        </div>
      </div>
    </section>
  )
}
