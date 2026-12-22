import { useState } from "react";
import { dayLabel, firstFreeDay, freeTimes, openDays, toISO, type Store } from "../bookings";
import { EMERGENCY, MARQUEE, SERVICES, TEAM, TREATMENTS } from "../content";
import BookingPhone from "./BookingPhone";
import Features from "./Features";
import Logo, { ChatIcon } from "./Logo";

type Props = { store: Store; setStore: (s: Store) => void };

export default function Website({ store, setStore }: Props) {
  const marquee = [...MARQUEE, ...MARQUEE];
  // The emergency card opens a fresh booking form (new key) with Emergency, and maybe a time, already picked.
  const [form, setForm] = useState({ key: 0, service: 0, time: null as string | null });
  const bookEmergency = (time: string | null) => setForm((f) => ({ key: f.key + 1, service: EMERGENCY, time }));

  const now = new Date();
  const days = openDays(now, 5);
  const hours = SERVICES[EMERGENCY].minutes / 60;
  const urgentDay = days[firstFreeDay(store, days, hours, now)];
  const urgent = {
    day: urgentDay === toISO(now) ? "Today" : dayLabel(urgentDay).short,
    times: freeTimes(store, urgentDay, hours, now).slice(0, 3),
  };

  return (
    <div className="site">
      <section id="top" className="hero">
        <header className="wrap header">
          <nav aria-label="Main" className="nav">
            <a href="#top" className="brand">
              <Logo />
              <span className="brand-name">Lumen Dental</span>
            </a>
            <div className="nav-links">
              <a href="#features">Why Lumen</a>
              <a href="#treatments">Treatments</a>
              <a href="#team">Team</a>
              <a href="#/clinic" className="nav-clinic">
                For the clinic
              </a>
            </div>
            <a href="#book" className="btn btn--green btn--sm">
              Book a visit
            </a>
          </nav>
        </header>

        <div className="wrap hero-body">
          <div className="hero-copy">
            <span className="status-pill">
              <span className="live-dot" />
              Open Mon–Sat · book in 60 seconds
            </span>
            <h1 className="h1">
              Your smile,
              <br />
              <span className="serif accent-green h1-serif">booked</span> in 60 seconds.
            </h1>
            <p className="lead">
              Modern dentistry without waiting on hold. Pick a treatment, choose your time, and get a text reminder the day before.
            </p>
            <div className="btn-row">
              <a href="#book" className="btn btn--green btn--lg btn--shadow">
                Book online — it's free
              </a>
              <a href="#reminders" className="btn btn--cream btn--lg">
                <ChatIcon color="#1E4D3B" />
                Text reminders
              </a>
            </div>
            <div className="stats">
              <div className="stat">
                <span className="stat-num">6 days</span>
                <span className="muted-14">open every week</span>
              </div>
              <div className="stat">
                <span className="stat-num">Same day</span>
                <span className="muted-14">emergency visits</span>
              </div>
              <div className="stat">
                <span className="stat-num">Up front</span>
                <span className="muted-14">prices before treatment</span>
              </div>
            </div>
          </div>
          <BookingPhone key={form.key} initialService={form.service} initialTime={form.time} store={store} setStore={setStore} />
        </div>

        <div className="marquee" aria-hidden="true">
          <div className="marq">
            {marquee.map((m, i) => (
              <span key={i} className="marq-item">
                <span>{m}</span>
                <span className="star">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <Features urgent={urgent} onEmergency={bookEmergency} />

      <section id="treatments" className="section section--soft">
        <div className="wrap section-inner section-inner--tight">
          <h2 className="h2">
            Treatments, <span className="serif accent-green mid-serif">priced up front</span>
          </h2>
          <div className="grid-cards">
            {TREATMENTS.map((c) => (
              <article key={c.n} className="card card--white treat">
                <div className="treat-top">
                  <span className="serif treat-num">{c.n}</span>
                  <span className="chip">{c.len}</span>
                </div>
                <h3 className="h3-sm">{c.title}</h3>
                <p className="muted body-15">{c.text}</p>
                <p className="bold body-15 treat-price">{c.price}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="team" className="section section--green">
        <div className="wrap section-inner">
          <h2 className="h2">
            The hands <span className="serif accent-gold mid-serif">behind your smile</span>
          </h2>
          <div className="grid-team">
            {TEAM.map((m) => (
              <div key={m.name} className="team-card">
                <span className="avatar">{m.initials}</span>
                <div className="stack-4">
                  <h3 className="h3-sm">{m.name}</h3>
                  <p className="on-green-muted body-15">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-band">
          <h2 className="h2-cta">
            Ready when <span className="serif accent-gold cta-serif">you</span> are.
          </h2>
          <div className="stack-10 center cta-side">
            <a href="#book" className="btn btn--cream-solid btn--lg">
              Book your visit
            </a>
            <span className="cta-note"><span>48 Lumen Plaza, Austin, TX</span> <span className="cta-dot">· </span>
              <span>(512) 555-0142</span></span>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap footer-inner">
          <span>© Lumen Dental — a demo clinic</span>
          <span>Monday to Saturday · 9 AM – 6 PM</span>
        </div>
      </footer>
    </div>
  );
}
