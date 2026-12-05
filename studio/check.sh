#!/usr/bin/env bash
# Checks that every studio tool is present and answers. Add --render to also render a short test with each.
#
#   bash studio/check.sh
#   bash studio/check.sh --render

STUDIO_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$STUDIO_DIR/bin/env.sh"
SRC="$STUDIO_TOOLS/src"
SKILLS="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
OUT="$STUDIO_TOOLS/work/check"
mkdir -p "$OUT"
bad=0

row() { # row <name> <command...>: first line of output is shown
  local name="$1"; shift
  local out
  if out=$("$@" 2>/dev/null | head -1) && [ -n "$out" ]; then printf 'ok    %-22s %s\n' "$name" "${out:0:90}"
  else printf 'FAIL  %-22s\n' "$name"; bad=$((bad + 1)); fi
}
has() { [ -e "$1" ] && echo "${2:-present}"; }
video() { ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height -of csv=p=0 "$1"; }

echo "Tools"
row "FFmpeg" ffmpeg -version
row "Remotion" node -e "console.log(require('$STUDIO_DIR/node_modules/remotion/package.json').version)"
row "HyperFrames" hyperframes --version
row "GSAP" node -e "console.log(require('$STUDIO_DIR/node_modules/gsap/package.json').version)"
row "three.js" node -e "console.log(require('$STUDIO_DIR/node_modules/three/package.json').version)"
row "Motion Canvas" node -e "console.log(require('$STUDIO_DIR/node_modules/@motion-canvas/core/package.json').version)"
row "Excalidraw" node -e "console.log(require('$STUDIO_DIR/node_modules/@excalidraw/excalidraw/package.json').version)"
row "Blender" "$STUDIO_TOOLS/blender/blender" --version
row "Blender MCP server" has "$HOME/.local/bin/mcp-for-blender" installed
row "Blender MCP addon" has "$HOME/.config/blender/4.5/scripts/addons/mcp_for_blender.py" installed
row "Manim" manim --version
row "Whisper (local)" has "$HOME/.local/bin/whisper-ctranslate2" installed
row "Piper voices" sh -c "ls '$STUDIO_TOOLS/voices' | grep -c 'onnx$' | sed 's/$/ public-domain voices/'"
row "OpenMontage" "$SRC/OpenMontageInc/OpenMontage/.venv/bin/python" -c "import yaml, pydantic, piper; print('python environment ready')"
row "video-use" "$SRC/browser-use/video-use/.venv/bin/python" -c "import librosa; print('python environment ready')"
row "Scarlet engine" has "$SRC/Forward-Future/scarlet/apps/server/dist/cli.js" built
row "Open Design library" sh -c "find '$SRC/nexu-io/open-design/skills' -maxdepth 2 -name SKILL.md | wc -l | sed 's/$/ skills/'"
row "Blender skills library" sh -c "find '$SRC/arjun988/blender-skills/.claude/skills' -maxdepth 2 -name SKILL.md | wc -l | sed 's/$/ skills/'"

echo
echo "Skills linked in $SKILLS"
count=0
for d in "$SKILLS"/*/; do [ -f "$d/SKILL.md" ] && count=$((count + 1)); done
echo "      $count skills with a SKILL.md"
for name in hyperframes remotion-best-practices gsap-core cinetic motionmaxxing video-shotcraft video-use manim-video \
  design-taste-frontend hallmark unslop impeccable threejs-game-director 3dviz-pro-max anatomy dream-loop \
  openmontage blender-studio scarlet-editing open-design-library; do
  [ -f "$SKILLS/$name/SKILL.md" ] || { printf 'FAIL  skill %s is missing\n' "$name"; bad=$((bad + 1)); }
done

[ -f "$STUDIO_DIR/../.claude/skills/studio-toolbox/SKILL.md" ] || { echo "FAIL  project skill studio-toolbox is missing"; bad=$((bad + 1)); }

if [ "${1:-}" = "--render" ]; then
  echo
  echo "Render tests (written to $OUT)"
  cd "$STUDIO_DIR" || exit 1
  remotion render smoke/remotion/index.tsx Smoke "$OUT/remotion.mp4" \
    --browser-executable=/opt/pw-browsers/chromium_headless_shell --log=error >/dev/null 2>&1
  row "Remotion render" video "$OUT/remotion.mp4"
  node bin/page-shot.cjs smoke/three/index.html "$OUT/three.png" >/dev/null 2>&1
  row "three.js + GSAP frame" has "$OUT/three.png" "image written"
  cat >"$OUT/torus.py" <<'EOF'
import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.mesh.primitive_torus_add()
bpy.ops.object.light_add(type='SUN', location=(3, -3, 4))
bpy.ops.object.camera_add(location=(0, -5, 2.2), rotation=(1.15, 0, 0))
scene = bpy.context.scene
scene.camera = bpy.context.object
scene.render.engine = 'CYCLES'
scene.cycles.samples = 8
scene.render.resolution_x, scene.render.resolution_y = 270, 480
scene.render.filepath = sys.argv[-1]
bpy.ops.render.render(write_still=True)
EOF
  blender -b --python "$OUT/torus.py" -- "$OUT/blender.png" >/dev/null 2>&1
  row "Blender render" has "$OUT/blender.png" "image written"
  blender-live start >/dev/null 2>&1
  row "Blender MCP bridge" sh -c "blender-send get_scene_info | grep -o '\"status\": \"success\"'"
  blender-live stop >/dev/null 2>&1
  echo "Free voice test. Captions should match these words." |
    "$SRC/OpenMontageInc/OpenMontage/.venv/bin/python" -m piper -m en_US-ljspeech-high \
      --data-dir "$STUDIO_TOOLS/voices" -f "$OUT/voice.wav" >/dev/null 2>&1
  row "Piper voice-over" has "$OUT/voice.wav" "audio written"
  whisper-ctranslate2 "$OUT/voice.wav" --model small.en --device cpu --compute_type int8 \
    --word_timestamps True --output_format json --output_dir "$OUT" >/dev/null 2>&1
  row "Whisper captions" python3 -c "import json; print(json.load(open('$OUT/voice.json'))['text'].strip())"
fi

echo
if [ "$bad" -eq 0 ]; then echo "Everything is in place."; else echo "$bad problem(s). Run: bash $STUDIO_DIR/install.sh"; exit 1; fi
