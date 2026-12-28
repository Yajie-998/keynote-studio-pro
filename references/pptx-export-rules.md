# PPTX Export Rules
## Editable mode
Native PowerPoint objects for text, simple shapes, images and charts whenever possible. This deck is intended for editing content/layout; it is not the master for complex animation fidelity.

## High-fidelity mode
- Render every Remotion scene to a standalone H.264 MP4 with AAC audio mixed from the project-wide audio timeline.
- Embed one scene clip per slide with a PNG poster frame.
- Patch slide OOXML timing so the video starts on slide arrival (`p:cond delay="0"`).
- Add a timed slide transition (`advTm`) matching the scene duration, enabling hands-free sequential playback.
- Run package/media/codec/autoplay XML QA.

## Compatibility
PptxGenJS exposes MP4 embedding through `addMedia({type: "video", path})`; its public media options do not include a portable autoplay flag. KEYNOTE STUDIO PRO adds PowerPoint OOXML timing after export. This is structurally checked, but actual autoplay behavior must still be rehearsed in the target PowerPoint version and show computer.

Use H.264 video with `yuv420p` and AAC audio. Microsoft documents H.264/AAC as supported media formats and provides a per-video "Start > Automatically" option. The system sets the corresponding slide timing XML; if a target version ignores it, use the PowerPoint Playback UI as a fallback.

## P5 editable-source contract
- `project.json` plus the Studio workbench is the editable source of truth for elements, animation timing and asset bindings.
- Editable PPTX exports the final static state as native objects; it does not pretend to contain the Remotion timeline.
- Full enter/exit animation is preserved in MP4 and high-fidelity PPTX. Re-render after editing the project.
- `editable-project.zip` packages the project JSON and referenced local assets for handoff.

## Limitations
- WebGL, Three.js, CSS filters and particle simulations cannot be represented as equivalent native PPT objects; embedded video is not individually editable.
- Embedded media can make PPTX files very large.
- Automatic transitions should be tested with narration pacing, presenter operation and audience Q&A. For a live keynote, keep manual override behavior in mind.
- Never assume LibreOffice/Keynote/WPS playback equals Microsoft PowerPoint behavior. Validate on the actual show machine and LED/audio chain.
