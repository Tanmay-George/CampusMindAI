import {
  Search,
  Bell,
  ChevronDown,
  Activity,
} from "lucide-react";

type HeaderProps = {
  activePage: string;
};

export default function Header({ activePage }: HeaderProps) {
  const pageTitle = activePage === "Overview" ? "Campus Overview" : activePage;

  return (
    <header className="top-header">
      <div className="header-heading">
        <p>
          CAMPUSMIND AI <span>/</span> WORKSPACE
        </p>
        <h2>{pageTitle}</h2>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Search campus..."
            aria-label="Search campus"
          />
          <kbd>⌘ K</kbd>
        </div>

        <div className="header-live-status">
          <span className="status-dot" />
          <Activity size={15} aria-hidden="true" />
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

        <button type="button" className="header-profile" aria-label="CampusMind AI profile">
          <span className="profile-avatar">CM</span>
          <ChevronDown size={15} />
        </button>
      </div>
    </header>
  );
}
