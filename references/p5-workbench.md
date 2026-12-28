# P4 Implementation · Interactive Production Workbench

Version: 1.7.0 (P4 base + P5 editable-output addendum)

## Delivered

- Local browser-based studio served by Node's built-in HTTP server; no extra web framework.
- Project open/save with automatic `.bak` backup.
- Scene timeline: select, reorder by drag/drop, add, duplicate and delete scenes.
- Canvas preview for text, shape, image placeholders and visual-effect placeholders; aspect presets 16:9, 21:9, 32:9 and 4:3.
- Element track selection and inspector editing: text, color, size, position, dimensions, delay and enter duration.
- Asset upload for PNG/JPG/WEBP/MP4/WAV/MP3 into the current project's `assets/` directory and project asset alias registration.
- Workbench actions invoke existing P3 QA, project validation, Remotion render and PPTX export scripts as background jobs.
- Ctrl/Cmd+S save shortcut.
- Docker deployment files and environment template.

## Start locally

```bash
npm install
npm run studio
```

Open http://127.0.0.1:4173. The default project is `examples/ai-product-launch/project.json`; use the path field to open another project JSON inside the repository.

## Security and deployment

- The server binds to `127.0.0.1` by default. Set `HOST=0.0.0.0` only behind a trusted network or reverse proxy with authentication/TLS.
- This is a single-user local production workbench, not a multi-tenant hosted SaaS. It does not implement user accounts, RBAC, audit logs, or remote tenant isolation.
- The JSON project API is intentionally constrained to project JSON files under the repository root; asset uploads are limited by type and size.
- For Docker: from the `deploy` folder run `docker compose up --build -d`; open http://localhost:4173.
- For production use, add TLS/auth at a reverse proxy, persist `examples/` and `outputs/`, and configure API credentials through environment variables or secret management.

## Important limitations

- The workbench preview is a lightweight HTML approximation, not a live Remotion WebGL frame renderer. Exact visual verification is done by rendering MP4/scene previews through the existing Remotion pipeline.
- Complex effects (Three.js, particles, fluid fields, light sweeps) are shown as preview placeholders in the editor. They remain available in Remotion output; editable PPTX may use placeholders or embedded video according to existing export behavior.
- Browser-based editing currently covers common scene and element properties. Advanced camera keyframes, chart datasets, audio cue automation and nested animation curves remain JSON/script-level controls.
- Rendering requires FFmpeg/FFprobe and a compatible Chromium environment. External AI generation requires provider-specific credentials and network access.
- Do not expose the unauthenticated local studio directly to the public internet.

## P5 addendum · Editable output workflow (v1.7.0)

P5 addresses the main gap between a generated deck and a truly editable deliverable:

1. **Element editing** — direct canvas dragging, four-corner resizing, rotation, keyboard nudging, layer ordering, duplicate/delete, visibility and lock controls.
2. **Animation editing** — enter/exit presets, delay, duration, distance, easing, per-element animation tracks and live playback. `scripts/lib/motion.js` is shared by the browser preview and Remotion renderer.
3. **Asset editing** — project asset library, upload, replace selected image/video/3D asset, bind existing assets and preview local media through a constrained server route.
4. **Editable project export** — `editable-project.zip` contains `project.json`, referenced local assets and an editing guide. Project saves continue to create a `.bak` backup.
5. **Output contract** — the editable source is `project.json` plus the Studio workbench. MP4 is a rendered deliverable, not an editable document. Editable PPTX contains native static objects; full animation remains in MP4/high-fidelity PPTX.

### Verification

- `npm run test:p4`
- `npm run test:p5`
- `npm run validate:p5`
- `npm run deploy:check`

The P5 static suite covers animation sampling, schema fields, editor controls, asset routes and editable-project export integration. Full browser interaction and Remotion rendering still depend on the target host and installed dependencies.
