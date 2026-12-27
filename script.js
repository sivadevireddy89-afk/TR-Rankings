(() => {
  // Countdown timer (only on pages containing the countdown elements)
  const fields = ["days", "hours", "minutes", "seconds"];
  const fieldElements = fields.map((id) => document.getElementById(id));
  if (fieldElements.every(Boolean)) {
    // 11 December 2026 at 11:00 AM India Standard Time (UTC+05:30)
    const launchAt = new Date("2026-12-11T11:00:00+05:30").getTime();
    const message = document.getElementById("countdownMessage");
    let timerId = null;

    const renderCountdown = () => {
      const diff = launchAt - Date.now();
      if (diff <= 0) {
        fieldElements.forEach((el) => {
          el.textContent = "00";
        });
        if (message) message.textContent = "TR GLOBAL RANKINGS OFFICIAL LAUNCH";
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
        return;
      }

      const parts = [
        Math.floor(diff / 86400000),
        Math.floor((diff % 86400000) / 3600000),
        Math.floor((diff % 3600000) / 60000),
        Math.floor((diff % 60000) / 1000)
      ];
      fieldElements.forEach((el, i) => {
        el.textContent = String(parts[i]).padStart(2, "0");
      });
      if (message) message.textContent = "COUNTING DOWN TO OUR OFFICIAL LAUNCH";
    };

    renderCountdown();
    if (launchAt > Date.now()) {
      timerId = window.setInterval(renderCountdown, 1000);
    }
  }

  // Mobile navigation menu
  const button = document.getElementById("menuButton");
  const nav = document.getElementById("navigation");
  if (button && nav) {
    const setMenuOpen = (isOpen) => {
      nav.classList.toggle("open", isOpen);
      button.setAttribute("aria-expanded", String(isOpen));
      button.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    };

    button.addEventListener("click", () => {
      setMenuOpen(!nav.classList.contains("open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        nav.classList.contains("open") &&
        !nav.contains(event.target) &&
        !button.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenuOpen(false);
        button.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 780 && nav.classList.contains("open")) {
        setMenuOpen(false);
      }
    });
  }

  // Reveal animations & scroll-linked motion
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const revealEls = document.querySelectorAll("[data-reveal]");
  const pillars = document.querySelectorAll(".dimensions article");

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("motion-ready");

    if (revealEls.length) {
      revealEls.forEach((el) => {
        const delay = el.getAttribute("data-delay");
        if (delay) el.style.setProperty("--reveal-delay", `${delay}ms`);
      });

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
      );

      revealEls.forEach((el) => revealObserver.observe(el));

      // Trigger above-the-fold hero reveals smoothly right after paint
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.querySelectorAll(".hero [data-reveal], .about-hero [data-reveal]").forEach((el) => {
            el.classList.add("is-visible");
            revealObserver.unobserve(el);
          });
        });
      });
    }

    if (pillars.length) {
      const pillarObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("in-view");
              pillarObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
      pillars.forEach((pillar) => pillarObserver.observe(pillar));
    }
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    pillars.forEach((pillar) => pillar.classList.add("in-view"));
  }

  // Scroll progress bar & subtle hero parallax
  const progressBar = document.getElementById("scrollProgress");
  const hero = document.querySelector(".hero");
  if (progressBar || (hero && !prefersReducedMotion)) {
    let ticking = false;

    const updateScrollMotion = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (progressBar) {
        const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
        progressBar.style.setProperty("--scroll-progress", ratio.toFixed(4));
      }

      if (hero && !prefersReducedMotion) {
        const heroHeight = hero.offsetHeight || 650;
        const p = Math.min(1, Math.max(0, scrollY / heroHeight));
        hero.style.setProperty("--hero-shift", `${(p * 68).toFixed(1)}px`);
        hero.style.setProperty("--hero-scale", (1 + p * 0.06).toFixed(3));
        hero.style.setProperty("--hero-opacity", (1 - p * 0.45).toFixed(3));
      }

      ticking = false;
    };

    updateScrollMotion();
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateScrollMotion);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateScrollMotion, { passive: true });
  }

  // Interactive highlight linking methodology cards & weightage bar segments
  const pillarCards = document.querySelectorAll(".dimensions article[data-pillar]");
  const weightSegs = document.querySelectorAll(".weight-seg[data-pillar]");
  if (pillarCards.length && weightSegs.length) {
    const setActivePillar = (id) => {
      pillarCards.forEach((c) => c.classList.toggle("is-highlighted", id !== null && c.dataset.pillar === id));
      weightSegs.forEach((s) => s.classList.toggle("is-highlighted", id !== null && s.dataset.pillar === id));
    };
    [...pillarCards, ...weightSegs].forEach((el) => {
      el.addEventListener("mouseenter", () => setActivePillar(el.dataset.pillar));
      el.addEventListener("mouseleave", () => setActivePillar(null));
    });
  }

  // Footer copyright year
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
