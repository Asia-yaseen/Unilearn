import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import './AdminDashboard.css'

type User = { id: string; displayName: string; email: string; roles?: string[]; role?: string }
type Row = { id?: string; [key: string]: unknown }

const sections = [
  ['Overview', 'overview'], ['Departments', 'departments'], ['Semesters', 'semesters'],
  ['Students', 'students'], ['Teachers', 'teachers'], ['Courses', 'courses'],
  ['Department Requests', 'departmentRequests'],
  ['Course Offerings', 'offerings'], ['Enrollments', 'enrollments'],
  ['Attendance Reports', 'attendance'], ['Results Reports', 'results'], ['Audit Logs', 'audit'],
  ['Announcements', 'announcements'], ['System Settings', 'settings'],
] as const

const endpointBySection: Partial<Record<string, string>> = {
  departments: '/api/departments', semesters: '/api/semesters', students: '/api/users/students',
  teachers: '/api/users?role=Teacher', courses: '/api/courses', offerings: '/api/courses/offerings',
  departmentRequests: '/api/users/teacher-department-requests',
  enrollments: '/api/users/enrollments', attendance: '/api/courses', results: '/api/courses', audit: '/api/audit-events',
  announcements: '/api/announcements', settings: '/api/settings',
}

export function AdminDashboard() {
  const raw = sessionStorage.getItem('unilearn:session')
  const user = raw ? JSON.parse(raw) as User : null
  const [active, setActive] = useState('overview')
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [confirm, setConfirm] = useState<{ title: string; detail: string; action: () => Promise<void> } | null>(null)
  const [editing, setEditing] = useState<Row | null>(null)
  const [associated, setAssociated] = useState<{ department: string; courses: Row[]; teachers: Row[]; students: Row[] } | null>(null)
  const [studentProfile, setStudentProfile] = useState<Row | null>(null)
  const [teacherProfile, setTeacherProfile] = useState<Row | null>(null)
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editingProfile, setEditingProfile] = useState<Row | null>(null)
  const [managingCourse, setManagingCourse] = useState<Row | null>(null)
  const [courseTeachers, setCourseTeachers] = useState<Row[]>([])
  const [departmentTeachers, setDepartmentTeachers] = useState<Row[]>([])
  const [courseAdministrators, setCourseAdministrators] = useState<Row[]>([])
  const sectionTitle = sections.find(([, key]) => key === active)?.[0] || 'Overview'

  const loadSection = useCallback(async () => {
    setLoading(true)
    setError('')
    const endpoint = endpointBySection[active]
    if (!endpoint) {
      setRows([])
      setLoading(false)
      return
    }
    try {
      const response = await fetch(endpoint, { headers: { 'X-User-Id': user?.id || '' } })
      if (!response.ok) throw new Error('The requested data could not be loaded.')
      const result = await response.json()
      let data = Array.isArray(result) ? result : []
      if (active === 'teachers') data = data.filter(row => (row.roles as string[] | undefined)?.includes('Teacher'))
      setRows(data)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to load records.')
    } finally {
      setLoading(false)
    }
  }, [active, user?.id])

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { void loadSection() }, [loadSection])

  const filteredRows = useMemo(() => {
    const term = query.trim().toLowerCase()
    const filtered = term
      ? rows.filter(row => Object.values(row).join(' ').toLowerCase().includes(term))
      : [...rows]
    if (active === 'courses') {
      filtered.sort((left, right) =>
        String(left.department_name || '').localeCompare(String(right.department_name || '')) ||
        String(left.code || '').localeCompare(String(right.code || '')))
    }
    return filtered
  }, [rows, query, active])

  async function createRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      let body: Record<string, string | number> = {}
      if (active === 'departments') body = { name: String(form.get('name')), code: String(form.get('code')), description: String(form.get('description')), status: String(form.get('status')) }
      if (active === 'semesters') body = { name: String(form.get('name')), academicYear: String(form.get('academicYear')), semesterNumber: Number(form.get('semesterNumber')), startsOn: String(form.get('startsOn')), endsOn: String(form.get('endsOn')), enrollmentDeadline: String(form.get('enrollmentDeadline')), status: String(form.get('status')) }
      if (active === 'teachers') body = { displayName: String(form.get('name')), email: String(form.get('email')), password: String(form.get('password')), role: 'Teacher' }
      if (active === 'courses') body = {
        code: String(form.get('code')), title: String(form.get('title')), description: String(form.get('description')),
        departmentId: String(form.get('departmentId')), semesterId: String(form.get('semesterId')), status: String(form.get('status')),
        capacity: Number(form.get('capacity')),
      }
      if (!Object.values(body).some(value => String(value).trim())) throw new Error('Complete the required fields.')
      const response = await fetch(active === 'teachers' ? '/api/users' : `/api/${active}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' },
        body: JSON.stringify(body),
      })
      if (!response.ok) throw new Error('Unable to create the record.')
      setNotice(`${sectionTitle.slice(0, -1)} created successfully.`)
      setShowCreate(false)
      await loadSection()
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to create record.') }
  }

  async function updateRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const form = new FormData(event.currentTarget)
    let body: Record<string, unknown>
    if (active === 'departments') body = { name: String(form.get('name')), code: String(form.get('code')), description: String(form.get('description')), status: String(form.get('status')) }
    else if (active === 'semesters') body = { name: String(form.get('name')), academicYear: String(form.get('academicYear')), semesterNumber: Number(form.get('semesterNumber')), startsOn: String(form.get('startsOn')), endsOn: String(form.get('endsOn')), enrollmentDeadline: String(form.get('enrollmentDeadline')), status: String(form.get('status')) }
    else if (active === 'courses') body = {
      code: String(form.get('code')), title: String(form.get('title')), description: String(form.get('description')),
      departmentId: String(form.get('departmentId')), semesterId: String(form.get('semesterId')), status: String(form.get('status')),
      capacity: Number(form.get('capacity')),
    }
    else body = { displayName: String(form.get('name')), email: String(form.get('email')), ...(String(form.get('password')) ? { password: String(form.get('password')) } : {}) }
    const response = await fetch(`/api/${active === 'teachers' ? 'users' : active}/${String(editing.id)}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' }, body: JSON.stringify(body) })
    if (!response.ok) throw new Error('Unable to update the record.')
    setNotice('Record updated successfully.')
    setEditing(null)
    await loadSection()
  }

  async function deleteRecord(row: Row) {
    const name = String(row.name || row.title || row.display_name || 'this record')
    setConfirm({
      title: 'Delete record?',
      detail: `Are you sure you want to permanently delete ${name}? This action cannot be undone.`,
      action: async () => {
        const response = await fetch(`/api/${active}/${String(row.id)}`, {
          method: 'DELETE',
          headers: { 'X-User-Id': user?.id || '' },
        })
        if (!response.ok) throw new Error('Unable to delete the record.')
        setNotice('Record deleted successfully.')
        await loadSection()
      },
    })
  }

  async function openCourseManager(course: Row) {
    setManagingCourse(course)
    const [assignedResponse, teachersResponse, requestsResponse, usersResponse] = await Promise.all([
      fetch(`/api/courses/${String(course.id)}/teachers`, { headers: { 'X-User-Id': user?.id || '' } }),
      fetch('/api/users?role=Teacher', { headers: { 'X-User-Id': user?.id || '' } }),
      fetch('/api/users/teacher-department-requests', { headers: { 'X-User-Id': user?.id || '' } }),
      fetch('/api/users', { headers: { 'X-User-Id': user?.id || '' } }),
    ])
    const assigned = await assignedResponse.json()
    const teachers = await teachersResponse.json()
    const requests = await requestsResponse.json()
    const users = await usersResponse.json()
    const approvedDepartmentIds = new Set((Array.isArray(requests) ? requests : [])
      .filter((request: Row) => request.status === 'APPROVED' && String(request.departmentId) === String(course.department_id))
      .map((request: Row) => String(request.teacherId)))
    const requestedTeacherIds = new Set((Array.isArray(requests) ? requests : []).map((request: Row) => String(request.teacherId)))
    setCourseTeachers(Array.isArray(assigned) ? assigned : [])
    setDepartmentTeachers((Array.isArray(teachers) ? teachers : []).filter((teacher: Row) =>
      Array.isArray(teacher.roles) && teacher.roles.includes('Teacher') &&
      (approvedDepartmentIds.has(String(teacher.id)) || !requestedTeacherIds.has(String(teacher.id)))))
    const administrators = (Array.isArray(users) ? users : []).filter((account: Row) =>
      Array.isArray(account.roles) &&
      account.roles.some(role => ['Admin', 'Administrator'].includes(String(role))))
    setCourseAdministrators(administrators)
  }

  async function assignCourseTeacher(teacherId: string) {
    try {
      const response = await fetch(`/api/courses/${String(managingCourse?.id)}/teachers`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' },
        body: JSON.stringify({ userId: teacherId }),
      })
      const result = await response.json().catch(() => null)
      if (!response.ok) throw new Error(String(result?.message || 'Unable to assign this account to the course.'))
      setNotice('Course assigned successfully.')
      await openCourseManager(managingCourse as Row)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to assign this account to the course.')
    }
  }

  async function unassignCourseTeacher(teacherId: string) {
    try {
      const response = await fetch(`/api/courses/${String(managingCourse?.id)}/teachers/${teacherId}`, {
        method: 'DELETE', headers: { 'X-User-Id': user?.id || '' },
      })
      if (!response.ok) throw new Error('Unable to remove the course assignment.')
      setNotice('Course assignment removed successfully.')
      await openCourseManager(managingCourse as Row)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Unable to remove the course assignment.')
    }
  }

  async function reviewDepartmentRequest(row: Row, status: string) {
    const response = await fetch(`/api/users/teacher-department-requests/${String(row.id)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) throw new Error('Unable to review department request.')
    setNotice(`Department request ${status.toLowerCase()} successfully.`)
    await loadSection()
  }

  async function openAssociated(row: Row) {
    const response = await fetch(`/api/departments/${String(row.id)}/associated`, { headers: { 'X-User-Id': user?.id || '' } })
    if (!response.ok) throw new Error('Department associations could not be loaded.')
    const data = await response.json()
    setAssociated({ department: String(row.name), ...data })
  }

  async function openStudent(row: Row) {
    const response = await fetch(`/api/users/students/${String(row.id)}/profile`, { headers: { 'X-User-Id': user?.id || '' } })
    if (!response.ok) throw new Error('Student profile could not be loaded.')
    const data = await response.json()
    setStudentProfile({ ...data.profile, enrollments: data.enrollments, results: data.results, attendance: data.attendance })
    setIsEditingProfile(false)
  }

  async function openTeacher(row: Row) {
    const response = await fetch(`/api/users/${String(row.id)}/profile`, { headers: { 'X-User-Id': user?.id || '' } })
    if (!response.ok) throw new Error('Teacher profile could not be loaded.')
    const data = await response.json()
    setTeacherProfile(data)
  }

  async function saveStudentProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingProfile) return
    const form = new FormData(event.currentTarget)
    try {
      const body = {
        studentId: String(form.get('studentId')),
        department: String(form.get('department')),
        program: String(form.get('program')),
        enrollmentYear: String(form.get('enrollmentYear')),
      }
      const response = await fetch(`/api/users/enrollments/${String(editingProfile.id)}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' },
        body: JSON.stringify(body),
      })
      if (!response.ok) throw new Error('Unable to update student profile.')
      setNotice('Student profile updated successfully.')
      setIsEditingProfile(false)
      await openStudent(studentProfile as Row)
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Unable to save profile.') }
  }

  async function deactivateUser(row: Row) {
    await setUserStatus(row, row.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')
  }

  async function setUserStatus(row: Row, status: string) {
    const response = await fetch(`/api/users/${String(row.id)}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', 'X-User-Id': user?.id || '' },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) throw new Error('Account status could not be changed.')
    setNotice(`Account ${status === 'ACTIVE' ? 'activated' : 'deactivated'} successfully.`)
    await loadSection()
  }

  function logout() {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined)
    sessionStorage.removeItem('unilearn:session')
    window.location.href = '/login'
  }

  const isManagement = ['departments', 'semesters', 'teachers', 'courses'].includes(active)

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <a className="admin-brand" href="/dashboard"><span>UL</span><div><strong>UniLearn</strong><small>Administration</small></div></a>
        <nav aria-label="Administration navigation">
          {sections.map(([label, key]) => <button key={key} className={active === key ? 'active' : ''} onClick={() => { setActive(key); setQuery(''); setNotice('') }}><span>{sectionIcon(key)}</span>{label}</button>)}
        </nav>
        <button className="admin-logout" onClick={logout}><span>↪</span> Sign out</button>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div><p>Administrator workspace</p><h1>{sectionTitle}</h1></div>
          <div className="admin-user"><button aria-label="Notifications">♢<i>3</i></button><span>{initials(user?.displayName)}</span><div><strong>{user?.displayName || 'Administrator'}</strong><small>System Administrator</small></div></div>
        </header>
        {notice && <div className="admin-success" role="status"><span>✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
        {active === 'overview' ? <AdminOverview onNavigate={setActive} /> : (
          <section className="admin-content">
            <div className="admin-page-heading">
              <div><p>Administration</p><h2>{sectionTitle}</h2><span>{pageDescription(active)}</span></div>
              {isManagement && <button className="admin-primary" onClick={() => setShowCreate(true)}>＋ Add {sectionTitle.slice(0, -1)}</button>}
            </div>
            {active !== 'audit' && active !== 'attendance' && active !== 'results' && (
              <div className="admin-toolbar"><label>⌕ <input value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${sectionTitle.toLowerCase()}`} /></label><button onClick={loadSection}>Refresh</button><span>{filteredRows.length} records</span></div>
            )}
            {showCreate && <AcademicRecordForm active={active} title={`Add ${sectionTitle.slice(0, -1)}`} onSubmit={createRecord} onCancel={() => setShowCreate(false)} />}
            {editing && (active === 'semesters' ? (
              <SemesterEditView semester={editing} onSave={updateRecord} onCancel={() => setEditing(null)} />
            ) : (
              <AcademicRecordForm active={active} title={`Edit ${sectionTitle.slice(0, -1)}`} record={editing} onSubmit={updateRecord} onCancel={() => setEditing(null)} />
            ))}
            {loading ? <div className="admin-loading"><i></i><span>Loading {sectionTitle.toLowerCase()}…</span></div> : error ? (
              <div className="admin-error"><strong>Unable to load data</strong><span>{error}</span><button onClick={loadSection}>Try again</button></div>
            ) : active === 'audit' ? <AuditTable rows={filteredRows} /> : active === 'attendance' ? <AttendanceTable /> : active === 'results' ? <ResultsTable /> : active === 'announcements' ? <AnnouncementsTable /> : active === 'settings' ? <SystemSettings /> : filteredRows.length === 0 ? (
              <div className="admin-empty"><span>▤</span><strong>No {sectionTitle.toLowerCase()} found</strong><p>{isManagement ? 'Create the first record to begin.' : 'Records will appear here when they are available.'}</p></div>
            ) : <ManagementTable active={active} rows={filteredRows} onEdit={row => setEditing(row)} onViewDepartment={openAssociated} onViewStudent={openStudent} onViewTeacher={openTeacher} onDeactivate={row => {
              setConfirm({ title: row.status === 'ACTIVE' ? 'Deactivate account?' : 'Activate account?', detail: `Change the account status for ${String(row.display_name || row.email || 'this user')}?`, action: () => deactivateUser(row) })
            }} onManageCourse={openCourseManager} onReviewDepartmentRequest={reviewDepartmentRequest} onDelete={deleteRecord} />}
          </section>
        )}
      </main>
      {confirm && <div className="admin-dialog-backdrop" role="presentation"><div className="admin-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><span>!</span><h3 id="confirm-title">{confirm.title}</h3><p>{confirm.detail}</p><div><button onClick={() => setConfirm(null)}>Cancel</button><button className="admin-danger" onClick={async () => { try { await confirm.action(); setConfirm(null) } catch (caught) { setError(caught instanceof Error ? caught.message : 'Action failed.') } }}>Confirm</button></div></div></div>}
      {associated && <AdminInfoDialog title={`${associated.department} associations`} onClose={() => setAssociated(null)}>
        <div className="admin-association-grid"><AdminAssociation label="Courses" rows={associated.courses} nameKey="title" detailKey="code" /><AdminAssociation label="Teachers" rows={associated.teachers} nameKey="display_name" detailKey="email" /><AdminAssociation label="Students" rows={associated.students} nameKey="display_name" detailKey="email" /></div>
      </AdminInfoDialog>}
      {managingCourse && <AdminInfoDialog title={`Manage ${String(managingCourse.code)} ${String(managingCourse.title)}`} onClose={() => setManagingCourse(null)}>
        <div className="admin-profile-section">
          <h4>Assigned teachers</h4>
          {courseTeachers.length ? courseTeachers.map(teacher => <div key={String(teacher.id)}><strong>{String(teacher.display_name || teacher.displayName)}</strong><span>{String(teacher.email)}</span><button type="button" onClick={() => unassignCourseTeacher(String(teacher.id))}>Remove</button></div>) : <p>No teachers assigned.</p>}
        </div>
        <div className="admin-profile-section">
          <h4>Approved department teachers</h4>
          {departmentTeachers.map(teacher => <div key={String(teacher.id)}><strong>{String(teacher.display_name || teacher.displayName)}</strong><button type="button" disabled={courseTeachers.some(item => String(item.id) === String(teacher.id))} onClick={() => assignCourseTeacher(String(teacher.id))}>{courseTeachers.some(item => String(item.id) === String(teacher.id)) ? 'Assigned' : 'Assign'}</button></div>)}
          {!departmentTeachers.length && <p>No approved teachers in this course department.</p>}
        </div>
        <div className="admin-profile-section">
          <h4>Administrators</h4>
          {courseAdministrators.map(administrator => <div key={String(administrator.id)}><strong>{String(administrator.display_name || administrator.displayName)}</strong><button type="button" disabled={courseTeachers.some(item => String(item.id) === String(administrator.id))} onClick={() => assignCourseTeacher(String(administrator.id))}>{courseTeachers.some(item => String(item.id) === String(administrator.id)) ? 'Assigned' : 'Assign'}</button></div>)}
          {!courseAdministrators.length && <p>No administrator accounts available.</p>}
        </div>
      </AdminInfoDialog>}
      {studentProfile && <AdminInfoDialog title="Student Management Hub" onClose={() => { setStudentProfile(null); setIsEditingProfile(false) }}>
        <StudentProfileView
          profile={studentProfile}
          isEditing={isEditingProfile}
          onEdit={() => { setEditingProfile(studentProfile); setIsEditingProfile(true) }}
          onCancel={() => setIsEditingProfile(false)}
          onSave={saveStudentProfile}
        />
      </AdminInfoDialog>}
      {teacherProfile && <AdminInfoDialog title="Teacher Profile" onClose={() => setTeacherProfile(null)}>
        <TeacherProfileView profile={teacherProfile} />
      </AdminInfoDialog>}
    </div>
  )
}

