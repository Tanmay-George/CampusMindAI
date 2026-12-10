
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
      <div className="investigation-header">
        <div>
          <span className="investigation-eyebrow">
            CAMPUS INTELLIGENCE
          </span>
          <h1>AI Investigation</h1>
          <p>
            Explore unusual energy patterns, understand possible causes
            and identify appropriate next steps.
          </p>
        </div>

        <div className="investigation-ai-status">
          <Brain size={18} />
          Investigation Workspace
        </div>
      </div>

      <div className="investigation-demo-notice">
        DEMO MODE — These are illustrative records and rule-based
        explanations, not live AI-generated investigations.
      </div>

      <div className="investigation-overview">
        <div className="investigation-overview-card">
          <div className="investigation-icon">
            <AlertTriangle />
          </div>
          <div>
            <span>Available Records</span>
            <h2>{investigationRecords.length}</h2>
          </div>
        </div>

        <div className="investigation-overview-card">
          <div className="investigation-icon">
            <Activity />
          </div>
          <div>
            <span>High Severity</span>
            <h2>
              {investigationRecords.filter(
                (record) => record.severity === "High"
              ).length}
            </h2>
          </div>
        </div>

        <div className="investigation-overview-card">
          <div className="investigation-icon">
            <Lightbulb />
          </div>
          <div>
            <span>Recommendations</span>
            <h2>{investigationRecords.length}</h2>
          </div>
        </div>
      </div>

      <div className="investigation-workspace">
        <section className="investigation-records">
          <div className="investigation-section-heading">
            <div>
              <h2>Investigation Records</h2>
              <p>Select a record to examine its details.</p>
            </div>
          </div>

          <div className="investigation-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search building or energy type..."
            />
          </div>

          <div className="investigation-record-list">
            {filteredRecords.map((record) => (
              <button
                key={record.id}
                className={`investigation-record ${
                  selectedId === record.id ? "selected" : ""
                }`}
                onClick={() => setSelectedId(record.id)}
              >
                <div className="investigation-record-top">
                  <span className="investigation-record-building">
                    <Building2 size={16} />
                    {record.building}
                  </span>
                  <span
                    className={`investigation-severity ${record.severity.toLowerCase()}`}
                  >
                    {record.severity}
                  </span>
                </div>

                <div className="investigation-record-bottom">
                  <span>{record.energyType}</span>
                  <span>
                    <Clock size={13} />
                    {record.date}
                  </span>
                </div>

                <div className="investigation-record-action">
                  Examine record <ArrowRight size={14} />
                </div>
              </button>
            ))}

            {filteredRecords.length === 0 && (
              <p className="investigation-empty">
                No matching records found.
              </p>
            )}
          </div>
        </section>

        <section className="investigation-details">
          {!selectedRecord ? (
            <div className="investigation-placeholder">
              <div className="investigation-placeholder-icon">
                <Brain size={35} />
              </div>
              <h2>Investigation Workspace</h2>
              <p>
                Select an anomaly record on the left to view its
                consumption comparison, possible causes and recommended
                actions.
              </p>
            </div>
          ) : (
            <>
              <div className="investigation-section-heading">
                <div>
                  <span className="investigation-eyebrow">
                    SELECTED INVESTIGATION
                  </span>
                  <h2>{selectedRecord.building}</h2>
                  <p>{selectedRecord.energyType} consumption</p>
                </div>
                <span
                  className={`investigation-severity ${selectedRecord.severity.toLowerCase()}`}
                >
                  {selectedRecord.severity}
                </span>
              </div>

              <div className="investigation-comparison">
                <div>
                  <span>Actual Consumption</span>
                  <h2>{selectedRecord.actual}</h2>
                </div>
                <div>
                  <span>Expected Consumption</span>
                  <h2>{selectedRecord.expected}</h2>
                </div>
                <div>
                  <span>Difference</span>
                  <h2 className="investigation-difference">
                    +{selectedRecord.actual - selectedRecord.expected}
                  </h2>
                </div>
              </div>

              <div className="investigation-analysis-card">
                <div className="investigation-analysis-heading">
                  <Brain size={19} />
                  <h3>Investigation Summary</h3>
                </div>
                <p>{selectedRecord.cause}</p>
              </div>

              <div className="investigation-analysis-card recommendation">
                <div className="investigation-analysis-heading">
                  <Lightbulb size={19} />
                  <h3>Recommended Actions</h3>
                </div>
                <p>{selectedRecord.recommendation}</p>
              </div>

              <div className="investigation-context">
                <Zap size={17} />
                <span>
                  Investigation based on the illustrative record dated{" "}
                  {selectedRecord.date}.
                </span>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Investigation;
