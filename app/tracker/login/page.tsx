"use client"

import { useState } from 'react'

export default function TrackerLogin() {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    // Read straight from the form so browser/password-manager autofill always counts
    const password = String(new FormData(e.currentTarget).get('password') || '')
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) {
        window.location.replace('/tracker')
        return
      }
      const data = await res.json().catch(() => ({}))
      setError(data.error || 'Could not sign in')
    } catch {
      setError('Could not reach the server. Check your connection.')
    }
    setBusy(false)
  }

  return (
    <main className="login-wrap">
      <style dangerouslySetInnerHTML={{ __html: `
        .login-wrap {
          min-height: 100vh; min-height: 100dvh;
          display: flex; align-items: center; justify-content: center;
          background: #FDF5EA; padding: 24px 16px;
          padding-top: max(24px, env(safe-area-inset-top));
          font-family: 'Source Sans 3', system-ui, sans-serif;
        }
        .login-card {
          width: 100%; max-width: 380px; background: #fff;
          border: 2px solid #e8d5c4; border-radius: 20px; padding: 32px 24px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.06);
        }
        .login-card h1 {
          font-family: 'Playfair Display', Georgia, serif; font-size: 28px;
          margin: 0 0 4px; color: #2d3748; text-align: center;
        }
        .login-card p { margin: 0 0 24px; color: #6b7280; text-align: center; }
        .login-card label { display: block; font-weight: 600; margin-bottom: 8px; color: #2d3748; }
        .login-card input {
          width: 100%; box-sizing: border-box; font-size: 16px; /* stops iOS zooming */
          padding: 14px 16px; border: 2px solid #e8d5c4; border-radius: 12px; background: #fffdfa;
        }
        .login-card input:focus { outline: none; border-color: #D8A7B1; }
        .login-card button {
          width: 100%; margin-top: 16px; min-height: 48px; font-size: 17px; font-weight: 600;
          border: 0; border-radius: 12px; background: #D8A7B1; color: #fff; cursor: pointer;
        }
        .login-card button:disabled { opacity: 0.6; }
        .login-error { color: #b91c1c; margin-top: 12px; text-align: center; }
      ` }} />
      <form className="login-card" onSubmit={submit}>
        <h1>Business Tracker</h1>
        <p>Lucy Scott Hair</p>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          name="password"
          autoFocus
          required
        />
        <button type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        {error && <div className="login-error" role="alert">{error}</div>}
      </form>
    </main>
  )
}
