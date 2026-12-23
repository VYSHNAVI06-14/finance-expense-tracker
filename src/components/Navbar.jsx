import React from "react";
import { Menu, Search, Sun, Moon, Bell, ChevronDown } from "lucide-react";
import { initialsOf } from "../utils/finance.js";

export default function Navbar({ theme, onToggleTheme, onMenu, search, onSearch, userName }) {
  return (
    <header className="navbar">
      <button className="icon-btn hamburger-btn" onClick={onMenu} aria-label="Open menu">
        <Menu size={19} strokeWidth={1.8} />
      </button>

      <div className="search-wrap">
        <Search size={16} strokeWidth={1.8} />
        <input
          className="search-input"
          placeholder="Search transactions..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      <div className="navbar-spacer" />

      <div className="navbar-right">
        <button className="icon-btn" onClick={onToggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun size={18} strokeWidth={1.8} /> : <Moon size={18} strokeWidth={1.8} />}
        </button>
        <button className="icon-btn" aria-label="Notifications">
          <Bell size={18} strokeWidth={1.8} />
          <span className="notif-dot" />
        </button>
        <div className="navbar-divider" />
        <div className="navbar-user">
          <div className="avatar">{initialsOf(userName)}</div>
          <div className="navbar-user-meta">
            <div className="name">{userName}</div>
            <div className="role">Personal account</div>
          </div>
          <ChevronDown size={15} strokeWidth={1.8} />
        </div>
      </div>
    </header>
  );
}
