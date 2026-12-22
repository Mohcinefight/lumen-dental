import { useMemo, useState } from "react";
import { addBooking, dayLabel, firstFreeDay, formatTime, freeTimes, openDays, SLOT_TIMES, toISO, type Store } from "../bookings";
import { SERVICES } from "../content";
import { ChatIcon } from "./Logo";

type Props = { store: Store; setStore: (s: Store) => void; initialService: number; initialTime: string | null };

/** The live booking form, drawn inside a phone, with two floating cards around it. */
export default function BookingPhone({ store, setStore, initialService, initialTime }: Props) {
  const now = new Date();
  const days = useMemo(() => openDays(new Date(), 5), []);
  const [svc, setSvc] = useState(initialService);
  const [day, setDay] = useState(() => firstFreeDay(store, days, SERVICES[initialService].minutes / 60, now));
  const [time, setTime] = useState(initialTime);
  const [name, setName] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const date = days[day];
  const hours = SERVICES[svc].minutes / 60;
  const isToday = date === toISO(now);
  const free = freeTimes(store, date, hours, now);
  const chosen = time && free.includes(time) ? time : (free[0] ?? null);
  const shortSummary = chosen ? `${dayLabel(date).short} · ${formatTime(chosen)}` : "";

  const confirm = () => {
    if (!chosen) return;
    const result = addBooking(store, {
      date,
      time: chosen,
      hours,
      treatment: SERVICES[svc].label,
      name,
      source: "Booked online",
      sameDay: isToday,
    });
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setStore(result.store);
    setError(null);
    setDone(`${SERVICES[svc].label}, ${shortSummary}`);
  };

  const reset = () => {
    setDone(null);
    setDay(firstFreeDay(store, days, hours, now));
    setTime(null);
    setName("");
  };

  return (
    <div id="book" className="phone-area">
      <div className="float-card float-card--white fl1">
        <span className="msg-badge">
          <ChatIcon color="#FFFFFF" size={20} width={2.2} />
        </span>
        <span className="stack-2">
          <span className="fc-title">Reminder sent</span>
          <span className="fc-sub">“See you tomorrow at 10:30 AM ✓”</span>
        </span>
      </div>
      <div className="float-card float-card--green fl2">
        <span className="fc-label">Your visit</span>
        <span className="fc-value">
          {done ? "Booked ✓" : dayLabel(date).short}
          {!done && <br />}
          {!done && (chosen ? formatTime(chosen) : "Fully booked")}
        </span>
      </div>

      <div className="phone">
        <div className="phone-screen">
          <div className="phone-notch">
            <span />
          </div>
          {done ? (
            <div className="booked">
              <svg width="72" height="72" viewBox="0 0 48 48" aria-hidden="true">
                <circle cx="24" cy="24" r="23" fill="#1E4D3B" />
                <path d="M15 24.5l6 6 12-13" fill="none" stroke="#E6CF97" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="booked-title">You're booked!</span>
              <span className="booked-text">
                {done}
                <br />
                {isToday ? "See you today!" : "We'll remind you by text the day before."}
              </span>
              <a className="link-small" href="#/clinic">
                See it in the clinic dashboard →
              </a>
              <button type="button" className="btn-outline" onClick={reset}>
                Book another
              </button>
            </div>
          ) : (
            <div className="booking-form">
              <div className="stack-2">
                <span className="muted-12">Lumen Dental</span>
                <span className="form-title">Book a visit</span>
              </div>
              <div className="stack-8" role="radiogroup" aria-label="Treatment">
                {SERVICES.map((s, i) => (
                  <button
                    key={s.label}
                    type="button"
                    role="radio"
                    aria-checked={i === svc}
                    className={`opt-row ${i === svc ? "is-on" : ""}`}
                    onClick={() => setSvc(i)}
                  >
                    <span className="bold">{s.label}</span>
                    <span className="opt-len">{s.minutes} min</span>
                  </button>
                ))}
              </div>
              <div className="grid-days" role="radiogroup" aria-label="Day">
                {days.map((d, i) => {
                  const l = dayLabel(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={i === day}
                      aria-label={l.long}
                      className={`opt-cell ${i === day ? "is-on" : ""}`}
                      onClick={() => {
                        setDay(i);
                        setTime(null);
                      }}
                    >
                      <span className="cell-dow">{l.dow}</span>
                      <span className="cell-num">{l.num}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid-times" role="radiogroup" aria-label="Time">
                {SLOT_TIMES.map((t) => {
                  const off = !free.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={t === chosen}
                      disabled={off}
                      aria-label={off ? `${formatTime(t)}, not available` : formatTime(t)}
                      className={`opt-cell ${off ? "is-taken" : t === chosen ? "is-on" : ""}`}
                      onClick={() => setTime(t)}
                    >
                      {formatTime(t)}
                    </button>
                  );
                })}
              </div>
              <label className="name-field">
                <span className="sr-only">Your first name</span>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your first name" maxLength={40} />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button type="button" className="btn-confirm" onClick={confirm} disabled={!chosen}>
                {chosen ? `Confirm · ${shortSummary}` : "No free times this day"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
