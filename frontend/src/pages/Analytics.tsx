import "./Analytics.css";
import { lazy, Suspense, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Activity,
  Zap,
  Snowflake,
  Flame,
  Droplets,
  TrendingUp,
  TrendingDown,
  BarChart3,
  CalendarDays,
  Clock3,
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
    color: "#c5a96f",
    positive: false,
  },
  {
    title: "Cooling",
    value: "1,250",
    unit: "kWh",
    change: "-3.2%",
    description: "Compared with previous period",
    icon: Snowflake,
    color: "#929a78",
    positive: true,
  },
  {
    title: "Heating",
    value: "610",
    unit: "kWh",
    change: "+2.1%",
    description: "Compared with previous period",
    icon: Flame,
    color: "#ad8755",
    positive: false,
  },
  {
    title: "Hot Water",
    value: "420",
    unit: "kWh",
    change: "-1.8%",
    description: "Compared with previous period",
    icon: Droplets,
    color: "#b9ac83",
    positive: true,
  },
];

const hourlyChartData = hourlyData.map((consumption, hour) => ({
  hour: `${String(hour).padStart(2, "0")}:00`,
  consumption,
}));

const hourTicks = ["00:00", "06:00", "12:00", "18:00", "23:00"];

const tooltipContentStyle = {
  backgroundColor: "rgba(21, 24, 17, 0.97)",
  border: "1px solid rgba(207, 183, 126, 0.2)",
  borderRadius: "11px",
  boxShadow: "0 16px 36px rgba(0, 0, 0, 0.3)",
  padding: "10px 12px",
};

const tooltipLabelStyle = {
  color: "#e9e1d0",
  fontFamily: "DM Sans Variable, sans-serif",
  fontSize: "11px",
  fontWeight: 600,
  marginBottom: "5px",
};

const tooltipItemStyle = {
  color: "#c8b782",
  fontFamily: "DM Sans Variable, sans-serif",
  fontSize: "11px",
  padding: "2px 0",
};

type AnalyticsChartProps = {
  kind: "weekly" | "hourly";
  reduceMotion: boolean | null;
  maxValue: number;
};

