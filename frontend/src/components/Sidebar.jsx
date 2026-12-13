import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', icon: '◫', label: 'Overview', end: true },
  { to: '/employees', icon: '♙', label: 'People' },
  { to: '/departments', icon: '▦', label: 'Departments' },
];

function Sidebar({ collapsed, mobileOpen, onToggle, onNavigate }) {
  return <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
    <div className="brand"><div className="brand-mark">N</div><span className="brand-name">northstar<span>PEOPLE</span></span><button className="collapse-button" onClick={onToggle} aria-label="Collapse sidebar">‹</button></div>
    <div className="workspace-label">WORKSPACE</div>
    <nav>{links.map((link) => <NavLink key={link.to} to={link.to} end={link.end} onClick={onNavigate} title={collapsed ? link.label : undefined} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><span className="nav-icon">{link.icon}</span><span className="nav-label">{link.label}</span></NavLink>)}</nav>
    <div className="sidebar-bottom"><div className="help-card"><span className="help-icon">?</span><div><strong>Need a hand?</strong><small>Visit the help center</small></div></div><div className="sidebar-note">A thoughtful place to work.</div></div>
  </aside>;
}

export default Sidebar;
