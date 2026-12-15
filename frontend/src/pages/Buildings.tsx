import { useMemo, useState } from "react";
import AnimatedModal from "../components/AnimatedModal";
import {
  Building2,
  Search,
  Zap,
  Snowflake,
  Flame,
  Droplets,
  ArrowUpRight,
  Activity,
  X,
} from "lucide-react";

type Building = {
  id: number;
  name: string;
  category: string;
  electricity: number;
  cooling: number;
  heating: number;
  hotWater: number;
  status: "Operational" | "Attention";
};

const buildings: Building[] = [
  {
    id: 1,
    name: "Academic Block",
    category: "Education",
    electricity: 3240,
    cooling: 1420,
    heating: 680,
    hotWater: 320,
    status: "Operational",
  },
  {
    id: 2,
    name: "Administration Block",
    category: "Administration",
    electricity: 2180,
    cooling: 940,
    heating: 520,
    hotWater: 210,
    status: "Operational",
  },
  {
    id: 3,
    name: "Library",
    category: "Academic",
    electricity: 1860,
    cooling: 780,
    heating: 360,
    hotWater: 180,
    status: "Attention",
  },
  {
    id: 4,
    name: "Student Residence",
    category: "Residential",
    electricity: 2890,
    cooling: 1160,
    heating: 740,
    hotWater: 920,
    status: "Operational",
  },
  {
    id: 5,
    name: "Research Centre",
    category: "Research",
    electricity: 2460,
    cooling: 1280,
    heating: 490,
    hotWater: 260,
    status: "Operational",
  },
  {
    id: 6,
    name: "Sports Complex",
    category: "Recreation",
    electricity: 1540,
    cooling: 620,
    heating: 280,
    hotWater: 410,
    status: "Attention",
  },
];

const formatEnergy = (value: number) =>
  value.toLocaleString("en-IN");

