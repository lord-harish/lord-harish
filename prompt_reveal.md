# BUILD THIS PORTFOLIO LANDING PAGE

Redesign the landing-page experience of my existing portfolio into a premium, cinematic, scroll-driven experience.

The most important visual interaction is:

**ASUS TUF F15 laptop screen → portfolio emerges from the screen → reveal expands → full portfolio**

This must feel like the laptop is a physical portal into my portfolio.

Do not make this look like a generic developer portfolio.

---

# 1. FIRST: INSPECT THE EXISTING PROJECT

Before changing anything:

- Inspect the complete project structure.
- Identify the framework and existing routing.
- Identify the existing portfolio sections and content.
- Reuse existing components, data, assets and functionality where appropriate.
- Do not delete working portfolio functionality.
- Do not replace existing content with fake content.
- Do not invent achievements, companies, statistics or experience.
- Keep existing links functional.

Then implement the new landing-page experience around the existing portfolio.

---

# 2. HERO — INITIAL STATE

The initial viewport must be extremely minimal.

Background:

- Pure white or extremely subtle off-white.
- No gradients.
- No cards.
- No large hero heading.
- No navbar dominating the screen.
- No unnecessary decorative elements.
- No generic AI graphics.

The main visual element is my **ASUS TUF F15**.

I have provided reference images of my actual ASUS TUF F15.

Use those images as the visual reference.

Do NOT use:

- MacBook
- generic laptop mockup
- futuristic laptop
- random gaming laptop
- 3D laptop illustration
- unrelated stock laptop

The laptop should visually resemble my actual ASUS TUF F15.

---

# 3. LAPTOP POSITION

Place the ASUS TUF F15 prominently in the center of the first viewport.

The laptop should:

- preserve its original aspect ratio
- remain sharp
- have realistic proportions
- not be stretched
- not be distorted
- not be cropped incorrectly

Use the front-facing laptop image as the primary image for the reveal.

The angled images can be used later if useful, but the front-facing image should drive the main screen reveal.

---

# 4. INITIAL HERO TEXT

Keep the initial page almost completely blank.

Only include a very subtle scroll indicator near the bottom:

SCROLL TO EXPLORE

with a minimal downward indicator.

Do not introduce my name or a large hero paragraph before the interaction.

The laptop should be the hero.

---

# 5. THE MOST IMPORTANT PART — LAPTOP SCREEN REVEAL

DO NOT use the center vertical-strip reveal.

DO NOT start with:

```css
clip-path: inset(0 50% 0 50%);
```

The **actual ASUS TUF F15 display must be the initial reveal area.**

The laptop screen itself acts as a portal/window into the portfolio.

Initially, the portfolio content is hidden.

When the user starts scrolling, the first visible portfolio content appears **inside the laptop's physical screen**.

Conceptually:

```text
              ASUS TUF F15

        ┌───────────────────────┐
        │                       │
        │     HELLO, I'M        │
        │       HARISH          │
        │                       │
        └───────────────────────┘
```

The content must appear only inside the display area.

The laptop image remains visually in front of the portfolio content.

The user should feel:

**"The portfolio is coming out of my laptop screen."**

Not:

**"A webpage is appearing behind a laptop."**

---

# 6. SCREEN MASK

Create a dedicated reveal layer behind the laptop.

Structure the visual layers approximately like this:

```text
HERO
│
├── White background
│
├── Portfolio content / reveal layer
│
└── ASUS TUF F15 image
       ↑
       visually above reveal layer
```

The portfolio reveal layer must initially be clipped to the actual laptop display.

Use a polygon-based `clip-path` or another precise masking technique.

Example concept:

```css
clip-path: polygon(
  screenTopLeft,
  screenTopRight,
  screenBottomRight,
  screenBottomLeft
);
```

Do not use a generic rectangle if it doesn't align with the actual screen.

The mask must match the physical screen boundaries in the supplied laptop image.

---

# 7. SCREEN COORDINATES

The supplied front-facing laptop image should be treated as the source of truth.

Determine the screen's four corners relative to the image:

- top-left
- top-right
- bottom-right
- bottom-left

