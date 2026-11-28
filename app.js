// Bocado Rush app layer: install button, offline support, challenge links and sharing.
// It only talks to the page through the DOM, so the game file stays the same as the web version.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const TXT = {
    es: {
      install: "Instalar app",
      iosHint: "Para instalarla: pulsa Compartir y luego «Añadir a pantalla de inicio».",
      close: "Cerrar",
      link: "Copiar enlace",
      share: "Compartir",
      shareTitle: "Reto Bocado Rush",
      shareText: (c) => `¿Te atreves con mi reto de Bocado Rush? Código: ${c}`,
      resultText: (r) => r,
      copied: "Enlace copiado. Quien lo abra carga el reto directamente.",
      copyFail: "No se pudo copiar. Este es el enlace:",
      update: "Hay una versión nueva de Bocado Rush.",
      reload: "Actualizar",
      offline: "Sin conexión: la app sigue funcionando.",
      loaded: "Reto cargado desde el enlace.",
    },
    en: {
      install: "Install app",
      iosHint: "To install it: tap Share, then “Add to Home Screen”.",
      close: "Close",
      link: "Copy link",
      share: "Share",
      shareTitle: "Bocado Rush challenge",
      shareText: (c) => `Dare to try my Bocado Rush challenge? Code: ${c}`,
      resultText: (r) => r,
      copied: "Link copied. Anyone who opens it loads the challenge straight away.",
      copyFail: "Couldn't copy. Here's the link:",
      update: "A new version of Bocado Rush is ready.",
      reload: "Update",
      offline: "You're offline: the app still works.",
      loaded: "Challenge loaded from the link.",
    },
  };
  const t = () => TXT[document.documentElement.lang === "en" ? "en" : "es"];

  /* ---------- styles for the few app-only controls ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .appbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .appbtn{border:1px solid var(--saffron);background:transparent;color:var(--accent-text);border-radius:999px;padding:6px 14px;font-weight:600;font-size:13px}
  .appbtn:hover{background:var(--saffron);color:var(--on-saffron)}
  .apptoast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:40;display:flex;gap:12px;align-items:center;
    max-width:calc(100% - 32px);background:var(--fg);color:var(--bg);border-radius:12px;padding:10px 12px 10px 16px;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.3)}
  .apptoast button{border:0;border-radius:8px;padding:6px 12px;font-weight:700;background:var(--saffron);color:var(--on-saffron)}
  .apptoast button.ghost{background:transparent;color:var(--bg);font-weight:600}
  @media (display-mode: standalone){ .brand span{display:none} }`;
  document.head.appendChild(css);

  /* ---------- toast ---------- */
  let toastEl = null;
  function toast(text, action, ms) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement("div");
    toastEl.className = "apptoast";
    toastEl.setAttribute("role", "status");
    const span = document.createElement("span");
    span.textContent = text;
    toastEl.appendChild(span);
    if (action) {
      const b = document.createElement("button");
      b.textContent = action.label;
      b.onclick = action.run;
      toastEl.appendChild(b);
    }
    const x = document.createElement("button");
    x.className = "ghost";
    x.textContent = "×";
    x.setAttribute("aria-label", t().close);
    x.onclick = () => toastEl && toastEl.remove();
    toastEl.appendChild(x);
    document.body.appendChild(toastEl);
    if (ms) { const el = toastEl; setTimeout(() => el.remove(), ms); }
  }

  /* ---------- install ---------- */
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const bar = document.createElement("div");
  bar.className = "appbar";
  const top = $("topbar");
  const langSeg = top && top.querySelector(".seg");
  if (top && langSeg) { top.insertBefore(bar, langSeg); bar.appendChild(langSeg); }
  const installBtn = document.createElement("button");
  installBtn.className = "appbtn";
  installBtn.hidden = true;
  bar.insertBefore(installBtn, bar.firstChild);
  let deferred = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e;
    installBtn.hidden = isStandalone();
  });
  installBtn.onclick = async () => {
    if (deferred) {
      deferred.prompt();
      try { await deferred.userChoice; } catch (e) {}
      deferred = null;
      installBtn.hidden = true;
    } else {
      toast(t().iosHint);
    }
  };
  window.addEventListener("appinstalled", () => { installBtn.hidden = true; deferred = null; });
  // iPhone and iPad never fire beforeinstallprompt: show the button with instructions instead.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (ios && !isStandalone()) installBtn.hidden = false;

  /* ---------- challenge links ---------- */
  const code = () => (($("tk-code") && $("tk-code").textContent) || "").trim();
  const linkFor = (c) => `${location.origin}${location.pathname}?reto=${encodeURIComponent(c)}`;
  async function copyLink(c, msgEl) {
    const url = linkFor(c);
    try {
      await navigator.clipboard.writeText(url);
      msgEl.textContent = t().copied;
      msgEl.className = "msg";
    } catch (e) {
      msgEl.textContent = `${t().copyFail} ${url}`;
      msgEl.className = "msg err";
    }
  }
  async function share(c, text, msgEl) {
    const url = linkFor(c);
    if (navigator.share) {
      try { await navigator.share({ title: t().shareTitle, text, url }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    copyLink(c, msgEl);
  }

  // Ticket row on the setup screen.
  const row = $("copycode") && $("copycode").parentElement;
  const linkBtn = document.createElement("button");
  linkBtn.className = "tbtn";
  linkBtn.onclick = () => copyLink(code(), $("sidemsg"));
  const shareBtn = document.createElement("button");
  shareBtn.className = "tbtn solid";
  shareBtn.onclick = () => share(code(), t().shareText(code()), $("sidemsg"));
  if (row) { row.appendChild(linkBtn); row.appendChild(shareBtn); }

  // Results screen.
  const rCopy = $("r-copy");
  const rShare = document.createElement("button");
  rShare.className = "btn";
  rShare.onclick = () => {
    const c = (($("r-code") && $("r-code").textContent) || "").trim();
    const summary = `${$("r-rank").textContent} · ${$("r-score").textContent}. ${t().shareText(c)}`;
    share(c, summary, $("r-msg"));
  };
  if (rCopy) rCopy.after(rShare);

  function labels() {
    installBtn.textContent = t().install;
    linkBtn.textContent = t().link;
    shareBtn.textContent = t().share;
    rShare.textContent = t().share;
  }
  labels();
  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // Open ?reto=CODE (or #reto=CODE) and load that challenge.
  const params = new URLSearchParams(location.search);
  const fromLink = params.get("reto") || params.get("challenge") || (location.hash.match(/^#reto=(.+)$/) || [])[1];
  if (fromLink && $("codein") && $("codeload")) {
    $("codein").value = decodeURIComponent(fromLink);
    $("codeload").click();
    if (!$("codemsg").classList.contains("err")) {
      toast(t().loaded, null, 4000);
      $("ticket") && $("ticket").scrollIntoView({ block: "start", behavior: "smooth" });
    }
    params.delete("reto"); params.delete("challenge");
    const q = params.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + (location.hash.startsWith("#reto=") ? "" : location.hash));
  }

  /* ---------- offline + updates ---------- */
  window.addEventListener("offline", () => toast(t().offline, null, 4000));
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", async () => {
      try {
        const reg = await navigator.serviceWorker.register("sw.js");
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            // Only offer the update when no challenge is running.
            if (nw.state === "installed" && navigator.serviceWorker.controller && $("play").hidden) {
              toast(t().update, { label: t().reload, run: () => location.reload() });
            }
          });
        });
      } catch (e) { /* the app still works online without the service worker */ }
    });
  }
})();
