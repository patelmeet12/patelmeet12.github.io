# Site-wide animation

The shared layout loads `assets/css/motion.css`, and `app.js` initializes `assets/js/motion.js` after the site's functional controls. Every generated route uses the same system; no animation library or runtime dependency is added.

## What moves

- Staggered hero copy, portrait entrance and trust indicators. The main headline stays opaque to protect readability and LCP.
- Scroll entrances for section headings, services, mobile and AI projects, technology, process, engagement options, credentials, FAQs, calculator, enquiry and footer.
- Entrances on service/project/lab detail pages, article headers, article sections and privacy content.
- Portfolio cards re-enter when filters/show-more expose them; form steps transition without resetting entered values or focus.
- Fine-pointer card lifts, service-icon movement, project screenshot hover, button highlights, navigation underlines, checkbox ticks and theme-control feedback.
- Process and FAQ use separate named details groups. Browsers supporting `::details-content` and discrete transitions animate expansion and collapse.
- Theme changes reveal the new palette from the toggle using the View Transition API. Other browsers switch immediately and rotate the button.
- The portrait orbit, headline underline and card lighting complement the mobile navigation and certificate dialog.
- A thin reading-progress indicator and subtle background drift. Ambient motion pauses when a scene is offscreen or the tab is hidden.

## Accessibility and performance

Content starts visible in normal HTML/CSS. IntersectionObserver starts one-shot Web Animations API entrances near the viewport. Animation fill is temporary; cancelling an animation restores the normal visible state. There is no scrolling handler that moves every element, no permanent JavaScript animation loop, no number-counting rewrite and no artificial page loader.

The Privacy page control saves `meet-motion=paused` or `auto` in localStorage. The synchronous preference initializer applies pause before the main script. A system `prefers-reduced-motion: reduce` setting always disables motion, including hover transitions, smooth scrolling and portrait tilt. Changing the preference while the page is open cancels active entrances immediately. Keyboard focus cancels an entrance containing that control.

Touch, low-core and data-saving devices receive shorter, smaller entrances with no additional ambient background/orbit loops. The existing portrait stays functional. A single passive scroll handler schedules reading-progress work at most once per frame, and only in response to scrolling, layout changes or resizing. Hidden tabs cancel active entrances and pause CSS animation.

## Extending it

Add a selector to `register()` in `motion.js` for a new shared component, avoiding both an ancestor and its children in the same sequence. A stagger repeats every four items with a maximum delay below 200 ms; long grids do not accumulate multi-second waits. Keep essential headings opaque. CSS timing/easing tokens live at the top of `motion.css`.

If another interactive component changes visible content, dispatch `portfolio:contentchange` with `detail: {container, kind: 'cards'}` to observe newly visible children, or `kind: 'step'` for a short step entrance. Filter/step values and submission behavior remain owned by `app.js`.

Run `npm run build`, `npm run check` and `npm run test:e2e` before uploading. Browser checks cover reduced motion, pause persistence, scrolling, filters and interaction regressions. Lighthouse reports from the original upgrade predate this animation layer; measure again before citing current performance scores.

## Measured animated build

Validation completed successfully: the 24-page build, static validation of 822 local links/assets, browser JavaScript type checking, 7 unit tests and all 39 browser tests. The browser suite includes seven motion-specific tests alongside the existing navigation, calculator, form, accessibility and viewport checks.

The local mobile Lighthouse run with direct DevTools throttling measured **95 Performance, 100 Accessibility, 100 Best Practices and 100 SEO**, with **2.3 s LCP, 50 ms Total Blocking Time and CLS 0**. Motion was enabled during this measurement. Exact values, timing and method are saved in `motion-performance.json`; these are lab measurements rather than production guarantees or field INP.

To repeat against the built local preview:

```sh
node_modules/.bin/lighthouse http://127.0.0.1:4173 --chrome-flags='--headless' --throttling-method=devtools --output=json --output-path=/tmp/meet-motion-lighthouse.json --quiet
```
