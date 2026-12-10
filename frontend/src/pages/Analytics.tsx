
import "./Analytics.css";
import { useState } from "react";
import {
  Activity,
  Zap,
  Snowflake,
  Flame,
  Droplets,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from "lucide-react";

const energyData = [
  { day: "Mon", electricity: 420, cooling: 180, heating: 90 },
  { day: "Tue", electricity: 460, cooling: 210, heating: 85 },
  { day: "Wed", electricity: 390, cooling: 170, heating: 100 },
  { day: "Thu", electricity: 510, cooling: 240, heating: 95 },
  { day: "Fri", electricity: 480, cooling: 220, heating: 110 },
  { day: "Sat", electricity: 310, cooling: 130, heating: 70 },
  { day: "Sun", electricity: 260, cooling: 100, heating: 60 },
];

const hourlyData = [
  35, 28, 25, 22, 30, 48, 75, 95, 110, 125, 130, 118,
  112, 120, 135, 128, 115, 105, 92, 85, 72, 60, 48, 40,
];

const energyCards = [
  {
    title: "Electricity",
    value: "2,830",
    unit: "kWh",
    change: "+8.4%",
    description: "Compared with previous period",
    icon: Zap,
    color: "#ff5279",
    positive: false,
  },
  {
    title: "Cooling",
    value: "1,250",
    unit: "kWh",
    change: "-3.2%",
    description: "Compared with previous period",
    icon: Snowflake,
    color: "#45c8ff",
    positive: true,
  },
  {
    title: "Heating",
    value: "610",
    unit: "kWh",
    change: "+2.1%",
    description: "Compared with previous period",
    icon: Flame,
    color: "#ffae57",
    positive: false,
  },
  {
    title: "Hot Water",
    value: "420",
    unit: "kWh",
    change: "-1.8%",
    description: "Compared with previous period",
    icon: Droplets,
    color: "#9b91ff",
    positive: true,
  },
];

export default function Analytics() {
  const [period, setPeriod] = useState("7 days");

  const maxValue = Math.max(...energyData.map((item) => item.electricity));

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <p className="analytics-eyebrow">CAMPUSMIND AI / INTELLIGENCE</p>
          <h1>Energy Analytics</h1>
          <p className="analytics-subtitle">
            Understand campus energy consumption and operational patterns.
          </p>
        </div>

        <select
          className="analytics-period"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
        >
          <option>7 days</option>
          <option>30 days</option>
          <option>90 days</option>
        </select>
      </div>

      <div className="analytics-demo-label">
        <Activity size={15} />
        ILLUSTRATIVE DEMO DATA — NOT LIVE CAMPUS READINGS
      </div>

      <div className="analytics-stat-grid">
        {energyCards.map((card) => {
          const Icon = card.icon;

          return (
            <div className="analytics-stat-card" key={card.title}>
              <div className="analytics-stat-top">
                <span>{card.title}</span>
                <Icon size={20} color={card.color} />
              </div>

              <h2>
                {card.value}
                <small>{card.unit}</small>
              </h2>

              <div className="analytics-stat-bottom">
                <span className={card.positive ? "analytics-good" : "analytics-bad"}>
                  {card.positive ? (
                    <TrendingDown size={14} />
                  ) : (
                    <TrendingUp size={14} />
                  )}
                  {card.change}
                </span>
                <span>{card.description}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="analytics-chart-grid">
        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Weekly Energy Consumption</h2>
              <p>Electricity usage across the week</p>
            </div>
            <BarChart3 size={20} />
          </div>

          <div className="analytics-bar-chart">
            {energyData.map((item) => (
              <div className="analytics-bar-column" key={item.day}>
                <span className="analytics-bar-value">
                  {item.electricity}
                </span>

                <div className="analytics-bar-track">
                  <div
                    className="analytics-bar"
                    style={{
                      height: `${(item.electricity / maxValue) * 100}%`,
                    }}
                  />
                </div>

                <span className="analytics-bar-label">{item.day}</span>
              </div>
            ))}
          </div>

          <div className="analytics-chart-note">
            <span className="analytics-dot" />
            Electricity consumption (kWh)
          </div>
        </section>

        <section className="analytics-panel">
          <div className="analytics-panel-heading">
            <div>
              <h2>Hourly Usage Pattern</h2>
              <p>Illustrative 24-hour electricity profile</p>
            </div>
            <Activity size={20} />
          </div>

          <div className="analytics-hourly-chart">
            {hourlyData.map((value, index) => (
              <div className="analytics-hour-column" key={index}>
                <div
                  className="analytics-hour-bar"
                  style={{ height: `${(value / 140) * 100}%` }}
                  title={`${index}:00 — ${value} kWh`}
                />
              </div>
            ))}
          </div>

          <div className="analytics-hour-labels">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
        </section>
      </div>

      <section className="analytics-panel analytics-breakdown">
        <div className="analytics-panel-heading">
          <div>
            <h2>Energy Breakdown</h2>
            <p>Illustrative consumption by energy category</p>
          </div>
          <Activity size={20} />
        </div>

        {energyCards.map((item) => {
          const Icon = item.icon;

          return (
            <div className="analytics-breakdown-row" key={item.title}>
              <div className="analytics-breakdown-name">
                <Icon size={18} color={item.color} />
                <span>{item.title}</span>
              </div>

              <div className="analytics-breakdown-track">
                <div
                  className="analytics-breakdown-fill"
                  style={{
                    width: `${
                      (Number(item.value.replace(",", "")) / 2830) * 100
                    }%`,
                    background: item.color,
                  }}
                />
              </div>

              <strong>{item.value} kWh</strong>
            </div>
          );
        })}
      </section>

      <p className="analytics-footer">
        Figures are illustrative sample values. The selected period is a
        display control only until historical backend data is connected.
      </p>
    </div>
  );
}