const AnalyticsCharts = lazy(async () => {
  const {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
  } = await import("recharts");

  return {
    default: function AnalyticsCharts({ kind, reduceMotion, maxValue }: AnalyticsChartProps) {
      if (kind === "weekly") {
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={energyData}
              margin={{ top: 13, right: 10, left: 1, bottom: 1 }}
              barCategoryGap="22%"
              barGap={5}
            >
              <CartesianGrid
                vertical={false}
                stroke="rgba(223, 215, 190, 0.09)"
                strokeDasharray="2 6"
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#979484", fontSize: 11, fontFamily: "DM Sans Variable" }}
                tickMargin={12}
              />
              <YAxis
                width={40}
                domain={[0, maxValue]}
                tickCount={6}
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#858474", fontSize: 10, fontFamily: "DM Sans Variable" }}
                tickMargin={8}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(214, 198, 156, 0.035)" }}
                contentStyle={tooltipContentStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
                labelFormatter={(label) => `${label} · daily consumption`}
                formatter={(value, name) => [
                  `${Number(value).toLocaleString("en-IN")} kWh`,
                  String(name),
                ]}
              />
              <Legend
                verticalAlign="top"
                align="right"
                iconType="circle"
                iconSize={7}
                wrapperStyle={{
                  paddingBottom: 15,
                  fontSize: 10,
                  fontFamily: "DM Sans Variable",
                  color: "#aaa58f",
                }}
              />
              <Bar
                dataKey="electricity"
                name="Electricity"
                fill="#c5a96f"
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
                isAnimationActive={!reduceMotion}
                animationDuration={620}
                animationEasing="ease-out"
              />
              <Bar
                dataKey="cooling"
                name="Cooling"
                fill="#899273"
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
                isAnimationActive={!reduceMotion}
                animationDuration={620}
                animationEasing="ease-out"
              />
              <Bar
                dataKey="heating"
                name="Heating"
                fill="#aa8250"
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
                isAnimationActive={!reduceMotion}
                animationDuration={620}
                animationEasing="ease-out"
              />
            </BarChart>
          </ResponsiveContainer>
        );
      }

      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={hourlyChartData}
            margin={{ top: 18, right: 7, left: -13, bottom: 1 }}
          >
            <defs>
              <linearGradient id="hourlyGoldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#c5a96f" stopOpacity={0.25} />
                <stop offset="90%" stopColor="#c5a96f" stopOpacity={0.015} />
              </linearGradient>
            </defs>
            <CartesianGrid
              vertical={false}
              stroke="rgba(223, 215, 190, 0.08)"
              strokeDasharray="2 6"
            />
            <XAxis
              dataKey="hour"
              ticks={hourTicks}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#918e7e", fontSize: 9, fontFamily: "DM Sans Variable" }}
              tickMargin={11}
              interval={0}
            />
            <YAxis
              domain={[0, 140]}
              ticks={[0, 40, 80, 120]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#858474", fontSize: 9, fontFamily: "DM Sans Variable" }}
              tickMargin={5}
            />
            <Tooltip
              cursor={{ stroke: "rgba(208, 183, 126, 0.28)", strokeDasharray: "3 4" }}
              contentStyle={tooltipContentStyle}
              labelStyle={tooltipLabelStyle}
              itemStyle={tooltipItemStyle}
              labelFormatter={(label) => `${label} · hourly reading`}
              formatter={(value) => [
                `${Number(value).toLocaleString("en-IN")} kWh`,
                "Electricity",
              ]}
            />
            <Area
              type="monotone"
              dataKey="consumption"
              name="Electricity"
              stroke="#cfb579"
              strokeWidth={2.4}
              fill="url(#hourlyGoldFill)"
              activeDot={{ r: 4, fill: "#dfc58c", stroke: "#171a12", strokeWidth: 2 }}
              isAnimationActive={!reduceMotion}
              animationDuration={700}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    },
  };
});

function Analytics() {
  const [period, setPeriod] = useState("7 days");
  const reduceMotion = useReducedMotion();

  const maxValue = Math.max(...energyData.map((item) => item.electricity));

  return (
    <div className="analytics-page">
      <header className="analytics-heading">
        <div className="analytics-heading-copy">
          <p className="analytics-eyebrow">CAMPUSMIND AI / INTELLIGENCE</p>
          <h1>
            Energy <em>Analytics</em>
          </h1>
          <p className="analytics-subtitle">
            Read the rhythm of campus energy use across the week and through the day.
          </p>
        </div>

        <label className="analytics-period-control">
          <span>
            <CalendarDays size={13} />
            DISPLAY PERIOD
          </span>
          <select
            className="analytics-period"
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            aria-label="Display period"
          >
            <option>7 days</option>
            <option>30 days</option>
            <option>90 days</option>
          </select>
        </label>
      </header>

      <div className="analytics-demo-label" role="note">
        <Activity size={15} aria-hidden="true" />
        <span>ILLUSTRATIVE DEMO DATA — NOT LIVE CAMPUS READINGS</span>
      </div>

      <section className="analytics-summary" aria-labelledby="analytics-summary-title">
        <div className="analytics-section-heading">
          <div>
            <p className="analytics-kicker">AT A GLANCE</p>
            <h2 id="analytics-summary-title">Energy by system</h2>
          </div>
          <span className="analytics-summary-caption">Category totals and period comparisons</span>
        </div>

        <div className="analytics-stat-grid">
          {energyCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <article
                className={`analytics-stat-card analytics-stat-card-${card.title.toLowerCase().replace(" ", "-")}`}
                key={card.title}
                style={{ animationDelay: `${index * 65}ms` }}
              >
                <div className="analytics-stat-top">
                  <div className="analytics-stat-icon">
                    <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                  </div>
                  <span className={`analytics-change ${card.positive ? "is-positive" : "is-negative"}`}>
                    {card.positive ? (
                      <TrendingDown size={13} aria-hidden="true" />
                    ) : (
                      <TrendingUp size={13} aria-hidden="true" />
                    )}
                    {card.change}
                  </span>
                </div>

                <div className="analytics-stat-content">
                  <p>{card.title}</p>
                  <h3>
                    {card.value}
                    <small>{card.unit}</small>
                  </h3>
                </div>

                <div className="analytics-stat-bottom">
                  <span>{card.description}</span>
                  <span className="analytics-stat-rule" />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="analytics-chart-grid" aria-label="Energy consumption patterns">
        <section className="analytics-panel analytics-weekly-panel" aria-labelledby="weekly-chart-title">
          <div className="analytics-panel-heading">
            <div>
              <p className="analytics-kicker">WEEKLY COMPARISON</p>
              <h2 id="weekly-chart-title">Consumption across the week</h2>
              <p>Electricity, cooling and heating by day</p>
            </div>
            <span className="analytics-chart-unit">
              <BarChart3 size={15} aria-hidden="true" />
              kWh
            </span>
          </div>

          <div className="analytics-weekly-chart analytics-chart-canvas">
            <Suspense fallback={<div className="analytics-chart-loading" role="status">Loading weekly chart…</div>}>
              <AnalyticsCharts kind="weekly" reduceMotion={reduceMotion} maxValue={maxValue} />
            </Suspense>
          </div>

          <div className="analytics-chart-caption">
            <span className="analytics-caption-mark" />
            <span>Daily readings shown by energy category</span>
          </div>
        </section>

        <section className="analytics-panel analytics-hourly-panel" aria-labelledby="hourly-chart-title">
          <div className="analytics-panel-heading">
            <div>
              <p className="analytics-kicker">HOURLY PROFILE</p>
              <h2 id="hourly-chart-title">A day in rhythm</h2>
              <p>Illustrative 24-hour electricity profile</p>
            </div>
            <span className="analytics-chart-unit analytics-chart-unit-quiet">
              <Activity size={15} aria-hidden="true" />
              kWh
            </span>
          </div>

          <div className="analytics-hourly-chart analytics-chart-canvas">
            <Suspense fallback={<div className="analytics-chart-loading" role="status">Loading hourly profile…</div>}>
              <AnalyticsCharts kind="hourly" reduceMotion={reduceMotion} maxValue={maxValue} />
            </Suspense>
          </div>

          <div className="analytics-hourly-legend">
            <span className="analytics-hourly-legend-mark" />
            <span>Electricity usage</span>
            <span className="analytics-hourly-legend-note">
              <Clock3 size={13} aria-hidden="true" />
              Hourly readings
            </span>
          </div>
        </section>
      </section>

      <section className="analytics-panel analytics-breakdown" aria-labelledby="breakdown-title">
        <div className="analytics-panel-heading analytics-breakdown-heading">
          <div>
            <p className="analytics-kicker">SUPPORTING DETAIL</p>
            <h2 id="breakdown-title">Energy breakdown</h2>
            <p>Illustrative consumption by energy category</p>
          </div>
          <span className="analytics-breakdown-scale">Relative to the highest category</span>
        </div>

        <div className="analytics-breakdown-list">
          {energyCards.map((item) => {
            const Icon = item.icon;

            return (
              <div className="analytics-breakdown-row" key={item.title}>
                <div className="analytics-breakdown-name">
                  <span className="analytics-breakdown-icon">
                    <Icon size={16} strokeWidth={1.8} color={item.color} aria-hidden="true" />
                  </span>
                  <span>{item.title}</span>
                </div>

                <div
                  className="analytics-breakdown-track"
                  role="img"
                  aria-label={`${item.title}: ${item.value} kWh, relative to the highest category`}
                >
                  <span
                    className="analytics-breakdown-fill"
                    style={{
                      width: `${(Number(item.value.replace(",", "")) / 2830) * 100}%`,
                      background: item.color,
                    }}
                  />
                </div>

                <strong>{item.value} <small>kWh</small></strong>
              </div>
            );
          })}
        </div>
      </section>

      <p className="analytics-footer">
        Figures are illustrative sample values. The selected period is a
        display control only until historical backend data is connected.
      </p>
    </div>
  );
}

export default Analytics;
