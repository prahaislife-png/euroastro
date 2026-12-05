---
name: scarlet-editing
description: Scarlet's editing playbooks for talking footage (dialogue pass, tighten pauses, hook, short, clips, punch-in, captions, music under speech, even levels, B-roll, transitions) and its headless engine. Use when cutting raw spoken clips into a short and you want the editorial method for one of those passes.
---

# Scarlet

Scarlet is an open-source AI video editor (MIT). Its desktop app needs a screen, so it is not usable in a
cloud container; the owner can install it on their own computer from the project's releases page.

What is installed here, at `$STUDIO_TOOLS/src/Forward-Future/scarlet`:

- **20 editing playbooks** in `skills/` (`dialogue-pass`, `hook`, `short`, `clips`, `punch-in`,
  `add-captions`, `music-under-speech`, `even-levels`, `clean-up-audio`, `b-roll`, `transitions`,
  `split-edits`, `fit-length`, `speed-through-waits` and more). Read the one that matches the pass and
  apply its method with video-use or FFmpeg. They assume Scarlet's own tools, so translate tool calls,
  keep the editorial rules.
- **The headless engine**, built at `apps/server/dist/cli.js`. Start:
  `SCARLET_DATA=$STUDIO_TOOLS/scarlet-data SCARLET_HOST=127.0.0.1 SCARLET_PORT=4000 node apps/server/dist/cli.js`
  (`/health` answers 200). Its API needs a signed-in editor and the agent host in `apps/agent`; read
  `docs/AI-AGENTS.md` and `docs/development.md` before trying to drive it. Keep
  `SCARLET_TELEMETRY_ENABLED=false` (set by `env.sh`).
