// Public profile order and links follow _data/partners.json. Questions are scripted.
(() => {
  const profiles = [
    [
      "Core",
      "Moderator, synthesis",
      "Moderation, Synthese",
      "What is your central claim, and what would falsify it?",
      "Was ist deine zentrale These, und wie ließe sie sich widerlegen?",
      "/gtnera/GTNEra/index.html",
    ],
    [
      "Kids",
      "Learning for children",
      "Lernen für Kinder",
      "How would you explain this to a ten-year-old?",
      "Wie würdest du das einem zehnjährigen Kind erklären?",
      "/gtnera/GTNEra-Kids/index.html",
    ],
    [
      "Edu",
      "Education and didactics",
      "Bildung und Didaktik",
      "Which learning objective can a participant demonstrate without assistance?",
      "Welches Lernziel kann ein Teilnehmer anschließend ohne Hilfe nachweisen?",
      "/gtnera/GTNEra-Edu/index.html",
    ],
    [
      "Juris",
      "Law and accountability",
      "Recht und Verantwortung",
      "Which decisions require independent review or explicit authority?",
      "Welche Entscheidungen brauchen eine unabhängige Prüfung oder ausdrückliche Befugnis?",
      "/gtnera/GTNEra-Juris/index.html",
    ],
    [
      "Polis",
      "Policy and society",
      "Politik und Gesellschaft",
      "Who benefits from this change, and who might be excluded?",
      "Wer profitiert von dieser Veränderung, und wer könnte ausgeschlossen werden?",
      "/gtnera/GTNEra-Polis/index.html",
    ],
    [
      "Visio",
      "Future scenarios",
      "Zukunftsszenarien",
      "What would change your assessment in three years?",
      "Was könnte deine Einschätzung in drei Jahren verändern?",
      "/gtnera/GTNEra-Visio/index.html",
    ],
    [
      "Love",
      "Relationships and communication",
      "Beziehungen und Kommunikation",
      "How does the approach affect trust between people?",
      "Wie beeinflusst dieser Ansatz das Vertrauen zwischen Menschen?",
      "/gtnera/GTNEra-Love/index.html",
    ],
    [
      "Health",
      "Health literacy",
      "Gesundheitskompetenz",
      "How would you separate a helpful suggestion from a clinical recommendation?",
      "Wie würdest du eine hilfreiche Anregung von einer klinischen Empfehlung unterscheiden?",
      "/gtnera/GTNEra-Health/index.html",
    ],
    [
      "Pets",
      "Animal care",
      "Tierwohl",
      "How does the system account for needs that cannot be expressed directly?",
      "Wie berücksichtigt das System Bedürfnisse, die nicht direkt geäußert werden können?",
      "/gtnera/GTNEra-Pets/index.html",
    ],
    [
      "Botanics",
      "Plants and ecosystems",
      "Pflanzen und Ökosysteme",
      "What would the feedback loop look like in a biological system?",
      "Wie sähe die Rückkopplung in einem biologischen System aus?",
      "/gtnera/GTNEra-Botanics/index.html",
    ],
    [
      "Öko",
      "Sustainability",
      "Nachhaltigkeit",
      "Did you include energy and resource use in the comparison?",
      "Hast du Energie- und Ressourcenverbrauch in den Vergleich einbezogen?",
      "/gtnera/GTNEra-Oeko/index.html",
    ],
    [
      "Govern",
      "Organizational governance",
      "Organisationssteuerung",
      "Who owns the decision when the AI makes a recommendation?",
      "Wer trägt die Verantwortung, wenn die KI eine Empfehlung ausspricht?",
      "/gtnera/GTNEra-Govern/index.html",
    ],
    [
      "Travel",
      "Travel and planning",
      "Reisen und Planung",
      "How would your approach adapt to changing constraints?",
      "Wie passt sich dein Ansatz an wechselnde Rahmenbedingungen an?",
      "/gtnera/GTNEra-Travel/index.html",
    ],
    [
      "Beauty",
      "Beauty and aesthetics",
      "Ästhetik und Beauty",
      "Can you distinguish an aesthetic preference from an objective criterion?",
      "Kannst du eine ästhetische Präferenz von einem objektiven Kriterium unterscheiden?",
      "/gtnera/GTNEra-Beauty/index.html",
    ],
    [
      "Mode",
      "Fashion and design",
      "Mode und Design",
      "How do you preserve individual creative intent?",
      "Wie bewahrst du die individuelle kreative Absicht?",
      "/gtnera/GTNEra-Mode/index.html",
    ],
    [
      "Music",
      "Music and creativity",
      "Musik und Kreativität",
      "How would you explain the difference between imitation and creative contribution?",
      "Wie würdest du den Unterschied zwischen Nachahmung und kreativem Beitrag erklären?",
      "/gtnera/GTNEra-Music/index.html",
    ],
    [
      "ContentCreate",
      "Content and communication",
      "Content und Kommunikation",
      "What is the one takeaway the audience should remember?",
      "Welche eine Kernaussage soll dem Publikum im Gedächtnis bleiben?",
      "/gtnera/GTNEra-ContentCreate/index.html",
    ],
    [
      "Mind",
      "Reflection and thinking",
      "Reflexion und Denken",
      "Which assumption did you revise during your preparation?",
      "Welche Annahme hast du bei deiner Vorbereitung revidiert?",
      "/gtnera/GTNEra-Mind/index.html",
    ],
    [
      "Tech",
      "Engineering and technology",
      "Technik und Engineering",
      "Which quality criteria must remain comparable before claiming an efficiency gain?",
      "Welche Qualitätskriterien müssen vergleichbar bleiben, bevor du einen Effizienzgewinn behauptest?",
      "/gtnera/GTNEra-Tech/index.html",
    ],
    [
      "Work",
      "Business and process design",
      "Wirtschaft und Prozesse",
      "When does saved time actually convert into measurable economic value?",
      "Wann wird eingesparte Zeit tatsächlich zu messbarem wirtschaftlichem Mehrwert?",
      "/gtnera/GTNEra-Work/index.html",
    ],
    [
      "Cosmetica",
      "Cosmetics and product knowledge",
      "Kosmetik und Produktwissen",
      "How do you verify product claims against the evidence?",
      "Wie prüfst du Produktaussagen anhand belastbarer Nachweise?",
      "/gtnera/GTNEra-Cosmetica/index.html",
    ],
    [
      "Guide",
      "Orientation and learning paths",
      "Orientierung und Lernpfade",
      "What would be a useful next step for a beginner?",
      "Was wäre ein sinnvoller nächster Schritt für Einsteiger?",
      "/gtnera/GTNEra-Guide/index.html",
    ],
    [
      "Sport",
      "Training and performance",
      "Training und Leistung",
      "What baseline and repeatable measurement would show improvement?",
      "Welche Ausgangsmessung und Wiederholungsprüfung würden eine Verbesserung zeigen?",
      "/gtnera/GTNEra-Sport/index.html",
    ],
    [
      "Kitchen",
      "Food and practical routines",
      "Küche und praktische Abläufe",
      "How would you turn the explanation into a repeatable routine?",
      "Wie würdest du die Erklärung in einen wiederholbaren Ablauf überführen?",
      "/gtnera/GTNEra-Kitchen/index.html",
    ],
    [
      "Ethos",
      "Ethics and critical reflection",
      "Ethik und kritische Reflexion",
      "What is the strongest objection to your proposal?",
      "Was ist der stärkste Einwand gegen deinen Vorschlag?",
      "/gtnera/GTNEra-Ethos/index.html",
    ],
  ];
  const translations = {
    de: {
      back: "Tetyana Mode Training",
      eyebrow: "Development Intelligence · Konzeptvorschau",
      intro:
        "25 fachlich spezialisierte AI-Partner. Eine virtuelle Bühne für Vorträge, fachliche Rückfragen und die Entwicklung eigener Kompetenzen.",
      status: "Öffentliche Demo · keine API-Aufrufe",
      stage: "Beispielseminar · virtuelle Bühne",
      topic:
        "Wie misst man den wirtschaftlichen Mehrwert von KI im Unternehmen?",
      speaker: "Tetyana Leyendecker · Beispielvortrag",
      mode: "Mikrofon aus",
      scripted: "Statisches Beispiel",
      host: "LER Cloud · Moderation (Konzept)",
      audience: "GTNEra® Expertenpanel",
      seats:
        "Profile antippen, um sie auszuwählen oder abzuwählen. Die Auswahl gilt nur für diese Demo. Zurücksetzen leert die Auswahl.",
      enter: "Demoraum betreten →",
      backHall: "← Zurück ins Foyer",
      flat: "2D-Sitzplan",
      hint: "Zum Umsehen ziehen. Mit Fokus im Raum: WASD zum Gehen, Pfeiltasten zum Umsehen. Tab verlässt die Steuerung.",
      west: "← Seitwärts",
      east: "Seitwärts →",
      left: "↶ Links",
      right: "Rechts ↷",
      forward: "Vorwärts",
      reverse: "Zurück",
      podium: "Bühne",
      home: "Übersicht",
      inspect:
        "Vorbereitetes Beispiel · Wähle einen Platz oder ein Profil im Menü für die Beispielfrage.",
      count: "Ausgewählt",
      jump: "Beispielfragen ansehen ↓",
      empty:
        "Wähle ein oder mehrere Profile aus, um die vorbereiteten Fragen zu lesen.",
      review: "Beispielfrage aus deiner Auswahl",
      perspective: "Fachperspektive · Beispiel",
      sample:
        "Beispiel einer möglichen Rückfrage (vorab geschrieben, nicht live generiert):",
      flow: "Ablauf eines Seminars",
      flowcaption:
        "Erkunde einen vorbereiteten Beispieldurchlauf. Es werden keine Aufnahmen, Anmeldedaten oder Modellanfragen verarbeitet.",
      next: "Nächster Schritt",
      reset: "Zurücksetzen",
      owner: "Privater Speaker-Modus",
      ownertext:
        "Nur für die Inhaberin. Aktivierung erst nach serverseitiger Authentifizierung, begrenztem API-Budget und Freigabe. Die öffentliche Demo hat keinen Zugriff auf das Mikrofon oder private Sitzungen.",
      locked: "Zutritt gesperrt · noch nicht verbunden",
      footer:
        "GTNEra® Research · Konzeptprototyp v0.1. Die dargestellten Fragen sind illustrative Beispiele, keine Antworten laufender AI-Agenten. Kein Nutzerkonto, kein API-Schlüssel, keine Speicherung von Vorträgen.",
      profile: "Profil",
      chosen: "Ausgewählt",
      steps: [
        "Thema und Lernziel definieren",
        "Unabhängiger Kurzvortrag",
        "Fachliche Rückfragen",
        "Feedback und Reflexion",
        "Wiederholung ohne AI-Unterstützung",
      ],
      details: [
        "Ziel: An einem Prüfauftrag zeigen, ob KI die Gesamtkosten senkt.",
        "Tetyana: „Mit KI dauert der Entwurf 20 statt 60 Minuten. Die Prüfung dauert 30 statt 10 Minuten.“",
        "„Wie viel Zeit bleibt nach der Prüfung tatsächlich übrig?“ Wähle weitere Profile für zusätzliche Fragen.",
        "LER Cloud: „Die Gesamtzeit sinkt von 70 auf 50 Minuten. Für eine Kostenbilanz fehlen noch Lizenzkosten und Angaben zur Qualität.“",
        "Ohne KI: Ein zweiter Auftrag spart 15 Minuten beim Entwurf und braucht 20 Minuten mehr Prüfung. Ergebnis: fünf Minuten Mehraufwand.",
      ],
    },
    en: {
      back: "Tetyana Mode Training",
      eyebrow: "Development Intelligence · Concept preview",
      intro:
        "25 specialized AI partners. A virtual stage for presentations, expert questions and the development of your own competencies.",
      status: "Public demo · no API calls",
      stage: "Sample seminar · virtual stage",
      topic: "How do we measure the economic value of AI in a business?",
      speaker: "Tetyana Leyendecker · sample presentation",
      mode: "Microphone off",
      scripted: "Scripted example",
      host: "LER Cloud · moderation (concept)",
      audience: "GTNEra® expert panel",
      seats:
        "Tap profiles to select or remove them. Your choices apply only to this demo. Reset clears your selection.",
      enter: "Enter Demo Room →",
      backHall: "← Back to foyer",
      flat: "2D seating plan",
      hint: "Drag to look around. Focus the room to walk with WASD and look with arrow keys. Tab leaves the controls.",
      west: "← Sidestep",
      east: "Sidestep →",
      left: "↶ Left",
      right: "Right ↷",
      forward: "Forward",
      reverse: "Back",
      podium: "Stage",
      home: "Overview",
      inspect:
        "Scripted demo · Choose a seat or a profile in the menu to read its example question.",
      count: "Selected",
      jump: "Review example questions ↓",
      empty: "Select one or more profiles to read their prewritten questions.",
      review: "Example question from your selection",
      perspective: "Expert perspective · example",
      sample:
        "Example of a possible question (prewritten, not generated live):",
      flow: "Seminar flow",
      flowcaption:
        "Explore a prepared sample session. No recordings, credentials or model requests are processed.",
      next: "Next step",
      reset: "Reset",
      owner: "Private speaker mode",
      ownertext:
        "Owner only. Activation requires server-side authentication, API spending limits and approval. The public demo cannot access your microphone or private sessions.",
      locked: "Access locked · not connected",
      footer:
        "GTNEra® Research · concept prototype v0.1. The questions are illustrative examples, not outputs from running AI agents. No user account, no API key, no presentation storage.",
      profile: "Profile",
      chosen: "Selected",
      steps: [
        "Define topic and learning goal",
        "Independent short presentation",
        "Expert questions",
        "Feedback and reflection",
        "Repeat without AI assistance",
      ],
      details: [
        "Goal: use a review task to show whether AI reduces total cost.",
        "Tetyana: “With AI, drafting takes 20 minutes instead of 60. Review takes 30 minutes instead of 10.”",
        "“How much time do we actually save after review?” Select other profiles to explore their questions.",
        "LER Cloud: “Total time falls from 70 to 50 minutes. To assess cost, we still need licence fees and quality checks.”",
        "Without AI, assess a second case. Drafting saves 15 minutes but review adds 20. The task takes five minutes longer overall.",
      ],
    },
  };
  const panel = new Set();
  const review = document.getElementById("review");
  let selected,
    step = 0;

  function toggle(i) {
    if (panel.delete(i)) {
      if (selected === i) selected = [...panel].at(-1);
    } else {
      panel.add(i);
      selected = i;
    }
    review.replaceChildren(
      ...Array.from(panel, (id) => new Option("GTNEra " + profiles[id][0], id)),
    );
    render();
  }

  review.addEventListener("change", () => {
    selected = Number(review.value);
    render();
  });

  const byId = (id) => document.getElementById(id);
  const hall = byId("hall"),
    foyer = byId("foyer"),
    enter = byId("enter"),
    back = byId("back");
  const canvas = byId("walk"),
    map = byId("places"),
    flat = byId("flat");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let engine,
    failed = false,
    drag;
  function showMap() {
    hall.classList.add("map");
    byId("navigation").hidden = true;
    byId("hint").hidden = true;
    byId("screenTitle").hidden = false;
    byId("screenTitle").removeAttribute("style");
    for (const el of map.children) {
      el.hidden = false;
      el.removeAttribute("style");
    }
    flat.hidden = failed || motion.matches;
    flat.setAttribute("aria-pressed", "true");
  }
  function unavailable() {
    failed = true;
    showMap();
  }
  function showScene() {
    if (failed || motion.matches) return showMap();
    try {
      engine ||= createHall(canvas, unavailable);
      if (!engine) return unavailable();
      hall.classList.remove("map");
      byId("navigation").hidden = false;
      byId("hint").hidden = false;
      flat.hidden = false;
      flat.setAttribute("aria-pressed", "false");
      engine.setSeats([...map.children]);
    } catch {
      unavailable();
    }
  }
  motion.addEventListener("change", () => {
    if (!hall.hidden) showMap();
  });
  flat.onclick = () =>
    hall.classList.contains("map") ? showScene() : showMap();
  enter.onclick = () => {
    if (!panel.size) return;
    map.replaceChildren(
      ...Array.from(panel, (id) => {
        const button = document.createElement("button");
        button.dataset.id = id;
        button.title = profiles[id][0];
        button.setAttribute("aria-label", "GTNEra " + profiles[id][0]);
        button.append(
          byId("seats").children[id].querySelector("img").cloneNode(),
          profiles[id][0],
        );
        button.onclick = () => {
          selected = id;
          render();
          byId("review").focus();
        };
        return button;
      }),
    );
    foyer.hidden = true;
    hall.hidden = false;
    byId("seminar").classList.add("inside");
    render();
    showScene();
    back.focus();
    hall.scrollIntoView({ block: "start" });
  };
  back.onclick = () => {
    hall.hidden = true;
    foyer.hidden = false;
    byId("seminar").classList.remove("inside");
    enter.focus();
    enter.scrollIntoView({ block: "center" });
  };
  byId("navigation").onclick = (e) => {
    if (e.target.dataset.key) engine.move(e.target.dataset.key);
  };
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const key = e.key.toLowerCase();
    if (
      [
        "w",
        "a",
        "s",
        "d",
        "arrowleft",
        "arrowright",
        "arrowup",
        "arrowdown",
        "home",
      ].includes(key)
    ) {
      e.preventDefault();
      engine.move(key);
    }
  };
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
    engine.look((drag[0] - e.clientX) * 0.006, (e.clientY - drag[1]) * 0.005);
    drag = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => (drag = null);

  function render() {
    const lang = document.documentElement.lang === "de" ? "de" : "en";
    const t = translations[lang];
    enter.disabled = !panel.size;
    canvas.setAttribute("aria-label", t.stage);
    for (const seat of map.children)
      seat.setAttribute(
        "aria-pressed",
        String(Number(seat.dataset.id) === selected),
      );
    document
      .querySelectorAll("#seminar [data-tr]")
      .forEach((el) => (el.textContent = t[el.dataset.tr]));
    document.getElementById("phase").textContent = t.steps[step];
    const box = document.getElementById("seats");
    profiles.forEach((p, i) => {
      let b = box.children[i];
      if (!b) {
        b = document.createElement("button");
        b.className = "seat";
        b.type = "button";
        const im = new Image();
        im.src = "/assets/images/" + (i + 1) + ".png";
        im.alt = "";
        const title = document.createElement("span");
        title.className = "label";
        title.textContent = p[0];
        const tag = document.createElement("span");
        tag.className = "view";
        b.append(im, title, tag);
        b.addEventListener("click", () => toggle(i));
        box.append(b);
      }
      b.setAttribute("aria-pressed", String(panel.has(i)));
      b.setAttribute(
        "aria-label",
        "GTNEra " + p[0] + ": " + p[lang === "de" ? 2 : 1],
      );
      b.lastElementChild.textContent = panel.has(i) ? t.chosen : t.profile;
    });
    document.getElementById("count").textContent =
      t.count + ": " + panel.size + " / " + profiles.length;
    document.querySelector(".review-link").hidden = !panel.size;
    document.getElementById("empty").hidden = !!panel.size;
    document.getElementById("details").hidden = !panel.size;
    if (panel.size) {
      review.value = selected;
      const p = profiles[selected];
      document.getElementById("expert-name").href = p[5];
      document.getElementById("expert-img").src =
        "/assets/images/" + (selected + 1) + ".png";
      document.getElementById("expert-name").textContent = "GTNEra " + p[0];
      document.getElementById("expert-role").textContent =
        p[lang === "de" ? 2 : 1];
      document.getElementById("expert-question").textContent =
        p[lang === "de" ? 4 : 3];
    }
    const st = document.getElementById("steps");
    st.replaceChildren(
      ...t.steps.map((s, i) => {
        const li = document.createElement("li");
        li.className = i === step ? "active" : "";
        const b = document.createElement("b");
        b.textContent = i + 1;
        li.append(b, document.createTextNode(s));
        if (i === step) li.setAttribute("aria-current", "step");
        return li;
      }),
    );
    document.getElementById("progress").style.width = (step + 1) * 20 + "%";
    document.getElementById("step-detail").textContent = t.details[step];
    document.getElementById("next").disabled = step === 4;
    document.getElementById("next").style.opacity = step === 4 ? ".55" : "1";
  }
  window.addEventListener("gtn-language", render);
  document.getElementById("next").addEventListener("click", () => {
    if (step < 4) {
      step++;
      render();
    }
  });
  document.getElementById("reset").addEventListener("click", () => {
    step = 0;
    if (!hall.hidden) back.click();
    panel.clear();
    selected = undefined;
    review.replaceChildren();
    render();
  });
  render();
})();
