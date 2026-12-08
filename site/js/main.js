// Loaded in <head> without defer: flag JS early so reveal styles apply before first paint.
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const motion = !reduceMotion;

  const header = document.querySelector("[data-header]");
  const fab = document.querySelector("[data-fab]");
  const hero = document.getElementById("topo");
  const progressBar = document.querySelector("[data-progress]");

  // Header state, floating WhatsApp button, reading progress
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);
    fab.classList.toggle("is-visible", y > hero.offsetHeight * 0.6);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.setProperty("--p", max > 0 ? (y / max).toFixed(4) : 0);
  };

  // Mobile menu
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".sr-only").textContent = open ? "Fechar menu" : "Abrir menu";
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Headline: split into words so they can rise in one after another.
  // The full sentence stays as aria-label so screen readers read it once.
  document.querySelectorAll("[data-split]").forEach((el) => {
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    let i = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(" "); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.setAttribute("aria-hidden", "true");
            const inner = document.createElement("span");
            inner.className = "w-in";
            inner.textContent = part;
            inner.style.setProperty("--i", i++);
            w.append(inner);
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrap(child);
        }
      });
    };
    wrap(el);
    el.classList.add("is-split");
  });

  // Count-up numbers
  const countUp = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (!motion) { el.textContent = target + suffix; return; }
    const dur = 1400;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    el.textContent = "0" + suffix;
    requestAnimationFrame(tick);
  };

  // Scroll reveal (+ triggers counters inside revealed blocks)
  const reveals = document.querySelectorAll(".reveal");
  const onReveal = (el) => {
    el.classList.add("is-visible");
    el.querySelectorAll("[data-count]").forEach(countUp);
    setTimeout(() => el.classList.add("is-settled"), 1300);
  };
  if (!motion || !("IntersectionObserver" in window)) {
    reveals.forEach(onReveal);
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        onReveal(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  }

  // Active nav link for the section in view
  const links = new Map(
    [...nav.querySelectorAll('a[href^="#"]:not(.btn)')].map((a) => [a.getAttribute("href").slice(1), a])
  );
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = links.get(entry.target.id);
        if (link) link.classList.toggle("is-active", entry.isIntersecting);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  // Steps: connector line fills with scroll, each step lights up as the line reaches it
  const steps = document.querySelector("[data-steps]");
  const stepItems = [...steps.querySelectorAll(".step")];
  const updateSteps = () => {
    const r = steps.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = motion ? Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35))) : 1;
    steps.style.setProperty("--progress", p.toFixed(3));
    stepItems.forEach((li, idx) => {
      const at = stepItems.length > 1 ? idx / (stepItems.length - 1) : 0;
      li.classList.toggle("is-active", p >= at * 0.98 && p > 0.02);
    });
  };

  // Rotating words in the hero floating card
  const rotator = document.querySelector("[data-rotator]");
  if (rotator && motion) {
    const words = rotator.dataset.words.split("|");
    let n = 0;
    rotator.textContent = words[0];
    setInterval(() => {
      rotator.classList.add("is-out");
      setTimeout(() => {
        n = (n + 1) % words.length;
        rotator.textContent = words[n];
        rotator.classList.remove("is-out");
      }, 350);
    }, 2800);
  }

  if (motion && finePointer) {
    // Cursor glow + subtle 3D tilt on cards and the hero photo
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const max = el.classList.contains("card") ? 6 : 8;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.style.setProperty("--ry", `${((x - 0.5) * max).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${((0.5 - y) * max).toFixed(2)}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });

    // Hero background follows the pointer slightly
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });

    // Magnetic CTAs
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.setProperty("--tx", `${(dx * 0.18).toFixed(1)}px`);
        btn.style.setProperty("--ty", `${(dy * 0.3).toFixed(1)}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--tx", "0px");
        btn.style.setProperty("--ty", "0px");
      });
    });
  }

  // FAQ: smooth open/close, one item open at a time
  const faqItems = [...document.querySelectorAll(".faq details")];
  const easing = "cubic-bezier(0.22, 1, 0.36, 1)";
  const closeItem = (d) => {
    const body = d.querySelector(".faq-body");
    if (!motion) { d.open = false; return; }
    d.classList.add("is-closing");
    const anim = body.animate(
      [{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
      { duration: 300, easing }
    );
    anim.onfinish = () => { d.open = false; d.classList.remove("is-closing"); };
  };
  const openItem = (d) => {
    d.open = true;
    if (!motion) return;
    const body = d.querySelector(".faq-body");
    body.animate(
      [{ height: "0px", opacity: 0 }, { height: `${body.scrollHeight}px`, opacity: 1 }],
      { duration: 420, easing }
    );
  };
  faqItems.forEach((d) => {
    d.querySelector("summary").addEventListener("click", (e) => {
      e.preventDefault();
      if (d.classList.contains("is-closing")) return;
      if (d.open) { closeItem(d); return; }
      faqItems.forEach((o) => { if (o !== d && o.open) closeItem(o); });
      openItem(d);
    });
  });

  // Copy e-mail with a small confirmation toast
  const toast = document.querySelector("[data-toast]");
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  };
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add("is-done");
        setTimeout(() => btn.classList.remove("is-done"), 1600);
        showToast("E-mail copiado");
      } catch {
        showToast(btn.dataset.copy);
      }
    });
  });

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); updateSteps(); ticking = false; });
  }, { passive: true });
  window.addEventListener("resize", () => { onScroll(); updateSteps(); }, { passive: true });
  onScroll();
  updateSteps();
});
