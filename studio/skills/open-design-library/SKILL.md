---
name: open-design-library
description: Open Design's library of 169 design skills, 152 visual design systems, 115 design templates and its video, image and scenario templates. Use to borrow a named visual system (for example apple, airbnb, claude, brutalism, bento), a ready template or a video prompt template as a starting point for a reel cover, carousel, slide, landing page or motion piece.
---

# Open Design library

Open Design is a local-first design workspace (Apache-2.0). Its app is a 3.6 GB desktop and web project
and is not installed here; the owner can run it on their own computer. Its content is installed at
`$STUDIO_TOOLS/src/nexu-io/open-design`:

| Folder | What is in it |
| --- | --- |
| `skills/` | 169 skills, one folder each with a `SKILL.md` (video-hyperframes, web-design-guidelines, ui-ux-pro-max, youtube-clipper and more) |
| `design-systems/` | 152 visual systems named after brands and styles, each a `DESIGN.md` with colours, type and components |
| `design-templates/` | 115 ready page and deck templates |
| `plugins/_official/video-templates/` | 63 prompt templates for generated video sequences |
| `plugins/_official/image-templates/`, `scenarios/`, `atoms/` | image prompts, scenario flows, small building blocks |
| `craft/`, `prompt-templates/`, `templates/` | craft notes and prompt starters |

Find things with `ls` and `grep -ril <word> <folder>`, then read only the file you need. Treat a design
system as a reference for colour, type and spacing, not as permission to use another company's logo or name.
Some skills call paid services (Venice, generated video); those need the owner's keys.
