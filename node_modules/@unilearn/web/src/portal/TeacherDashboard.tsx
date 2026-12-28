import { useCallback, useEffect, useMemo, useState } from 'react'
import './TeacherDashboard.css'
import './Portal.css'

type Course = { id: string; title: string; code: string; department_name: string; student_count: number }
type Profile = { id: string; email: string; display_name: string; status: string }
const tabs = [
  { label: 'Overview', icon: '⌂' },
  { label: 'Courses', icon: '▦' },
  { label: 'Resources', icon: '□' },
  { label: 'Assignments', icon: '✓' },
  { label: 'Quizzes', icon: '?' },
  { label: 'Attendance', icon: '◉' },
  { label: 'Results', icon: '⌁' },
  { label: 'Reports', icon: '▥' },
  { label: 'Messages', icon: '✉' },
  { label: 'Announcements', icon: '▧' },
]

export function TeacherDashboard() {
  const saved = sessionStorage.getItem('unilearn:session')
  const session = saved ? JSON.parse(saved) as { id?: string; displayName?: string } : null
  const headers = useMemo(() => ({ 'Content-Type': 'application/json', 'X-User-Id': session?.id || '' }), [session?.id])
  const [tab, setTab] = useState('Overview')
  const [courses, setCourses] = useState<Course[]>([])
  const [selected, setSelected] = useState<Course | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [todayLabel] = useState(() => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()))

  useEffect(() => {
    async function loadTeacherWorkspace() {
      setLoading(true)
      setError('')
      try {
        const [courseData, profileData] = await Promise.all([
      fetch('/api/teacher/courses', { headers }).then(r => r.ok ? r.json() : Promise.reject(new Error('Unable to load courses'))),
      fetch('/api/teacher/profile', { headers }).then(r => r.ok ? r.json() : Promise.reject(new Error('Unable to load profile'))),
        ])
        setCourses(courseData)
        setProfile(profileData)
        setSelected(current => courseData.find((course: Course) => course.id === current?.id) || courseData[0] || null)
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Unable to load teacher workspace.')
      } finally {
        setLoading(false)
      }
    }
    loadTeacherWorkspace()
    window.addEventListener('focus', loadTeacherWorkspace)
    return () => window.removeEventListener('focus', loadTeacherWorkspace)
  }, [headers])

  async function saveProfile(form: FormData) {
    const response = await fetch('/api/teacher/profile', { method: 'PATCH', headers, body: JSON.stringify({
      displayName: String(form.get('displayName') || ''),
      email: String(form.get('email') || ''),
    }) })
    if (!response.ok) throw new Error('Unable to update profile')
    setProfile(await response.json()); setNotice('Profile updated successfully.')
  }

  function logout() {
    fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => undefined)
    sessionStorage.removeItem('unilearn:session')
    window.location.href = '/login'
  }

  return (
    <main className="teacher-shell">
      <aside className="teacher-sidebar">
        <a className="teacher-brand" href="/dashboard"><span>U</span><div><strong>UniLearn</strong><small>Teacher portal</small></div></a>
        <nav>{tabs.map(item => <button key={item.label} className={tab === item.label ? 'active' : ''} onClick={() => setTab(item.label)} title={item.label}>
          <span>{item.icon}</span>{item.label}
        </button>)}</nav>
        <button className="teacher-logout" onClick={logout}>↪ Sign out</button>
      </aside>
      <section className="teacher-main">
        <header className="teacher-topbar">
          <div><p>Teacher workspace</p><h1>{tab}</h1></div>
          <div className="teacher-topbar-actions"><button className="teacher-icon-button" aria-label="Notifications">♢<i /></button><div className="teacher-user"><span>{profile?.display_name?.slice(0, 2).toUpperCase() || 'TE'}</span><div><strong>{profile?.display_name || session?.displayName}</strong><small>Faculty account</small></div></div></div>
        </header>
        <div className="teacher-content">
          {notice && <div className="teacher-notice"><span>✓</span>{notice}<button onClick={() => setNotice('')}>×</button></div>}
          {loading ? <div className="teacher-state">Loading teacher workspace…</div> :
            error ? <div className="teacher-state teacher-error">{error}<button onClick={() => window.location.reload()}>Try again</button></div> :
            <>
              {tab === 'Overview' && <>
                <section className="teacher-welcome">
                  <div>
                    <p className="teacher-date">{todayLabel}</p>
                    <small>Teacher overview</small>
                    <h2>Welcome back, {profile?.display_name?.split(' ')[0] || 'Teacher'}</h2>
                    <p>Here is a clear view of your teaching activity and assigned courses.</p>
                  </div>
                  <button onClick={() => setTab('Courses')}>View my courses <span>→</span></button>
                </section>
                <div className="teacher-stat-grid">
                  <article><span className="stat-icon blue">▦</span><div><small>Assigned courses</small><strong>{courses.length}</strong><em>{courses.length === 1 ? 'Active course' : 'Active courses'}</em></div></article>
                  <article><span className="stat-icon purple">♙</span><div><small>Active students</small><strong>{courses.reduce((sum, course) => sum + Number(course.student_count || 0), 0)}</strong><em>Across all courses</em></div></article>
                  <article><span className="stat-icon green">✓</span><div><small>Account status</small><strong>Active</strong><em>Teacher verified</em></div></article>
                </div>
                <div className="teacher-overview-grid">
                  <section className="teacher-panel teacher-current-course">
                    <div className="teacher-panel-head"><div><small>Teaching workspace</small><h3>My courses</h3></div>{courses.length > 0 && <button onClick={() => setTab('Courses')}>View all</button>}</div>
                    {selected ? <div className="teacher-course-highlight">
                      <div className="course-accent">{selected.code?.slice(0, 3).toUpperCase()}</div>
                      <div><span>{selected.department_name}</span><h3>{selected.title}</h3><p>{selected.student_count || 0} enrolled students · {selected.code}</p></div>
                      <button className="teacher-primary" onClick={() => setTab('Courses')}>Open course <span>→</span></button>
                    </div> : <div className="teacher-empty">No courses are assigned to this account.</div>}
                  </section>
                  <section className="teacher-panel teacher-focus-panel">
                    <div className="teacher-panel-head"><div><small>Quick actions</small><h3>Teaching tools</h3></div></div>
                    <div className="teacher-quick-actions">
                      <button onClick={() => setTab('Assignments')}><span>+</span><div><strong>Create assignment</strong><small>Add course work</small></div><b>›</b></button>
                      <button onClick={() => setTab('Attendance')}><span>◉</span><div><strong>Record attendance</strong><small>Mark today’s class</small></div><b>›</b></button>
                      <button onClick={() => setTab('Results')}><span>⌁</span><div><strong>Publish results</strong><small>Review student scores</small></div><b>›</b></button>
                    </div>
                  </section>
                </div>
              </>}
              {tab === 'Courses' && <CourseGrid courses={courses} selected={selected} onSelect={setSelected} onOpen={course => {
                setSelected(course)
                setTab('Resources')
              }} />}
              {tab === 'Resources' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="resources" title="Course resources" description="Upload and maintain learning materials for your assigned courses." />}
              {tab === 'Assignments' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="assignments" title="Assignments" description="Create coursework, deadlines, and submission requirements." />}
              {tab === 'Quizzes' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="quizzes" title="Quizzes" description="Create quizzes and review attempts and scores for your course." />}
              {tab === 'Attendance' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="attendance" title="Attendance" description="Record and review attendance for assigned classes." />}
              {tab === 'Results' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="results" title="Results" description="Manage and publish academic results for enrolled students." />}
              {tab === 'Reports' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="students" title="Student reports" description="Open an enrolled student profile to review progress and academic performance." />}
              {tab === 'Messages' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="conversations" title="Messages" description="Communicate privately with authorized students in this course." />}
              {tab === 'Announcements' && <CourseTool courses={courses} selected={selected} onSelect={setSelected} endpoint="announcements" title="Course announcements" description="Publish notices to all active students enrolled in this course." />}
              {tab === 'Overview' && <section className="teacher-profile">
                <div className="teacher-panel-head"><div><small>Account</small><h3>My profile</h3></div></div>
                <form onSubmit={e => { e.preventDefault(); saveProfile(new FormData(e.currentTarget)).catch(err => setError(err.message)) }}>
                  <label>Full name<input name="displayName" defaultValue={profile?.display_name || ''} required /></label>
                  <label>Email address<input name="email" type="email" defaultValue={profile?.email || ''} required /></label>
                  <button className="teacher-primary">Save profile</button>
                </form>
              </section>}
            </>}
        </div>
      </section>
    </main>
  )
}

