import { useCallback, useEffect, useState, type FormEvent } from 'react'
import './Portal.css'

type User = { id: string; displayName: string; email: string; roles?: string[]; status?: string; role?: string }
type RecordItem = { id: string; [key: string]: unknown }

const moduleNames = ['Profile', 'Enrollment', 'Student Records', 'Courses', 'Resources', 'Assignments', 'Quizzes', 'Attendance', 'Results', 'Messages', 'Announcements']

export function StudentPortal() {
  const saved = sessionStorage.getItem('unilearn:session')
  const lastSignup = sessionStorage.getItem('unilearn:lastSignup')
  const user = saved ? JSON.parse(saved) as User : lastSignup ? JSON.parse(lastSignup) as User : null
  const [active, setActive] = useState('Overview')
  const [data, setData] = useState<Record<string, RecordItem[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [recentEnrollment, setRecentEnrollment] = useState<Enrollment | null>(null)
  const userRoles = user?.roles || (user?.role ? [user.role] : [])
  const canAccessStudentRecords = userRoles.some(role => /^(admin|administrator|teacher)$/i.test(role))
  const visibleModules = canAccessStudentRecords ? moduleNames : moduleNames.filter(name => name !== 'Student Records')
  const userId = user?.id

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    if (!userId) {
      window.location.href = '/login'
      return
    }
    Promise.all([
      fetch('/api/courses/my-enrollments', { credentials: 'include' }),
      fetch('/api/courses', { credentials: 'include' }),
      fetch('/api/resources', { credentials: 'include' }),
      fetch('/api/conversations', { credentials: 'include' }),
    ]).then(async responses => {
      const failedResponse = responses.find(response => !response.ok)
      if (failedResponse) throw new Error(`Backend request failed (${failedResponse.status}).`)
      return Promise.all(responses.map(response => response.json()))
    }).then(([courses, catalog, resources, conversations]) => {
      setData({ Courses: courses, CourseCatalog: catalog, Resources: resources, Messages: conversations })
    }).catch(() => setError('Backend data could not be loaded.'))
      .finally(() => setLoading(false))
  }, [userId])

  function logout() {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined)
    sessionStorage.removeItem('unilearn:session')
    window.location.href = '/login'
  }

  const isVerified = true

  return (
    <div className="portal">
      <aside className="portal-sidebar">
        <a className="portal-brand" href="/dashboard">UniLearn</a>
        <nav aria-label="Student modules">
          {['Overview', ...visibleModules].map(name => (
            <button key={name} className={active === name ? 'active' : ''} onClick={() => setActive(name)}>{name}</button>
          ))}
        </nav>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </aside>
      <main className="portal-main">
        <header className="portal-header">
          <div><p>Student workspace</p><h1>{active}</h1></div>
          <div className="user-chip"><strong>{user?.displayName}</strong><span>{user?.email}</span></div>
        </header>

        {error && <p className="portal-error">{error}</p>}
        {loading ? <p>Loading backend data...</p> : (
          <>
            {active === 'Overview' && (
              <>
                <section className="overview-intro">
                  <div>
                    <p className="overview-eyebrow">University learning management system</p>
                    <h2>UniLearn overview</h2>
                    <p>UniLearn brings teaching, learning, academic records, and communication together in one organized university workspace.</p>
                  </div>
                  <div className="overview-visual" aria-hidden="true">
                    <span className="visual-ring"></span>
                    <span className="visual-book">UL</span>
                  </div>
                </section>
                <section className="overview-description">
                  <article>
                    <span className="feature-number">01</span>
                    <h3>Designed for the university community</h3>
                    <p>UniLearn supports administrators, teachers, and students with clear responsibilities and learning tools appropriate to each role.</p>
                  </article>
                  <article>
                    <span className="feature-number">02</span>
                    <h3>One place for academic learning</h3>
                    <p>Students can explore courses, find study materials, complete coursework, review results, and stay informed about university activities.</p>
                  </article>
                  <article>
                    <span className="feature-number">03</span>
                    <h3>Simple communication and progress</h3>
                    <p>Announcements and messages keep everyone connected, while attendance, grades, assignments, and quizzes help learners follow their progress.</p>
                  </article>
                </section>
                <section className="overview-focus">
                  <h2>What UniLearn makes possible</h2>
                  {[
                    ['Learn', 'Access course content and resources in a structured digital classroom.'],
                    ['Participate', 'Submit assignments, attempt quizzes, and take part in course activities.'],
                    ['Track', 'Review attendance, assessment outcomes, and academic progress.'],
                    ['Connect', 'Receive announcements and communicate with teachers and classmates.'],
                  ].map(([title, description], index) => (
                    <article key={title}>
                      <span className="focus-icon">{index + 1}</span>
                      <div><h3>{title}</h3><p>{description}</p></div>
                    </article>
                  ))}
                </section>
              </>
            )}
            {active !== 'Overview' && (
              <section className="data-panel">
                <div className="panel-title"><h2>{active}</h2><span>Backend module</span></div>
                {active === 'Enrollment' ? (
                  <>
                    <div className="enrollment-hero">
                      <div>
                        <p>Admissions application</p>
                        <h2>Complete student enrollment</h2>
                        <span>Please provide accurate information for all required fields.</span>
                      </div>
                      <div className="enrollment-progress" aria-label="Enrollment progress">
                        <strong>3 sections</strong>
                        <div><i></i></div>
                        <span>Student • Family • Academic</span>
                      </div>
                    </div>
                    {recentEnrollment ? (
                      <>
                        <div className="saved-enrollment-note">
                          <div><span>✓</span><p><strong>Enrollment saved</strong><small>You can review and edit every submitted detail below.</small></p></div>
                          <button type="button" onClick={() => setActive('Student Records')}>View all records</button>
                        </div>
                        <EnrollmentForm record={recentEnrollment} onSaved={() => { setRecentEnrollment(null); setActive('Student Records') }} />
                      </>
                    ) : (
                      <EnrollmentForm onSaved={savedRecord => {
                        if (savedRecord) setRecentEnrollment(savedRecord)
                      }} />
                    )}
                  </>
                ) : active === 'Student Records' ? (
                  canAccessStudentRecords ? <StudentRecords user={user!} /> : <div className="student-record-access-denied"><strong>Restricted student records</strong><span>Only administrators and teachers can access this page.</span></div>
                ) : active === 'Results' ? (
                  <ResultsWorkspace user={user!} courses={data.Courses || []} />
                ) : active === 'Profile' ? (
                  <StudentProfileWorkspace />
                ) : active === 'Courses' ? (
                  <ModuleData name={active} rows={data.CourseCatalog || []} user={user!} />
                ) : ['Assignments','Quizzes','Attendance','Messages','Announcements'].includes(active) ? (
                  <StudentWorkspace moduleName={active} courses={data.Courses || []} />
                ) : isVerified ? (
                  <ModuleData name={active} rows={data[active] || []} user={user!} />
                ) : (
                  <p className="empty-state">This module requires verified student access.</p>
                )}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  )
}

type Enrollment = Record<string, unknown> & { id: string }

const formSections: Record<string, { title: string; subtitle: string }> = {
  identity: { title: 'Section 01 — Student Information', subtitle: 'Personal identity and contact details' },
  parent: { title: 'Section 02 — Parent / Guardian Information', subtitle: 'Family, guardian, and emergency contact details' },
  academic: { title: 'Section 03 — Academic Information', subtitle: 'Program, department, course, and enrollment details' },
}

const enrollmentFields = [
  ['studentId', 'Student ID', 'text', true],
  ['firstName', 'First name', 'text', true],
  ['lastName', 'Last name', 'text', true],
  ['email', 'Email address', 'email', true],
  ['phone', 'Phone number', 'tel', true],
  ['dateOfBirth', 'Date of birth', 'date', true],
  ['gender', 'Gender', 'select', true, ['Male', 'Female', 'Other', 'Prefer not to say']],
  ['nationality', 'Nationality', 'select', true, ['Afghanistan', 'Bangladesh', 'Canada', 'India', 'Nepal', 'Pakistan', 'Sri Lanka', 'United States', 'United Kingdom', 'Other']],
  ['address', 'Street address', 'text', true],
  ['city', 'City', 'text', true],
  ['state', 'State / Province', 'text', true],
  ['postalCode', 'Postal code', 'text', true],
  ['country', 'Country', 'text', true],
  ['department', 'Department', 'select', true, ['Computer Science', 'Business Administration', 'Engineering', 'Arts & Humanities', 'Education', 'Social Sciences', 'Natural Sciences', 'Health Sciences']],
  ['program', 'Program / Degree', 'select', true, ['Bachelor of Computer Science', 'Bachelor of Business Administration', 'Bachelor of Engineering', 'Bachelor of Arts', 'Bachelor of Education', 'Bachelor of Science', 'Diploma Program', 'Certificate Program']],
  ['selectedCourse', 'Course to enroll in', 'select', true, []],
  ['enrollmentYear', 'Enrollment year', 'number', true],
  ['enrollmentType', 'Enrollment type', 'select', true, ['Undergraduate', 'Graduate', 'Diploma', 'Certificate', 'Exchange Student', 'Part-time']],
  ['guardianName', 'Guardian name', 'text', true],
  ['guardianPhone', 'Guardian phone', 'tel', true],
  ['guardianRelation', 'Relationship to student', 'text', true],
  ['previousSchool', 'Previous school', 'text', true],
  ['previousQualification', 'Previous qualification', 'text', true],
  ['emergencyContact', 'Emergency contact name', 'text', true],
  ['emergencyPhone', 'Emergency contact phone', 'tel', true],
  ['medicalInformation', 'Medical information', 'textarea', false],
] as const

const fieldSections: Record<string, string[]> = {
  identity: ['studentId', 'firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'gender', 'nationality', 'address', 'city', 'state', 'postalCode', 'country'],
  parent: ['guardianName', 'guardianPhone', 'guardianRelation', 'emergencyContact', 'emergencyPhone', 'previousSchool', 'previousQualification', 'medicalInformation'],
  academic: ['department', 'program', 'selectedCourse', 'enrollmentYear', 'enrollmentType'],
}

function emptyEnrollment(): Record<string, string> {
  return enrollmentFields.reduce((result, [key]) => ({ ...result, [key]: key === 'enrollmentType' ? 'Undergraduate' : '' }), {})
}

function EnrollmentForm({ record, onSaved, userId }: { record?: Enrollment; onSaved?: (record?: Enrollment) => void; userId?: string } = {}) {
  const initial = record ? enrollmentFields.reduce((result, [key]) => ({
    ...result,
    [key]: key === 'dateOfBirth' && record.date_of_birth
      ? String(record.date_of_birth).slice(0, 10)
      : String(record[key] ?? record[key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)] ?? ''),
  }), {}) : emptyEnrollment()
  const [form, setForm] = useState<Record<string, string>>(initial)
  const [message, setMessage] = useState('')
  const [courseOptions, setCourseOptions] = useState<Array<{ id: string; code: string; title: string; department_name: string; enrollment_deadline?: string; enrolled_student_count?: number; capacity?: number }>>([])

  useEffect(() => {
    fetch('/api/courses', { credentials: 'include' })
      .then(response => response.ok ? response.json() : [])
      .then((courses: Array<{ id: string; code: string; title: string; department_name: string; enrollment_deadline?: string; enrolled_student_count?: number; capacity?: number }>) => setCourseOptions(courses))
      .catch(() => setCourseOptions([]))
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const url = record ? `/api/users/enrollments/${record.id}` : '/api/users/enrollments'
    let courseId: string | undefined
    if (!record) {
      const selected = courseOptions.find(course => course.title === form.selectedCourse)
      courseId = selected?.id
    }
    const saved = sessionStorage.getItem('unilearn:session')
    const session = saved ? JSON.parse(saved) as { id?: string } : null
    const response = await fetch(url, {
      method: record ? 'PATCH' : 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(record && userId ? { 'X-User-Id': userId } : {}),
      },
      credentials: 'include',
      body: JSON.stringify({ ...form, courseId, userId: session?.id, enrollmentYear: Number(form.enrollmentYear) }),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) {
      setMessage(result.message || 'Unable to save enrollment.')
      return
    }
    setMessage(record ? 'Student information updated.' : 'Student enrollment completed.')
    if (!record) setForm(emptyEnrollment())
    onSaved?.(record ? record : result as Enrollment)
  }

  return (
    <form className="enrollment-form" onSubmit={submit}>
      {Object.entries(fieldSections).map(([section, keys], index) => (
        <fieldset className={`enrollment-section ${section === 'academic' ? 'academic-section' : ''}`} key={section}>
          <legend>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{formSections[section].title}</strong><small>{formSections[section].subtitle}</small></div>
          </legend>
          <div className="enrollment-form-grid">
            {enrollmentFields.filter(([key]) => keys.includes(key)).map(field => {
              const [key, label, type, required, options] = field as unknown as readonly [string, string, string, boolean, readonly string[] | undefined]
              return (
                <label key={key} className={type === 'textarea' ? 'full-field' : ''}>
                  <span>{label}{required ? ' *' : ''}</span>
                  {type === 'textarea' ? (
                    <textarea required={required} placeholder={`Enter ${label.toLowerCase()}`} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} />
                  ) : type === 'select' ? (
                    <select required={required} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })}>
                      <option value="">Select {label.toLowerCase()}</option>
                      {key === 'selectedCourse'
                        ? courseOptions
                            .filter(course => {
                              if (course.enrollment_deadline) {
                                const deadline = new Date(`${String(course.enrollment_deadline).slice(0, 10)}T23:59:59.999Z`)
                                if (new Date() > deadline) return false
                              }
                              if (course.capacity !== undefined && course.enrolled_student_count !== undefined) {
                                if (Number(course.enrolled_student_count) >= Number(course.capacity)) return false
                              }
                              return true
                            })
                            .map(course => <option key={course.id} value={course.title}>{course.code} - {course.title}</option>)
                        : options?.map(option => <option key={option} value={option}>{option}</option>)}
                    </select>
                  ) : (
                    <input required={required} type={type} placeholder={`Enter ${label.toLowerCase()}`} autoComplete={key === 'email' ? 'email' : key === 'phone' || key === 'guardianPhone' || key === 'emergencyPhone' ? 'tel' : 'off'} value={form[key]} onChange={event => setForm({ ...form, [key]: event.target.value })} />
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}
      {message && <p className="form-message">{message}</p>}
      <div className="enrollment-actions">
        <p><span>*</span> Required fields</p>
        <button className="enrollment-submit" type="submit">
          {record ? 'Save changes' : 'Submit enrollment'} <b aria-hidden="true">→</b>
        </button>
      </div>
    </form>
  )
}

function StudentRecords({ user }: { user: User }) {
  const [records, setRecords] = useState<Enrollment[]>([])
  const [editing, setEditing] = useState<Enrollment | null>(null)
  const [message, setMessage] = useState('')
  const userRoles = user.roles || (user.role ? [user.role] : [])
  const canManageRecords = userRoles.some(role => /^(admin|administrator)$/i.test(role))

  const load = useCallback(async () => {
    const response = await fetch('/api/users/enrollments', { headers: { 'X-User-Id': user.id } })
    if (response.ok) setRecords(await response.json())
  }, [user.id])

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void load() }, [load])

  async function remove(record: Enrollment) {
    if (!window.confirm(`Delete the enrollment for ${record.first_name} ${record.last_name}?`)) return
    const response = await fetch(`/api/users/enrollments/${record.id}`, {
      method: 'DELETE',
      headers: { 'X-User-Id': user.id },
    })
    if (response.ok) {
      setMessage('Student enrollment deleted.')
      await load()
    }
  }

  async function updateStatus(record: Enrollment) {
    const leftInstitution = String(record.status || 'ACTIVE').toUpperCase() !== 'LEFT_INSTITUTION'
    const response = await fetch(`/api/users/enrollments/${record.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-User-Id': user.id },
      body: JSON.stringify({ status: leftInstitution ? 'LEFT_INSTITUTION' : 'ACTIVE' }),
    })
    if (response.ok) {
      setMessage(leftInstitution ? 'Student marked as left the institution.' : 'Student restored to active status.')
      await load()
    }
  }

  if (editing) return (
    <div>
      <button className="records-back" onClick={() => setEditing(null)}>← Back to student records</button>
      <EnrollmentForm record={editing} userId={user.id} onSaved={() => { setEditing(null); load(); setMessage('Student information updated.') }} />
    </div>
  )

  return (
    <div className="student-records">
      {message && <p className="form-message">{message}</p>}
      <div className="records-header">
        <div><p>{canManageRecords ? 'Administrator' : 'Faculty'} directory</p><h2>Student Records</h2><span>Authorized academic student directory</span></div>
        <div className="records-header-icon" aria-hidden="true">UL</div>
      </div>
      {!!records.length && <div className="records-summary">
        <div><strong>{records.length}</strong><span>Total students</span></div>
        <div><strong>{records.filter(record => String(record.status).toUpperCase() !== 'LEFT_INSTITUTION').length}</strong><span>Active students</span></div>
        <div><strong>{records.filter(record => String(record.status).toUpperCase() === 'LEFT_INSTITUTION').length}</strong><span>Left institution</span></div>
        <div><strong>{new Set(records.map(record => String(record.department))).size}</strong><span>Departments</span></div>
      </div>}
      {!records.length ? <p className="empty-state">No student enrollments have been submitted yet.</p> : (
        <div className="records-grid">
          {records.map(record => (
            <article className={`student-record ${String(record.status).toUpperCase() === 'LEFT_INSTITUTION' ? 'student-left' : ''}`} key={record.id}>
              <div className="record-avatar">{String(record.first_name).charAt(0)}{String(record.last_name).charAt(0)}</div>
              <div className="record-summary">
                <strong>{String(record.first_name)} {String(record.last_name)}</strong>
                <span>{String(record.student_id)} · {String(record.program)}</span>
                <span>{String(record.email)} · {String(record.phone)}</span>
                <span className={`student-status ${String(record.status).toUpperCase() === 'LEFT_INSTITUTION' ? 'left' : 'active'}`}>
                  {String(record.status).toUpperCase() === 'LEFT_INSTITUTION' ? 'Left institution' : 'Active student'}
                </span>
              </div>
              <dl>
                <div><dt>Department</dt><dd>{String(record.department)}</dd></div>
                <div><dt>Year</dt><dd>{String(record.enrollment_year)}</dd></div>
                <div><dt>Nationality</dt><dd>{String(record.nationality)}</dd></div>
                <div className="record-courses"><dt>Courses</dt><dd>{String(record.selected_course || 'Not specified').split(',').map(course => <span key={course}>{course.trim()}</span>)}</dd></div>
              </dl>
              <div className="record-actions">
                {canManageRecords && <button type="button" onClick={() => setEditing(record)}>Edit</button>}
                {canManageRecords && <button type="button" onClick={() => updateStatus(record)}>
                  {String(record.status).toUpperCase() === 'LEFT_INSTITUTION' ? 'Restore active' : 'Mark as left'}
                </button>}
                {canManageRecords && <button type="button" className="delete" onClick={() => remove(record)}>Delete</button>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function StudentProfileWorkspace() {
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null)
  const [enrollments, setEnrollments] = useState<RecordItem[]>([])
  useEffect(() => {
    fetch('/api/users/profile/me', { credentials: 'include' })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (result) {
          setProfile(result.profile)
          setEnrollments(result.enrollments)
        }
      })
  }, [])
  return (
    <div className="student-records">
      <div className="records-header"><div><p>Personal account</p><h2>Student Profile</h2><span>Registration and enrolled-course information</span></div></div>
      {profile ? (
        <>
          <dl className="records-summary">
            <div><strong>{String(profile.registration_number || profile.student_id || '-')}</strong><span>Registration number</span></div>
            <div><strong>{String(profile.display_name || '-')}</strong><span>Full name</span></div>
            <div><strong>{String(profile.email || '-')}</strong><span>Email</span></div>
            <div><strong>{String(profile.status || 'ACTIVE')}</strong><span>Account status</span></div>
          </dl>
          <div className="records-grid">{enrollments.length ? enrollments.map(row => (
            <article className="student-record" key={String(row.id)}><div className="record-summary"><strong>{String(row.code)} - {String(row.title)}</strong><span>{String(row.department_name)} · {String(row.semester_name)}</span><span>{String(row.enrollment_status)}</span></div></article>
          )) : <p className="empty-state">No enrolled courses yet.</p>}</div>
        </>
      ) : <p className="empty-state">Loading profile...</p>}
    </div>
  )
}

function StudentWorkspace({ moduleName, courses }: { moduleName: string; courses: RecordItem[] }) {
  const [items, setItems] = useState<RecordItem[]>([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [selectedQuiz, setSelectedQuiz] = useState<RecordItem | null>(null)
  const [questions, setQuestions] = useState<RecordItem[]>([])
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<RecordItem | null>(null)
  const [selectedConversationId, setSelectedConversationId] = useState('')
  const [messages, setMessages] = useState<RecordItem[]>([])
  const [submittingId, setSubmittingId] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const loadMessages = useCallback(async (conversationId: string) => {
    const response = await fetch(`/api/conversations/${conversationId}/messages`, { credentials: 'include' })
    if (!response.ok) throw new Error(`Unable to load messages (${response.status}).`)
    return await response.json() as RecordItem[]
  }, [])

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    async function load() {
      try {
        if (moduleName === 'Assignments') {
          const response = await fetch('/api/student/assignments', { credentials: 'include' })
          if (!response.ok) throw new Error(`Unable to load assignments (${response.status}).`)
          setItems(await response.json())
        } else if (moduleName === 'Quizzes') {
          const response = await fetch('/api/student/quizzes', { credentials: 'include' })
          if (!response.ok) throw new Error(`Unable to load quizzes (${response.status}).`)
          setItems(await response.json())
        } else if (moduleName === 'Attendance') {
          const response = await fetch('/api/student/attendance', { credentials: 'include' })
          if (!response.ok) throw new Error(`Unable to load attendance (${response.status}).`)
          setItems(await response.json())
        } else if (moduleName === 'Messages') {
          const response = await fetch('/api/conversations', { credentials: 'include' })
          if (!response.ok) throw new Error(`Unable to load conversations (${response.status}).`)
          setItems(await response.json())
        } else if (moduleName === 'Announcements') {
          const courseRows = courses as Array<{ course_id: string; id: string; code: string; title: string }>
          const loaded: RecordItem[] = []
          for (const course of courseRows) {
            const id = String(course.course_id || course.id)
            if (!id) continue
            const response = await fetch(`/api/courses/${id}/announcements`, { credentials: 'include' })
            if (!response.ok) throw new Error(`Unable to load announcements (${response.status}).`)
            loaded.push(...await response.json())
          }
          setItems(loaded)
        }
      } catch {
        setMessage(`Unable to load ${moduleName.toLowerCase()}. Please try again.`)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [moduleName, courses])

  useEffect(() => {
    if (moduleName !== 'Messages' || !selectedConversationId) return
    let active = true
    const refresh = async () => {
      try {
        const nextMessages = await loadMessages(selectedConversationId)
        if (active) setMessages(nextMessages)
      } catch {
        if (active) setMessage('Unable to refresh this conversation.')
      }
    }
    void refresh()
    const interval = window.setInterval(() => { void refresh() }, 5000)
    return () => {
      active = false
      window.clearInterval(interval)
    }
  }, [loadMessages, moduleName, selectedConversationId])

  async function submitAssignment(event: FormEvent<HTMLFormElement>, item: RecordItem) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('file')
    if (!(file instanceof File) || !file.size) {
      setMessage('Choose a file before submitting.')
      return
    }
    const formData = new FormData()
    formData.append('file', file)
    setSubmittingId(String(item.id))
    try {
      const response = await fetch(`/api/student/assignments/${String(item.id)}/submissions/upload`, {
        method: 'POST', credentials: 'include', body: formData,
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.message || 'Unable to submit assignment.')
      setItems(current => current.map(row => row.id === item.id ? {
        ...row,
        submission_id: result.id,
        submission_status: result.status,
        storage_key: result.storage_key,
        original_name: result.original_name,
        mime_type: result.mime_type,
        file_size: result.file_size,
        submitted_at: result.submitted_at,
        score: result.score,
        feedback: result.feedback,
      } : row))
      setMessage('Assignment submitted successfully.')
      form.reset()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to submit assignment.')
    } finally {
      setSubmittingId('')
    }
  }

  async function startQuiz(quiz: RecordItem) {
    setQuizResult(null)
    setAnswers({})
    if (quiz.attempt_status && quiz.attempt_status !== 'IN_PROGRESS') {
      setQuizResult({ score: quiz.score, maximum_score: quiz.maximum_score })
      setSelectedQuiz(quiz)
      setQuestions([])
      return
    }
    setSelectedQuiz(quiz)
    const response = await fetch(`/api/student/quizzes/${String(quiz.id)}/attempt`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    })
    if (!response.ok) {
      setMessage('Unable to start quiz.')
      return
    }
    const result = await response.json()
    setSelectedQuiz({ ...quiz, attempt_id: result.attempt?.id })
    setQuestions(result.questions || [])
  }

  async function submitQuizAttempt() {
    if (!selectedQuiz) return
    const attemptId = String(selectedQuiz.attempt_id || '')
    if (!attemptId) {
      setMessage('No active attempt was started.')
      return
    }
    const response = await fetch(`/api/student/quiz-attempts/${attemptId}/submit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ answers }),
    })
    if (!response.ok) {
      setMessage('Unable to submit quiz.')
      return
    }
    setQuizResult(await response.json())
  }

  async function openPrivateChat() {
    if (!selectedCourse) {
      setMessage('Select an enrolled course.')
      return
    }
    const response = await fetch(`/api/conversations/student/courses/${selectedCourse}/private-chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    })
    if (!response.ok) {
      setMessage('Unable to open private teacher chat.')
      return
    }
    const conversation = await response.json()
    setItems(current => [conversation, ...current.filter(item => item.id !== conversation.id)])
    setSelectedConversationId(String(conversation.id))
    setMessage('Private teacher chat opened.')
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedConversationId) return
    const form = event.currentTarget
    const body = String(new FormData(form).get('message') || '').trim()
    if (!body) return
    const response = await fetch(`/api/conversations/${selectedConversationId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ body }),
    })
    if (!response.ok) {
      setMessage('Unable to send this message.')
      return
    }
    form.reset()
    setMessages(await loadMessages(selectedConversationId))
    setMessage('')
  }

  if (loading) return <p className="empty-state">Loading {moduleName.toLowerCase()}...</p>
  return (
    <div className="student-workspace">
      {message && <p className="form-message" role="status">{message}</p>}
      {moduleName === 'Assignments' && (
        items.length ? <div className="records-grid">{items.map(item => (
          <article className="student-record" key={String(item.id)}>
            <div className="record-summary"><strong>{String(item.title)}</strong><span>{String(item.course_code)} - {String(item.course_title)}</span><span>Deadline: {item.deadline_at ? new Date(String(item.deadline_at)).toLocaleString() : '-'}</span><span>Marks: {String(item.score ?? '-')} / {String(item.maximum_score)}</span><span>Feedback: {String(item.feedback || 'Not provided')}</span></div>
            {typeof item.storage_key === 'string' && item.storage_key.startsWith('uploads/submissions/') && <a href={`/api/student/assignments/submissions/${encodeURIComponent(String(item.submission_id))}/download`}>Download submitted file: {String(item.original_name || 'submission')}</a>}
            <form className="record-actions" onSubmit={event => { void submitAssignment(event, item) }}>
              <label>Submission file<input type="file" name="file" required /><small>Maximum file size: 25 MB</small></label>
              <button type="submit" disabled={submittingId === item.id}>{submittingId === item.id ? 'Uploading…' : item.submission_id ? 'Update submission' : 'Submit assignment'}</button>
            </form>
          </article>
        ))}</div> : <p className="empty-state">No assignments are available.</p>
      )}
      {moduleName === 'Quizzes' && (
        <>
          {items.length ? <div className="records-grid">{items.map(item => (
            <article className="student-record" key={String(item.id)}><div className="record-summary"><strong>{String(item.title)}</strong><span>{String(item.course_code)} - {String(item.course_title)}</span><span>{item.score == null ? 'Not attempted' : `Score: ${String(item.score)} / ${String(item.maximum_score)}`}</span></div><div className="record-actions"><button type="button" onClick={() => startQuiz(item)}>{item.attempt_status && item.attempt_status !== 'IN_PROGRESS' ? 'View result' : 'Start / continue quiz'}</button></div></article>
          ))}</div> : <p className="empty-state">No quizzes are available.</p>}
          {selectedQuiz && questions.length > 0 && <div className="record-actions"><strong>{String(selectedQuiz.title)}</strong>{questions.map(question => (
            <label key={String(question.id)}>
              <span>{String(question.prompt)}</span>
              {String(question.question_type).toUpperCase() === 'MCQ' && Array.isArray(question.options) ? (
                <div className="mcq-options">{(question.options as string[]).map(option => (
                  <label key={option}><input type="radio" name={`question-${String(question.id)}`} value={option} checked={answers[String(question.id)] === option} onChange={event => setAnswers({ ...answers, [String(question.id)]: event.target.value })} /> {option}</label>
                ))}</div>
              ) : (
                <input value={answers[String(question.id)] || ''} onChange={event => setAnswers({ ...answers, [String(question.id)]: event.target.value })} />
              )}
            </label>
          ))}</div>}
          {selectedQuiz && questions.length > 0 && <button className="enrollment-submit" type="button" onClick={submitQuizAttempt}>Submit quiz</button>}
          {quizResult && <p className="form-message">Quiz score: {String(quizResult.score)}</p>}
        </>
      )}
      {moduleName === 'Attendance' && (
        items.length ? <div className="records-grid">{items.map(item => <article className="student-record" key={`${String(item.course_id)}-${String(item.session_id)}`}><div className="record-summary"><strong>{String(item.code)} - {String(item.title)}</strong><span>{item.session_at ? new Date(String(item.session_at)).toLocaleString() : '-'}</span><span>Status: {String(item.status)}</span></div></article>)}</div> : <p className="empty-state">No attendance records are available.</p>
      )}
      {moduleName === 'Announcements' && (
        items.length ? <div className="records-grid">{items.map(item => <article className="student-record" key={String(item.id)}><div className="record-summary"><strong>{String(item.latest_message || 'Course announcement')}</strong><span>{item.updated_at ? new Date(String(item.updated_at)).toLocaleString() : '-'}</span></div></article>)}</div> : <p className="empty-state">No course announcements are available.</p>
      )}
      {moduleName === 'Messages' && (
        <>
          <label>Enrolled course<select value={selectedCourse} onChange={event => setSelectedCourse(event.target.value)}><option value="">Select course</option>{courses.map(course => <option key={String(course.course_id || course.id)} value={String(course.course_id || course.id)}>{String(course.code)} - {String(course.title)}</option>)}</select></label>
          <button className="enrollment-submit" type="button" onClick={openPrivateChat}>Open private teacher chat</button>
          <div className="teacher-message-workspace">
            <aside>{items.map(item => <button type="button" key={String(item.id)} className={selectedConversationId === item.id ? 'active' : ''} onClick={() => setSelectedConversationId(String(item.id))}><strong>{String(item.course_title || item.kind || 'Conversation')}</strong><small>{String(item.latest_message || '')}</small></button>)}</aside>
            <div className="teacher-message-thread">
              {selectedConversationId ? <>
                <div className="teacher-message-list">{messages.map(item => <article key={String(item.id)}><strong>{String(item.sender_name || 'Participant')}</strong><p>{String(item.body)}</p><small>{new Date(String(item.sent_at)).toLocaleString()}</small></article>)}</div>
                <form onSubmit={event => { void sendMessage(event) }}><input name="message" required maxLength={4000} placeholder="Write a private message…" /><button type="submit">Send</button></form>
              </> : <p className="empty-state">Select a conversation or open a teacher chat.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function ModuleData({ name, rows, user }: { name: string; rows: RecordItem[]; user: User }) {
  if (name === 'Results') return null
  if (name === 'Courses') return <CourseCatalog rows={rows} />
  if (name === 'Resources') return <ResourceLibrary rows={rows} user={user} />
  if (name === 'Messages') return <DataTable rows={rows} />
  return <p className="empty-state">{name} data is available through the course-specific backend endpoints.</p>
}

const resourceFolders = [
  'Books & PDFs', 'Lecture Notes', 'PPT Presentations', 'Video Lectures',
  'Past Papers', 'Assignment Guidelines', 'Reference Links', 'Teacher Documents',
]

function resourceFolderFor(resource: { classification?: string }) {
  const value = String(resource.classification || '').toLowerCase()
  if (/video|lecture video/.test(value)) return 'Video Lectures'
  if (/past paper|exam/.test(value)) return 'Past Papers'
  if (/assignment/.test(value)) return 'Assignment Guidelines'
  if (/reference link|link/.test(value)) return 'Reference Links'
  if (/teacher|document/.test(value)) return 'Teacher Documents'
  if (/presentation|ppt/.test(value)) return 'PPT Presentations'
  if (/book|pdf/.test(value)) return 'Books & PDFs'
  return 'Lecture Notes'
}

function ResourceLibrary({ rows, user }: { rows: RecordItem[]; user: User }) {
  const resources = rows.map(resource => ({
    id: String(resource.id),
    title: String(resource.title || 'Untitled resource'),
    type: String(resource.resource_type || 'FILE').toUpperCase(),
    department: String(resource.department_name || resource.department || 'Department unavailable'),
    course: String(resource.course_name || 'Course unavailable'),
    classification: String(resource.classification || ''),
    uploadedBy: String(resource.uploaded_by || 'Course teacher'),
    created_at: resource.created_at,
    storage_key: resource.storage_key,
  }))
  const [search, setSearch] = useState('')
  const [type, setType] = useState('All types')
  const [category, setCategory] = useState('All resources')
  const [course, setCourse] = useState('All courses')
  const [openCourse, setOpenCourse] = useState<string | null>(null)
  const [folder, setFolder] = useState('Books & PDFs')
  const [notice, setNotice] = useState('')
  const userRoles = user.roles || (user.role ? [user.role] : [])
  const hasResourceAccess = userRoles.some(role => /^(admin|administrator|student|teacher)$/i.test(role))
  const types = ['All types', ...Array.from(new Set(resources.map(resource => resource.type))).sort()]
  const courses = ['All courses', ...Array.from(new Set(resources.map(resource => resource.course))).sort()]

  async function shareResource(resource: { id: string; title: string }) {
    const url = `${window.location.origin}/api/resources/${encodeURIComponent(resource.id)}/download`
    if (!navigator.share) {
      if (!navigator.clipboard?.writeText) throw new Error('Sharing is not available in this browser.')
      await navigator.clipboard.writeText(url)
      setNotice('Permission-checked resource link copied.')
      return
    }
    await navigator.share({ title: resource.title, text: `UniLearn course resource: ${resource.title}`, url })
  }
  const visibleResources = resources.filter(resource =>
    (type === 'All types' || resource.type === type) &&
    (category === 'All resources' || resourceFolderFor(resource) === category) &&
    (course === 'All courses' || resource.course === course) &&
    `${resource.title} ${resource.course} ${resource.department} ${resource.classification}`.toLowerCase().includes(search.trim().toLowerCase())
  )
  const visibleCourses = Array.from(new Set(visibleResources.map(resource => resource.course))).sort()

  return (
    <div className="resource-library">
      <section className="resource-hero">
        <div><p>Central resource library</p><h2>Learn with trusted study materials</h2><span>Access books, notes, presentations, workbooks, and course guides.</span></div>
        <div className="resource-total"><strong>{resources.length}</strong><small>Library resources</small></div>
      </section>
      {notice && <p className="form-message" role="status">{notice}</p>}
      {!hasResourceAccess && <div className="resource-access-message"><strong>Restricted resource library</strong><span>Only Administrator, Student, and Teacher accounts can access course resources.</span></div>}
      {openCourse && (
        <section className="resource-folder-view">
          <nav className="resource-breadcrumb" aria-label="Resource location"><button type="button" onClick={() => setOpenCourse(null)}>My Drive</button><span>/</span><strong>{openCourse}</strong></nav>
          <div className="course-resource-hero">
            <div className="course-resource-symbol">{openCourse.slice(0, 2).toUpperCase()}</div>
            <div className="course-resource-title"><p>Course resource centre</p><h2>{openCourse}</h2><span>{resources.find(resource => resource.course === openCourse)?.department || 'University course materials'}</span></div>
          </div>
          <div className="course-resource-about">
            <div>
              <p>About this course</p>
              <h3>{openCourse} study resources</h3>
              <span>Explore approved learning materials, course documents, and teacher-provided resources for this subject. Resources are organized by material type for quick access.</span>
            </div>
            <dl>
              <div><dt>Department</dt><dd>{resources.find(resource => resource.course === openCourse)?.department || 'University Department'}</dd></div>
              <div><dt>Course instructor</dt><dd>{resources.find(resource => resource.course === openCourse)?.uploadedBy || user.displayName}</dd></div>
              <div><dt>Access</dt><dd>Enrolled students</dd></div>
            </dl>
          </div>
          <div className="course-resource-summary">
            <div><strong>{resources.filter(resource => resource.course === openCourse).length}</strong><span>Total resources</span></div>
            <div><strong>{resourceFolders.filter(name => resources.some(resource => resource.course === openCourse && resourceFolderFor(resource) === name)).length}</strong><span>Active folders</span></div>
            <div><strong>{new Set(resources.filter(resource => resource.course === openCourse).map(resource => resource.uploadedBy)).size}</strong><span>Contributors</span></div>
          </div>
          <div className="course-folder-heading"><div><p>Course library</p><h3>Browse by resource type</h3></div><span>{resourceFolders.length} folders</span></div>
          <div className="resource-folder-tabs course-resource-folders">{resourceFolders.map(name => {
            const count = resources.filter(resource => resource.course === openCourse && resourceFolderFor(resource) === name).length
            return <button type="button" className={folder === name ? 'active' : ''} key={name} onClick={() => setFolder(name)}><span>{name}</span><small>{count} items</small></button>
          })}</div>
          <div className="resource-folder-toolbar"><div><strong>{folder}</strong><span>{resources.filter(resource => resource.course === openCourse && resourceFolderFor(resource) === folder).length} files</span></div><small>Choose a resource to download or share</small></div>
          <div className="resource-folder-list">
            {resources.filter(resource => resource.course === openCourse && (
              resourceFolderFor(resource) === folder
            )).map(resource => (
              <article key={resource.id}>
                <div className="resource-file-name"><strong>{resource.title}</strong><span>{resource.type}</span></div>
                <dl className="resource-file-details"><div><dt>Course</dt><dd>{resource.course}</dd></div><div><dt>Department</dt><dd>{resource.department}</dd></div><div><dt>Uploaded by</dt><dd>{resource.uploadedBy}</dd></div><div><dt>Upload date</dt><dd>{resource.created_at ? new Date(String(resource.created_at)).toLocaleDateString() : 'Available now'}</dd></div></dl>
                {typeof resource.storage_key === 'string' && resource.storage_key.startsWith('uploads/') ?
                  <a href={`/api/resources/${encodeURIComponent(resource.id)}/download`}>Download</a> :
                  <button type="button" disabled title="No server-stored file is attached to this resource.">File unavailable</button>}
                <button type="button" onClick={() => { void shareResource(resource).catch(error => setNotice(error instanceof Error ? error.message : 'Unable to share this resource.')) }}>Share</button>
              </article>
            ))}
            {!resources.some(resource => resource.course === openCourse && resourceFolderFor(resource) === folder) && (
              <div className="resource-folder-empty"><span>□</span><strong>No materials in this folder yet</strong><small>Your teacher has not added materials here.</small></div>
            )}
          </div>
        </section>
      )}
      {!openCourse && <div className="resource-category-tabs" aria-label="Resource categories">
        {['All resources', ...resourceFolders].map(item => (
          <button type="button" className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>}
      {!openCourse && <div className="resource-toolbar">
        <label><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search resources, courses, or departments" /></label>
        <select value={type} onChange={event => setType(event.target.value)} aria-label="Filter resources by file type">
          {types.map(item => <option key={item}>{item}</option>)}
        </select>
        <select value={course} onChange={event => setCourse(event.target.value)} aria-label="Select course">
          {courses.map(item => <option key={item}>{item}</option>)}
        </select>
        <span>{visibleResources.length} results</span>
      </div>}
      {!openCourse && <div className="resource-drive-head"><div><strong>My Drive</strong><span>{visibleCourses.length} course folders</span></div><small>Updated resources appear here</small></div>}
      {!openCourse && <div className="resource-course-grid">
        {visibleCourses.map(courseName => {
          const courseResources = resources.filter(resource => resource.course === courseName)
          return (
            <button type="button" className="resource-course-folder" key={courseName} onClick={() => { setOpenCourse(courseName); setFolder('Books & PDFs') }}>
              <div className="drive-folder-icon" aria-hidden="true"><span></span></div>
              <div><strong>{courseName}</strong><small>{courseResources.length} materials</small></div>
              <b>Open →</b>
            </button>
          )
        })}
      </div>}
      {!visibleResources.length && <p className="empty-state">No resources match your search.</p>}
    </div>
  )
}

function ResultsWorkspace({ user, courses }: { user: User; courses: RecordItem[] }) {
  const roles = user.roles || (user.role ? [user.role] : [])
  const isTeacher = roles.some(role => /teacher|admin/i.test(role))
  const [records, setRecords] = useState<RecordItem[]>([])
  const [students, setStudents] = useState<RecordItem[]>([])
  const [selectedCourse, setSelectedCourse] = useState('')
  const [studentId, setStudentId] = useState('')
  const [activityType, setActivityType] = useState('EXAM')
  const [activityName, setActivityName] = useState('')
  const [score, setScore] = useState('')
  const [maximumScore, setMaximumScore] = useState('100')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    if (!isTeacher) {
      fetch(`/api/students/${user.id}/progress-report`)
        .then(response => response.ok ? response.json() : { results: [] })
        .then(report => setRecords(Array.isArray(report.results) ? report.results : []))
        .finally(() => setLoading(false))
      return
    }
    Promise.all([
      fetch('/api/users/students').then(response => response.ok ? response.json() : []),
      courses[0] ? fetch(`/api/courses/${courses[0].id}/results`).then(response => response.ok ? response.json() : []) : Promise.resolve([]),
    ]).then(([studentRows, resultRows]) => {
      setStudents(studentRows)
      setRecords(resultRows)
      if (courses[0]?.id) setSelectedCourse(String(courses[0].id))
    }).finally(() => setLoading(false))
  }, [isTeacher, user.id, courses])

  async function loadCourseResults(courseId: string) {
    setSelectedCourse(courseId)
    setLoading(true)
    const response = await fetch(`/api/courses/${courseId}/results`)
    setRecords(response.ok ? await response.json() : [])
    setLoading(false)
  }

  async function submitResult(event: FormEvent) {
    event.preventDefault()
    setMessage('')
    if (!selectedCourse || !studentId || !activityName || !score) {
      setMessage('Complete all result fields before publishing.')
      return
    }
    const numericScore = Number(score)
    const maximum = Number(maximumScore)
    if (numericScore < 0 || maximum <= 0 || numericScore > maximum) {
      setMessage('Enter a valid score within the maximum marks.')
      return
    }
    const response = await fetch(`/api/courses/${selectedCourse}/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentId, activityType, activityName, score: numericScore, maximumScore: maximum, actorId: user.id }),
    })
    if (!response.ok) {
      setMessage((await response.json().catch(() => ({}))).message || 'Unable to publish the result.')
      return
    }
    setActivityName('')
    setScore('')
    setMessage('Result published successfully.')
    await loadCourseResults(selectedCourse)
  }

  const totalObtained = records.reduce((sum, record) => sum + Number(record.score || 0), 0)
  const totalMaximum = records.reduce((sum, record) => sum + Number(record.maximum_score || record.maximumScore || 0), 0)
  const percentage = totalMaximum ? Math.round(totalObtained / totalMaximum * 100) : 0

  if (loading) return <p className="empty-state">Loading academic results...</p>

  if (!isTeacher) return (
    <div className="results-workspace">
      <section className="result-summary">
        <div><p>Academic performance</p><h2>My Results</h2><span>Published course assessments</span></div>
        <div className="result-score-ring"><strong>{percentage}%</strong><small>Overall</small></div>
      </section>
      <div className="result-stats">
        <article><small>Assessments</small><strong>{records.length}</strong><span>Published results</span></article>
        <article><small>Total score</small><strong>{totalObtained}/{totalMaximum}</strong><span>Across all courses</span></article>
        <article><small>Status</small><strong>{percentage >= 50 ? 'Good standing' : records.length ? 'Needs support' : 'No results'}</strong><span>Academic status</span></article>
      </div>
      {records.length ? <div className="result-table-wrap">
        <table className="result-table">
          <thead><tr><th>Course</th><th>Assessment</th><th>Score</th><th>Percentage</th><th>Grade</th></tr></thead>
          <tbody>{records.map(record => {
            const obtained = Number(record.score || 0)
            const maximum = Number(record.maximum_score || record.maximumScore || 0)
            const value = maximum ? Math.round(obtained / maximum * 100) : 0
            return <tr key={String(record.id)}><td><strong>{String(record.code || record.course_code || 'Course')}</strong><small>{String(record.title || record.course_title || '')}</small></td><td>{String(record.activity_type || 'Assessment')}</td><td><strong>{obtained}</strong> / {maximum}</td><td><span className={`grade-pill ${value >= 50 ? 'pass' : 'review'}`}>{value}%</span></td><td><strong>{value >= 90 ? 'A+' : value >= 80 ? 'A' : value >= 70 ? 'B' : value >= 60 ? 'C' : value >= 50 ? 'D' : 'F'}</strong></td></tr>
          })}</tbody>
        </table>
      </div> : <p className="empty-state">Your published results will appear here.</p>}
    </div>
  )

  return (
    <div className="results-workspace">
      <section className="result-summary teacher-summary"><div><p>Teacher workspace</p><h2>Publish Student Results</h2><span>Enter marks for an assessment and publish them to students.</span></div><div className="teacher-result-count"><strong>{records.length}</strong><small>Published</small></div></section>
      {message && <p className={message.includes('successfully') ? 'result-message success' : 'result-message'}>{message}</p>}
      <form className="result-upload-form" onSubmit={submitResult}>
        <div><label>Course</label><select value={selectedCourse} onChange={event => loadCourseResults(event.target.value)} required><option value="">Select course</option>{courses.map(course => <option value={String(course.id)} key={String(course.id)}>{String(course.code)} - {String(course.title)}</option>)}</select></div>
        <div><label>Student</label><select value={studentId} onChange={event => setStudentId(event.target.value)} required><option value="">Select student</option>{students.map(student => <option value={String(student.id)} key={String(student.id)}>{String(student.displayName || student.display_name || student.email)}</option>)}</select></div>
        <div><label>Assessment type</label><select value={activityType} onChange={event => setActivityType(event.target.value)}><option>EXAM</option><option>QUIZ</option><option>ASSIGNMENT</option><option>PROJECT</option></select></div>
        <div><label>Assessment name</label><input value={activityName} onChange={event => setActivityName(event.target.value)} placeholder="e.g. Midterm Examination" required /></div>
        <div><label>Marks obtained</label><input type="number" min="0" step="0.01" value={score} onChange={event => setScore(event.target.value)} required /></div>
        <div><label>Maximum marks</label><input type="number" min="1" step="0.01" value={maximumScore} onChange={event => setMaximumScore(event.target.value)} required /></div>
        <button type="submit">Publish result <b>→</b></button>
      </form>
      <div className="published-results">
        <div className="published-results-head"><h3>Published Results</h3><span>{records.length} records</span></div>
        {records.length ? records.map(record => <article key={String(record.id)}><div className="published-avatar">{String(record.display_name || record.email || 'Student').charAt(0).toUpperCase()}</div><div><strong>{String(record.display_name || record.email || 'Student')}</strong><small>{String(record.activity_type || 'Assessment')}</small></div><b>{String(record.score)} / {String(record.maximum_score)}</b><span>{Number(record.score) / Number(record.maximum_score || 1) >= 0.5 ? 'Published' : 'Needs review'}</span></article>) : <p className="empty-state">No results have been published for this course.</p>}
      </div>
    </div>
  )
}

const courseCatalog = [
  ['CS101', 'Introduction to Programming', 'Computer Science', 'Programming fundamentals and logical problem solving.'],
  ['CS205', 'Database Systems', 'Computer Science', 'SQL, relational design, and database management.'],
  ['CS301', 'Web Development', 'Computer Science', 'Modern frontend, backend, and responsive web applications.'],
  ['CS310', 'Computer Networks', 'Computer Science', 'Network protocols, infrastructure, and security.'],
  ['BUS101', 'Business Management', 'Business Administration', 'Leadership, operations, strategy, and organizations.'],
  ['BUS205', 'Accounting Fundamentals', 'Business Administration', 'Financial statements, bookkeeping, and core accounting principles.'],
  ['ENG101', 'Engineering Mathematics', 'Engineering', 'Mathematics and analytical methods used in engineering practice.'],
  ['ENG210', 'Circuit Analysis', 'Engineering', 'Study electrical circuits, components, signals, and measurements.'],
  ['ART101', 'English Communication', 'Arts & Humanities', 'Improve academic writing, presentation, and professional communication.'],
  ['ART205', 'World Literature', 'Arts & Humanities', 'Explore influential literary works and cultural perspectives.'],
  ['SCI101', 'General Physics', 'Natural Sciences', 'Mechanics, energy, waves, and fundamental physical principles.'],
  ['HSC101', 'Health and Wellness', 'Health Sciences', 'Understand personal wellbeing, health education, and prevention.'],
] as const

function CourseCatalog({ rows }: { rows: RecordItem[] }) {
  const courses = rows.length ? rows.map((course, index) => ({
    code: String(course.code || courseCatalog[index % courseCatalog.length][0]),
    title: String(course.title || courseCatalog[index % courseCatalog.length][1]),
    department: String(course.department_name || course.department || 'University Department'),
    description: String(course.description || courseCatalog[index % courseCatalog.length][3]),
  })) : courseCatalog.map(([code, title, department, description]) => ({ code, title, department, description }))
  const [selected, setSelected] = useState(courses[0])
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All departments')
  const [detailTab, setDetailTab] = useState('Overview')
  const departments = ['All departments', ...Array.from(new Set(courses.map(course => course.department))).sort()]
  const visibleCourses = courses.filter(course => {
    const matchesDepartment = department === 'All departments' || course.department === department
    const term = search.trim().toLowerCase()
    const matchesSearch = !term || `${course.code} ${course.title} ${course.department} ${course.description}`.toLowerCase().includes(term)
    return matchesDepartment && matchesSearch
  })
  const currentSelected = visibleCourses.find(course => course.code === selected.code) || visibleCourses[0] || selected
  const courseInitial = currentSelected.code.charAt(0)
  const courseDetails = getCourseDetails(currentSelected.code, currentSelected.department)

  return (
    <div className="course-catalog">
      <div className="course-catalog-hero">
        <div><p>Academic catalogue</p><h2>Discover your next course</h2><span>Explore courses, review requirements, and prepare for the semester ahead.</span></div>
        <div className="course-catalog-stat"><strong>{courses.length}</strong><small>Available courses</small></div>
      </div>
      <div className="course-toolbar">
        <label className="course-search"><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by course, code, or keyword" /></label>
        <select value={department} onChange={event => setDepartment(event.target.value)} aria-label="Filter by department">
          {departments.map(name => <option key={name}>{name}</option>)}
        </select>
        <span className="course-result-count">{visibleCourses.length} {visibleCourses.length === 1 ? 'course' : 'courses'}</span>
      </div>
      <div className="course-layout">
        <div className="course-list">
          {visibleCourses.length ? visibleCourses.map(course => (
            <button type="button" className={currentSelected.code === course.code ? 'selected' : ''} key={course.code} onClick={() => setSelected(course)}>
              <span>{course.code.slice(0, 2)}</span>
              <div><strong>{course.title}</strong><small>{course.code} · {course.department}</small></div>
              <em>Available</em>
              <b>→</b>
            </button>
          )) : <div className="course-no-results"><strong>No courses found</strong><span>Try a different search or department.</span></div>}
        </div>
        <article className="course-detail">
          <div className={`course-detail-cover course-${courseInitial.toLowerCase()}`}>
            <div className="course-cover-badge"><span>{currentSelected.code}</span></div>
            <div className="course-cover-content"><small>{currentSelected.department}</small><strong>{currentSelected.title}</strong><em>{courseDetails.level} course</em></div>
          </div>
          <nav className="course-detail-tabs" aria-label="Course information">
            {['Overview', 'Curriculum', 'Resources'].map(tab => <button type="button" className={detailTab === tab ? 'active' : ''} key={tab} onClick={() => setDetailTab(tab)}>{tab}</button>)}
          </nav>
          {detailTab === 'Overview' && (
            <>
              <div className="course-detail-heading"><div><p>Course overview</p><h2>{currentSelected.title}</h2></div><span className="course-status">Available</span></div>
              <p className="course-description">{currentSelected.description}</p>
              <div className="course-facts">
                <div><small>Duration</small><strong>{courseDetails.duration}</strong></div>
                <div><small>Credit hours</small><strong>{courseDetails.credits}</strong></div>
                <div><small>Course level</small><strong>{courseDetails.level}</strong></div>
                <div><small>Study mode</small><strong>{courseDetails.mode}</strong></div>
              </div>
              <div className="course-learning">
                <h3>Learning outcomes</h3>
                <ul>{courseDetails.outcomes.map(outcome => <li key={outcome}>{outcome}</li>)}</ul>
              </div>
            </>
          )}
          {detailTab === 'Curriculum' && (
            <div className="course-curriculum">
              <p>Course curriculum</p><h2>What you will study</h2>
              {courseDetails.modules.map((module, index) => (
                <div className="course-module" key={module}><span>{String(index + 1).padStart(2, '0')}</span><div><strong>{module}</strong><small>{8 + index * 2} learning activities</small></div><b>View →</b></div>
              ))}
            </div>
          )}
          {detailTab === 'Resources' && (
            <div className="course-resources">
              <p>Learning resources</p><h2>Course material</h2>
              {['Lecture notes', 'Books & PDFs', 'PPT presentations', 'Past papers'].map((resource, index) => (
                <div key={resource}><span>{index + 1}</span><strong>{resource}</strong><small>{3 + index} items</small></div>
              ))}
            </div>
          )}
          <button type="button" onClick={() => setDetailTab('Curriculum')}>Open course workspace <b>→</b></button>
        </article>
      </div>
    </div>
  )
}

function getCourseDetails(code: string, department: string) {
  const level = /101|Math|Communication/.test(code) ? 'Foundation' : 'Intermediate'
  const scienceBased = /SCI|ENG/.test(code) || /Engineering|Science/.test(department)
  return {
    duration: '16 weeks',
    credits: scienceBased ? '4 credit hours' : '3 credit hours',
    level,
    mode: 'Hybrid learning',
    modules: [
      'Foundations and course orientation',
      'Core principles and essential concepts',
      'Applied practice and real-world examples',
      'Problem solving and collaborative project',
      'Final review and assessment preparation',
    ],
    outcomes: [
      `Understand the core concepts of ${code.includes('CS') ? 'computer science' : department.toLowerCase()}.`,
      'Apply theory through practical assignments and guided activities.',
      'Build knowledge and skills for advanced study or professional practice.',
    ],
  }
}

function DataTable({ rows }: { rows: RecordItem[] }) {
  if (!rows.length) return <p className="empty-state">No records are available yet.</p>
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))].slice(0, 6)
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{columns.map(column => <th key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={String(row.id)}>{columns.map(column => <td key={column}>{formatValue(row[column])}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

function formatValue(value: unknown) {
  if (value === null || value === undefined) return '-'
  return typeof value === 'object' ? JSON.stringify(value) : String(value)
}
