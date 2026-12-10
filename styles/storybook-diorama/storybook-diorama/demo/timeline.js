// One timeline drives picture, captions, sound and checks. 96 bpm: 24 beats = 15 s; shots change on beats 0, 6, 12, 18.
export const BPM = 96, BEAT = 60 / BPM, DUR = 15;
export const SHOTS = [[0, 3.75, 'wide'], [3.75, 7.5, 'rails'], [7.5, 11.25, 'wheel'], [11.25, 15, 'payoff']];
// Captions are the subtitles of the narration (burned in, one language).
export const CAPS = [
  { id: 'c1', t0: .3, t1: 3.4, text: 'No steering wheel?' },
  { id: 'c2', t0: 3.9, t1: 7.2, text: 'The outer rail is longer.' },
  { id: 'c3', t0: 7.85, t1: 11.2, text: 'Cone-shaped wheels' },
  { id: 'c4', t0: 11.5, t1: 14.95, text: 'So the train steers itself.' },
];
// Key moments (also the cue points for sound).
export const T = {
  stop: 3.2, blueStrip: [4.4, 5.45], redStrip: [5.6, 6.85],
  lift: [7.6, 8.5], slide: [8.8, 9.8], redRing: [9.3, 9.9], blueRing: [9.9, 10.5], dots: [10.3, 10.7],
  roll1: [10.3, 11.1], lower: [11.3, 12.0], roll2: 12.2, bird: [13.2, 15],
};
// Narration: [voice id, start second]. Lengths come from voices/dur.json. mix.py and the subtitles read this table.
export const VO = [['v01', .4], ['v02', 4.0], ['v03', 7.95], ['v04', 11.6]];
