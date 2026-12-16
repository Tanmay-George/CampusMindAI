import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  Hash,
  Layers3,
  MapPin,
  RefreshCw,
  Search,
  Tag,
} from "lucide-react";
import { fetchBuildings, type Building } from "../services/api";

export default function Buildings() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [search, setSearch] = useState("");
  const [selectedBuilding, setSelectedBuilding] = useState<Building | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void fetchBuildings(controller.signal)
      .then((result) => setBuildings(result))
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          reason instanceof Error
            ? reason.message
            : "An unexpected error occurred while loading buildings."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [retryCount]);

  const filteredBuildings = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return buildings;

    return buildings.filter((building) =>
      [building.name, building.code, building.building_type, building.location ?? ""]
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [buildings, search]);

  const buildingTypeCount = new Set(
    buildings.map((building) => building.building_type.trim()).filter(Boolean)
  ).size;
  const locatedBuildingCount = buildings.filter(
    (building) => building.location?.trim()
  ).length;
  const statistic = (value: number) => (loading || error ? "—" : value);

  return (
    <div className="dashboard-page buildings-page" aria-busy={loading}>
      <section className="dashboard-hero">
        <div>
          <p className="eyebrow">CAMPUSMIND AI / INFRASTRUCTURE</p>
          <h1 className="dashboard-title">Buildings</h1>
          <p className="dashboard-subtitle">
            Browse registered campus buildings and their location details.
          </p>
        </div>

        <div className="dashboard-data-label" aria-live="polite">
          <span
            className={`sample-dot ${error ? "sample-dot-error" : loading ? "" : "sample-dot-live"}`}
          />
          {loading ? "CONNECTING TO API" : error ? "API UNAVAILABLE" : "LIVE BUILDING DATA"}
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
              <p className="stat-label">Registered Buildings</p>
              <div className="stat-number-row">
                <h3 className="stat-value">{statistic(buildings.length)}</h3>
              </div>
              <p className="stat-description">Returned by the buildings API</p>
            </div>
            <div className="stat-bottom-line" />
          </article>

          <article className="stat-card stat-blue">
            <div className="stat-card-top">
              <div className="stat-icon">
                <Layers3 size={21} />
              </div>
            </div>
            <div className="stat-content">
              <p className="stat-label">Building Types</p>
              <div className="stat-number-row">
                <h3 className="stat-value">{statistic(buildingTypeCount)}</h3>
              </div>
              <p className="stat-description">Distinct types in the registry</p>
            </div>
            <div className="stat-bottom-line" />
          </article>

          <article className="stat-card stat-amber">
            <div className="stat-card-top">
              <div className="stat-icon">
                <MapPin size={21} />
              </div>
            </div>
            <div className="stat-content">
              <p className="stat-label">Locations Recorded</p>
              <div className="stat-number-row">
                <h3 className="stat-value">{statistic(locatedBuildingCount)}</h3>
              </div>
              <p className="stat-description">Buildings with a location</p>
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
              Search live building records by name, code, type, or location.
            </p>
          </div>
        </div>

        <div className="building-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search name, code, type, or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search buildings"
          />
        </div>

        {loading && (
          <div className="building-empty" role="status">
            <Building2 size={30} />
            <h3>Loading buildings</h3>
            <p>Fetching building records from the API…</p>
          </div>
        )}

        {!loading && error && (
          <div className="building-empty" role="alert">
            <Building2 size={30} />
            <h3>Couldn’t load buildings</h3>
            <p>{error}</p>
            <button
              type="button"
              className="building-retry-button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setRetryCount((count) => count + 1);
              }}
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {!loading && !error && filteredBuildings.length > 0 && (
          <div className="buildings-grid">
            {filteredBuildings.map((building, index) => (
              <article
                className="building-card"
                key={building.id}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="building-card-top">
                  <div className="building-icon">
                    <Building2 size={23} />
                  </div>
                  <span className="building-status">
                    <span />
                    Registered
                  </span>
                </div>

                <p className="building-category">{building.building_type}</p>
                <h3>{building.name}</h3>

                <div className="building-energy">
                  <div>
                    <p>Building code</p>
                    <strong>{building.code}</strong>
                  </div>
                  <Tag size={19} />
                </div>

                <div className="building-metrics">
                  <div>
                    <Hash size={15} />
                    <span>Record ID</span>
                    <strong>{building.id}</strong>
                  </div>
                  <div>
                    <MapPin size={15} />
                    <span>Location</span>
                    <strong>{building.location || "Not provided"}</strong>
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
            ))}
          </div>
        )}

        {!loading && !error && filteredBuildings.length === 0 && (
          <div className="building-empty">
            <Building2 size={30} />
            <h3>{buildings.length === 0 ? "No buildings registered" : "No buildings found"}</h3>
            <p>
              {buildings.length === 0
                ? "The buildings API returned no records."
                : "Try searching with a different name, code, type, or location."}
            </p>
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
                <h2 id="building-modal-title">{selectedBuilding.name}</h2>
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

            <p className="section-description">Live building record from the API</p>

            <div className="building-modal-metric">
              <Tag size={18} />
              <span>Building code</span>
              <strong>{selectedBuilding.code}</strong>
            </div>
            <div className="building-modal-metric">
              <Layers3 size={18} />
              <span>Building type</span>
              <strong>{selectedBuilding.building_type}</strong>
            </div>
            <div className="building-modal-metric">
              <MapPin size={18} />
              <span>Location</span>
              <strong>{selectedBuilding.location || "Not provided"}</strong>
            </div>
            <div className="building-modal-footer">
              <span>Record ID</span>
              <strong>{selectedBuilding.id}</strong>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
