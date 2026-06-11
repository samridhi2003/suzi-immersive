/* ============================================================
   SUZI — liquid instruments
   preloader · lenis · gsap choreography · cursor · typewriter
   ============================================================ */

(function () {
  gsap.registerPlugin(ScrollTrigger);

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isDesktop = window.matchMedia("(min-width: 769px)").matches;

  /* ---------------- protocols belt (CDN logos, doubled for loop) -------- */

  const SLUGS = [
    "jupiter", "meteora", "drift", "orca", "polymarket", "kamino",
    "sanctum", "hyperliquid", "pumpfun", "loopscale", "raydium", "dflow", "kalshi",
  ];
  const row = document.getElementById("protocols-row");
  if (row) {
    [...SLUGS, ...SLUGS].forEach((slug) => {
      const img = document.createElement("img");
      img.src = `https://assets.sendai.fun/protocol-logos/${slug}.svg`;
      img.alt = slug;
      img.loading = "lazy";
      img.onerror = () => img.remove();
      row.appendChild(img);
    });
  }

  /* ---------------- lenis ---------------- */

  let lenis = null;
  if (!reduceMotion && typeof Lenis !== "undefined") {
    lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1.0 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // released after preloader
  }

  document.querySelectorAll("[data-scroll-to]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(el.dataset.scrollTo);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 3) });
      else target.scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ---------------- preloader → hero intro ---------------- */

  const counter = { v: 0 };
  const countEl = document.getElementById("preloader-count");
  const preloader = document.getElementById("preloader");

  const intro = gsap.timeline({
    defaults: { ease: "power3.out" },
    onComplete: () => {
      preloader.remove();
      if (lenis) lenis.start();
    },
  });

  if (reduceMotion) {
    preloader.remove();
    if (lenis) lenis.start();
    gsap.set("[data-intro], [data-intro-line]", { opacity: 1, y: 0 });
  } else {
    document.documentElement.style.overflow = "hidden";

    gsap.set("[data-intro]", { y: 18 });
    gsap.set("[data-intro-line]", { yPercent: 110 });

    intro
      .to(counter, {
        v: 100,
        duration: 1.7,
        ease: "power2.inOut",
        onUpdate: () => {
          countEl.textContent = String(Math.round(counter.v)).padStart(2, "0");
        },
      })
      .to(".preloader__inner", { opacity: 0, y: -30, duration: 0.5, ease: "power2.in" })
      .to(preloader, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.9,
        ease: "power4.inOut",
        onStart: () => {
          preloader.style.clipPath = "inset(0 0 0% 0)";
          document.documentElement.style.overflow = "";
        },
      })
      .to(
        "[data-intro-line]",
        { yPercent: 0, duration: 1.1, stagger: 0.12, ease: "power4.out" },
        "-=0.55"
      )
      .to(
        "[data-intro]",
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 },
        "-=0.7"
      );
  }

  /* ---------------- typewriter ---------------- */

  const WORDS = ["memecoins", "defi", "perps", "prediction markets", "market making", "spot trading"];
  const typeEl = document.getElementById("typewriter");

  if (typeEl && !reduceMotion) {
    let wi = 0, ci = WORDS[0].length, deleting = false;
    (function tick() {
      const word = WORDS[wi];
      typeEl.textContent = word.slice(0, ci);
      let delay = deleting ? 50 : 100;
      if (!deleting && ci === word.length) { delay = 2000; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % WORDS.length; delay = 350; }
      ci += deleting ? -1 : 1;
      setTimeout(tick, delay);
    })();
  }

  /* ---------------- hero scroll hand-off to shader ---------------- */

  ScrollTrigger.create({
    trigger: "#hero",
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => { window.__suziHeroScroll = self.progress; },
  });

  gsap.to(".hero__content", {
    yPercent: -14,
    opacity: 0.25,
    ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
  });

  /* ---------------- nav hide / show ---------------- */

  const nav = document.getElementById("nav");
  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle("nav--hidden", y > 140 && y > lastY);
      lastY = y;
    },
  });

  /* ---------------- marquees (velocity-skewed) ---------------- */

  document.querySelectorAll("[data-marquee]").forEach((wrap) => {
    const track = wrap.querySelector(".marquee__track");
    const dir = parseFloat(wrap.dataset.speed) || 1;
    let x = 0;

    gsap.ticker.add(() => {
      const vel = (lenis && lenis.velocity) || 0;
      const speed = (0.045 + Math.min(Math.abs(vel) * 0.004, 0.25)) * dir;
      // track holds doubled content — keep offset in [-50, 0) for a seamless loop
      x = (((x - speed) % 50) - 50) % 50;
      gsap.set(track, { xPercent: x, skewX: gsap.utils.clamp(-8, 8, vel * -0.18) });
    });
  });

  /* ---------------- vision word reveal ---------------- */

  const vision = document.querySelector("[data-words]");
  if (vision) {
    // wrap each word, preserving <em> styling
    vision.innerHTML = vision.innerHTML
      .split(/(<em>.*?<\/em>)/g)
      .map((chunk) =>
        chunk.startsWith("<em>")
          ? `<em><span class="w">${chunk.replace(/<\/?em>/g, "")}</span></em>`
          : chunk
              .split(/\s+/)
              .filter(Boolean)
              .map((w) => `<span class="w">${w}</span>`)
              .join(" ")
      )
      .join(" ");

    const words = vision.querySelectorAll(".w");
    // gsap drives these during scrub — CSS transitions would fight it
    words.forEach((w) => (w.style.transition = "none"));
    gsap.set(words, { opacity: 0.12, y: "0.2em" });
    gsap.to(words, {
      opacity: 1,
      y: 0,
      stagger: 0.04,
      ease: "none",
      scrollTrigger: {
        trigger: vision,
        start: "top 78%",
        end: "bottom 45%",
        scrub: 0.6,
      },
    });
  }

  gsap.to(".vision__orb", {
    yPercent: -30,
    ease: "none",
    scrollTrigger: { trigger: ".vision", start: "top bottom", end: "bottom top", scrub: true },
  });

  /* ---------------- instruments horizontal scroll (desktop) -------- */

  const track = document.getElementById("instruments-track");
  const bar = document.getElementById("instruments-bar");

  if (track && isDesktop && !reduceMotion) {
    const getDistance = () => track.scrollWidth - window.innerWidth;

    gsap.to(track, {
      x: () => -getDistance(),
      ease: "none",
      scrollTrigger: {
        trigger: ".instruments",
        start: "top top",
        end: () => `+=${getDistance()}`,
        pin: true,
        scrub: 1,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
        },
      },
    });

    // gentle parallax inside each card while travelling
    track.querySelectorAll(".card__name").forEach((el) => {
      gsap.fromTo(
        el,
        { x: 30 },
        {
          x: -30,
          ease: "none",
          scrollTrigger: {
            trigger: ".instruments",
            start: "top top",
            end: () => `+=${getDistance()}`,
            scrub: 1.2,
          },
        }
      );
    });
  }

  /* ---------------- how — step reveals ---------------- */

  gsap.utils.toArray("[data-step]").forEach((step, i) => {
    gsap.to(step, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      delay: i * 0.08,
      ease: "power3.out",
      scrollTrigger: { trigger: step, start: "top 82%", once: true },
    });
  });

  /* ---------------- waitlist (UI-only, like the live site) -------- */

  const form = document.getElementById("waitlist-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("waitlist-input");
      if (!input.value.trim()) return;
      document.getElementById("waitlist").classList.add("footer--joined");
    });
  }

  /* ---------------- magnetic buttons ---------------- */

  if (isFine && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      const strength = 0.3;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * strength,
          y: (e.clientY - r.top - r.height / 2) * strength,
          duration: 0.4,
          ease: "power3.out",
        });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ---------------- custom cursor ---------------- */

  if (isFine) {
    const cursor = document.getElementById("cursor");
    const label = cursor.querySelector(".cursor__label");
    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100 };

    window.addEventListener("pointermove", (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
    });

    const dot = cursor.querySelector(".cursor__dot");
    const ringEl = cursor.querySelector(".cursor__ring");

    gsap.ticker.add(() => {
      ring.x += (pos.x - ring.x) * 0.18;
      ring.y += (pos.y - ring.y) * 0.18;
      dot.style.left = pos.x - 4 + "px";
      dot.style.top = pos.y - 4 + "px";
      ringEl.style.left = ring.x - 20 + "px";
      ringEl.style.top = ring.y - 20 + "px";
      label.style.left = ring.x - 50 + "px";
      label.style.top = ring.y - 5 + "px";
    });

    document.querySelectorAll("[data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const mode = el.dataset.cursor;
        cursor.className = "cursor cursor--" + mode;
        label.textContent = mode === "drag" ? "scroll" : "";
      });
      el.addEventListener("mouseleave", () => {
        cursor.className = "cursor";
        label.textContent = "";
      });
    });
  }

  /* ---------------- refresh after assets settle ---------------- */

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
