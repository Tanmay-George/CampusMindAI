import { useState } from "react";
import AnimatedModal from "../components/AnimatedModal";
import {
  AlertTriangle,
  Zap,
  Snowflake,
  Flame,
  Droplets,
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Clock,
  Activity,
  X,
  ArrowUpRight,
} from "lucide-react";
import "./Anomalies.css";

type Anomaly = {
  id: number;
  building: string;
  energyType: string;
  date: string;
  actual: number;
  expected: number;
  severity: "High" | "Medium" | "Low";
  description: string;
};

const anomalyData: Anomaly[] = [
  {
    id: 1,
    building: "Academic Block",
    energyType: "Electricity",
    date: "2026-12-10 09:00",
    actual: 420,
    expected: 280,
    severity: "High",
    description: "Electricity consumption significantly exceeded expected usage.",
  },
  {
    id: 2,
    building: "Library",
    energyType: "Cooling",
    date: "2026-12-10 08:00",
    actual: 310,
    expected: 220,
    severity: "Medium",
    description: "Cooling demand was higher than the expected baseline.",
  },
  {
    id: 3,
    building: "Administration Block",
    energyType: "Heating",
    date: "2026-12-09 16:00",
    actual: 190,
    expected: 120,
    severity: "High",
    description: "Unexpected increase in heating consumption.",
  },
  {
    id: 4,
    building: "Student Residence",
    energyType: "Hot Water",
    date: "2026-12-09 11:00",
    actual: 85,
    expected: 70,
    severity: "Low",
    description: "Hot water consumption was slightly above normal.",
  },
];

