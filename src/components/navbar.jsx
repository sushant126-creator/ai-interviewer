import { NavLink, useNavigate } from 'react-router-dom'
import '../styles/navbar.css'

const Navbar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className='navbar'>

      {/* logo */}
      <div className='navbar-logo' onClick={() => navigate("/")}>
        <div className='logo-icon'>
          <span>AI</span>
        </div>

        <span className='logo-text'>
          Interview<span>Pro</span>
        </span>
      </div>

      {/* navigation tabs */}
      <div className='navbar-links'>
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Home
        </NavLink>

        <NavLink
          to="/past-interviews"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Past Interviews
        </NavLink>

        <NavLink
          to="/about"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          About
        </NavLink>

        <NavLink
          to="/contact"
          className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
        >
          Contact
        </NavLink>
      </div>

      {/* logout button */}
      <div>
        <button className='logout-btn' onClick={handleLogout}>Logout</button>
      </div>

    </nav>
  )
}

export default Navbar