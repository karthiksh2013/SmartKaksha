
import { useState, useEffect } from 'react'
import './Students.css'

import {
  ref,
  onValue,
  push,
  set,
  update
} from 'firebase/database'

import { database } from './firebase'
import { students as initialStudents } from './students'

const emptyForm = {
  name: '',
  parent: '',
  studentClass: 'Class 5'
}

const avatarList = ['👦', '👧', '🧑‍🎓', '👨‍🎓', '👩‍🎓', '🧒']

function getCurrentMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split('-')
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function getStudentAttendance(studentId, attendanceData, month) {
  const records = []

  Object.entries(attendanceData || {}).forEach(([date, dailyRecords]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return

    const record = dailyRecords?.[studentId]

    if (
      record &&
      (record.status === 'Present' || record.status === 'Absent')
    ) {
      records.push({
        date,
        status: record.status,
        markedAt: record.markedAt || null
      })
    }
  })

  records.sort((a, b) => b.date.localeCompare(a.date))

  const totalMarked = records.length
  const totalPresent = records.filter(
    (record) => record.status === 'Present'
  ).length
  const totalAbsent = records.filter(
    (record) => record.status === 'Absent'
  ).length

  const percentage = totalMarked
    ? Math.round((totalPresent / totalMarked) * 100)
    : 0

  const monthlyRecords = records.filter(
    (record) => record.date.startsWith(month)
  )

  const monthlyPresent = monthlyRecords.filter(
    (record) => record.status === 'Present'
  ).length

  const monthlyAbsent = monthlyRecords.filter(
    (record) => record.status === 'Absent'
  ).length

  return {
    records,
    totalMarked,
    totalPresent,
    totalAbsent,
    percentage,
    monthlyRecords,
    monthlyPresent,
    monthlyAbsent
  }
}

