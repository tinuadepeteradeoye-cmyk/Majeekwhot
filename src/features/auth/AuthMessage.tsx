export function AuthMessage({
  children,
  error = false,
}: {
  children: string
  error?: boolean
}) {
  return (
    <p
      aria-live={error ? 'assertive' : 'polite'}
      className={`auth-message${error ? ' auth-message-error' : ''}`}
      role={error ? 'alert' : 'status'}
    >
      {children}
    </p>
  )
}
