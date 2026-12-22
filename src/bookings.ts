// Demo booking store shared by the website and the clinic dashboard.
// Everything lives in the visitor's browser (localStorage), so the demo needs no server.

export type Source = "Booked online" | "Phone" | "Walk-in";

export type Booking = {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  hours: number; // length in hours
  chair: number; // 0..CHAIRS-1
  name: string;
  treatment: string;
  source: Source;
  reminder: string;
  arrived: boolean;
};

export type Store = { version: 1; createdFor: string; bookings: Booking[] };

export const CHAIRS = 3;
export const DAY_START = 9;
export const DAY_END = 18;
export const SLOT_TIMES = ["09:00", "10:00", "11:00", "12:00", "13:30", "14:00", "15:00", "16:00", "17:00"];
const STORAGE_KEY = "lumen-dental-demo-v2";

export function toISO(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function fromISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** "13:30" -> "1:30 PM", "18:00" with short -> "6 PM". Times are stored as 24-hour text so they sort. */
export function formatTime(t: string, short = false): string {
  const [h, m] = t.split(":");
  const hour = Number(h);
  const minutes = short && m === "00" ? "" : `:${m}`;
  return `${hour % 12 || 12}${minutes} ${hour < 12 ? "AM" : "PM"}`;
}

// Fixed-date US holidays (MM-DD) when the clinic is closed.
const HOLIDAYS = ["01-01", "07-04", "12-25"];

/** The next `count` days the clinic is open (Monday to Saturday, no holidays), starting from `from`. */
export function openDays(from: Date, count: number): string[] {
  const out: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (out.length < count) {
    if (d.getDay() !== 0 && !HOLIDAYS.includes(toISO(d).slice(5))) out.push(toISO(d));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function timeToHours(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h + m / 60;
}

export function hoursToTime(h: number): string {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function dayLabel(iso: string): { dow: string; num: string; short: string; long: string } {
  const d = fromISO(iso);
  const dow = d.toLocaleDateString("en-US", { weekday: "short" });
  const num = String(d.getDate());
  return {
    dow: dow.toUpperCase(),
    num,
    short: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
    long: d.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" }),
  };
}

let counter = 0;
function newId(): string {
  counter += 1;
  return `b${Date.now().toString(36)}${counter}`;
}

function sortBookings(list: Booking[]): Booking[] {
  return [...list].sort((a, b) => (a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date)));
}

/** Fictional patients for the first open day, plus a few phone bookings on the following days. */
export function seedStore(today: Date): Store {
  const days = openDays(today, 5);
  const first = days[0];
  const b = (
    date: string,
    time: string,
    hours: number,
    chair: number,
    name: string,
    treatment: string,
    source: Source,
    reminder: string,
    arrived = false,
  ): Booking => ({ id: newId(), date, time, hours, chair, name, treatment, source, reminder, arrived });
  const bookings = [
    b(first, "09:00", 0.75, 0, "Ethan Brooks", "Checkup & cleaning", "Booked online", "Confirmed ✓", true),
    b(first, "09:30", 0.5, 1, "Olivia Parker", "Filling", "Phone", "Confirmed ✓", true),
    b(first, "10:00", 0.5, 2, "Jason Miller", "Aligner consult", "Booked online", "Confirmed ✓"),
    b(first, "11:00", 1, 0, "Sarah Bennett", "Whitening", "Booked online", "Confirmed ✓"),
    b(first, "14:00", 0.5, 1, "Tyler Cooper", "Emergency", "Walk-in", "Not needed"),
    b(first, "16:00", 0.75, 0, "Megan Foster", "Checkup & cleaning", "Booked online", "Sent yesterday"),
  ];
  const later = [
    ["Ryan Mitchell", "Filling"],
    ["Lauren Hayes", "Checkup & cleaning"],
    ["Kevin Sullivan", "Aligner consult"],
    ["Rachel Turner", "Whitening"],
  ];
  days.slice(1).forEach((date, i) => {
    const [name, treatment] = later[i % later.length];
    bookings.push(b(date, SLOT_TIMES[(i * 2 + 1) % SLOT_TIMES.length], 0.5, 0, name, treatment, "Phone", "Scheduled"));
    bookings.push(b(date, SLOT_TIMES[(i * 3 + 5) % SLOT_TIMES.length], 0.75, 1, "Hannah Price", "Checkup & cleaning", "Booked online", "Scheduled"));
  });
  return { version: 1, createdFor: first, bookings: sortBookings(bookings) };
}

/** Times already booked on a day (one online booking per start time keeps the demo simple). */
export function takenTimes(store: Store, date: string): string[] {
  return store.bookings.filter((x) => x.date === date).map((x) => x.time);
}

/** Online start times still bookable on a day: not taken, not in the past, and a chair is free for the whole visit. */
export function freeTimes(store: Store, date: string, hours: number, now: Date): string[] {
  const taken = takenTimes(store, date);
  const nowH = toISO(now) === date ? now.getHours() + now.getMinutes() / 60 : -1;
  return SLOT_TIMES.filter((t) => !taken.includes(t) && timeToHours(t) > nowH && freeChair(store, date, t, hours) >= 0);
}

/** Position of the first day with a bookable time, so an evening visitor doesn't start on a day that is over. */
export function firstFreeDay(store: Store, days: string[], hours: number, now: Date): number {
  return Math.max(
    0,
    days.findIndex((d) => freeTimes(store, d, hours, now).length > 0),
  );
}

/** First chair with nothing overlapping [start, start+hours) on that day, or -1 when all are busy. */
export function freeChair(store: Store, date: string, time: string, hours: number): number {
  const s = timeToHours(time);
  const e = s + hours;
  for (let c = 0; c < CHAIRS; c += 1) {
    const clash = store.bookings.some((x) => {
      if (x.date !== date || x.chair !== c) return false;
      const xs = timeToHours(x.time);
      return xs < e && s < xs + x.hours;
    });
    if (!clash) return c;
  }
  return -1;
}

export type NewBooking = { date: string; time: string; hours: number; treatment: string; name: string; source: Source; sameDay?: boolean };

export function addBooking(store: Store, nb: NewBooking): { store: Store; booking: Booking } | { error: string } {
  if (nb.source === "Booked online" && takenTimes(store, nb.date).includes(nb.time)) {
    return { error: "That time was just taken. Please pick another one." };
  }
  const chair = freeChair(store, nb.date, nb.time, nb.hours);
  if (chair < 0) return { error: "Every chair is busy at that time." };
  const booking: Booking = {
    id: newId(),
    date: nb.date,
    time: nb.time,
    hours: nb.hours,
    chair,
    name: nb.name.trim() || "New patient",
    treatment: nb.treatment,
    source: nb.source,
    reminder: nb.source === "Walk-in" || nb.sameDay ? "Not needed" : "Will send the day before",
    arrived: nb.source === "Walk-in",
  };
  return { store: { ...store, bookings: sortBookings([...store.bookings, booking]) }, booking };
}

/** A walk-in at the next free half hour on `date`, from `now` (or opening time) onwards. */
export function addWalkIn(store: Store, date: string, now: Date): { store: Store; booking: Booking } | { error: string } {
  const nowH = toISO(now) === date ? now.getHours() + now.getMinutes() / 60 : DAY_START;
  if (nowH + 0.5 > DAY_END) return { error: `The clinic is closed for today (open until ${formatTime(hoursToTime(DAY_END), true)}).` };
  let t = Math.max(DAY_START, Math.ceil(nowH * 2) / 2);
  while (t + 0.5 <= DAY_END) {
    const time = hoursToTime(t);
    if (freeChair(store, date, time, 0.5) >= 0) {
      return addBooking(store, { date, time, hours: 0.5, treatment: "Emergency", name: "Walk-in patient", source: "Walk-in" });
    }
    t += 0.5;
  }
  return { error: "No free chair left today." };
}

export function markArrived(store: Store, id: string): Store {
  return { ...store, bookings: store.bookings.map((x) => (x.id === id ? { ...x, arrived: true } : x)) };
}

export function loadStore(today: Date): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Store;
      // Re-seed when the demo was created for an earlier day, so "today" always has patients.
      if (parsed.version === 1 && parsed.createdFor === openDays(today, 1)[0]) return parsed;
    }
  } catch {
    // Broken or blocked storage: fall back to fresh demo data.
  }
  const fresh = seedStore(today);
  saveStore(fresh);
  return fresh;
}

export function saveStore(store: Store): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Private mode or full storage: the demo still works for this visit.
  }
}

export function resetStore(today: Date): Store {
  const fresh = seedStore(today);
  saveStore(fresh);
  return fresh;
}
