import { useEffect, useMemo, useState } from "react";
import { Activity, ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Building2, CalendarDays, Check, ChevronDown, CircleHelp, Command, CreditCard, FolderKanban, LayoutDashboard, Menu, Plus, Search, Settings2, Users, X } from "lucide-react";
import { db, type Client, type Lead, type LeadStage, type Project } from "./db";

type Page = "Overview" | "Leads" | "Clients" | "Projects";
const nav = [
  { label: "Overview" as Page, icon: LayoutDashboard },
  { label: "Leads" as Page, icon: Activity },
  { label: "Clients" as Page, icon: Users },
  { label: "Projects" as Page, icon: FolderKanban }
];
const money = (n: number) => new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(n || 0);

export default function App() {
  const [page, setPage] = useState<Page>("Overview");
  const [clients, setClients] = useState<Client[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<"lead" | "client" | "project" | null>(null);
  const [mobileNav, setMobileNav] = useState(false);

  async function refresh() {
    const [c, l, p] = await Promise.all([db.clients.orderBy("createdAt").reverse().toArray(), db.leads.orderBy("createdAt").reverse().toArray(), db.projects.orderBy("createdAt").reverse().toArray()]);
    setClients(c); setLeads(l); setProjects(p);
  }
  useEffect(() => { void refresh(); }, []);

  const activeProjects = projects.filter(p => p.status === "In progress").length;
  const pipeline = leads.filter(l => !["Won", "Lost"].includes(l.stage)).reduce((sum, l) => sum + l.value, 0);
  const filteredLeads = useMemo(() => leads.filter(l => [l.name, l.company, l.email, l.stage].join(" ").toLowerCase().includes(search.toLowerCase())), [leads, search]);
  const filteredClients = useMemo(() => clients.filter(c => [c.name, c.company, c.email].join(" ").toLowerCase().includes(search.toLowerCase())), [clients, search]);
  const filteredProjects = useMemo(() => projects.filter(p => [p.name, p.clientName, p.status].join(" ").toLowerCase().includes(search.toLowerCase())), [projects, search]);

  async function saveLead(data: Lead) { await db.leads.add(data); await refresh(); setModal(null); }
  async function saveClient(data: Client) { await db.clients.add(data); await refresh(); setModal(null); }
  async function saveProject(data: Project) { await db.projects.add(data); await refresh(); setModal(null); }
  async function changeStage(id: number, stage: LeadStage) { await db.leads.update(id, { stage }); await refresh(); }
  async function removeLead(id: number) { await db.leads.delete(id); await refresh(); }
  async function removeClient(id: number) { await db.clients.delete(id); await refresh(); }
  async function removeProject(id: number) { await db.projects.delete(id); await refresh(); }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark">e</div><div><strong>eizora</strong><span>CLIENT STUDIO</span></div><button className="icon-btn mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="workspace-switch"><div className="workspace-avatar">E</div><span><b>Eizora Labs</b><small>Internal workspace</small></span><ChevronDown size={15}/></button>
      <div className="nav-label">WORKSPACE</div>
      <nav>{nav.map(item => <button key={item.label} className={`nav-item ${page === item.label ? "active" : ""}`} onClick={() => { setPage(item.label); setMobileNav(false); }}><item.icon size={18}/>{item.label}{item.label === "Leads" && leads.length > 0 && <span className="nav-count">{leads.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="nav-label">PREFERENCES</div><button className="nav-item" onClick={() => alert("Settings and data backup are next in the MVP build.")}><Settings2 size={18}/>Settings</button><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Your client workflow, all in one place.</p><a href="https://github.com/MurtazaSiddiqui2003/eizora-client-studio" target="_blank" rel="noreferrer">View project on GitHub ↗</a></div><div className="profile"><div className="profile-avatar">M</div><div><b>Murtaza</b><small>Workspace owner</small></div><button className="icon-btn"><Settings2 size={16}/></button></div></div>
    </aside>
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={19}/></button><span className="breadcrumb">Workspace</span><span className="crumb-sep">/</span><b>{page}</b></div><div className="top-actions"><div className="search-box"><Search size={16}/><input placeholder="Search this workspace..." value={search} onChange={e => setSearch(e.target.value)}/><kbd>⌘ K</kbd></div><div className="top-divider"/><button className="icon-btn" title="Quick actions" onClick={() => setModal("lead")}><Plus size={19}/></button><div className="top-avatar">M</div></div></header>
      <div className="content">
        <div className="page-heading"><div><div className="eyebrow">EIZORA LABS / CLIENT OPERATIONS</div><h1>{page === "Overview" ? "Good to have you back." : page}</h1><p>{page === "Overview" ? "Here’s what’s happening across your client work." : page === "Leads" ? "Track opportunities from first contact to a signed deal." : page === "Clients" ? "Keep every relationship and conversation organized." : "Keep delivery moving and deadlines visible."}</p></div><div className="heading-actions"><button className="btn btn-secondary" onClick={() => setModal("client")}><Plus size={16}/> Add client</button><button className="btn btn-primary" onClick={() => setModal(page === "Projects" ? "project" : "lead")}><Plus size={16}/> {page === "Projects" ? "New project" : "Add lead"}</button></div></div>

        {page === "Overview" && <>
          <div className="metric-grid">
            <Metric label="Total clients" value={String(clients.length)} note="In your workspace" icon={<Users size={18}/>} />
            <Metric label="Open pipeline" value={money(pipeline)} note="Potential deal value" icon={<CreditCard size={18}/>} trend="up"/>
            <Metric label="Active projects" value={String(activeProjects)} note="Currently in progress" icon={<BriefcaseBusiness size={18}/>} />
            <Metric label="Total leads" value={String(leads.length)} note="Across all stages" icon={<Activity size={18}/>} />
          </div>
          <div className="dashboard-grid">
            <section className="panel pipeline-panel"><div className="panel-heading"><div><h2>Sales pipeline</h2><p>Opportunities by stage</p></div><button className="text-link" onClick={() => setPage("Leads")}>View all leads <ArrowUpRight size={14}/></button></div>
              {leads.length === 0 ? <Empty title="Your pipeline starts here" text="Add your first lead to begin tracking potential business." action="Add a lead" onAction={() => setModal("lead")}/> : <div className="stage-list">{(["New","Contacted","Qualified","Proposal sent","Won","Lost"] as LeadStage[]).map(stage => { const count = leads.filter(l => l.stage === stage).length; return <div className="stage-row" key={stage}><span>{stage}</span><div className="stage-track"><i style={{width: `${leads.length ? count / leads.length * 100 : 0}%`}}/></div><b>{count}</b></div>; })}</div>}
            </section>
            <section className="panel"><div className="panel-heading"><div><h2>Project snapshot</h2><p>Recent delivery activity</p></div><button className="text-link" onClick={() => setPage("Projects")}>All projects <ArrowUpRight size={14}/></button></div>
              {projects.length === 0 ? <Empty title="No projects yet" text="Turn a won opportunity into a project, or create one directly." action="Create project" onAction={() => setModal("project")}/> : <div className="compact-list">{projects.slice(0,4).map(p => <div className="compact-row" key={p.id}><div className="list-icon"><FolderKanban size={17}/></div><div className="compact-main"><b>{p.name}</b><small>{p.clientName || "No client linked"}</small></div><Status value={p.status}/></div>)}</div>}
            </section>
          </div>
          <section className="panel table-panel"><div className="panel-heading"><div><h2>Recent leads</h2><p>Your latest opportunities</p></div><button className="text-link" onClick={() => setPage("Leads")}>Open pipeline <ArrowUpRight size={14}/></button></div><LeadTable leads={leads.slice(0,5)} onStage={changeStage} onDelete={removeLead}/></section>
        </>}

        {page === "Leads" && <section className="panel table-panel"><div className="panel-heading"><div><h2>All leads <span className="sub-count">{filteredLeads.length}</span></h2><p>Manage your sales opportunities and follow-ups.</p></div><button className="btn btn-primary" onClick={() => setModal("lead")}><Plus size={16}/> Add lead</button></div><LeadTable leads={filteredLeads} onStage={changeStage} onDelete={removeLead}/></section>}
        {page === "Clients" && <section className="panel table-panel"><div className="panel-heading"><div><h2>All clients <span className="sub-count">{filteredClients.length}</span></h2><p>Your client directory.</p></div><button className="btn btn-primary" onClick={() => setModal("client")}><Plus size={16}/> Add client</button></div><div className="data-table-wrap"><table><thead><tr><th>CLIENT</th><th>COMPANY</th><th>EMAIL</th><th>ADDED</th><th></th></tr></thead><tbody>{filteredClients.map(c => <tr key={c.id}><td><div className="person-cell"><div className="person-avatar">{c.name.slice(0,1).toUpperCase()}</div><b>{c.name}</b></div></td><td>{c.company || "—"}</td><td>{c.email || "—"}</td><td>{new Date(c.createdAt).toLocaleDateString()}</td><td><button className="icon-btn danger-hover" onClick={() => c.id && removeClient(c.id)} title="Delete client"><X size={16}/></button></td></tr>)}</tbody></table>{filteredClients.length === 0 && <Empty title="No clients found" text="Add a client to start building your directory." action="Add client" onAction={() => setModal("client")}/>}</div></section>}
        {page === "Projects" && <section className="panel table-panel"><div className="panel-heading"><div><h2>All projects <span className="sub-count">{filteredProjects.length}</span></h2><p>Track work, ownership, budgets, and deadlines.</p></div><button className="btn btn-primary" onClick={() => setModal("project")}><Plus size={16}/> New project</button></div><div className="data-table-wrap"><table><thead><tr><th>PROJECT</th><th>CLIENT</th><th>STATUS</th><th>DUE DATE</th><th>BUDGET</th><th></th></tr></thead><tbody>{filteredProjects.map(p => <tr key={p.id}><td><b>{p.name}</b></td><td>{p.clientName || "—"}</td><td><Status value={p.status}/></td><td>{p.dueDate ? new Date(p.dueDate).toLocaleDateString() : "—"}</td><td>{money(p.budget)}</td><td><button className="icon-btn danger-hover" onClick={() => p.id && removeProject(p.id)} title="Delete project"><X size={16}/></button></td></tr>)}</tbody></table>{filteredProjects.length === 0 && <Empty title="No projects yet" text="Create a project to start tracking delivery." action="Create project" onAction={() => setModal("project")}/>}</div></section>}
        <footer className="footer"><span>© 2026 Eizora Client Studio</span><span><i className="local-dot"/> Local workspace · Your data stays in this browser</span></footer>
      </div>
    </main>
    {modal && <RecordModal kind={modal} clients={clients} onClose={() => setModal(null)} onLead={saveLead} onClient={saveClient} onProject={saveProject}/>}
  </div>;
}

function Metric({label,value,note,icon,trend}:{label:string;value:string;note:string;icon:React.ReactNode;trend?:string}) {
  return <div className="metric-card"><div className="metric-top"><span>{label}</span><div className="metric-icon">{icon}</div></div><strong>{value}</strong><div className="metric-note">{trend && <span className="trend"><ArrowUpRight size={13}/></span>}{note}</div></div>;
}
function Empty({title,text,action,onAction}:{title:string;text:string;action:string;onAction:()=>void}) {
  return <div className="empty-state"><div className="empty-icon"><FolderKanban size={20}/></div><b>{title}</b><p>{text}</p><button className="btn btn-secondary btn-small" onClick={onAction}><Plus size={14}/>{action}</button></div>;
}
function Status({value}:{value:string}) {
  const cls = value.toLowerCase().replaceAll(" ","-");
  return <span className={`status status-${cls}`}><i/>{value}</span>;
}
function LeadTable({leads,onStage,onDelete}:{leads:Lead[];onStage:(id:number,stage:LeadStage)=>void;onDelete:(id:number)=>void}) {
  return <div className="data-table-wrap"><table><thead><tr><th>LEAD</th><th>EST. VALUE</th><th>STAGE</th><th>FOLLOW-UP</th><th></th></tr></thead><tbody>{leads.map(l => <tr key={l.id}><td><div className="person-cell"><div className="person-avatar">{l.name.slice(0,1).toUpperCase()}</div><div><b>{l.name}</b><small>{l.company || l.email || "Independent"}</small></div></div></td><td className="amount">{money(l.value)}</td><td><select className="stage-select" value={l.stage} onChange={e => l.id && onStage(l.id,e.target.value as LeadStage)}>{(["New","Contacted","Qualified","Proposal sent","Won","Lost"] as LeadStage[]).map(s => <option key={s}>{s}</option>)}</select></td><td>{l.followUp ? new Date(l.followUp).toLocaleDateString() : "Not scheduled"}</td><td><button className="icon-btn danger-hover" onClick={() => l.id && onDelete(l.id)} title="Delete lead"><X size={16}/></button></td></tr>)}</tbody></table>{leads.length === 0 && <div className="empty-table"><b>No leads to show</b><span>Add a lead or adjust your search.</span></div>}</div>;
}
function RecordModal({kind,clients,onClose,onLead,onClient,onProject}:{kind:"lead"|"client"|"project";clients:Client[];onClose:()=>void;onLead:(v:Lead)=>void;onClient:(v:Client)=>void;onProject:(v:Project)=>void}) {
  const [name,setName] = useState(""); const [company,setCompany] = useState(""); const [email,setEmail] = useState(""); const [phone,setPhone] = useState(""); const [value,setValue] = useState(""); const [stage,setStage] = useState<LeadStage>("New"); const [followUp,setFollowUp] = useState(""); const [clientId,setClientId] = useState(""); const [status,setStatus] = useState<Project["status"]>("Planning"); const [dueDate,setDueDate] = useState(""); const [notes,setNotes] = useState("");
  const title = kind === "lead" ? "Add a new lead" : kind === "client" ? "Add a client" : "Create a project";
  function submit(e:React.FormEvent) { e.preventDefault(); const createdAt = new Date().toISOString();
    if(kind === "lead") onLead({name,company,email,value:Number(value)||0,stage,followUp,createdAt});
    if(kind === "client") onClient({name,company,email,phone,notes,createdAt});
    if(kind === "project") { const client = clients.find(c => String(c.id) === clientId); onProject({name,clientId:client?.id,clientName:client?.name,status,dueDate,budget:Number(value)||0,createdAt}); }
  }
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><form className="modal" onSubmit={submit}><div className="modal-head"><div><div className="eyebrow">WORKSPACE RECORD</div><h2>{title}</h2></div><button type="button" className="icon-btn" onClick={onClose}><X size={19}/></button></div><div className="form-grid"><label className="field full"><span>{kind === "project" ? "Project name" : "Full name"} *</span><input autoFocus required value={name} onChange={e => setName(e.target.value)} placeholder={kind === "project" ? "e.g. Website redesign" : "e.g. Alex Morgan"}/></label>
    {kind !== "project" && <label className="field"><span>Company</span><input value={company} onChange={e => setCompany(e.target.value)} placeholder="Company or brand"/></label>}
    {kind !== "project" && <label className="field"><span>Email</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com"/></label>}
    {kind === "client" && <label className="field"><span>Phone</span><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+92..."/></label>}
    {kind === "lead" && <><label className="field"><span>Estimated value (PKR)</span><input type="number" min="0" value={value} onChange={e => setValue(e.target.value)} placeholder="25000"/></label><label className="field"><span>Stage</span><select value={stage} onChange={e => setStage(e.target.value as LeadStage)}>{(["New","Contacted","Qualified","Proposal sent","Won","Lost"] as LeadStage[]).map(s => <option key={s}>{s}</option>)}</select></label><label className="field"><span>Follow-up date</span><input type="date" value={followUp} onChange={e => setFollowUp(e.target.value)}/></label></>}
    {kind === "client" && <label className="field full"><span>Notes</span><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Useful context, preferences, or conversation history..."/></label>}
    {kind === "project" && <><label className="field"><span>Client</span><select value={clientId} onChange={e => setClientId(e.target.value)}><option value="">No client linked</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="field"><span>Status</span><select value={status} onChange={e => setStatus(e.target.value as Project["status"])}>{(["Planning","In progress","On hold","Completed"] as Project["status"][]).map(s => <option key={s}>{s}</option>)}</select></label><label className="field"><span>Budget (PKR)</span><input type="number" min="0" value={value} onChange={e => setValue(e.target.value)} placeholder="50000"/></label><label className="field"><span>Due date</span><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/></label></>}
    </div><div className="modal-actions"><button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button><button type="submit" className="btn btn-primary"><Check size={16}/> Save {kind}</button></div></form></div>;
}