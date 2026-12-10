
import { useState } from "react";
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
  const [selectedAnomaly, setSelectedAnomaly] =
    useState<Anomaly | null>(null);

  const filteredAnomalies = anomalyData.filter((anomaly) => {
    const matchesSearch =
      anomaly.building.toLowerCase().includes(search.toLowerCase()) ||
      anomaly.energyType.toLowerCase().includes(search.toLowerCase());

    const matchesSeverity =
      severity === "All" || anomaly.severity === severity;

    return matchesSearch && matchesSeverity;
  });

  const highCount = anomalyData.filter(
    (item) => item.severity === "High"
  ).length;

  const mediumCount = anomalyData.filter(
    (item) => item.severity === "Medium"
  ).length;

  const lowCount = anomalyData.filter(
    (item) => item.severity === "Low"
  ).length;

  const getEnergyIcon = (type: string) => {
    switch (type) {
      case "Electricity":
        return <Zap size={18} />;
      case "Cooling":
        return <Snowflake size={18} />;
      case "Heating":
        return <Flame size={18} />;
      default:
        return <Droplets size={18} />;
    }
  };

  return (
    <div className="anomalies-page">
      <div className="anomalies-heading">
        <div>
          <span className="anomalies-eyebrow">
            ENERGY INTELLIGENCE
          </span>
          <h1>Anomaly Detection</h1>
          <p>
            Identify unusual energy consumption and investigate
            potential inefficiencies across campus.
          </p>
        </div>

        <div className="anomaly-live-status">
          <span />
          Monitoring Overview
        </div>
      </div>

      <div className="anomaly-demo-notice">
        DEMO DATA — These sample records are for interface development.
        They are not live backend detections.
      </div>

      <div className="anomaly-stats">
        <div className="anomaly-stat-card">
          <div className="anomaly-stat-icon total">
            <Activity />
          </div>
          <div>
            <span>Total Anomalies</span>
            <h2>{anomalyData.length}</h2>
            <small>Sample records</small>
          </div>
        </div>

        <div className="anomaly-stat-card">
          <div className="anomaly-stat-icon high">
            <AlertTriangle />
          </div>
          <div>
            <span>High Severity</span>
            <h2>{highCount}</h2>
            <small>Requires attention</small>
          </div>
        </div>

        <div className="anomaly-stat-card">
          <div className="anomaly-stat-icon medium">
            <TrendingUp />
          </div>
          <div>
            <span>Medium Severity</span>
            <h2>{mediumCount}</h2>
            <small>Needs investigation</small>
          </div>
        </div>

        <div className="anomaly-stat-card">
          <div className="anomaly-stat-icon low">
            <TrendingDown />
          </div>
          <div>
            <span>Low Severity</span>
            <h2>{lowCount}</h2>
            <small>Minor deviations</small>
          </div>
        </div>
      </div>

      <div className="anomaly-toolbar">
        <div className="anomaly-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search building or energy type..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="anomaly-filter">
          <Filter size={17} />
          <select
            value={severity}
            onChange={(event) => setSeverity(event.target.value)}
          >
            <option value="All">All Severities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      <div className="anomaly-table-card">
        <div className="anomaly-table-heading">
          <div>
            <h2>Detected Anomalies</h2>
            <p>Review unusual energy consumption records.</p>
          </div>
          <span>{filteredAnomalies.length} records</span>
        </div>

        <div className="anomaly-table-wrapper">
          <table className="anomaly-table">
            <thead>
              <tr>
                <th>Building</th>
                <th>Energy Type</th>
                <th>Date & Time</th>
                <th>Actual</th>
                <th>Expected</th>
                <th>Severity</th>
                <th>Action</th>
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
                      {getEnergyIcon(anomaly.energyType)}
                      {anomaly.energyType}
                    </span>
                  </td>
                  <td>
                    <span className="anomaly-date">
                      <Clock size={14} />
                      {anomaly.date}
                    </span>
                  </td>
                  <td>
                    <strong>{anomaly.actual}</strong>
                  </td>
                  <td>{anomaly.expected}</td>
                  <td>
                    <span
                      className={`severity-badge ${anomaly.severity.toLowerCase()}`}
                    >
                      {anomaly.severity}
                    </span>
                  </td>
                  <td>
                    <button
                      className="anomaly-view-button"
                      onClick={() => setSelectedAnomaly(anomaly)}
                    >
                      Investigate
                    </button>
                  </td>
                </tr>
              ))}

              {filteredAnomalies.length === 0 && (
                <tr>
                  <td colSpan={7} className="anomaly-empty">
                    No matching anomalies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedAnomaly && (
        <div
          className="anomaly-modal-overlay"
          onClick={() => setSelectedAnomaly(null)}
        >
          <div
            className="anomaly-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="anomaly-modal-close"
              onClick={() => setSelectedAnomaly(null)}
            >
              ×
            </button>

            <span className="anomalies-eyebrow">
              ANOMALY DETAILS
            </span>

            <h2>{selectedAnomaly.building}</h2>
            <p>{selectedAnomaly.description}</p>

            <div className="anomaly-detail-row">
              <span>Energy Type</span>
              <strong>{selectedAnomaly.energyType}</strong>
            </div>

            <div className="anomaly-detail-row">
              <span>Actual Consumption</span>
              <strong>{selectedAnomaly.actual}</strong>
            </div>

            <div className="anomaly-detail-row">
              <span>Expected Consumption</span>
              <strong>{selectedAnomaly.expected}</strong>
            </div>

            <div className="anomaly-detail-row">
              <span>Severity</span>
              <strong>{selectedAnomaly.severity}</strong>
            </div>

            <div className="anomaly-detail-row">
              <span>Date & Time</span>
              <strong>{selectedAnomaly.date}</strong>
            </div>

            <button
              className="anomaly-modal-action"
              onClick={() => setSelectedAnomaly(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Anomalies;
