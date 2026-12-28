# P2 Production Pipeline

P2 adds a deterministic brief-to-production pipeline around the P0/P1 render engine.

## 1. Brief to storyboard

`npm run create:project -- <brief.json> [output-dir]`

The generator produces:
- `project.json`: eight-scene launch narrative, Remotion/PPTX shared source of truth.
- `voiceover-script.md`: per-scene narration draft.
- `asset-manifest.json`: visual tasks, generation prompts, priority, licensing placeholders.
- `production-plan.md`: narrative, timing, verification and delivery checklist.

Input fields: `brand`, `product` are required. Optional fields include `title`, `theme`, `tagline`, `audience`, `problem`, `valueProposition`, `proofPoints`, `useCases`, `businessValue`, `callToAction`, `canvas`, `fps`, `accent`, `fonts`.

The generator is intentionally rule-based and deterministic. It does not claim to be a connected LLM creative director. Treat its storyboard and voiceover as a first draft; confirm claims and brand language with the product owner.

## 2. TTS adapter

`npm run tts:generate -- <project.json> [audio-dir]`

Environment:
- `TTS_BASE_URL`: provider base URL; adapter appends `/v1/audio/speech`.
- `TTS_API_KEY`: API credential.
- `TTS_MODEL` (default `tts-1`)
- `TTS_VOICE` (default `alloy`)
- `TTS_FORMAT` (default `mp3`)

Uses an OpenAI-compatible speech endpoint. It generates one file per scene with `voiceover` text, then writes synchronized `role: "vo"` cues to `project.audio`. It replaces existing VO cues, but leaves BGM/SFX/AMB cues unchanged. Validate provider-specific voice/model/format support before running; keep API keys in environment variables, never in project JSON.

## 3. Quality preflight

`npm run qa:project -- <project.json>` checks scene duration, basic canvas overflow, text safe-margin risk, missing local assets, charts without source notes, and unconfirmed/example content markers. Warnings require human review; this is not a substitute for visual review or a successful render.

## 4. Recommended production sequence

1. Complete brief and confirm product facts.
2. Generate storyboard and review the 8-scene narrative.
3. Replace placeholders with approved copy, evidence, assets and citations.
4. Generate/record VO, add music and sound effects, then inspect cue timing.
5. Run project validation and P2 QA.
6. Render video, export editable and high-fidelity PPTX, then test playback on the actual presentation machine.

## Limitations

- The generator does not browse, verify facts, generate image/video assets, or decide brand claims autonomously.
- TTS requires a reachable OpenAI-compatible endpoint; no API key or vendor is bundled.
- Asset prompts are production briefs, not generated files.
- Automated QA cannot reliably detect semantic inaccuracies, visual balance, pronunciation, audio clipping, or all text overflow. Final human review remains mandatory.
