import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

test("amount entry keeps the standard keyboard available on mobile", () => {
  assert.match(
    html,
    /id="amount" type="text" inputmode="text"/,
    "The amount field should not force the decimal/numeric mobile keyboard.",
  );
  assert.doesNotMatch(
    html,
    /id="amount"[^>]*inputmode="decimal"/,
    "The amount field must not request the decimal keypad.",
  );
});
