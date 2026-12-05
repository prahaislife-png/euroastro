---
name: studio-toolbox
description: Index of the video, motion, 3D and design tools installed for content work (reels, launch films, explainers, cutaway animations, 3D shots, voice-over, captions, raw-clip editing). Read this first for any reel, video, animation or 3D request; it says which tool fits, where it lives and how to run it.
---

# Studio toolbox

Everything here is installed by `bash studio/install.sh` (in the repository) and verified by
`bash studio/check.sh --render`. If `~/.claude/skills/hyperframes` is missing, the container is new:
run the install script first (about ten minutes), then continue.

Before any command: `. studio/bin/env.sh`. It puts the tools on PATH and turns off usage reporting.

The full list, with licences and what is free, is in `studio/README.md`. Read it before choosing.

## Pick by job

| Job | Use | Skill to read |
| --- | --- | --- |
| Short animated clip, text and graphics, 9:16 | HyperFrames (HTML + GSAP to MP4) | `hyperframes`, `hyperframes-cli` |
| Longer or data-driven video in React | Remotion | `remotion-best-practices`, `remotion-create`, `remotion-render` |
| Launch film or product promo | cinetic, video-shotcraft, motionmaxxing (pick one, do not mix) | same names |
| Raw footage in, finished edit out | video-use (ffmpeg, cut on word boundaries) | `video-use` |
| Maths or diagram explainer | Manim, Motion Canvas | `manim-video` |
| Whole production with script, voice, stock footage | OpenMontage | `openmontage` |
| 3D object or scene render | Blender | `blender-studio` |
| 3D in a web page, interactive | three.js | `threejs-game-director`, `3dviz-pro-max` |
| Isometric explainer figure | anatomy | `anatomy` |
| Sketch or diagram | Excalidraw (`studio/smoke/excalidraw` shows the export) | none |
| Timing and easing | GSAP | `gsap-core`, `gsap-timeline` |
| Page or frame looks machine-made | unslop, impeccable, hallmark, design-taste-frontend | same names |
| Voice-over without a paid key | Piper | `openmontage` (voice section) |
| Captions with word timings without a paid key | `whisper-ctranslate2 clip.wav --word_timestamps True --output_format json` | none |
| Final export, crop, mux, loudness | FFmpeg | none |

## Rules for this toolbox

- Third-party code runs in a container that can reach the owner's payment account. Run only the pinned
  commits installed by the script. Do not update a repository, run `npx <something> update`, or pipe a
  download into a shell without reading what changed first.
- Reels are 1080x1920, 30 fps, H.264 with AAC audio. Check every render with `ffprobe` and look at frames
  before saying it is done.
- Remotion is free for individuals and companies of up to three people; above that it needs a licence.
- Write work files under `studio/work/` (ignored by git). Commit only sources worth keeping.
