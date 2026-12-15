import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type { Database } from '#/lib/database.types'
import { getSupabaseBrowserClient } from '#/lib/supabase'

type PlayerProfile = Database['public']['Tables']['player_profiles']['Row']

type AuthContextValue = {
  configured: boolean
  ready: boolean
  user: User | null
  profile: PlayerProfile | null
  profileError: string | null
  refreshProfile: () => Promise<void>
  signOut: () => Promise<{ error: string | null }>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [configured, setConfigured] = useState(false)
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<PlayerProfile | null>(null)
  const [profileError, setProfileError] = useState<string | null>(null)

  const loadProfile = useCallback(async (userId: string) => {
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      setProfile(null)
      setProfileError('Authentication service is not configured.')
      return
    }

    const { data, error } = await supabase
      .from('player_profiles')
      .select(
        'id, username, display_name, account_status, created_at, updated_at',
      )
      .eq('id', userId)
      .maybeSingle()

    if (error) {
      setProfile(null)
      setProfileError('Unable to load your player profile. Please try again.')
      return
    }

    setProfile(data)
    setProfileError(
      data
        ? null
        : 'Your player profile is not available. Contact support before continuing.',
    )
  }, [])

  useEffect(() => {
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      setConfigured(false)
      setReady(true)
      return
    }

    setConfigured(true)
    let active = true
    const isActive = () => active

    void supabase.auth.getSession().then(async ({ data, error }) => {
      if (!active) return

      if (error) {
        setProfileError('Unable to verify your session. Please sign in again.')
        setReady(true)
        return
      }

      setSession(data.session)
      if (data.session?.user) {
        await loadProfile(data.session.user.id)
      }
      if (isActive()) setReady(true)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return

      setSession(nextSession)
      if (nextSession?.user) {
        setReady(false)
        queueMicrotask(() => {
          void loadProfile(nextSession.user.id).finally(() => {
            if (isActive()) setReady(true)
          })
        })
      } else {
        setProfile(null)
        setProfileError(null)
        setReady(true)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const refreshProfile = useCallback(async () => {
    if (session?.user) {
      await loadProfile(session.user.id)
    }
  }, [loadProfile, session?.user])

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient()

    if (!supabase) {
      return { error: 'Authentication service is not configured.' }
    }

    const { error } = await supabase.auth.signOut()
    return { error: error?.message ?? null }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      ready,
      user: session?.user ?? null,
      profile,
      profileError,
      refreshProfile,
      signOut,
    }),
    [
      configured,
      profile,
      profileError,
      ready,
      refreshProfile,
      session?.user,
      signOut,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
