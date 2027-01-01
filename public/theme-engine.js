(() => {
  "use strict";

  const THEME_KEY = "site_theme";
  const FX_KEY = "site_theme_fx";
  const DEFAULT_THEME = "nocturne";

  const THEMES = Object.freeze({
    nocturne: { label: "Nocturne", color: "#050608" },
    matrix: { label: "Matrix", color: "#041006" },
    cyan: { label: "Cyan Field", color: "#07141f" },
    paper: { label: "Paper", color: "#d2c7b6" },
    bios: { label: "BIOS", color: "#05070c" },
    locker: { label: "Locker", color: "#243028" },
  });

  const ALIASES = Object.freeze({
    blueprint: "bios",
  });

  const KEYS = Object.keys(THEMES);
  const root = document.documentElement;

  const safeGet = (k) => {
    try { return localStorage.getItem(k); } catch { return null; }
  };
  const safeSet = (k, v) => {
    try { localStorage.setItem(k, v); } catch {}
  };

  function resolveTheme(name) {
    if (name && THEMES[name]) return name;
    if (name && ALIASES[name] && THEMES[ALIASES[name]]) return ALIASES[name];
    return DEFAULT_THEME;
  }

  const storedTheme = safeGet(THEME_KEY);
  let activeTheme = resolveTheme(storedTheme);
  let activeFx = safeGet(FX_KEY) === "off" ? "off" : "on";
  if (storedTheme && storedTheme !== activeTheme) safeSet(THEME_KEY, activeTheme);

  function syncMeta(hex) {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", hex);
  }

  function syncUI() {
    document.querySelectorAll("[data-theme-set]").forEach((el) => {
      el.setAttribute("aria-pressed", String(el.getAttribute("data-theme-set") === activeTheme));
    });
    document.querySelectorAll("[data-theme-fx-toggle]").forEach((el) => {
      el.setAttribute("aria-pressed", String(activeFx === "on"));
      el.textContent = activeFx === "on" ? "FX: On" : "FX: Off";
    });
  }

  function setTheme(name, persist = true) {
    const next = resolveTheme(name);
    if (!THEMES[next]) return activeTheme;
    activeTheme = next;
    root.setAttribute("data-theme", next);
    syncMeta(THEMES[next].color);
    if (persist) safeSet(THEME_KEY, next);
    syncUI();
    return next;
  }

  function setFx(state, persist = true) {
    activeFx = state === "off" ? "off" : "on";
    root.setAttribute("data-theme-fx", activeFx);
    if (persist) safeSet(FX_KEY, activeFx);
    syncUI();
    return activeFx;
  }

  function mount() {
    if (!document.querySelector(".doodle-layer")) {
      const doodles = document.createElement("div");
      doodles.className = "doodle-layer";
      doodles.setAttribute("aria-hidden", "true");
      document.body.appendChild(doodles);
    }

    if (!document.querySelector(".theme-dock") && !document.querySelector(".theme-chips")) {
      const dock = document.createElement("nav");
      dock.className = "theme-dock";
      dock.setAttribute("aria-label", "Theme switcher");

      KEYS.forEach((key) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("data-theme-set", key);
        btn.textContent = THEMES[key].label;
        btn.addEventListener("click", () => setTheme(key));
        dock.appendChild(btn);
      });

      const fxBtn = document.createElement("button");
      fxBtn.type = "button";
      fxBtn.setAttribute("data-theme-fx-toggle", "");
      fxBtn.addEventListener("click", () => setFx(activeFx === "on" ? "off" : "on"));
      dock.appendChild(fxBtn);

      const footer = document.querySelector(".site-footer");
      if (footer) footer.before(dock);
      else document.body.appendChild(dock);
    }

    syncUI();
  }

  setFx(activeFx, false);
  setTheme(activeTheme, false);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount, { once: true });
  } else {
    mount();
  }

  window.ThemeEngine = Object.freeze({
    themes: THEMES,
    aliases: ALIASES,
    getTheme: () => activeTheme,
    getFx: () => activeFx,
    setTheme,
    setFx,
    cycle: () => setTheme(KEYS[(KEYS.indexOf(activeTheme) + 1) % KEYS.length]),
  });
})();
