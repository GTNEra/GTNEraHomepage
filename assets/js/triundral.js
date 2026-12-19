(() => {
  const root = document.getElementById("gtnera-transparent-process"),
    canvas = root.querySelector("canvas"),
    ctx = canvas.getContext("2d");
  let W = 600,
    H = 350,
    stage = 0,
    view = "all",
    t = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const details = [
    "Coupled flows circulate within one interaction cycle. Exchange alone does not establish development.",
    "The crossing marks a potential RPN. An evaluated resonance-associated outcome is denoted Q_res.",
    "Only part of an outcome may remain relevant and accessible: Q_ret. Fading points represent loss.",
    "Retained contributions join a persistent state: M_acc. Preservation and integration are different steps.",
    "The next state is evaluated separately. Δz may be positive, zero or negative; τ = U/K is a distinct resource-efficiency measure.",
  ];
  const layers = {
    all: "",
    ontology: "Ontology: participants, outcomes and system states.",
    topology:
      "Topology: interaction paths and continuity between retained contributions.",
    architecture:
      "Architecture: the chosen system boundary and persistence layer.",
    dynamics:
      "Dynamics: formation, partial loss, retention and integration across the cycle.",
  };
  function update() {
    root.querySelector(".detail").textContent =
      view === "all" ? details[stage] : layers[view] + " " + details[stage];
    root
      .querySelectorAll("[data-stage]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", +b.dataset.stage === stage),
      );
    root
      .querySelectorAll("[data-view]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === view));
  }
  root.querySelectorAll("[data-stage]").forEach(
    (b) =>
      (b.onclick = () => {
        stage = +b.dataset.stage;
        update();
        draw();
      }),
  );
  root.querySelectorAll("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        view = b.dataset.view;
        update();
        draw();
      }),
  );
  const largeScreen = matchMedia("(min-width: 1024px)");
  let desktop = false;
  largeScreen.addEventListener("change", resize);
  function resize() {
    W = canvas.clientWidth;
    desktop = largeScreen.matches && W >= 500;
    H = desktop ? 428 : W < 450 ? 300 : 350;
    canvas.style.height = H + "px";
    canvas.width = W * 2;
    canvas.height = H * 2;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    draw();
  }
  new ResizeObserver(resize).observe(root);
  function project(x, y, z) {
    const a = -0.19;
    let X = x * Math.cos(a) - y * Math.sin(a),
      Y = x * Math.sin(a) + y * Math.cos(a);
    return [W / 2 + X * W * 0.35, H * 0.48 + Y * H * 0.23 - z * H * 0.3];
  }
  function path(points, color, width = 1, fill = null) {
    ctx.beginPath();
    points.forEach((p, i) => {
      const a = project(...p);
      i ? ctx.lineTo(...a) : ctx.moveTo(...a);
    });
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function node(p, color, size = 3, alpha = 1) {
    const a = project(...p);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (desktop) size *= 1.24;
    ctx.shadowBlur = size * (desktop ? 2.5 : 4);
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(a[0], a[1], size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function label(p, s, color = "#a8bad0", dy = 0) {
    const a = project(...p);
    ctx.fillStyle = color;
    ctx.font = desktop ? "600 14px Arial" : "12px Arial";
    ctx.textAlign = "center";
    if (desktop) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#101f34";
      ctx.strokeText(s, a[0], a[1] + dy, W * 0.76);
    }
    ctx.fillText(s, a[0], a[1] + dy, W * 0.76);
  }
  function loop(a) {
    return [Math.sin(a), Math.sin(2 * a) * 0.63, 0];
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const grad = ctx.createRadialGradient(
      W / 2,
      H * 0.45,
      0,
      W / 2,
      H * 0.45,
      W * 0.6,
    );
    grad.addColorStop(0, "#17243a");
    grad.addColorStop(1, "#101f34");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    const shell = view === "architecture" ? 0.95 : desktop ? 0.62 : 0.48;
    for (let j = 0; j < 18; j++) {
      let a = (j / 17) * Math.PI;
      let pts = [];
      for (let i = 0; i <= 85; i++) {
        let b = (i / 85) * 2 * Math.PI;
        pts.push([
          1.26 * Math.sin(a) * Math.cos(b),
          0.93 * Math.sin(a) * Math.sin(b),
          0.59 * Math.cos(a),
        ]);
      }
      path(pts, `rgba(137,176,219,${shell * 0.24})`, desktop ? 0.9 : 0.7);
    }
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI;
      const pts = [];
      for (let i = 0; i <= 80; i++) {
        const b = (i / 80) * Math.PI * 2;
        pts.push([
          1.26 * Math.cos(b) * Math.cos(a),
          0.93 * Math.cos(b) * Math.sin(a),
          0.59 * Math.sin(b),
        ]);
      }
      path(pts, `rgba(137,176,219,${shell * 0.38})`, desktop ? 0.9 : 0.7);
    }
    const faint = view === "ontology" ? 0.3 : 1;
    for (let half = 0; half < 2; half++) {
      const pts = [];
      for (let i = 0; i <= 100; i++)
        pts.push(loop(half * Math.PI + (i / 100) * Math.PI));
      path(
        pts,
        half
          ? `rgba(97,182,255,${faint * (desktop ? 0.86 : 0.6)})`
          : `rgba(255,171,105,${faint * (desktop ? 0.86 : 0.6)})`,
        desktop ? 2.2 : 1.5,
      );
    }
    if (view !== "architecture") {
      for (let k = 0; k < 30; k++) {
        const a = ((k / 30) * Math.PI * 2 + t * 0.45) % (2 * Math.PI);
        node(loop(a), a < Math.PI ? "#ffab69" : "#61b6ff", 1.8);
      }
    }
    node([-1, 0, 0], "#61b6ff", 7);
    node([1, 0, 0], "#ffab69", 7);
    label([-1, 0, 0], "Human", "#a9d6ff", -26);
    label([1, 0, 0], "AI", "#ffd0aa", -26);
    node(
      [0, 0, 0],
      stage > 0 ? "#d4beff" : "#849bb8",
      stage > 0 ? 6 + Math.sin(t * 2) * 1 : 3,
    );
    label(
      [0, 0, 0],
      stage > 0 ? "RPN · Q_res" : "Potential RPN",
      "#cfbaff",
      desktop ? -74 : -64,
    );
    if (stage >= 1) {
      for (let k = 0; k < 16; k++) {
        const a = k * 2.399;
        let spread = stage === 1 ? 0.19 : stage === 2 ? 0.4 : 0.14;
        let p = [
          Math.cos(a) * spread,
          Math.sin(a) * spread,
          stage >= 3 ? -0.48 : 0.12 + Math.sin(a * 2) * 0.12,
        ];
        let kept = k % 3 === 0;
        if (stage >= 2 && !kept) {
          p = [Math.cos(a) * 0.8, Math.sin(a) * 0.65, 0.1];
          node(p, "#a0b3ca", 1.6, 0.16);
        } else {
          node(p, kept && stage >= 2 ? "#be96ff" : "#cddaf3", kept ? 3 : 2);
          if (stage >= 3 && kept) {
            path([[0, 0, 0], p], "rgba(190,150,255,.23)");
            path(
              [
                p,
                [
                  Math.cos(a + 2.399) * spread,
                  Math.sin(a + 2.399) * spread,
                  -0.48,
                ],
              ],
              "rgba(190,150,255,.55)",
            );
          }
        }
      }
    }
    if (stage >= 2) {
      const pts = [];
      for (let i = 0; i <= 70; i++) {
        const a = (i / 70) * 2 * Math.PI;
        pts.push([Math.cos(a) * 0.5, Math.sin(a) * 0.36, -0.48]);
      }
      path(pts, "rgba(190,150,255,.4)", 1, "rgba(190,150,255,.035)");
      label(
        [0, 0, -0.48],
        stage >= 3 ? "Integrated state · M_acc" : "Retained outcomes · Q_ret",
        "#d0b9f6",
        desktop ? 76 : 32,
      );
    }
    if (view === "architecture") {
      label([0, 0, 0.65], "System boundary", "#b7c8dd", -32);
    }
    if (stage === 4) {
      ctx.font = desktop ? "600 14px Arial" : "12px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#d7e3f3";
      ctx.fillText(
        "Sₙ → Sₙ₊₁    ·    Δz: assessed independently",
        W / 2,
        H - 24,
        W - 18,
      );
    } else {
      ctx.font = desktop ? "13px Arial" : "11px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#bbcce1";
      ctx.fillText(
        "Horizontal interaction cycle · illustrative geometry",
        W / 2,
        H - 24,
        W - 18,
      );
    }
  }

  const pause = root.querySelector(".pause");
  let visible = false,
    paused = reduced.matches,
    frame,
    previous = 0;
  function animate(ms) {
    if (ms - previous >= 45) {
      t += Math.min(ms - previous, 80) / 1000;
      previous = ms;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    pause.textContent = paused ? "Play motion" : "Pause motion";
    if (visible && !paused && !document.hidden)
      frame = requestAnimationFrame(animate);
  }
  pause.onclick = () => {
    paused = !paused;
    syncMotion();
  };
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    syncMotion();
  });
  document.addEventListener("visibilitychange", syncMotion);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncMotion();
  }).observe(canvas);
  update();
  resize();
  syncMotion();
})();
