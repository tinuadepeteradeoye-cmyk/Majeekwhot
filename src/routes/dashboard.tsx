import { useEffect, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { useAuth } from '#/features/auth/AuthProvider'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const navigate = useNavigate()
  const { configured, ready, user, profile, profileError, refreshProfile } =
    useAuth()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (ready && configured && !user) {
      void navigate({ to: '/login', replace: true })
    }
  }, [configured, navigate, ready, user])

  async function updateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!user) return

    setBusy(true)
    setMessage('')
    setError(false)

    const form = new FormData(event.currentTarget)
    const displayName = String(form.get('displayName') ?? '').trim()
    const username = String(form.get('username') ?? '')
      .trim()
      .toLowerCase()
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      setError(true)
      setMessage('Authentication service is not configured.')
      setBusy(false)
      return
    }

    const { error: updateError } = await supabase
      .from('player_profiles')
      .update({ display_name: displayName, username })
      .eq('id', user.id)

    if (updateError) {
      setError(true)
      setMessage(
        updateError.code === '23505'
          ? 'That username is already in use.'
          : updateError.message,
      )
      setBusy(false)
      return
    }

    await refreshProfile()
    setMessage('Your profile was updated.')
    setBusy(false)
  }

  if (!configured) {
    return (
      <section className="content-page">
        <span className="page-kicker">Player hub</span>
        <h1>Account services need setup.</h1>
        <p>
          Configure the public Supabase URL and anon key, then apply the player
          account migration to enable registration and profiles.
        </p>
        <p>
          <Link className="text-link" to="/login">
            Go to log in
          </Link>
        </p>
      </section>
    )
  }

  if (!ready || !user) {
    return (
      <section aria-live="polite" className="content-page">
        <span className="page-kicker">Player hub</span>
        <h1>Checking your account…</h1>
      </section>
    )
  }

  if (profileError || !profile) {
    return (
      <section className="content-page">
        <span className="page-kicker">Player hub</span>
        <h1>Your profile needs attention.</h1>
        <AuthMessage error>
          {profileError ?? 'Your player profile is not available.'}
        </AuthMessage>
        <p>Contact customer support before continuing.</p>
      </section>
    )
  }

  if (profile.account_status !== 'active') {
    return (
      <section className="content-page">
        <span className="page-kicker">Account status</span>
        <h1>This account cannot access player services.</h1>
        <p>Contact support if you believe this status is incorrect.</p>
      </section>
    )
  }

  return (
    <section className="content-page">
      <span className="page-kicker">Player hub</span>
      <h1>Welcome, {profile.display_name}.</h1>
      <p>
        Your verified web account is connected. Match history, notifications,
        and virtual wallet services remain under development.
      </p>
      <form className="profile-form" onSubmit={updateProfile}>
        <h2>Player profile</h2>
        <label className="form-group">
          <span className="form-label">Display name</span>
          <input
            className="form-input"
            defaultValue={profile.display_name}
            maxLength={40}
            minLength={2}
            name="displayName"
            required
          />
        </label>
        <label className="form-group">
          <span className="form-label">Username</span>
          <input
            className="form-input"
            defaultValue={profile.username}
            maxLength={20}
            minLength={3}
            name="username"
            pattern="[a-z0-9][a-z0-9_]{2,19}"
            required
          />
          <span className="form-hint">
            3–20 characters: lowercase letters, numbers, and underscores.
          </span>
        </label>
        <button className="button button-primary" disabled={busy} type="submit">
          {busy ? 'Saving…' : 'Save profile'}
        </button>
        {message && <AuthMessage error={error}>{message}</AuthMessage>}
      </form>
      <p>
        <Link className="text-link" to="/games">
          Explore the games <span aria-hidden="true">→</span>
        </Link>
      </p>
      <p>
        <Link className="text-link" to="/wallet">
          Payment availability <span aria-hidden="true">→</span>
        </Link>
      </p>
    </section>
  )
}
