import "./Navbar.css";
import { Link } from "react-router-dom";
import { FaHammer } from "react-icons/fa";
import { FiBell, FiMenu } from "react-icons/fi";

function Navbar() {
  return (
    <nav className="navbar">

      <div className="navbar-logo">

        <FaHammer className="logo-icon"/>

        <h2>BidNest</h2>

      </div>

      <ul className="navbar-links">

        <li><Link to="/">Services</Link></li>

        <li><Link to="/">Projects</Link></li>

        <li><Link to="/">Quotes</Link></li>

      </ul>

      <div className="navbar-right">

        <button className="provider-btn">

          Join as Provider

        </button>

        <FiBell className="icon"/>

        <FiMenu className="icon"/>

      </div>

    </nav>
  );
}

export default Navbar;