# How we built a perfume store you can almost smell

“First Rain” started with a very specific moment. The courtyard is still warm, rain hits the stone, and the jasmine gets louder. The challenge was to give that moment a shape on a screen. We started in a rainlit window and let the visitor open the bottle.

## Put the scent in one place

Open [scents.ts](src/data/scents.ts). Each record brings a name, colour, family, opening line and short story together with the three notes and a price for 50 ml. We derive the 30 and 100 ml prices once. A 2 ml sample costs ₹199. The same record drives the campaign headline, ingredient labels, origin scene, bag and sample picker.

This makes a useful first test. Choose First Rain at 100 ml, add a 50 ml Velvet Fig, then pick up a Neon Rose sample. The bag should show three separate lines totalling ₹21,449. Changing the quantity of one size should leave the other two alone.

## Make one bottle come apart

We built [the models](src/bottles.ts) from the base upwards. Every bottle uses the same four-unit height, so the camera and leader lines work across the collection.

1. **Choose the silhouette.** We rounded a slab for First Rain, revolved a curved profile for Velvet Fig and flattened the bottom of a sphere for Neon Rose. Ghost Vetiver gets its taper by narrowing the vertices nearer the neck.
2. **Give the glass some depth.** Start with the outer shape, nest a slightly smaller liquid volume inside it and leave space below for a heavy base. A separate collar sits on the shoulder.
3. **Assemble the pump.** Add a cylinder for the actuator, a small dark outlet and a narrow, slightly angled tube that reaches into the juice. Group them together. The cap can now lift without moving the pump.
4. **Print the label.** Draw a double rule, house name and scent name onto a canvas after the fonts load. Map that texture onto a small plane in front of the bottle.
5. **Light the edges.** We arranged bright vertical planes, an overhead light and a dark strip around an empty studio. A PMREM environment gives the metal and glass a different reflection as the bottle turns. We used a physical glass material with an index of refraction of 1.51, low roughness and clearcoat.

The first large render looked milky, and the label almost disappeared. We moved the label into a separate draw pass and adjusted the glass opacity. In the shop window we chose a generated campaign photograph for the tiny beads of water, lettering and bright edge reflections. On the shelf, a lighter closed mesh carries the photographic glass texture. The exploded view keeps separate, moving parts.

## Choreograph the reveal

The pinned sections share a single scroll calculation. Subtract the top of the section from the scroll position, divide by its available travel and clamp the result between zero and one. That gives a reversible position for every part.

```text
open = ease into the first third × ease out before the last eighth
bands = ease in near 36% × ease out near 76%
shrink the model as the stack gets taller
raise cap, collar and pump by different multiples of open
keep the glass near the middle and lower the liquid
when the bands appear, replace the juice with three tinted layers
align the ingredient pictures and callouts with those levels
return every group to its resting position before wrapping
```

The shelf lettering comes from the outlines of our local Archivo type. We gave the letters thickness, bevelled their edges and passed the local vertex positions to a shader. Each letter shares the same moving waterline.

```text
centre = nearest bottle to the shelf position
distance = absolute distance to the centre
level = resting fill − distance × drain amount
surface = level + a small sine wave along the width
below the surface, use the active scent colour
above it, leave the glass frosted
draw a thin highlight where the two meet
```

As a name leaves the centre, the level drops. The next name fills as it settles. For **Leave a trail**, we turn that boundary sideways and move it along with the spray.

## Check a single frame before the whole sequence

We wrote [short prompts for each scene](README.md#the-prompts-we-used), then checked the resting frame, the middle of the interaction and the result. For product shots, the generation prompts specified the same label, lens position, thick glass base and softbox lighting. We kept the landscape photos free of type so the stories could wrap differently on phones. The [complete prompt log](IMAGE-PROMPTS.md) includes the ingredient sheet.

A screenshot of the first wheel exposed a problem. At miniature scale, the coloured models lost their labels and looked like painted blocks. We switched to transparent product portraits on camera-facing WebGL instances. We space them by distance along the ellipse, which reduces crowding at the short ends. A soft shadow follows each instance. The centre shows a larger portrait, and the same 48 instances move into the grid.

We checked 1440 × 810 and 1600 × 900 laptop views along with 390 × 844 and 390 × 866 phone views. We shortened the mobile headline when a name ran long and moved the order controls below the exploded bottle. The mobile bag opens from the bottom.

## Measure each scene

We served the production build locally and used headless Chromium with SwiftShader at device scale 1. In normal mode we skipped the intro and visited the hero, shelf and wheel in order. For each scene we waited 650 ms, counted animation frames for at least 2.3 seconds and divided by elapsed time. These are individual runs in frames per second. First visits can include shader work.

| Viewport | Pass | Hero | Shelf | Wheel |
| --- | --- | ---: | ---: | ---: |
| 1440 × 810 | Initial | 4.2 | 7.3 | 3.9 |
| 1440 × 810 | Final | 60.2 | 5.2 | 42.0 |
| 390 × 844 | Initial | 13.8 | 10.0 | 8.6 |
| 390 × 844 | Final | 60.3 | 60.1 | 60.1 |

We stopped redrawing empty WebGL frames, shared one blurred sprite across the mist and shadows, and batched the wheel portraits. We also prepared the eight product textures before the first interaction. That raised the initial payload from 1.95 MB to 2.64 MB. The runtime files total 4.05 MB including both WebP sizes, scripts, styles, fonts, HTML and the mark. The separate link preview and documentation captures are excluded.

The desktop shelf regressed on this short test. The shelf and wheel still fall short of 60 fps on desktop software rendering. This test measures browser viewports on one computer. Physical phone and laptop performance remains unverified.

## Film a take

Run `npm run build` and `npx serve dist`, then use the printed port. Use a fresh Playwright page at 1440 × 810 or 390 × 866 with motion enabled. The example assumes port 3000.

```js
await page.clock.install({ time: new Date('2026-01-01T10:00:00Z') })
await page.clock.pauseAt(new Date('2026-01-01T10:01:00Z'))
await page.goto('http://127.0.0.1:3000/?reel=1&seed=7&scent=first-rain')
await page.waitForFunction(() => window.__siteReady === true, null, { polling: 100 })

// Six seconds at 30 output frames per second.
let elapsed = 0
for (let frame = 0; frame < 180; frame++) {
  const next = Math.round(frame * 1000 / 30)
  if (next > elapsed) await page.clock.runFor(next - elapsed)
  elapsed = next
  await page.screenshot({ path: 'spray-' + String(frame).padStart(4, '0') + '.png' })
}
```

For a scroll shot, set `window.scrollTo(0, y)` before each clock step. Reel mode skips the intro, disables Lenis and warms the scenes before signalling readiness. Stay near the end of Notes for three seconds to catch the seal. Give Shelf six seconds for the drawer, Wheel eleven seconds for the filters and sample, Origins four seconds for a window, and Post five seconds for the final fold. Stepping the clock lets the browser finish each frame before the next capture.

## Want one for your brand?

Send NowayTech a product photo and tell us what you want someone to notice first.

[WhatsApp +91 82480 54671](https://wa.me/918248054671?text=Hi%20NowayTech%2C%20I%20saw%20Ninth%20Note.%20I%20want%20a%20website%20like%20this%20for%20my%20brand.) · [Instagram @heynowaytech](https://www.instagram.com/heynowaytech/) · [nowaytech.com](https://nowaytech.com)
