# P1 Visual Engine

## Three.js / React Three Fiber
- `model3d` elements render with React Three Fiber + Drei.
- Without a model path, a procedural premium device mockup is rendered for layout prototyping.
- For real product geometry, use licensed `.glb` / `.gltf` assets and set `model3d.model`.
- Use physically based materials, restrained environment lighting, and slow deterministic rotation.
- Render test on the target GPU/Chromium; WebGL support varies across headless render hosts.
- PPTX editable mode cannot reproduce WebGL. It places an honest placeholder; high-fidelity mode embeds the rendered scene video.

## Cinematic camera
Scene-level `camera` supports `from` / `to` values for `x`, `y`, `scale`, `rotate`, `easing`, and `origin`. It applies to the full visual composition.

## Effects
- `particles`: deterministic SVG particle field; no random-per-render flicker.
- `fluid`: animated abstract fluid light blobs; use as a background layer.
- `lightSweep`: controlled diagonal highlight sweep.
- `chart`: animated bar or line chart; editable PPTX exports native PowerPoint charts.

## Wide stage
Create a target-specific project using `npm run screen:variant -- project.json 32:9`. Existing elements are contain-scaled and centered by default. Add `screenLayouts["32:9"]` overrides for intentional panoramic composition. Set `wideRole: "fullBleed"` only for backgrounds/effects that should fill the entire stage.

## Performance
- Keep 3D geometry moderate; optimize GLB textures and polygon counts.
- Use fewer particles on 4K/8K; SVG particle counts above 250 should be justified.
- Avoid multiple high-resolution WebGL canvases on one scene.
- Prefer one product hero model and composited effects over many competing 3D objects.