function CourseGrid({ courses, selected, onSelect, onOpen }: { courses: Course[]; selected: Course | null; onSelect: (c: Course) => void; onOpen: (c: Course) => void }) {
  return courses.length ? <div className="teacher-course-grid">{courses.map(course => <article key={course.id} className={selected?.id === course.id ? 'selected' : ''} onClick={() => onSelect(course)}>
    <span>{course.code}</span><small>{course.department_name}</small><h3>{course.title}</h3><p>{course.student_count || 0} enrolled students</p><button type="button" onClick={event => { event.stopPropagation(); onSelect(course); onOpen(course) }}>Open course workspace →</button>
  </article>)}</div> : <div className="teacher-state">No course offerings are assigned to you yet.</div>
}

function CourseTool({ courses, selected, onSelect, endpoint, title, description }: {
  courses: Course[]; selected: Course | null; onSelect: (c: Course) => void; endpoint: string; title: string; description: string
}) {
  const [items, setItems] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [report, setReport] = useState<any>(null)
  const [conversation, setConversation] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [resourceFiles, setResourceFiles] = useState<File[]>([])
  const [submissions, setSubmissions] = useState<any[]>([])
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null)
  const [quizAttempts, setQuizAttempts] = useState<any[]>([])
  const [quizQuestions, setQuizQuestions] = useState<any[]>([
    { questionType: 'MCQ', prompt: '', options: ['Option A', 'Option B', 'Option C', 'Option D'], correctAnswer: 'Option A', marks: 1 },
  ])
  const saved = sessionStorage.getItem('unilearn:session')
  const session = saved ? JSON.parse(saved) as { id?: string } : null
  const requestHeaders = useMemo(() => ({ 'Content-Type': 'application/json', 'X-User-Id': session?.id || '' }), [session?.id])
  const load = useCallback(() => {
    if (!selected) return Promise.resolve()
    return fetch(`/api/teacher/courses/${selected.id}/${endpoint}`, { headers: requestHeaders })
      .then(r => r.ok ? r.json() : []).then(setItems)
  }, [selected, endpoint, requestHeaders])
  useEffect(() => {
    if (!selected) return
    load()
    if (['attendance', 'results', 'students', 'reports', 'conversations', 'announcements'].includes(endpoint)) {
      fetch(`/api/teacher/courses/${selected.id}/students`, { headers: requestHeaders }).then(r => r.ok ? r.json() : []).then(setStudents)
    }
  }, [selected, endpoint, load, requestHeaders])
  async function submitManagement(form: HTMLFormElement) {
    if (!selected) return
    const data = new FormData(form)
    setBusy(true)
    try {
      let url = ''
      let body: any = {}
      if (endpoint === 'assignments') {
        url = `/api/teacher/courses/${selected.id}/assignments`
        body = { title: data.get('title'), instructions: data.get('instructions'), deadlineAt: data.get('deadline'), maximumScore: Number(data.get('maximumScore')) }
      } else if (endpoint === 'quizzes') {
        url = `/api/teacher/courses/${selected.id}/quizzes`
        if (!quizQuestions.length || quizQuestions.some(question => !question.prompt?.trim())) throw new Error('Add a prompt for every question.')
        const questions = quizQuestions.map(question => question.questionType === 'MCQ'
          ? { ...question, options: question.options.filter((option: string) => option.trim()) }
          : { ...question, options: [] })
        body = { title: data.get('title'), startsAt: data.get('startsAt'), endsAt: data.get('endsAt'), maximumScore: Number(data.get('maximumScore')), timeLimitMinutes: Number(data.get('timeLimitMinutes')), questions }
      } else if (endpoint === 'attendance') {
        url = `/api/teacher/courses/${selected.id}/attendance`
        body = { sessionAt: data.get('sessionAt'), attendanceOpensAt: data.get('attendanceOpensAt'), attendanceClosesAt: data.get('attendanceClosesAt'), topic: data.get('topic'), records: students.map(student => ({ studentId: student.id, status: data.get(`status-${student.id}`) })) }
      } else if (endpoint === 'results') {
        url = `/api/teacher/courses/${selected.id}/results`
        body = { studentId: data.get('studentId'), activityType: data.get('activityType'), activityId: data.get('activityId'), score: Number(data.get('score')), maximumScore: Number(data.get('maximumScore')) }
      } else if (endpoint === 'resources') {
        if (!resourceFiles.length) throw new Error('Select at least one file.')
        url = `/api/teacher/courses/${selected.id}/resources/upload`
        const formData = new FormData()
        resourceFiles.forEach(file => formData.append('files', file))
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'X-User-Id': session?.id || '' },
          body: formData,
        }
        )
        if (!response.ok) throw new Error(await response.text())
        form.reset()
        setResourceFiles([])
        await load()
        return
      } else if (endpoint === 'announcements') {
        url = `/api/teacher/courses/${selected.id}/announcements`
        body = { title: data.get('title'), content: data.get('content') }
      } else if (endpoint === 'conversations') {
        const studentId = data.get('studentId')
        if (!studentId) throw new Error('Select a student.')
        url = `/api/teacher/courses/${selected.id}/private-chat`
        body = { studentId }
      } else return
      const response = await fetch(url, { method: 'POST', headers: requestHeaders, body: JSON.stringify(body) })
      if (!response.ok) throw new Error(await response.text())
      form.reset(); setShowForm(false); await load()
    } finally { setBusy(false) }
  }
  function updateQuizQuestion(index: number, patch: any) {
    setQuizQuestions(current => current.map((question, questionIndex) => questionIndex === index ? { ...question, ...patch } : question))
  }
  async function openSubmissions(assignment: any) {
    setSelectedAssignment(assignment)
    const response = await fetch(`/api/teacher/assignments/${assignment.id}/submissions`, { headers: requestHeaders })
    setSubmissions(response.ok ? await response.json() : [])
  }
  async function openQuizAttempts(quiz: any) {
    const response = await fetch(`/api/teacher/quizzes/${quiz.id}/attempts`, { headers: requestHeaders })
    setQuizAttempts(response.ok ? await response.json() : [])
  }
  async function gradeSubmission(submission: any) {
    const scoreText = window.prompt(`Score out of ${selectedAssignment?.maximum_score || 100}`, submission.score == null ? '' : String(submission.score))
    if (scoreText === null) return
    const feedback = window.prompt('Feedback', submission.feedback || '') || ''
    const score = Number(scoreText)
    if (!Number.isFinite(score)) return
    const response = await fetch(`/api/teacher/submissions/${submission.id}/grade`, {
      method: 'PATCH', headers: requestHeaders,
      body: JSON.stringify({ score, feedback }),
    })
    if (response.ok && selectedAssignment) await openSubmissions(selectedAssignment)
  }
  async function correctResult(result: any) {
    const scoreText = window.prompt('Corrected score', String(result.score))
    if (scoreText === null) return
    const response = await fetch(`/api/teacher/results/${result.id}`, {
      method: 'PATCH', headers: requestHeaders,
      body: JSON.stringify({ score: Number(scoreText), maximumScore: Number(result.maximum_score) }),
    })
    if (response.ok) await load()
  }
  async function openConversation(id: string) {
    setConversation(items.find(item => item.id === id) || null)
    const response = await fetch(`/api/conversations/${id}/messages`, { headers: requestHeaders })
    setMessages(response.ok ? await response.json() : [])
  }
  async function sendMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!conversation) return
    const form = new FormData(event.currentTarget)
    const response = await fetch(`/api/conversations/${conversation.id}/messages`, { method: 'POST', headers: requestHeaders, body: JSON.stringify({ senderId: session?.id, body: form.get('message') }) })
    if (response.ok) {
      event.currentTarget.reset()
      await openConversation(conversation.id)
    }
  }
  return <section className="teacher-panel"><div className="teacher-panel-head"><div><small>Assigned course</small><h3>{title}</h3></div>
    {['assignments','quizzes','attendance','results','announcements','conversations'].includes(endpoint) && <button className="teacher-primary" onClick={() => setShowForm(v => !v)}>{showForm ? 'Cancel' : endpoint === 'attendance' ? 'Record attendance' : endpoint === 'results' ? 'Publish result' : endpoint === 'announcements' ? 'Publish announcement' : endpoint === 'conversations' ? 'Start private chat' : `Create ${title.toLowerCase().replace(/s$/, '')}`}</button>}</div><p>{description}</p>
    <div className="teacher-course-picker">{courses.map(course => <button key={course.id} className={selected?.id === course.id ? 'active' : ''} onClick={() => onSelect(course)}>{course.code}</button>)}</div>
    {endpoint === 'resources' && <div className="teacher-resource-panel"><label className="teacher-file-drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); setResourceFiles(Array.from(e.dataTransfer.files)) }}>
      <input type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip,.jpg,.jpeg,.png,.mp4" onChange={e => setResourceFiles(Array.from(e.target.files || []))} />
      <span>↥</span><strong>Upload course resources</strong><p>Choose multiple files or drag and drop them here</p><small>PDF, Office documents, images, video, ZIP · Maximum 20 files</small>
    </label>
      {resourceFiles.length > 0 && <form className="teacher-resource-upload" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
        <div className="teacher-resource-heading"><div><small>{resourceFiles.length} file{resourceFiles.length === 1 ? '' : 's'} selected</small><strong>Review before uploading</strong></div><label>Folder<select name="classification"><option value="NOTES">Lecture notes</option><option value="BOOKS">Books & PDFs</option><option value="PRESENTATION">PPT presentations</option><option value="VIDEOS">Video lectures</option><option value="PAST_PAPERS">Past papers</option><option value="ASSIGNMENTS">Assignment guidelines</option><option value="REFERENCES">Reference links</option></select></label></div>
        <div className="teacher-resource-files">{resourceFiles.map((file, index) => <div key={`${file.name}-${index}`}><span>{file.name.split('.').pop()?.toUpperCase()}</span><p><strong>{file.name}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></p><button type="button" onClick={() => setResourceFiles(current => current.filter((_, fileIndex) => fileIndex !== index))}>×</button></div>)}</div>
        <div className="teacher-builder-actions"><button type="button" onClick={() => setResourceFiles([])}>Clear all</button><button className="teacher-primary" disabled={busy}>{busy ? 'Uploading…' : `Upload ${resourceFiles.length} resource${resourceFiles.length === 1 ? '' : 's'}`}</button></div>
      </form>}
    </div>}
    {showForm && endpoint === 'assignments' && <form className="teacher-management-form" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <label>Assignment title<input name="title" required /></label><label>Deadline<input type="datetime-local" name="deadline" required /></label>
      <label>Maximum score<input type="number" min="1" name="maximumScore" required /></label><label className="wide">Instructions<textarea name="instructions" rows={3} /></label>
      <button className="teacher-primary" disabled={busy}>{busy ? 'Saving…' : 'Create assignment'}</button>
    </form>}
    {endpoint === 'quizzes' && <div className="teacher-quiz-summary"><div><span>{items.length}</span><small>Total quizzes</small></div><div><span>{items.filter(item => item.published_at).length}</span><small>Published</small></div><div><span>{items.filter(item => !item.published_at).length}</span><small>Drafts</small></div></div>}
    {showForm && endpoint === 'quizzes' && <form className="teacher-quiz-builder" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <div className="teacher-quiz-settings">
        <div><small>Quiz details</small><h3>Create a new quiz</h3><p>Configure the schedule, duration, and marking criteria.</p></div>
        <label className="wide">Quiz title<input name="title" required placeholder="e.g. Database Systems Mid-Quiz" /></label>
        <label>Starts at<input type="datetime-local" name="startsAt" required /></label><label>Ends at<input type="datetime-local" name="endsAt" required /></label>
        <label>Time limit<input type="number" min="1" name="timeLimitMinutes" defaultValue="30" required /><small>Minutes</small></label><label>Maximum score<input type="number" min="1" name="maximumScore" required /></label>
      </div>
      <div className="teacher-question-heading"><div><small>Questions</small><h3>{quizQuestions.length} question{quizQuestions.length === 1 ? '' : 's'}</h3></div><button type="button" onClick={() => setQuizQuestions(current => [...current, { questionType: 'MCQ', prompt: '', options: ['Option A', 'Option B', 'Option C', 'Option D'], correctAnswer: 'Option A', marks: 1 }])}>+ Add question</button></div>
      <div className="teacher-question-list">{quizQuestions.map((question, index) => <article key={index}>
        <div className="teacher-question-top"><span>Q{index + 1}</span><select value={question.questionType} onChange={e => updateQuizQuestion(index, { questionType: e.target.value })}><option value="MCQ">Multiple choice</option><option value="SHORT_ANSWER">Short answer</option></select>
          <label>Marks<input type="number" min="1" value={question.marks} onChange={e => updateQuizQuestion(index, { marks: Number(e.target.value) })} /></label>
          {quizQuestions.length > 1 && <button type="button" className="teacher-remove-question" onClick={() => setQuizQuestions(current => current.filter((_, currentIndex) => currentIndex !== index))}>×</button>}</div>
        <label className="question-prompt">Question<textarea rows={2} value={question.prompt} onChange={e => updateQuizQuestion(index, { prompt: e.target.value })} required placeholder="Enter the question…" /></label>
        {question.questionType === 'MCQ' ? <div className="teacher-mcq-options">{question.options.map((option: string, optionIndex: number) => <label key={optionIndex} className={question.correctAnswer === option ? 'correct-option' : ''}>
          <input type="radio" checked={question.correctAnswer === option} onChange={() => updateQuizQuestion(index, { correctAnswer: option })} />
          <input value={option} onChange={e => {
            const options = [...question.options]; const previous = options[optionIndex]; options[optionIndex] = e.target.value
            updateQuizQuestion(index, { options, correctAnswer: question.correctAnswer === previous ? e.target.value : question.correctAnswer })
          }} />
        </label>)}</div> : <label className="wide">Correct answer<input value={question.correctAnswer} onChange={e => updateQuizQuestion(index, { correctAnswer: e.target.value })} required /></label>}
        <small className="teacher-auto-check">Automatic checking is enabled · {question.questionType === 'MCQ' ? 'Select the correct option above' : 'Answers are checked case-insensitively'}</small>
      </article>)}</div>
      <div className="teacher-builder-actions"><button type="button" onClick={() => setShowForm(false)}>Cancel</button><button className="teacher-primary" disabled={busy}>{busy ? 'Publishing…' : 'Create & publish quiz'}</button></div>
    </form>}
    {showForm && endpoint === 'announcements' && <form className="teacher-management-form" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <label>Title<input name="title" /></label>
      <label className="wide">Announcement<textarea name="content" rows={4} required /></label>
      <button className="teacher-primary" disabled={busy}>{busy ? 'Publishing…' : 'Publish announcement'}</button>
    </form>}
    {showForm && endpoint === 'conversations' && <form className="teacher-management-form" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <label className="wide">Student<select name="studentId" required><option value="">Select enrolled student</option>{students.map(student => <option key={student.id} value={student.id}>{student.display_name}</option>)}</select></label>
      <button className="teacher-primary" disabled={busy}>{busy ? 'Opening…' : 'Open private chat'}</button>
    </form>}
    {showForm && endpoint === 'attendance' && <form className="teacher-management-form attendance-form" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <label>Session date and time<input type="datetime-local" name="sessionAt" required /></label><label>Topic<input name="topic" /></label>
      <label>Attendance opens<input type="datetime-local" name="attendanceOpensAt" required /></label><label>Attendance closes<input type="datetime-local" name="attendanceClosesAt" required /></label>
      <div className="attendance-timeframe wide">Attendance can be saved only between the configured opening and closing times.</div>
      <div className="wide"><strong>Student attendance</strong>{students.map(student => <label className="attendance-row" key={student.id}><span>{student.display_name}</span><select name={`status-${student.id}`} defaultValue="PRESENT"><option>PRESENT</option><option>ABSENT</option><option>EXCUSED</option><option>LATE</option></select></label>)}</div>
      <button className="teacher-primary" disabled={busy}>{busy ? 'Saving…' : 'Save attendance'}</button>
    </form>}
    {showForm && endpoint === 'results' && <form className="teacher-management-form" onSubmit={e => { e.preventDefault(); submitManagement(e.currentTarget) }}>
      <label>Student<select name="studentId" required><option value="">Select student</option>{students.map(student => <option value={student.id} key={student.id}>{student.display_name}</option>)}</select></label>
      <label>Activity type<select name="activityType"><option value="ASSIGNMENT">Assignment</option><option value="QUIZ">Quiz</option><option value="FINAL">Final result</option></select></label>
      <label>Activity ID<input name="activityId" required placeholder="Assessment or result reference" /></label><label>Score<input type="number" name="score" min="0" required /></label>
      <label>Maximum score<input type="number" name="maximumScore" min="1" required /></label><button className="teacher-primary" disabled={busy}>{busy ? 'Saving…' : 'Publish result'}</button>
    </form>}
    {endpoint === 'students' && report && <div className="teacher-report-card"><button className="teacher-report-close" onClick={() => setReport(null)}>×</button><small>Progress report</small><h3>{report.student.display_name}</h3>
      <div><span>Attendance</span><strong>{report.attendance.present || 0}/{report.attendance.sessions || 0}</strong></div>
      <div><span>Assignment average</span><strong>{report.assignmentAverage ?? '—'}%</strong></div><div><span>Quiz average</span><strong>{report.quizAverage ?? '—'}</strong></div><div><span>Published result average</span><strong>{report.resultAverage ?? '—'}%</strong></div>
    </div>}
    {endpoint === 'conversations' && <div className="teacher-message-workspace"><aside>{items.length ? items.map(item => <button key={item.id} className={conversation?.id === item.id ? 'active' : ''} onClick={() => openConversation(item.id)}><span>✉</span><div><strong>{item.kind || 'Course conversation'}</strong><small>{item.updated_at ? new Date(item.updated_at).toLocaleDateString() : 'Conversation'}</small></div></button>) : <div className="teacher-empty">No course conversations available.</div>}</aside>
      <div className="teacher-message-thread">{conversation ? <><div className="teacher-message-heading"><strong>{conversation.kind || 'Course conversation'}</strong><small>Authorized course participants</small></div><div className="teacher-message-list">{messages.map(message => <article key={message.id}><strong>{message.sender_name}</strong><p>{message.body}</p><small>{new Date(message.sent_at).toLocaleString()}</small></article>)}</div><form onSubmit={sendMessage}><input name="message" required placeholder="Write a message…" /><button className="teacher-primary">Send</button></form></> : <div className="teacher-empty">Select a conversation to view and send messages.</div>}</div>
    </div>}
    {endpoint === 'assignments' && selectedAssignment && <div className="teacher-panel"><div className="teacher-panel-head"><div><small>Submission check</small><h3>{selectedAssignment.title}</h3></div><button onClick={() => setSelectedAssignment(null)}>Close</button></div>
      {submissions.length ? submissions.map(submission => <div className="teacher-resource-files" key={submission.id}>
        <div><strong>{submission.display_name || submission.email}</strong><small>{submission.status} · {submission.score == null ? 'Not graded' : `Score: ${submission.score}`}</small></div>
        <button type="button" className="teacher-primary" onClick={() => gradeSubmission(submission)}>Add marks & feedback</button>
      </div>) : <div className="teacher-empty">No submissions yet.</div>}
    </div>}
    {endpoint === 'quizzes' && quizAttempts.length > 0 && <div className="teacher-panel"><div className="teacher-panel-head"><div><small>Quiz attempts</small><h3>Student submissions</h3></div><button onClick={() => setQuizAttempts([])}>Close</button></div>
      {quizAttempts.map(attempt => <div className="teacher-resource-files" key={attempt.id}><div><strong>{attempt.display_name || attempt.email}</strong><small>{attempt.status} · {attempt.score ?? 'No score'}</small></div></div>)}
    </div>}
    {endpoint === 'resources' && selected && <TeacherResourceLibrary course={selected} resources={items} requestHeaders={requestHeaders} onChanged={load} />}
    {endpoint !== 'resources' && <div className="teacher-table-wrap">{items.length ? <table><thead><tr><th>Name / title</th><th>Status</th><th>Updated</th></tr></thead><tbody>{items.map(item => {
      const itemName = item.title || item.display_name || item.topic || item.email || item.name || 'Untitled record'
      const status = item.status || (item.published_at ? 'Published' : item.submitted_at ? 'Submitted' : 'Active')
      const updated = item.updated_at || item.created_at || item.session_at || item.started_at
      return <tr key={item.id}><td>{itemName}</td><td>{status}</td><td>{endpoint === 'students' ? <button className="teacher-inline-action" onClick={async () => {
        const response = await fetch(`/api/teacher/courses/${selected!.id}/report/${item.id}`, { headers: requestHeaders })
        if (response.ok) setReport(await response.json())
      }}>View report →</button> : endpoint === 'assignments' ? <><button className="teacher-inline-action" onClick={() => openSubmissions(item)}>Check submissions →</button><button className="teacher-inline-action" onClick={async () => {
        const title = window.prompt('Assignment title', item.title)
        if (title === null) return
        await fetch(`/api/teacher/assignments/${item.id}`, { method:'PATCH', headers:requestHeaders, body:JSON.stringify({ title }) })
        await load()
      }}>Edit</button><button className="teacher-inline-action" onClick={async () => {
        if (!window.confirm(`Delete ${item.title}?`)) return
        await fetch(`/api/teacher/assignments/${item.id}`, { method:'DELETE', headers:requestHeaders })
        await load()
      }}>Delete</button></> : endpoint === 'quizzes' ? <><button className="teacher-inline-action" onClick={() => openQuizAttempts(item)}>View attempts →</button><button className="teacher-inline-action" onClick={async () => {
        const title = window.prompt('Quiz title', item.title)
        if (title === null) return
        await fetch(`/api/teacher/quizzes/${item.id}`, { method:'PATCH', headers:requestHeaders, body:JSON.stringify({ title }) })
        await load()
      }}>Edit</button><button className="teacher-inline-action" onClick={async () => {
        if (!window.confirm(`Delete ${item.title}?`)) return
        await fetch(`/api/teacher/quizzes/${item.id}`, { method:'DELETE', headers:requestHeaders })
        await load()
      }}>Delete</button></> : endpoint === 'results' ? <button className="teacher-inline-action" onClick={() => correctResult(item)}>Correct result →</button> : updated ? new Date(updated).toLocaleDateString() : '—'}</td></tr>
    })}</tbody></table> : <div className="teacher-empty">No {title.toLowerCase()} have been added for this course.</div>}</div>}
  </section>
}

