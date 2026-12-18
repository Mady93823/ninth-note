# Ninth Note · A fragrance atelier

Follow a drop of perfume from a rainlit shop window to the three notes inside the bottle, then slip a sample into an envelope.

![First Rain on a wet stone plinth in the Ninth Note window](screenshots/top-desktop.jpg)

Ninth Note is a fictional perfume house by [NowayTech](https://nowaytech.com). The bag, checkout and sample request run entirely in the current tab. Refresh to start over. No payment or email is sent.

[Build walkthrough](GUIDE.md) · [Exact image prompts](IMAGE-PROMPTS.md) · [All screenshots](screenshots/)

## Try it locally

Use a recent Node.js release. We tested with Node 24 and Chromium with WebGL2 enabled.

```sh
git clone https://github.com/Mady93823/ninth-note.git
cd ninth-note
npm ci
npm run dev
```

Open the address Vite prints. Use the arrow keys or swipe to switch fragrances. Choose **Shop First Rain** and scroll slowly until the liquid splits into its top, heart and base notes. Try adding a 100 ml bottle and a 2 ml sample to the same bag.

For a production preview, run the following from the same folder.

```sh
npm run build
npx serve dist
```

The build is static. There are no service credentials, hosted assets or server-side components.

### Record a take

Use `/?reel=1&seed=7&scent=first-rain` on the local server. Wait for `window.__siteReady === true`, then advance the browser clock and scroll. The [filming notes](GUIDE.md#film-a-take) include a capture loop.

| Parameter | Behaviour |
| --- | --- |
| `reel=1` | Skips the intro, prepares full images and WebGL scenes, disables smooth scrolling and runs timed actions in view. |
| `seed=<n>` | Seeds rain and mist placement. The default is 923. |
| `scent=<id>` | Chooses the opening fragrance. An unknown ID falls back to First Rain. |

Available IDs are `first-rain`, `velvet-fig`, `midnight-oud`, `neon-rose`, `sun-pith`, `salt-hour`, `snow-iris` and `ghost-vetiver`. The reduced-motion preference suppresses autoplay.

## How it's made

**The product catalogue.** [scents.ts](src/data/scents.ts) holds each scent’s story, notes, price, colours and image keys. It also supplies the care tips. A bag line is identified by scent and size, so two First Rain samples share one line and a 50 ml bottle gets its own.

**The page.** Vite builds React and TypeScript. [The interface](src/main.tsx) uses HTML for controls, product copy and prices. Lenis and GSAP ScrollTrigger handle normal scrolling and section tracking. The active drop follows the navigation thread. On narrow screens the controls move above and below the bottle.

**The glass.** [bottles.ts](src/bottles.ts) builds eight silhouettes from lathed profiles, rounded blocks and shaped spheres. The glass shell surrounds a smaller coloured volume. Bright strips in a studio scene reflect off the glass and metal, and a canvas prints each paper label. Generated product photographs give the campaign window and origins their close-up detail. The shelf uses those photographs as surface textures on lighter closed models.

**The motion.** [Stage.tsx](src/Stage.tsx) uses Three.js, React Three Fiber and Drei with a single fixed WebGL canvas. The cap, collar, pump, shell and liquid have separate positions. Scroll moves them apart and reveals three bands with ingredient cutouts. On the shelf a shader colours the lower portion of extruded Archivo letters. In the trail, a horizontal boundary follows the mist to stain each letter. The wheel uses 48 camera-facing cutouts of the generated bottles. WebGL draws them in batches and moves the same instances from the ring into a grid. Hover or choose a family for a larger portrait in the centre.

![The scent wheel with eight bottle designs and First Rain in the centre](screenshots/wheel-desktop.jpg)

## Scene gallery

Open a capture to see it at full size. The laptop is 1440 × 810 and the phone is 390 × 844.

| Scene | Laptop | Phone |
| --- | --- | --- |
| First spray | [Laptop](screenshots/intro-desktop.jpg) | [Phone](screenshots/intro-phone.jpg) |
| Spray | [Laptop](screenshots/top-desktop.jpg) | [Phone](screenshots/top-phone.jpg) |
| Notes | [Laptop](screenshots/notes-desktop.jpg) | [Phone](screenshots/notes-phone.jpg) |
| Wrapping it up | [Laptop](screenshots/wrap-desktop.jpg) | [Phone](screenshots/wrap-phone.jpg) |
| Glass shelf | [Laptop](screenshots/shelf-desktop.jpg) | [Phone](screenshots/shelf-phone.jpg) |
| In the bag | [Laptop](screenshots/bag-desktop.jpg) | [Phone](screenshots/bag-phone.jpg) |
| Leave a trail | [Laptop](screenshots/trail-desktop.jpg) | [Phone](screenshots/trail-phone.jpg) |
| Scent wheel | [Laptop](screenshots/wheel-desktop.jpg) | [Phone](screenshots/wheel-phone.jpg) |
| Whole collection | [Laptop](screenshots/collection-desktop.jpg) | [Phone](screenshots/collection-phone.jpg) |
| Sample envelope | [Laptop](screenshots/sample-desktop.jpg) | [Phone](screenshots/sample-phone.jpg) |
| Origins | [Laptop](screenshots/origins-desktop.jpg) | [Phone](screenshots/origins-phone.jpg) |
| Open window | [Laptop](screenshots/landscape-desktop.jpg) | [Phone](screenshots/landscape-phone.jpg) |
| Vanity | [Laptop](screenshots/vanity-desktop.jpg) | [Phone](screenshots/vanity-phone.jpg) |
| Atelier post | [Laptop](screenshots/post-desktop.jpg) | [Phone](screenshots/post-phone.jpg) |
| NowayTech | [Laptop](screenshots/nowaytech-desktop.jpg) | [Phone](screenshots/nowaytech-phone.jpg) |
| Footer | [Laptop](screenshots/footer-desktop.jpg) | [Phone](screenshots/footer-phone.jpg) |

## The prompts we used

These are the short design directions for each scene. The [image log](IMAGE-PROMPTS.md) records the complete generation instructions.

1. **First spray** — Release a cloud from the atomiser. Settle the particles into the name and shrink it towards the navigation.
2. **Spray** — Set a single bottle in a glowing arch. Let a visitor choose a cap and fill the stage with the new colour from below.
3. **Notes** — Lift the stopper and reveal the pump above a marble plinth. Split the perfume into three notes. Close a gift box with ribbon and wax.
4. **Shelf** — Slide five bottles past a glass inscription. Fill the name with colour and send the centre bottle into the bag.
5. **Trail** — Spray mist from left to right. Leave each letter coloured as the cloud moves on.
6. **Wheel** — Arrange 48 miniatures in a tilted ring. Close up gaps after a family filter and unroll the bottles into a sample picker.
7. **Origins** — Frame eight landscapes in brass arches. Open one to tell the story of an ingredient at a particular hour.
8. **Vanity** — Pull out a dressing-table drawer. Fan out six photographs and unfold a care tip on tinted paper.
9. **Post** — Cut NOTE through the page and tumble bottles behind it. Seal a paper envelope when the form is filled.
10. **Studio** — Place a rotating bottle beside the studio invitation and a tilted SCENT card.
11. **Footer** — Finish with care advice, section links and the fictional-brand disclosure.

## License

The code is available under the [MIT License](LICENSE). The generated images and their appearances in the captures are for this demo only. Font files and the [letter outlines](src/data/letters.json) retain their respective licenses in [public/fonts](public/fonts/).

## Want one for your brand?

Send NowayTech a product photo and tell us what you want someone to notice first.

[WhatsApp +91 82480 54671](https://wa.me/918248054671?text=Hi%20NowayTech%2C%20I%20saw%20Ninth%20Note.%20I%20want%20a%20website%20like%20this%20for%20my%20brand.) · [Instagram @heynowaytech](https://www.instagram.com/heynowaytech/) · [nowaytech.com](https://nowaytech.com)
