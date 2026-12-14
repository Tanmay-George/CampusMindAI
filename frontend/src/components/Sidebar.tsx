
import { motion, useReducedMotion } from "framer-motion";
import { motionTransitions } from "../motion";
import {
  LayoutDashboard,
  Building2,
  ChartLine,
  AlertTriangle,
  ClipboardList,
  Brain,
  Zap,
  ChevronRight,
} from "lucide-react";

const menu = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Buildings", icon: Building2 },
  { name: "Analytics", icon: ChartLine },
  { name: "Anomalies", icon: AlertTriangle },
  { name: "AI Investigation", icon: Brain },
  { name: "Maintenance", icon: ClipboardList },
];

type SidebarProps = {
  activePage: string;
  onNavigate: (page: string) => void;
};

export default function Sidebar({
  activePage,
  onNavigate,
}: SidebarProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <Zap size={23} fill="currentColor" />
        </div>

        <div>
          <h1>
            CampusMind<span>AI</span>
          </h1>
          <p>ENERGY INTELLIGENCE</p>
        </div>
      </div>

      <div className="sidebar-divider" />

      <p className="sidebar-section-label">WORKSPACE</p>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {menu.map((item, index) => {
          const Icon = item.icon;
          const active = activePage === item.name;

          return (
            <button
              key={item.name}
              type="button"
              className={`sidebar-link ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.name)}
              aria-label={item.name}
              aria-current={active ? "page" : undefined}
              style={{ animationDelay: `${index * 70}ms` }}
            >
              {active && (
                <motion.span
                  layoutId="campusmind-sidebar-active-highlight"
                  className="sidebar-active-highlight"
                  transition={
                    prefersReducedMotion
                      ? motionTransitions.reduced
                      : motionTransitions.sidebarHighlight
                  }
                  aria-hidden="true"
                />
              )}

              <Icon size={17} strokeWidth={1.8} />
              <span className="sidebar-link-label">{item.name}</span>

              {active && (
                <ChevronRight
                  size={16}
                  className="sidebar-chevron"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-system-card">
          <div className="system-card-top">
            <span className="status-dot" />
            <span>SYSTEM STATUS</span>
          </div>

          <p>Campus monitoring active</p>

          <div className="system-progress">
            <span />
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="footer-avatar">CM</div>

          <div>
            <strong>CampusMind AI</strong>
            <p>Intelligence Platform</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
