import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">ABC Car Rental</Link>
      </div>
      <div className="navbar-links">
        <Link to="/" className="nav-link">
          Home
        </Link>
        <Link to="/admin" className="nav-link">
          Admin Dashboard
        </Link>
        <Link to="/about" className="nav-link">
          About Us
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
