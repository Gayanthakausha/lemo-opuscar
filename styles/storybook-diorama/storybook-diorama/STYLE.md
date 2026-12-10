# Storybook Diorama 3D — Style Prompt

> A clean, top-down 3D diorama with the warmth of a storybook: simple toy-like shapes, matte materials, soft light. Made for explainers: one clear idea per shot, and colour is used to teach.
> References (grammar only): quiet picture-book explainers and tabletop-model films for calm one-idea-per-shot pacing and soft top light; hand-painted countryside animation for the small life at the frame's edges. Never copy their characters, layouts, typefaces or music; never name them in the film.

## 1. Essence, and what it is not

A frame reads as this style when:

- the world is a small, chunky model seen from above or at a gentle three-quarter angle, built from simple rounded shapes;
- every surface is matte, like clay or painted wood, and the light is soft, warm from one side, with cool blue-violet shadows;
- the ground and sky are soft gradients with a light painterly grain and a gentle vignette;
- calm grass, drifting clouds and a small animal in a corner give the scene a pulse without taking attention;
- colour teaches: the world is calm and low in saturation, and one to three bright accents mark what is being explained.

Not **Brick Toy** (no studs, no glossy plastic), **Tilt-shift Miniature** (not a photograph; simplified geometry), **Low-poly Isometric Island** (smooth rounded forms, perspective camera, one lesson, not a place to explore), **Crayon World** or **Memphis Diorama** (no wax texture, no pattern clutter, no loud palette).

## 2. Materials & rendering

- Real-time 3D (three.js), simplified geometry, **rounded edges** on everything: a bevel of about 4 % of the shortest side of the part or more. No sharp CAD corners, no thin knife edges.
- **Matte clay / toy materials**: standard material, roughness ≥ 0.8, metalness 0 (steel is a matte painted grey, roughness ≈ 0.7). No reflections, no environment mirror, no photographic textures. Surface interest comes from soft colour variation and a few hand-placed details, not from maps.
- **Shadows** are soft contact shadows, tinted blue-violet through a cool fill, never black. Use one shadow-casting key light with a wide soft filter; give small parts a faint contact shadow so they sit on the ground.
- **Light**: one warm golden key from one side (low-ish angle, so forms read), a cool sky fill from the other. The side the light comes from stays the same in every shot.
- **Background**: a soft vertical gradient for sky or ground beyond the model; the diorama sits on it as an object with a visible, rounded base, not as an endless plane.
- World-anchored and procedural (driven by `t`): sway, drifting clouds, floating petals, highlight strips, shadows. Screen space: grain (added in ffmpeg, never drawn in the page), vignette, captions.
- Thin strips and decals that lie on a surface sit a hair above it and use a polygon offset, so they never flicker.

## 3. Colour logic

- **Base world** (four hues, calm, mid-value): grass, ballast or stone, wood, steel. They stay the same in every shot of a film.
- **Teaching accents**: red, lime and blue, **at most 2–3 in any scene and never more than 3 in the film**. Give each accent one meaning for the whole film (for example: red = the part being explained, blue = what it is compared with, lime = the result) and keep it. An accent is the most saturated thing in the frame; if two things share an accent they must share its meaning.
- **No pure black and no pure white** anywhere, including text, shadows and highlights. Darkest value is a deep blue-violet; lightest is a warm cream.
- Light is warm and shadows are cool, in every shot.
- *Example palette:* grass `#7ED957`, ballast `#D8CFC4`, wood `#8B5A3C`, steel `#8A94A0`; accents red `#FF4B3A`, lime `#C8F52A`, blue `#3B82F6`; shadow `#3A3470`; cream `#FFF4DC`.

## 4. Type & subtitles

- Typeface: a rounded, friendly sans (Fredoka, Nunito or Baloo 2, all OFL). Sinhala: **Noto Sans Sinhala**; other scripts: the matching Noto Sans (also OFL), same weight and size.
- Captions are short (a line of about 25 characters; two lines at most), **large, in the bottom third of the frame**, cream text on a **soft dark pill** (deep blue-violet at about 80 % opacity, fully rounded ends). Never over busy areas: keep the subject in the upper two thirds so the caption never covers it.
- **Never smaller than 48 px at 1080p.** Labels in the scene (numbers, names on a part) follow the same floor.
- Reading time: hold every caption ≥ max(1.8 s, speech + 0.6 s), and long enough for its characters (about 15 per second, plus 1.5 s).
- A caption arrives with a short ease-out rise and fade and leaves with a fade; it never types on or bounces.

## 5. Motion quality

- 24 fps, on ones (no stepping): this is a smooth model world, so the light, the camera and every object move continuously.
- **Ease everything** (ease-in-out; ease-out for arrivals). Objects that land or stop use a **tiny overshoot** (under about 6 % of the move) and settle.
- **One meaningful thing moves at a time**, and a **pause of about 0.3 s follows each key action** so the eye can catch up. Ambient life (sway, clouds, petals, a bird) may continue, small and slow, but never competes with the action.
- **Highlight strips draw on**: when something is being explained, a coloured strip travels along it (an edge, a rail, a path) from one end to the other, with an eased head, and stays lit while it is the topic.
- Things appear by growing from their own base with a soft overshoot, or sliding in along their own path, and leave the same way. They never pop.
- Cause and effect stay physical: a rolling thing turns by distance ÷ radius.

