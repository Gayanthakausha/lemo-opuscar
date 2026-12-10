#!/bin/sh
# Rebuild the whole film from the repo root:  sh styles/storybook-diorama/demo/build.sh
# voice -> mix (score + voice + foley) -> frames -> encode -> mux (grain, -14 LUFS) -> srt, poster, styleframe.
# Needs: sh setup.sh deps voice music; ffmpeg 7+ (mux.sh checks); a headless browser. On a machine without a GPU set LEMO_ANGLE=swiftshader
# (about 2 s per frame, 360 frames). Frames go to $FRAMES (default /tmp/sbd_frames); existing frames are kept, so an interrupted run resumes.
set -e
S=styles/storybook-diorama; D=$S/demo; FRAMES="${FRAMES:-/tmp/sbd_frames}"
PY=.venv/bin/python; [ -x "$PY" ] || PY=python3
$PY core/tts/tts.py $D/tts/lines.json $D/voices
$PY $D/mix.py $D/mix.wav
node $D/render_chunk.mjs 0 360 "$FRAMES"
ffmpeg -y -loglevel error -framerate 24 -i "$FRAMES/f_%04d.jpg" -c:v libx264 -preset medium -crf 14 -pix_fmt yuv420p "$FRAMES/video.mp4"
sh core/render/mux.sh "$FRAMES/video.mp4" $D/mix.wav $S/storybook-diorama.mp4 24 2
# subtitles = the narration, timed from VO in timeline.js
$PY - <<'PYEOF'
import json, re
d = json.load(open('styles/storybook-diorama/demo/voices/dur.json'))
L = {x['id']: x['text'] for x in json.load(open('styles/storybook-diorama/demo/tts/lines.json'))}
VO = re.findall(r"\['(v\d+)',\s*([\d.]+)\]", open('styles/storybook-diorama/demo/timeline.js').read().split('export const VO')[1])
json.dump([{'t0': float(t), 't1': min(15.0, round(float(t) + d[v] + .15, 3)), 'text': L[v]} for v, t in VO], open('/tmp/sbd_cues.json', 'w'))
PYEOF
$PY core/render/srt.py /tmp/sbd_cues.json $S/storybook-diorama.srt
ffmpeg -y -loglevel error -ss 14.0 -i $S/storybook-diorama.mp4 -frames:v 1 -q:v 2 $S/poster.jpg
ffmpeg -y -loglevel error -ss 8.5 -i $S/storybook-diorama.mp4 -frames:v 1 -q:v 2 $D/stills/styleframe.jpg
echo "done: $S/storybook-diorama.mp4"