function teacherResourceFolder(resource: any) {
  const value = `${resource.classification || ''} ${resource.resource_type || ''}`.toLowerCase()
  if (/video/.test(value)) return 'Video Lectures'
  if (/past.?paper|exam/.test(value)) return 'Past Papers'
  if (/assignment/.test(value)) return 'Assignment Guidelines'
  if (/reference|link/.test(value)) return 'Reference Links'
  if (/presentation|ppt/.test(value)) return 'PPT Presentations'
  if (/book|pdf/.test(value)) return 'Books & PDFs'
  return 'Lecture Notes'
}

function TeacherResourceLibrary({ course, resources, requestHeaders, onChanged }: { course: Course; resources: any[]; requestHeaders: Record<string,string>; onChanged: () => Promise<void> }) {
  const folders = ['Books & PDFs', 'Lecture Notes', 'PPT Presentations', 'Video Lectures', 'Past Papers', 'Assignment Guidelines', 'Reference Links', 'Teacher Documents']
  const [search, setSearch] = useState('')
  const [folder, setFolder] = useState('All resources')
  const visible = resources.filter(resource =>
    `${resource.title || ''} ${resource.resource_type || ''}`.toLowerCase().includes(search.toLowerCase()))

  return <div className="resource-library teacher-resource-library">
    <section className="resource-hero">
      <div><p>Assigned course resources</p><h2>{course.title}</h2><span>{course.code} · {course.department_name}</span></div>
      <div className="resource-total"><strong>{resources.length}</strong><small>Course resources</small></div>
    </section>
    <div className="resource-category-tabs" aria-label="Resource categories">
      {['All resources', ...folders].map(item => <button type="button" key={item} className={folder === item ? 'active' : ''} onClick={() => setFolder(item)}>{item}</button>)}
    </div>
    <div className="resource-toolbar">
      <label><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search course resources" /></label>
      <span>{visible.length} results</span>
    </div>
    <div className="resource-drive-head"><div><strong>{course.title}</strong><span>{visible.length} materials</span></div><small>Resources assigned to this course only</small></div>
    <div className="teacher-resource-grid">
      {visible
        .filter(resource => folder === 'All resources' || teacherResourceFolder(resource) === folder)
        .map(resource => <article className="teacher-resource-card" key={resource.id}>
          <div className="teacher-resource-card-icon">{String(resource.resource_type || resource.title?.split('.').pop() || 'FILE').toUpperCase()}</div>
          <div><strong>{resource.title}</strong><small>{teacherResourceFolder(resource)}</small></div>
          <span>{resource.created_at ? new Date(resource.created_at).toLocaleDateString() : 'Course material'}</span>
          <button type="button" className="teacher-inline-action" onClick={async () => {
            if (!window.confirm(`Delete ${resource.title}?`)) return
            const response = await fetch(`/api/teacher/resources/${resource.id}`, { method: 'DELETE', headers: requestHeaders })
            if (response.ok) await onChanged()
          }}>Delete</button>
        </article>)}
    </div>
    {!visible.filter(resource => folder === 'All resources' || teacherResourceFolder(resource) === folder).length &&
      <div className="resource-folder-empty"><span>□</span><strong>No resources in this folder</strong><small>Upload a resource using the course upload area above.</small></div>}
  </div>
}
