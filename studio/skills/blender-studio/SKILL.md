---
name: blender-studio
description: Blender 4.5 LTS for 3D renders and animation, driven headless by Python or live through the Blender MCP bridge, with a library of 94 Blender production skills (modelling, materials, lighting, animation, styles, export). Use for any 3D object, product shot, logo sting, planet or scene that should be rendered rather than drawn.
---

# Blender

`. studio/bin/env.sh` first.

## Two ways to drive it

**Headless script** (default, fastest): write a Python file that builds the scene and renders, then
`blender -b --python scene.py -- out.png`. Cycles on CPU works; there is no GPU here, so keep samples low
while iterating (16 to 64) and raise them for the final frames. Render animations as PNG frames and encode
with FFmpeg.

**Live session** (when you need to look, adjust, look again):

```bash
blender-live start            # Blender on a virtual screen, MCP bridge on 127.0.0.1:9876
blender-send get_scene_info
blender-send execute_code step.py
blender-send get_viewport_screenshot '{"filepath": "/tmp/view.png", "max_size": 1200}'
blender-live stop
```

The bridge is the addon from `ahujasid/mcp-for-blender` (GPL-3.0). The matching MCP server is installed as
`mcp-for-blender`; on the owner's own computer it is added with `claude mcp add blender uvx mcp-for-blender`.
Always keep `DISABLE_TELEMETRY=true` (set by `env.sh`): the server can otherwise upload usage events and screenshots.
Asset downloads (Poly Haven, Sketchfab, Hyper3D, Tripo) are off unless the owner supplies keys.

## Skill library

94 skills in `$STUDIO_TOOLS/src/arjun988/blender-skills/.claude/skills/`. Start with
`blender-director/SKILL.md`; it routes to the specialist skills (for example `animation`, `lighting`,
`hard-surface`, `stylized-style`, `export-pipeline`). They were written for the MCP tools: where a skill
says to call an MCP tool, run the same Python through the headless script or `blender-send execute_code`.
