import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, dateLabel, initials } from '../lib/api';

function Navbar({ title, onMenu }) {
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [recentPeople, setRecentPeople] = useState([]);
  const [notificationsLoaded, setNotificationsLoaded] = useState(false);
  const [notificationError, setNotificationError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { if (showNotifications && !notificationsLoaded) api('/dashboard').then((data) => { setRecentPeople(data.recent); setNotificationsLoaded(true); }).catch((error) => { setNotificationError(error.message); setNotificationsLoaded(true); }); }, [showNotifications, notificationsLoaded]);
  const submit = (event) => { event.preventDefault(); navigate(`/employees${search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''}`); };
  return <header className="navbar">
    <div className="navbar-heading"><button className="mobile-menu" onClick={onMenu} aria-label="Toggle navigation">☰</button><div><span className="eyebrow">PEOPLE OPERATIONS</span><h1>{title}</h1></div></div>
    <div className="navbar-actions"><form className="global-search" onSubmit={submit}><span>⌕</span><input aria-label="Search people" placeholder="Search people..." value={search} onChange={(event) => setSearch(event.target.value)} /><kbd>↵</kbd></form>
      <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Recent team activity" onClick={() => setShowNotifications(!showNotifications)}>♧</button>{showNotifications && <div className="notification-popover"><strong>Recently added</strong>{notificationError ? <p>{notificationError} <button className="notification-retry" onClick={() => { setNotificationError(''); setNotificationsLoaded(false); }}>Retry</button></p> : !notificationsLoaded ? <p>Loading recent additions…</p> : recentPeople.length ? recentPeople.slice(0, 4).map((person) => <Link className="notification-person" to={`/employees/${person.EmployeeID}`} onClick={() => setShowNotifications(false)} key={person.EmployeeID}><span className="person-avatar">{initials(person.FirstName, person.LastName)}</span><span><b>{person.FirstName} {person.LastName}</b><small>{person.Department} · {dateLabel(person.HireDate)}</small></span></Link>) : <p>No recent additions yet.</p>}<button className="notification-link" onClick={() => navigate('/employees')}>View people directory →</button></div>}</div>
      <div className="nav-divider" /><div className="profile-button" aria-label="Workspace administrator"><span className="profile-avatar">A</span><span className="profile-copy"><strong>Workspace</strong><small>Administrator</small></span><span className="profile-chevron">⌄</span></div>
    </div>
  </header>;
}

export default Navbar;
