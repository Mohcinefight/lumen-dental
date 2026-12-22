import { describe, expect, it } from "vitest";
import { addBooking, addWalkIn, firstFreeDay, formatTime, freeChair, freeTimes, markArrived, openDays, seedStore, takenTimes } from "../src/bookings";

// Friday 18 December 2026, 08:00: the next open days skip Sunday.
const FRI = new Date(2026, 11, 18, 8, 0);

describe("openDays", () => {
  it("skips Sundays", () => {
    expect(openDays(FRI, 3)).toEqual(["2026-12-18", "2026-12-19", "2026-12-21"]);
  });
});

describe("American dates and times", () => {
  it("shows 12-hour times", () => {
    expect(["09:00", "12:00", "13:30"].map((t) => formatTime(t))).toEqual(["9:00 AM", "12:00 PM", "1:30 PM"]);
    expect(formatTime("18:00", true)).toBe("6 PM");
  });

  it("is closed on Christmas Day", () => {
    expect(openDays(new Date(2026, 11, 24), 2)).toEqual(["2026-12-24", "2026-12-26"]);
  });
});

describe("seedStore", () => {
  it("fills the first open day with six patients, two already arrived", () => {
    const s = seedStore(FRI);
    const today = s.bookings.filter((b) => b.date === "2026-12-18");
    expect(today).toHaveLength(6);
    expect(today.filter((b) => b.arrived)).toHaveLength(2);
    expect(s.createdFor).toBe("2026-12-18");
  });
});

describe("addBooking", () => {
  it("adds an online booking to a free chair and marks the time taken", () => {
    const s = seedStore(FRI);
    const r = addBooking(s, { date: "2026-12-18", time: "12:00", hours: 1, treatment: "Whitening", name: "Kate", source: "Booked online" });
    if ("error" in r) throw new Error(r.error);
    expect(r.booking.name).toBe("Kate");
    expect(r.booking.arrived).toBe(false);
    expect(takenTimes(r.store, "2026-12-18")).toContain("12:00");
  });

  it("refuses a second online booking at the same time", () => {
    const s = seedStore(FRI);
    const r = addBooking(s, { date: "2026-12-18", time: "11:00", hours: 0.5, treatment: "Filling", name: "", source: "Booked online" });
    expect("error" in r).toBe(true);
  });

  it("uses 'New patient' when no name is given", () => {
    const s = seedStore(FRI);
    const r = addBooking(s, { date: "2026-12-18", time: "17:00", hours: 0.5, treatment: "Filling", name: "  ", source: "Booked online" });
    if ("error" in r) throw new Error(r.error);
    expect(r.booking.name).toBe("New patient");
  });
});

describe("freeChair", () => {
  it("skips chairs with an overlapping appointment", () => {
    const s = seedStore(FRI);
    // 09:00–09:45 chair 1 and 09:30–10:00 chair 2 are busy at 09:30.
    expect(freeChair(s, "2026-12-18", "09:30", 0.5)).toBe(2);
  });
});

describe("freeTimes and firstFreeDay", () => {
  it("leaves out taken and past times", () => {
    const s = seedStore(FRI);
    expect(freeTimes(s, "2026-12-18", 0.75, new Date(2026, 11, 18, 13, 0))).toEqual(["13:30", "15:00", "17:00"]);
  });

  it("starts an evening visitor on the next open day", () => {
    const s = seedStore(FRI);
    expect(firstFreeDay(s, openDays(FRI, 5), 0.75, FRI)).toBe(0);
    expect(firstFreeDay(s, openDays(FRI, 5), 0.75, new Date(2026, 11, 18, 19, 0))).toBe(1);
  });
});

describe("addWalkIn and markArrived", () => {
  it("adds an arrived walk-in at the next free half hour", () => {
    const s = seedStore(FRI);
    const r = addWalkIn(s, "2026-12-18", new Date(2026, 11, 18, 12, 10));
    if ("error" in r) throw new Error(r.error);
    expect(r.booking.time).toBe("12:30");
    expect(r.booking.arrived).toBe(true);
  });

  it("says the clinic is closed in the evening", () => {
    const r = addWalkIn(seedStore(FRI), "2026-12-18", new Date(2026, 11, 18, 19, 0));
    expect("error" in r && r.error).toContain("closed");
  });

  it("marks one patient as arrived", () => {
    const s = seedStore(FRI);
    const target = s.bookings.find((b) => !b.arrived)!;
    const next = markArrived(s, target.id);
    expect(next.bookings.find((b) => b.id === target.id)!.arrived).toBe(true);
  });
});
