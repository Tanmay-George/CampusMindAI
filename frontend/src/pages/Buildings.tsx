
import { useMemo, useState } from "react";
import {
  Building2,
  Search,
  Zap,
  Snowflake,
  Flame,
  Droplets,
  ArrowUpRight,
  Activity,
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
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">CAMPUSMIND AI / INFRASTRUCTURE</p>
          <h1 className="dashboard-title">Buildings</h1>
          <p className="dashboard-subtitle">
            Monitor energy consumption across campus infrastructure.
          </p>
        </div>

        <div className="dashboard-data-label">
          <span className="sample-dot" />
          DEMO DATA
        </div>
      </section>

      <section className="dashboard-section">
        <div className="stats-grid">
          <article className="stat-card stat-cyan">
            <div className="stat-card-top">
              <div className="stat-icon">
                <Building2 size={21} />
              </div>
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Buildings</p>
              <div className="stat-number-row">
                <h3 className="stat-value">{buildings.length}</h3>
              </div>
              <p className="stat-description">Campus infrastructure</p>
            </div>
            <div className="stat-bottom-line" />
          </article>

          <article className="stat-card stat-blue">
            <div className="stat-card-top">
              <div className="stat-icon">
                <Zap size={21} />
              </div>
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Energy</p>
              <div className="stat-number-row">
                <h3 className="stat-value">
                  {formatEnergy(totalEnergy)}
                </h3>
                <span className="stat-unit">kWh</span>
              </div>
              <p className="stat-description">Combined demo consumption</p>
            </div>
            <div className="stat-bottom-line" />
          </article>

          <article className="stat-card stat-amber">
            <div className="stat-card-top">
              <div className="stat-icon">
                <Activity size={21} />
              </div>
            </div>
            <div className="stat-content">
              <p className="stat-label">Need Attention</p>
              <div className="stat-number-row">
                <h3 className="stat-value">
                  {buildings.filter((b) => b.status === "Attention").length}
                </h3>
              </div>
              <p className="stat-description">Demo status indicators</p>
            </div>
            <div className="stat-bottom-line" />
          </article>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CAMPUS INFRASTRUCTURE</p>
            <h2 className="heading-secondary">Building directory</h2>
            <p className="section-description">
              Explore energy metrics for individual buildings.
            </p>
          </div>
        </div>

        <div className="building-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search buildings..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search buildings"
          />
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
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="building-card-top">
                  <div className="building-icon">
                    <Building2 size={23} />
                  </div>

                  <span
                    className={`building-status ${
                      building.status === "Attention"
                        ? "status-attention"
                        : ""
                    }`}
                  >
                    <span />
                    {building.status}
                  </span>
                </div>

                <p className="building-category">{building.category}</p>
                <h3>{building.name}</h3>

                <div className="building-energy">
                  <div>
                    <p>Total consumption</p>
                    <strong>{formatEnergy(energy)} <span>kWh</span></strong>
                  </div>
                  <Zap size={19} />
                </div>

                <div className="building-metrics">
                  <div>
                    <Zap size={15} />
                    <span>Electricity</span>
                    <strong>{formatEnergy(building.electricity)}</strong>
                  </div>
                  <div>
                    <Snowflake size={15} />
                    <span>Cooling</span>
                    <strong>{formatEnergy(building.cooling)}</strong>
                  </div>
                  <div>
                    <Flame size={15} />
                    <span>Heating</span>
                    <strong>{formatEnergy(building.heating)}</strong>
                  </div>
                  <div>
                    <Droplets size={15} />
                    <span>Hot water</span>
                    <strong>{formatEnergy(building.hotWater)}</strong>
                  </div>
                </div>

                <button
                  type="button"
                  className="building-details-button"
                  onClick={() => setSelectedBuilding(building)}
                >
                  View building details
                  <ArrowUpRight size={16} />
                </button>
              </article>
            );
          })}
        </div>

        {filteredBuildings.length === 0 && (
          <div className="building-empty">
            <Building2 size={30} />
            <h3>No buildings found</h3>
            <p>Try searching with a different building name.</p>
          </div>
        )}
      </section>

      {selectedBuilding && (
        <div
          className="building-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedBuilding(null);
            }
          }}
        >
          <section
            className="building-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="building-modal-title"
          >
            <div className="building-modal-heading">
              <div>
                <p className="eyebrow">BUILDING DETAILS</p>
                <h2 id="building-modal-title">
                  {selectedBuilding.name}
                </h2>
              </div>

              <button
                type="button"
                className="building-modal-close"
                onClick={() => setSelectedBuilding(null)}
                aria-label="Close building details"
              >
                ×
              </button>
            </div>

            <p className="section-description">
              Energy consumption breakdown · Demo data
            </p>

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
                  <Icon size={18} />
                  <span>{metric.name}</span>
                  <strong>{formatEnergy(metric.value)} kWh</strong>
                </div>
              );
            })}

            <div className="building-modal-footer">
              <span>Status</span>
              <strong>{selectedBuilding.status}</strong>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
