import { useState } from 'react'
import './AdminDashboard.css'

const sections = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'settings', label: 'App Settings', icon: '⚙️' },
  { id: 'features', label: 'Feature Modules', icon: '🧩' },
  { id: 'announcements', label: 'Announcements', icon: '📢' },
  { id: 'support', label: 'Feedback & Support', icon: '💬' },
  { id: 'system', label: 'System Health', icon: '🛡️' },
]

const sectionDetails = {
  settings: {
    eyebrow: 'PLATFORM CONFIGURATION',
    title: 'App Settings',
    description: 'Central app branding and platform-wide preferences will live here. Coaching-specific settings remain with each teacher.',
    items: [
      ['Brand identity', 'SmartKaksha', 'Platform default'],
      ['Default workspace', 'Demo Coaching', 'Initial setup'],
      ['Billing model', 'Free-first', 'No paid integration configured'],
    ],
  },
  features: {
    eyebrow: 'MODULE CONTROL',
    title: 'Feature Modules',
    description: 'A central place to review the modules available in SmartKaksha. Module access controls are not connected yet.',
    items: [
      ['Student records', 'Teacher managed', 'Coaching scope'],
      ['Attendance', 'Teacher managed', 'Coaching scope'],
      ['Tests & results', 'Planned', 'Not connected yet'],
      ['Fees & dues', 'Planned', 'Not connected yet'],
      ['Parent portal', 'Available', 'Parent sees linked child only'],
    ],
  },
  announcements: {
    eyebrow: 'PLATFORM COMMUNICATION',
    title: 'Announcements',
    description: 'Platform-wide notices for teachers will be managed here after the announcement delivery service is connected.',
    items: [
      ['Announcement composer', 'Coming next', 'No messages have been sent'],
      ['Audience', 'All coaching teachers', 'No parent or student data exposed'],
      ['Delivery history', 'Not connected', 'No delivery records available'],
    ],
  },
  support: {
    eyebrow: 'CUSTOMER EXPERIENCE',
    title: 'Feedback & Support',
    description: 'A central inbox for teacher feedback and support requests. No messages are collected by this prototype yet.',
    items: [
      ['Teacher feedback inbox', 'Not connected', 'No messages stored'],
      ['Support requests', 'Not connected', 'No tickets stored'],
      ['Privacy boundary', 'Enabled by design', 'No student-level data in this panel'],
    ],
  },
  system: {
    eyebrow: 'PLATFORM RELIABILITY',
    title: 'System Health',
    description: 'This panel shows what is currently configured. It does not run live database diagnostics.',
    items: [
      ['Authentication', 'Firebase Auth', 'Login session verified by the app'],
      ['Database diagnostics', 'Not checked', 'No live health probe configured'],
      ['File storage', 'Not configured', 'No paid storage dependency added'],
      ['Deployment', 'Vercel', 'Deployment status must be checked in Vercel'],
    ],
  },
}

function InfoRows({ items }) {
  return (
    <div className="admin-info-list">
      {items.map(([label, value, note]) => (
        <article className="admin-info-row" key={label}>
          <div>
            <h3>{label}</h3>
            <p>{note}</p>
          </div>
          <strong>{value}</strong>
        </article>
      ))}
    </div>
  )
}

export default function AdminDashboard({ onLogout }) {
  const [activeSection, setActiveSection] = useState('overview')
  const detail = sectionDetails[activeSection]

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-mark">🎓</div>
          <div>
            <h2>SmartKaksha</h2>
            <p>Platform Control</p>
          </div>
        </div>

        <div className="admin-profile">
          <div className="admin-avatar">🛡️</div>
          <div>
            <h3>Super Admin</h3>
            <p>Platform Owner</p>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          {sections.map((section) => (
            <button
              type="button"
              key={section.id}
              className={activeSection === section.id ? 'active' : ''}
              onClick={() => setActiveSection(section.id)}
              aria-current={activeSection === section.id ? 'page' : undefined}
            >
              <span>{section.icon}</span>
              {section.label}
            </button>
          ))}
        </nav>

        <button type="button" className="admin-logout" onClick={onLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-kicker">SUPER ADMIN CONSOLE</span>
            <h1>{activeSection === 'overview' ? 'Platform Overview' : detail.title}</h1>
            <p>Manage the SmartKaksha platform, not individual student records.</p>
          </div>
          <div className="admin-topbar-badge"><span /> Admin access verified</div>
        </header>

        {activeSection === 'overview' ? (
          <>
            <section className="admin-welcome">
              <div>
                <span>SMARTKAKSHA · PLATFORM OWNER</span>
                <h2>One platform. Separate coaching spaces.</h2>
                <p>Keep platform operations organised while each teacher remains responsible for their own coaching data.</p>
              </div>
              <div className="admin-welcome-art" aria-hidden="true">🏫</div>
            </section>

            <section className="admin-stat-grid">
              <article className="admin-stat-card">
                <span>🏫</span>
                <p>Initial workspace</p>
                <h3>Demo Coaching</h3>
                <small>Current project setup</small>
              </article>
              <article className="admin-stat-card">
                <span>🔐</span>
                <p>Login roles</p>
                <h3>3 portals</h3>
                <small>Admin · Teacher · Parent</small>
              </article>
              <article className="admin-stat-card">
                <span>💸</span>
                <p>Platform approach</p>
                <h3>Free-first</h3>
                <small>Avoid paid services where possible</small>
              </article>
            </section>

            <section className="admin-content-grid">
              <article className="admin-panel">
                <div className="admin-panel-heading">
                  <div><span>🧭</span><h2>Platform responsibilities</h2></div>
                  <small>ADMIN SCOPE</small>
                </div>
                <ul className="admin-check-list">
                  <li><span>✓</span> Review platform configuration and modules</li>
                  <li><span>✓</span> Publish platform-wide notices when enabled</li>
                  <li><span>✓</span> Review aggregated usage and system status</li>
                  <li><span>✓</span> Keep coaching records private to their owners</li>
                </ul>
              </article>

              <article className="admin-panel admin-privacy-panel">
                <div className="admin-panel-heading">
                  <div><span>🔒</span><h2>Privacy boundary</h2></div>
                  <small>IMPORTANT</small>
                </div>
                <p>Super Admin does not open student profiles, parent details, attendance entries, marks or fee records. Teachers manage those inside their own coaching account.</p>
                <div className="admin-privacy-tag">Personal coaching data stays private</div>
              </article>
            </section>

            <section className="admin-next-panel">
              <div><span className="admin-kicker">NEXT PLATFORM MILESTONES</span><h2>Build the control centre in stages</h2></div>
              <div className="admin-milestone-grid">
                <span><b>01</b> Coaching account registry</span>
                <span><b>02</b> Teacher account provisioning</span>
                <span><b>03</b> Aggregated platform analytics</span>
              </div>
            </section>
          </>
        ) : (
          <section className="admin-detail-panel">
            <div className="admin-detail-intro">
              <span className="admin-kicker">{detail.eyebrow}</span>
              <h2>{detail.title}</h2>
              <p>{detail.description}</p>
            </div>
            <InfoRows items={detail.items} />
            <p className="admin-readonly-note">This section is currently an informational foundation. Actions and live data connections will be added only when their backend permissions are ready.</p>
          </section>
        )}

        <footer className="admin-footer">© 2026 SmartKaksha · Super Admin Console</footer>
      </main>
    </div>
  )
}
