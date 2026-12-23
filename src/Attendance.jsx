
import { useEffect, useState } from 'react'
import { ref, onValue, set } from 'firebase/database'
import { database } from './firebase'
import './Attendance.css'

function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function Attendance() {
  const [students, setStudents] = useState([])
  const [attendance, setAttendance] = useState({})
  const [selectedDate, setSelectedDate] = useState(formatDate(new Date()))
  const [calendarMonth, setCalendarMonth] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [savingStudent, setSavingStudent] = useState(null)
  const [error, setError] = useState('')

  // Load students from Firebase
  useEffect(() => {
    const studentsRef = ref(database, 'students')

    const unsubscribe = onValue(
      studentsRef,
      (snapshot) => {
        const data = snapshot.val() || {}

        const studentList = Object.entries(data).map(
          ([id, student]) => ({
            id,
            ...student,
          })
        )

        setStudents(
          studentList.filter(
            student => student.status !== 'Inactive'
          )
        )

        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      }
    )

    return () => unsubscribe()
  }, [])

  // Load attendance for selected date
  useEffect(() => {
    const attendanceRef = ref(
      database,
      `attendance/${selectedDate}`
    )

    const unsubscribe = onValue(
      attendanceRef,
      (snapshot) => {
        setAttendance(snapshot.val() || {})
      },
      (err) => {
        setError(err.message)
      }
    )

    return () => unsubscribe()
  }, [selectedDate])

  // Toggle Present / Absent
  async function toggleAttendance(studentId) {
    if (savingStudent === studentId) return

    const currentStatus = attendance[studentId]?.status

    const newStatus =
      currentStatus === 'Present' ? 'Absent' : 'Present'

    setSavingStudent(studentId)
    setError('')

    try {
      await set(
        ref(
          database,
          `attendance/${selectedDate}/${studentId}`
        ),
        {
          status: newStatus,
          date: selectedDate,
          markedAt: new Date().toISOString(),
        }
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setSavingStudent(null)
    }
  }

  // Attendance statistics
  const presentCount = Object.values(attendance).filter(
    item => item?.status === 'Present'
  ).length

  const absentCount = Object.values(attendance).filter(
    item => item?.status === 'Absent'
  ).length

  const markedCount = presentCount + absentCount

  const attendancePercentage = students.length
    ? Math.round((presentCount / students.length) * 100)
    : 0

  // Calendar calculations
  const year = calendarMonth.getFullYear()
  const month = calendarMonth.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => index + 1
    ),
  ]

  function changeMonth(direction) {
    setCalendarMonth(
      new Date(year, month + direction, 1)
    )
  }

  function selectDay(day) {
    if (!day) return

    const date = formatDate(
      new Date(year, month, day)
    )

    setSelectedDate(date)
  }

  function goToToday() {
    const today = new Date()

    setCalendarMonth(today)
    setSelectedDate(formatDate(today))
  }

  return (
    <div className="attendance-page">

      {/* Header */}
      <div className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">
            SMARTKAKSHA CLASSROOM
          </span>

          <h1>Attendance <span>📚</span></h1>

          <p>
            Let's check who's present in class today!
          </p>
        </div>

        <div className="selected-date-badge">
          <span>📅</span>
          {selectedDate}
        </div>
      </div>

      {/* Calendar and summary */}
      <div className="attendance-layout">

        {/* Calendar */}
        <section className="calendar-card">

          <div className="calendar-doodle doodle-star">✦</div>
          <div className="calendar-doodle doodle-pencil">✎</div>
          <div className="calendar-doodle doodle-sparkle">✧</div>

          <div className="calendar-top">
            <div>
              <span className="calendar-label">
                ✏️ PICK A DATE
              </span>

              <h2>
                {calendarMonth.toLocaleDateString('en-IN', {
                  month: 'long',
                  year: 'numeric',
                })}
              </h2>
            </div>

            <div className="calendar-navigation">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                ›
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
              day => (
                <span key={day}>{day}</span>
              )
            )}
          </div>

          <div className="calendar-grid">
            {calendarDays.map((day, index) => {
              if (!day) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="calendar-empty"
                  />
                )
              }

              const date = formatDate(
                new Date(year, month, day)
              )

              const isSelected = date === selectedDate
              const isToday = date === formatDate(new Date())

              return (
                <button
                  type="button"
                  key={date}
                  className={[
                    'calendar-day',
                    isSelected ? 'selected-day' : '',
                    isToday ? 'today-day' : '',
                  ].join(' ')}
                  onClick={() => selectDay(day)}
                >
                  {day}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            className="calendar-today-button"
            onClick={goToToday}
          >
            ✨ Go to Today
          </button>

        </section>

        {/* Summary */}
        <section className="attendance-summary-panel">

          <span className="summary-eyebrow">
            🌈 DAILY OVERVIEW
          </span>

          <h2>Class Summary</h2>

          <p className="summary-date">
            {selectedDate}
          </p>

          <div className="summary-stat total-summary">
            <span>👩‍🎓 Total Students</span>
            <strong>{students.length}</strong>
          </div>

          <div className="summary-stat present-summary">
            <span>🟢 Present</span>
            <strong>{presentCount}</strong>
          </div>

          <div className="summary-stat absent-summary">
            <span>🔴 Absent</span>
            <strong>{absentCount}</strong>
          </div>

          <div className="summary-progress">
            <div className="progress-heading">
              <span>Attendance marked</span>
              <strong>
                {markedCount}/{students.length}
              </strong>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    students.length
                      ? (markedCount / students.length) * 100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="attendance-percentage">
            <span>Present percentage</span>
            <strong>{attendancePercentage}%</strong>
          </div>

        </section>
      </div>

      {/* Student attendance list */}
      <section className="attendance-list-card">

        <div className="list-heading">
          <div>
            <span className="attendance-eyebrow">
              📝 STUDENT REGISTER
            </span>

            <h2>Mark Attendance</h2>

            <p>
              Switch ON for Present and OFF for Absent.
            </p>
          </div>

          <span className="student-count">
            {students.length} Students
          </span>
        </div>

        {error && (
          <div className="attendance-error">
            ⚠️ {error}
          </div>
        )}

        {loading ? (
          <div className="attendance-empty">
            Loading students...
          </div>
        ) : students.length === 0 ? (
          <div className="attendance-empty">
            No active students found. Add students first.
          </div>
        ) : (
          <div className="attendance-student-list">

            {students.map(student => {
              const status = attendance[student.id]?.status

              const isPresent = status === 'Present'

              const isMarked =
                status === 'Present' || status === 'Absent'

              return (
                <div
                  className="attendance-student-row"
                  key={student.id}
                >

                  <div className="student-details">
                    <div className="student-avatar">
                      {(student.name || 'S')
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>
                        {student.name || 'Unnamed Student'}
                      </h3>

                      <p>
                        {student.className ||
                          student.class ||
                          'Class not set'}
                      </p>
                    </div>
                  </div>

                  <div className="student-attendance-control">

                    <span
                      className={`attendance-label ${
                        isPresent
                          ? 'label-present'
                          : isMarked
                            ? 'label-absent'
                            : 'label-unmarked'
                      }`}
                    >
                      {isPresent
                        ? 'Present'
                        : isMarked
                          ? 'Absent'
                          : 'Not Marked'}
                    </span>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isPresent}
                      aria-label={`Toggle attendance for ${student.name}`}
                      disabled={savingStudent === student.id}
                      className={`attendance-toggle ${
                        isPresent
                          ? 'toggle-present'
                          : 'toggle-absent'
                      }`}
                      onClick={() => toggleAttendance(student.id)}
                    >
                      <span className="toggle-text">
                        {isPresent ? 'ON' : 'OFF'}
                      </span>

                      <span className="toggle-knob" />
                    </button>

                  </div>
                </div>
              )
            })}

          </div>
        )}
      </section>

      <div className="attendance-footer">
        Made with care for your classroom 💜
      </div>

    </div>
  )
}