## 6. Camera grammar

| Move | What it expresses | Can serve |
|---|---|---|
| Top-down glide | the whole situation, a layout, a path | where things are; a route; a before-and-after seen from above |
| Gentle three-quarter drift | shape and depth of one object | a mechanism; a part and what it touches |
| Push-in | the one detail that matters | a contact point; a cause; a measurement |
| Pull-back | context returns | a result; scale; the lesson placed back in the world |
| Locked frame | time to read and think | a caption that needs reading; a comparison; a pause before the answer |

- A slow glide with ease-in-out, always. **No fast cuts, no whip pans, no shake, no handheld feel.**
- Between shots the camera keeps moving: the next shot is reached by a glide, a push-in, or a pull-back, not by a hard cut. A short cross-dissolve while the camera is moving is allowed. Wipes, flashes, spins and bounces are not.
- Key subjects fill at least a third of the frame height at the moment they are explained, and sit in the upper two thirds of the frame (captions live in the bottom third).
- One idea per shot, 3–4 s each.

## 7. Sound palette

- Music: **soft acoustic guitar (nylon) or soft piano**, at low volume, sparse, in a simple major or pentatonic colour, with a gentle pulse. No strings pad, no drums, no synth leads.
- Foley: small and round — a wooden click, a soft thud, a gentle whoosh, a felt tap, a light pluck when a highlight strip finishes drawing. Every visible action has one.
- Ambience: light breeze and a distant bird, very quiet.
- **Silence is a tool**: at least two near-silences (ambience only) before the point of the film; the first sound after one is the most important sound.
- Voice: warm, calm, unhurried, a little slower than conversation. Duck the music under the voice by about 10 dB.
- Master at −14 LUFS with a true-peak limit.

## 8. Native moves

- **Lift the lid.** A cover, roof or body rises on a soft overshoot to show the mechanism under it, while the rest of the model holds still. *Fits content like:* a house roof lifting to show wiring; a bus body lifting to show its engine; a hill lifting to show the layers of soil.
- **Draw-on strip.** A coloured strip travels along an edge or path to mark it, and stays lit. *Fits content like:* a water pipe route; the longer side of a race track; a power line crossing a valley.
- **Scale peek.** The camera pushes from the diorama into one object and finds the same object, larger and shown plainly, in the same light. *Fits content like:* a lock gate; a seed in soil; a bridge bearing.
- **Ghost twin.** A translucent copy of the object steps through the same moment on another setting, so two outcomes can be compared in one frame. *Fits content like:* a boat with and without a keel; a plant in sun and in shade; a roof with and without an overhang.

## 9. Pitfalls of the medium

- **Black or grey shadows** make the toy look dead. Keep the fill cool and the shadow colour blue-violet.
- **Plastic shine** creeps in from default materials. Set roughness high and keep the environment dim.
- **A flat top-down view loses depth.** Keep a little perspective, a key light low enough to cast shadows, and a rounded base.
- **Accent creep.** A fourth accent, or an accent used for decoration, spoils the lesson. Count the accents in every still.
- **Captions on busy grass.** Always on a pill, always in the bottom third.
- **Thin strips flicker** on the ground (z-fighting). Lift them slightly and use a polygon offset.
- **Randomness that depends on the frame order** (sway, petals) makes frames differ between workers. Drive all ambience from `t` and a seeded generator.

## 10. Engine

In `demo/`: `engine.js` (the kit: `PAL`, matte `mat`, rounded boxes `rb`, seamless `blotchTexture`, `lighting` with one warm key and a cool fill, `diorama` base with a violet shadow catcher, swaying `tufts`, `tree`, drifting `cloud`, `bird`, `butterfly`, `petals`, and `drawOn` for strips that draw on, with `circlePoints` for rings), `timeline.js` (beat grid, shots, captions, key moments), `main.js` (the film: track path `P(s)`, rails, cone-wheel lathe, vehicles, action curves, camera route with `track()`, `render(t)`, `TEXTS`, sound cues `EV`), `index.html` (CSS sky gradient, vignette, caption pill), `mix.py`, `build.sh`. Everything is a pure function of `t`; no `Math.random`. Grain is added by ffmpeg, never in the page. A new film keeps `engine.js` and `index.html`, and writes its own `timeline.js` and `main.js`. Software rendering: about 2 s per frame.

## 11. Variation space

The agent decides, for each film: the structure, the opening, the ending, the camera path, the pacing, the story's single object, and the palette within the colour logic (which hue plays which accent, and what each accent means).

- **Three structures:** a "how does it work" peel (outside → lift the lid → the one part that matters → back out); a side-by-side comparison with a ghost twin; a path followed from start to end with a strip that draws on.
- **Three openings:** a wide top-down shot of the whole model with one thing quietly moving; a close three-quarter view of the object with the question as the first caption; the lid already half open.
- **Three endings:** the opening shot again, now with the accent colours explaining it; a slow pull-back until the model is a small toy on a soft ground; a locked frame with the answer as one short caption and a bird crossing the corner.

---

How our demo was made (story, shots, score, build): [DEMO.md](DEMO.md). Read it after your treatment exists.