Do not randomly guess these coordinates.

Create a reusable configuration such as:

```js
const screenMask = {
  topLeft: {...},
  topRight: {...},
  bottomRight: {...},
  bottomLeft: {...}
}
```

or an equivalent responsive system.

The mask must remain aligned with the laptop when the laptop scales.

Do not hard-code coordinates that only work at one desktop resolution.

---

# 8. SCROLL ANIMATION

Use a scroll-driven animation.

Preferred stack:

- GSAP
- ScrollTrigger

If GSAP is already installed, reuse it.

If not, add it cleanly.

Use:

- `scrub`
- pinned hero section
- transforms
- clip-path animation
- carefully controlled layering
- smooth interpolation

The animation must be controlled by the user's scroll position.

Do not use a simple timed animation.

Do not use a simple fade.

Do not use a simple slide.

Do not use a basic zoom.

---

# 9. REVEAL SEQUENCE

The animation should happen in several stages.

## STAGE 1 — REST

White page.

Laptop is centered.

Portfolio is hidden.

```text
┌─────────────────────────────┐
│                             │
│                             │
│       ASUS TUF F15          │
│                             │
│                             │
└─────────────────────────────┘
```

---

## STAGE 2 — SCREEN REVEAL

User begins scrolling.

Portfolio becomes visible ONLY through the laptop display.

```text
┌─────────────────────────────┐
│     HELLO, I'M HARISH       │
│                             │
│       AI / ML BUILDER       │
│                             │
└─────────────────────────────┘
```

The laptop remains clearly visible around it.

---

## STAGE 3 — SCREEN EXPANSION

Continue scrolling.

The reveal starts expanding beyond the physical laptop screen.

The portfolio content should progressively escape the screen boundaries.

The laptop should subtly scale/move as the portfolio takes over.

---

## STAGE 4 — FULL REVEAL

The clip-path eventually expands until the portfolio occupies the entire viewport.

The laptop becomes visually secondary and then disappears naturally.

Do NOT abruptly remove the laptop.

Do NOT create a white flash.

Do NOT create a sudden opacity jump.

The transition must feel continuous.

---

# 10. VISUAL STORY

The entire animation should communicate:

```text
EMPTY WHITE SPACE

        ↓

    ASUS TUF F15

        ↓ scroll

  CONTENT INSIDE SCREEN

        ↓ scroll

  CONTENT ESCAPES SCREEN

        ↓ scroll

   FULL PORTFOLIO

        ↓

 NORMAL SITE EXPERIENCE
```

The laptop is not decoration.

It is the **portal into the website**.

---

# 11. FIRST CONTENT AFTER REVEAL

Once the reveal expands enough, introduce my existing portfolio identity.

Use my actual existing content.

The visual hierarchy should eventually communicate something similar to:

**HARISH PRANAV**

AI / ML • IoT • Edge AI • XAI

Followed by my existing introduction/content.

Do not invent information.

Do not make the typography unnecessarily huge.

Keep it premium and editorial.

---

# 12. TRANSITION INTO THE NORMAL PORTFOLIO

After the reveal completes, the site should naturally continue into my existing portfolio.

The animation should not feel like a separate demo.

It should feel like the actual beginning of the website.

The transition should lead naturally into:

- About
- Projects
- Skills
- Achievements
- Experience / work
- Contact

Use the existing project structure/content where available.

---

# 13. DESIGN LANGUAGE

Target aesthetic:

- premium
- minimal
- cinematic
- editorial
- technical
- sophisticated
- modern
- intentional

Avoid:

- harsh gradients
- rainbow colors
- generic SaaS layouts
- excessive cards
- three-card feature rows
- excessive rounded containers
- huge drop shadows
- emojis
- generic AI illustrations
- stock laptop imagery
- excessive glassmorphism
- unnecessary decorative shapes
- excessive animation

The **scroll reveal is the hero**.

Everything else should support it.

---

# 14. TYPOGRAPHY

Use the existing project's typography if it already fits.

If typography needs improvement, choose a clean modern typeface with strong editorial character.

Do not automatically use:

