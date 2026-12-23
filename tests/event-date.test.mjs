import { test } from "node:test";
import assert from "node:assert/strict";
import { formatEventSchedule } from "../src/lib/events/date.ts";

test("does not invent a date or time", () => {
  assert.deepEqual(formatEventSchedule(null, null, false), { date: "Date not specified", time: "" });
  assert.deepEqual(formatEventSchedule("2025-06-12T18:30:00Z", null, false), { date: "13 June 2025", time: "Time not specified" });
});

test("formats a single time in India time", () => {
  assert.deepEqual(formatEventSchedule("2026-09-30T06:21:00Z", null), {
    date: "30 September 2026", time: "11:51 am IST",
  });
});

test("includes the end date when an event crosses midnight in India", () => {
  assert.deepEqual(formatEventSchedule("2026-09-30T18:21:00Z", "2026-09-30T22:21:00Z"), {
    date: "30 September 2026 - 1 October 2026", time: "11:51 pm - 3:51 am IST",
  });
});

test("keeps one date for a same-day event", () => {
  assert.deepEqual(formatEventSchedule("2026-09-30T06:21:00Z", "2026-09-30T08:21:00Z"), {
    date: "30 September 2026", time: "11:51 am - 1:51 pm IST",
  });
});
