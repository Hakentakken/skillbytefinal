import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <img src="/skillbytelogo.jpg" alt="SkillByte" style={{ height: 55, width: 'auto', borderRadius: 6 }} />
        </Link>
        
        <div className="navbar-menu navbar-menu-desktop">
          {user ? (
            <div className="navbar-user">
              <Link to="/courses" className="navbar-link">
                Courses
              </Link>
              <Link to="/dashboard" className="navbar-link">
                Dashboard
              </Link>
              <Link to="/profile" className="navbar-link">
                Profile
              </Link>
              {isAdmin && (
                <Link to="/admin" className="navbar-link">
                  Admin
                </Link>
              )}
              <div className="user-info">
                <span className="user-email">{user.email}</span>
                <button onClick={handleLogout} className="btn btn-outline btn-small">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <div className="navbar-auth">
              <Link to="/courses" className="navbar-link">
                Courses
              </Link>
              <Link to="/login" className="navbar-link">
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-primary btn-small">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <button
          className={`hamburger ${mobileOpen ? 'active' : ''}`}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(v => !v)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <div
        className={`mobile-overlay ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className={`mobile-panel ${mobileOpen ? 'open' : ''}`}>
        <div className="mobile-panel-header">
          <div className="mobile-brand">
            <img src="/skillbytelogo.jpg" alt="SkillByte" style={{ height: 36, width: 'auto', borderRadius: 6 }} />
          </div>
          <button
            className={`hamburger close ${mobileOpen ? 'active' : ''}`}
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>

        <div className="mobile-links" onClick={() => setMobileOpen(false)}>
          <Link to="/" className="mobile-link">Home</Link>
          <Link to="/courses" className="mobile-link">Courses</Link>
          {user && <Link to="/dashboard" className="mobile-link">Dashboard</Link>}
          {user && <Link to="/profile" className="mobile-link">Profile</Link>}
          {isAdmin && <Link to="/admin" className="mobile-link">Admin</Link>}
          {!user && <Link to="/login" className="mobile-link">Sign In</Link>}
          {!user && <Link to="/signup" className="mobile-link">Sign Up</Link>}
        </div>

        {user && (
          <div className="mobile-actions">
            <div className="mobile-user-email">{user.email}</div>
            <button className="btn btn-primary btn-block" onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