- Inter
- Geist
- Space Grotesk

unless the existing project already uses them and they genuinely fit.

Typography should feel intentional rather than like a default template.

---

# 15. LAPTOP ANIMATION

Keep the laptop relatively stable during the beginning of the reveal.

Do not immediately throw it around the screen.

Suggested progression:

```text
0%–25%
Laptop remains almost stationary.

25%–55%
Portfolio emerges from screen.

55%–80%
Reveal expands beyond screen.
Laptop subtly scales/moves.

80%–100%
Portfolio takes over.
Laptop becomes secondary and exits naturally.
```

These percentages are guidelines, not strict requirements.

Tune the motion visually.

---

# 16. PERFORMANCE

The animation must be smooth.

Avoid:

- React state updates on every scroll event
- unnecessary re-renders
- expensive layout calculations every frame
- huge unoptimized images
- multiple competing scroll libraries

Prefer GPU-friendly transforms.

Use `will-change` only where appropriate.

Optimize the laptop image.

Do not sacrifice image quality unnecessarily.

---

# 17. RESPONSIVE BEHAVIOUR

## Desktop

Full cinematic experience.

Large ASUS TUF F15.

Accurate screen mask.

Long enough scroll distance for the reveal to feel premium.

## Tablet

Scale the laptop appropriately.

Maintain the screen-origin reveal.

Adjust mask coordinates responsively.

## Mobile

Do not force the desktop laptop composition into a tiny viewport.

Create a mobile-specific composition if necessary.

Still preserve the core idea:

**device → screen → portfolio reveal**

Prevent:

- horizontal scrolling
- broken clip-path
- clipped laptop
- oversized content
- layout jumps

---

# 18. ACCESSIBILITY

Respect:

```css
@media (prefers-reduced-motion: reduce)
```

For reduced motion:

- disable the complex scroll animation
- show the portfolio normally
- keep the laptop visual if appropriate
- maintain accessibility and readability

The website must remain usable without animation.

---

# 19. SCROLL BEHAVIOUR

The hero should be tall enough to make the reveal cinematic.

Use a pinned/sticky animation section.

The user should have enough scroll distance to understand what is happening.

Do not complete the entire animation within a tiny scroll movement.

The reveal should breathe.

Scrolling backward must also reverse the animation smoothly.

Refreshing the page should not leave the animation in a broken state.

---

# 20. IMPORTANT TECHNICAL REQUIREMENT

Keep the laptop and reveal layer inside the same positioning coordinate system.

For example:

```text
.hero
  └── laptop-stage
       ├── reveal-layer
       └── laptop-image
```

The reveal layer and laptop image must scale together.

This is critical because the screen mask needs to stay registered with the physical laptop display.

Do not position the reveal independently using unrelated viewport coordinates.

---

# 21. DO NOT FAKE THE EFFECT

Do not create a screenshot of the portfolio and place it inside the laptop.

The portfolio should be actual HTML/CSS content.

The clip-path should reveal the actual DOM content.

This allows the portfolio to remain:

- responsive
- interactive
- accessible
- selectable
- real
- maintainable

The laptop is simply the visual foreground layer.

---

# 22. QUALITY CHECK

After implementation, test:

- 1920×1080
- 1440×900
- 1280×800
- tablet
- mobile
- browser resize
- scrolling down
- scrolling back up
- fast scrolling
- slow scrolling
- refresh during animation
- reduced motion

Check especially:

- screen mask alignment
- no horizontal overflow
- no flickering
- no white flashes
- no sudden jumps
- no distorted laptop
- no content leaking outside the mask
- no broken z-index
- no layout shift
- smooth reverse animation

---

# 23. MOST IMPORTANT DESIGN RULE

Do not interpret this as:

"Put a laptop above my portfolio."

Interpret it as:

**"My laptop screen is the doorway into my portfolio."**

The ASUS TUF F15 screen must be the origin of the first reveal.

The portfolio must emerge from the screen.

The reveal must then expand and take over the entire viewport.

That interaction is the signature of the landing page.

Build it with a polished, production-quality finish rather than a quick demo.