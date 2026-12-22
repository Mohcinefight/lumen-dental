import { useMemo, useState } from "react";
import {
  addWalkIn,
  CHAIRS,
  DAY_END,
  DAY_START,
  dayLabel,
  formatTime,
  hoursToTime,
  markArrived,
  openDays,
  resetStore,
  timeToHours,
  toISO,
  type Store,
} from "../bookings";
import Logo from "../site/Logo";

type Props = { store: Store; setStore: (s: Store) => void; hash: string };
type Filter = "all" | "waiting" | "arrived";

const SPARKS = [
  "M2 26 L16 22 L30 24 L44 16 L58 18 L72 10 L82 6",
  "M2 8 L16 10 L30 14 L44 16 L58 20 L72 24 L82 26",
  "M2 24 L16 20 L30 21 L44 14 L58 12 L72 8 L82 4",
  "M2 6 L16 12 L30 10 L44 18 L58 22 L72 24 L82 26",
];
const NAV = [
  { href: "#/clinic", label: "Today" },
  { href: "#/clinic/chairs", label: "Chairs" },
  { href: "#/clinic/appointments", label: "Appointments" },
];

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
}

export default function Dashboard({ store, setStore, hash }: Props) {
  const days = useMemo(() => openDays(new Date(), 5), []);
  const [day, setDay] = useState(0);
  const [filter, setFilter] = useState<Filter>("all");
  const [notice, setNotice] = useState<string | null>(null);

  const date = days[day];
  // Patients can only arrive on the clinic's current day (the next open one on a Sunday).
  const isCurrentDay = day === 0;
  const isToday = date === toISO(new Date());
  const rows = store.bookings.filter((b) => b.date === date);
  const waiting = rows.filter((r) => !r.arrived);
  const shown = rows.filter((r) => filter === "all" || (filter === "waiting" ? !r.arrived : r.arrived));
  const next = waiting[0];
  const online = rows.filter((r) => r.source === "Booked online").length;
  const hours = Array.from({ length: DAY_END - DAY_START }, (_, i) => String((DAY_START + i) % 12 || 12));

  const kpis = [
    { label: isToday ? "Booked today" : "Booked this day", value: rows.length, note: "+2 vs last week" },
    { label: "Still to arrive", value: waiting.length, note: next ? `${isCurrentDay ? "Next" : "First"} at ${formatTime(next.time)}` : "Everyone is here" },
    { label: "Booked online", value: online, note: "No phone call needed" },
    { label: "No-shows this month", value: 1, note: "Down from 7 before reminders" },
  ];

  const arrive = (id: string) => setStore(markArrived(store, id));
  // Someone at the door is always for the current day, whichever day is on screen.
  const walkIn = () => {
    setDay(0);
    const r = addWalkIn(store, days[0], new Date());
    if ("error" in r) {
      setNotice(r.error);
      return;
    }
    setStore(r.store);
    setNotice(`Walk-in added at ${formatTime(r.booking.time)}, chair ${r.booking.chair + 1}.`);
  };
  const reset = () => {
    setStore(resetStore(new Date()));
    setDay(0);
    setFilter("all");
    setNotice("Demo data reset.");
  };

  return (
    <div id="/clinic" className="dash">
      <nav aria-label="Clinic" className="dash-nav">
        <span className="dash-brand">
          <Logo size={28} circle="#E6CF97" tooth="#143D2F" />
          Lumen Dental
        </span>
        <div className="dash-links">
          {NAV.map((n) => {
            const active = n.href === hash;
            return (
              <a key={n.href} href={n.href} className={active ? "is-active" : ""} aria-current={active ? "location" : undefined}>
                {n.label}
              </a>
            );
          })}
        </div>
        <div className="live-card">
          <span className="on-green-muted small">Online booking</span>
          <span className="bold live-line">
            <span className="live-dot live-dot--light" />
            Live on your site
          </span>
          <a href="#top" className="back-link">
            ← Open the website
          </a>
        </div>
      </nav>

      <main className="dash-main">
        <div className="dash-head">
          <div className="stack-6">
            <p className="muted-14">{dayLabel(date).long} · {greeting(new Date().getHours())}, Dr. Carter</p>
            <h1 className="dash-title">{isToday ? "Today at the clinic" : `${dayLabel(date).short} at the clinic`}</h1>
          </div>
          <button type="button" className="btn btn--green btn--shadow-sm" onClick={walkIn}>
            + Add a walk-in
          </button>
        </div>

        <div className="pill-row" role="radiogroup" aria-label="Day">
          {days.map((d, i) => (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={i === day}
              className={`filter-pill ${i === day ? "is-on" : ""}`}
              onClick={() => {
                setDay(i);
                setNotice(null);
              }}
            >
              {d === toISO(new Date()) ? "Today" : dayLabel(d).short}
            </button>
          ))}
        </div>

        {notice && (
          <p className="notice" role="status">
            {notice}
          </p>
        )}

        <div className="grid-kpi">
          {kpis.map((k, i) => (
            <div key={k.label} className="kpi">
              <p className="muted-14">{k.label}</p>
              <div className="kpi-mid">
                <p className="kpi-num">{k.value}</p>
                <svg width="84" height="32" viewBox="0 0 84 32" aria-hidden="true">
                  <path d={SPARKS[i]} fill="none" stroke="#C9A55C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p className="kpi-note">{k.note}</p>
            </div>
          ))}
        </div>

        <div className="dash-row">
          <div id="/clinic/chairs" className="panel chairs">
            <div className="panel-head">
              <h2 className="h3-sm">Chairs</h2>
              <span className="muted small">
                {formatTime(hoursToTime(DAY_START), true)} → {formatTime(hoursToTime(DAY_END), true)}
              </span>
            </div>
            <div className="hours">
              {hours.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
            {Array.from({ length: CHAIRS }, (_, c) => (
              <div key={c} className="chair-row">
                <span className="chair-name">Chair {c + 1}</span>
                <div className="track">
                  {rows
                    .filter((r) => r.chair === c)
                    .map((r) => (
                      <span
                        key={r.id}
                        className={`block ${r.arrived ? "block--here" : "block--due"}`}
                        style={{
                          left: `${((timeToHours(r.time) - DAY_START) / (DAY_END - DAY_START)) * 100}%`,
                          width: `${(r.hours / (DAY_END - DAY_START)) * 100}%`,
                        }}
                        title={`${formatTime(r.time)} ${r.name} · ${r.treatment}`}
                      >
                        {r.name.split(" ")[0]}
                      </span>
                    ))}
                </div>
              </div>
            ))}
          </div>

          <div className="next-card">
            {next ? (
              <>
                <span className="eyebrow eyebrow--gold">{isCurrentDay ? "Next up" : "First patient"} · {formatTime(next.time)}</span>
                <div className="next-who">
                  <span className="avatar avatar--sm">
                    {next.name
                      .split(" ")
                      .map((w) => w.charAt(0))
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div className="stack-2">
                    <h3 className="h3-next">{next.name}</h3>
                    <span className="on-green-muted body-14">{next.treatment}</span>
                  </div>
                </div>
                <div className="next-info">
                  Text reminder: {next.reminder}
                  <br />
                  {next.source}
                </div>
                {isCurrentDay && (
                  <button type="button" className="btn-cream-block" onClick={() => arrive(next.id)}>
                    Mark arrived
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="eyebrow eyebrow--gold">Next up</span>
                <h3 className="h3-next">Everyone has arrived.</h3>
                <p className="on-green-muted body-14">New online bookings appear here as soon as patients book.</p>
              </>
            )}
          </div>
        </div>

        <div id="/clinic/appointments" className="pill-row" role="radiogroup" aria-label="Filter appointments">
          {(
            [
              ["all", "All"],
              ["waiting", "Still to arrive"],
              ["arrived", "Arrived"],
            ] as [Filter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={filter === key}
              className={`filter-pill ${filter === key ? "is-on" : ""}`}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="panel table-wrap">
          <table className="t">
            <thead>
              <tr>
                <th scope="col" style={{ width: "12%" }}>
                  Time
                </th>
                <th scope="col" style={{ width: "26%" }}>
                  Patient
                </th>
                <th scope="col" style={{ width: "22%" }}>
                  Treatment
                </th>
                <th scope="col" style={{ width: "16%" }}>
                  Reminder
                </th>
                <th scope="col" style={{ width: "24%", textAlign: "right" }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="t-time">
                    {formatTime(r.time)}
                  </th>
                  <td>
                    <div className="stack-2">
                      <span className="semibold">{r.name}</span>
                      <span className="muted small">{r.source}</span>
                    </div>
                  </td>
                  <td>{r.treatment}</td>
                  <td className="muted">{r.reminder}</td>
                  <td className="t-status">
                    <div className="status-cell">
                      <span className={`chip ${r.arrived ? "chip--here" : "chip--due"}`}>{r.arrived ? "Arrived" : "Expected"}</span>
                      {!r.arrived && isCurrentDay && (
                        <button type="button" className="btn-line" onClick={() => arrive(r.id)}>
                          Mark arrived
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && (
                <tr>
                  <td colSpan={5} className="t-empty">
                    No appointments here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="dash-foot">
          Demo data lives in this browser only.{" "}
          <button type="button" className="link-btn" onClick={reset}>
            Reset demo data
          </button>
        </p>
      </main>
    </div>
  );
}
