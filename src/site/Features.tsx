import { useState } from "react";
import { formatTime } from "../bookings";
import { formatMinutes, PLAN_ITEMS, SHADES } from "../content";

type Props = {
  /** The next bookable emergency times, and the day they are on. */
  urgent: { day: string; times: string[] };
  onEmergency: (time: string | null) => void;
};

/** "A dental visit that feels effortless": smile preview, visit planner, reminder chat, emergency banner. */
export default function Features({ urgent, onEmergency }: Props) {
  const [shade, setShade] = useState(2);
  const [plan, setPlan] = useState<number[]>([0, 1]);
  const total = PLAN_ITEMS.filter((_, i) => plan.includes(i)).reduce((a, x) => a + x.minutes, 0);
  const toggle = (i: number) => setPlan((p) => (p.includes(i) ? p.filter((k) => k !== i) : [...p, i]));

  return (
    <section id="features" className="section section--soft">
      <div className="wrap section-inner">
        <div className="section-head">
          <h2 className="h2-big">
            A dental visit that feels <span className="serif accent-green big-serif">effortless</span>.
          </h2>
          <p className="lead-sm">Try it: preview your whitening shade, check how long your visit takes, and see how reminders reach you.</p>
        </div>

        <div className="feature-flow">
          <div className="card card--green card--wide smile-card">
            <div className="smile-copy">
              <span className="eyebrow eyebrow--gold">Smile preview</span>
              <h3 className="h3-lg">See your whitening result before you book.</h3>
              <div className="pill-row" role="radiogroup" aria-label="Pick a shade">
                {SHADES.map((s, i) => (
                  <button
                    key={s.label}
                    type="button"
                    role="radio"
                    aria-checked={i === shade}
                    className={`shade-pill ${i === shade ? "is-on" : ""}`}
                    onClick={() => setShade(i)}
                  >
                    <span className="shade-dot" style={{ background: s.color }} />
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="on-green-muted" aria-live="polite">
                {SHADES[shade].note}
              </p>
            </div>
            <div className="smile-art">
              <svg viewBox="0 0 320 170" width="100%" role="img" aria-label={`Smile with the ${SHADES[shade].label} tooth shade`}>
                {/* Everything inside the mouth is cut to the lip line, so nothing can stick out of it. */}
                <clipPath id="mouth">
                  <path d="M20 50 Q160 20 300 50 Q160 190 20 50z" />
                </clipPath>
                <clipPath id="teeth">
                  <path d="M10 10 H310 V56 Q160 128 10 56z" />
                </clipPath>
                <g clipPath="url(#mouth)">
                  <rect width="320" height="170" fill="#7A2535" />
                  <ellipse cx="160" cy="124" rx="72" ry="26" fill="#C44D5E" />
                  <g clipPath="url(#teeth)">
                    <rect
                      className="teeth"
                      width="320"
                      height="170"
                      fill={SHADES[shade].color}
                      style={{ transition: "fill 300ms ease" }}
                    />
                    <path d="M72 0 V170 M100 0 V170 M130 0 V170 M160 0 V170 M190 0 V170 M220 0 V170 M248 0 V170" stroke="#D9CBBB" strokeWidth="1.5" />
                  </g>
                </g>
                <path d="M20 50 Q160 20 300 50 Q160 190 20 50z" fill="none" stroke="#A23A4B" strokeWidth="10" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          <div className="card card--white card--narrow">
            <span className="eyebrow">Visit planner</span>
            <h3 className="h3">How long will it take?</h3>
            <div className="stack-8">
              {PLAN_ITEMS.map((x, i) => {
                const on = plan.includes(i);
                return (
                  <button
                    key={x.label}
                    type="button"
                    aria-pressed={on}
                    className={`opt-row plan-row ${on ? "is-picked" : ""}`}
                    onClick={() => toggle(i)}
                  >
                    <span>
                      {on ? "✓" : "+"}&nbsp;&nbsp;{x.label}
                    </span>
                    <span className="bold">{x.minutes} min</span>
                  </button>
                );
              })}
            </div>
            <div className="total-row">
              <span className="muted">Time in the chair</span>
              <span className="total-num" aria-live="polite">
                {formatMinutes(total)}
              </span>
            </div>
          </div>

          <div id="reminders" className="card card--sage card--narrow">
            <span className="eyebrow eyebrow--dark">Text reminders</span>
            <h3 className="h3">Never miss a visit.</h3>
            <div className="chat">
              <span className="bubble bubble--in">Hi Sarah! Reminder: whitening tomorrow at 10:30 AM. Reply C to confirm or R to reschedule.</span>
              <span className="bubble bubble--out">C</span>
              <span className="bubble bubble--in">You’re confirmed ✓ See you tomorrow!</span>
            </div>
          </div>

          <div className="card card--white card--wide emergency">
            <div className="stack-10 emergency-copy">
              <span className="eyebrow eyebrow--red">Emergency?</span>
              <h3 className="h3-md">Tooth pain? We hold time every day for urgent visits.</h3>
            </div>
            <div className="urgent">
              <span className="muted-14">Next openings · {urgent.day}</span>
              <div className="pill-row">
                {urgent.times.map((t) => (
                  <a key={t} href="#book" className="urgent-time" onClick={() => onEmergency(t)}>
                    {formatTime(t)}
                  </a>
                ))}
              </div>
              <a href="#book" className="btn btn--green" onClick={() => onEmergency(null)}>
                Book an urgent visit
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
