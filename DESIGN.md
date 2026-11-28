# Portfolio v2 — "Iris"  (full redesign plan)

Portfolio of **S. Rohith Kannan**: biotechnologist and product engineer, Madurai.
v1 ("Pearl Atelier") is discarded: too much empty cream paper, a single object, a quiet editorial page.
v2 is an **immersive 3D world in pastel light**. Something is always moving, everything reacts to you, and every section has its own visual moment.

---

## 1. The big idea

You don't scroll down a page. **You fly through one continuous 3D world**, a dreamy pastel sky made of light, glass and silk.
The camera travels along a curved path through six "islands" of light, one per section. The DOM text floats on top in glass panels.

The thread through the whole story is **biology becoming technology**: the world is grown, not built. Cells, petals, membranes, DNA-like ribbons, bioluminescence. All of it is rendered as luxury glass, chrome and iridescent pearl. Nothing is a literal textbook diagram.

## 2. Look & feel

| | |
|---|---|
| Background | Never flat. A live **pastel aurora**: a full-screen fluid/noise shader of blush, lavender, peach, mint and sky that slowly flows and changes colour per section |
| Materials | Real refractive **glass** (transmission), **iridescent pearl**, soft **chrome**, frosted panels |
| Light | Bloom, soft god-rays, floating light particles (pollen / bioluminescence) |
| Cursor | Paints **pastel ink** into a fluid simulation: every mouse move leaves a glowing silk trail |
| Type | Huge display serif with glass/iridescent fill on hero words; clean sans for body |
| Motion | Silky, weighted, continuous. Camera flight, parallax depth, magnetic UI, text that assembles from particles |

### Palette: "Pastel Couture"
- Blush `#FFD6E0` · Peach `#FFE5D0` · Butter `#FFF4C9` · Mint `#CFF5E7` · Sky `#CDE7FF` · Lavender `#E3D9FF` · Lilac `#C9B8FF`
- Deep accent for contrast and text: Aubergine ink `#2A1F3D`; secondary `#6E6385`
- Luxury detail: Champagne `#D9B98A` and holographic foil gradients
- Night mode "Moonlight": deep indigo `#120E24`, with the pastels glowing like neon silk

## 3. The journey (sections = islands)

**0. Intro / loader: "Germination"**
A single seed of light grows on a black-to-pastel screen into a glass flower that **blooms open** (petals unfold in 3D). The counter runs 0→100 in the centre. The bloom bursts into the hero world.

**1. Hero: "The Iris"**
- A giant **3D glass iris flower / cell** made of layered iridescent petals, slowly breathing and rotating, refracting the aurora behind it.
- The petals lean toward the cursor; a click sends a ripple of light through the whole world.
- The name `ROHITH KANNAN` is built from **thousands of particles** that fly in and settle; hovering pushes them away like pollen.
- Rotating tagline: *Biotechnologist · Product Engineer · Founder*.
- Live Madurai time, ● Available for work, a scroll cue.

**2. About: "The Membrane"**
- The camera flies *through* the flower into a soft membrane space.
- The portrait sits on a **holographic 3D card** that tilts with the cursor, with foil shine and depth (like a premium trading card).
- The bio is in glass panels; animated stats count up (6 products, 2 startups, 2 lab internships).

**3. Work: "The Garden"**
- Six projects float as **large glass panels in 3D space**, arranged on a slow spiral or carousel ring. Scrolling rotates the ring; drag to spin on mobile.
- Hover: the panel tilts, a liquid distortion runs across the screenshot, and a pastel glow matching that project's colour fills the scene.
- Click: the camera **dives into the panel** and it becomes the case-study page.

**4. Skills: "The Constellation"**
- Skills are glass/pearl spheres orbiting like a **molecule / galaxy**, grouped into 4 clusters (Build, AI, Bio, Product), connected by glowing bonds.
- Hover a cluster and it expands and labels itself; drag to rotate the whole molecule; the spheres bounce off each other (physics).

**5. Journey: "The Helix"**
- The timeline is a **3D double helix of light** (biotech signature). Scrolling climbs it, and each milestone lights up a rung as a glass card unfolds beside it.

**6. Contact: "The Bloom"**
- Everything gathers into a **glowing portal flower** at the centre.
- A huge marquee reads *Let's build something beautiful*.
- A magnetic glass email button copies the address with a burst of petals; social links; résumé download.

**Footer**: signature name in holographic foil, back to top (the camera flies back to the start in a few seconds).

## 4. Extra ideas I'm adding
- **Fluid cursor trail** (pastel ink) on desktop; on mobile, touch paints the same.
- **Section colour shift**: the aurora's palette changes per island (blush hero → lavender about → mint work → sky skills → peach journey → lilac contact).
- **Ambient sound** (off by default): a soft pad with chimes on interactions.
- **Easter egg**: type "bloom" and petals rain across the screen.
- **Day / Moonlight theme**: a circular reveal from the click point.
- **Case-study pages**: a full-bleed hero, a 3D tilted device mockup of the screenshots, challenge → process → outcome, and a scroll-to-next-project flight.
- **Professional copy**: rewritten, recruiter-friendly content drawn from your résumé and live projects (no filler, no invented numbers).

## 5. Responsive plan
- **Desktop**: the full 3D flight, fluid sim, glass transmission, bloom.
- **Mobile**: its own layout, not a squeezed desktop. Vertical camera path, swipeable 3D work carousel, cheaper glass (fake refraction), a lighter fluid sim and particle counts, large touch targets. Target: smooth on mid-range Android.
- Reduced-motion users get beautiful static pastel scenes with simple fades.

## 6. Tech
Next.js 16 · React Three Fiber + drei (MeshTransmissionMaterial, Float, Sparkles) · postprocessing (bloom, chromatic aberration, noise) · GSAP ScrollTrigger + Lenis for the camera flight · custom GLSL (aurora, fluid sim, liquid distortion, particle text) · rapier (skills physics) · Zustand.
The existing content, project screenshots, résumé and portrait are reused.

## 7. Build order
1. Aurora background + fluid cursor + camera-flight skeleton (so the "wow" exists from day one)
2. Loader bloom + hero iris + particle name
3. About holo card · Work 3D garden · Skills molecule · Helix journey · Contact portal
4. Case studies + dive transition
5. Mobile pass, theme, sound, polish, performance, SEO, deploy
