
import { useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signOut,
  getIdTokenResult,
} from 'firebase/auth'
import { auth } from './firebase'
import { useLocation, useNavigate } from 'react-router-dom'

import './App.css'
import './Redesign.css'

import Students from './Students.jsx'
import Parents from './Parents.jsx'
import Attendance from './Attendance.jsx'
import Login from './Login.jsx'
import AdminDashboard from './AdminDashboard.jsx'

const OWNER_UID = 'Lda4ssGfnzZBAw7LVpYTgxj1eZ32'

function NotFound() {
  const navigate = useNavigate()

  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <div className="not-found-illustration">
          📚
          <span>✦</span>
        </div>

        <p className="not-found-eyebrow">
          SMARTKAKSHA · ERROR 404
        </p>

        <h1>Oops! Lost in the library?</h1>

        <p className="not-found-description">
          The page you are looking for does not exist
          or may have moved.
        </p>

        <button
          className="not-found-home-button"
          onClick={() => navigate('/')}
        >
          ← Back to SmartKaksha
        </button>

        <span className="not-found-code">PAGE NOT FOUND</span>
      </div>
    </main>
  )
}

/* =====================================
   PARENT DASHBOARD
===================================== */

function ParentDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('Dashboard')

  const tabs = [
    { name: 'Dashboard', icon: '🏠' },
    { name: 'Attendance', icon: '📅' },
    { name: 'Test Results', icon: '📝' },
    { name: 'Fee Details', icon: '💳' },
    { name: 'Notifications', icon: '🔔' },
  ]

  const descriptions = {
    Attendance:
      'Your child’s attendance records will appear here after the student account is linked.',
    'Test Results':
      'Test scores and academic progress will appear here after the account is linked.',
    'Fee Details':
      'Fee status and payment history will appear here after the account is linked.',
    Notifications:
      'Important classroom announcements will appear here.',
  }

  return (
    <div className="app parent-app">
      <aside className="sidebar">
        <div className="brand parent-brand">
          <img
            src="/SmartKaksha%20Learning%20Logo.png"
            alt="SmartKaksha"
            className="brand-logo"
          />

          <div className="brand-text">
            <h2>SmartKaksha</h2>
            <p>Learn • Grow • Achieve</p>
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">👨‍👩‍👧</div>

          <div>
            <h3>Parent Portal</h3>
            <p>Family Account</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              type="button"
              className={`nav-item ${
                activeTab === tab.name ? 'active' : ''
              }`}
              onClick={() => setActiveTab(tab.name)}
            >
              <span>{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>

        <button className="logout-btn" onClick={onLogout}>
          🚪 Logout
        </button>
      </aside>

      <main className="main-content parent-main">
        <header className="topbar">
          <div>
            <h2>{activeTab}</h2>
            <p>Parent Portal · SmartKaksha</p>
          </div>

          <div className="topbar-profile">
            <span>👨‍👩‍👧</span>
            <span>Parent Account</span>
          </div>
        </header>

        <section className="parent-hero">
          <div className="parent-hero-copy">
            <span className="parent-kicker">
              YOUR FAMILY LEARNING SPACE
            </span>

            <h1>
              {activeTab === 'Dashboard'
                ? 'Stay connected to your child’s learning journey.'
                : activeTab}
            </h1>

            <p>
              Follow classroom updates, attendance and
              academic progress from one place.
            </p>
          </div>

          <div className="parent-hero-art">
            📚<span>✦</span>
          </div>
        </section>

        {activeTab === 'Dashboard' ? (
          <>
            <section className="parent-overview-grid">
              <article className="parent-overview-card lavender">
                <span>📅</span>
                <div>
                  <small>ATTENDANCE</small>
                  <h3>Awaiting Link</h3>
                  <p>Student account not connected</p>
                </div>
              </article>

              <article className="parent-overview-card peach">
                <span>📝</span>
                <div>
                  <small>TEST RESULTS</small>
                  <h3>Awaiting Records</h3>
                  <p>Scores will appear here</p>
                </div>
              </article>

              <article className="parent-overview-card mint">
                <span>💳</span>
                <div>
                  <small>FEE DETAILS</small>
                  <h3>Awaiting Records</h3>
                  <p>Fee history will appear here</p>
                </div>
              </article>
            </section>

            <section className="parent-info-card">
              <div className="parent-info-icon">🔗</div>

              <div>
                <span className="parent-kicker">
                  ONE QUICK SETUP LEFT
                </span>

                <h2>Your child’s profile is not linked yet</h2>

                <p>
                  Ask the teacher to connect this parent
                  account with the correct student profile.
                  Once linked, available attendance, test
                  and fee records can be displayed here.
                </p>
              </div>
            </section>

            <section className="parent-bottom-grid">
              <article className="parent-mini-card">
                <span>📢</span>
                <h3>Class Announcements</h3>
                <p>
                  There are no announcements to display yet.
                </p>
              </article>

              <article className="parent-mini-card">
                <span>🌱</span>
                <h3>Learning Journey</h3>
                <p>
                  Your child’s progress summary will appear
                  after the account is linked.
                </p>
              </article>
            </section>
          </>
        ) : (
          <section className="parent-info-card parent-tab-panel">
            <div className="parent-info-icon">
              {tabs.find((tab) => tab.name === activeTab)?.icon}
            </div>

            <div>
              <span className="parent-kicker">PARENT PORTAL</span>
              <h2>{activeTab}</h2>
              <p>{descriptions[activeTab]}</p>

              <p className="parent-honest-note">
                No sample records are being shown as real student data.
              </p>
            </div>
          </section>
        )}

        <footer className="dashboard-footer">
          <p>© 2026 SmartKaksha | Learn • Grow • Achieve</p>
        </footer>
      </main>
    </div>
  )
}