function Students() {
  const [studentList, setStudentList] = useState([])
  const [attendanceData, setAttendanceData] = useState({})

  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All Classes')
  const [statusFilter, setStatusFilter] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [profileMonth, setProfileMonth] = useState(getCurrentMonth())

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState(emptyForm)

  // FIREBASE: LIVE STUDENT SYNC
  useEffect(() => {
    const studentsRef = ref(database, 'students')

    const unsubscribe = onValue(
      studentsRef,
      async (snapshot) => {
        const data = snapshot.val()

        if (!data) {
          const demoData = {}

          initialStudents.forEach((student) => {
            demoData[`demo-${student.id}`] = {
              name: student.name,
              parent: student.parent,
              class: student.class,
              status: student.status || 'Active',
              createdAt: Date.now()
            }
          })

          try {
            await set(studentsRef, demoData)
          } catch (err) {
            setError('Demo students save nahi hue: ' + err.message)
            setLoading(false)
          }

          return
        }

        const list = Object.entries(data).map(([id, student]) => ({
          id,
          ...student,
          status: student.status || 'Active'
        }))

        list.sort((a, b) =>
          (a.name || '').localeCompare(b.name || '')
        )

        setStudentList(list)
        setLoading(false)
        setError('')
      },
      (err) => {
        setError('Firebase error: ' + err.message)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // FIREBASE: LIVE ATTENDANCE SYNC
  useEffect(() => {
    const attendanceRef = ref(database, 'attendance')

    const unsubscribe = onValue(
      attendanceRef,
      (snapshot) => {
        setAttendanceData(snapshot.val() || {})
      },
      (err) => {
        setError('Attendance load nahi hui: ' + err.message)
      }
    )

    return () => unsubscribe()
  }, [])

  // STUDENT STATISTICS
  const totalStudents = studentList.length

  const activeStudents = studentList.filter(
    (student) => student.status === 'Active'
  ).length

  const inactiveStudents = studentList.filter(
    (student) => student.status === 'Inactive'
  ).length

  // FILTERS
  const classOptions = [
    'All Classes',
    ...Array.from(
      new Set(studentList.map((student) => student.class).filter(Boolean))
    ).sort()
  ]

  const filteredStudents = studentList.filter((student) => {
    const searchText = search.toLowerCase().trim()

    const matchesSearch =
      (student.name || '').toLowerCase().includes(searchText) ||
      (student.parent || '').toLowerCase().includes(searchText) ||
      student.id.toLowerCase().includes(searchText)

    const matchesClass =
      classFilter === 'All Classes' ||
      student.class === classFilter

    const matchesStatus =
      statusFilter === 'All' ||
      student.status === statusFilter

    return matchesSearch && matchesClass && matchesStatus
  })

  // OPEN ADD FORM
  function openAddForm() {
    setEditingStudent(null)
    setForm(emptyForm)
    setShowForm(true)
    setError('')
  }

  // OPEN EDIT FORM
  function openEditForm(student) {
    setEditingStudent(student)

    setForm({
      name: student.name || '',
      parent: student.parent || '',
      studentClass: student.class || 'Class 5'
    })

    setSelectedStudent(null)
    setShowForm(true)
    setError('')
  }

  // SAVE STUDENT
  async function saveStudent(event) {
    event.preventDefault()

    const name = form.name.trim()
    const parent = form.parent.trim()

    if (!name || !parent) {
      setError('Please fill all required fields.')
      return
    }

    setSaving(true)
    setError('')

    const studentData = {
      name,
      parent,
      class: form.studentClass
    }

    try {
      if (editingStudent) {
        // Only update editable details.
        // Existing Active/Inactive status remains unchanged.
        await update(
          ref(database, `students/${editingStudent.id}`),
          studentData
        )
      } else {
        const newStudentRef = push(ref(database, 'students'))

        await set(newStudentRef, {
          ...studentData,
          status: 'Active',
          createdAt: Date.now()
        })
      }

      setForm(emptyForm)
      setShowForm(false)
      setEditingStudent(null)
    } catch (err) {
      setError('Student save nahi hua: ' + err.message)
    } finally {
      setSaving(false)
    }
  }

  // MAIN PAGE
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <div className="loading-icon">👨‍🎓</div>
          <h2>Loading Students</h2>
          <p>Preparing your classroom...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="students-page">

      <section className="students-hero">
        <div>
          <span className="students-eyebrow">
            🎓 YOUR CLASSROOM
          </span>

          <h1>Student Management</h1>

          <p>
            Every student has a story. Let's make their
            learning journey organised and meaningful.
          </p>
        </div>

        <div className="students-hero-art">
          <span>📚</span>
          <span>⭐</span>
          <span>🎓</span>
        </div>

        <button
          className="add-student-button"
          onClick={openAddForm}
        >
          <span>＋</span> Add Student
        </button>
      </section>

      {error && (
        <div className="student-error">
          ⚠️ {error}
        </div>
      )}

      <section className="student-stats">
        <div className="student-stat-card stat-total">
          <div className="student-stat-icon">👨‍🎓</div>
          <div>
            <p>Total Students</p>
            <h2>{totalStudents}</h2>
            <span>All registered students</span>
          </div>
        </div>

        <div className="student-stat-card stat-active">
          <div className="student-stat-icon">🌟</div>
          <div>
            <p>Active Students</p>
            <h2>{activeStudents}</h2>
            <span>Currently active</span>
          </div>
        </div>

        <div className="student-stat-card stat-inactive">
          <div className="student-stat-icon">📁</div>
          <div>
            <p>Inactive Students</p>
            <h2>{inactiveStudents}</h2>
            <span>Currently inactive</span>
          </div>
        </div>
      </section>

      <section className="student-controls">
        <div className="student-search-box">
          <span>🔍</span>

          <input
            type="text"
            placeholder="Search by student name, parent or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch('')}>
              ✕
            </button>
          )}
        </div>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
        >
          {classOptions.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </section>

      <div className="student-filter-tabs">
        {['All', 'Active', 'Inactive'].map((status) => (
          <button
            key={status}
            className={statusFilter === status ? 'selected' : ''}
            onClick={() => setStatusFilter(status)}
          >
            {status === 'All' && '👥'}
            {status === 'Active' && '🟢'}
            {status === 'Inactive' && '🔴'}
            {' '}{status}
          </button>
        ))}

        <span className="student-result-count">
          Showing {filteredStudents.length} of {totalStudents}
        </span>
      </div>

      <section className="student-card-grid">
        {filteredStudents.map((student, index) => (
          <article
            className="modern-student-card"
            key={student.id}
            style={{ animationDelay: `${index * 0.06}s` }}
          >
            <div className="student-card-top">
              <div className={`modern-student-avatar avatar-${index % 6}`}>
                {avatarList[index % avatarList.length]}
              </div>

              <span
                className={`modern-student-status ${
                  student.status === 'Active' ? 'active' : 'inactive'
                }`}
              >
                ● {student.status}
              </span>
            </div>

            <div className="modern-student-details">
              <h3>{student.name}</h3>

              <p className="student-id">
                ID: {student.id}
              </p>

              <div className="student-detail-line">
                <span>📚</span>
                <span>{student.class || 'Class not set'}</span>
              </div>

              <div className="student-detail-line">
                <span>👨‍👩‍👧</span>
                <span>{student.parent || 'Parent not added'}</span>
              </div>
            </div>

            <div className="student-card-actions">
              <button
                className="view-student-button"
                onClick={() => {
                  setProfileMonth(getCurrentMonth())
                  setSelectedStudent(student)
                }}
              >
                View Profile
              </button>

              <button
                className="edit-student-button"
                title="Edit student"
                onClick={() => openEditForm(student)}
              >
                ✏️
              </button>
            </div>
          </article>
        ))}
      </section>

      {filteredStudents.length === 0 && (
        <div className="student-empty-state">
          <div>🔎</div>
          <h3>No students found</h3>
          <p>Try changing your search or filters.</p>

          <button
            onClick={() => {
              setSearch('')
              setClassFilter('All Classes')
              setStatusFilter('All')
            }}
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* ADD / EDIT STUDENT MODAL */}

      {showForm && (
        <div
          className="student-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowForm(false)
            }
          }}
        >
          <form
            className="student-modal"
            onSubmit={saveStudent}
          >
            <div className="student-modal-heading">
              <div>
                <span>🎓 STUDENT DETAILS</span>
                <h2>
                  {editingStudent ? 'Edit Student' : 'Add New Student'}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                ✕
              </button>
            </div>

            <label>Student Name</label>
            <input
              required
              maxLength={70}
              placeholder="Enter student full name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <label>Parent / Guardian Name</label>
            <input
              required
              maxLength={70}
              placeholder="Enter parent name"
              value={form.parent}
              onChange={(e) =>
                setForm({ ...form, parent: e.target.value })
              }
            />

            <label>Class</label>
            <select
              value={form.studentClass}
              onChange={(e) =>
                setForm({
                  ...form,
                  studentClass: e.target.value
                })
              }
            >
              {Array.from(
                { length: 12 },
                (_, i) => `Class ${i + 1}`
              ).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {error && (
              <p className="student-modal-error">
                {error}
              </p>
            )}

            <div className="student-modal-actions">
              <button
                type="button"
                className="cancel-student-button"
                onClick={() => setShowForm(false)}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-student-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingStudent
                  ? 'Update Student'
                  : 'Save Student'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADVANCED STUDENT PROFILE */}

      {selectedStudent && (() => {
        const attendance = getStudentAttendance(
          selectedStudent.id,
          attendanceData,
          profileMonth
        )

        return (
          <div
            className="student-modal-overlay"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedStudent(null)
              }
            }}
          >
            <div className="student-profile-modal advanced-profile-modal">
              <button
                className="close-profile-button"
                onClick={() => setSelectedStudent(null)}
              >
                ✕
              </button>

              <div className="profile-large-avatar">
                👨‍🎓
              </div>

              <h2>{selectedStudent.name}</h2>

              <span
                className={`modern-student-status ${
                  selectedStudent.status === 'Active' ? 'active' : 'inactive'
                }`}
              >
                ● {selectedStudent.status}
              </span>

              <div className="profile-information">
                <div>
                  <span>Student ID</span>
                  <strong>{selectedStudent.id}</strong>
                </div>

                <div>
                  <span>Class</span>
                  <strong>{selectedStudent.class || 'Not set'}</strong>
                </div>

                <div>
                  <span>Parent / Guardian</span>
                  <strong>{selectedStudent.parent || 'Not added'}</strong>
                </div>

                <div>
                  <span>Admission Date</span>
                  <strong>
                    {selectedStudent.createdAt
                      ? new Date(selectedStudent.createdAt).toLocaleDateString('en-IN')
                      : 'Not available'}
                  </strong>
                </div>
              </div>

              {/* OVERALL ATTENDANCE */}

              <section className="profile-attendance-section">
                <div className="profile-section-heading">
                  <div>
                    <span>📊 ATTENDANCE OVERVIEW</span>
                    <h3>Overall Attendance</h3>
                  </div>
                </div>

                <div className="profile-attendance-percentage">
                  <strong>{attendance.percentage}%</strong>
                  <span>
                    {attendance.totalMarked} marked days
                  </span>
                </div>

                <div className="profile-progress-track">
                  <div
                    className="profile-progress-fill"
                    style={{ width: `${attendance.percentage}%` }}
                  />
                </div>

                <div className="profile-attendance-stats">
                  <div className="profile-attendance-stat present">
                    <strong>{attendance.totalPresent}</strong>
                    <span>Present</span>
                  </div>

                  <div className="profile-attendance-stat absent">
                    <strong>{attendance.totalAbsent}</strong>
                    <span>Absent</span>
                  </div>

                  <div className="profile-attendance-stat total">
                    <strong>{attendance.totalMarked}</strong>
                    <span>Marked</span>
                  </div>
                </div>

                {attendance.totalMarked === 0 && (
                  <p className="profile-no-attendance">
                    No attendance records available yet.
                  </p>
                )}
              </section>

              {/* MONTHLY ATTENDANCE */}

              <section className="profile-attendance-section">
                <div className="profile-section-heading">
                  <div>
                    <span>🗓️ MONTHLY REPORT</span>
                    <h3>Monthly Attendance</h3>
                  </div>
                </div>

                <input
                  className="profile-month-picker"
                  type="month"
                  value={profileMonth}
                  max={getCurrentMonth()}
                  onChange={(e) => setProfileMonth(e.target.value)}
                />

                <div className="profile-attendance-stats">
                  <div className="profile-attendance-stat present">
                    <strong>{attendance.monthlyPresent}</strong>
                    <span>Present</span>
                  </div>

                  <div className="profile-attendance-stat absent">
                    <strong>{attendance.monthlyAbsent}</strong>
                    <span>Absent</span>
                  </div>

                  <div className="profile-attendance-stat total">
                    <strong>
                      {attendance.monthlyPresent + attendance.monthlyAbsent}
                    </strong>
                    <span>Marked</span>
                  </div>
                </div>
              </section>

              {/* RECENT ATTENDANCE HISTORY */}

              <section className="profile-attendance-section">
                <div className="profile-section-heading">
                  <div>
                    <span>📅 RECORD HISTORY</span>
                    <h3>Recent Attendance</h3>
                  </div>
                </div>

                {attendance.records.length === 0 ? (
                  <p className="profile-no-attendance">
                    Attendance history will appear here after marking attendance.
                  </p>
                ) : (
                  <div className="profile-history-list">
                    {attendance.records.slice(0, 10).map((record) => (
                      <div
                        className="profile-history-row"
                        key={record.date}
                      >
                        <span className="profile-history-date">
                          {formatDate(record.date)}
                        </span>

                        <span
                          className={`profile-history-status ${
                            record.status === 'Present' ? 'present' : 'absent'
                          }`}
                        >
                          {record.status === 'Present' ? '✓ Present' : '✕ Absent'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <button
                className="profile-edit-button"
                onClick={() => openEditForm(selectedStudent)}
              >
                ✏️ Edit Student Details
              </button>
            </div>
          </div>
        )
      })()}

    </div>
  )
}

export default Students
