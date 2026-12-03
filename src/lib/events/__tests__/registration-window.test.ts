import { describe, it, expect } from "vitest";
import { registrationOpen } from "../registration-window";

describe("launch meeting registration", () => {
  const event = { startsAt: new Date("2026-12-04T10:00:00Z"), endsAt: new Date("2026-12-04T12:00:00Z"), kind: "MEETING" };
  it("stays open during the meeting", () => {
    expect(registrationOpen(event, new Date("2026-12-04T11:45:00Z"))).toBe(true);
  });
  it("closes after the meeting", () => {
    expect(registrationOpen(event, new Date("2026-12-04T12:01:00Z"))).toBe(false);
  });
});
