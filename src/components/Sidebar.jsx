import React from "react";
import { Home, List, PlusCircle, Target, BarChart2, Settings, LogOut } from "lucide-react";
import { navItems } from "../data/constants.js";
import { initialsOf } from "../utils/finance.js";

const ICONS = { Home, List, PlusCircle, Target, BarChart2, Settings };

export default function Sidebar({ open, activePage, onNavigate, onClose, userName, onSignOut }) {
  return (
    <>
      <aside className={"sidebar" + (open ? " open" : "")}>
        <div className="sidebar-brand">
          <div className="brand-mark">L</div>
          <span className="brand-name">Ledger</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">MENU</div>
          {navItems.map((item) => {
            const IconComp = ICONS[item.icon];
            const isActive = item.key === activePage;
            return (
              <button
                key={item.key}
                className={"nav-item" + (isActive ? " active" : "")}
                aria-current={isActive ? "page" : undefined}
                onClick={() => onNavigate(item.key)}
              >
                <IconComp size={17} strokeWidth={1.8} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="avatar">{initialsOf(userName)}</div>
            <div>
              <div className="sidebar-user-name">{userName}</div>
              <div className="sidebar-user-role">Personal account</div>
            </div>
          </div>
          <button className="nav-item" onClick={onSignOut} style={{ marginTop: 6 }}>
            <LogOut size={17} strokeWidth={1.8} />
            Sign out
          </button>
        </div>
      </aside>
      <div className={"sidebar-overlay" + (open ? " show" : "")} onClick={onClose} />
    </>
  );
}
