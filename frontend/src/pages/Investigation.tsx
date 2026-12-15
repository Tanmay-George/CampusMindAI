import { useState } from "react";
import {
  Brain,
  Search,
  Zap,
  AlertTriangle,
  Activity,
  Lightbulb,
  ArrowRight,
  Building2,
  Clock,
  Compass,
} from "lucide-react";
import "./Investigation.css";

type InvestigationRecord = {
  id: number;
  building: string;
  energyType: string;
  severity: string;
  actual: number;
  expected: number;
  date: string;
  cause: string;
  recommendation: string;
};

const investigationRecords: InvestigationRecord[] = [
  {
    id: 1,
    building: "Academic Block",
    energyType: "Electricity",
    severity: "High",
    actual: 420,
    expected: 280,
    date: "2026-12-10 09:00",
    cause:
      "The sample record shows electricity consumption substantially above its expected baseline. Possible areas to examine include equipment schedules, HVAC demand and occupancy.",
    recommendation:
      "Review equipment operating schedules, inspect HVAC usage and compare the building's meter readings with historical patterns.",
  },
  {
    id: 2,
    building: "Library",
    energyType: "Cooling",
    severity: "Medium",
    actual: 310,
    expected: 220,
    date: "2026-12-10 08:00",
    cause:
      "Cooling consumption is above the illustrative baseline. Possible factors include higher occupancy, cooling schedules or environmental conditions.",
    recommendation:
      "Review occupancy patterns, cooling schedules and temperature settings.",
  },
  {
    id: 3,
    building: "Administration Block",
    energyType: "Heating",
    severity: "High",
    actual: 190,
    expected: 120,
    date: "2026-12-09 16:00",
    cause:
      "Heating consumption exceeds the sample baseline. Equipment schedules and heating demand should be checked.",
    recommendation:
      "Compare heating schedules against building occupancy and inspect the relevant equipment.",
  },
  {
    id: 4,
    building: "Student Residence",
    energyType: "Hot Water",
    severity: "Low",
    actual: 85,
    expected: 70,
    date: "2026-12-09 11:00",
    cause:
      "Hot water consumption is slightly above the illustrative baseline.",
    recommendation:
      "Review hot water usage patterns and compare consumption with previous days.",
  },
];