function AdminOverview({ onNavigate }: { onNavigate: (value: string) => void }) {
  const [todayLabel] = useState(() => new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))
  const [dashboard, setDashboard] = useState<{
    totals: Record<string, number>
    enrollments: Array<{ status: string; count: number }>
    attendance: Array<{ status: string; count: number }>
    academicPerformance: { publishedResults: number; averagePercentage: number; highestPercentage: number }
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function loadDashboard() {
    const saved = JSON.parse(sessionStorage.getItem('unilearn:session') || '{}')
    setError('')
    try {
      const response = await fetch('/api/admin/dashboard', { headers: { 'X-User-Id': String(saved.id || '') } })
      if (!response.ok) throw new Error('Authorized dashboard data could not be loaded.')
      setDashboard(await response.json())
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Dashboard statistics could not be refreshed.')
    } finally {
      setLoading(false)
    }
  }

  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    loadDashboard()
  }, [])
  /* oxlint-enable react/set-state-in-effect */

  const totals = dashboard?.totals || {}
  const enrollmentTotal = dashboard?.enrollments.reduce((sum, row) => sum + row.count, 0) || 0
  const attendanceTotal = dashboard?.attendance.reduce((sum, row) => sum + row.count, 0) || 0
  const presentRecords = dashboard?.attendance
    .filter(row => ['PRESENT', 'Present', 'present'].includes(row.status))
    .reduce((sum, row) => sum + row.count, 0) || 0
  const attendanceRate = attendanceTotal ? Math.round(presentRecords / attendanceTotal * 100) : 0
  const cards = [
    ['Departments', totals.departments || 0, 'departments', '#7c3aed', 'Manage academic units'],
    ['Registered Students', totals.registeredStudents || 0, 'students', '#3157d5', 'View student directory'],
    ['Active Teachers', totals.activeTeachers || 0, 'teachers', '#0891b2', 'Manage faculty accounts'],
    ['Courses', totals.courses || 0, 'courses', '#0f766e', 'Review course catalog'],
    ['Academic Semesters', totals.semesters || 0, 'semesters', '#ea580c', 'Manage academic terms'],
    ['Active Offerings', totals.activeCourseOfferings || 0, 'offerings', '#16a34a', 'View live offerings'],
  ] as const

  if (loading) return <div className="admin-loading admin-overview-loading"><i></i><span>Loading database dashboard…</span></div>
  return (
    <div className="admin-overview">
      <section className="admin-welcome admin-overview-hero">
        <div className="admin-hero-copy"><span className="admin-eyebrow">Administration centre</span><h2>Good day, Administrator</h2><p>Track academic performance, institutional growth, and key operations in one place.</p></div>
        <div className="admin-hero-date"><span>Today</span><strong>{todayLabel}</strong></div>
      </section>
      {error ? (
        <div className="admin-error"><strong>Dashboard data unavailable</strong><span>{error}</span><button onClick={loadDashboard}>Try again</button></div>
      ) : (
        <>
          <div className="admin-stat-grid admin-overview-stats">{cards.map(([label, value, key, color, detail]) =>
            <article key={label}>
              <div className="admin-stat-icon" style={{ background: `${color}18`, color }}><span>{sectionIcon(key)}</span></div>
              <p><span>{label}</span><strong>{value}</strong><small>{detail}</small></p>
              <button onClick={() => onNavigate(key)}>View details <b>→</b></button>
            </article>
          )}</div>
          <div className="admin-overview-grid admin-overview-insights">
            <section>
              <div className="admin-panel-heading"><div><p>Enrollment statistics</p><h3>Course enrollment summary</h3></div><span>{enrollmentTotal} total</span></div>
              {dashboard?.enrollments.length ? <div className="admin-status-list">{dashboard.enrollments.map(row => {
                const percent = enrollmentTotal ? Math.round(row.count / enrollmentTotal * 100) : 0
                return <div className="admin-status-row" key={row.status}><div><strong>{row.status}</strong><b>{row.count}</b></div><span><i style={{ width: `${percent}%` }}></i></span><small>{percent}%</small></div>
              })}</div> : <div className="admin-inline-empty">No enrollment records yet</div>}
            </section>
            <section>
              <div className="admin-panel-heading"><div><p>Attendance summaries</p><h3>Recorded attendance</h3></div><span>{attendanceTotal} records</span></div>
              <div className="admin-attendance-meter"><div><strong>{attendanceRate}%</strong><span>attendance rate</span></div><div className="admin-meter-ring" style={{ background: `conic-gradient(#3157d5 ${attendanceRate * 3.6}deg,#e8edf5 0deg)` }}><i></i></div></div>
              {dashboard?.attendance.length ? <div className="admin-mini-summary">{dashboard.attendance.map(row => <div key={row.status}><span>{row.status}</span><strong>{row.count}</strong></div>)}</div> : <div className="admin-inline-empty">No attendance records yet</div>}
            </section>
          </div>
          <div className="admin-performance admin-overview-performance">
            <div className="admin-panel-heading"><div><p>Academic performance</p><h3>Published assessment summary</h3></div><button onClick={() => onNavigate('results')}>Open reports →</button></div>
            <div className="admin-performance-grid">
              <article><span className="admin-performance-icon blue">✓</span><div><span>Published results</span><strong>{dashboard?.academicPerformance.publishedResults || 0}</strong></div></article>
              <article><span className="admin-performance-icon violet">%</span><div><span>Average percentage</span><strong>{dashboard?.academicPerformance.averagePercentage || 0}%</strong></div></article>
              <article><span className="admin-performance-icon green">↑</span><div><span>Highest percentage</span><strong>{dashboard?.academicPerformance.highestPercentage || 0}%</strong></div></article>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function SemesterEditView({ semester, onSave, onCancel }: { semester: Row; onSave: (event: FormEvent<HTMLFormElement>) => Promise<void>; onCancel: () => void }) {
  return (
    <form className="admin-academic-form admin-profile-edit-form" onSubmit={onSave}>
      <div className="admin-form-header">
        <div className="admin-form-title">
          <strong className="form-main-title">Edit Semester Details</strong>
          <p className="form-subtitle">Manage academic term boundaries and enrollment windows</p>
        </div>
        <div className="admin-form-info">
          <span>ℹ️ Schedule changes may affect course offerings and student enrollments.</span>
        </div>
      </div>

      <div className="admin-form-section">
        <h5 className="admin-form-section-title">Basic Information</h5>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label>Semester Name</label>
            <input name="name" required defaultValue={String(semester.name || '')} placeholder="e.g. Fall Semester" />
            <small className="field-hint">Official name of the academic term</small>
          </div>
          <div className="admin-form-group">
            <label>Academic Year</label>
            <input name="academicYear" required defaultValue={String(semester.academic_year || '')} placeholder="e.g. 2026-2027" />
            <small className="field-hint">Standard format: YYYY-YYYY</small>
          </div>
          <div className="admin-form-group">
            <label>Semester Number</label>
            <input name="semesterNumber" type="number" min="1" defaultValue={String(semester.semester_number || 1)} />
            <small className="field-hint">Sequential term number</small>
          </div>
        </div>
      </div>

      <div className="admin-form-section">
        <h5 className="admin-form-section-title">Timeline & Deadlines</h5>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label>Start Date</label>
            <input name="startsOn" type="date" required defaultValue={String(semester.starts_on || '').slice(0, 10)} />
            <small className="field-hint">Official term commencement</small>
          </div>
          <div className="admin-form-group">
            <label>End Date</label>
            <input name="endsOn" type="date" required defaultValue={String(semester.ends_on || '').slice(0, 10)} />
            <small className="field-hint">Official term conclusion</small>
          </div>
          <div className="admin-form-group">
            <label>Enrollment Deadline</label>
            <input name="enrollmentDeadline" type="date" defaultValue={String(semester.enrollment_deadline || '').slice(0, 10)} />
            <small className="field-hint">Last date for student registration</small>
          </div>
        </div>
      </div>

      <div className="admin-form-section">
        <h5 className="admin-form-section-title">Administrative Status</h5>
        <div className="admin-form-grid">
          <div className="admin-form-group">
            <label>Term Status</label>
            <select name="status" defaultValue={String(semester.status || 'ACTIVE')}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="COMPLETED">COMPLETED</option>
            </select>
            <small className="field-hint">Controls visibility and enrollment availability</small>
          </div>
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="admin-primary">Save Semester Changes</button>
      </div>
    </form>
  )
}

function AcademicRecordForm({ active, title, record, onSubmit, onCancel }: { active: string; title: string; record?: Row; onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>; onCancel: () => void }) {
  const [departments, setDepartments] = useState<Row[]>([])
  const [semesters, setSemesters] = useState<Row[]>([])
  useEffect(() => {
    if (active !== 'courses') return
    Promise.all([fetch('/api/departments'), fetch('/api/semesters')])
      .then(async ([departmentsResponse, semestersResponse]) => Promise.all([departmentsResponse.json(), semestersResponse.json()]))
      .then(([departmentRows, semesterRows]) => { setDepartments(departmentRows); setSemesters(semesterRows) })
  }, [active])
  if (active === 'semesters') return <form className="admin-create-form admin-academic-form" onSubmit={onSubmit}>
    <strong>{title}</strong>
    <label>Semester name<input name="name" required defaultValue={String(record?.name || '')} /></label>
    <label>Academic year<input name="academicYear" required defaultValue={String(record?.academic_year || '')} placeholder="2026-2027" /></label>
    <label>Semester number<input name="semesterNumber" type="number" min="1" defaultValue={String(record?.semester_number || 1)} /></label>
    <label>Start date<input name="startsOn" type="date" required defaultValue={String(record?.starts_on || '').slice(0, 10)} /></label>
    <label>End date<input name="endsOn" type="date" required defaultValue={String(record?.ends_on || '').slice(0, 10)} /></label>
    <label>Enrollment deadline<input name="enrollmentDeadline" type="date" defaultValue={String(record?.enrollment_deadline || '').slice(0, 10)} /></label>
    <label>Status<select name="status" defaultValue={String(record?.status || 'ACTIVE')}><option>ACTIVE</option><option>INACTIVE</option><option>COMPLETED</option></select></label>
    <div><button type="button" onClick={onCancel}>Cancel</button><button className="admin-primary">Save</button></div>
  </form>
  if (active === 'teachers') return <form className="admin-create-form admin-academic-form" onSubmit={onSubmit}>
    <strong>{title}</strong><label>Teacher name<input name="name" required defaultValue={String(record?.display_name || '')} /></label><label>Email<input name="email" type="email" required defaultValue={String(record?.email || '')} /></label><label>{record ? 'New password (optional)' : 'Temporary password'}<input name="password" type="password" minLength={8} required={!record} /></label>
    <div><button type="button" onClick={onCancel}>Cancel</button><button className="admin-primary">Create teacher</button></div>
  </form>
  if (active === 'courses') return <form className="admin-create-form admin-academic-form" onSubmit={onSubmit}>
    <strong>{title}</strong>
    <label>Course code<input name="code" required defaultValue={String(record?.code || '')} /></label>
    <label>Course title<input name="title" required defaultValue={String(record?.title || '')} /></label>
    <label className="admin-form-wide">Description<textarea name="description" defaultValue={String(record?.description || '')} /></label>
    <label>Department<select name="departmentId" required defaultValue={String(record?.department_id || '')}><option value="">Select department</option>{departments.map(department => <option key={String(department.id)} value={String(department.id)}>{String(department.name)}</option>)}</select></label>
    <label>Semester<select name="semesterId" required defaultValue={String(record?.semester_id || '')}><option value="">Select semester</option>{semesters.map(semester => <option key={String(semester.id)} value={String(semester.id)}>{String(semester.name)}</option>)}</select></label>
    <label>Enrollment capacity<input name="capacity" type="number" min="1" required defaultValue={String(record?.capacity || 60)} /></label>
    <label>Status<select name="status" defaultValue={String(record?.status || 'ACTIVE')}><option>ACTIVE</option><option>INACTIVE</option></select></label>
    <div><button type="button" onClick={onCancel}>Cancel</button><button className="admin-primary">Save course</button></div>
  </form>
  return <form className="admin-create-form admin-academic-form" onSubmit={onSubmit}>
    <strong>{title}</strong>
    <label>Department name<input name="name" required defaultValue={String(record?.name || '')} /></label>
    <label>Department code<input name="code" required defaultValue={String(record?.code || '')} /></label>
    <label className="admin-form-wide">Description<textarea name="description" defaultValue={String(record?.description || '')} /></label>
    <label>Status<select name="status" defaultValue={String(record?.status || 'ACTIVE')}><option>ACTIVE</option><option>INACTIVE</option></select></label>
    <div><button type="button" onClick={onCancel}>Cancel</button><button className="admin-primary">Save</button></div>
  </form>
}

function AdminAssociation({ label, rows, nameKey, detailKey }: { label: string; rows: Row[]; nameKey: string; detailKey: string }) {
  return <section><h4>{label} <span>{rows.length}</span></h4>{rows.length ? rows.map((row, index) => <div key={String(row.id || index)}><strong>{String(row[nameKey] || '-')}</strong><small>{String(row[detailKey] || '-')}</small></div>) : <p>No associated {label.toLowerCase()}.</p>}</section>
}

function AdminInfoDialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return <div className="admin-dialog-backdrop" role="presentation"><div className="admin-info-dialog" role="dialog" aria-modal="true"><header><h3>{title}</h3><button onClick={onClose} aria-label="Close">×</button></header>{children}</div></div>
}

function ManagementTable({ active, rows, onDeactivate, onEdit, onViewDepartment, onViewStudent, onViewTeacher, onManageCourse, onReviewDepartmentRequest, onDelete }: { active: string; rows: Row[]; onDeactivate: (row: Row) => void; onEdit: (row: Row) => void; onViewDepartment: (row: Row) => void; onViewStudent: (row: Row) => void; onViewTeacher: (row: Row) => void; onManageCourse: (row: Row) => void; onReviewDepartmentRequest: (row: Row, status: string) => Promise<void>; onDelete: (row: Row) => void }) {
  const columns = active === 'users' || active === 'teachers'
    ? [['Name','display_name'],['Email','email'],['Role','roles'],['Status','status']]
    : active === 'students' ? [['Name','displayName'],['Email','email'],['Registration number','registrationNumber'],['Department','department'],['Status','status']]
    : active === 'departments' ? [['Name','name'],['Code','code'],['Status','status']]
    : active === 'semesters' ? [['Semester','name'],['Starts','starts_on'],['Ends','ends_on'],['Status','status']]
    : active === 'departmentRequests' ? [['Teacher','teacherName'],['Email','teacherEmail'],['Department','departmentName'],['Status','status']]
    : active === 'courses' ? [['Course','title'],['Code','code'],['Department','department_name'],['Semester','semester_name'],['Status','status']]
    : active === 'offerings' ? [['Course','title'],['Code','code'],['Department','department_name'],['Semester','semester_name'],['Capacity','capacity'],['Enrolled','enrolled_student_count'],['Status','status']]
    : [['Student ID','student_id'],['Name','first_name'],['Program','program'],['Department','department'],['Status','status']]

  return <div className="admin-table-wrap"><table className="admin-table"><thead><tr>{columns.map(([, key]) => <th key={key}>{columnLabel(key)}</th>)}<th>Actions</th></tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id || index)}>
    {columns.map(([, key]) => <td key={key}>{active === 'enrollments' && key === 'first_name' ? `${String(row.first_name)} ${String(row.last_name)}` : Array.isArray(row[key]) ? (row[key] as string[]).join(', ') : formatDate(key, row[key])}</td>)}
    <td><div className="admin-row-actions">{['departments','semesters','teachers','courses'].includes(active) && <button onClick={() => onEdit(row)}>Edit</button>}{active === 'courses' && <button onClick={() => onManageCourse(row)}>Manage</button>}{active === 'departmentRequests' && row.status === 'PENDING' && <><button onClick={() => onReviewDepartmentRequest(row, 'APPROVED')}>Approve</button><button className="danger" onClick={() => onReviewDepartmentRequest(row, 'REJECTED')}>Reject</button></>}{active === 'departments' && <button onClick={() => onViewDepartment(row)}>Associated</button>}{active === 'students' && <button onClick={() => onViewStudent(row)}>Profile</button>}{active === 'teachers' && <button onClick={() => onViewTeacher(row)}>Profile</button>}{['students','teachers'].includes(active) && <button className={row.status === 'ACTIVE' ? 'danger' : ''} onClick={() => onDeactivate(row)}>{row.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</button>}{['departments','semesters','courses'].includes(active) && <button className="danger" onClick={() => onDelete(row)}>Delete</button>}</div></td>
  </tr>)}</tbody></table></div>
}

