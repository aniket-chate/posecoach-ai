(function () {
  const cfg = window.SITE_CONFIG || {};

  // 1. Hydrate configurable text and links from config.js
  function getNested(obj, path) {
    return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
  }

  function applyConfig() {
    if (cfg.brandName && cfg.brandTagline) {
      document.title = `${cfg.brandName} — ${cfg.brandTagline}`;
    }

    document.querySelectorAll("[data-config]").forEach((el) => {
      const key = el.getAttribute("data-config");
      if (key === "brandNameUpper" && cfg.brandName) {
        el.textContent = cfg.brandName.toUpperCase();
        return;
      }
      const val = getNested(cfg, key);
      if (typeof val === "string" && val.length > 0) {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-config-href]").forEach((el) => {
      const key = el.getAttribute("data-config-href");
      const val = getNested(cfg, key);
      if (typeof val === "string" && val.length > 0) {
        el.setAttribute("href", val);
      }
    });

    document.querySelectorAll("[data-config-src]").forEach((el) => {
      const key = el.getAttribute("data-config-src");
      const val = getNested(cfg, key);
      const fallback = el.nextElementSibling;

      el.addEventListener("load", () => {
        el.style.display = "block";
        if (fallback && fallback.classList.contains("card-svg-fallback")) {
          fallback.style.display = "none";
        }
      });

      el.addEventListener("error", () => {
        el.style.display = "none";
        if (fallback && fallback.classList.contains("card-svg-fallback")) {
          fallback.style.display = "flex";
        }
      });

      if (typeof val === "string" && val.length > 0) {
        el.style.display = "block";
        if (fallback && fallback.classList.contains("card-svg-fallback")) {
          fallback.style.display = "none";
        }
        el.setAttribute("src", encodeURI(val));
      } else {
        el.style.display = "none";
        if (fallback && fallback.classList.contains("card-svg-fallback")) {
          fallback.style.display = "flex";
        }
      }
    });
  }

  // 2. Demo video loader with graceful fallback
  function initDemoVideo() {
    const videoEl = document.getElementById("demoVideoEl");
    const iframeEl = document.getElementById("demoIframeEl");
    const fallbackEl = document.getElementById("videoFallback");

    if (!videoEl || !iframeEl || !fallbackEl) return;

    if (cfg.youtubeEmbedUrl) {
      videoEl.style.display = "none";
      iframeEl.src = cfg.youtubeEmbedUrl;
      iframeEl.style.display = "block";
      return;
    }

    const src = cfg.demoVideoSrc || "videos/video.mp4";
    videoEl.addEventListener("error", () => {
      videoEl.style.display = "none";
      fallbackEl.style.display = "flex";
    });
    videoEl.src = src;
  }

  // 3. Mobile menu & sticky launch pill
  function initNavigation() {
    const btn = document.getElementById("mobileMenuBtn");
    const drawer = document.getElementById("mobileDrawer");
    const sticky = document.getElementById("stickyLaunch");

    if (btn && drawer) {
      btn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        drawer.setAttribute("aria-hidden", String(!isOpen));
      });

      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          drawer.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
          drawer.setAttribute("aria-hidden", "true");
        });
      });
    }

    if (sticky) {
      window.addEventListener(
        "scroll",
        () => {
          const show = window.scrollY > 560;
          sticky.classList.toggle("visible", show);
          sticky.setAttribute("aria-hidden", String(!show));
        },
        { passive: true }
      );
    }
  }

  // 4. Hero live squat skeleton simulation
  function initHeroHudSimulation() {
    const boneTorso = document.getElementById("boneTorso");
    const boneThigh = document.getElementById("boneThigh");
    const boneShin = document.getElementById("boneShin");
    const boneArm = document.getElementById("boneArm");
    const jointHead = document.getElementById("jointHead");
    const jointShoulder = document.getElementById("jointShoulder");
    const jointHip = document.getElementById("jointHip");
    const jointKnee = document.getElementById("jointKnee");
    const jointHand = document.getElementById("jointHand");
    const angleCallout = document.getElementById("hudAngleCallout");
    const primaryAngleEl = document.getElementById("hudPrimaryAngle");
    const secondaryAngleEl = document.getElementById("hudSecondaryAngle");
    const formStatusEl = document.getElementById("hudFormStatus");
    const repCounterEl = document.getElementById("hudRepCounter");
    const voiceTextEl = document.getElementById("hudVoiceText");

    if (!boneTorso || !jointHip) return;

    let phase = 0;
    let reps = 8;
    let lastWasBottom = false;

    const cues = [
      '"Solid depth! Drive up cleanly through your heels."',
      '"Keep your chest proud — back angle looks locked in."',
      '"Two reps left in this set. Stay tight and control the descent!"',
    ];

    function lerp(a, b, t) {
      return a + (b - a) * t;
    }

    setInterval(() => {
      phase += 0.08;
      // Smooth 0 -> 1 -> 0 squat cycle
      const depth = (Math.sin(phase) + 1) / 2;

      const shoulderX = lerp(138, 122, depth);
      const shoulderY = lerp(52, 76, depth);
      const hipX = lerp(136, 108, depth);
      const hipY = lerp(114, 134, depth);
      const kneeX = lerp(142, 154, depth);
      const kneeY = lerp(164, 162, depth);
      const ankleX = 146;
      const ankleY = 212;
      const handX = lerp(160, 174, depth);
      const handY = lerp(96, 92, depth);

      boneTorso.setAttribute("x1", shoulderX);
      boneTorso.setAttribute("y1", shoulderY);
      boneTorso.setAttribute("x2", hipX);
      boneTorso.setAttribute("y2", hipY);

      boneThigh.setAttribute("x1", hipX);
      boneThigh.setAttribute("y1", hipY);
      boneThigh.setAttribute("x2", kneeX);
      boneThigh.setAttribute("y2", kneeY);

      boneShin.setAttribute("x1", kneeX);
      boneShin.setAttribute("y1", kneeY);
      boneShin.setAttribute("x2", ankleX);
      boneShin.setAttribute("y2", ankleY);

      boneArm.setAttribute("x1", shoulderX);
      boneArm.setAttribute("y1", shoulderY + 6);
      boneArm.setAttribute("x2", handX);
      boneArm.setAttribute("y2", handY);

      jointHead.setAttribute("cx", shoulderX + 6);
      jointHead.setAttribute("cy", shoulderY - 24);
      jointShoulder.setAttribute("cx", shoulderX);
      jointShoulder.setAttribute("cy", shoulderY);
      jointHip.setAttribute("cx", hipX);
      jointHip.setAttribute("cy", hipY);
      jointKnee.setAttribute("cx", kneeX);
      jointKnee.setAttribute("cy", kneeY);
      jointHand.setAttribute("cx", handX);
      jointHand.setAttribute("cy", handY);

      const kneeDeg = Math.round(lerp(168, 92, depth));
      const backDeg = Math.round(lerp(172, 154, depth));

      angleCallout.textContent = `${kneeDeg}°`;
      angleCallout.setAttribute("x", kneeX + 12);
      angleCallout.setAttribute("y", kneeY + 4);

      primaryAngleEl.textContent = `${kneeDeg}°`;
      secondaryAngleEl.textContent = `${backDeg}°`;

      if (kneeDeg <= 100) {
        formStatusEl.textContent = "GOOD DEPTH";
        lastWasBottom = true;
      } else if (kneeDeg >= 160) {
        formStatusEl.textContent = "STANDING";
        if (lastWasBottom) {
          lastWasBottom = false;
          reps = reps >= 10 ? 1 : reps + 1;
          repCounterEl.textContent = `${reps} / 10 REPS`;
          voiceTextEl.textContent = cues[reps % cues.length];
        }
      } else {
        formStatusEl.textContent = "DESCENDING";
      }
    }, 60);
  }

  // 5. Interactive 7-Exercise Showcase
  const EXERCISES = [
    {
      name: "Squats",
      view: "Side View",
      summary: "Lower-body knee flexion and torso lean tracking.",
      metrics: ["Knee Angle (<100° / ≥160°)", "Back Angle (<130° lean check)", "Squat Depth Status"],
      cue: '"Drop a bit deeper on your next squat and keep your chest lifted."',
      rule: "Alerts when squat depth is too shallow or torso leans below 130°.",
    },
    {
      name: "Push-ups",
      view: "Side View",
      summary: "Elbow depth and full-body plank line verification.",
      metrics: ["Elbow Angle (<90° / >160°)", "Body Line (>160° straight)", "Hip Level Stability"],
      cue: '"Brace your core and lift those hips back into a straight plank line."',
      rule: "Alerts on poor plank alignment, sagging hips, or raised hips.",
    },
    {
      name: "Biceps Curls (Dumbbell)",
      view: "Front View",
      summary: "Strict curl tracking with elbow-drift and momentum guards.",
      metrics: ["Elbow Angle (<50° / >160°)", "Elbow-to-Shoulder Stability", "Torso Swing (>15° lean)"],
      cue: '"Lock your elbow to your side and cut out the torso swing."',
      rule: "Alerts when the elbow drifts away from the body or the torso swings beyond 15°.",
    },
    {
      name: "Shoulder Press",
      view: "Front View",
      summary: "Overhead arm lockout and lower-back arch monitoring.",
      metrics: ["Elbow Angle (>160° / <90°)", "Overhead Extension", "Lower-Back Arch (≥160° neutral)"],
      cue: '"Press straight overhead and squeeze your glutes to stop arching."',
      rule: "Alerts on slight (<160°) or excessive (<140°) lower-back arching.",
    },
    {
      name: "Lunges",
      view: "Side View",
      summary: "Unilateral front-knee depth and lateral balance tracking.",
      metrics: ["Front Knee (<100° / >160°)", "Torso Posture Angle", "Lateral Balance Control"],
      cue: '"Steady your stance — keep your feet hip-width apart for balance."',
      rule: "Alerts when shoulder-to-hip lateral offset indicates loss of balance.",
    },
    {
      name: "Romanian Deadlifts",
      view: "Side View",
      summary: "Hip-hinge posterior chain tracker with knee-bend guard.",
      metrics: ["Hip Hinge (<115° / ≥160°)", "Knee Bend Guard (<135°)", "Hinge Lockout Status"],
      cue: '"Keep a soft knee bend and push your hips back into the hinge."',
      rule: "Alerts if knees bend below 135° during the hinge instead of hinging at the hips.",
    },
    {
      name: "Lateral Raises (Dumbbell)",
      view: "Front View",
      summary: "Side-delt abduction tracking with elbow bend and sway checks.",
      metrics: ["Shoulder Angle (>75° / <30°)", "Elbow Angle (<130° check)", "Torso Swing (>15° lean)"],
      cue: '"Keep a slight soft bend at the elbow and raise cleanly to shoulder height."',
      rule: "Alerts when elbows bend below 130° or the torso swings beyond 15°.",
    },
  ];

  function initExerciseShowcase() {
    const cardsRoot = document.getElementById("exerciseCards");
    const inspectorRoot = document.getElementById("exerciseInspector");
    const filterBtns = document.querySelectorAll("#exerciseFilters .filter-btn");

    if (!cardsRoot || !inspectorRoot) return;

    let currentFilter = "all";
    let selectedName = EXERCISES[0].name;

    function renderInspector(ex) {
      inspectorRoot.innerHTML = `
        <div>
          <span class="insp-tag">// ${ex.view.toUpperCase()} · REAL-TIME DETECTOR</span>
          <h3 class="insp-title">${ex.name}</h3>
          <p class="insp-desc">${ex.summary}</p>
          <div class="insp-metrics">
            ${ex.metrics.map((m) => `<span class="insp-chip">${m}</span>`).join("")}
          </div>
        </div>
        <div class="insp-cue-box">
          <strong>🔊 SAMPLE AI VOICE COACH CUE</strong>
          <p>${ex.cue}</p>
          <span class="insp-rule">${ex.rule}</span>
        </div>
      `;
    }

    function renderCards() {
      const visible = EXERCISES.filter(
        (ex) => currentFilter === "all" || ex.view === currentFilter
      );

      if (!visible.some((ex) => ex.name === selectedName) && visible.length > 0) {
        selectedName = visible[0].name;
      }

      cardsRoot.innerHTML = visible
        .map(
          (ex) => `
          <button type="button" class="ex-card ${ex.name === selectedName ? "active" : ""}" data-exercise="${ex.name}">
            <div class="ex-badges">
              <span class="ex-view-badge">${ex.view}</span>
            </div>
            <h3>${ex.name}</h3>
            <p>${ex.summary}</p>
          </button>
        `
        )
        .join("");

      cardsRoot.querySelectorAll(".ex-card").forEach((card) => {
        card.addEventListener("click", () => {
          selectedName = card.getAttribute("data-exercise");
          renderCards();
        });
      });

      const selected = visible.find((ex) => ex.name === selectedName) || visible[0];
      if (selected) renderInspector(selected);
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.getAttribute("data-filter");
        renderCards();
      });
    });

    renderCards();
  }

  // 6. Email display, clipboard copy, and Gmail Web fallback
  function initEmailHelper() {
    const emailBtn = document.getElementById("emailBtn");
    const emailDisplay = document.getElementById("emailDisplayText");
    const copyBtn = document.getElementById("copyEmailBtn");
    const gmailLink = document.getElementById("gmailComposeLink");

    const rawMail = (cfg.socialLinks && cfg.socialLinks.email) || "";
    const address = rawMail.replace(/^mailto:/i, "").replace(/^\[|\]$/g, "").trim();

    if (!address) return;

    if (emailDisplay) emailDisplay.textContent = address;
    if (emailBtn) emailBtn.setAttribute("href", `mailto:${address}`);
    if (gmailLink) {
      gmailLink.setAttribute(
        "href",
        `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(address)}`
      );
    }

    function copyAddress() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).catch(() => {});
      }
      if (copyBtn) {
        copyBtn.textContent = "Copied!";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 2000);
      }
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", copyAddress);
    }

    if (emailBtn) {
      emailBtn.addEventListener("click", copyAddress);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfig();
    initDemoVideo();
    initNavigation();
    initHeroHudSimulation();
    initExerciseShowcase();
    initEmailHelper();
  });
})();
