/* Shared behaviour for every page: menu, theme, scroll ring, the project showcase and its demos. */
(function () {
  "use strict";
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── photo reveal: open each page with a band of the photo showing; scrolling up from there shows all of it ── */
  const paper = $(".page");
  const bandHeight = () => Math.min(280, Math.max(150, innerHeight * 0.27));
  const basePos = () => paper ? Math.max(0, paper.offsetTop - bandHeight()) : 0;
  const jump = (y, smooth) => scrollTo({ top: y, behavior: smooth && !calm ? "smooth" : "instant" });
  if (paper) {
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (!location.hash && (!nav || nav.type === "navigate")) jump(basePos(), false);   // reloads and back/forward keep their own position
    const pb = document.createElement("button"); pb.type = "button"; pb.className = "photo-btn"; paper.prepend(pb);
    const label = () => { pb.textContent = scrollY < basePos() * 0.5 ? "Back to the page" : "See the whole photo"; };
    pb.addEventListener("click", () => jump(scrollY < basePos() * 0.5 ? basePos() : 0, true));
    addEventListener("scroll", label, { passive: true }); addEventListener("resize", label); label();
  }

  /* ── theme: auto, light or dark, remembered per browser ── */
  const store = { get() { try { return localStorage.getItem("theme"); } catch (e) { return null; } },
                  set(v) { try { v ? localStorage.setItem("theme", v) : localStorage.removeItem("theme"); } catch (e) {} } };
  function applyTheme(v) {
    if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme;
    $$(".theme button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.theme || "") === (v || ""))));
    window.dispatchEvent(new Event("themechange"));
  }
  applyTheme(store.get());
  $$(".theme button").forEach(b => b.addEventListener("click", () => { store.set(b.dataset.theme); applyTheme(b.dataset.theme); }));

  /* ── floating menu ── */
  const btn = $("#menuBtn"), drawer = $("#drawer"), scrim = $("#scrim");
  if (btn && drawer) {
    const setOpen = open => {
      document.body.classList.toggle("menu-open", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (open) { const first = $("a", drawer); first && first.focus(); } else if (drawer.contains(document.activeElement)) btn.focus();
    };
    btn.addEventListener("click", () => setOpen(!document.body.classList.contains("menu-open")));
    scrim.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false); });
    $$("a", drawer).forEach(a => a.addEventListener("click", () => setOpen(false)));
    const ring = () => { const base = basePos(), max = document.documentElement.scrollHeight - innerHeight - base;   // progress counts from the page's opening position
      btn.style.setProperty("--p", max > 0 ? Math.min(100, Math.max(0, (scrollY - base) / max * 100)).toFixed(1) : 0); };
    addEventListener("scroll", ring, { passive: true }); addEventListener("resize", ring); ring();
  }

  /* ── demo: pipeline stages ── */
  const STAGES = [
    ["3D asset", "2025", "Asset preparation in Blender: materials, UVs, part hierarchy and articulation.", "render-ready 3D models"],
    ["Blender render", "2026", "Scene planning, terrain from elevation data, camera sampling by distance and field of view.", "RGB, metric depth, instance masks, per-object metadata"],
    ["Condition extraction", "2026", "Per-object condition maps and text prompts written by a vision-language model.", "condition maps and text prompts"],
    ["Generative inference", "2026", "A diffusion model conditioned on the maps and the prompt.", "photo-real synthetic images"],
    ["Filtering and labeling", "2026", "Automated checks, a web labeling UI with starter boxes, QA rounds.", "filtered, labeled set"],
    ["Delivery", "2026", "Per-release packaging: delivery format, integrity records, release checks.", "release"]];
  function pipelineDemo(root) {
    root.innerHTML = '<p class="cap">The six stages in order. Purple is the stage I owned in 2025, teal the ones I owned in 2026.</p><div class="chips"></div><p class="readout" aria-live="polite"></p>';
    const chips = $(".chips", root), out = $(".readout", root); let i = 0, t = null;
    STAGES.forEach((s, k) => { const b = document.createElement("button"); b.type = "button";
      b.style.setProperty("--own", s[1] === "2025" ? "var(--y25)" : "var(--accent)");
      b.innerHTML = "<b>0" + (k + 1) + "</b>" + s[0]; chips.appendChild(b);
      const pick = () => { stop(); show(k); }; b.addEventListener("click", pick); b.addEventListener("pointerenter", pick); b.addEventListener("focus", pick); });
    function show(k) { i = k; $$("button", chips).forEach((b, n) => b.setAttribute("aria-pressed", String(n === k)));
      out.innerHTML = "<b>" + STAGES[k][0] + ", owned in " + STAGES[k][1] + "</b>" + STAGES[k][2] + " <span>Output: " + STAGES[k][3] + ".</span>"; }
    function stop() { clearInterval(t); t = null; }
    show(0);
    return { start() { if (!calm && !t) t = setInterval(() => show((i + 1) % STAGES.length), 1900); }, stop };
  }

  /* ── demo: asset sync loop ── */
  const SYNC = ["Someone pushes an asset to the remote repository.",
    "A trigger asks for an update: a push notice, a periodic commit check, or a person pressing “check now”.",
    "The publisher syncs the local checkout with a fast-forward-only pull and downloads the large files.",
    "Changed assets are queued. Worker slots validate, build and verify each one.",
    "The publisher commits the results and pushes them back in batches."];
  function syncDemo(root) {
    const steps = $(".steps", root), out = $(".readout", root); let i = 0, t = null;
    SYNC.forEach((_, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = k + 1; b.setAttribute("aria-label", "Step " + (k + 1));
      steps.appendChild(b); const pick = () => { stop(); show(k); }; b.addEventListener("click", pick); b.addEventListener("pointerenter", pick); b.addEventListener("focus", pick); });
    function show(k) { i = k; $$("button", steps).forEach((b, n) => b.setAttribute("aria-pressed", String(n === k)));
      $$("[data-s]", root).forEach(el => el.classList.toggle("on", el.dataset.s.split(" ").includes(String(k + 1))));
      out.innerHTML = "<b>Step " + (k + 1) + " of 5</b>" + SYNC[k]; }
    function stop() { clearInterval(t); t = null; }
    show(0);
    return { start() { if (!calm && !t) t = setInterval(() => show((i + 1) % SYNC.length), 2300); }, stop };
  }

  /* ── demo: depth normalization on a toy scene ──
     A box truck on flat ground, seen by an orthographic camera. Only the camera pitch changes. */
  const TRUCK = [[-4.2, .55, -1.1, 4.2, 1.05, 1.1], [-4.2, 1.05, -1.25, 1.6, 3.5, 1.25], [1.9, 1.05, -1.2, 4.1, 2.9, 1.2],
    [-3.6, 0, .85, -2.6, 1, 1.25], [-3.6, 0, -1.25, -2.6, 1, -.85], [-2.4, 0, .85, -1.4, 1, 1.25], [-2.4, 0, -1.25, -1.4, 1, -.85],
    [2.4, 0, .85, 3.4, 1, 1.25], [2.4, 0, -1.25, 3.4, 1, -.85]];
  function depthDemo(root) {
    const W = 240, H = 150, N = W * H, VW = 12.5, VH = VW * H / W, AZ = 34 * Math.PI / 180;
    root.innerHTML = '<p class="cap">A toy scene: a box truck on flat ground. Drag the pitch and watch how many gray levels land on the truck.</p>' +
      '<div class="dd-grid">' + ["Camera view", "Min-max over the box", "Min-max over the mask"].map((t, k) =>
        '<figure><canvas width="' + W + '" height="' + H + '"></canvas><figcaption>' + t + (k ? '<b class="' + (k === 1 ? "bad" : "good") + '"></b>' : "<b></b>") + "</figcaption></figure>").join("") + "</div>" +
      '<div class="dd-ctl"><output></output><input type="range" min="1" max="20" step="0.1" value="18.7" aria-label="Camera pitch, degrees below horizontal"><p class="stat"></p></div>';
    const cv = $$("canvas", root).map(c => c.getContext("2d")), labels = $$("figcaption b", root), slider = $("input", root),
      outp = $("output", root), stat = $(".stat", root), img = cv.map(c => c.createImageData(W, H)),
      depth = new Float32Array(N), face = new Uint8Array(N);
    function render(deg) {
      const th = deg * Math.PI / 180, ct = Math.cos(th), st = Math.sin(th);
      const p = [ct * Math.cos(AZ), st, ct * Math.sin(AZ)], f = [-p[0], -p[1], -p[2]];
      let r = [-f[2], 0, f[0]]; const rl = Math.hypot(r[0], r[2]); r = [r[0] / rl, 0, r[2] / rl];           // f × Y
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];        // r × f
      const c0 = [p[0] * 2000, 1.75 + p[1] * 2000, p[2] * 2000];
      let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
        const a = ((i + .5) / W - .5) * VW, b = (.5 - (j + .5) / H) * VH;
        const o = [c0[0] + r[0] * a + u[0] * b, c0[1] + u[1] * b, c0[2] + r[2] * a + u[2] * b];
        let best = -o[1] / f[1], hit = 0;                                                                // ground plane y = 0
        for (let k = 0; k < TRUCK.length; k++) { const B = TRUCK[k]; let tn = -1e9, tf = 1e9, ax = 0;
          for (let d = 0; d < 3; d++) { const inv = 1 / f[d]; let t1 = (B[d] - o[d]) * inv, t2 = (B[d + 3] - o[d]) * inv;
            if (t1 > t2) { const s = t1; t1 = t2; t2 = s; } if (t1 > tn) { tn = t1; ax = d + 1; } if (t2 < tf) tf = t2; }
          if (tn <= tf && tn > 0 && tn < best) { best = tn; hit = ax; } }
        const n = j * W + i; depth[n] = best; face[n] = hit;
        if (hit) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
      }
      let bmin = 1e9, bmax = -1e9, mmin = 1e9, mmax = -1e9, gmin = 1e9, gmax = -1e9;
      for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const n = j * W + i, d = depth[n];
        if (d < bmin) bmin = d; if (d > bmax) bmax = d;
        if (face[n]) { if (d < mmin) mmin = d; if (d > mmax) mmax = d; } else { if (d < gmin) gmin = d; if (d > gmax) gmax = d; } }
      const boxSet = new Set(), maskSet = new Set(), shade = [0, 150, 205, 110];
      for (let n = 0; n < N; n++) { const i = n % W, j = (n / W) | 0, q = n * 4, inBox = i >= x0 && i <= x1 && j >= y0 && j <= y1, d = depth[n];
        const gb = Math.round(255 * (bmax - d) / (bmax - bmin || 1)), gm = Math.round(255 * (mmax - d) / (mmax - mmin || 1));
        if (face[n]) { boxSet.add(gb); maskSet.add(gm); }
        const edge = inBox && (i === x0 || i === x1 || j === y0 || j === y1);
        const v = face[n] ? shade[face[n]] : 226 - Math.min(40, (d - bmin) * .12);
        img[0].data[q] = edge ? 220 : face[n] ? v * .55 : v; img[0].data[q + 1] = edge ? 60 : face[n] ? v * .78 : v; img[0].data[q + 2] = edge ? 50 : face[n] ? v * .82 : v + 4; img[0].data[q + 3] = 255;
        const b = inBox ? gb : 0, m = face[n] ? gm : 0;
        img[1].data[q] = img[1].data[q + 1] = img[1].data[q + 2] = b; img[1].data[q + 3] = 255;
        img[2].data[q] = img[2].data[q + 1] = img[2].data[q + 2] = m; img[2].data[q + 3] = 255; }
      cv.forEach((c, k) => c.putImageData(img[k], 0, 0));
      labels[0].textContent = "pitch −" + deg.toFixed(1) + "°";
      labels[1].textContent = boxSet.size + " gray levels on the truck";
      labels[2].textContent = maskSet.size + " gray levels on the truck";
      outp.textContent = "Camera pitch −" + deg.toFixed(1) + "°";
      stat.textContent = "Inside the box: " + (gmax - gmin).toFixed(0) + " m of ground against " + (mmax - mmin).toFixed(1) + " m of truck.";
    }
    let raf = null, dir = -1, last = 0, touched = false;
    const stop = () => { cancelAnimationFrame(raf); raf = null; };
    slider.addEventListener("input", () => { touched = true; stop(); render(+slider.value); });
    function sweep(ts) { raf = requestAnimationFrame(sweep); if (ts - last < 70) return; last = ts;
      let v = +slider.value; v += dir * Math.max(.08, v * .022); if (v <= 1) { v = 1; dir = 1; } if (v >= 20) { v = 20; dir = -1; }
      slider.value = v; render(v); }
    render(+slider.value);
    return { start() { if (!calm && !touched && !raf) raf = requestAnimationFrame(sweep); }, stop };
  }

  /* ── demo: labeling screenshots ── */
  function shotsDemo(root) {
    const imgEl = $("img", root), tabs = $$(".tabs button", root);
    const pick = b => { tabs.forEach(t => t.setAttribute("aria-pressed", String(t === b))); imgEl.src = b.dataset.src; imgEl.alt = b.dataset.alt; };
    tabs.forEach(b => { b.addEventListener("click", () => pick(b)); b.addEventListener("pointerenter", () => pick(b)); b.addEventListener("focus", () => pick(b)); });
    return { start() {}, stop() {} };
  }

  /* ── demo: two-expert denoising schedule ── */
  function scheduleDemo(root) {
    root.innerHTML = '<p class="cap">40 denoising steps shared by two experts. Drag to step through them.</p><div class="sched"></div>' +
      '<div class="sched-key"><span>σ 1.0</span><span>handoff, σ 0.68</span><span>0</span></div>' +
      '<input type="range" min="0" max="40" step="1" value="0" aria-label="Denoising step"><p class="readout" aria-live="off"></p>';
    const bar = $(".sched", root), slider = $("input", root), out = $(".readout", root);
    for (let k = 0; k < 40; k++) bar.appendChild(document.createElement("i"));
    const cells = $$("i", bar), sigma = k => { const s = 1 - k / 40; return 5 * s / (1 + 4 * s); };      // shift-5 schedule
    function show(k) { cells.forEach((c, n) => { c.className = n < k ? (n < 28 ? "hn" : "ln") : ""; if (n === k - 1) c.classList.add("now"); });
      let h, t;
      if (k === 0) { h = "Start: pure noise, σ 1.0"; t = "The sparse render and its reliability mask are the condition."; }
      else if (k < 28) { h = "Step " + k + " of 40, σ " + sigma(k).toFixed(2) + ": high-noise expert"; t = "Fills the unobserved regions. Before each step the noised render is pasted back into the observed region."; }
      else if (k === 28) { h = "Step 28, σ 0.68: handoff"; t = "The noisy state and the clean estimate x̂0 go to the low-noise expert."; }
      else if (k < 40) { h = "Step " + k + " of 40, σ " + sigma(k).toFixed(2) + ": low-noise expert"; t = "Repairs the full frame, conditioned on the first expert's clean estimate."; }
      else { h = "Step 40, σ 0: done"; t = "A 49-frame video, which a final 3DGS fit turns back into a scene."; }
      out.innerHTML = "<b>" + h + "</b>" + t; }
    let t = null, touched = false; const stop = () => { clearInterval(t); t = null; };
    slider.addEventListener("input", () => { touched = true; stop(); show(+slider.value); });
    show(0);
    return { start() { if (calm || touched || t) return; let hold = 0;
      t = setInterval(() => { let k = +slider.value; if (k === 28 || k === 40) { if (hold++ < 8) return; hold = 0; } k = k >= 40 ? 0 : k + 1; slider.value = k; show(k); }, 170); }, stop };
  }

  const MAKE = { pipeline: pipelineDemo, sync: syncDemo, depth: depthDemo, shots: shotsDemo, schedule: scheduleDemo };
  const demoOf = new Map();
  $$("[data-demo]").forEach(el => { const m = MAKE[el.dataset.demo]; if (m) demoOf.set(el, m(el)); });

  /* ── showcase: pointing at a project row shows its preview and runs its demo ── */
  const projs = $$(".proj");
  if (projs.length) {
    const wide = matchMedia("(min-width: 1000px)"); let timer = null;
    const run = () => projs.forEach(li => { const d = demoOf.get($("[data-demo]", li)); if (!d) return;
      (!wide.matches || li.classList.contains("active")) ? d.start() : d.stop(); });
    const activate = li => { projs.forEach(p => p.classList.toggle("active", p === li)); run(); };
    projs.forEach(li => { const row = $(".row", li);
      row.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; clearTimeout(timer); timer = setTimeout(() => activate(li), 90); });
      row.addEventListener("pointerleave", () => clearTimeout(timer));
      row.addEventListener("focus", () => activate(li)); });
    wide.addEventListener("change", run);
    activate(projs[0]);
  } else {
    // project pages: a demo runs while it is on screen
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { const d = demoOf.get(e.target); d && (e.isIntersecting ? d.start() : d.stop()); }), { threshold: .4 });
      demoOf.forEach((_, el) => io.observe(el)); }
  }

  /* ── labeling flow connectors (labeling page) ── */
  const flow = $("#flow"), svg = $("#wires");
  if (flow && svg) {
    const NS = "http://www.w3.org/2000/svg";
    const box = id => { const r = document.getElementById(id).getBoundingClientRect(), f = flow.getBoundingClientRect();
      return { l: r.left - f.left, r: r.right - f.left, t: r.top - f.top, b: r.bottom - f.top, cx: (r.left + r.right) / 2 - f.left }; };
    const draw = () => {
      svg.innerHTML = "<defs>" + ["step", "stats", "back"].map(k =>
        '<marker id="mk-' + k + '" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk-' + k + '" d="M0,0 L10,5 L0,10 z"/></marker>').join("") + "</defs>";
      svg.setAttribute("width", flow.offsetWidth); svg.setAttribute("height", flow.offsetHeight);
      const path = (d, k) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", d);
        p.setAttribute("class", "wire w-" + k); p.setAttribute("marker-end", "url(#mk-" + k + ")"); svg.appendChild(p); };
      for (let i = 1; i < 6; i++) { const a = box("c" + i), b = box("c" + (i + 1)), y = a.t + 48; path("M" + (a.r + 3) + "," + y + " L" + (b.l - 4) + "," + y, "step"); }
      const c6 = box("c6"), o1 = box("o1"), o2 = box("o2"), yb = c6.b + 26;
      path("M" + c6.cx + "," + (c6.b + 2) + " L" + c6.cx + "," + yb + " L" + o1.cx + "," + yb + " L" + o1.cx + "," + (o1.t - 4), "stats");
      path("M" + c6.cx + "," + yb + " L" + o2.cx + "," + yb + " L" + o2.cx + "," + (o2.t - 4), "stats");
      const c4 = box("c4"), ym = o2.b + 24;
      path("M" + o2.cx + "," + (o2.b + 2) + " L" + o2.cx + "," + ym + " L" + c4.cx + "," + ym + " L" + c4.cx + "," + (c4.b + 5), "back");
      const fb = $("#fb"); fb.style.left = (c4.cx + 14) + "px"; fb.style.top = (ym + 8) + "px";
    };
    draw();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
    if (window.ResizeObserver) new ResizeObserver(draw).observe(flow); else addEventListener("resize", draw);
  }
})();
