import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  Cpu,
  FileText,
  CheckSquare,
  CreditCard,
  Star,
  AlertTriangle,
  ShieldCheck,
  BarChart3,
  UserCircle,
  LogOut,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <div className="brand-icon">AI</div>
          <div>
            <span className="brand-title">NeuralHire</span>
            <span className="brand-sub">AI Freelancing Platform</span>
          </div>
        </Link>

        <div className="nav-section-label">Marketplace</div>
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} /> Dashboard
        </NavLink>
        <NavLink to="/projects" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <FolderKanban size={18} /> AI Projects
        </NavLink>
        <NavLink to="/freelancers" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Users size={18} /> AI Talent & Match
        </NavLink>
        <NavLink to="/services" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Cpu size={18} /> AI Services
        </NavLink>

        {user && (
          <>
            <div className="nav-section-label">Workspace</div>
            {(user.role === 'freelancer' || user.role === 'client') && (
              <NavLink to="/proposals" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <FileText size={18} /> Proposals
              </NavLink>
            )}
            <NavLink to="/assignments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CheckSquare size={18} /> Assignments
            </NavLink>
            <NavLink to="/payments" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <CreditCard size={18} /> Payments
            </NavLink>
            <NavLink to="/reviews" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Star size={18} /> Reviews
            </NavLink>
            <NavLink to="/disputes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <AlertTriangle size={18} /> Disputes
            </NavLink>
            {(user.role === 'freelancer' || user.role === 'client') && (
              <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <UserCircle size={18} /> My Profile
              </NavLink>
            )}
          </>
        )}

        {(user?.role === 'admin' || user?.role === 'manager') && (
          <>
            <div className="nav-section-label">Governance & BI</div>
            {user.role === 'admin' && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                <ShieldCheck size={18} /> Admin Console
              </NavLink>
            )}
            <NavLink to="/reports" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <BarChart3 size={18} /> Analytics & Reports
            </NavLink>
          </>
        )}

        <div className="sidebar-footer">
          {user ? (
            <button onClick={handleLogout} className="nav-link" style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}>
              <LogOut size={18} /> Sign Out
            </button>
          ) : (
            <NavLink to="/login" className="nav-link">
              <LogIn size={18} /> Sign In / Demo
            </NavLink>
          )}
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            PUSL2019 — AI Projects & Services Freelancing Platform
          </div>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="chip" style={{ textTransform: 'uppercase' }}>{user.role}</span>
              <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>{user.display_name}</span>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Create Account</Link>
            </div>
          )}
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
