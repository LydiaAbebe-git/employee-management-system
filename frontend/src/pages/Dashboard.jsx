import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import { api, dateLabel, initials } from '../lib/api';

const palette = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#f87171'];

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard').then(setData).catch((issue) => setError(issue.message)); }, []);
  const total = Number(data?.totals?.Total || 0);
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase();
  return <div className="dashboard page-enter">
    <section className="welcome-row"><div><span className="eyebrow blue-text">{today}</span><h2>Your people, at a glance.</h2><p>Here’s what’s happening across your organization today.</p></div><Link to="/add-employee" className="button button-primary"><span>＋</span> Add employee</Link></section>
    {error && <div className="alert alert-error">{error} <button onClick={() => { setError(''); api('/dashboard').then(setData).catch((e) => setError(e.message)); }}>Try again</button></div>}
    {!data && !error && <div className="loading-panel"><span className="spinner" />Connecting to your people data…</div>}
    {data && <>
      <section className="stats-container"><StatCard title="Total employees" value={data.totals.Total} note="Across your organization" icon="♙" tone="blue"/><StatCard title="Active employees" value={data.totals.Active || 0} note={`${total ? Math.round((Number(data.totals.Active || 0) / total) * 100) : 0}% of your workforce`} icon="✓" tone="green"/><StatCard title="Inactive employees" value={data.totals.Inactive || 0} note="Not currently active" icon="◷" tone="amber"/><StatCard title="Departments" value={data.departments.length} note="Teams in your organization" icon="▦" tone="violet"/></section>
      <section className="dashboard-grid">
        <article className="panel department-panel"><div className="panel-header"><div><h3>People by department</h3><p>Workforce distribution across teams</p></div><Link to="/departments" className="text-link">View departments <span>→</span></Link></div>
          {data.departments.length ? <div className="department-list">{data.departments.map((department, index) => { const count = Number(department.EmployeeCount); const percent = total ? Math.round(count / total * 100) : 0; return <div className="department-row" key={department.DepartmentID}><div className="department-meta"><span className="department-dot" style={{ background: palette[index % palette.length] }}/><strong>{department.DepartmentName}</strong><span>{count} {count === 1 ? 'person' : 'people'}</span><b>{percent}%</b></div><div className="progress-track"><div style={{ width: `${percent}%`, background: palette[index % palette.length] }}/></div></div>; })}</div> : <div className="empty-inline">No departments yet. <Link to="/departments">Create a department</Link></div>}
        </article>
        <article className="panel quick-panel"><div className="panel-header"><div><h3>Quick actions</h3><p>Common tasks, close at hand</p></div></div><div className="quick-actions"><Link to="/add-employee" className="quick-action"><span className="quick-icon blue-bg">＋</span><span><strong>Add a teammate</strong><small>Create an employee record</small></span><b>→</b></Link><Link to="/employees" className="quick-action"><span className="quick-icon green-bg">♙</span><span><strong>Browse people</strong><small>Search your directory</small></span><b>→</b></Link><Link to="/departments" className="quick-action"><span className="quick-icon amber-bg">▦</span><span><strong>Manage teams</strong><small>Review your departments</small></span><b>→</b></Link></div></article>
      </section>
      <section className="panel recent-panel"><div className="panel-header"><div><h3>Recently added</h3><p>Your latest additions to the team</p></div><Link to="/employees" className="text-link">View all people <span>→</span></Link></div>
        {data.recent.length ? <div className="recent-list">{data.recent.map((person, index) => <Link className="recent-person" to={`/employees/${person.EmployeeID}`} key={person.EmployeeID}><span className={`person-avatar avatar-${index % 5}`}>{initials(person.FirstName, person.LastName)}</span><span className="person-main"><strong>{person.FirstName} {person.LastName}</strong><small>{person.Position}</small></span><span className="recent-dept">{person.Department}</span><span className="recent-date">{dateLabel(person.HireDate)}</span><span className={`status-badge ${person.Status === 'Active' ? 'status-active' : 'status-inactive'}`}><i/>{person.Status}</span><b className="row-arrow">→</b></Link>)}</div> : <div className="empty-state"><strong>No employees to show</strong><p>New people will appear here when they join the team.</p><Link to="/add-employee" className="button button-secondary">Add the first employee</Link></div>}
      </section>
      <div className="data-footnote"><span className="live-indicator"/> Live data from EmployeeManagementDB <span>Updated just now</span></div>
    </>}
  </div>;
}

export default Dashboard;
