import { NavLink } from 'react-router-dom';
import logo from './assets/cui-logo.png';

const LINKS = {
  student: [
    ['/new-complaint', 'New complaint'],
    ['/my-complaints', 'My complaints'],
  ],
  admin: [
    ['/complaints', 'Complaints'],
    ['/summary', 'Summary'],
  ],
};

export function Brand() {
  return (
    <div className="brand">
      <img src={logo} alt="COMSATS University Islamabad logo" width="48" height="50" />
      <div>
        <strong>COMSATS</strong>
        <span>Sahiwal Campus</span>
      </div>
    </div>
  );
}

export default function Layout({ user, onLogout, children }) {
  return (
    <div className="page">
      <header className="topbar">
        <Brand />
        <nav aria-label="Main">
          {LINKS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to}>{label}</NavLink>
          ))}
        </nav>
        <div className="account">
          <div>
            <strong>{user.name}</strong>
            <span>{user.loginId}</span>
          </div>
          <button type="button" className="quiet" onClick={onLogout}>Log out</button>
        </div>
      </header>
      <main>{children}</main>
      <footer>Student project for Software Project Management, Fall 2026. Not an official university service.</footer>
    </div>
  );
}

// Campus photo strip with the page title, closed by the brick lattice band.
export function PageTitle({ title, children }) {
  return (
    <section className="banner">
      <div className="banner-text">
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <div className="lattice" aria-hidden="true" />
    </section>
  );
}

export function Status({ value }) {
  return <span className={`status ${value.toLowerCase().replace(' ', '-')}`}>{value}</span>;
}

export function showDate(text) {
  return new Date(text.replace(' ', 'T')).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}
