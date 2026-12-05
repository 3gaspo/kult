import assert from "node:assert/strict";
import { test } from "node:test";
import { getLocalDateKey, parseContentDate } from "../src/utils/contentDates";
import { getDaysSinceAdded } from "../src/utils/formula";

test("content dates use the local day when midnight differs from UTC", () => {
  const savedTimezone = process.env.TZ;
  try {
    process.env.TZ = "Europe/Paris";
    assert.equal(getLocalDateKey(new Date("2026-12-04T23:30:00Z")), "2026-12-05");

    process.env.TZ = "America/Los_Angeles";
    const januaryFirst = parseContentDate("2026-01-01");
    assert.equal(januaryFirst.getFullYear(), 2026);
    assert.equal(januaryFirst.getMonth(), 0);
    assert.equal(januaryFirst.getDate(), 1);
    assert.equal(getDaysSinceAdded("2026-01-01", new Date(2026, 0, 1, 12)), 0);
    assert.equal(getDaysSinceAdded("2026-01-01", new Date(2026, 0, 2, 12)), 1);
    assert.equal(getDaysSinceAdded("2026-03-08", new Date(2026, 2, 9)), 1);
  } finally {
    if (savedTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = savedTimezone;
  }
});
