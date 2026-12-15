import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { AuthMessage } from './AuthMessage'
import { useAuth } from './AuthProvider'

export function AuthActions() {
  const { ready, user, signOut } = useAuth()
  const [error, setError] = useState('')

  if (!ready || !user) {
    return (
      <>
        <Link className="button button-quiet" to="/login">
          Log in
        </Link>
        <Link className="button button-primary" to="/register">
          Join the table
        </Link>
      </>
    )
  }

  async function handleSignOut() {
    const result = await signOut()
    setError(result.error ?? '')
  }

  return (
    <>
      <Link
        aria-label="Player profile"
        className="button button-quiet"
        to="/dashboard"
      >
        Player hub
      </Link>
      <button
        className="button button-primary"
        onClick={handleSignOut}
        type="button"
      >
        Log out
      </button>
      {error && <AuthMessage error>{error}</AuthMessage>}
    </>
  )
}
