# Studio: the content toolbox

Video, motion, 3D and design tools for making reels and other marketing content, plus the agent skills
that drive them. Nothing here is part of the website: `studio/` is excluded from the site's typecheck,
lint and Vercel upload.

```bash
bash studio/install.sh          # installs everything (about ten minutes on a new machine)
bash studio/check.sh --render   # proves each tool works by rendering a short test
. studio/bin/env.sh             # run this in a shell before using the tools
```

A cloud session starts from an empty machine, so the tools are not there until the install script has
run. The skill in `.claude/skills/studio-toolbox` tells the agent to run it before any content work.

Tools are installed outside the repository, in `/home/user/studio-tools`, and skills are linked into
`~/.claude/skills`. Every third-party repository is fetched at the exact commit listed in `install.sh`.
Those commits were read on 2026-12-05 (install hooks, shell scripts, network hosts, hidden instructions)
before anything was run. To update one, read what changed upstream first, then change its commit.

## What is installed

### Programs

| Tool | Version | Licence | What it is for | Cost |
| --- | --- | --- | --- | --- |
| FFmpeg | 6.1.1 | GPL | Cutting, cropping, muxing, loudness, final export | Free |
| HyperFrames (`hyperframes`) | 0.10.15 | Apache-2.0 | HTML, CSS and GSAP turned into MP4 | Free. Templates marked "Pro" and HeyGen avatars are paid |
| Remotion (`remotion`, `@remotion/*`) | 4.0.548 | Remotion licence | React components turned into MP4 | Free for individuals and companies of up to 3 people; a company licence is needed above that |
| GSAP | 3.15.1 | GSAP standard licence | Timelines and easing | Free, all plugins included |
| three.js | 0.187.0 | MIT | 3D in the browser, rendered headless | Free |
| Motion Canvas | 3.17.2 | MIT | Explainer animation written as code | Free |
| Excalidraw | 0.18.1 | MIT | Hand-drawn style sketches and diagrams, exported to SVG | Free |
| Blender | 4.5.17 LTS | GPL | 3D modelling, animation, rendering (CPU) | Free |
| Blender MCP (`mcp-for-blender` 2.5.0 and its addon) | commit `69efd71` | GPL-3.0 | Lets an agent drive a running Blender | Free. Asset services inside it (Hyper3D, Tripo, Sketchfab) need their own keys |
| Manim | 0.22.1 | MIT | Maths and diagram animation | Free |
| Whisper (`whisper-ctranslate2`) | current | MIT | Speech to text with word timings, runs locally | Free |
| Piper | current | GPL-3.0 | Text to speech, runs locally | Free. Use only the public-domain voices for marketing (see below) |
| OpenMontage | commit `ba0f204` | AGPL-3.0 | Whole productions: script, voice, footage, captions, render | Free with Piper and open archives; image, video and music generation need paid keys |
| video-use | commit `43cfc56` | MIT | Raw clips in, finished edit out | Free to run; its transcription step calls ElevenLabs (paid key). Local Whisper is the free replacement |
| Scarlet engine | 0.1.4, commit `9693690` | MIT | Headless part of the Scarlet video editor | Free. The desktop app needs a screen and is not installed here |

### Skills linked into `~/.claude/skills` (57)

| Source | Commit | Licence | Skills |
| --- | --- | --- | --- |
| heygen-com/hyperframes | `acd8514` | Apache-2.0 | 9: `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `slideshow`, `style-sampling`, `reverse-any-video`, `remotion-to-hyperframes`, `figma` |
| remotion-dev/skills | `10b5cd0` | Remotion | 14: `remotion-best-practices`, `remotion-create`, `remotion-render`, `remotion-captions`, `remotion-elements`, `remotion-markup`, `remotion-multimedia`, `remotion-maps`, `remotion-interactivity`, `remotion-studio`, `remotion-saas`, `remotion-docs`, `remotion-license`, `remotion-upgrade` |
| greensock/gsap-skills | `aed9cfd` | MIT | 8: `gsap-core`, `gsap-timeline`, `gsap-plugins`, `gsap-scrolltrigger`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils` |
| majidmanzarpour/threejs-game-skills | `8cbda8b` | MIT | 10: `threejs-game-director`, `threejs-gameplay-systems`, `threejs-aaa-graphics-builder`, `threejs-aaa-vfx-builder`, `threejs-game-ui-designer`, `threejs-3d-generator`, `threejs-image-generator`, `threejs-audio-generator`, `threejs-debug-profiler`, `threejs-qa-release` |
| Leonxlnx/cinetic | `9525231` | MIT | `cinetic`: launch films in Remotion, with a 192-piece motion library |
| Vincentwei1021/video-shotcraft | `4f563b9` | Apache-2.0 | `video-shotcraft`: product videos from 124 shot cards |
| Tejashmakwana/motionmaxxing | `8c8ec0f` | Apache-2.0 | `motionmaxxing`: motion-graphics direction with measured timing |
| browser-use/video-use | `43cfc56` | MIT | `video-use`, `manim-video` |
| Leonxlnx/taste-skill | `952435f` | MIT | `design-taste-frontend` |
| Nutlope/hallmark | `04977e1` | MIT | `hallmark` |
| heydamir/unslop | `8091f22` | CC-BY-4.0 | `unslop` |
| pbakaus/impeccable | `fd00b34` | Apache-2.0 | `impeccable` |
| viettranx/3dviz-pro-max | `d077e0e` | MIT | `3dviz-pro-max` |
| wheresryan22/anatomy | `1482e84` | MIT | `anatomy` |
| achimala/dream-loop | `9bddb90` | MIT | `dream-loop` |
| this repository, `studio/skills/` | | | 4 index skills: `openmontage`, `blender-studio`, `scarlet-editing`, `open-design-library` |

