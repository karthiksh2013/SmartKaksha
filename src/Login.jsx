
import { useState } from 'react'
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  getIdTokenResult,
  signOut,
} from 'firebase/auth'

import { auth } from './firebase'
import './Login.css'

const OWNER_UID = 'Lda4ssGfnzZBAw7LVpYTgxj1eZ32'

export default function Login() {
  const [role, setRole] = useState('teacher')
  const [mode, setMode] = useState('login')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [childName, setChildName] = useState('')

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
      sessionStorage.setItem('smartkaksha:selectedLoginRole', role)

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      const user = credential.user

      if (user.uid === OWNER_UID) {
        if (role !== 'admin') {
          sessionStorage.removeItem('smartkaksha:selectedLoginRole')
          await signOut(auth)
          setError('Select Admin to access the Super Admin dashboard.')
        }
        return
      }

      if (!user.emailVerified) {
        await signOut(auth)
        setError('Please verify your email before logging in. Check your inbox.')
        return
      }

      const token = await getIdTokenResult(user, true)
      const actualRole = token.claims.role

      if (role === 'admin' || actualRole !== role) {
        await signOut(auth)
        setError(`This account is not authorized for ${role} login.`)
        return
      }
    } catch (err) {
      sessionStorage.removeItem('smartkaksha:selectedLoginRole')
      const errors = {
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/user-not-found': 'Account not found.',
        'auth/wrong-password': 'Incorrect password.',
        'auth/invalid-email': 'Enter a valid email address.',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
        'auth/network-request-failed': 'Check your internet connection.',
      }

      setError(errors[err.code] || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('/api/parent-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          childName,
          password,
        }),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Registration failed.')
      }

      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      )

      await sendEmailVerification(credential.user)
      await signOut(auth)

      setMode('login')
      setPassword('')
      setMessage(
        'Account created! A verification link has been sent to your email. Verify it before logging in.'
      )
    } catch (err) {
      setError(
        err.message || 'Registration failed. Please try again.'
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

  const switchMode = (newMode) => {
    setMode(newMode)
    setError('')
    setMessage('')
    setPassword('')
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

          <h2>
            {mode === 'register'
              ? 'Create Parent Account'
              : 'Welcome back!'}
          </h2>

          <p className="login-description">
            {mode === 'register'
              ? 'Verify your details and create your account.'
              : 'Select your account type to continue.'}
          </p>

          {mode === 'login' && (
            <div className="role-selector">
              <button
                type="button"
                className={
                  role === 'teacher'
                    ? 'role-option active'
                    : 'role-option'
                }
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
                className={
                  role === 'parent'
                    ? 'role-option active'
                    : 'role-option'
                }
                onClick={() => {
                  setRole('parent')
                  setError('')
                }}
              >
                <span>👨‍👩‍👧</span>
                Parent
              </button>

              <button
                type="button"
                className={role === 'admin' ? 'role-option active' : 'role-option'}
                onClick={() => {
                  setRole('admin')
                  setError('')
                }}
              >
                <span>🛡️</span>
                Admin
              </button>
            </div>
          )}

          {mode === 'login' ? (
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

              {role === 'parent' && (
                <div className="forgot-password">
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                  >
                    New Parent? Create Account
                  </button>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <label htmlFor="parent-name">Parent Full Name</label>
              <input
                id="parent-name"
                type="text"
                placeholder="Enter parent name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />

              <label htmlFor="parent-email">Email address</label>
              <input
                id="parent-email"
                type="email"
                placeholder="Enter registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <label htmlFor="parent-phone">Phone Number</label>
              <input
                id="parent-phone"
                type="tel"
                placeholder="Enter registered phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
                required
              />

              <label htmlFor="child-name">Child's Name</label>
              <input
                id="child-name"
                type="text"
                placeholder="Enter child's registered name"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                required
              />

              <label htmlFor="new-password">Create Password</label>
              <div className="cartoon-password">
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={128}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>

              {error && <div className="cartoon-error">{error}</div>}
              {message && <div className="cartoon-success">{message}</div>}

              <button
                type="submit"
                className="cartoon-submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account →'}
              </button>

              <div className="forgot-password">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                >
                  Already registered? Login
                </button>
              </div>
            </form>
          )}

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
