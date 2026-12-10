# Storybook Diorama 3D — our demo

One example among many. Don't reuse its story, arc, shots, props or timings.

Demo: *Cone Wheels on a Curve* (15 s) · `storybook-diorama.mp4` · source in [`demo/`](demo/)

> **Status.** Built and checked: picture, captions, voice, score, foley, mix, the film (1080p, 15 s, 12 MB, −14.0 LUFS, peak −1.3 dBFS), subtitles, poster, styleframe, `CREDITS`, `build.sh`. `readcheck.mjs` passes on all four captions. Not done: `asr_check.py` (the Whisper model can't be downloaded here), a clean `release.py check --strict` (the style is not registered in the site yet), and an end-to-end run of `build.sh` (its steps were run one by one).

## Story & structure

*A toy train has no steering wheel, yet it follows a bend. The secret is its wheels: they are cones.* A "how does it work" peel: outside, then lift the lid, then the one part that matters, then outside again. The fact (the outer wheel rolls on a bigger radius, so it travels farther) comes from [FACTS.md](demo/FACTS.md).

Arc: question (the train glides up to a bend and stops) → cause (the outer rail is longer) → mechanism (cone wheels on one axle, the outer one rolling bigger) → payoff (the same train takes the same bend, now with the colours explaining it). The ending echoes the opening as a wide top-down shot.

Native moves spent: **draw-on strip** (shot 2: the two rails; shot 3: the two wheel rings) and **lift the lid** (shot 3, the locomotive body). One accent meaning for the whole film: red = outer, blue = inner, lime = the shared axle speed (a stripe on each tread, turning together).

## Shots

Four shots on a 96 bpm grid (24 beats, 3.75 s each). The camera never cuts: it glides through all four shots on one smooth route.

| # | Time | Shot | Camera | Native move / note |
|---|---|---|---|---|
| 1 | 0.00–3.75 | Wide, top-down. The train rolls in from the left, eases to a stop at the mouth of the bend (3.2 s) | high (y 22 → 19.5), glides right with the train, train kept in the upper two thirds | Caption "No steering wheel?" 0.3–3.4 s. Butterfly at the flowers, left edge |
| 2 | 3.75–7.50 | The bend, looking down (65° easing to 45°) | descends (y 19.5 → 8.5) and drifts toward the loco | **Draw-on:** blue strip along the inner rail 4.4–5.45 s, red along the outer 5.6–6.85 s, drawn at the same speed, so red takes longer. Caption "The outer rail is longer." 3.9–7.2 s |
| 3 | 7.50–11.25 | Three-quarter, then front view of the front wheelset | pulls back so the lift is seen (8.5 s), then orbits to face the wheelset (10.4 s) | **Lift the lid** 7.6–8.5 s (2.4 units, soft overshoot), pause 0.3 s, wheelset slides outward 8.8–9.8 s, red ring on the outer wheel 9.3–9.9 s, blue ring on the inner 9.9–10.5 s (red is the bigger circle), lime stripes grow 10.3–10.7 s, the wheelset rolls on 1 unit 10.3–11.1 s. Caption "Cone-shaped wheels" 7.85–11.2 s |
| 4 | 11.25–15.00 | Wide top-down again (echo of shot 1) | rises and pulls back (y 11.5 → 22) | Lid lowers 11.3–12.0 s, the train rolls into the bend from 12.2 s (0.8 s ease-in, then a steady 3 units/s), a bird crosses 13.2–15 s. Caption "So the train steers itself." 11.5–14.95 s |

## Score structure

Nylon guitar (the `nylon_guitar` plucked-string model of `core/audio/pluck.py`, no recordings), a sparse pentatonic figure in C major at 96 bpm, so the cuts (beats 6, 12, 18), the lid lift (beat 12) and the lowering (beat 18.4) land on beats. Six bars of four beats: C (beat 0), Am (4), a G–D–E figure (8), a re-entry at beat 14 (8.75 s), a short C phrase (16), and a resolving phrase from beat 18 that rings out in a soft C chord and fades by 15 s. Plucks are 0.3–0.55 in velocity, a low-pass at 5.2 kHz, music about 10 dB under the voice.

Near-silences (the music is cut with short ramps; breeze and the odd foley remain): **6.8–7.6 s** (before the lid lifts; the whoosh is the first sound after it) and **10.6–11.3 s** (before the pull-back). Measured on the finished film: −28.9 dBFS at 6.9–7.5 s against about −15 around it, the whoosh at −13.4 dBFS, and −39 dBFS at 11.1–11.25 s.

Voice: Kokoro `af_bella`, speed 0.92, four lines, one per shot, starting at 0.4, 4.0, 7.95 and 11.6 s (lengths 2.75, 2.27, 3.14 and 3.31 s): "No steering wheel? So how does a train turn?" · "On a curve, the outer rail is longer." · "The wheels are cones, so the outer one rolls bigger." · "Bigger circle, longer way. The train steers itself." The on-screen captions are the key phrase of each line (short, so they can be read in time); `storybook-diorama.srt` carries the full narration. Master −14.0 LUFS, true peak −1.3 dBFS.

Foley (procedural, `demo/mix.py`; the cue list is `window.EV` in `main.js`): soft wheel roll with rail-joint ticks, a wooden click at the stop (3.2 s), a light kalimba pluck as each strip finishes, whoosh and felt tap for the lid, an axle slide, two ring ticks (red lower, blue higher), a pop for the lime stripes, a whoosh and soft thud when the lid lands, three bird chirps at 13.55 s, a far bird in shot 1, and a quiet breeze throughout.

## Palette & props

Base world (as STYLE.md §3): grass `#7ED957`, ballast `#D8CFC4`, wood `#8B5A3C`, steel `#8A94A0` (the wheels are drawn a little lighter, `#AEB8C4`, so they read against the grass). Accents: red `#FF4B3A`, blue `#3B82F6`, lime `#C8F52A`. Locomotive and wagon use no accent: cream body `#F0E2C6`, wood trim, dark steel `#6E7782` chassis; logs `#A97550`.

Props: a 28 × 20 unit grass slab on a rounded earth base; a 90° left bend (radius 6) between two straights; ten rounded trees round the edges (none beside the bend); five cream clouds that drift; a patch of cream flowers with a butterfly; 40 drifting petals; a bird; swaying grass tufts. The locomotive has big toy wheels so the cone shape reads, and the body is a separate "lid" group. Wheel cone is exaggerated (slope 0.227; the real taper is about 1 in 20); the wheelset shift (0.12) and the bend radius are toy values, not drawn to scale.

## End card

None. The film ends on the moving train, as the bird crosses the corner. (The "LemoLab × Claude Opus 5.5" sign-off belongs to the library's own demos and is not used here.)

## Build notes

File map of `demo/`:

| File | Role |
|---|---|
| `index.html` | page: CSS sky gradient (behind a transparent canvas), violet vignette, caption pill |
| `engine.js` | reusable kit (see STYLE.md §10) |
| `timeline.js` | beat grid, shots, captions, key moments `T` |
| `main.js` | this film: track and train, action curves, camera route, captions, `render(t)`, `TEXTS(t)`, `EV` |
| `FACTS.md` | the claims and their sources |
| `tts/lines.json` | the narration; `voices/` (made by `tts.py`, local) holds the audio and `dur.json` |
| `mix.py` | score + voice + foley + breeze → `mix.wav` (local) |
| `render_chunk.mjs` | renders frames [from, to) at t = k/24, resumable; for machines where a command may not run long |
| `build.sh` | the whole film in one command |
| `CREDITS` | every asset and licence (none third-party apart from the tools) |
| `TREATMENT.md` | local only (gitignored): the treatment written before the build |

Measured here (1 CPU, no GPU, `LEMO_ANGLE=swiftshader`): 360 frames at about 2.3 s each, 12 minutes in all, in chunks of about 110 frames (`render_chunk.mjs`, because one command may not run longer than 5 minutes); encoding 25 s; `mux.sh` (needs ffmpeg 7+, got from the static build in the `imageio-ffmpeg` wheel) 2 min 10 s. Review stills are made with `LEMO_ANGLE=swiftshader node core/render/still.mjs styles/storybook-diorama/demo <t…> --out <dir>`, then grain with ffmpeg `noise=c0s=2:allf=t`, the same as `mux.sh` adds to the film.

Checks run: `readcheck.mjs` passes (needs 2.6–3.0 s per caption, they get 3.1–3.4 s). Not run: `asr_check.py` (no access to huggingface.co from here; run it where the Whisper model downloads). To make the site entry: the Register steps of `MAINTAINING.md` (`styleboard/frames.sh storybook-diorama`, `build.py`, site text in `i18n.json`, web cut and media).

Pitfalls tied to this demo's props:

- **Lathe wheels:** `LatheGeometry` points must run in the order used in `main.js`; reversed, the wheels render see-through (backfaces).
- **Strips hide wheels:** a strip radius above about 0.08 reads as a fat hose in the close-up and covers the contact point.
- **The lift needs room:** from the close-up camera the lid leaves the frame at once. Pull back to about 12 units for 7.5–8.5 s, then push in.
- **A stopped train covers the strips.** That is why it stops at the *mouth* of the bend, not in it, and takes the bend for the first time in shot 4.
- **Base depth:** keep grass in front of the track (the base is 20 units deep) so captions sit on calm grass, never on the backdrop.
- **Positions are read-only** on three.js objects: set them with `position.set(...)`, not `Object.assign`.