function Investigation() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const filteredRecords = investigationRecords.filter((record) =>
    record.building.toLowerCase().includes(search.toLowerCase()) ||
    record.energyType.toLowerCase().includes(search.toLowerCase())
  );

  const selectedRecord =
    investigationRecords.find((record) => record.id === selectedId) ?? null;

  return (
    <div className="investigation-page">
      <header className="investigation-header">
        <div>
          <p className="investigation-eyebrow">CAMPUSMIND AI / ANALYSIS WORKSPACE</p>
          <h1>
            AI <em>Investigation</em>
          </h1>
          <p>
            Follow an unusual energy record from observed use to possible causes
            and practical next steps.
          </p>
        </div>

        <div className="investigation-ai-status">
          <span className="investigation-status-mark"><Brain size={15} aria-hidden="true" /></span>
          Investigation workspace
        </div>
      </header>

      <div className="investigation-demo-notice" role="note">
        <Activity size={15} aria-hidden="true" />
        <span>
          DEMO MODE — These are illustrative records and rule-based explanations,
          not live AI-generated investigations.
        </span>
      </div>

      <section className="investigation-overview" aria-label="Investigation summary">
        <article className="investigation-overview-card">
          <span className="investigation-icon"><AlertTriangle size={17} aria-hidden="true" /></span>
          <div>
            <span>Available records</span>
            <h2>{investigationRecords.length}</h2>
          </div>
        </article>
        <article className="investigation-overview-card">
          <span className="investigation-icon"><Activity size={17} aria-hidden="true" /></span>
          <div>
            <span>High severity</span>
            <h2>{investigationRecords.filter((record) => record.severity === "High").length}</h2>
          </div>
        </article>
        <article className="investigation-overview-card">
          <span className="investigation-icon"><Lightbulb size={17} aria-hidden="true" /></span>
          <div>
            <span>Recommendations</span>
            <h2>{investigationRecords.length}</h2>
          </div>
        </article>
      </section>

      <section className="investigation-workspace" aria-label="Investigation workspace">
        <aside className="investigation-records" aria-labelledby="investigation-records-title">
          <div className="investigation-section-heading">
            <div>
              <p className="investigation-eyebrow">RECORD INDEX</p>
              <h2 id="investigation-records-title">Investigations</h2>
              <p>Select a record to examine its details.</p>
            </div>
            <span className="investigation-record-count">{filteredRecords.length}</span>
          </div>

          <label className="investigation-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search building or energy type..."
              aria-label="Search investigation records"
            />
          </label>

          <div className="investigation-record-list">
            {filteredRecords.map((record) => (
              <button
                key={record.id}
                type="button"
                className={`investigation-record ${selectedId === record.id ? "selected" : ""}`}
                onClick={() => setSelectedId(record.id)}
                aria-pressed={selectedId === record.id}
              >
                <div className="investigation-record-top">
                  <span className="investigation-record-building">
                    <Building2 size={14} aria-hidden="true" />
                    {record.building}
                  </span>
                  <span className={`investigation-severity ${record.severity.toLowerCase()}`}>
                    <span />
                    {record.severity}
                  </span>
                </div>

                <div className="investigation-record-bottom">
                  <span>{record.energyType}</span>
                  <span><Clock size={12} aria-hidden="true" />{record.date}</span>
                </div>

                <div className="investigation-record-action">
                  <span>Examine record {String(record.id).padStart(2, "0")}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </div>
              </button>
            ))}

            {filteredRecords.length === 0 && (
              <p className="investigation-empty" role="status">
                No matching records found.
              </p>
            )}
          </div>
        </aside>

        <section className="investigation-details" aria-live="polite">
          {!selectedRecord ? (
            <div className="investigation-placeholder">
              <div className="investigation-placeholder-icon">
                <Compass size={24} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <p className="investigation-eyebrow">ANALYTICAL BRIEFING</p>
              <h2>Choose a record to begin.</h2>
              <p>
                Select an anomaly in the record index to review its consumption
                comparison, possible causes and recommended actions.
              </p>
              <span className="investigation-placeholder-rule" />
            </div>
          ) : (
            <article className="investigation-detail-content" key={selectedRecord.id}>
              <div className="investigation-detail-header">
                <div>
                  <p className="investigation-eyebrow">SELECTED INVESTIGATION / {String(selectedRecord.id).padStart(2, "0")}</p>
                  <h2>{selectedRecord.building}</h2>
                  <p className="investigation-detail-subtitle">{selectedRecord.energyType} consumption · {selectedRecord.date}</p>
                </div>
                <span className={`investigation-severity ${selectedRecord.severity.toLowerCase()}`}>
                  <span />
                  {selectedRecord.severity} severity
                </span>
              </div>

              <section className="investigation-comparison" aria-label="Consumption comparison">
                <div className="investigation-comparison-item">
                  <span>Actual consumption</span>
                  <h3>{selectedRecord.actual}<small>kWh</small></h3>
                </div>
                <div className="investigation-comparison-divider" aria-hidden="true" />
                <div className="investigation-comparison-item">
                  <span>Expected consumption</span>
                  <h3>{selectedRecord.expected}<small>kWh</small></h3>
                </div>
                <div className="investigation-comparison-difference">
                  <span>Difference</span>
                  <strong>+{selectedRecord.actual - selectedRecord.expected}<small>kWh</small></strong>
                </div>
              </section>

              <div className="investigation-analysis-grid">
                <section className="investigation-analysis-card">
                  <div className="investigation-analysis-heading">
                    <span className="investigation-analysis-icon"><Brain size={16} aria-hidden="true" /></span>
                    <div>
                      <p className="investigation-eyebrow">INTERPRETATION</p>
                      <h3>Investigation summary</h3>
                    </div>
                  </div>
                  <p>{selectedRecord.cause}</p>
                </section>

                <section className="investigation-analysis-card recommendation">
                  <div className="investigation-analysis-heading">
                    <span className="investigation-analysis-icon"><Lightbulb size={16} aria-hidden="true" /></span>
                    <div>
                      <p className="investigation-eyebrow">NEXT STEPS</p>
                      <h3>Recommended actions</h3>
                    </div>
                  </div>
                  <p>{selectedRecord.recommendation}</p>
                </section>
              </div>

              <div className="investigation-context">
                <Zap size={14} aria-hidden="true" />
                <span>Based on the illustrative record dated {selectedRecord.date}.</span>
              </div>
            </article>
          )}
        </section>
      </section>
    </div>
  );
}

export default Investigation;
