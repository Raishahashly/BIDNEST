import "./Navbar.css";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { FiMenu, FiX, FiLogOut, FiUser } from "react-icons/fi";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error(e);
      }
    } else {
      setUser(null);
    }
  }, [location]); // Re-run when route changes to detect login/logout

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    setMobileOpen(false);
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setMobileOpen(!mobileOpen);
  };

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="logo">
          <Link to="/" onClick={closeMobileMenu}>
            <h2>BidNest <span>🏡</span></h2>
          </Link>
        </div>

        {/* Toggle Mobile Menu Button */}
        <button className="nav-mobile-toggle" onClick={toggleMobileMenu} aria-label="Toggle Navigation">
          {mobileOpen ? <FiX /> : <FiMenu />}
        </button>

        <nav className={`nav-menu ${mobileOpen ? "open" : ""}`}>
          <ul className="nav-links">
            {/* If no user logged in (Guest) */}
            {!user && (
              <>
                <li><Link to="/" onClick={closeMobileMenu}>Home</Link></li>
                <li><Link to="/services" onClick={closeMobileMenu}>Services</Link></li>
                <li><Link to="/providers" onClick={closeMobileMenu}>Providers</Link></li>
                <li>
                  <Link to="/login" className="nav-login-btn" onClick={closeMobileMenu}>Login</Link>
                </li>
                <li>
                  <Link to="/register" className="nav-register-btn" onClick={closeMobileMenu}>Register</Link>
                </li>
              </>
            )}

            {/* CUSTOMER Role Links */}
            {user && user.role === "CUSTOMER" && (
              <>
                <li><Link to="/" onClick={closeMobileMenu}>Home</Link></li>
                <li><Link to="/services" onClick={closeMobileMenu}>Services</Link></li>
                <li>
                  <Link to="/customer" onClick={closeMobileMenu}>
                    My Bookings
                  </Link>
                </li>
                <li className="nav-user-info">
                  <Link to="/customer" className="nav-user-profile-link" onClick={closeMobileMenu}>
                    <FiUser /> {user.name} (Customer)
                  </Link>
                </li>
                <li>
                  <button className="nav-logout-btn" onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </button>
                </li>
              </>
            )}

            {/* PROVIDER Role Links */}
            {user && user.role === "PROVIDER" && (
              <>
                <li><Link to="/provider" onClick={closeMobileMenu}>Dashboard</Link></li>
                <li className="nav-user-info">
                  <span className="nav-user-profile-link">
                    <FiUser /> {user.name} (Provider)
                  </span>
                </li>
                <li>
                  <button className="nav-logout-btn" onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </button>
                </li>
              </>
            )}

            {/* ADMIN Role Links */}
            {user && user.role === "ADMIN" && (
              <>
                <li><Link to="/admin" onClick={closeMobileMenu}>Admin Dashboard</Link></li>
                <li className="nav-user-info">
                  <span className="nav-user-profile-link">
                    <FiUser /> {user.name} (Admin)
                  </span>
                </li>
                <li>
                  <button className="nav-logout-btn" onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;