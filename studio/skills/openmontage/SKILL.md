---
name: openmontage
description: OpenMontage, an agent-run video production system with 13 pipelines (animated explainer, talking head, clip factory, documentary montage, screen demo, podcast repurpose and more). Use when a video needs script, narration, stock or archive footage, captions and a final render in one flow, or for free offline voice-over with Piper.
---

# OpenMontage

Installed at `$STUDIO_TOOLS/src/OpenMontageInc/OpenMontage` (default `/home/user/studio-tools/...`),
licence AGPL-3.0. It is kept outside the website repository on purpose: do not copy its code into the site.

## How to use it

1. `. studio/bin/env.sh`, then `cd $STUDIO_TOOLS/src/OpenMontageInc/OpenMontage`.
2. Read `AGENT_GUIDE.md` there. It is the operating manual: choose a pipeline from `pipeline_defs/`,
   read its manifest, then the stage skill in `skills/pipelines/`, then call tools from `tools/`.
3. Use its Python with `.venv/bin/python`. Its own 142 skills are in `.claude/skills/` and `skills/`;
   read the ones the pipeline names instead of guessing.
4. Projects are written to `projects/<name>/`, the final file to `projects/<name>/renders/final.mp4`.

## What works with no paid key

- Narration: Piper. `echo "text" | .venv/bin/python -m piper -m en_US-ljspeech-high --data-dir $PIPER_VOICES -f out.wav`.
  Installed voices are public domain: `en_US-ljspeech-high`, `en_GB-cori-high`, `en_US-kristin-medium`.
  Do not use `lessac`, `ryan` or the Hindi voices in published work: their licences are non-commercial.
  Check the licence in a voice's MODEL_CARD before downloading another one.
- Footage: Archive.org, NASA, Wikimedia Commons. Pexels, Pixabay and Unsplash need a free developer key in `.env`.
- Composition: Remotion (`remotion-composer/`) and HyperFrames. Post: FFmpeg. Captions: word-level, built in.

Image, video and music generation, cloud voices and avatars need paid keys in `.env`. Ask the owner before
using any; never invent results for a provider that has no key.
