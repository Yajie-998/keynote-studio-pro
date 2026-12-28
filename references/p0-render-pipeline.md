# P0 Render, Audio & PPTX Pipeline

## 1. Per-scene Remotion rendering
The production script bundles the Remotion project once, then calls `selectComposition()` and `renderMedia()` with a scene-specific `inputProps` object for every scene. Each visual segment is rendered independently, then FFmpeg concat-demuxes and frame-rate-normalizes the segment sequence into `keynote_silent.mp4`.

## 2. Audio timeline
Audio cues can live at project level (`project.audio`), scene level (`scene.audio`, start time relative to that scene), or on scene events (`events[].sound`, event-local time). Cue roles: `bgm`, `vo`, `sfx`, `amb`.
- `start`, `duration`, `trimStart`, `volume`, `fadeIn`, `fadeOut`, `loop` control placement and mix.
- `duckBgm` on a VO cue enables automatic background-music ducking. A numeric value from 0 to 1 is the BGM gain while speech is active; default comes from `audioSettings.duckLevel`.
- The master audio bus uses FFmpeg `amix`, a limiter and loudness normalization. The master WAV is muxed into `keynote.mp4`.
- The same mixed master audio is sliced at exact scene frame boundaries and muxed into each scene MP4. These scene MP4s are embedded in the high-fidelity PPTX, preserving scene-level sound sync.

## 3. PPTX export
`editable.pptx` uses native text, shape and image objects where possible. `high_fidelity.pptx` embeds each rendered scene MP4 full-slide, including its synchronized audio, and uses the scene preview as the poster/cover image.

PptxGenJS exposes embedded video media, while portable autoplay configuration is not exposed as a high-level media option. After deck generation, the exporter patches the slide Open XML time nodes so each video starts on slide arrival (`delay=0`) and each slide receives a timed transition matching its scene duration. The patch report is saved as `pptx-autoplay-config.json`; `pptx-playback-qa.json` checks that the per-video timing node and timed transition exist. This is a structural check, not a full PowerPoint runtime simulation.

## 4. Automatic checks
The QA script verifies:
- PPTX ZIP package integrity and slide count
- each slide has a video media relationship
- embedded MP4 stream codecs: H.264, yuv420p, and AAC when audio is present
- every video shape has its own `delay=0` playback node
- each slide contains an automatic-advance timer close to its scene duration
- embedded MP4 streams use H.264 / yuv420p and AAC whenever the project has an audio timeline
- LibreOffice can open/export the PPTX to PDF (when available)

These checks do not simulate an actual PowerPoint slideshow. Confirm autoplay and timed slide advance on the target PowerPoint version, then test projector/LED output and audio routing in the actual show environment.

## 5. Commands
```bash
npm install
npm run validate -- examples/ai-product-launch/project.json
npm run render:video -- examples/ai-product-launch/project.json
npm run export:pptx -- examples/ai-product-launch/project.json
```
