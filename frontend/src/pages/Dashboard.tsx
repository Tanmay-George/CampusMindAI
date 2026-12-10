
import {
  Zap,
  TrendingUp,
  AlertTriangle,
  ClipboardList,
  Activity,
  ArrowUpRight,
  Sparkles,
  BrainCircuit,
} from "lucide-react";

const stats = [
  {
    title: "Energy Consumption",
    value: "12,450",
    unit: "kWh",
    icon: Zap,
    accent: "cyan",
    description: "Campus energy usage",
  },
  {
    title: "Predicted Consumption",
    value: "11,800",
    unit: "kWh",
    icon: TrendingUp,
    accent: "blue",
    description: "Predicted energy demand",
  },
  {
    title: "Active Anomalies",
    value: "04",
    unit: "detected",
    icon: AlertTriangle,
    accent: "amber",
    description: "Anomalies requiring attention",
  },
  {
    title: "Open Tickets",
    value: "08",
    unit: "tickets",
    icon: ClipboardList,
    accent: "purple",
    description: "Maintenance requests",
  },
];

export default function Dashboard() {
  return (
    <div className="dashboard-page">

      <section className="dashboard-hero">
        <div>
          <div className="eyebrow">
            CAMPUSMIND AI / INTELLIGENCE CENTER
          </div>

          <h1 className="dashboard-title">
            Campus Overview
          </h1>

          <p className="dashboard-subtitle">
            Monitor campus energy performance and operational intelligence.
          </p>
        </div>

        <div className="dashboard-data-label">
          <span className="sample-dot" />
          SAMPLE DATA
        </div>
      </section>

      <section className="dashboard-section">

        <div className="section-heading">
          <div>
            <p className="eyebrow">CAMPUS PERFORMANCE</p>
            <h2 className="heading-secondary">
              Energy at a glance
            </h2>
            <p className="section-description">
              A snapshot of campus energy and maintenance metrics.
            </p>
          </div>

          <div className="overview-label">
            <Activity size={16} />
            <span>OVERVIEW</span>
          </div>
        </div>

        <div className="stats-grid">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <article
                key={stat.title}
                className={`stat-card stat-${stat.accent}`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="stat-card-top">
                  <div className="stat-icon">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>

                  <ArrowUpRight
                    className="stat-arrow"
                    size={19}
                  />
                </div>

                <div className="stat-content">
                  <p className="stat-label">{stat.title}</p>

                  <div className="stat-number-row">
                    <h3 className="stat-value">{stat.value}</h3>
                    <span className="stat-unit">{stat.unit}</span>
                  </div>

                  <p className="stat-description">
                    {stat.description}
                  </p>
                </div>

                <div className="stat-bottom-line" />
              </article>
            );
          })}
        </div>
      </section>

      <section className="intelligence-panel">
        <div className="intelligence-decoration">
          <div className="intelligence-orbit orbit-one" />
          <div className="intelligence-orbit orbit-two" />
          <div className="intelligence-core">
            <BrainCircuit size={38} />
          </div>
          <div className="intelligence-pulse pulse-one" />
          <div className="intelligence-pulse pulse-two" />
        </div>

        <div className="intelligence-content">
          <p className="eyebrow intelligence-eyebrow">
            <Sparkles size={14} />
            CAMPUSMIND INTELLIGENCE
          </p>

          <h2>
            Your campus.
            <span> Under intelligent observation.</span>
          </h2>

          <p>
            Explore energy performance, investigate unusual
            consumption patterns and manage campus maintenance
            through one intelligent platform.
          </p>

          <div className="intelligence-tags">
            <span>ENERGY ANALYTICS</span>
            <span>ANOMALY DETECTION</span>
            <span>SMART MAINTENANCE</span>
          </div>
        </div>

        <div className="intelligence-glow" />
      </section>

      <p className="dashboard-footnote">
        The displayed figures are illustrative sample values,
        not verified live campus readings.
      </p>

    </div>
  );
}
