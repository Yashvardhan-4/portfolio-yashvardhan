# Yashvardhan Borude · Portfolio motion master plan

[Try the motion study](./motion-study.html) · [Live site](https://www.yashvardhanborude.tech/) · [OriginKit](https://www.originkit.dev/)

## Current desktop direction

A paper plane leaves the initials in the header and lands on the postcard in Contact. The trip follows the visitor's scroll in both directions. Each stop uses an existing section.

1. **Opening** — The required introduction folds away. The first name turns into view, then eight pen strokes draw the surname and underline. Use Shift + I to replay the sequence.
2. **Landscape** — Two paintings share a horizon, hill fort and winding river. Switching themes crossfades the daylight and moonlight views in place. Glyph Meadow starts after the last pen stroke and falls back to a small canvas on slow graphics hardware.
3. **Work and Milestones** — The plane leaves the title, turns into the margin and travels alongside the work. The logo stays clickable. View work is the only hero action.
4. **Contact** — The plane settles beside the air mail stamp. The fur tile opens Sprout and responds directly to the pointer.

Reduced motion keeps the introduction, shows the finished lettering, and leaves the plane beside the logo. Check both themes and reverse direction mid-scroll when reviewing changes.

[Divith Chhajed](https://divithchhajed.com/) inspired the traveling mark. The [daytime meadow](https://www.pinterest.com/pin/622130136025351191/) and [night sky](https://in.pinterest.com/pin/909586455960343657/) informed the palette. [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/) informed the pacing between sections.

## Earlier motion study

The storyboard and [component placement plan](#the-16-originkit-favorites) below document the earlier concept. The desktop direction above supersedes its portrait, Craft section and optional introduction.

**Give the most memorable movement to the work.** Open straight on the person, carry the eye from the portrait into three projects, then let the page settle so visitors can read and reach out. The final flourish belongs to the visitor who sends a message.

The study is a local storyboard. Open it in a browser from this folder, switch Petrichor and Obsidian, and use Next scene or Replay. It uses existing portfolio assets and original browser animations to test pacing. It simplifies the physics, fonts and postcard, uses buttons to step through scenes, and sends nothing. The production page should stay vertically scrollable.

## What to keep and what to fix

| Finding from the live page or source | Design decision | Priority |
|---|---|---|
| On a fresh visit the letter sequence runs for 1.15 seconds before a theme choice. The hero starts its own entrance behind the overlay. At about 355 CSS pixels wide the theme labels, descriptions and buttons collide. | Show the hero immediately. Keep the split theme scene as an optional desktop replay. Use stacked, full-width choices on small screens. | First |
| The dark halftone portrait and light ID badge each make the introduction personal. Three hero buttons, two floating Sprout controls and several header actions compete with them. At phone width both Sprout controls overlap hero actions. | Preserve both portraits. Give Explore my work one prominent button. Keep Résumé as a text link and Contact in the nav. Place Sprout in the phone menu. | First |
| The first scroll reaches a sentence full of tool chips, a pixel measurement label and a 32-tool strip before project evidence. | Move Work to chapter 02. Turn Craft into a short explanation of decisions made on those projects. Put the full tool list behind an explicit disclosure. | First |
| A five-card project deck, a split-flap board, multiple metadata rows and mock browser chrome compete with the cover. The board wraps awkwardly on phones. | Show three featured projects with a stable visual frame and one changing index. Keep all eight projects in the archive. Retire the homepage board and synthetic hostnames. | Next |
| The contact section combines a moving globe, background, marquee, dock and fixed companions. The submit handler starts flight before the server response. | Keep the globe and postcard, quiet the surroundings and reserve flight for confirmed delivery. | Next |

These are visual observations and a code review. Performance numbers below are proposed acceptance targets. No production performance trace or visitor analytics were collected.

## Storyboard

### 01 · Intro — let the first movement finish

Keep **Curiosity, made tangible.** The serif opening and strong sans-serif finish already feel like a signature. Put the engineering role near the headline and replace the generic supporting sentence with an example.

> I’m Yashvardhan. I build software for real businesses and explore how AI can make complex data easier to understand.

| Time from entry | Visible action |
|---|---|
| 0 ms | Navigation, role, text layout and links are available. Reserve portrait space. Start a bottom-edge reveal on “Curiosity,”. |
| 80 ms | Begin the second line. Both lines use a 540 ms reveal. Avoid blur, shine and opposing sideways movement on the same text. |
| 120–420 ms | Supporting text settles by 8 px. Keep the primary link usable throughout. |
| 0–620 ms | Petrichor’s badge makes one small swing and settles. Obsidian’s dots resolve once, leaving violet threads subdued. Wait for deliberate interaction before moving the portrait again. |
| First deliberate scroll | Move only the portrait up to 20 px. Let the hero’s bottom rule fill toward the first project as the page moves naturally. Reverse with scroll. |

On phones show role, headline, one short sentence and the primary action **before** the portrait. Offer a static badge or halftone poster if animation is disabled or still loading. Use the saved theme on entry. Keep the theme names and place the switch in the header. A theme change should preserve scroll position and avoid replaying the hero.

### 02 · Selected work — the main motion sequence

The recommended order assumes the primary audience is software engineering and AI internship recruiters, based on the current availability message. For an AI research application, lead with CardioMamba instead.

| Order | What the visitor should understand | Visual evidence to show |
|---|---|---|
| 01 · Shivkush Nursery | A paid client needed a bilingual storefront and reliable inventory management on poor connections. | Begin with the existing storefront. In the case study, show a short offline browsing sequence and a redacted inventory view. |
| 02 · TRACE-X | An analyst can remove a link to test how a money trail changes. | Show the graph before and after removing one edge. Label it a prototype. Use the existing cover until that capture is ready. |
| 03 · CardioMamba-EM | The research combines heart sounds and ECG traces. | Keep the ribbon artwork as the cover. Pair it with a labeled signal diagram and evaluation context in the case study. Avoid presenting research results as clinical outcomes. |

**Desktop.** Keep three semantic articles in normal document order. Place one sticky 16∶10 visual alongside them. When an article crosses the middle of the viewport, change the counter, tint and cover from the same active index. Reveal the incoming cover from the bottom over 480 ms, reversing direction on upward scroll. Keep the outgoing image behind it until the new one has decoded. Rapid scroll should land directly on the latest selection. Avoid forced snapping, extra blank scroll distance or trapping the wheel.

**Small screens and short laptops.** Use ordinary stacked cards when the viewport is narrower than 1024 px or too short to fit the visual and header. Cover, title, one-sentence outcome, role and one case-study link are enough. Let the rest live on the project page. No tiny browser bars or floating controls over screenshots.

**Click through.** Use the existing /projects/[slug] pages as the primary destination. Keep a normal link for opening in a new tab. Use a short cover reveal on entry and preserve the referring scroll position on Back. If the story modal stays, label it Quick view and make it keyboard dismissible with focus restored. Avoid making visitors pass through both surfaces.

**Content cleanup.** Pull featured slugs from one ordered list. Compute the displayed index, total and archive count from the data. Never invent a .dev host for a project without a live URL. Show Code only for a project-specific link. CardioMamba and Shivkush currently point at the general GitHub profile in carouselProjects.ts.

### 03 · Craft — slow down for one sentence

> For a nursery, I designed for unreliable connections. For TRACE-X, I made relationships visible. For CardioMamba, I worked within a small model budget.

Open with the Glyph Meadow scene described below. Put the paragraph on a solid surface below the field, with links to the corresponding projects. Use the editorial serif at a comfortable reading width. Remove the selection rectangle, dimension label and auto-moving tool strip from the default view. Keep the copy still while the meadow is visible.

### 04 · Milestones — give the visitor control

Keep the featured certificate and the desk/grid switch. Default to the grid on touch and reduced motion. Start with the result, then explain the event. Move the drag instruction beside the draggable cards rather than above the featured certificate. Let cards lift 4 px on hover or focus and open with Enter or tap. Offer a visible close action. Never require dragging to discover a result.

### 05 · Contact — finish with the postcard

Use a still background and remove the scrolling footer text. Put the form and copyable email first on mobile. Load the globe only as Contact approaches. Keep the social dock compact and give primary links visible labels.

1. While submitting, keep the paper plane on the postcard and announce “Sending…”.
2. When /api/contact returns delivered=true, announce success immediately and animate one 900 ms route. The status must remain visible after the animation.
3. If delivery fails, preserve the draft and offer Retry, Open email app and Copy draft. Opening a mail client does not confirm delivery. Avoid replacing the clipboard without a click. Trigger Sprout’s sent reaction only on confirmed success.

## The 16 OriginKit favorites

### The signature scene · How I build

Just after the last featured project, the project frame scrolls away and a wide night sky comes into view. The visitor sees a short question above the grass.

> How do you build for a patchy connection?

Below the field, answer in plain language. “At Shivkush Nursery, customers can explore plants even when their connection drops.” Link to the offline design decision in the case study. Follow with the other two examples from Craft. This connects the meadow to a specific project.

1. **Composition.** In CraftShowcase.tsx, reserve a wide scene around 55–65 svh tall on desktop. Keep the question in the upper left, the moon clear of the letters and grass in the lower half. In Petrichor, frame the night scene with linen margins. In Obsidian, fade the edges into the page. On a phone, put the question above the field.
2. **Interaction.** Start one gentle gust as the scene enters view. Leave the field available for a pointer brush or a tap. Place the existing pixel Sprout at the edge with a real “Ask Sprout” button. Opening the drawer pauses the meadow. Sprout’s placement and the entry gust are custom integration ideas.
3. **Exit.** Let the grass scroll away at normal speed. No pinning or scroll capture. Stop rendering offscreen. Offer Pause and a static version for reduced motion or unavailable WebGL. Keep the question, answer and links as regular HTML.

### Placement map

| Priority | Component | Location and treatment |
|---|---|---|
| First | [Glyph Meadow](https://www.originkit.dev/components/glyph-meadow) | Owns the transition from Work to Craft. The glyphs connect the halftone portrait, pixel Sprout and real nursery project. |
| First | [Cloud Sky](https://www.originkit.dev/components/cloud-sky) | Petrichor hero. Replace the existing moving clouds and weather layers. Bias the sky toward the lanyard, with a calm area behind the text. |
| First | [Halftone Bloom](https://www.originkit.dev/components/halftone-bloom) | Obsidian hero. Replace Threads with a faint violet arc along the lower edge. Keep the portrait crisp. If two dot grids interfere, use the bloom on the archive header instead. |
| First | [Flotsam Cistern](https://www.originkit.dev/components/flotsam-cistern) | app/not-found.tsx. Float the 404 digits above a persistent Return home link. Keep the route message and link usable before graphics load. |
| Second | [Velour Bolster](https://www.originkit.dev/components/velour-bolster) | Petrichor’s View all projects button at the end of SelectedWork.tsx. Moss fabric, ivory label and a short press. |
| Second | [Venom Button](https://www.originkit.dev/components/venom-button) | Same archive link in Obsidian. Use a pale inset behind the black button for contrast. Limit strand reach to the button area and turn off the site cursor effect there. |
| Second | [Plush Tile](https://www.originkit.dev/components/plush-tile) | One Sprout avatar inside the open chat drawer. Use existing mascot artwork. Keep the closed trigger lightweight. |
| Second | [Glyph Iris](https://www.originkit.dev/components/glyph-iris) | Closing illustration in the Shivkush Nursery case study. A single ASCII flower blooms after the real product screenshots and before Next project. |
| Second | [Appear Text](https://www.originkit.dev/components/appear-text) | /projects header. Adapt the repeated grid to resolve once into “Work”. Preserve a real page heading and skip playback on Back. |
| Optional | [Light Bloom](https://www.originkit.dev/components/light-bloom) | A restrained edge light on the featured Milestones certificate. Keep it outside the document and pause while inspecting. Try a static gradient first. |
| Optional | [Rain Puddle](https://www.originkit.dev/components/rain-puddle) | A narrow dark footer below the Contact postcard, after the globe leaves view. Replace the moving text and ripples there. Keep links on a solid strip. |
| Alternative | [Lifelike Meadow](https://www.originkit.dev/components/lifelike-meadow) | Daylight grass and flowers for the same Craft slot if Petrichor needs a brighter version. Start with Glyph Meadow in both themes. |
| Optional scene | [Still Sunset Meadow](https://www.originkit.dev/components/still-sunset-meadow) | A voxel habitat for pixel Sprout, available through an optional “Visit Sprout” action in the chat drawer. |
| Optional scene | [Meadow Sundown](https://www.originkit.dev/components/meadow-sundown) | A separate day-to-night view opened intentionally from the theme menu. Its wheel and swipe controls would interrupt ordinary page scrolling. Give it a visible exit. |
| Optional scene | [Swarm Morph](https://www.originkit.dev/components/swarm-morph) | A botanical experiment visitors can open from Sprout’s habitat. Use a tap to transform a leaf into a flower. Keep it separate from the project imagery. |
| Optional scene | [Infinite Text Passage](https://www.originkit.dev/components/infinite-text-passage) | An opt-in intro replay using “Curiosity / Code / Craft”. Adapt it to end after one cycle with an immediate Skip control. |

**Build in stages.** Prototype Glyph Meadow first, then compare each hero treatment against the current one on a real phone. The 404 scene can ship independently. Only after those pass should the archive buttons and chat artwork be added. Keep optional scenes out of the home bundle. Mount one decorative WebGL scene at a time, release it when replaced and provide regular HTML links and static fallbacks. Profile the existing portrait and lanyard together with the chosen backdrop.

## Earlier OriginKit options

These are alternatives. Keep Mask Text Reveal if the headings need it. Leave Scroll Text Highlight off while Glyph Meadow is on screen, and use a single interaction style per button.

| Component | How to use it | What it replaces |
|---|---|---|
| [Mask Text Reveal](https://www.originkit.dev/components/mask-text-reveal) · first | Use two spans inside one semantic h1. Keep the portfolio fonts, reveal from the bottom and stagger by 80 ms. Give italic descenders room. | The hero’s blur, continuous shine and split horizontal exit. |
| [Scroll Text Highlight](https://www.originkit.dev/components/scroll-text-highlight) · optional | Use word mode only if the meadow has already left the viewport. Its GSAP ScrollTrigger implementation needs one scoped instance with cleanup. Keep contrast in the initial state. | The animated tool-chip sentence. |
| [Arrow Reveal Button](https://www.originkit.dev/components/arrow-reveal-button) · optional | Try only on Explore my work. Limit badge expansion so the label stays visible. Keep a clear focus outline. If the default effect hides the label, keep the existing pill with just the arrow movement. | Magnetic movement on that one CTA. |
| [Hover Image Reveal](https://www.originkit.dev/components/hover-image-reveal) · optional | Try on a desktop archive list only. Its editor describes six items, while this archive has eight. Verify a data-driven version supports every row before adopting it. Keep inline thumbnails on touch and a stable preview on focus. | The two-column archive grid only if the list proves easier to scan. |

Skip [Masthead Reveal](https://www.originkit.dev/components/masthead-reveal) because the intro already delays access. [Sync Scroll](https://www.originkit.dev/components/sync-scroll) duplicates the existing marquee behavior. [Image Reveal](https://www.originkit.dev/components/image-reveal) adds a WebGL dissolve where visitors need to inspect a screenshot.

Use each component’s **Get this Component → Code** panel to inspect source, package imports and usage terms before integrating. The current project uses React 18, Next.js 14, Framer Motion 11, GSAP 3 and Lenis. Check for Framer-only APIs and a second Motion runtime. Adapt behind small client components. Keep navigation, headings and project links rendered on the server. No new package is needed for the storyboard.

## Motion and visual rules

| Interaction | Starting value | Constraint |
|---|---|---|
| Press or focus | 140–180 ms | Immediate focus ring. Hover stays within 4 px. |
| Control or panel | 220–320 ms | Animate opacity and transform. Keep the hit area stationary. |
| Project cover | 480 ms | One directional mask. Hold the frame size. |
| Hero | 540 ms per line | Use the existing cubic-bezier(0.16, 1, 0.3, 1) for entrances. |
| Scroll | Proportional | No second easing layer over scroll progress. Let touch scroll natively. |
| Reduced motion | Instant or ≤120 ms fade | No intro gate, smoothing, scroll-linked travel, physics, autoplay, prolonged route or custom cursor. |

Keep Instrument Serif for expressive phrases, Space Grotesk for strong headings, Geist for prose and Geist Mono for small labels. Keep the current ink/violet and linen/moss palettes. Use one 12-column grid with the same left edge for the brand, title, project copy and contact heading. Start with 20 px mobile gutters, 64 px desktop gutters, 16–18 px body text and a 60-character reading measure. Keep one full-contrast action per view. Use the native cursor on navigation and forms. Remove global click sparks and reserve ripples for a deliberate theme change.

## Build order and review gates

All paths below are relative to src/. Each pass can be reviewed separately.

| Pass | Changes | Ready when |
|---|---|---|
| 1 · Access | app/page.tsx, app/layout.tsx, components/ui/SitePreloader.tsx, components/ai/SproutAITrigger.tsx, components/mascot/SproutMascot.tsx. Make the intro opt-in via existing replay controls, simplify Sprout, move Work ahead of Craft. | A fresh visit and a direct #work link both work with no theme decision. No overlay crosses text, controls or form fields at 355 px. |
| 2 · Navigation | components/providers/SmoothScrollProvider.tsx, components/navigation/MinimalEditorialNav.tsx, components/ui/ChapterRail.tsx, app/globals.css. Give the hero an explicit id. Centralize chapter metadata, order, offsets and current hash. | Header /#work, hero #work and chapter buttons land at the same heading. Back works. Keyboard focus reaches the destination. |
| 3 · Hero | components/hero/MonumentalHero.tsx, DigitalExhibitionStage.tsx and components/ui/Lanyard.tsx. Add the mask reveal, render one responsive badge instance, and mount the active theme’s visual only. | Both themes show one composed entrance, with text and links available if the canvas fails. |
| 4 · Work | components/work/SelectedWork.tsx, data/carouselProjects.ts, data/projects.ts, app/projects/page.tsx and components/work/ProjectDetailView.tsx. Build the three-project sequence, connect the archive and remove duplicate metadata. | Forward, reverse and quick scrolling keep the visual and copy aligned. All eight archive entries and deep links remain reachable. |
| 5 · Finish | components/craft/CraftShowcase.tsx, components/about/AboutPhilosophy.tsx, components/contact/ContactColophon.tsx and PaperPlaneGlobe.tsx. Integrate the meadow prototype and form states, then test optional effects separately. | Visitors can read, navigate, open a milestone and complete every contact state without hover, drag or animation. |

### Implementation details that affect smoothness

- Centralize motion preferences and timing in a small shared module. Listen for changes while the page is open. CSS reduced-motion overrides alone cannot stop JS loops. Use Framer Motion for layout, entrances and project state. Scope GSAP to the highlighted paragraph if using the OriginKit implementation.
- The current Lenis listener handles hrefs beginning with #, the header uses /# and the rail calls scrollIntoView. Route same-page jumps through one handler with the actual header height plus 16 px. Preserve modified clicks, hash history, cross-page links and native keyboard behavior. Avoid two scroll animations for the same jump.
- Keep the existing visibility observers where available. Opacity zero alone leaves the hidden theme mounted. Inspect Threads, the two responsive lanyard mounts and AtmosphericBackground. Unmount inactive theme effects, stop offscreen frame work and dispose listeners, observers and graphics resources on cleanup.
- Reserve image dimensions, reuse the existing WebPs, preload only the first required visual and decode the next project before swapping. Delay chat internals and the globe until needed. Prefer a static poster on constrained devices. Measure before adding another canvas.

### Release checklist

- [ ] Test production builds at 320, 355, 390, 768, 1024 and 1440 px, including a short laptop, a real touch device, both themes, 200% zoom and keyboard-only navigation.
- [ ] Test refresh, direct hashes, archive → detail → Back, fast reverse scroll, resizing, a theme change mid-page and reduced motion toggled during use.
- [ ] Test the contact endpoint with mocked success, rejection, timeout and mailto fallback. No real message is needed.
- [ ] Compare identical before/after production traces on a throttled device. Aim for LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1 at the 75th percentile when field data is available. Check animation frames separately against a 16.7 ms budget at 60 Hz.
- [ ] Ask a first-time viewer to identify Yashvardhan’s role, open one case study and find contact. If a transition slows any of those tasks, shorten or remove it.
