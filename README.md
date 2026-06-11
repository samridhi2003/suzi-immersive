# Suzi — Liquid Instruments

An immersive concept landing page for [Suzi](https://www.suzi.trade), inspired by
[Active Theory](https://activetheory.net), [Lusion](https://lusion.co) and
[Vertus](https://www.vertus.ai/company) — built entirely on the Suzi design system
(`SuziV1-DS`: `#ff4da9` pink, `#fbfaf4` warm off-white, Inter + Playfair Display,
pastel accent tokens).

## What's inside

- **Preloader** — Active Theory-style percentage counter with the Suzi mark, curtain wipe into the hero
- **WebGL fluid hero** — a raw GLSL domain-warped fbm shader rendering liquid brand pinks over warm cream, with a mouse-reactive warp lens and velocity-driven heat; settles to cream as you scroll away (and stops rendering once off-screen)
- **Lenis smooth scroll** + GSAP ScrollTrigger choreography throughout
- **Velocity-skewed marquees** — outline + italic serif rows that speed up and skew with scroll velocity
- **Protocol belt** — the 13 protocol logos from the SendAI CDN in an edge-masked loop
- **Vision** — word-by-word scrubbed reveal of the mission statement
- **Instruments** — pinned horizontal-scroll gallery of the four live instruments (USDT Yield Optimiser, HL Grid Bot, Polymarket Whale Copy, Memecoin Trend LP), each on its design-system accent (blue / coral / amber / green); native scroll-snap on mobile
- **Custom cursor** — pink dot + trailing ring, contextual states (link / drag / hide), magnetic CTAs
- **Waitlist footer** — pink gradient card matching the live site's early-access treatment (UI-only, no backend)

Honors `prefers-reduced-motion` (static layout, no preloader lock), falls back to a
CSS gradient when WebGL is unavailable, and hides the custom cursor on touch devices.

## Run it

No build step — it's static HTML/CSS/JS with GSAP, ScrollTrigger and Lenis from CDN.

```bash
cd suzi-immersive
python3 -m http.server 4321
# open http://localhost:4321
```

(Or just open `index.html` directly — a server is only nicer for the CDN font/logo caching.)
