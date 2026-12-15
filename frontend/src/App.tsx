import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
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

  const page =
    activePage === "Overview" ? (
      <Dashboard />
    ) : activePage === "Buildings" ? (
      <Buildings />
    ) : activePage === "Analytics" ? (
      <Analytics />
    ) : activePage === "Anomalies" ? (
      <Anomalies />
    ) : activePage === "AI Investigation" ? (
      <Investigation />
    ) : activePage === "Maintenance" ? (
      <Maintenance />
    ) : (
      <section className="workspace-placeholder">
        <p className="eyebrow">CAMPUSMIND AI / WORKSPACE</p>
        <h1>{activePage}</h1>
        <p>This section is ready to be connected to its CampusMind functionality.</p>
      </section>
    );

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <EnergyBackground />

        <div className="dashboard-layout">
          <Sidebar activePage={activePage} onNavigate={setActivePage} />

          <main className="main-content">
            <Header activePage={activePage} />

            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={activePage}
                className="page-transition"
                initial={{ opacity: 0, y: 9 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                {page}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default App;
