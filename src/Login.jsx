
import { useState } from 'react'
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  getIdTokenResult,
  signOut,
} from 'firebase/auth'

import { auth } from './firebase'
import './Login.css'

const OWNER_UID = 'Lda4ssGfnzZBAw7LVpYTgxj1eZ32'

export default function Login() {
  const [role, setRole] = useState('teacher')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      const user = credential.user

      // Owner can use either login option.
      if (user.uid === OWNER_UID) {
        return
      }

      // Other accounts must have a trusted Firebase custom claim.
      const token = await getIdTokenResult(user, true)
      const actualRole = token.claims.role

      if (actualRole !== role) {
        await signOut(auth)
        setError(
          `This account is not authorized for ${role} login.`
        )
        return
      }
    } catch (err) {
      const errors = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/user-not-found': 'Account not found.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/network-request-failed': 'Check your internet connection.',
      }

      setError(
        errors[err.code] || 'Login failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Enter your registered email first.')
      return
    }

    try {
      await sendPasswordResetEmail(auth, email.trim())
      setMessage('Password reset link sent to your email.')
    } catch {
      setError('Could not send reset email. Try again.')
    }
  }

  return (
    <main className="cartoon-login">
      <section className="classroom-side">
        <div className="classroom-heading">
          <span className="welcome-label">WELCOME TO</span>
          <h1>SmartKaksha</h1>
          <p>Learning can be fun!</p>
        </div>

        <div className="classroom-scene">
          <div className="scene-sparkle sparkle-one">✦</div>
          <div className="scene-sparkle sparkle-two">✦</div>

          <div className="login-illustration">
            <div className="illustration-book">📚</div>
            <div className="illustration-character">👩‍🎓</div>
            <div className="illustration-pencil">✏️</div>
            <div className="illustration-star">⭐</div>
          </div>
        </div>

        <div className="classroom-caption">
          <p>A happy place to learn and grow.</p>
        </div>
      </section>

      <section className="cartoon-login-side">
        <div className="login-card">
          <span className="owner-badge">SMARTKAKSHA PORTAL</span>

          <h2>Welcome back!</h2>
          <p className="login-description">
            Select your account type to continue.
          </p>

          <div className="role-selector">
            <button
              type="button"
              className={role === 'teacher' ? 'role-option active' : 'role-option'}
              onClick={() => {
                setRole('teacher')
                setError('')
              }}
            >
              <span>👩‍🏫</span>
              Teacher
            </button>

            <button
              type="button"
              className={role === 'parent' ? 'role-option active' : 'role-option'}
              onClick={() => {
                setRole('parent')
                setError('')
              }}
            >
              <span>👨‍👩‍👧</span>
              Parent
            </button>
          </div>

          <form onSubmit={handleLogin}>
            <label htmlFor="owner-email">Email address</label>

            <input
              id="owner-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label htmlFor="owner-password">Password</label>

            <div className="cartoon-password">
              <input
                id="owner-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <div className="forgot-password">
              <button type="button" onClick={handleForgotPassword}>
                Forgot password?
              </button>
            </div>

            {error && <div className="cartoon-error">{error}</div>}
            {message && <div className="cartoon-success">{message}</div>}

            <button
              type="submit"
              className="cartoon-submit"
              disabled={loading}
            >
              {loading ? 'Signing in...' : "Let's Go! →"}
            </button>
          </form>

          <div className="secure-note">
            🔒 Secure Account Access
          </div>
        </div>

        <p className="copyright-text">
          Made for better learning ✨
        </p>
      </section>
    </main>
  )
}