/* =====================================
   TEACHER / ADMIN DASHBOARD
===================================== */

function TeacherDashboard({ isOwner, onLogout }) {
  const [activePage, setActivePage] = useState('Dashboard')

  const navigation = [
    { name: 'Dashboard', icon: '🏠' },
    { name: 'Students', icon: '👨‍🎓' },
    { name: 'Parents', icon: '👨‍👩‍👧' },
    { name: 'Attendance', icon: '📅' },
  ]

  function renderPage() {
    if (activePage === 'Students') return <Students />
    if (activePage === 'Parents') return <Parents />
    if (activePage === 'Attendance') return <Attendance />

    return (
      <div className="dashboard-home">
        <section className="sk-hero">
          <div className="hero-content">
            <span className="hero-tag">
              🎓 A SMARTER WAY TO LEARN
            </span>

            <h1>
              Welcome to <span>SmartKaksha!</span>
            </h1>

            <p>
              Every student has a dream. Every teacher
              has a mission. SmartKaksha brings them
              together in one organised classroom.
            </p>

            <div className="hero-points">
              <span>✨ Learn</span>
              <span>📚 Grow</span>
              <span>🚀 Achieve</span>
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-circle"></div>
            <div className="hero-book">📚</div>
            <div className="hero-cap">🎓</div>
            <div className="hero-star star-one">✦</div>
            <div className="hero-star star-two">✧</div>
          </div>
        </section>

        <section className="story-section">
          <div className="section-heading">
            <span>💜 THE STORY BEHIND US</span>
            <h2>Why SmartKaksha?</h2>
            <p>
              More than an app. A better way to manage education.
            </p>
          </div>

          <div className="story-card">
            <div className="story-illustration">
              <div className="story-emoji">🏫</div>
              <span>💡</span>
            </div>

            <div className="story-content">
              <h3>One classroom. Many responsibilities.</h3>

              <p>
                Running a coaching centre involves much more
                than teaching. Teachers also need to track
                attendance, maintain student records, manage
                tests, keep fee records and communicate with parents.
              </p>

              <p>
                SmartKaksha brings everyday coaching activities
                together in one simple digital platform.
              </p>

              <p className="story-highlight">
                Less paperwork, better organisation and
                more time for teaching.
              </p>
            </div>
          </div>
        </section>

        <section className="mission-section">
          <div className="section-heading">
            <span>🎯 OUR PURPOSE</span>
            <h2>Our Mission</h2>
            <p>Making coaching management simpler for everyone.</p>
          </div>

          <div className="mission-grid">
            <article className="mission-card mission-purple">
              <div>👨‍🏫</div>
              <h3>Support Teachers</h3>
              <p>
                Organise students, attendance, tests and fees.
              </p>
            </article>

            <article className="mission-card mission-pink">
              <div>👨‍👩‍👧</div>
              <h3>Connect Parents</h3>
              <p>
                Help parents stay informed about their child's learning.
              </p>
            </article>

            <article className="mission-card mission-blue">
              <div>🌱</div>
              <h3>Help Students Grow</h3>
              <p>
                Build a better learning environment through
                organised records and progress tracking.
              </p>
            </article>
          </div>
        </section>

        <section className="workflow-section">
          <div className="section-heading">
            <span>🔗 CONNECTED CLASSROOM</span>
            <h2>How SmartKaksha Works</h2>
            <p>Three roles. One connected education system.</p>
          </div>

          <div className="workflow-grid">
            <article className="workflow-card">
              <div className="workflow-number">01</div>
              <div className="workflow-icon">👑</div>
              <h3>Admin</h3>
              <p>
                Manages the coaching setup and creates
                teacher accounts.
              </p>
              <span>Creates Teachers</span>
            </article>

            <div className="workflow-arrow">➜</div>

            <article className="workflow-card">
              <div className="workflow-number">02</div>
              <div className="workflow-icon">👨‍🏫</div>
              <h3>Teacher</h3>
              <p>
                Manages students, attendance, tests, fees
                and parent accounts.
              </p>
              <span>Connects Parents</span>
            </article>

            <div className="workflow-arrow">➜</div>

            <article className="workflow-card">
              <div className="workflow-number">03</div>
              <div className="workflow-icon">👨‍👩‍👧</div>
              <h3>Parent</h3>
              <p>
                Accesses information about their linked
                child's learning journey.
              </p>
              <span>Stays Connected</span>
            </article>
          </div>
        </section>

        <section className="features-section">
          <div className="section-heading">
            <span>✨ EVERYTHING IN ONE PLACE</span>
            <h2>Explore SmartKaksha</h2>
            <p>Essential tools for everyday coaching management.</p>
          </div>

          <div className="features-grid">
            <article className="feature-card">
              <span>👨‍🎓</span>
              <div>
                <h3>Student Management</h3>
                <p>Student profiles and progress history.</p>
              </div>
            </article>

            <article className="feature-card">
              <span>📅</span>
              <div>
                <h3>Smart Attendance</h3>
                <p>Daily present and absent tracking.</p>
              </div>
            </article>

            <article className="feature-card">
              <span>📝</span>
              <div>
                <h3>Test Management</h3>
                <p>Record marks and follow performance.</p>
              </div>
            </article>

            <article className="feature-card">
              <span>💰</span>
              <div>
                <h3>Fee Management</h3>
                <p>Track paid fees and pending dues.</p>
              </div>
            </article>

            <article className="feature-card">
              <span>👨‍👩‍👧</span>
              <div>
                <h3>Parents & Guardians</h3>
                <p>Manage parent accounts and student links.</p>
              </div>
            </article>

            <article className="feature-card">
              <span>📢</span>
              <div>
                <h3>Communication</h3>
                <p>Keep parents informed with reminders and updates.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="closing-banner">
          <div className="closing-emoji">🌈</div>

          <div>
            <h2>Every small step creates a brighter future.</h2>
            <p>
              SmartKaksha — Learn Better. Manage Smarter. Grow Together.
            </p>
          </div>

          <div className="closing-cap">🎓</div>
        </section>
      </div>
    )
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🎓</div>

          <div className="brand-text">
            <h2>SmartKaksha</h2>
            <p>Learn • Grow • Achieve</p>
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">
            {isOwner ? '👑' : '👨‍🏫'}
          </div>

          <div>
            <h3>{isOwner ? 'Admin' : 'Teacher'}</h3>
            <p>
              {isOwner ? 'Admin Account' : 'Teacher Portal'}
            </p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <button
              key={item.name}
              type="button"
              className={`nav-item ${
                activePage === item.name ? 'active' : ''
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}

          {isOwner && (
            <div className="nav-item owner-label">
              🛡️ Admin Account
            </div>
          )}
        </nav>

        <button className="logout-btn" onClick={onLogout}>
          🚪 Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{activePage}</h2>
            <p>
              {isOwner ? 'Admin Dashboard' : 'Demo Coaching · Teacher Dashboard'}
            </p>
          </div>

          <div className="topbar-profile">
            <span>{isOwner ? '👑' : '👨‍🏫'}</span>
            <span>{isOwner ? 'Admin' : 'Teacher'}</span>
          </div>
        </header>

        {renderPage()}

        <footer className="dashboard-footer">
          <p>© 2026 SmartKaksha | Learn • Grow • Achieve</p>
        </footer>
      </main>
    </div>
  )
}

/* =====================================
   MAIN APPLICATION
===================================== */

function App() {
  const location = useLocation()
  const [user, setUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        setLoading(true)

        if (!currentUser) {
          setUser(null)
          setUserRole(null)
          setLoading(false)
          return
        }

        try {
          if (currentUser.uid === OWNER_UID) {
            const selectedRole = sessionStorage.getItem('smartkaksha:selectedLoginRole')

            if (selectedRole !== 'admin') {
              await signOut(auth)
              setUser(null)
              setUserRole(null)
              setLoading(false)
              return
            }

            setUser(currentUser)
            setUserRole('owner')
            setLoading(false)
            return
          }

          const tokenResult = await getIdTokenResult(
            currentUser,
            true
          )

          const role = tokenResult.claims.role

          if (role === 'parent' && !currentUser.emailVerified) {
            await signOut(auth)
            setUser(null)
            setUserRole(null)
            setLoading(false)
            return
          }

          if (role === 'teacher' || role === 'parent') {
            setUser(currentUser)
            setUserRole(role)
          } else {
            await signOut(auth)
            setUser(null)
            setUserRole(null)
          }
        } catch (error) {
          console.error('Authentication error:', error)

          await signOut(auth)
          setUser(null)
          setUserRole(null)
        }

        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  async function handleLogout() {
    try {
      sessionStorage.removeItem('smartkaksha:selectedLoginRole')
      await signOut(auth)
      setUser(null)
      setUserRole(null)
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (location.pathname !== '/') {
    return <NotFound />
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-icon">📚</div>
          <h2>SmartKaksha</h2>
          <p>Preparing your classroom...</p>
        </div>
      </div>
    )
  }

  if (!user) return <Login />

  if (userRole === 'owner') {
    return <AdminDashboard onLogout={handleLogout} />
  }

  if (userRole === 'parent') {
    return <ParentDashboard onLogout={handleLogout} />
  }

  if (userRole === 'teacher') {
    return <TeacherDashboard isOwner={false} onLogout={handleLogout} />
  }

  return <Login />
}

export default App
