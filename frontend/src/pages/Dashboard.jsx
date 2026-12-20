import { useContext, useEffect, useMemo, useState } from "react";
import { AuthContext, request } from "../Context/AuthContext";

const empty = { title: "", description: "", dueDate: "" };
const dateLabel = (value) => value ? new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "No due date";

export default function Dashboard() {
  const { token, user, logout } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadTasks() {
    setLoading(true);
    try { setTasks(await request("/api/tasks", { token })); }
    catch (error) { setNotice(error.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { loadTasks(); }, [token]);

  const visible = useMemo(() => tasks.filter((task) => filter === "all" || (filter === "done" ? task.isCompleted : !task.isCompleted)), [tasks, filter]);
  const doneCount = tasks.filter((task) => task.isCompleted).length;
  function updateField(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  function beginEdit(task) { setEditing(task._id); setForm({ title: task.title, description: task.description || "", dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function cancelEdit() { setEditing(null); setForm(empty); }

  async function saveTask(event) {
    event.preventDefault(); setSaving(true); setNotice("");
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      const task = await request(editing ? `/api/tasks/${editing}` : "/api/tasks", { token, method: editing ? "PATCH" : "POST", body: JSON.stringify(payload) });
      setTasks((current) => editing ? current.map((item) => item._id === task._id ? task : item) : [task, ...current]);
      cancelEdit();
    } catch (error) { setNotice(error.message); }
    finally { setSaving(false); }
  }
  async function toggleTask(task) {
    setNotice("");
    try { const saved = await request(`/api/tasks/${task._id}`, { token, method: "PATCH", body: JSON.stringify({ isCompleted: !task.isCompleted }) }); setTasks((current) => current.map((item) => item._id === saved._id ? saved : item)); }
    catch (error) { setNotice(error.message); }
  }
  async function deleteTask(task) {
    setNotice("");
    try { await request(`/api/tasks/${task._id}`, { token, method: "DELETE" }); setTasks((current) => current.filter((item) => item._id !== task._id)); }
    catch (error) { setNotice(error.message); }
  }

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="/dashboard"><span className="brand-mark">✓</span>Daymark</a><div className="top-actions"><span className="welcome">{user?.name || user?.email || "Your workspace"}</span><button className="quiet-button" onClick={logout}>Sign out</button></div></header>
    <section className="hero"><div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Make room for<br /><em>what matters.</em></h1><p className="hero-copy">A clear view of your priorities, one thoughtful step at a time.</p></div><div className="hero-stat"><span className="stat-number">{String(tasks.length).padStart(2, "0")}</span><span>tasks in your orbit</span><span className="stat-divider" /><span className="stat-complete">{doneCount} completed</span></div></section>
    <section className="workspace">
      <div className="form-panel"><div className="panel-heading"><span className="step-index">01</span><div><p className="eyebrow">CAPTURE A THOUGHT</p><h2>{editing ? "Refine your task" : "What’s on your mind?"}</h2></div></div>
        <form onSubmit={saveTask} className="task-form"><label>Task title<input name="title" value={form.title} onChange={updateField} placeholder="Give this task a name" maxLength="100" required /></label><label>Details <span className="optional">OPTIONAL</span><textarea name="description" value={form.description} onChange={updateField} placeholder="Add a little context…" rows="3" /></label><div className="form-bottom"><label>Due date <span className="optional">OPTIONAL</span><input type="date" name="dueDate" value={form.dueDate} onChange={updateField} /></label><div className="form-buttons">{editing && <button type="button" className="quiet-button" onClick={cancelEdit}>Cancel</button>}<button className="primary-button" disabled={saving}>{saving ? "Saving…" : editing ? "Save changes" : "Add to list"}<span aria-hidden="true">↗</span></button></div></div></form>
      </div>
      <div className="list-panel"><div className="list-header"><div className="panel-heading"><span className="step-index">02</span><div><p className="eyebrow">THE OVERVIEW</p><h2>Your task list <span className="count-pill">{tasks.length}</span></h2></div></div><div className="filters" aria-label="Filter tasks">{[["all","All"],["open","Open"],["done","Done"]].map(([value,label]) => <button key={value} onClick={() => setFilter(value)} className={filter === value ? "filter active" : "filter"}>{label}</button>)}</div></div>
        {notice && <div className="notice" role="alert"><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}>×</button></div>}
        {loading ? <div className="skeleton-list" aria-label="Loading tasks"><i/><i/><i/></div> : visible.length === 0 ? <div className="empty-state"><span className="empty-icon">✳</span><h3>{tasks.length ? "Nothing in this view." : "A fresh page."}</h3><p>{tasks.length ? "Try another filter, or add a new task above." : "Add your first task and give your day a direction."}</p></div> : <ul className="task-list">{visible.map((task,index) => <li className={`task-card ${task.isCompleted ? "is-done" : ""}`} key={task._id}><button className="check-button" aria-label={task.isCompleted ? `Mark ${task.title} as open` : `Complete ${task.title}`} aria-pressed={task.isCompleted} onClick={() => toggleTask(task)}>{task.isCompleted ? "✓" : ""}</button><div className="task-content"><div className="task-title-row"><h3>{task.title}</h3><span className="task-number">{String(index+1).padStart(2,"0")}</span></div>{task.description && <p className="task-description">{task.description}</p>}<span className="due-date"><span aria-hidden="true">◷</span> {dateLabel(task.dueDate)}</span></div><div className="task-actions"><button aria-label={`Edit ${task.title}`} onClick={() => beginEdit(task)}>Edit</button><button aria-label={`Delete ${task.title}`} onClick={() => deleteTask(task)}>Delete</button></div></li>)}</ul>}
      </div>
    </section><footer className="footer"><span>DAYMARK · A LITTLE MORE CLARITY</span><span>ONE THING AT A TIME</span></footer>
  </main>;
}
