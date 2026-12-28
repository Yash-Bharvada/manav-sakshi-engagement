# Manav & Sakshi — Engagement Invitation

A mobile-first Next.js App Router app implementing the opening reveal and the reversible scroll transition. The remaining four sections are title-only placeholders.

## Run
```powershell
npm install
npm run dev
```
Open http://localhost:3000. For a production build, run `npm run typecheck`, `npm run build` and `npm start`.

## Customize
Edit `src/config/invitation.ts` for every displayed name, label, date, venue, section title and media cue. Cue values are seconds on the intro's own playback clock. The scroll distances and scale also live there.

The opening component is `src/components/OpeningReveal.tsx`; styling and responsive layout are in `src/app/globals.css`. Future sections are separate components under `src/components/sections/`.

## Media
The workspace had no pre-existing media directory. The included MP4s are untouched copies of the supplied 1080x1920 originals, renamed to match the requested filenames. The stills were extracted from the first and final frames of the intro.

Important: the supplied 8-second dancing clip has an audio track (muted by the app) and starts with closed curtains rather than the intro's final dancing pose. It cannot be used as an invisible seamless loop. The app intentionally retains the final intro frame instead. To enable the implemented seamless handoff, replace `public/media/dance-loop.mp4` with the matching silent seamless loop, regenerate `poster-end.jpg` from its first frame, and set `media.loopMatchesIntro: true` in the configuration. The loop is stacked behind the intro and is only revealed when its first decoded frame is painted.

The Google Fonts stylesheet requests Cormorant Garamond and Allura; local serif/script fallbacks are available if a network or font request fails.

No additional invitation pages are implemented beyond the placeholder titles.

## Verification
```powershell
npm run typecheck
npm run build
npm run verify:build
```
Those checks passed in the development workspace, including production HTML, media byte-range delivery, all eight cue boundaries, and hashes confirming the MP4s were copied unchanged.

For interactive tests on your PC, install the optional browser test runner and run it after building:
```powershell
npm install --no-save puppeteer
npm run verify:browser
```
The test targets 360x800, 390x844, 1280x800, and a 320x568 reduced-motion viewport. It expects the configured original clip fallback, confirms the unmuted playback state and media-time cues, and checks scroll restoration. Set CHROME_PATH if Chrome is not in its default Windows installation location. Browser execution was blocked in the development sandbox, so the interactive checks have not been confirmed.
