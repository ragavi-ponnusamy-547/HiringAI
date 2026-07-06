import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../../app/context/AppContext.jsx';
import {
  LayoutDashboard, FileText, MessageSquare, Code2, Brain,
  ClipboardList, Users, BarChart3, Settings, ChevronRight,
  Sparkles, Home
} from 'lucide-react';
import './Layout.css';

const navItems = [
  { path: '/setup', label: 'Setup', icon: Settings, section: 'config' },
  { path: '/resume-upload', label: 'Resume Upload', icon: FileText, section: 'rounds' },
  { path: '/communication', label: 'Communication', icon: MessageSquare, section: 'rounds' },
  { path: '/technical', label: 'Technical', icon: Brain, section: 'rounds' },
  { path: '/coding', label: 'Coding', icon: Code2, section: 'rounds' },
  { path: '/mcq', label: 'MCQ Assessment', icon: ClipboardList, section: 'rounds' },
  { path: '/hr', label: 'HR Interview', icon: Users, section: 'rounds' },
  { path: '/report', label: 'Final Report', icon: BarChart3, section: 'results' },
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'results' },
];

export default function Layout() {
  const { currentRound, jobRole, currentSession } = useApp();
  const location = useLocation();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <NavLink to="/" className="sidebar-logo">
            <div className="logo-icon">
              <Sparkles size={20} />
            </div>
            <span className="logo-text">Hire<span className="gradient-text">AI</span></span>
          </NavLink>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-label">Configuration</span>
            {navItems.filter(i => i.section === 'config').map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={14} className="nav-arrow" />
              </NavLink>
            ))}
          </div>

          <div className="nav-section">
            <span className="nav-section-label">Interview Rounds</span>
            {navItems.filter(i => i.section === 'rounds').map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={14} className="nav-arrow" />
              </NavLink>
            ))}
          </div>

          <div className="nav-section">
            <span className="nav-section-label">Results</span>
            {navItems.filter(i => i.section === 'results').map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
                <ChevronRight size={14} className="nav-arrow" />
              </NavLink>
            ))}
          </div>
        </nav>

        {currentSession && (
          <div className="sidebar-session">
            <div className="session-indicator" />
            <div className="session-info">
              <span className="session-label">Active Session</span>
              <span className="session-name">{currentSession.candidateName}</span>
            </div>
          </div>
        )}
      </aside>

      <main className="main-content">
        <header className="top-header">
          <div className="header-left">
            <NavLink to="/" className="header-home-btn btn btn-ghost btn-icon">
              <Home size={18} />
            </NavLink>
            {jobRole && (
              <div className="header-role">
                <span className="header-role-label">Job Role:</span>
                <span className="badge badge-primary">{jobRole}</span>
              </div>
            )}
          </div>
          <div className="header-right">
            <NavLink to="/dashboard" className="btn btn-secondary btn-sm">
              <LayoutDashboard size={14} />
              Dashboard
            </NavLink>
          </div>
        </header>

        <div className="page-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
