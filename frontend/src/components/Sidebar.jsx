import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Activity, CreditCard, User, LogOut } from 'lucide-react';

export default function Sidebar({ logout }) {
    return (
        <aside className="sidebar glass-panel">
            <div className="sidebar-brand">
                <h2 style={{ color: 'var(--primary-color)', margin: 0 }}>NetBank Pro</h2>
                <p style={{ fontSize: '0.8rem', marginTop: '4px' }}>Zero-Trust Enabled</p>
            </div>
            <nav className="sidebar-nav">
                <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                    <LayoutDashboard size={20} /> Dashboard
                </NavLink>
                <NavLink to="/transactions" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                    <Activity size={20} /> History
                </NavLink>
                <NavLink to="/services" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                    <CreditCard size={20} /> Services
                </NavLink>
                <NavLink to="/profile" className={({isActive}) => isActive ? "nav-item active" : "nav-item"}>
                    <User size={20} /> Profile
                </NavLink>
            </nav>
            <div className="sidebar-footer">
                <button onClick={logout} className="btn-nav" style={{ display: 'flex', alignItems: 'center', color: 'var(--danger-color)' }}>
                    <LogOut size={20} style={{ marginRight: '8px' }} /> Logout
                </button>
            </div>
        </aside>
    );
}
