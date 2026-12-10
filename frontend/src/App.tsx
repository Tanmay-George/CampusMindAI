
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import EnergyBackground from "./components/EnergyBackground";
import Buildings from "./pages/Buildings";
import Analytics from "./pages/Analytics";
import Anomalies from "./pages/Anomalies";
import Investigation from "./pages/Investigation";
import Maintenance from "./pages/Maintenance";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  return (
    <div className="app-shell">
      <EnergyBackground />

      <div className="dashboard-layout">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />

        <main className="main-content">
          <Header />

          {activePage === "Overview" ? (
  <Dashboard />
) : activePage === "Buildings" ? (
  <Buildings />
) : activePage === "Analytics" ? (
  <Analytics />
)  : activePage === "Anomalies" ? (
  <Anomalies />
) : activePage === "AI Investigation" ? (
  <Investigation />
)
: activePage === "Maintenance" ? (
  <Maintenance />
): (
  <section
    style={{
      padding: "32px",
      minHeight: "70vh",
      color: "#f5f5f5",
    }}
  >
    <p
      style={{
        color: "#e05b78",
        fontSize: "12px",
        letterSpacing: "3px",
        fontWeight: 700,
      }}
    >
      CAMPUSMIND AI / WORKSPACE
    </p>

    <h1 style={{ fontSize: "32px", marginTop: "12px" }}>
      {activePage}
    </h1>

    <p style={{ color: "#999", marginTop: "12px" }}>
      This section is ready to be connected to its CampusMind functionality.
    </p>
  </section>
)}
        </main>
      </div>
    </div>
  );
}

export default App;
