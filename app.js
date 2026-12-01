"use strict";

function configureNavigation() {
  const header = document.querySelector(".site-header");
  const toggle = header.querySelector(".menu-toggle");
  const navigation = header.querySelector(".main-nav");
  const compact = window.matchMedia("(max-width: 40rem)");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  toggle.hidden = false;
  header.classList.add("has-menu");

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  navigation.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || toggle.getAttribute("aria-expanded") !== "true") return;
    setOpen(false);
    if (link.hash && link.pathname === window.location.pathname) {
      const section = document.getElementById(link.hash.slice(1));
      if (section) {
        section.setAttribute("tabindex", "-1");
        section.focus({ preventScroll: true });
      }
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  function closeWhenOutside(event) {
    if (!header.contains(event.target)) setOpen(false);
  }

  document.addEventListener("pointerdown", closeWhenOutside);
  document.addEventListener("focusin", closeWhenOutside);
  compact.addEventListener("change", () => setOpen(false));
  window.addEventListener("pageshow", () => setOpen(false));
}

function configureCursor() {
  const ring = document.querySelector(".cursor-ring");
  const enabled = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let overLink = false;

  function draw() {
    frame = 0;
    ring.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
    ring.classList.toggle("over-link", overLink);
    ring.hidden = false;
  }

  function hide() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    ring.hidden = true;
  }

  function followPointer(event) {
    if (event.pointerType !== "mouse") {
      hide();
      return;
    }
    pointerX = event.clientX;
    pointerY = event.clientY;
    overLink = Boolean(event.target.closest("a, button, summary"));
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  function updatePreference() {
    hide();
    if (enabled.matches) {
      document.addEventListener("pointermove", followPointer, { passive: true });
    } else {
      document.removeEventListener("pointermove", followPointer);
    }
  }

  enabled.addEventListener("change", updatePreference);
  document.documentElement.addEventListener("pointerleave", hide);
  document.addEventListener("keydown", hide);
  document.addEventListener("visibilitychange", hide);
  window.addEventListener("blur", hide);
  window.addEventListener("scroll", hide, { passive: true });
  updatePreference();
}

function configureScrollAnimations() {
  if (!("IntersectionObserver" in window)) return;

  const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches) entry.target.classList.add("is-entering");
    }
  }, { rootMargin: "0px 0px -12px 0px" });

  function finishEntrance(event) {
    if (event.animationName === "settle-in") event.target.classList.remove("is-entering");
  }

  document.addEventListener("animationend", finishEntrance);
  document.addEventListener("animationcancel", finishEntrance);
  document.querySelectorAll(".project-card, .education-item, .skills-grid > div, .case-section > dl")
    .forEach((element) => observer.observe(element));
}

configureNavigation();
configureCursor();
configureScrollAnimations();
