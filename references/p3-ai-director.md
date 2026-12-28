# P3 AI Director Architecture

## Roles

- Creative director: derives the keynote concept, audience tension, promise, and emotional arc from the brief.
- Storyboard director: returns nine timed scenes with one message per scene, visual concept, composition, camera move, sound mood, and narration.
- Asset producer: turns each scene's visual concept into a prompt and can optionally call a configured image-generation endpoint.
- Sound director: creates per-scene cue suggestions and a mix brief. Audio synthesis remains a separate provider workflow.
- Stage adaptation: reuses P1's shared layout resolver and screen variant generator rather than stretching rendered pixels.
- QA: checks structural integrity and flags unresolved facts, missing assets, unsupported claims, and unreviewed generated material.

## Provider contract

The text adapter sends `POST {AI_BASE_URL}/chat/completions` with bearer authentication, `model`, JSON response mode and system/user messages. Set `AI_BASE_URL`, `AI_API_KEY` (or `OPENAI_API_KEY`) and `AI_MODEL`. Provider-specific proxies can be used by changing the base URL. Model output is parsed as JSON and then normalized into project scenes; a parse failure or invalid scene count stops generation.

The image adapter sends `POST {AI_IMAGE_ENDPOINT}` or `{AI_IMAGE_BASE_URL}/images/generations` with `{model,prompt,size,n,response_format}`. It accepts common base64 or URL response shapes. Provider APIs differ, so a custom endpoint/proxy may be required. Generated image files are added to the project and manifest with an unreviewed status.

## Safety and factual discipline

- The director must not create product facts, price, release dates, performance metrics, certifications, or named customers.
- User-provided proof points are not independently verified by the generator.
- Product appearance, logos, UI, and packaging require approved source assets.
- AI-generated imagery is not approved for commercial release until reviewed for brand accuracy, rights, and factual implications.
- The `mock` mode is deterministic scaffolding and is not represented as a live model call.

## Sound design boundary

` sound-design.json` describes musical direction, per-scene moods, suggested layers, and mix targets. It does not create audio files. Use the P2 TTS integration for narration and import licensed music/SFX or connect a separately configured audio generation service.

## Screen boundary

P3 generates project variants for 4:3, 16:9, 21:9, 32:9, 4K, and 8K through P1's screen layout helper. These are starting layouts; LED mapping, bezel/edge safe zones, physical pixel maps, viewing distance, and synchronization must be checked against the actual venue.
