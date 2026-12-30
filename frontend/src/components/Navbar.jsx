import { Link, NavLink } from 'react-router-dom';

export default function Navbar() {
  const navClass = ({ isActive }) => isActive ? 'active' : '';
  return (
    <header className="navbar">
      <Link className="brand" to="/" aria-label="HireNGO home">
        <span className="brand-mark">H</span>
        <span>Hire<span>NGO</span></span>
      </Link>
      <nav className="nav-links" aria-label="Main navigation">
        <NavLink className={navClass} end to="/">Jobs</NavLink>
        <NavLink className={navClass} to="/internships">Internships</NavLink>
        <NavLink className={navClass} to="/fellowships">Fellowships</NavLink>
        <NavLink className={navClass} to="/ngos">NGOs</NavLink>
        <NavLink className={navClass} to="/faq">FAQ</NavLink>
        <NavLink className={navClass} to="/contact">Contact</NavLink>
      </nav>
    </header>
  );
}
