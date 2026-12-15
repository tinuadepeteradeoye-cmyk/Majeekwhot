import { useEffect, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Brand } from '#/components/Brand'
import { AuthMessage } from '#/features/auth/AuthMessage'
import { getSupabaseBrowserClient } from '#/lib/supabase'

export const Route = createFileRoute('/auth/callback')({
  component: AuthCallbackPage,
})

function AuthCallbackPage() {
  const navigate = useNavigate()
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function completeSignIn() {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) {
        setError('Authentication service is not configured.')
        return
      }

      const params = new URLSearchParams(window.location.search)
      const code = params.get('code')
      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code)
        if (exchangeError) {
          setError('This verification link is invalid or has expired.')
          return
        }
      }

      const { data, error: sessionError } = await supabase.auth.getSession()
      if (sessionError || !data.session) {
        setError('This verification link is invalid or has expired.')
        return
      }

      const destination =
        params.get('next') === '/reset-password'
          ? '/reset-password'
          : '/dashboard'
      if (active) await navigate({ to: destination, replace: true })
    }

    void completeSignIn()
    return () => {
      active = false
    }
  }, [navigate])

  return (
    <section className="auth-layout">
      <div aria-live="polite" className="auth-card">
        <Brand />
        <span className="page-kicker">Secure account link</span>
        <h1>Verifying your link…</h1>
        {error && <AuthMessage error>{error}</AuthMessage>}
      </div>
    </section>
  )
}
