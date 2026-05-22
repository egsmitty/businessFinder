import { NavLink } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        Biz<span>Finder</span>
      </NavLink>
      <div className="navbar-links">
        <NavLink to="/" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Search
        </NavLink>
        <NavLink to="/leads" className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}>
          Saved Leads
        </NavLink>
      </div>
    </nav>
  );
}
