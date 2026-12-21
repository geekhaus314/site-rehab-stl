(() => {
  "use strict";

  const THEME_KEY = "site_theme";
  const FX_KEY = "site_theme_fx";
  const DEFAULT_THEME = "nocturne";

  const THEMES = Object.freeze({
    nocturne: { label: "Nocturne", color: "#0b0c10" },
    matrix: { label: "Matrix", color: "#020603" },
    cyan: { label: "Cyan", color: "#030a12" },
    paper: { label: "Paper", color: "#f0e8d2" },
    blueprint: { label: "Blueprint", color: "#08234a" },
  });

  const KEYS = Object.keys(THEMES);
  const root = document.documentElement;

  const safeGet = (k) => {
    try { return localStorage.getItem(k); } catch { return null; }
  };
  const safeSet = (k, v) => {
    try { localStorage.setItem(k, v); } catch {}
  };

  let activeTheme = THEMES[safeGet(THEME_KEY)] ? safeGet(THEME_KEY) : DEFAULT_THEME;
  let activeFx = safeGet(FX_KEY) === "off" ? "off" : "on";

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
    if (!THEMES[name]) return activeTheme;
    activeTheme = name;
    root.setAttribute("data-theme", name);
    syncMeta(THEMES[name].color);
    if (persist) safeSet(THEME_KEY, name);
    syncUI();
    return name;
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

    if (!document.querySelector(".lyric-scribble")) {
      const note = document.createElement("blockquote");
      note.className = "lyric-scribble";
      note.setAttribute("aria-hidden", "true");
      note.innerHTML =
        '&ldquo;So long and goodnight&rdquo;<br />&ldquo;The taste of ink is getting old&rdquo;' +
        '<cite class="lyric-attrib">&mdash; mcr / the used</cite>';
      document.body.appendChild(note);
    }

    if (!document.querySelector(".theme-dock")) {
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

      document.body.appendChild(dock);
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
    getTheme: () => activeTheme,
    getFx: () => activeFx,
    setTheme,
    setFx,
    cycle: () => setTheme(KEYS[(KEYS.indexOf(activeTheme) + 1) % KEYS.length]),
  });
})();
