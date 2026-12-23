
import { useEffect, useMemo, useState } from 'react'

import {
  onValue,
  ref,
  push,
  set,
  update,
  remove,
} from 'firebase/database'

import { database } from './firebase'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  studentId: '',
}

export default function Parents() {
  const [parents, setParents] = useState([])
  const [students, setStudents] = useState([])

  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(initialForm)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [error, setError] = useState('')
  const [loadingStudents, setLoadingStudents] = useState(true)
  const [loadingParents, setLoadingParents] = useState(true)
  const [saving, setSaving] = useState(false)

  // Firebase: Load students
  useEffect(() => {
    const studentsRef = ref(database, 'students')

    const unsubscribe = onValue(
      studentsRef,
      (snapshot) => {
        const data = snapshot.val() || {}

        const studentList = Object.entries(data).map(
          ([key, value]) => ({
            id: key,
            ...value,
          })
        )

        setStudents(studentList)
        setLoadingStudents(false)
      },
      (err) => {
        console.error('Students loading error:', err)
        setError('Students could not be loaded from Firebase.')
        setLoadingStudents(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // Firebase: Load parents
  useEffect(() => {
    const parentsRef = ref(database, 'parents')

    const unsubscribe = onValue(
      parentsRef,
      (snapshot) => {
        const data = snapshot.val() || {}

        const parentList = Object.entries(data)
          .filter(([, value]) => value && typeof value === 'object')
          .map(([key, value]) => ({
            id: key,
            ...value,
          }))

        setParents(parentList)
        setLoadingParents(false)
      },
      (err) => {
        console.error('Parents loading error:', err)
        setError('Parent records could not be loaded. Check Firebase permissions.')
        setLoadingParents(false)
      }
    )

    return () => unsubscribe()
  }, [])

  const getStudentName = (student) => {
    return (
      student?.name ||
      student?.studentName ||
      student?.fullName ||
      'Unnamed Student'
    )
  }

  const getStudentClass = (student) => {
    return (
      student?.studentClass ||
      student?.className ||
      student?.class ||
      'Class not set'
    )
  }

  const getLinkedStudent = (studentId) => {
    return students.find((student) => student.id === studentId)
  }

  const totalParents = parents.length

  const pendingParents = parents.filter(
    (parent) => parent.status === 'Pending'
  ).length

  const approvedParents = parents.filter(
    (parent) => parent.status === 'Approved'
  ).length

  const filteredParents = useMemo(() => {
    const query = search.trim().toLowerCase()

    return parents.filter((parent) => {
      const student = students.find(
        (item) => item.id === parent.studentId
      )

      const name = String(parent.name || '').toLowerCase()
      const email = String(parent.email || '').toLowerCase()
      const phone = String(parent.phone || '').toLowerCase()
      const studentName = String(
        getStudentName(student)
      ).toLowerCase()

      const matchesSearch =
        !query ||
        name.includes(query) ||
        email.includes(query) ||
        phone.includes(query) ||
        studentName.includes(query)

      const matchesFilter =
        filter === 'All' || parent.status === filter

      return matchesSearch && matchesFilter
    })
  }, [parents, students, search, filter])

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  // Add parent to Firebase
  const addParent = async (event) => {
    event.preventDefault()
    setError('')

    const name = form.name.trim()
    const email = form.email.trim().toLowerCase()
    const phone = form.phone.trim()

    if (!name || !email || !form.studentId) {
      setError('Please complete all required fields.')
      return
    }

    const selectedStudent = students.find(
      (student) => student.id === form.studentId
    )

    if (!selectedStudent) {
      setError('Selected student could not be found.')
      return
    }

    const alreadyExists = parents.some(
      (parent) =>
        String(parent.email || '').toLowerCase() === email
    )

    if (alreadyExists) {
      setError('A parent with this email already exists.')
      return
    }

    setSaving(true)

    try {
      const newParentRef = push(ref(database, 'parents'))

      const newParent = {
        name,
        email,
        phone,
        studentId: form.studentId,
        studentName: getStudentName(selectedStudent),
        studentClass: getStudentClass(selectedStudent),
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }

      await set(newParentRef, newParent)

      setForm(initialForm)
      setShowForm(false)
      setError('')
    } catch (err) {
      console.error('Add parent error:', err)
      setError(
        'Parent could not be saved. Check your Firebase permissions and internet connection.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Approve or disable parent
  const updateStatus = async (id, status) => {
    setError('')

    try {
      await update(ref(database, `parents/${id}`), {
        status,
        updatedAt: new Date().toISOString(),
      })
    } catch (err) {
      console.error('Parent status update error:', err)
      setError('Could not update parent status.')
    }
  }

  // Delete parent
  const removeParent = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this parent record?'
    )

    if (!confirmed) return

    setError('')

    try {
      await remove(ref(database, `parents/${id}`))
    } catch (err) {
      console.error('Parent delete error:', err)
      setError('Could not delete this parent record.')
    }
  }

  const openForm = () => {
    setError('')
    setForm(initialForm)
    setShowForm(true)
  }

  const closeForm = () => {
    if (saving) return

    setShowForm(false)
    setForm(initialForm)
    setError('')
  }

  return (
    <div className="parents-page">

      {/* HERO */}
      <section className="parents-hero">
        <div className="parents-hero-content">
          <span className="parents-eyebrow">
            SMARTKAKSHA · FAMILY MANAGEMENT
          </span>

          <h1>Every family, connected.</h1>

          <p>
            Manage parent details, connect them with students
            and keep your classroom community organised.
          </p>

          <button
            type="button"
            className="parents-primary-button"
            onClick={openForm}
          >
            <span>＋</span> Add New Parent
          </button>
        </div>

        <div className="parents-hero-illustration">
          <span className="parents-hero-star">✦</span>
          👨‍👩‍👧
          <span className="parents-hero-book">📚</span>
        </div>
      </section>

      {/* STATS */}
      <section className="parents-stats">
        <article className="parents-stat-card parents-stat-purple">
          <div className="parents-stat-icon">👨‍👩‍👧</div>
          <div>
            <span>TOTAL PARENTS</span>
            <h2>{totalParents}</h2>
            <p>Saved parent records</p>
          </div>
        </article>

        <article className="parents-stat-card parents-stat-orange">
          <div className="parents-stat-icon">⏳</div>
          <div>
            <span>APPROVAL PENDING</span>
            <h2>{pendingParents}</h2>
            <p>Waiting for approval</p>
          </div>
        </article>

        <article className="parents-stat-card parents-stat-green">
          <div className="parents-stat-icon">✓</div>
          <div>
            <span>APPROVED</span>
            <h2>{approvedParents}</h2>
            <p>Approved parent records</p>
          </div>
        </article>
      </section>

      {/* DIRECTORY */}
      <section className="parents-directory">

        <div className="parents-section-heading">
          <div>
            <span className="parents-section-kicker">
              YOUR CLASSROOM
            </span>

            <h2>Parent Directory</h2>

            <p>Find and manage your parent records.</p>
          </div>

          <div className="parents-directory-count">
            {filteredParents.length} RECORDS
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="parents-toolbar">
          <div className="parents-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search parent, email, phone or student..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="parents-filters">
            {['All', 'Pending', 'Approved'].map((item) => (
              <button
                type="button"
                key={item}
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}

                {item === 'All' && (
                  <span>{totalParents}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* ERROR */}
        {error && !showForm && (
          <div className="parents-error">
            {error}
          </div>
        )}

        {/* LOADING */}
        {(loadingParents || loadingStudents) && (
          <div className="parents-empty">
            <div className="parents-empty-icon">⏳</div>
            <h3>Loading classroom data...</h3>
            <p>Connecting to Firebase.</p>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loadingParents &&
          !loadingStudents &&
          filteredParents.length === 0 && (
            <div className="parents-empty">
              <div className="parents-empty-icon">
                {search || filter !== 'All' ? '🔎' : '👨‍👩‍👧'}
              </div>

              <h3>
                {search || filter !== 'All'
                  ? 'No matching parents found'
                  : 'Your parent directory is empty'}
              </h3>

              <p>
                {search || filter !== 'All'
                  ? 'Try another search or change the selected filter.'
                  : 'Add a parent record to start organising your classroom families.'}
              </p>

              {!search && filter === 'All' && (
                <button
                  type="button"
                  className="parents-primary-button"
                  onClick={openForm}
                >
                  ＋ Add First Parent
                </button>
              )}
            </div>
          )}

        {/* PARENT CARDS */}
        {!loadingParents &&
          !loadingStudents &&
          filteredParents.length > 0 && (
            <div className="parents-card-grid">
              {filteredParents.map((parent, index) => {
                const student = getLinkedStudent(parent.studentId)

                return (
                  <article
                    className="parent-record-card"
                    key={parent.id}
                    style={{
                      animationDelay: `${index * 0.05}s`,
                    }}
                  >
                    <div className="parent-record-top">
                      <div className="parent-record-avatar">
                        {String(parent.name || 'P')
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <span
                        className={`parent-status ${
                          parent.status === 'Approved'
                            ? 'approved'
                            : 'pending'
                        }`}
                      >
                        <i />
                        {parent.status || 'Pending'}
                      </span>
                    </div>

                    <h3>{parent.name}</h3>

                    <p className="parent-record-email">
                      {parent.email}
                    </p>

                    <div className="parent-record-details">
                      <div>
                        <span>📞</span>
                        <p>
                          {parent.phone || 'Phone not provided'}
                        </p>
                      </div>

                      <div>
                        <span>🎓</span>
                        <p>
                          {student
                            ? getStudentName(student)
                            : parent.studentName || 'Student not available'}
                        </p>
                      </div>

                      <div>
                        <span>📚</span>
                        <p>
                          {student
                            ? getStudentClass(student)
                            : parent.studentClass || 'Class not available'}
                        </p>
                      </div>
                    </div>

                    <div className="parent-record-actions">
                      {parent.status === 'Pending' ? (
                        <button
                          type="button"
                          className="parent-approve-button"
                          onClick={() =>
                            updateStatus(parent.id, 'Approved')
                          }
                        >
                          ✓ Approve
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="parent-disable-button"
                          onClick={() =>
                            updateStatus(parent.id, 'Pending')
                          }
                        >
                          Disable
                        </button>
                      )}

                      <button
                        type="button"
                        className="parent-remove-button"
                        onClick={() => removeParent(parent.id)}
                        aria-label={`Remove ${parent.name}`}
                        title="Delete parent record"
                      >
                        🗑
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

        <div className="parents-data-note">
          <span>ℹ️</span>
          <p>
            Parent records are now connected to Firebase Realtime
            Database. Changes are saved automatically.
          </p>
        </div>
      </section>

      {/* ADD PARENT MODAL */}
      {showForm && (
        <div
          className="parents-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm()
            }
          }}
        >
          <section
            className="parents-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="parents-modal-title"
          >
            <div className="parents-modal-heading">
              <div>
                <span className="parents-section-kicker">
                  FAMILY REGISTRATION
                </span>

                <h2 id="parents-modal-title">
                  Add a Parent
                </h2>

                <p>
                  Enter the parent's details and link a student.
                </p>
              </div>

              <button
                type="button"
                className="parents-modal-close"
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={addParent} className="parents-form">

              <label>
                Parent Full Name

                <input
                  type="text"
                  placeholder="Enter parent name"
                  value={form.name}
                  onChange={(event) =>
                    updateForm('name', event.target.value)
                  }
                  required
                />
              </label>

              <label>
                Email Address

                <input
                  type="email"
                  placeholder="parent@example.com"
                  value={form.email}
                  onChange={(event) =>
                    updateForm('email', event.target.value)
                  }
                  required
                />
              </label>

              <label>
                Phone Number

                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={(event) =>
                    updateForm('phone', event.target.value)
                  }
                />
              </label>

              <label>
                Link Student

                <select
                  value={form.studentId}
                  onChange={(event) =>
                    updateForm('studentId', event.target.value)
                  }
                  required
                  disabled={loadingStudents || students.length === 0}
                >
                  <option value="">
                    {loadingStudents
                      ? 'Loading students...'
                      : students.length === 0
                        ? 'No students available'
                        : 'Select a student'}
                  </option>

                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {getStudentName(student)} — {getStudentClass(student)}
                    </option>
                  ))}
                </select>
              </label>

              {error && (
                <div className="parents-error">
                  {error}
                </div>
              )}

              <div className="parents-form-actions">
                <button
                  type="button"
                  className="parents-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="parents-primary-button"
                  disabled={
                    saving ||
                    loadingStudents ||
                    students.length === 0
                  }
                >
                  {saving ? 'Saving...' : 'Save Parent'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}
