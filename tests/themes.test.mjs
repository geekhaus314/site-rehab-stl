import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { THEME_ALIASES, THEME_IDS, THEMES, resolveThemeId } from "../src/lib/themes.ts";

test("theme registry keeps cyan and replaces blueprint with bios", () => {
  assert.deepEqual(THEME_IDS, ["nocturne", "matrix", "cyan", "paper", "bios", "locker"]);
  assert.equal(THEMES.cyan.label, "Cyan Field");
  assert.equal(THEMES.bios.label, "BIOS");
  assert.equal("blueprint" in THEMES, false);
  assert.equal(THEME_ALIASES.blueprint, "bios");
  assert.equal(resolveThemeId("blueprint"), "bios");
  assert.equal(resolveThemeId("cyan"), "cyan");
  assert.equal(resolveThemeId("nope"), "nocturne");
});

test("runtime theme files no longer list blueprint as an active theme", () => {
  const engine = readFileSync(new URL("../public/theme-engine.js", import.meta.url), "utf8");
  const css = readFileSync(new URL("../src/styles/themes.css", import.meta.url), "utf8");
  const layout = readFileSync(new URL("../src/layouts/BaseLayout.astro", import.meta.url), "utf8");
  const chips = readFileSync(new URL("../src/components/ThemeChips.svelte", import.meta.url), "utf8");
  assert.match(engine, /bios:/);
  assert.match(engine, /cyan:/);
  assert.match(engine, /blueprint: "bios"/);
  assert.doesNotMatch(engine, /label: "Blueprint"/);
  assert.match(css, /html\[data-theme="bios"\]/);
  assert.match(css, /html\[data-theme="cyan"\]/);
  assert.doesNotMatch(css, /html\[data-theme="blueprint"\]/);
  assert.match(layout, /THEME_BOOT/);
  assert.match(chips, /THEME_LIST/);
});
