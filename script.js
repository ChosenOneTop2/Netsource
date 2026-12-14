(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = $("#siteHeader");
  const syncHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  const menuBtn = $("#menuBtn");
  const drawer = $("#navDrawer");
  let menuOpen = false;

  const setMenu = (next) => {
    menuOpen = next;
    menuBtn.setAttribute("aria-expanded", String(next));
    menuBtn.setAttribute("aria-label", next ? "Close menu" : "Open menu");

    if (next) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add("is-open"));
      document.body.classList.add("is-locked");
    } else {
      drawer.classList.remove("is-open");
      document.body.classList.remove("is-locked");
      window.setTimeout(() => {
        if (!menuOpen) drawer.hidden = true;
      }, reduceMotion ? 0 : 320);
    }
  };

  menuBtn.addEventListener("click", () => setMenu(!menuOpen));

  $$("#navDrawer a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuOpen) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && menuOpen) setMenu(false);
  });

  const navLinks = $$(".site-nav a");
  const navSections = navLinks
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  if ("IntersectionObserver" in window && navSections.length) {
    const visibleSections = new Set();
    const setActiveLink = () => {
      const active = navSections.find((section) => visibleSections.has(section.id));
      navLinks.forEach((link) => {
        link.classList.toggle(
          "is-active",
          Boolean(active) && link.getAttribute("href") === `#${active.id}`,
        );
      });
    };

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.add(entry.target.id);
          } else {
            visibleSections.delete(entry.target.id);
          }
        });
        setActiveLink();
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 },
    );
    navSections.forEach((section) => navObserver.observe(section));
  }

  const revealItems = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const index = revealItems.indexOf(entry.target);
          entry.target.style.transitionDelay = `${(index % 4) * 70}ms`;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const cases = $$(".case");

  const setCase = (item, expand) => {
    const trigger = $(".case-trigger", item);
    const panel = $(".case-panel", item);
    item.classList.toggle("is-open", expand);
    trigger.setAttribute("aria-expanded", String(expand));
    panel.style.maxHeight = expand ? `${panel.scrollHeight}px` : "0px";
  };

  cases.forEach((item) => {
    const trigger = $(".case-trigger", item);
    const panel = $(".case-panel", item);

    if (item.classList.contains("is-open")) {
      trigger.setAttribute("aria-expanded", "true");
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    }

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      cases.forEach((other) => {
        if (other !== item) setCase(other, false);
      });
      setCase(item, willOpen);
    });
  });

  const syncPanels = () => {
    $$(".case.is-open .case-panel").forEach((panel) => {
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    });
  };

  window.addEventListener("resize", syncPanels);
  window.addEventListener("load", syncPanels);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncPanels);
  }

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
