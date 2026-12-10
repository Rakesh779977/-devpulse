import { useEffect, useState } from 'react';
import {
  Activity, AlertCircle, AlertTriangle, ArrowDownRight, ArrowUpRight,
  Bell, Boxes, CheckCircle2, ChevronDown, Cloud, Command, Database, Filter,
  LayoutDashboard, Loader2, MoreHorizontal, Plus, RefreshCw, Search,
  ShieldCheck, Signal, Trash2, X, Zap,
} from 'lucide-react';
import StatusBadge from './components/StatusBadge.jsx';
import IncidentModal from './components/IncidentModal.jsx';
import DeploymentModal from './components/DeploymentModal.jsx';
import { api, queryString } from './lib/api.js';

const viewCopy = {
  overview: { title: 'Overview', subtitle: 'A live snapshot of your engineering operations.' },
  incidents: { title: 'Incidents', subtitle: 'Track, prioritise and resolve service disruptions.' },
  deployments: { title: 'Deployments', subtitle: 'Follow releases across your environments.' },
};

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(date);
}

function timeAgo(value) {
  if (!value) return '—';
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function Sidebar({ activeView, onNavigate }) {
  const links = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'incidents', label: 'Incidents', icon: AlertCircle },
    { id: 'deployments', label: 'Deployments', icon: Boxes },
  ];

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <div className="brand-mark"><Activity size={20} strokeWidth={2.7} /></div>
        <div><div className="brand-name">devpulse<span>.</span></div><div className="brand-caption">ENGINEERING OPS</div></div>
      </div>
      <div className="workspace-switcher">
        <div className="workspace-icon"><Command size={16} /></div>
        <div className="workspace-copy"><strong>Acme Platform</strong><span>Workspace</span></div>
        <ChevronDown size={15} className="muted-icon" />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {links.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-link ${activeView === id ? 'active' : ''}`} onClick={() => onNavigate(id)}>
            <Icon size={17} /><span>{label}</span>{id === 'incidents' && <span className="nav-indicator" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="system-status"><span className="live-dot" /><div><strong>All systems operational</strong><span>Updated just now</span></div></div>
        <div className="sidebar-footer"><div className="avatar avatar-small">RC</div><div className="profile-copy"><strong>Rakesh Choudhary</strong><span>Developer</span></div><MoreHorizontal size={18} className="muted-icon" /></div>
      </div>
    </aside>
  );
}

function PageHeader({ view, onRefresh, refreshing, onCreate }) {
  const copy = viewCopy[view];
  return (
    <header className="page-header">
      <div><div className="breadcrumb">WORKSPACE <span>/</span> {copy.title.toUpperCase()}</div><h1>{copy.title}</h1><p>{copy.subtitle}</p></div>
      <div className="header-actions">
        <button className="button button-quiet refresh-button" onClick={onRefresh} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''} /><span>Refresh</span></button>
        <button className="button button-primary" onClick={onCreate}><Plus size={16} />{view === 'deployments' ? 'Record deployment' : 'New incident'}</button>
        <button className="notification-button" aria-label="Notifications"><Bell size={17} /><span /></button>
        <div className="avatar">RC</div>
      </div>
    </header>
  );
}

function MetricCard({ label, value, hint, icon: Icon, tone = 'neutral', trend }) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><span className={`metric-icon metric-${tone}`}><Icon size={17} /></span></div>
      <div className="metric-value-row"><strong>{value ?? '—'}</strong>{trend && <span className="metric-trend"><ArrowDownRight size={13} />{trend}</span>}</div>
      <div className="metric-hint">{hint}</div>
    </article>
  );
}

function SeverityPanel({ counts = {} }) {
  const rows = [
    { key: 'P0', label: 'Critical', color: 'severity-p0' },
    { key: 'P1', label: 'High', color: 'severity-p1' },
    { key: 'P2', label: 'Medium', color: 'severity-p2' },
    { key: 'P3', label: 'Low', color: 'severity-p3' },
  ];
  const total = rows.reduce((sum, row) => sum + (counts[row.key] || 0), 0);
  return (
    <section className="panel severity-panel">
      <div className="panel-heading"><div><h2>Unresolved incidents by severity</h2><p>Current unresolved workload</p></div><span className="panel-kicker">{total} TOTAL</span></div>
      <div className="severity-total"><strong>{total}</strong><span>open incidents</span></div>
      <div className="severity-bars">
        {rows.map((row) => {
          const count = counts[row.key] || 0;
          const width = total ? Math.max((count / total) * 100, count ? 5 : 0) : 0;
          return <div className="severity-row" key={row.key}><div className="severity-label"><span className={`severity-dot ${row.color}`} />{row.label}<span className="severity-code">{row.key}</span></div><div className="bar-track"><div className={`bar-fill ${row.color}`} style={{ width: `${width}%` }} /></div><strong>{count}</strong></div>;
        })}
      </div>
    </section>
  );
}

function RecentIncidents({ incidents, onEdit, onViewAll }) {
  return (
    <section className="panel table-panel">
      <div className="panel-heading"><div><h2>Recent incidents</h2><p>Latest updates from your services</p></div><button className="text-button" onClick={onViewAll}>View all <ArrowUpRight size={14} /></button></div>
      {incidents.length === 0 ? <EmptyState icon={ShieldCheck} title="No incidents yet" detail="Create an incident to start tracking service health." /> : (
        <div className="table-wrap"><table><thead><tr><th>INCIDENT</th><th>SEVERITY</th><th>STATUS</th><th>UPDATED</th></tr></thead><tbody>
          {incidents.slice(0, 5).map((incident) => <tr key={incident._id} onClick={() => onEdit(incident)} className="clickable-row"><td><div className="incident-cell"><span className="incident-marker"><AlertTriangle size={14} /></span><div><strong>{incident.title}</strong><small>{incident.service}</small></div></div></td><td><StatusBadge value={incident.severity} type="severity" /></td><td><StatusBadge value={incident.status} /></td><td className="date-cell">{timeAgo(incident.updatedAt)}</td></tr>)}
        </tbody></table></div>
      )}
    </section>
  );
}

function DeploymentList({ deployments, onViewAll, onStatusChange }) {
  return (
    <section className="panel deployment-panel">
      <div className="panel-heading"><div><h2>Recent deployments</h2><p>Release activity across environments</p></div><button className="text-button" onClick={onViewAll}>View all <ArrowUpRight size={14} /></button></div>
      {deployments.length === 0 ? <EmptyState icon={Cloud} title="No deployments recorded" detail="Record a release to see deployment activity here." /> : (
        <div className="deployment-list">{deployments.slice(0, 4).map((deployment) => <div className="deployment-item" key={deployment._id}><div className="deployment-symbol"><Cloud size={16} /></div><div className="deployment-main"><strong>{deployment.service}</strong><span>{deployment.version} <span className="bullet-separator">·</span> {deployment.environment}</span></div><div className="deployment-meta"><StatusBadge value={deployment.status} /><small>{timeAgo(deployment.createdAt)}</small></div></div>)}</div>
      )}
    </section>
  );
}

function Overview({ summary, incidents, deployments, onEditIncident, onNavigate, onStatusChange }) {
  return (
    <div className="page-content">
      <div className="welcome-strip"><div className="welcome-icon"><Zap size={18} /></div><div><strong>Good morning, Rakesh</strong><span>Here’s what’s happening across your services today.</span></div><div className="welcome-date">{new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date())}</div></div>
      <div className="metrics-grid">
        <MetricCard label="Open incidents" value={summary?.open ?? '—'} hint="Awaiting investigation" icon={AlertCircle} tone="orange" />
        <MetricCard label="Critical incidents" value={summary?.critical ?? '—'} hint="P0 and P1 · unresolved" icon={AlertTriangle} tone="red" />
        <MetricCard label="Resolved incidents" value={summary?.resolved ?? '—'} hint="Closed successfully" icon={CheckCircle2} tone="green" />
        <MetricCard label="Deployments today" value={summary?.deploymentsToday ?? '—'} hint="Across all environments" icon={Cloud} tone="blue" />
      </div>
      <div className="overview-grid"><SeverityPanel counts={summary?.bySeverity} /><RecentIncidents incidents={incidents} onEdit={onEditIncident} onViewAll={() => onNavigate('incidents')} /></div>
      <DeploymentList deployments={deployments} onViewAll={() => onNavigate('deployments')} onStatusChange={onStatusChange} />
      <div className="footer-note"><span><Signal size={13} /> Data refreshes when you reload the workspace.</span><span>DEVPULSE · ENGINEERING OPERATIONS</span></div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, detail }) {
  return <div className="empty-state"><div className="empty-icon"><Icon size={20} /></div><strong>{title}</strong><p>{detail}</p></div>;
}

function IncidentsView({ incidents, loading, query, setQuery, status, setStatus, severity, setSeverity, onCreate, onEdit, onDelete }) {
  return (
    <div className="page-content">
      <section className="panel full-panel">
        <div className="list-toolbar"><div className="search-wrap"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search incidents, services or owners…" aria-label="Search incidents" /></div><div className="filter-group"><label><Filter size={14} /><select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option value="open">Open</option><option value="investigating">Investigating</option><option value="resolved">Resolved</option></select></label><label><select value={severity} onChange={(e) => setSeverity(e.target.value)} aria-label="Filter by severity"><option value="">All severities</option><option value="P0">P0 · Critical</option><option value="P1">P1 · High</option><option value="P2">P2 · Medium</option><option value="P3">P3 · Low</option></select></label></div></div>
        <div className="section-caption"><strong>{incidents.length} incidents</strong><span>Sorted by last updated</span></div>
        {loading ? <div className="loading-state"><Loader2 className="spin" size={20} />Loading incidents…</div> : incidents.length === 0 ? <EmptyState icon={Search} title="No matching incidents" detail="Try changing your search or filters, or create a new incident." /> : (
          <div className="table-wrap"><table><thead><tr><th>INCIDENT</th><th>SEVERITY</th><th>STATUS</th><th>ASSIGNEE</th><th>LAST UPDATED</th><th className="action-col">ACTIONS</th></tr></thead><tbody>
            {incidents.map((incident) => <tr key={incident._id}><td><div className="incident-cell"><span className="incident-marker"><AlertTriangle size={14} /></span><div><strong>{incident.title}</strong><small>{incident.service}</small></div></div></td><td><StatusBadge value={incident.severity} type="severity" /></td><td><StatusBadge value={incident.status} /></td><td className="owner-cell"><span className="owner-avatar">{(incident.assignee || 'U').slice(0, 1).toUpperCase()}</span>{incident.assignee || 'Unassigned'}</td><td className="date-cell">{formatDate(incident.updatedAt)}</td><td><div className="row-actions"><button className="icon-button" onClick={() => onEdit(incident)} aria-label={`Edit ${incident.title}`}><MoreHorizontal size={17} /></button><button className="icon-button danger-hover" onClick={() => onDelete(incident)} aria-label={`Delete ${incident.title}`}><Trash2 size={15} /></button></div></td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}

function DeploymentsView({ deployments, loading, onStatusChange }) {
  return (
    <div className="page-content">
      <div className="deployment-summary-row"><div className="mini-stat"><span className="mini-stat-icon blue"><Cloud size={16} /></span><div><strong>{deployments.length}</strong><span>Total deployments shown</span></div></div><div className="mini-stat"><span className="mini-stat-icon green"><CheckCircle2 size={16} /></span><div><strong>{deployments.filter((item) => item.status === 'succeeded').length}</strong><span>Successful releases</span></div></div><div className="mini-stat"><span className="mini-stat-icon red"><AlertCircle size={16} /></span><div><strong>{deployments.filter((item) => item.status === 'failed').length}</strong><span>Failed releases</span></div></div></div>
      <section className="panel full-panel"><div className="panel-heading panel-heading-padded"><div><h2>Deployment history</h2><p>Every release recorded by your team</p></div><span className="panel-kicker">LATEST FIRST</span></div>
        {loading ? <div className="loading-state"><Loader2 className="spin" size={20} />Loading deployments…</div> : deployments.length === 0 ? <EmptyState icon={Cloud} title="No deployments yet" detail="Use Record deployment to add your first release." /> : <div className="table-wrap"><table><thead><tr><th>SERVICE / VERSION</th><th>ENVIRONMENT</th><th>STATUS</th><th>DEPLOYED BY</th><th>CREATED</th><th>UPDATE STATUS</th></tr></thead><tbody>{deployments.map((deployment) => <tr key={deployment._id}><td><div className="deployment-service"><span className="deployment-symbol"><Cloud size={15} /></span><div><strong>{deployment.service}</strong><small>{deployment.version}</small></div></div></td><td><span className={`environment-pill env-${deployment.environment}`}>{deployment.environment}</span></td><td><StatusBadge value={deployment.status} /></td><td className="owner-cell">{deployment.deployedBy || 'Engineering team'}</td><td className="date-cell">{formatDate(deployment.createdAt)}</td><td><select className="inline-select" value={deployment.status} onChange={(e) => onStatusChange(deployment._id, e.target.value)} aria-label={`Update status for ${deployment.service}`}><option value="in-progress">In progress</option><option value="succeeded">Succeeded</option><option value="failed">Failed</option><option value="rolled-back">Rolled back</option></select></td></tr>)}</tbody></table></div>}
      </section>
      <div className="footer-note"><span><Database size={13} /> Deployment records are stored in MongoDB.</span><span>DEVPULSE · RELEASE HISTORY</span></div>
    </div>
  );
}

export default function App() {
  const [activeView, setActiveView] = useState('overview');
  const [summary, setSummary] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [incidentLoading, setIncidentLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [severity, setSeverity] = useState('');

  async function loadSummary() {
    const result = await api('/dashboard/summary');
    setSummary(result);
  }

  async function loadDeployments() {
    const result = await api('/deployments');
    setDeployments(result);
  }

  async function loadIncidents(filters = {}) {
    const result = await api(`/incidents${queryString(filters)}`);
    setIncidents(result);
  }

  async function refreshAll() {
    setRefreshing(true);
    try {
      await Promise.all([loadSummary(), loadDeployments(), loadIncidents({ q: query, status, severity })]);
      setNotice({ type: 'success', text: 'Workspace data refreshed.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function initialLoad() {
      setLoading(true);
      try {
        const [summaryData, deploymentData, incidentData] = await Promise.all([
          api('/dashboard/summary'), api('/deployments'), api('/incidents'),
        ]);
        if (!active) return;
        setSummary(summaryData);
        setDeployments(deploymentData);
        setIncidents(incidentData);
      } catch (error) {
        if (active) setNotice({ type: 'error', text: error.message });
      } finally {
        if (active) setLoading(false);
      }
    }
    initialLoad();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setIncidentLoading(true);
      try {
        const result = await api(`/incidents${queryString({ q: query, status, severity })}`);
        if (active) setIncidents(result);
      } catch (error) {
        if (active) setNotice({ type: 'error', text: error.message });
      } finally {
        if (active) setIncidentLoading(false);
      }
    }, 220);
    return () => { active = false; clearTimeout(timer); };
  }, [query, status, severity]);

  async function saveIncident(payload) {
    setSaving(true);
    try {
      if (modal?.incident?._id) {
        await api(`/incidents/${modal.incident._id}`, { method: 'PATCH', body: JSON.stringify(payload) });
      } else {
        await api('/incidents', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModal(null);
      await Promise.all([loadSummary(), loadDeployments(), loadIncidents({ q: query, status, severity })]);
      setNotice({ type: 'success', text: modal?.incident ? 'Incident updated.' : 'Incident created.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function deleteIncident(incident) {
    const confirmed = window.confirm(`Delete “${incident.title}”? This action cannot be undone.`);
    if (!confirmed) return;
    try {
      await api(`/incidents/${incident._id}`, { method: 'DELETE' });
      await Promise.all([loadSummary(), loadIncidents({ q: query, status, severity })]);
      setNotice({ type: 'success', text: 'Incident deleted.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  async function saveDeployment(payload) {
    setSaving(true);
    try {
      await api('/deployments', { method: 'POST', body: JSON.stringify(payload) });
      setModal(null);
      await Promise.all([loadSummary(), loadDeployments()]);
      setNotice({ type: 'success', text: 'Deployment recorded.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  async function changeDeploymentStatus(id, nextStatus) {
    try {
      await api(`/deployments/${id}`, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
      await Promise.all([loadSummary(), loadDeployments()]);
      setNotice({ type: 'success', text: 'Deployment status updated.' });
    } catch (error) {
      setNotice({ type: 'error', text: error.message });
    }
  }

  function startCreate() {
    setModal(activeView === 'deployments' ? { type: 'deployment' } : { type: 'incident' });
  }

  return (
    <div className="app-shell">
      <Sidebar activeView={activeView} onNavigate={setActiveView} />
      <main className="main-area">
        <PageHeader view={activeView} onRefresh={refreshAll} refreshing={refreshing} onCreate={startCreate} />
        {notice && <div className={`notice notice-${notice.type}`} role="status"><span>{notice.text}</span><button className="notice-close" onClick={() => setNotice(null)} aria-label="Dismiss notification"><X size={15} /></button></div>}
        {loading ? <div className="screen-loading"><Loader2 size={24} className="spin" /><span>Connecting to your workspace…</span></div> : <>
          {activeView === 'overview' && <Overview summary={summary} incidents={incidents} deployments={deployments} onEditIncident={(incident) => setModal({ type: 'incident', incident })} onNavigate={setActiveView} onStatusChange={changeDeploymentStatus} />}
          {activeView === 'incidents' && <IncidentsView incidents={incidents} loading={incidentLoading} query={query} setQuery={setQuery} status={status} setStatus={setStatus} severity={severity} setSeverity={setSeverity} onCreate={() => setModal({ type: 'incident' })} onEdit={(incident) => setModal({ type: 'incident', incident })} onDelete={deleteIncident} />}
          {activeView === 'deployments' && <DeploymentsView deployments={deployments} loading={refreshing} onStatusChange={changeDeploymentStatus} />}
        </>}
      </main>
      {modal?.type === 'incident' && <IncidentModal incident={modal.incident} onClose={() => setModal(null)} onSave={saveIncident} saving={saving} />}
      {modal?.type === 'deployment' && <DeploymentModal onClose={() => setModal(null)} onSave={saveDeployment} saving={saving} />}
    </div>
  );
}