function StudentProfileView({ profile, onEdit, onCancel, isEditing, onSave }: { 
  profile: Row; 
  onEdit: () => void; 
  onCancel: () => void; 
  isEditing: boolean; 
  onSave: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  return (
    <>
      {!isEditing ? (
        <>
          <div className="admin-profile-head">
            <span className="admin-avatar">{initials(String(profile.display_name))}</span>
            <div className="admin-profile-meta">
              <strong>{String(profile.display_name || `${profile.first_name || ''} ${profile.last_name || ''}`)}</strong>
              <small>{String(profile.email)} • {String(profile.student_id || 'No registration number')}</small>
            </div>
            <div className="admin-profile-actions">
              <b className={`admin-status-badge ${String(profile.status || 'ACTIVE').toLowerCase()}`}>
                {String(profile.status || profile.enrollment_status || 'ACTIVE')}
              </b>
              <button className="admin-primary" onClick={onEdit}>Edit Profile</button>
            </div>
          </div>

          <div className="admin-profile-grid">
            <dl className="admin-profile-facts">
              <div className="fact-item"><dt>Department</dt><dd>{String(profile.department || '-')}</dd></div>
              <div className="fact-item"><dt>Program</dt><dd>{String(profile.program || '-')}</dd></div>
              <div className="fact-item"><dt>Academic Year</dt><dd>{String(profile.enrollment_year || '-')}</dd></div>
            </dl>
          </div>

          <div className="admin-profile-section">
            <h4><span className="section-icon">📚</span> Enrollment History</h4>
            <div className="admin-profile-table">
              <table>
                <thead><tr><th>Course</th><th>Code</th><th>Status</th></tr></thead>
                <tbody>
                  {Array.isArray(profile.enrollments) && profile.enrollments.length ? profile.enrollments.map((row: Row) => (
                    <tr key={String(row.id)}><td><strong>{String(row.title)}</strong></td><td>{String(row.code)}</td><td><span className={`status-pill ${String(row.status).toLowerCase()}`}>{String(row.status)}</span></td></tr>
                  )) : <tr><td colSpan={3} className="text-center">No course enrollments found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>

          <div className="admin-profile-section">
            <h4><span className="section-icon">📈</span> Academic Progress</h4>
            <div className="admin-profile-table">
              <table>
                <thead><tr><th>Course</th><th>Code</th><th>Score</th></tr></thead>
                <tbody>
                  {Array.isArray(profile.results) && profile.results.length ? profile.results.map((row: Row) => (
                    <tr key={String(row.id)}><td><strong>{String(row.title)}</strong></td><td>{String(row.code)}</td><td><strong>{String(row.score)}</strong> / {String(row.maximum_score)}</td></tr>
                  )) : <tr><td colSpan={3} className="text-center">No published results found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <form className="admin-academic-form admin-profile-edit-form" onSubmit={onSave}>
          <div className="admin-form-header">
            <div className="admin-form-title">
              <strong className="form-main-title">Edit Student Profile</strong>
              <p className="form-subtitle">Update official registration records and academic affiliation</p>
            </div>
            <div className="admin-form-info">
              <span>ℹ️ Changes are applied immediately to the student record.</span>
            </div>
          </div>
          
          <div className="admin-form-section">
            <h5 className="admin-form-section-title">Identity & Registration</h5>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Registration Number</label>
                <input name="studentId" required defaultValue={String(profile.student_id || '')} placeholder="e.g. REG-2026-001" />
                <small className="field-hint">Unique institutional identifier</small>
              </div>
            </div>
          </div>

          <div className="admin-form-section">
            <h5 className="admin-form-section-title">Academic Affiliation</h5>
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label>Department</label>
                <input name="department" required defaultValue={String(profile.department || '')} placeholder="e.g. Computer Science" />
              </div>
              <div className="admin-form-group">
                <label>Program</label>
                <input name="program" required defaultValue={String(profile.program || '')} placeholder="e.g. BSc Software Engineering" />
              </div>
              <div className="admin-form-group">
                <label>Academic Year</label>
                <input name="enrollmentYear" required defaultValue={String(profile.enrollment_year || '')} placeholder="e.g. 2026" />
              </div>
            </div>
          </div>

          <div className="admin-form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
            <button className="admin-primary">Save Profile Changes</button>
          </div>
        </form>
      )}
    </>
  )
}

function TeacherProfileView({ profile }: { profile: Row }) {
  return (
    <div className="admin-profile-container">
      <div className="admin-profile-head">
        <span className="admin-avatar">{initials(String(profile.display_name))}</span>
        <div className="admin-profile-meta">
          <strong>{String(profile.display_name || profile.displayName)}</strong>
          <small>{String(profile.email)}</small>
        </div>
        <b className={`admin-status-badge ${String(profile.status || 'ACTIVE').toLowerCase()}`}>
          {String(profile.status || 'ACTIVE')}
        </b>
      </div>
      <dl className="admin-profile-facts">
        <div className="fact-item"><dt>Role</dt><dd>Teacher</dd></div>
        <div className="fact-item"><dt>Email</dt><dd>{String(profile.email)}</dd></div>
        <div className="fact-item"><dt>Account Status</dt><dd>{String(profile.status || 'ACTIVE')}</dd></div>
      </dl>
      <div className="admin-profile-section">
        <h4><span className="section-icon">📚</span> Assigned Courses</h4>
        <div className="admin-profile-table">
          <table>
            <thead><tr><th>Course</th><th>Code</th><th>Department</th></tr></thead>
            <tbody>
              {Array.isArray(profile.courses) && profile.courses.length ? profile.courses.map((course: Row) => (
                <tr key={String(course.id)}><td><strong>{String(course.title)}</strong></td><td>{String(course.code)}</td><td>{String(course.department_name)}</td></tr>
              )) : <tr><td colSpan={3} className="text-center">No assigned courses found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function AuditTable({ rows }: { rows: Row[] }) {
  if (!rows.length) return <div className="admin-empty"><span>◷</span><strong>No audit events</strong><p>Authorized administrative activity will appear here.</p></div>
  return <div className="admin-timeline">{rows.map(row => <article key={String(row.id)}><span>{String(row.action || 'ACTIVITY').slice(0, 2)}</span><div><strong>{String(row.action || 'Administrative activity').replaceAll('_',' ')}</strong><p>{String(row.actor_name || row.email || 'System')} · {String(row.entity_type || 'record')} {String(row.entity_id || '')}</p></div><time>{formatDate('created_at', row.created_at)}</time></article>)}</div>
}

function AnnouncementsTable() {
  const [notices, setNotices] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [notice, setNotice] = useState('')

  async function load() {
    setLoading(true)
    try {
      const response = await fetch('/api/announcements', { credentials: 'include' })
      if (!response.ok) throw new Error('Unable to load announcements.')
      setNotices(await response.json())
    } catch (e) { setError(String(e)) } finally { setLoading(false) }
  }

  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { load() }, [])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      const response = await fetch('/api/announcements', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: String(form.get('title')), content: String(form.get('content')) }),
      })
      if (!response.ok) throw new Error('Unable to publish announcement.')
      setShowCreate(false)
      setNotice('Announcement published successfully.')
      await load()
    } catch (e) { setError(String(e)) }
  }

  async function deleteNotice(id: string) {
    try {
      const response = await fetch(`/api/announcements/${id}`, { method: 'DELETE', credentials: 'include' })
      if (!response.ok) throw new Error('Unable to delete announcement.')
      setNotice('Announcement removed successfully.')
      await load()
    } catch (e) { setError(String(e)) }
  }

  if (loading) return <div className="admin-loading"><i></i><span>Loading notices...</span></div>
  return (
    <div className="admin-announcements">
      <div className="admin-page-heading">
        <div className="admin-page-title">
          <h2>University Announcements</h2>
          <p>Publish and manage official institutional notices for students and faculty</p>
        </div>
        <button className="admin-primary" onClick={() => setShowCreate(true)}>＋ Publish Notice</button>
      </div>
      {notice && <div className="admin-success" role="status"><span>✓</span>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
      {showCreate && (
        <form className="admin-create-form admin-academic-form" onSubmit={create}>
          <div className="admin-form-header">
            <strong>Publish New Announcement</strong>
            <button type="button" className="btn-close" onClick={() => setShowCreate(false)}>×</button>
          </div>
          <label>Announcement Title<input name="title" required placeholder="e.g. Winter Break Schedule" /></label>
          <label className="admin-form-wide">Detailed Content<textarea name="content" required placeholder="Enter the announcement details here..." rows={5} /></label>
          <div className="admin-form-actions"><button type="button" className="btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button><button className="admin-primary">Publish to Dashboard</button></div>
        </form>
      )}
      {error && <div className="admin-error">{error}</div>}
      {notices.length === 0 ? (
        <div className="admin-empty"><span>📣</span><strong>No active announcements</strong><p>Create your first notice to inform the university community.</p></div>
      ) : (
        <div className="admin-notice-grid">
          {notices.map(n => (
            <article key={String(n.id)} className="admin-notice-card">
              <div className="admin-notice-header">
                <div className="admin-notice-meta">
                  <time>{formatDate('created_at', n.created_at)}</time>
                  <span className="admin-notice-tag">Official</span>
                </div>
                <button className="admin-btn-danger" onClick={() => {
                  if (confirm(`Delete announcement "${String(n.title)}"?`)) deleteNotice(String(n.id))
                }}>Delete</button>
              </div>
              <strong className="admin-notice-title">{String(n.title)}</strong>
              <p className="admin-notice-body">{String(n.content)}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

function SystemSettings() {
  const [general, setGeneral] = useState({ institutionName: 'UniLearn University', theme: 'Light', maintenanceMode: false })
  const [academic, setAcademic] = useState({ passingGrade: 40, defaultMaxEnrollment: 60 })
  const [message, setMessage] = useState('')
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => {
    fetch('/api/settings', { credentials: 'include' })
      .then(response => response.ok ? response.json() : {})
      .then((settings: { general?: typeof general; academic?: typeof academic }) => {
        if (settings.general) setGeneral(current => ({ ...current, ...settings.general }))
        if (settings.academic) setAcademic(current => ({ ...current, ...settings.academic }))
      })
      .catch(() => undefined)
  }, [])
  async function save() {
    const response = await fetch('/api/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ general, academic }),
    })
    setMessage(response.ok ? 'System settings saved successfully.' : 'Unable to save system settings.')
  }
  return (
    <div className="admin-settings">
      <h2>LMS System Settings</h2>
      <div className="admin-settings-grid">
        <section className="admin-settings-panel">
          <h3>General Configuration</h3>
          <label>Institution Name<input value={general.institutionName} onChange={event => setGeneral({ ...general, institutionName: event.target.value })} /></label>
          <label>System Theme<select value={general.theme} onChange={event => setGeneral({ ...general, theme: event.target.value })}><option>Light</option><option>Dark</option><option>System</option></select></label>
          <label>Maintenance Mode<input type="checkbox" checked={general.maintenanceMode} onChange={event => setGeneral({ ...general, maintenanceMode: event.target.checked })} /></label>
        </section>
        <section className="admin-settings-panel">
          <h3>Academic Rules</h3>
          <label>Passing Grade (%)<input type="number" min="0" max="100" value={academic.passingGrade} onChange={event => setAcademic({ ...academic, passingGrade: Number(event.target.value) })} /></label>
          <label>Max Enrollment per Course<input type="number" min="1" value={academic.defaultMaxEnrollment} onChange={event => setAcademic({ ...academic, defaultMaxEnrollment: Number(event.target.value) })} /></label>
        </section>
      </div>
      {message && <p className="form-message" role="status">{message}</p>}
      <button className="admin-primary" onClick={save}>Save System Settings</button>
    </div>
  )
}

function AttendanceTable() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { fetch('/api/admin/attendance-reports', { credentials: 'include' }).then(r => r.ok ? r.json() : []).then(setRows).finally(() => setLoading(false)) }, [])
  if (loading) return <div className="admin-loading"><i></i><span>Loading attendance reports…</span></div>
  if (!rows.length) return <div className="admin-empty"><span>□</span><strong>No course attendance reports</strong><p>Create or offer a course to begin tracking attendance.</p></div>
  return <div className="admin-report-grid">{rows.map(row => <article key={String(row.id)}><div><span>{String(row.code || 'CRS').slice(0,2)}</span><h3>{String(row.title)}</h3><small>{String(row.department_name || '')}</small></div><dl><div><dt>Attendance</dt><dd>{String(row.attendance_rate ?? 0)}%</dd></div><div><dt>Sessions</dt><dd>{String(row.session_count || 0)}</dd></div><div><dt>Records</dt><dd>{String(row.record_count || 0)}</dd></div></dl></article>)}</div>
}

function ResultsTable() {
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { fetch('/api/admin/results-reports', { credentials: 'include' }).then(r => r.ok ? r.json() : []).then(setRows).finally(() => setLoading(false)) }, [])
  if (loading) return <div className="admin-loading"><i></i><span>Loading result reports…</span></div>
  if (!rows.length) return <div className="admin-empty"><span>□</span><strong>No academic result reports</strong><p>Published course results will appear here.</p></div>
  return <div className="admin-report-grid">{rows.map(row => <article key={String(row.id)}><div><span>{String(row.code || 'CRS').slice(0,2)}</span><h3>{String(row.title)}</h3><small>{String(row.department_name || '')}</small></div><dl><div><dt>Published results</dt><dd>{String(row.published_results || 0)}</dd></div><div><dt>Average</dt><dd>{String(row.average_percentage || 0)}%</dd></div><div><dt>Highest</dt><dd>{String(row.highest_percentage || 0)}%</dd></div></dl></article>)}</div>
}

function sectionIcon(key: string) {
  return ({ overview:'⌂', departments:'▦', semesters:'◫', students:'♙', teachers:'♟', courses:'▤', offerings:'◈', enrollments:'✓', attendance:'◉', results:'▥', audit:'◷', users:'♙' } as Record<string,string>)[key] || '▣'
}
function initials(name?: string) { return String(name || 'Admin').split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() }

function columnLabel(key: string) {
  return key.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase())
}

function formatDate(key: string, value: unknown) {
  if (!value || !/(date|at|on)$/i.test(key)) return value ? String(value) : '-'
  const parsed = new Date(String(value))
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleDateString()
}

function pageDescription(key: string) {
  const descriptions: Record<string, string> = {
    departments: 'Manage academic departments and their institutional codes.',
    semesters: 'Create and maintain academic terms and semester schedules.',
    students: 'Review student accounts and academic enrollment information.',
    teachers: 'Manage teaching faculty accounts and academic assignments.',
    courses: 'Create and maintain courses in the university catalogue.',
    offerings: 'Manage course delivery, semester assignments, and department offerings.',
    enrollments: 'Review and administer student course enrollments.',
    attendance: 'Review course attendance activity and session reports.',
    results: 'Review published academic and assessment results.',
    audit: 'Inspect authorized administrative actions and academic changes.',
  }
  return descriptions[key] || 'Manage this academic area.'
}
