import { useCallback, useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, LayoutDashboard, Plus, Search, Bell, MapPin, CalendarDays, ExternalLink, Pencil, Trash2, X, Filter, ArrowUpRight, Target, Clock3, CheckCircle2, XCircle } from "lucide-react";

const STATUSES = ["Applied", "Interview", "Assessment", "Selected", "Rejected"];
const EMPTY = { company: "", role: "", location: "", status: "Applied", appliedDate: new Date().toISOString().slice(0,10), jobUrl: "", notes: "" };
const api = async (path, options = {}) => {
  const response = await fetch(`/api/applications${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.errors?.join(" ") || body.message || "Request failed");
  return body;
};
const fmt = value => value ? new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, statuses: Object.fromEntries(STATUSES.map(s => [s,0])) });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const refresh = useCallback(async () => {
    try {
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (filter !== "All") query.set("status", filter);
      const [list, summary] = await Promise.all([api(`?${query}`), api("/stats")]);
      setItems(list.data); setStats(summary.data);
    } catch (e) { setError(e.message); }
  }, [search, filter]);

  useEffect(() => { refresh(); }, [refresh]);
  const showToast = message => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(""); setModal(true); };
  const openEdit = item => { setEditing(item._id); setForm({ ...EMPTY, ...item, appliedDate: item.appliedDate?.slice(0,10) || EMPTY.appliedDate }); setError(""); setModal(true); };
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await api(editing ? `/${editing}` : "", { method: editing ? "PUT" : "POST", body: JSON.stringify(form) });
      setModal(false); showToast(editing ? "Application updated" : "Application added"); await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const remove = async id => {
    if (!window.confirm("Delete this application? This cannot be undone.")) return;
    try { await api(`/${id}`, { method: "DELETE" }); showToast("Application deleted"); await refresh(); }
    catch (e) { setError(e.message); }
  };

  const cards = [
    { label: "Total applications", value: stats.total, icon: BriefcaseBusiness, tone: "violet", note: "Across all opportunities" },
    { label: "In interview", value: stats.statuses.Interview, icon: Target, tone: "blue", note: "Keep the momentum going" },
    { label: "Assessments", value: stats.statuses.Assessment, icon: Clock3, tone: "amber", note: "Next steps in progress" },
    { label: "Offers received", value: stats.statuses.Selected, icon: CheckCircle2, tone: "green", note: "Celebrate your progress" }
  ];
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><BriefcaseBusiness size={20}/></span><span>applyflow</span></div>
      <div className="nav-label">WORKSPACE</div>
      <div className="nav-item active"><LayoutDashboard size={18}/> Dashboard</div>
      <div className="sidebar-bottom"><div className="avatar">AF</div><div><strong>My workspace</strong><small>Personal tracker</small></div><span className="online-dot"/></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>Dashboard</b></div><div className="top-actions"><button className="icon-btn" aria-label="Notifications"><Bell size={18}/></button><div className="profile"><div className="avatar small">AF</div><span>My account</span></div></div></header>
      <section className="content">
        <div className="welcome-row"><div><div className="eyebrow">YOUR CAREER, IN ONE PLACE</div><h1>Application dashboard</h1><p className="subheading">Keep track of every opportunity and make your next move count.</p></div><button className="primary-btn" onClick={openCreate}><Plus size={18}/> Add application</button></div>
        <div className="stats-grid">{cards.map(({label,value,icon:Icon,tone,note})=><div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={18}/></span></div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>)}</div>
        <section className="applications-panel">
          <div className="panel-heading"><div><h2>Your applications</h2><p>Manage and monitor your job search.</p></div><span className="count-pill">{items.length} shown</span></div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search company, role or location..."/></div><div className="filter-box"><Filter size={16}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></div></div>
          {error && !modal && <div className="error-banner">{error}<button onClick={()=>setError("")}><X size={15}/></button></div>}
          {items.length ? <div className="table-wrap"><table><thead><tr><th>COMPANY & ROLE</th><th>LOCATION</th><th>DATE APPLIED</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{items.map(item=><tr key={item._id}><td><div className="company-cell"><div className="company-logo">{item.company.slice(0,1).toUpperCase()}</div><div><strong>{item.company}</strong><small>{item.role}</small></div></div></td><td><span className="muted-cell"><MapPin size={14}/>{item.location || "Not specified"}</span></td><td><span className="muted-cell"><CalendarDays size={14}/>{fmt(item.appliedDate)}</span></td><td><span className={`status status-${item.status.toLowerCase()}`}><i/>{item.status}</span></td><td><div className="row-actions">{item.jobUrl && <a href={item.jobUrl} target="_blank" rel="noreferrer" aria-label="Open job link"><ExternalLink size={16}/></a>}<button onClick={()=>openEdit(item)} aria-label="Edit application"><Pencil size={16}/></button><button onClick={()=>remove(item._id)} aria-label="Delete application"><Trash2 size={16}/></button></div></td></tr>)}</tbody></table></div> : <div className="empty-state"><div className="empty-icon"><BriefcaseBusiness size={25}/></div><h3>No applications found</h3><p>{search || filter !== "All" ? "Try changing your search or filter." : "Add your first opportunity and start organizing your job search."}</p><button className="primary-btn" onClick={openCreate}><Plus size={17}/> Add your first application</button></div>}
        </section>
        <div className="footer-note"><span><span className="online-dot"/> All changes are saved to your workspace</span><span>Built with the MERN stack <ArrowUpRight size={13}/></span></div>
      </section>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal(false)}><section className="modal"><div className="modal-head"><div><h2>{editing ? "Edit application" : "Add an application"}</h2><p>Keep the details handy for your next step.</p></div><button className="icon-btn" onClick={()=>setModal(false)} aria-label="Close"><X size={19}/></button></div><form onSubmit={submit}><div className="form-grid"><label>Company name *<input required maxLength="100" value={form.company} onChange={e=>setForm({...form,company:e.target.value})} placeholder="e.g. Google"/></label><label>Job title *<input required maxLength="100" value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="e.g. Software Engineer"/></label><label>Location<input maxLength="100" value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="e.g. Bengaluru / Remote"/></label><label>Application status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>{STATUSES.map(s=><option key={s}>{s}</option>)}</select></label><label>Date applied<input type="date" value={form.appliedDate} onChange={e=>setForm({...form,appliedDate:e.target.value})}/></label><label>Job posting URL<input type="url" value={form.jobUrl} onChange={e=>setForm({...form,jobUrl:e.target.value})} placeholder="https://..."/></label><label className="full">Notes<textarea rows="3" maxLength="1000" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Recruiter details, interview notes, reminders..."/></label></div>{error&&<div className="form-error">{error}</div>}<div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : editing ? "Save changes" : "Add application"}</button></div></form></section></div>}
    {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
  </div>;
}
export default App;
