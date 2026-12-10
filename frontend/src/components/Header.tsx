
import {
  Search,
  Bell,
  ChevronDown,
  Activity,
} from "lucide-react";

export default function Header() {
  return (
    <header className="top-header">
      <div className="header-heading">
        <p>WORKSPACE <span>/</span> CAMPUS INTELLIGENCE</p>
        <h2>Campus Overview</h2>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={16} />
          <input
            type="search"
            placeholder="Search campus..."
            aria-label="Search campus"
          />
          <kbd>⌘ K</kbd>
        </div>

        <div className="header-live-status">
          <span className="status-dot" />
          <Activity size={15} />
          <span>System online</span>
        </div>

        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button type="button" className="header-profile">
          <span className="profile-avatar">CM</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}
