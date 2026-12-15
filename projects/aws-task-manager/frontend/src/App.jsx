import { useEffect, useMemo, useState } from "react";

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");
const request = async (path, options = {}, token = null) => {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || "Something went wrong. Please try again.");
  }
  if (response.status === 204) return null;
  return response.json();
};

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("taskflow-token"));
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTasks = async (activeToken = token) => {
    const data = await request("/api/tasks", {}, activeToken);
    setTasks(data);
  };

  useEffect(() => {
    if (!token) return;
    loadTasks().catch((err) => {
      setError(err.message);
      if (err.message.includes("authentication")) logout();
    });
  }, [token]);

  const logout = () => {
    localStorage.removeItem("taskflow-token");
    setToken(null);
    setTasks([]);
  };

  const handleAuth = async (event) => {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const data = await request(`/api/auth/${authMode}`, {
        method: "POST", body: JSON.stringify({ email, password })
      });
      localStorage.setItem("taskflow-token", data.access_token);
      setToken(data.access_token);
      setPassword("");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const addTask = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    setBusy(true); setError(""); setSuccess("");
    try {
      const task = await request("/api/tasks", {
        method: "POST", body: JSON.stringify({ title: title.trim(), description: description.trim(), completed: false })
      }, token);
      setTasks((current) => [task, ...current]);
      setTitle(""); setDescription(""); setSuccess("Task added to your list.");
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const updateTask = async (task, changes) => {
    setError(""); setSuccess("");
    try {
      const updated = await request(`/api/tasks/${task.id}`, {
        method: "PATCH", body: JSON.stringify({ title: task.title, description: task.description, completed: !task.completed, ...changes })
      }, token);
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (err) { setError(err.message); }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await request(`/api/tasks/${task.id}`, { method: "DELETE" }, token);
      setTasks((current) => current.filter((item) => item.id !== task.id));
      setSuccess("Task deleted.");
    } catch (err) { setError(err.message); }
  };

  const visibleTasks = useMemo(() => tasks.filter((task) => {
    const matchesFilter = filter === "all" || (filter === "active" && !task.completed) || (filter === "completed" && task.completed);
    const query = search.toLowerCase();
    return matchesFilter && (task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query));
  }), [tasks, filter, search]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const remainingCount = tasks.length - completedCount;

  if (!token) return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="brand-mark">T</div>
        <p className="eyebrow">DEVOPS BOOTCAMP PROJECT</p>
        <h1>Make room for<br /><span>meaningful work.</span></h1>
        <p className="muted">A calm space to plan, track, and finish what matters.</p>
        {error && <div className="notice error">{error}</div>}
        <form onSubmit={handleAuth} className="auth-form">
          <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label>
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={authMode === "register" ? 8 : 1} required autoComplete={authMode === "login" ? "current-password" : "new-password"} /></label>
          <button className="primary-button full" disabled={busy}>{busy ? "Please wait…" : authMode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="switch-auth">{authMode === "login" ? "New to Taskflow?" : "Already have an account?"} <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }}>{authMode === "login" ? "Create an account" : "Sign in"}</button></p>
      </section>
      <p className="auth-foot">Built to learn. Designed to ship.</p>
    </main>
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark small">T</span> taskflow</a>
        <div className="topbar-right"><span className="online-dot" /> Personal workspace <button className="text-button" onClick={logout}>Sign out ↗</button></div>
      </header>
      <section className="welcome">
        <div><p className="eyebrow">YOUR WORKSPACE</p><h1>Good things happen<br /><span>one task at a time.</span></h1><p className="muted">A little progress each day adds up to big results.</p></div>
        <div className="date-chip">{new Intl.DateTimeFormat(undefined, { weekday: "long", month: "short", day: "numeric" }).format(new Date())}</div>
      </section>
      <section className="stats-grid">
        <article className="stat-card"><span className="stat-label">Total tasks</span><strong>{tasks.length.toString().padStart(2, "0")}</strong><span className="stat-note">Across your workspace</span></article>
        <article className="stat-card"><span className="stat-label">In progress</span><strong>{remainingCount.toString().padStart(2, "0")}</strong><span className="stat-note">Keep the momentum</span></article>
        <article className="stat-card accent"><span className="stat-label">Completed</span><strong>{completedCount.toString().padStart(2, "0")}</strong><span className="stat-note">{tasks.length ? Math.round(completedCount / tasks.length * 100) : 0}% of all tasks</span></article>
      </section>
      <section className="content-grid">
        <div className="task-panel">
          <div className="panel-heading"><div><p className="eyebrow">YOUR LIST</p><h2>Tasks <span className="count-pill">{visibleTasks.length}</span></h2></div><div className="filter-tabs">{["all", "active", "completed"].map((item) => <button key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item[0].toUpperCase() + item.slice(1)}</button>)}</div></div>
          <input className="search-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="⌕  Search your tasks…" />
          {error && <div className="notice error">{error}</div>}
          {success && <div className="notice success">{success}</div>}
          <div className="task-list">
            {visibleTasks.length === 0 ? <div className="empty-state"><div className="empty-icon">✳</div><h3>{tasks.length ? "No tasks match this view" : "Your list is a blank canvas."}</h3><p>{tasks.length ? "Try another filter or search term." : "Add your first task and make today count."}</p></div> :
              visibleTasks.map((task) => <article className={task.completed ? "task-item done" : "task-item"} key={task.id}>
                <button className="check-button" aria-label={task.completed ? "Mark as active" : "Mark as complete"} onClick={() => updateTask(task, { completed: !task.completed })}>{task.completed ? "✓" : ""}</button>
                <div className="task-copy"><h3>{task.title}</h3>{task.description && <p>{task.description}</p>}<span className="task-date">Added {new Date(task.created_at).toLocaleDateString()}</span></div>
                <button className="delete-button" aria-label="Delete task" onClick={() => deleteTask(task)}>×</button>
              </article>)}
          </div>
        </div>
        <aside className="add-panel"><p className="eyebrow">NEW ITEM</p><h2>Capture a thought.</h2><p className="muted">Get it out of your head and into your plan.</p>
          <form onSubmit={addTask} className="add-form"><label>Task title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What needs to get done?" maxLength={160} required /></label><label>Details <span className="optional">Optional</span><textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add a little context…" rows="4" maxLength={2000} /></label><button className="primary-button full" disabled={busy || !title.trim()}>＋ Add task</button></form>
          <div className="tip-box"><span>✦</span><p><strong>Small tip</strong><br />Break big goals into small, clear next steps. Progress loves clarity.</p></div>
        </aside>
      </section>
      <footer className="app-footer"><span>taskflow <span className="footer-dot">•</span> DevOps Bootcamp build</span><span>Build with intention. Ship with confidence.</span></footer>
    </main>
  );
}

export default App;