export default function Buildings() {
  const [search, setSearch] = useState("");
  const [selectedBuilding, setSelectedBuilding] =
    useState<Building | null>(null);

  const filteredBuildings = useMemo(
    () =>
      buildings.filter((building) =>
        building.name.toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );

  const totalEnergy = buildings.reduce(
    (total, building) =>
      total +
      building.electricity +
      building.cooling +
      building.heating +
      building.hotWater,
    0
  );

  return (
    <div className="dashboard-page buildings-page">
      <header className="dashboard-hero buildings-hero">
        <div className="dashboard-hero-copy">
          <p className="eyebrow">CAMPUSMIND AI / INFRASTRUCTURE</p>
          <h1 className="dashboard-title">
            Campus <em>Buildings</em>
          </h1>
          <p className="dashboard-subtitle">
            Explore the buildings, systems and energy use that shape your campus.
          </p>
        </div>

        <div className="dashboard-data-label">
          <span className="sample-dot" />
          DEMO DATA
        </div>
      </header>

      <section className="building-snapshot" aria-label="Campus building summary">
        <article className="building-total-panel">
          <div className="building-total-heading">
            <p className="eyebrow">CAMPUS ENERGY</p>
            <span className="building-total-tag">COMBINED DEMO USE</span>
          </div>

          <div className="building-total-main">
            <span className="building-total-icon">
              <Zap size={19} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p>Total energy</p>
              <h2>
                {formatEnergy(totalEnergy)} <small>kWh</small>
              </h2>
              <span>Across campus buildings</span>
            </div>
          </div>

          <div className="building-total-baseline">
            <span />
            <span>Building energy summary</span>
          </div>
          <div className="building-total-ornament" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
        </article>

        <div className="building-snapshot-side">
          <article className="building-summary-card">
            <span className="building-summary-icon">
              <Building2 size={17} aria-hidden="true" />
            </span>
            <div>
              <p>Total buildings</p>
              <h3>{buildings.length}</h3>
              <span>Campus infrastructure</span>
            </div>
          </article>

          <article className="building-summary-card building-summary-attention">
            <span className="building-summary-icon">
              <Activity size={17} aria-hidden="true" />
            </span>
            <div>
              <p>Need attention</p>
              <h3>{buildings.filter((building) => building.status === "Attention").length}</h3>
              <span>Demo status indicators</span>
            </div>
          </article>
        </div>
      </section>

      <section className="dashboard-section building-directory-section" aria-labelledby="building-directory-title">
        <div className="building-directory-heading">
          <div>
            <p className="eyebrow">CAMPUS INFRASTRUCTURE</p>
            <h2 className="heading-secondary" id="building-directory-title">
              Building <em>directory</em>
            </h2>
            <p className="section-description">
              Compare building energy profiles and open a detail view for any site.
            </p>
          </div>

          <label className="building-search">
            <Search size={17} aria-hidden="true" />
            <input
              type="search"
              placeholder="Search buildings..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search buildings"
            />
            <span className="building-search-hint">⌕</span>
          </label>
        </div>

        <div className="buildings-grid">
          {filteredBuildings.map((building, index) => {
            const energy =
              building.electricity +
              building.cooling +
              building.heating +
              building.hotWater;

            return (
              <article
                className="building-card"
                key={building.id}
                style={{ animationDelay: `${index * 70}ms` }}
              >
                <div className="building-card-heading">
                  <div className="building-icon">
                    <Building2 size={21} strokeWidth={1.65} aria-hidden="true" />
                  </div>

                  <div className="building-card-identity">
                    <p className="building-category">{building.category}</p>
                    <h3>{building.name}</h3>
                  </div>

                  <span
                    className={`building-status ${
                      building.status === "Attention" ? "status-attention" : ""
                    }`}
                  >
                    <span />
                    {building.status}
                  </span>
                </div>

                <div className="building-energy">
                  <div>
                    <p>Total consumption</p>
                    <strong>
                      {formatEnergy(energy)} <span>kWh</span>
                    </strong>
                  </div>
                  <span className="building-energy-glyph">
                    <Zap size={18} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                </div>

                <div className="building-metrics" aria-label={`${building.name} energy metrics`}>
                  <div>
                    <Zap size={14} aria-hidden="true" />
                    <span>Electricity</span>
                    <strong>{formatEnergy(building.electricity)} <small>kWh</small></strong>
                  </div>
                  <div>
                    <Snowflake size={14} aria-hidden="true" />
                    <span>Cooling</span>
                    <strong>{formatEnergy(building.cooling)} <small>kWh</small></strong>
                  </div>
                  <div>
                    <Flame size={14} aria-hidden="true" />
                    <span>Heating</span>
                    <strong>{formatEnergy(building.heating)} <small>kWh</small></strong>
                  </div>
                  <div>
                    <Droplets size={14} aria-hidden="true" />
                    <span>Hot water</span>
                    <strong>{formatEnergy(building.hotWater)} <small>kWh</small></strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="building-details-button"
                  onClick={() => setSelectedBuilding(building)}
                >
                  <span>View building details</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </article>
            );
          })}
        </div>

        {filteredBuildings.length === 0 && (
          <div className="building-empty" role="status">
            <span className="building-empty-icon">
              <Building2 size={25} aria-hidden="true" />
            </span>
            <h3>No buildings found</h3>
            <p>Try searching with a different building name.</p>
          </div>
        )}
      </section>

      <AnimatedModal
        open={selectedBuilding !== null}
        onClose={() => setSelectedBuilding(null)}
        ariaLabelledBy="building-modal-title"
        overlayClassName="building-modal-backdrop"
      >
        {selectedBuilding && (
          <section className="building-modal">
            <div className="building-modal-heading">
              <div>
                <p className="eyebrow">BUILDING DETAILS / {selectedBuilding.category.toUpperCase()}</p>
                <h2 id="building-modal-title">{selectedBuilding.name}</h2>
              </div>

              <button
                type="button"
                className="building-modal-close"
                onClick={() => setSelectedBuilding(null)}
                aria-label="Close building details"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="building-modal-total">
              <span>Combined demo consumption</span>
              <strong>
                {formatEnergy(
                  selectedBuilding.electricity +
                    selectedBuilding.cooling +
                    selectedBuilding.heating +
                    selectedBuilding.hotWater
                )}
                <small>kWh</small>
              </strong>
            </div>

            <p className="section-description building-modal-description">
              Energy consumption breakdown · Demo data
            </p>

            <div className="building-modal-breakdown">
              {[
                {
                  name: "Electricity",
                  value: selectedBuilding.electricity,
                  icon: Zap,
                },
                {
                  name: "Cooling",
                  value: selectedBuilding.cooling,
                  icon: Snowflake,
                },
                {
                  name: "Heating",
                  value: selectedBuilding.heating,
                  icon: Flame,
                },
                {
                  name: "Hot water",
                  value: selectedBuilding.hotWater,
                  icon: Droplets,
                },
              ].map((metric) => {
                const Icon = metric.icon;

                return (
                  <div className="building-modal-metric" key={metric.name}>
                    <Icon size={17} aria-hidden="true" />
                    <span>{metric.name}</span>
                    <strong>{formatEnergy(metric.value)} <small>kWh</small></strong>
                  </div>
                );
              })}
            </div>

            <div className="building-modal-footer">
              <span>Status</span>
              <strong className={`building-modal-status ${selectedBuilding.status === "Attention" ? "status-attention" : ""}`}>
                <span />
                {selectedBuilding.status}
              </strong>
            </div>
          </section>
        )}
      </AnimatedModal>
    </div>
  );
}
