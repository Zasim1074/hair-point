import { describe, expect, it, vi } from "vitest";
import { whatsAppProvider } from "@/lib/booking/provider";
import { bookingMessage, emptyDraft, indianMobile, readDraft, validate, type BookingDraft } from "@/lib/booking/request";
import { bookableDates, dayLabel, longDate, mostlyFree, openHours, today } from "@/lib/booking/time";

// 26 December 2026, 2:10 PM in Delhi.
const now = Date.parse("2026-12-26T08:40:00Z");
const full: BookingDraft = {
  service: "colour", look: "waves-burgundy", date: "2026-12-27", hour: 17,
  name: "Asha", phone: "98765 43210", stylist: "Ravi", note: "Shoulder length",
};

describe("India time", () => {
  it("uses the Delhi date when UTC is still on the previous day", () => {
    expect(today(Date.parse("2026-12-26T19:00:00Z"))).toBe("2026-12-27");
    expect(today(Date.parse("2026-12-26T18:29:00Z"))).toBe("2026-12-26");
  });
  it("offers only later hours today and every hour tomorrow", () => {
    expect(openHours("2026-12-26", now)[0]).toBe(15);
    expect(openHours("2026-12-27", now)).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]);
    expect(openHours("2026-12-25", now)).toEqual([]);
  });
  it("marks the quiet weekdays, but not today once most of it has gone", () => {
    expect(mostlyFree("2026-12-28", now)).toBe(true); // Monday
    expect(mostlyFree("2026-12-27", now)).toBe(false); // Sunday
    expect(mostlyFree("2026-12-28", Date.parse("2026-12-28T04:30:00Z"))).toBe(true); // 10 AM that Monday
    expect(mostlyFree("2026-12-28", Date.parse("2026-12-28T12:30:00Z"))).toBe(false); // 6 PM
  });
  it("drops today after the last slot", () => {
    const late = Date.parse("2026-12-26T16:45:00Z"); // 10:15 PM
    expect(bookableDates(late)[0]).toBe("2026-12-27");
    expect(dayLabel("2026-12-27", late)).toBe("Tomorrow");
  });
});

describe("validation", () => {
  it("accepts a complete request", () => expect(validate(full, now)).toEqual({}));
  it("asks for everything that is missing", () => {
    expect(Object.keys(validate(emptyDraft, now))).toEqual(["date", "name", "phone"]);
  });
  it("refuses past days and times", () => {
    expect(validate({ ...full, date: "2026-12-25" }, now).date).toMatch(/passed/);
    expect(validate({ ...full, date: "2026-12-26", hour: 14 }, now).hour).toMatch(/passed/);
  });
  it("reads Indian mobile numbers", () => {
    for (const ok of ["9876543210", "+91 98765 43210", "098765-43210", "919876543210"]) expect(indianMobile(ok)).toBe("9876543210");
    for (const bad of ["12345", "5876543210", "98765432101", "abc", ""]) expect(indianMobile(bad)).toBeNull();
  });
});

describe("message", () => {
  it("lists every detail", () => {
    expect(bookingMessage(full)).toBe(
      `Hello Hair Point, I would like to request an appointment.\n\nService: Hair colour\nLook: Soft waves, burgundy\nDay: ${longDate("2026-12-27")}\nTime: 5 PM\nName: Asha\nPhone: 98765 43210\nStylist: Ravi\nNote: Shoulder length\n\nPlease confirm if this slot is free.`,
    );
  });
  it("prompts for what is missing", () => {
    const text = bookingMessage(emptyDraft);
    expect(text).toContain("Time: choose a time");
    expect(text).not.toContain("Look:");
  });
});

describe("provider", () => {
  it("sends nothing in demo mode", async () => {
    const open = vi.fn();
    expect(await whatsAppProvider({ number: "91", demo: true, open }).submit(full)).toEqual({ status: "preview" });
    expect(open).not.toHaveBeenCalled();
  });
  it("opens WhatsApp when live", async () => {
    const open = vi.fn();
    await whatsAppProvider({ number: "919811332955", demo: false, open }).submit(full);
    expect(open.mock.calls[0]![0]).toBe(`https://wa.me/919811332955?text=${encodeURIComponent(bookingMessage(full))}`);
  });
});

it("ignores damaged drafts", () => {
  expect(readDraft(null)).toEqual(emptyDraft);
  expect(readDraft({ service: "x", look: "<b>", date: "soon", hour: 99, name: 4 })).toEqual(emptyDraft);
});
