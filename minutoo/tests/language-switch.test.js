import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const landingHtml = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("Minutoo app cycles Estonian, English and Latvian and remembers the selection", () => {
  assert.match(appHtml, /\['et','en','lv'\]\.includes\(saved\)/);
  assert.match(appHtml, /lang=lang==='et'\?'en':lang==='en'\?'lv':'et'/);
  assert.match(appHtml, /localStorage\.setItem\('minutoo_language_v1',lang\)/);
  assert.match(appHtml, /document\.documentElement\.lang=lang/);
  assert.match(appHtml, /Pārslēgt valodu uz latviešu/);
  assert.match(appHtml, /Ikdienas darba un uzņēmējdarbības palīgs Igaunijā/);
});

test("Minutoo landing page cycles all three languages and updates translated content", () => {
  assert.match(landingHtml, /id="languageCycle"/);
  assert.match(landingHtml, /lang=lang==='et'\?'en':lang==='en'\?'lv':'et'/);
  assert.match(landingHtml, /localStorage\.setItem\(KEY,lang\)/);
  assert.match(landingHtml, /document\.querySelectorAll\('\[data-et\]\[data-en\]\[data-lv\]'\)/);
  assert.match(landingHtml, /data-lv="Igaunijas Uzņēmumu reģistrs/);
});