`studio-toolbox` (the entry point) lives in the repository at `.claude/skills/studio-toolbox`.

### Libraries kept on disk, reached through an index skill

Linking these one by one would add about 470 skill descriptions to every session, so each has one
index skill that says where to look.

| Library | Commit | Licence | Contents | Index skill |
| --- | --- | --- | --- | --- |
| OpenMontageInc/OpenMontage | `ba0f204` | AGPL-3.0 | 13 pipelines, 142 skills, Python tools, Remotion composer | `openmontage` |
| arjun988/blender-skills | `904f095` | MIT | 94 Blender production skills | `blender-studio` |
| Forward-Future/scarlet | `9693690` | MIT | 20 editing playbooks, headless engine | `scarlet-editing` |
| nexu-io/open-design | `de4359c` | Apache-2.0 | 169 skills, 152 design systems, 115 design templates, 63 video prompt templates | `open-design-library` |
| motion-canvas/motion-canvas | `7b91435` | MIT | Source, examples and project templates (the packages themselves come from npm) | `studio-toolbox` |

## Not installed, and why

- **Scarlet desktop app** and **Open Design app**: both need a screen. They can be installed on a
  personal computer from each project's releases page.
- **Blender MCP as a session connector**: the server and addon are installed and tested, and the agent
  talks to Blender through the same bridge with `studio/bin/blender-live` and `studio/bin/blender-send`.
  It is not registered in `.mcp.json`, so it does not start in every session of this repository.
- **whisper.cpp inside HyperFrames, Kokoro and MusicGen**: optional extras of HyperFrames.
  `whisper-ctranslate2` and Piper cover transcription and voice.

## Things that cost money or need a key

None of these is required. Ask the owner before using any.

- ElevenLabs (video-use transcription, cloud voices), fal.ai, Kling, Veo, Sora, Tripo, Hyper3D, Venice:
  paid generation services some skills can call.
- Pexels, Pixabay, Unsplash: free developer keys for stock footage and photos.
- Remotion company licence: only for companies of 4 or more people.

## Voices

Piper voices differ in licence. For anything published as marketing use the public-domain ones, which the
install script downloads: `en_US-ljspeech-high`, `en_GB-cori-high`, `en_US-kristin-medium`.
`en_US-lessac`, `en_US-ryan` and the Hindi voices (`hi_IN-pratham`, `hi_IN-priyamvada`) are licensed for
non-commercial use only: do not use them in reels.

## Privacy

`studio/bin/env.sh` turns off usage reporting in HyperFrames, Impeccable, Scarlet and the Blender MCP
server (which could otherwise upload events and screenshots). Source it before running any tool.

## Helpers in `studio/bin`

| File | Use |
| --- | --- |
| `env.sh` | PATH and privacy settings |
| `blender` | Blender without a window: `blender -b --python scene.py -- out.png` |
| `blender-live` | Blender on a virtual screen with the MCP bridge: `start`, `stop`, `status` |
| `blender-send` | One command to the bridge: `get_scene_info`, `execute_code file.py`, `get_viewport_screenshot` |
| `page-shot.cjs` | Screenshot of a local page in headless Chromium with software WebGL (three.js frames) |
| `mc-render.cjs` | Presses Render in the Motion Canvas editor and waits for the MP4 |

`studio/smoke/` holds the smallest working project for Remotion, three.js with GSAP, Motion Canvas and
Excalidraw. `check.sh --render` renders the Remotion and three.js ones, a Blender frame, a Piper voice
line and its Whisper transcript, and tests the Blender bridge.