function Anomalies() {
  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("All");
  const [selectedAnomaly, setSelectedAnomaly] = useState<Anomaly | null>(null);

  const filteredAnomalies = anomalyData.filter((anomaly) => {
    const matchesSearch =
      anomaly.building.toLowerCase().includes(search.toLowerCase()) ||
      anomaly.energyType.toLowerCase().includes(search.toLowerCase());
    const matchesSeverity = severity === "All" || anomaly.severity === severity;
    return matchesSearch && matchesSeverity;
  });

  const highCount = anomalyData.filter((item) => item.severity === "High").length;
  const mediumCount = anomalyData.filter((item) => item.severity === "Medium").length;
  const lowCount = anomalyData.filter((item) => item.severity === "Low").length;

  const getEnergyIcon = (type: string) => {
    switch (type) {
      case "Electricity":
        return <Zap size={16} aria-hidden="true" />;
      case "Cooling":
        return <Snowflake size={16} aria-hidden="true" />;
      case "Heating":
        return <Flame size={16} aria-hidden="true" />;
      default:
        return <Droplets size={16} aria-hidden="true" />;
    }
  };

  return (
    <div className="anomalies-page">
      <header className="anomalies-heading">
        <div>
          <p className="anomalies-eyebrow">CAMPUSMIND AI / ENERGY QUALITY</p>
          <h1>
            Anomaly <em>Detection</em>
          </h1>
          <p>
            Review unusual consumption and focus attention where campus energy
            patterns need a closer look.
          </p>
        </div>

        <div className="anomaly-live-status">
          <span />
          Monitoring overview
        </div>
      </header>

      <div className="anomaly-demo-notice" role="note">
        <Activity size={15} aria-hidden="true" />
        <span>
          DEMO DATA — These sample records are for interface development. They are
          not live backend detections.
        </span>
      </div>

      <section className="anomaly-stats" aria-label="Anomaly severity summary">
        <article className="anomaly-stat-card anomaly-stat-total">
          <div className="anomaly-stat-icon total"><Activity size={18} aria-hidden="true" /></div>
          <div className="anomaly-stat-copy">
            <span>Total anomalies</span>
            <h2>{anomalyData.length}</h2>
            <small>Sample records</small>
          </div>
        </article>

        <article className="anomaly-stat-card anomaly-stat-high">
          <div className="anomaly-stat-icon high"><AlertTriangle size={18} aria-hidden="true" /></div>
          <div className="anomaly-stat-copy">
            <span>High severity</span>
            <h2>{highCount}</h2>
            <small>Requires attention</small>
          </div>
        </article>

        <article className="anomaly-stat-card anomaly-stat-medium">
          <div className="anomaly-stat-icon medium"><TrendingUp size={18} aria-hidden="true" /></div>
          <div className="anomaly-stat-copy">
            <span>Medium severity</span>
            <h2>{mediumCount}</h2>
            <small>Needs investigation</small>
          </div>
        </article>

        <article className="anomaly-stat-card anomaly-stat-low">
          <div className="anomaly-stat-icon low"><TrendingDown size={18} aria-hidden="true" /></div>
          <div className="anomaly-stat-copy">
            <span>Low severity</span>
            <h2>{lowCount}</h2>
            <small>Minor deviations</small>
          </div>
        </article>
      </section>

      <section className="anomaly-records-section" aria-labelledby="anomaly-records-title">
        <div className="anomaly-records-intro">
          <div>
            <p className="anomalies-eyebrow">REVIEW QUEUE</p>
            <h2 id="anomaly-records-title">Detected <em>anomalies</em></h2>
            <p>Search records or narrow the queue by severity.</p>
          </div>

          <div className="anomaly-result-count">
            <span>{filteredAnomalies.length}</span>
            <small>of {anomalyData.length} records</small>
          </div>
        </div>

        <div className="anomaly-toolbar">
          <label className="anomaly-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search building or energy type..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search anomalies by building or energy type"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear anomaly search">
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </label>

          <label className="anomaly-filter">
            <Filter size={15} aria-hidden="true" />
            <span>Severity</span>
            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
              aria-label="Filter anomalies by severity"
            >
              <option value="All">All severities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>
        </div>

        <div className="anomaly-table-card">
          <div className="anomaly-table-heading">
            <div>
              <h3>Record log</h3>
              <p>Actual and expected usage at the time of detection.</p>
            </div>
            <span className="anomaly-table-period">DEMO RECORDS</span>
          </div>

          <div className="anomaly-table-wrapper">
            <table className="anomaly-table">
              <thead>
                <tr>
                  <th>Building / system</th>
                  <th>Observed</th>
                  <th>Date &amp; time</th>
                  <th>Actual</th>
                  <th>Expected</th>
                  <th>Severity</th>
                  <th><span className="visually-hidden">Action</span></th>
                </tr>
              </thead>
              <tbody>
                {filteredAnomalies.map((anomaly) => (
                  <tr key={anomaly.id}>
                    <td>
                      <strong>{anomaly.building}</strong>
                    </td>
                    <td>
                      <span className="anomaly-energy">
                        <span className="anomaly-energy-icon">{getEnergyIcon(anomaly.energyType)}</span>
                        {anomaly.energyType}
                      </span>
                    </td>
                    <td>
                      <span className="anomaly-date">
                        <Clock size={13} aria-hidden="true" />
                        {anomaly.date}
                      </span>
                    </td>
                    <td><strong className="anomaly-actual-value">{anomaly.actual}</strong><small className="anomaly-unit">kWh</small></td>
                    <td><span className="anomaly-expected-value">{anomaly.expected}</span><small className="anomaly-unit">kWh</small></td>
                    <td>
                      <span className={`severity-badge ${anomaly.severity.toLowerCase()}`}>
                        <span />
                        {anomaly.severity}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="anomaly-view-button"
                        onClick={() => setSelectedAnomaly(anomaly)}
                        aria-label={`Investigate ${anomaly.building} ${anomaly.energyType} anomaly`}
                      >
                        <span>Review</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredAnomalies.length === 0 && (
                  <tr>
                    <td colSpan={7} className="anomaly-empty">
                      <Search size={19} aria-hidden="true" />
                      <strong>No matching anomalies</strong>
                      <span>Adjust the search or severity filter to see records.</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <AnimatedModal
        open={selectedAnomaly !== null}
        onClose={() => setSelectedAnomaly(null)}
        ariaLabelledBy="anomaly-modal-title"
        overlayClassName="anomaly-modal-overlay"
      >
        {selectedAnomaly && (
          <section className="anomaly-modal">
            <div className="anomaly-modal-heading">
              <div>
                <p className="anomalies-eyebrow">ANOMALY DETAILS / RECORD {selectedAnomaly.id}</p>
                <h2 id="anomaly-modal-title">{selectedAnomaly.building}</h2>
              </div>
              <button
                type="button"
                className="anomaly-modal-close"
                onClick={() => setSelectedAnomaly(null)}
                aria-label="Close anomaly details"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="anomaly-modal-summary">
              <span className="anomaly-modal-energy">
                {getEnergyIcon(selectedAnomaly.energyType)}
                {selectedAnomaly.energyType}
              </span>
              <span className={`severity-badge ${selectedAnomaly.severity.toLowerCase()}`}>
                <span />
                {selectedAnomaly.severity} severity
              </span>
            </div>

            <p className="anomaly-modal-description">{selectedAnomaly.description}</p>

            <div className="anomaly-modal-measures">
              <div>
                <span>Actual consumption</span>
                <strong>{selectedAnomaly.actual}<small>kWh</small></strong>
              </div>
              <div>
                <span>Expected consumption</span>
                <strong>{selectedAnomaly.expected}<small>kWh</small></strong>
              </div>
            </div>

            <div className="anomaly-detail-row">
              <span>Date &amp; time</span>
              <strong>{selectedAnomaly.date}</strong>
            </div>

            <button
              type="button"
              className="anomaly-modal-action"
              onClick={() => setSelectedAnomaly(null)}
            >
              Close details
            </button>
          </section>
        )}
      </AnimatedModal>
    </div>
  );
}

export default Anomalies;
