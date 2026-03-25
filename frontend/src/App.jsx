import React, { useEffect, useMemo, useState } from 'react'

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
const tokenKey = 'scalable_api_token'

async function api(path, method = 'GET', body, token) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })

  const text = await res.text()
  let data
  try { data = text ? JSON.parse(text) : null } catch { data = { message: text } }

  if (!res.ok) {
    const msg = data?.message || (typeof data === 'string' ? data : 'Request failed')
    throw new Error(Array.isArray(data) ? 'Validation failed' : msg)
  }
  return data
}

function App() {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem(tokenKey)
    return token ? { token, email: localStorage.getItem('email') || '', role: localStorage.getItem('role') || '' } : null
  })
  const [mode, setMode] = useState('login')
  const [message, setMessage] = useState('')
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '',
    title: '', description: '', completed: false
  })
  const [editingId, setEditingId] = useState(null)

  const isLoggedIn = !!auth?.token
  const isAdmin = auth?.role === 'ADMIN'

  const fetchTasks = async () => {
    if (!auth?.token) return
    const data = await api('/api/v1/tasks', 'GET', null, auth.token)
    setTasks(Array.isArray(data) ? data : [])
  }

  useEffect(() => {
    if (isLoggedIn) fetchTasks().catch(err => setMessage(err.message))
  }, [isLoggedIn])

  const register = async (e) => {
    e.preventDefault()
    try {
      const data = await api('/api/v1/auth/register', 'POST', {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password
      })
      setMessage(data.message || 'Registered successfully')
      setAuth({ token: data.token, email: data.email, role: data.role })
      localStorage.setItem(tokenKey, data.token)
      localStorage.setItem('email', data.email)
      localStorage.setItem('role', data.role)
    } catch (err) {
      setMessage(err.message)
    }
  }

  const login = async (e) => {
    e.preventDefault()
    try {
      const data = await api('/api/v1/auth/login', 'POST', {
        email: form.email,
        password: form.password
      })
      setMessage(data.message || 'Logged in successfully')
      setAuth({ token: data.token, email: data.email, role: data.role })
      localStorage.setItem(tokenKey, data.token)
      localStorage.setItem('email', data.email)
      localStorage.setItem('role', data.role)
      await fetchTasks()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const logout = () => {
    localStorage.removeItem(tokenKey)
    localStorage.removeItem('email')
    localStorage.removeItem('role')
    setAuth(null)
    setTasks([])
    setMessage('Logged out')
  }

  const saveTask = async (e) => {
    e.preventDefault()
    try {
      if (editingId) {
        await api(`/api/v1/tasks/${editingId}`, 'PUT', {
          title: form.title,
          description: form.description,
          completed: form.completed
        }, auth.token)
        setMessage('Task updated')
      } else {
        await api('/api/v1/tasks', 'POST', {
          title: form.title,
          description: form.description,
          completed: form.completed
        }, auth.token)
        setMessage('Task created')
      }
      setForm(f => ({ ...f, title: '', description: '', completed: false }))
      setEditingId(null)
      await fetchTasks()
    } catch (err) {
      setMessage(err.message)
    }
  }

  const editTask = (task) => {
    setEditingId(task.id)
    setForm(f => ({ ...f, title: task.title, description: task.description || '', completed: task.completed }))
  }

  const deleteTask = async (id) => {
    try {
      await api(`/api/v1/tasks/${id}`, 'DELETE', null, auth.token)
      setMessage('Task deleted')
      await fetchTasks()
    } catch (err) {
      setMessage(err.message)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>Scalable REST API Demo</h1>
        <p style={styles.subtitle}>JWT auth + role-based access + task CRUD</p>

        {message && <div style={styles.alert}>{message}</div>}

        {!isLoggedIn ? (
          <div style={styles.card}>
            <div style={styles.tabs}>
              <button onClick={() => setMode('login')} style={mode === 'login' ? styles.tabActive : styles.tab}>Login</button>
              <button onClick={() => setMode('register')} style={mode === 'register' ? styles.tabActive : styles.tab}>Register</button>
            </div>

            <form onSubmit={mode === 'login' ? login : register} style={styles.form}>
              {mode === 'register' && (
                <>
                  <input placeholder="First name" value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} style={styles.input} />
                  <input placeholder="Last name" value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} style={styles.input} />
                </>
              )}
              <input placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} style={styles.input} />
              <input placeholder="Password" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} style={styles.input} />
              <button style={styles.primaryBtn}>{mode === 'login' ? 'Login' : 'Create account'}</button>
            </form>

            <div style={styles.note}>
              Demo admin: <b>admin@example.com</b> / <b>Admin@123</b>
            </div>
          </div>
        ) : (
          <>
            <div style={styles.card}>
              <div style={styles.row}>
                <div>
                  <div><b>{auth.email}</b></div>
                  <div style={styles.muted}>Role: {auth.role}</div>
                </div>
                <button onClick={logout} style={styles.secondaryBtn}>Logout</button>
              </div>
            </div>

            <div style={styles.grid}>
              <div style={styles.card}>
                <h2 style={styles.sectionTitle}>{editingId ? 'Update task' : 'Create task'}</h2>
                <form onSubmit={saveTask} style={styles.form}>
                  <input placeholder="Task title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} style={styles.input} />
                  <textarea placeholder="Description" rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={styles.input} />
                  <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14 }}>
                    <input type="checkbox" checked={form.completed} onChange={e => setForm({ ...form, completed: e.target.checked })} />
                    Mark as completed
                  </label>
                  <button style={styles.primaryBtn}>{editingId ? 'Update' : 'Create'}</button>
                  {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ ...form, title: '', description: '', completed: false }) }} style={styles.secondaryBtn}>Cancel edit</button>}
                </form>
              </div>

              <div style={styles.card}>
                <div style={styles.row}>
                  <h2 style={styles.sectionTitle}>My tasks</h2>
                  <button onClick={() => fetchTasks().catch(err => setMessage(err.message))} style={styles.secondaryBtn}>Refresh</button>
                </div>

                {isAdmin && (
                  <AdminPanel token={auth.token} />
                )}

                <div style={{ display: 'grid', gap: 12 }}>
                  {tasks.length === 0 ? <div style={styles.muted}>No tasks yet.</div> : tasks.map(task => (
                    <div key={task.id} style={styles.taskCard}>
                      <div style={styles.row}>
                        <div>
                          <b>{task.title}</b>
                          <div style={styles.muted}>{task.description}</div>
                        </div>
                        <span style={task.completed ? styles.badgeDone : styles.badge}>{task.completed ? 'Done' : 'Open'}</span>
                      </div>
                      <div style={styles.muted}>
                        Owner: {task.ownerName} ({task.ownerEmail})
                      </div>
                      <div style={styles.row}>
                        <button onClick={() => editTask(task)} style={styles.secondaryBtn}>Edit</button>
                        <button onClick={() => deleteTask(task.id)} style={styles.dangerBtn}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function AdminPanel({ token }) {
  const [allTasks, setAllTasks] = useState([])
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api('/api/v1/tasks/admin/all', 'GET', null, token)
      .then(setAllTasks)
      .catch(err => setMsg(err.message))
  }, [token])

  return (
    <div style={{ marginBottom: 20 }}>
      <h3 style={styles.sectionTitle}>Admin view</h3>
      {msg && <div style={styles.alert}>{msg}</div>}
      <div style={{ display: 'grid', gap: 8 }}>
        {allTasks.map(t => (
          <div key={t.id} style={styles.taskCard}>
            <b>{t.title}</b>
            <div style={styles.muted}>{t.ownerEmail}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  page: { minHeight: '100vh', background: '#f4f7fb', padding: 24, fontFamily: 'Arial, sans-serif' },
  container: { maxWidth: 1100, margin: '0 auto' },
  title: { margin: 0, fontSize: 36 },
  subtitle: { marginTop: 6, marginBottom: 20, color: '#556' },
  card: { background: '#fff', borderRadius: 16, padding: 20, boxShadow: '0 10px 30px rgba(0,0,0,0.06)', marginBottom: 20 },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 20 },
  form: { display: 'grid', gap: 12 },
  input: { padding: '12px 14px', border: '1px solid #d8dee9', borderRadius: 10, fontSize: 14, width: '100%', boxSizing: 'border-box' },
  primaryBtn: { padding: '12px 16px', border: 'none', borderRadius: 10, background: '#1f6feb', color: '#fff', fontWeight: 700, cursor: 'pointer' },
  secondaryBtn: { padding: '10px 14px', border: '1px solid #cfd7e3', borderRadius: 10, background: '#fff', cursor: 'pointer' },
  dangerBtn: { padding: '10px 14px', border: '1px solid #f1b3b3', borderRadius: 10, background: '#fff0f0', cursor: 'pointer' },
  tabs: { display: 'flex', gap: 8, marginBottom: 16 },
  tab: { padding: '10px 14px', border: '1px solid #cfd7e3', borderRadius: 10, background: '#fff', cursor: 'pointer' },
  tabActive: { padding: '10px 14px', border: 'none', borderRadius: 10, background: '#1f6feb', color: '#fff', cursor: 'pointer' },
  alert: { marginBottom: 16, padding: 12, borderRadius: 10, background: '#eef5ff', color: '#1d4f91' },
  muted: { color: '#667085', fontSize: 13 },
  note: { marginTop: 16, padding: 12, borderRadius: 10, background: '#f8fafc', color: '#334155' },
  row: { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' },
  sectionTitle: { marginTop: 0 },
  taskCard: { border: '1px solid #e6ebf2', borderRadius: 14, padding: 14, background: '#fff' },
  badge: { padding: '6px 10px', borderRadius: 999, background: '#e8f1ff', color: '#1f6feb', fontSize: 12, fontWeight: 700 },
  badgeDone: { padding: '6px 10px', borderRadius: 999, background: '#e8fff0', color: '#137a43', fontSize: 12, fontWeight: 700 }
}

export default App
