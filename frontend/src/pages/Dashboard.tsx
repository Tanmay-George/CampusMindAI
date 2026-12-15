import {
  Zap,
  TrendingUp,
  AlertTriangle,
  ClipboardList,
  Activity,
  Sparkles,
  BrainCircuit,
  ArrowUpRight,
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
  const [primaryMetric, ...supportingMetrics] = stats;
  const PrimaryIcon = primaryMetric.icon;

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="eyebrow">CAMPUSMIND AI / INTELLIGENCE CENTER</p>
          <h1 className="dashboard-title">
            Campus <em>Overview</em>
          </h1>
          <p className="dashboard-subtitle">
            Monitor campus energy performance and operational intelligence.
          </p>
        </div>

        <div className="dashboard-data-label">
          <span className="sample-dot" />
          SAMPLE DATA
        </div>
      </header>

      <section className="dashboard-section overview-performance" aria-labelledby="overview-performance-title">
        <div className="dashboard-section-heading">
          <div>
            <p className="eyebrow">CAMPUS PERFORMANCE</p>
            <h2 className="heading-secondary" id="overview-performance-title">
              Energy at a <em>glance</em>
            </h2>
            <p className="section-description">
              A snapshot of campus energy and maintenance metrics.
            </p>
          </div>

          <div className="overview-label">
            <Activity size={15} aria-hidden="true" />
            <span>COMMAND CENTRE</span>
          </div>
        </div>

        <div className="overview-command-layout">
          <article className="overview-lead-card">
            <div className="overview-lead-topline">
              <div className="overview-lead-label">
                <span className="overview-lead-icon">
                  <PrimaryIcon size={17} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span>{primaryMetric.title}</span>
              </div>
              <span className="overview-lead-status">CAMPUS TOTAL</span>
            </div>

            <div className="overview-lead-body">
              <div className="overview-lead-value">
                <h3>{primaryMetric.value}</h3>
                <span>{primaryMetric.unit}</span>
              </div>
              <p>{primaryMetric.description}</p>
            </div>

            <div className="overview-lead-art" aria-hidden="true">
              <span className="overview-orbit overview-orbit-outer" />
              <span className="overview-orbit overview-orbit-inner" />
              <span className="overview-energy-point" />
              <span className="overview-energy-point overview-energy-point-secondary" />
              <Zap size={24} strokeWidth={1.35} />
            </div>

            <div className="overview-lead-footer">
              <span>ENERGY PERFORMANCE</span>
              <span className="overview-footer-rule" />
              <span>Illustrative campus value</span>
            </div>
          </article>

          <div className="overview-supporting-metrics" aria-label="Supporting campus indicators">
            {supportingMetrics.map((stat, index) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.title}
                  className={`overview-support-card stat-${stat.accent}`}
                  style={{ animationDelay: `${(index + 1) * 75}ms` }}
                >
                  <div className="overview-support-icon">
                    <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <div className="overview-support-content">
                    <p>{stat.title}</p>
                    <div className="overview-support-value">
                      <h3>{stat.value}</h3>
                      <span>{stat.unit}</span>
                    </div>
                    <span className="overview-support-description">{stat.description}</span>
                  </div>
                  <ArrowUpRight className="overview-support-arrow" size={16} aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dashboard-section dashboard-intelligence-section" aria-labelledby="dashboard-intelligence-title">
        <div className="dashboard-intelligence-heading">
          <div>
            <p className="eyebrow">PLATFORM CAPABILITIES</p>
            <h2 className="heading-secondary" id="dashboard-intelligence-title">
              One campus. <em>Connected intelligence.</em>
            </h2>
          </div>
        </div>

        <div className="intelligence-panel">
          <div className="intelligence-decoration" aria-hidden="true">
            <div className="intelligence-orbit orbit-one" />
            <div className="intelligence-orbit orbit-two" />
            <div className="intelligence-core">
              <BrainCircuit size={36} strokeWidth={1.45} />
            </div>
            <div className="intelligence-pulse pulse-one" />
            <div className="intelligence-pulse pulse-two" />
          </div>

          <div className="intelligence-content">
            <p className="eyebrow intelligence-eyebrow">
              <Sparkles size={14} aria-hidden="true" />
              CAMPUSMIND INTELLIGENCE
            </p>

            <h2>
              Your campus.
              <span> Under intelligent observation.</span>
            </h2>

            <p>
              Explore energy performance, investigate unusual consumption patterns
              and manage campus maintenance through one intelligent platform.
            </p>

            <div className="intelligence-tags" aria-label="Platform capabilities">
              <span>ENERGY ANALYTICS</span>
              <span>ANOMALY DETECTION</span>
              <span>SMART MAINTENANCE</span>
            </div>
          </div>

          <div className="intelligence-glow" aria-hidden="true" />
        </div>
      </section>

      <p className="dashboard-footnote">
        The displayed figures are illustrative sample values, not verified live campus readings.
      </p>
    </div>
  );
}
