(() => {
  "use strict";

  const root = document.documentElement;
  if (!root.dataset.theme) {
    root.dataset.theme = localStorage.getItem("theme") || "paper";
  }

  function mountPaperLayers() {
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

    if (!document.querySelector("#paper-theme-toggle")) {
      const btn = document.createElement("button");
      btn.id = "paper-theme-toggle";
      btn.type = "button";
      btn.style.cssText =
        "position:fixed;right:16px;bottom:16px;z-index:10000;padding:8px 12px;border:1px solid #171411;background:#f7f1e1;color:#1a2847;font-family:monospace;font-size:12px;cursor:pointer;";
      const sync = () => {
        btn.textContent =
          root.dataset.theme === "paper" ? "Paper: ON" : "Paper: OFF";
      };
      btn.addEventListener("click", () => {
        const next = root.dataset.theme === "paper" ? "" : "paper";
        if (next) {
          root.dataset.theme = next;
          localStorage.setItem("theme", next);
        } else {
          delete root.dataset.theme;
          localStorage.removeItem("theme");
        }
        sync();
      });
      sync();
      document.body.appendChild(btn);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountPaperLayers, { once: true });
  } else {
    mountPaperLayers();
  }
})();
