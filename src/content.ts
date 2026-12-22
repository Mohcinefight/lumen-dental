// Fixed text and choices of the demo clinic. Lumen Dental and its team are fictional. Written for American readers.

export const SERVICES = [
  { label: "Checkup & cleaning", minutes: 45 },
  { label: "Whitening", minutes: 60 },
  { label: "Aligner consult", minutes: 30 },
  { label: "Emergency", minutes: 30 },
];

/** Position of "Emergency" in SERVICES. */
export const EMERGENCY = 3;

export const SHADES = [
  { label: "Today", color: "#E9D9B8", note: "Your current shade, for comparison." },
  { label: "Natural", color: "#F1E7CF", note: "A gentle lift — 1 session." },
  { label: "Bright", color: "#F8F3E6", note: "Our most popular result — 1 session." },
  { label: "Hollywood", color: "#FFFFFF", note: "Maximum brightness — 2 sessions." },
];

export const PLAN_ITEMS = [
  { label: "Checkup", minutes: 20 },
  { label: "Cleaning", minutes: 25 },
  { label: "Whitening", minutes: 60 },
  { label: "X-ray", minutes: 10 },
];

export const TREATMENTS = [
  { n: "01", len: "45 min", price: "From $129", title: "Checkup & cleaning", text: "A full exam, a gentle cleaning, and a clear plan if anything needs care." },
  { n: "02", len: "60 min", price: "From $399", title: "Teeth whitening", text: "In-office whitening in one visit, or a take-home kit made for your teeth." },
  { n: "03", len: "30 min", price: "From $180", title: "Fillings", text: "Tooth-colored fillings that match your smile, usually in one visit." },
  { n: "04", len: "30 min", price: "From $2,900", title: "Clear aligners", text: "Straighter teeth without metal, starting with a 3D scan and a plan." },
  { n: "05", len: "Plan", price: "From $2,400", title: "Implants", text: "A permanent replacement for a missing tooth, planned step by step." },
  { n: "06", len: "Same day", price: "From $89", title: "Emergency visits", text: "Pain or a broken tooth? Book an urgent visit and be seen today." },
];

export const TEAM = [
  { initials: "EC", name: "Dr. Emily Carter", role: "General dentist · whitening" },
  { initials: "MR", name: "Dr. Michael Reed", role: "Orthodontist · aligners" },
  { initials: "AM", name: "Ashley Morgan", role: "Dental hygienist" },
];

export const MARQUEE = ["Checkups", "Whitening", "Clear aligners", "Implants", "Fillings", "Emergencies"];

export function formatMinutes(mins: number): string {
  if (mins < 60) return `${mins} min`;
  return mins % 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins / 60}h`;
}
