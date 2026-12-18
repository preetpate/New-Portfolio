(() => {
  "use strict";

  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const timeline = document.getElementById("experienceTimeline");
  const timelineFill = document.getElementById("timelineFill");
  const themeToggle = document.getElementById("themeToggle");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  // 0. Theme Switcher (Light / Dark Mode)
  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeMeta) {
      themeMeta.setAttribute("content", isDark ? "#0d121b" : "#faf9f6");
    }
    window.dispatchEvent(new CustomEvent("portfolio-theme-change"));
  };

  let initialTheme = "light";
  try {
    const storedTheme = localStorage.getItem("portfolio-theme");
    if (storedTheme === "dark" || storedTheme === "light") {
      initialTheme = storedTheme;
    } else if (
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
      initialTheme = "dark";
    }
  } catch {
    initialTheme = "light";
  }
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch {
        // Ignore storage errors in private browsing
      }
    });
  }

  // 1. Scroll progress, sticky header state, and timeline fill
  const handleScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${progress.toFixed(2)}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (timeline && timelineFill) {
      const rect = timeline.getBoundingClientRect();
      const viewportMid = window.innerHeight * 0.65;
      const elapsed = viewportMid - rect.top;
      const ratio = Math.max(0, Math.min(1, elapsed / Math.max(1, rect.height)));
      timelineFill.style.height = `${(ratio * 100).toFixed(1)}%`;
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // 2. Active navigation highlighting
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link:not(.nav__link--cta)");

  if (sections.length && navLinks.length && "IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // 3. Mobile drawer menu
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      mobileDrawer.hidden = isOpen;
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  // 4. Reveal elements on scroll
  const revealEls = document.querySelectorAll(".reveal-on-scroll");
  if ("IntersectionObserver" in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 5. Subtle cursor-aware surface sheen on cards
  const interactiveCards = document.querySelectorAll(".interactive-surface");
  interactiveCards.forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
    });
  });

  // 6. Interactive Hero Notebook Preview (tuned for dark slate surface)
  const previews = {
    maintenance: {
      tag: "SHAP + Streamlit",
      title: "14-Day Equipment Failure Prediction",
      metric: "~8% positive class",
      desc: "Evaluated Random Forest & Gradient Boosting across 400 industrial machine records using PR-AUC, ROC-AUC, and SHAP values.",
      svg: `
        <svg viewBox="0 0 320 120" role="img" aria-label="Precision-Recall and model comparison sketch">
          <line x1="34" y1="96" x2="298" y2="96" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
          <line x1="34" y1="16" x2="34" y2="96" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
          <path d="M34 26 C110 28, 178 36, 226 58 C258 72, 280 86, 294 94" fill="none" stroke="#60A5FA" stroke-width="2.5" stroke-linecap="round" class="draw-path-instant"/>
          <path d="M34 36 C112 40, 174 52, 220 70 C252 82, 276 90, 294 95" fill="none" stroke="#E08252" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round" class="draw-path-instant"/>
          <text x="166" y="112" text-anchor="middle" class="svg-axis">Recall (Imbalanced Failure Detection)</text>
          <rect x="192" y="18" width="10" height="3" fill="#60A5FA" rx="1"/>
          <text x="206" y="22" class="svg-axis">Gradient Boosting</text>
          <rect x="192" y="30" width="10" height="3" fill="#E08252" rx="1"/>
          <text x="206" y="34" class="svg-axis">Random Forest</text>
        </svg>
      `,
    },
    churn: {
      tag: "Scikit-learn + EDA",
      title: "Customer Churn Classification",
      metric: "Feature Engineering",
      desc: "Performed exploratory analysis, categorical encoding, feature scaling, and classification modeling to flag at-risk customers.",
      svg: `
        <svg viewBox="0 0 320 120" role="img" aria-label="Feature engineering steps illustration">
          <text x="14" y="30" class="svg-label">Encoding</text>
          <rect x="96" y="19" width="176" height="14" rx="3" class="bar-accent-light anim-bar" style="--bar-delay:0ms;"/>
          <text x="278" y="30" class="svg-val">Done</text>

          <text x="14" y="60" class="svg-label">Scaling</text>
          <rect x="96" y="49" width="152" height="14" rx="3" class="bar-accent-light anim-bar" style="--bar-delay:70ms;"/>
          <text x="254" y="60" class="svg-val">Done</text>

          <text x="14" y="90" class="svg-label">Classifier</text>
          <rect x="96" y="79" width="190" height="14" rx="3" class="bar-warm-light anim-bar" style="--bar-delay:140ms;"/>
          <text x="292" y="90" class="svg-val">Fit</text>
        </svg>
      `,
    },
    sales: {
      tag: "Pandas + Seaborn",
      title: "6-Month Sales & Profit Analysis",
      metric: "Monthly Trends",
      desc: "Mapped monthly order volume against revenue and net profit using trend charts, correlation heatmaps, and scatter plots.",
      svg: `
        <svg viewBox="0 0 320 120" role="img" aria-label="Sales and profit monthly bars">
          <line x1="24" y1="98" x2="296" y2="98" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
          <rect x="38" y="58" width="16" height="40" rx="2" fill="#60A5FA"/>
          <rect x="57" y="74" width="12" height="24" rx="2" fill="#E08252"/>

          <rect x="86" y="46" width="16" height="52" rx="2" fill="#60A5FA"/>
          <rect x="105" y="66" width="12" height="32" rx="2" fill="#E08252"/>

          <rect x="134" y="52" width="16" height="46" rx="2" fill="#60A5FA"/>
          <rect x="153" y="64" width="12" height="34" rx="2" fill="#E08252"/>

          <rect x="182" y="34" width="16" height="64" rx="2" fill="#60A5FA"/>
          <rect x="201" y="54" width="12" height="44" rx="2" fill="#E08252"/>

          <rect x="230" y="26" width="16" height="72" rx="2" fill="#60A5FA"/>
          <rect x="249" y="48" width="12" height="50" rx="2" fill="#E08252"/>

          <text x="52" y="112" text-anchor="middle" class="svg-axis">M1</text>
          <text x="100" y="112" text-anchor="middle" class="svg-axis">M2</text>
          <text x="148" y="112" text-anchor="middle" class="svg-axis">M3</text>
          <text x="196" y="112" text-anchor="middle" class="svg-axis">M4</text>
          <text x="244" y="112" text-anchor="middle" class="svg-axis">M5–6</text>
        </svg>
      `,
    },
  };

  const nbTabs = document.querySelectorAll(".nb-tab");
  const nbTag = document.getElementById("nbTag");
  const nbTitle = document.getElementById("nbTitle");
  const nbMetric = document.getElementById("nbMetric");
  const nbDesc = document.getElementById("nbDesc");
  const nbChartBox = document.getElementById("nbChartBox");

  const renderPreview = (key) => {
    const data = previews[key];
    if (!data || !nbChartBox) return;
    nbTag.textContent = data.tag;
    nbTitle.textContent = data.title;
    nbMetric.textContent = data.metric;
    nbDesc.textContent = data.desc;
    nbChartBox.innerHTML = data.svg;
  };

  if (nbTabs.length) {
    renderPreview("maintenance");
    nbTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        nbTabs.forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        renderPreview(tab.dataset.preview);
      });
    });
  }

  // 7. Project Details Accordions
  document.querySelectorAll(".details-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;
      const panel = document.getElementById(targetId);
      if (!panel) return;

      const isExpanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isExpanded));
      panel.classList.toggle("is-open", !isExpanded);

      const labelSpan = btn.querySelector("span");
      if (labelSpan) {
        labelSpan.textContent = isExpanded ? "Read technical notes" : "Hide technical notes";
      }
    });
  });

  // 8. Copy Email Button
  const copyBtn = document.querySelector(".copy-email-btn");
  if (copyBtn) {
    let resetTimer;
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email;
      const badge = copyBtn.querySelector(".copy-badge");
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.classList.add("is-copied");
        if (badge) badge.textContent = "Copied";
      } catch {
        window.location.href = `mailto:${email}`;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyBtn.classList.remove("is-copied");
        if (badge) badge.textContent = "Copy";
      }, 2200);
    });
  }

  // 9. Skills Filter Tabs with Sliding Pill & Smooth Staggered Reveal
  const filterBtns = document.querySelectorAll(".filter-btn");
  const skillGroups = document.querySelectorAll(".skill-group");
  const indicator = document.getElementById("skillIndicator");

  const moveIndicator = (activeBtn) => {
    if (!indicator || !activeBtn) return;
    if (window.innerWidth <= 680) return;
    indicator.style.width = `${activeBtn.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeBtn.offsetLeft - 4}px)`;
  };

  const activeFilterBtn = document.querySelector(".filter-btn.is-active");
  if (activeFilterBtn) {
    requestAnimationFrame(() => moveIndicator(activeFilterBtn));
  }

  window.addEventListener("resize", () => {
    const current = document.querySelector(".filter-btn.is-active");
    if (current) moveIndicator(current);
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.remove("is-active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      moveIndicator(btn);

      let delayIndex = 0;
      skillGroups.forEach((group) => {
        const match = filter === "all" || group.dataset.category === filter;
        group.classList.toggle("is-hidden", !match);
        if (match) {
          group.classList.remove("is-visible");
          group.style.transitionDelay = `${delayIndex * 45}ms`;
          requestAnimationFrame(() => {
            group.classList.add("is-visible");
          });
          delayIndex += 1;
        } else {
          group.style.transitionDelay = "0ms";
        }
      });
    });
  });

  // 10. Enhanced Topographic Contour & Interactive Dot-Matrix Canvas
  const initAmbientGrid = () => {
    const canvas = document.getElementById("bgCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999, targetX: -9999, targetY: -9999, active: false };
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let spacing = 38;
    let rafId = null;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      spacing = width < 680 ? 34 : 38;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(width / spacing) + 2;
      rows = Math.ceil(height / spacing) + 2;
    };

    const drawContourRibbons = (t, scrollOffset, isDark) => {
      const ribbons = isDark
        ? [
            { baseY: height * 0.22, amp: 34, freq: 0.0032, speed: 0.7, color: "rgba(96, 165, 250, 0.13)" },
            { baseY: height * 0.38, amp: 26, freq: 0.0041, speed: -0.55, color: "rgba(224, 130, 82, 0.1)" },
            { baseY: height * 0.64, amp: 38, freq: 0.0028, speed: 0.5, color: "rgba(96, 165, 250, 0.095)" },
            { baseY: height * 0.8, amp: 24, freq: 0.0038, speed: -0.65, color: "rgba(45, 212, 191, 0.085)" },
          ]
        : [
            { baseY: height * 0.22, amp: 34, freq: 0.0032, speed: 0.7, color: "rgba(30, 64, 175, 0.085)" },
            { baseY: height * 0.38, amp: 26, freq: 0.0041, speed: -0.55, color: "rgba(194, 106, 61, 0.07)" },
            { baseY: height * 0.64, amp: 38, freq: 0.0028, speed: 0.5, color: "rgba(30, 64, 175, 0.065)" },
            { baseY: height * 0.8, amp: 24, freq: 0.0038, speed: -0.65, color: "rgba(15, 118, 110, 0.06)" },
          ];

      ctx.lineWidth = 1.15;
      ribbons.forEach((ribbon, idx) => {
        ctx.beginPath();
        const step = 22;
        for (let x = -step; x <= width + step; x += step) {
          let y =
            ribbon.baseY +
            Math.sin(x * ribbon.freq + t * ribbon.speed + idx * 1.4 + scrollOffset * 0.025) * ribbon.amp +
            Math.cos(x * ribbon.freq * 0.55 - t * 0.4) * (ribbon.amp * 0.38);

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220) {
              const push = (1 - dist / 220) * 18;
              y += dy >= 0 ? push : -push;
            }
          }

          if (x === -step) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ribbon.color;
        ctx.stroke();
      });
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.dataset.theme === "dark";

      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;

      const scrollOffset = window.scrollY * 0.015;
      const influenceRadius = 175;
      const t = prefersReducedMotion ? 0 : time * 0.00075;

      // Soft studio halo around active pointer
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
        halo.addColorStop(0, isDark ? "rgba(96, 165, 250, 0.09)" : "rgba(30, 64, 175, 0.06)");
        halo.addColorStop(0.5, isDark ? "rgba(224, 130, 82, 0.035)" : "rgba(194, 106, 61, 0.025)");
        halo.addColorStop(1, "rgba(30, 64, 175, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      // Smooth drifting topographic contour curves
      drawContourRibbons(t, scrollOffset, isDark);

      const activePoints = [];

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const baseX = (c - 0.5) * spacing;
          const baseY = (r - 0.5) * spacing;

          const wave =
            Math.sin(baseX * 0.0075 + t + scrollOffset * 0.08) *
            Math.cos(baseY * 0.0075 - t * 0.85) *
            3.4;

          let x = baseX + Math.sin(baseY * 0.009 + t) * 1.8;
          let y = baseY + wave;

          let radius = 1.1;
          let fillStyle = isDark ? "rgba(226, 232, 240, 0.16)" : "rgba(17, 24, 39, 0.13)";
          const isAnchor = r % 4 === 0 && c % 4 === 0;

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const dist = Math.hypot(dx, dy);

            if (dist < influenceRadius) {
              const strength = 1 - dist / influenceRadius;
              const eased = strength * strength;

              const angle = Math.atan2(dy, dx);
              x += Math.cos(angle) * eased * 8;
              y += Math.sin(angle) * eased * 8;

              radius = 1.15 + eased * 1.65;
              const alpha = 0.2 + eased * 0.55;
              if (isDark) {
                fillStyle =
                  strength > 0.45
                    ? `rgba(96, 165, 250, ${alpha.toFixed(3)})`
                    : `rgba(224, 130, 82, ${(alpha * 0.92).toFixed(3)})`;
              } else {
                fillStyle =
                  strength > 0.45
                    ? `rgba(30, 64, 175, ${alpha.toFixed(3)})`
                    : `rgba(194, 106, 61, ${(alpha * 0.9).toFixed(3)})`;
              }

              if (strength > 0.24) {
                activePoints.push({ x, y, strength });
              }
            }
          }

          if (isAnchor) {
            ctx.strokeStyle = isDark
              ? pointer.active
                ? "rgba(96, 165, 250, 0.22)"
                : "rgba(226, 232, 240, 0.14)"
              : pointer.active
              ? "rgba(30, 64, 175, 0.16)"
              : "rgba(17, 24, 39, 0.12)";
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(x - 3.2, y);
            ctx.lineTo(x + 3.2, y);
            ctx.moveTo(x, y - 3.2);
            ctx.lineTo(x, y + 3.2);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = fillStyle;
            ctx.fill();
          }
        }
      }

      if (activePoints.length > 1) {
        ctx.lineWidth = 0.8;
        for (let i = 0; i < activePoints.length; i++) {
          const a = activePoints[i];
          for (let j = i + 1; j < activePoints.length; j++) {
            const b = activePoints[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < spacing * 1.55) {
              const lineAlpha = Math.min(a.strength, b.strength) * (isDark ? 0.28 : 0.24);
              ctx.strokeStyle = isDark
                ? `rgba(96, 165, 250, ${lineAlpha.toFixed(3)})`
                : `rgba(30, 64, 175, ${lineAlpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }
    };

    const tick = (time) => {
      drawFrame(time);
      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(0);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    window.addEventListener("resize", () => {
      resize();
      if (prefersReducedMotion) drawFrame(0);
    });

    window.addEventListener("portfolio-theme-change", () => {
      if (prefersReducedMotion) drawFrame(0);
    });

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType === "touch") return;
        pointer.targetX = e.clientX;
        pointer.targetY = e.clientY;
        if (!pointer.active) {
          pointer.x = e.clientX;
          pointer.y = e.clientY;
          pointer.active = true;
        }
      },
      { passive: true }
    );

    document.documentElement.addEventListener("mouseleave", () => {
      pointer.active = false;
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !prefersReducedMotion && rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    });
  };

  initAmbientGrid();

  // 11. Text Resume Viewer & Download System (No phone number included)
  const RESUME_PLAIN_TEXT = `PRITKUMAR PATEL
AI & ML ENGINEER
Email: patelpreet3118@gmail.com | Location: Padra, Vadodara
LinkedIn: Patel Preet | GitHub: https://github.com/preetpate

========================================
PROFESSIONAL SUMMARY
========================================
Motivated AI/ML enthusiast with hands-on experience in Python, SQL, data analysis,
and machine learning projects. Skilled in data preprocessing, EDA, visualization,
and implementing basic ML models using Scikit-learn. Developed practical projects
including predictive maintenance, customer churn prediction, and sales & profit
analysis, and currently strengthening knowledge of machine learning and AI
concepts through hands-on learning.

========================================
TECHNICAL SKILLS
========================================
- Languages & Querying: Python, SQL
- Data Analysis & ML Libraries: NumPy, Pandas, Matplotlib, Seaborn, Scikit-learn
- Machine Learning: Linear Regression, Feature Engineering, Logistic Regression,
  Basic Model Evaluation
- ML & Visualization Tools: Streamlit, SHAP
- Deep Learning: ANN, CNN, RNN, Activation function, Backpropagation
- Tools & Development: VS Code, Jupyter Notebook, Anaconda
- AI Tools & Platforms: ChatGPT, Claude, GitHub Copilot, Cursor, Gemini
- Databases: MySQL
- Version Control: Git, GitHub

========================================
PROJECTS
========================================
1. AI-Powered Predictive Maintenance & Equipment Failure Prediction
   Tech Stack: Python, Pandas, NumPy, Scikit-learn, SHAP, Streamlit
   GitHub: https://github.com/preetpate/predictive_maintenance-Streamlit-project
   Summary: Built a machine learning system to predict whether industrial
   equipment is likely to fail within the next 14 days and help maintenance
   teams prioritize high-risk machines.
   - Cleaned and prepared 400 synthetic industrial machine records with 14 sensor,
     operational, and maintenance features (Pumps, Compressors, Motors,
     Conveyors, and Turbines).
   - Trained and compared Random Forest and Gradient Boosting classifiers (~8%
     failure rate in the synthetic dataset).
   - Evaluated performance using ROC-AUC, PR-AUC, Precision-Recall curves, and
     confusion matrix instead of relying only on accuracy.
   - Integrated SHAP explainability globally and for individual machines.

2. Customer Churn Prediction
   Tech Stack: Python, Pandas, NumPy, Scikit-learn, Matplotlib, Seaborn
   GitHub: https://github.com/preetpate/Customer-Churn-Ml
   Summary: Built a machine learning classification model to predict whether a
   customer is likely to churn based on customer-related features.
   - Performed exploratory data analysis and data preprocessing, including
     feature encoding, scaling, and feature engineering.

3. Sales & Profit Data Analysis
   Tech Stack: Python, Pandas, NumPy, Matplotlib, Seaborn
   GitHub: https://github.com/preetpate/Sales-Profit-Data-Analysis
   Summary: Analyzed 6 months of sales, profit, and order data to identify
   business trends and relationships between sales performance and profitability.
   - Created sales and profit trend charts, monthly order analysis, a
     correlation heatmap, and a Sales-vs-Profit scatter plot.

========================================
EXPERIENCE
========================================
AI & ML Intern — MaMo TechnoLabs LLP (Sep 2026 – Oct 2026)
- Worked with Python, NumPy, Pandas, Matplotlib, and Seaborn for data analysis
  and visualization.
- Practiced SQL for data retrieval, filtering, aggregation, and basic database
  operations.
- Worked on data cleaning, preprocessing, EDA, and basic machine learning models.
- Used Streamlit to create simple interactive ML applications.
- Gained practical understanding of the end-to-end AI/ML workflow from data
  preparation to model evaluation.

========================================
EDUCATION
========================================
Diploma in Computer Engineering
Parul University | 2022 – 2025 | CGPA: 7.45

========================================
CERTIFICATIONS
========================================
- Python — HackerRank
- SQL (Intermediate) — HackerRank

========================================
LANGUAGES
========================================
Gujarati, Hindi, Conversational English
`;

  const initResumeSystem = () => {
    const modal = document.getElementById("resumeModal");
    const plainPre = document.getElementById("resumePlainText");
    const formattedSheet = document.getElementById("resumeFormattedSheet");
    const copyResumeBtn = document.getElementById("copyResumeBtn");
    const printResumeBtn = document.getElementById("printResumeBtn");
    const viewButtons = document.querySelectorAll("[data-resume-view]");
    const openTriggers = document.querySelectorAll("[data-open-resume]");
    const closeTriggers = document.querySelectorAll("[data-close-resume]");
    const downloadTriggers = document.querySelectorAll("[data-download-resume]");

    if (plainPre) {
      plainPre.textContent = RESUME_PLAIN_TEXT;
    }

    const setResumeView = (mode) => {
      const isText = mode === "text";
      if (plainPre) plainPre.hidden = !isText;
      if (formattedSheet) formattedSheet.hidden = isText;
      viewButtons.forEach((btn) => {
        const active = btn.dataset.resumeView === mode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });
    };

    const openModal = () => {
      if (!modal) return;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (menuToggle && mobileDrawer) {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      }
      const closeBtn = document.getElementById("closeResumeBtn");
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (!modal || modal.hidden) return;
      modal.hidden = true;
      document.body.style.overflow = "";
    };

    openTriggers.forEach((trigger) => trigger.addEventListener("click", openModal));
    closeTriggers.forEach((trigger) => trigger.addEventListener("click", closeModal));

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && !modal.hidden) {
        closeModal();
      }
    });

    viewButtons.forEach((btn) => {
      btn.addEventListener("click", () => setResumeView(btn.dataset.resumeView));
    });

    if (copyResumeBtn) {
      let timer;
      copyResumeBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(RESUME_PLAIN_TEXT);
          copyResumeBtn.textContent = "Copied!";
        } catch {
          copyResumeBtn.textContent = "Select & Copy";
        }
        clearTimeout(timer);
        timer = setTimeout(() => {
          copyResumeBtn.textContent = "Copy Text";
        }, 2000);
      });
    }

    const triggerTxtDownload = (btn) => {
      const blob = new Blob([RESUME_PLAIN_TEXT], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Pritkumar_Patel_Resume.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      const label = btn.querySelector(".download-btn__label");
      if (label) {
        const original = label.textContent;
        label.textContent = "Downloaded!";
        btn.classList.add("is-downloaded");
        setTimeout(() => {
          label.textContent = original;
          btn.classList.remove("is-downloaded");
        }, 2000);
      }
    };

    downloadTriggers.forEach((btn) => {
      btn.addEventListener("click", () => {
        triggerTxtDownload(btn);
        if (menuToggle && mobileDrawer) {
          menuToggle.setAttribute("aria-expanded", "false");
          mobileDrawer.hidden = true;
        }
      });
    });

    if (printResumeBtn) {
      printResumeBtn.addEventListener("click", () => {
        setResumeView("formatted");
        window.print();
      });
    }
  };

  initResumeSystem();
})();
