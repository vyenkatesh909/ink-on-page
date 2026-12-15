// Ink on Page: draws a transparent layer over the page that you can write on.
// Injecting this file a second time closes the layer (a toggle).
(() => {
  const ID = "__rink";
  if (document.getElementById(ID)) {
    if (window.__rinkClose) window.__rinkClose();
    return;
  }

  const d = document.documentElement, b = document.body;
  if (!b) return; // raw SVG/XML documents have no <body>
  const W = Math.max(d.scrollWidth, innerWidth);
  const H = Math.min(Math.max(d.scrollHeight, b.scrollHeight, innerHeight), 15000);
  // Sharp on high-DPI screens, but capped so very large pages don't run out of canvas memory
  const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(64e6 / (W * H)));

  // ---- Drawing layer: a canvas covering the whole page, so ink scrolls with it ----
  const c = document.createElement("canvas");
  c.id = ID;
  c.width = W * dpr;
  c.height = H * dpr;
  Object.assign(c.style, {
    position: "absolute", left: "0", top: "0", width: W + "px", height: H + "px",
    zIndex: "2147483646", touchAction: "none", cursor: "crosshair",
  });
  // !important so the page's own CSS can't resize or shift the layer
  for (const [k, v] of [["width", W + "px"], ["height", H + "px"], ["max-width", "none"],
    ["max-height", "none"], ["margin", "0"], ["padding", "0"]]) c.style.setProperty(k, v, "important");
  d.appendChild(c);
  const x = c.getContext("2d");
  x.scale(dpr, dpr);
  x.lineCap = x.lineJoin = "round";

  // ---- Dashed outline shown while drawing a loop with the area eraser ----
  const NS = "http://www.w3.org/2000/svg";
  const sv = document.createElementNS(NS, "svg");
  sv.setAttribute("width", W);
  sv.setAttribute("height", H);
  Object.assign(sv.style, { position: "absolute", left: "0", top: "0", zIndex: "2147483646", pointerEvents: "none" });
  const pl = document.createElementNS(NS, "polyline");
  pl.setAttribute("fill", "rgba(120,120,120,.15)");
  pl.setAttribute("stroke", "#888");
  pl.setAttribute("stroke-dasharray", "6 4");
  pl.setAttribute("stroke-width", "1.5");
  sv.appendChild(pl);
  d.appendChild(sv);

  // ---- State ----
  let on = true;          // drawing mode on, or clicks pass through to the page
  let mode = "pen";       // "pen" | "erase" | "lasso"
  let col = "#e11d48";
  let cur = null;         // last point of the current stroke
  let pts = null;         // points of the current lasso loop
  let pid = null;         // pointer that is currently drawing
  let penSeen = false;    // once a stylus is used, ignore touch (palm rejection)

  // ---- Toolbar ----
  const bar = document.createElement("div");
  Object.assign(bar.style, {
    position: "fixed", right: "12px", bottom: "12px", zIndex: "2147483647", display: "flex", gap: "4px",
    padding: "6px", background: "#222", borderRadius: "10px", font: "13px system-ui,sans-serif",
    boxShadow: "0 4px 14px rgba(0,0,0,.35)",
  });
  const btn = (label, title, onClick) => {
    const e = document.createElement("button");
    e.textContent = label;
    e.title = title;
    Object.assign(e.style, {
      border: "0", borderRadius: "6px", padding: "5px 8px", cursor: "pointer",
      background: "#444", color: "#fff", font: "inherit",
    });
    e.onclick = onClick;
    bar.appendChild(e);
    return e;
  };

  const toggle = btn("✏️ On", "Drawing on/off (Alt+D)", () => {
    on = !on;
    c.style.pointerEvents = on ? "auto" : "none";
    toggle.textContent = on ? "✏️ On" : "🖱️ Off";
  });
  const setMode = (m) => {
    mode = m;
    eraseBtn.style.outline = m === "erase" ? "2px solid #fff" : "";
    lassoBtn.style.outline = m === "lasso" ? "2px solid #fff" : "";
  };
  [["#e11d48", "Red"], ["#3b82f6", "Blue"], ["#22c55e", "Green"]].forEach(([k, name]) => {
    btn("●", name, () => { col = k; setMode("pen"); }).style.color = k;
  });
  const eraseBtn = btn("🧽", "Eraser", () => setMode(mode === "erase" ? "pen" : "erase"));
  const lassoBtn = btn("⭕", "Area eraser: circle ink to delete it", () => setMode(mode === "lasso" ? "pen" : "lasso"));
  btn("Clear", "Clear all ink", () => x.clearRect(0, 0, W, H));
  btn("✕", "Close (Alt+Shift+D)", () => close());
  d.appendChild(bar);

  // ---- Drawing ----
  const P = (e) => {
    const r = c.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  function stroke(from, to, e) {
    const erasing = mode === "erase" || (e.buttons & 32); // 32 = stylus eraser end
    x.globalCompositeOperation = erasing ? "destination-out" : "source-over";
    x.strokeStyle = col;
    x.lineWidth = erasing ? 44 : e.pointerType === "pen" ? 1 + (e.pressure || 0.5) * 3 : 2.5;
    x.beginPath();
    x.moveTo(from[0], from[1]);
    x.lineTo(to[0], to[1]);
    x.stroke();
  }

  c.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "pen") penSeen = true;
    if (penSeen && e.pointerType === "touch") return;
    if (e.pointerType === "mouse" && e.button !== 0) return; // left button only
    if (cur && e.pointerType !== "pen") return;              // ignore extra fingers
    pid = e.pointerId;
    c.setPointerCapture(e.pointerId);
    cur = P(e);
    pts = mode === "lasso" ? [cur] : null;
    if (mode !== "lasso") stroke(cur, [cur[0] + 0.01, cur[1]], e); // a tap leaves a dot
    e.preventDefault();
  });

  c.addEventListener("pointermove", (e) => {
    if (!cur || e.pointerId !== pid) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const v of evs.length ? evs : [e]) {
      const p = P(v);
      if (mode === "lasso") { pts.push(p); cur = p; continue; }
      stroke(cur, p, v);
      cur = p;
    }
    if (mode === "lasso" && pts) pl.setAttribute("points", pts.map((q) => q.join(",")).join(" "));
  });

  const up = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    if (mode === "lasso" && pts && pts.length > 2) {
      // Erase everything inside the loop
      x.save();
      x.beginPath();
      x.moveTo(pts[0][0], pts[0][1]);
      pts.forEach((q) => x.lineTo(q[0], q[1]));
      x.closePath();
      x.globalCompositeOperation = "destination-out";
      x.fill();
      x.restore();
    }
    pts = null;
    pl.setAttribute("points", "");
    cur = null;
  };
  c.addEventListener("pointerup", up);
  c.addEventListener("pointercancel", up);

  // Alt+D switches drawing on/off without closing
  const onKey = (e) => {
    if (e.altKey && !e.shiftKey && e.code === "KeyD") { e.preventDefault(); toggle.click(); }
  };
  addEventListener("keydown", onKey, true);

  function close() {
    c.remove(); sv.remove(); bar.remove();
    removeEventListener("keydown", onKey, true);
    delete window.__rinkClose;
  }
  window.__rinkClose = close;
})();
