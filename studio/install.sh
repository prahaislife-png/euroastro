#!/usr/bin/env bash
# Installs the content toolbox: video, motion, 3D and design tools plus the agent skills that drive them.
#
#   bash studio/install.sh
#
# Safe to run again: finished steps are skipped. Nothing is installed inside the website; tools go to
# $STUDIO_TOOLS (default /home/user/studio-tools) and skills are linked into ~/.claude/skills.
# Every third-party repository is fetched at the exact commit that was read and checked on 2026-12-05.
# To take a newer version, read what changed upstream first, then change the commit below.

set -u
STUDIO_DIR="$(cd "$(dirname "$0")" && pwd)"
. "$STUDIO_DIR/bin/env.sh"
SRC="$STUDIO_TOOLS/src"
SKILLS="${CLAUDE_SKILLS_DIR:-$HOME/.claude/skills}"
LOGS="$STUDIO_TOOLS/logs"
BLENDER_VERSION=4.5.17
BLENDER_SHA256=b7d09d1aa7c346fed1e56390e815dbf1589d47324734fbad9e2007fe75ca0b8d
mkdir -p "$SRC" "$SKILLS" "$LOGS" "$STUDIO_TOOLS/voices"
failed=()

step() { printf '\n== %s\n' "$1"; }
try() { # try <name> <command...>: run a step, remember it if it fails, keep going
  local name="$1"; shift
  if "$@" >"$LOGS/$name.log" 2>&1; then echo "ok    $name"; else echo "FAIL  $name (see $LOGS/$name.log)"; failed+=("$name"); fi
}

# --- 1. Repositories, each at a fixed commit -------------------------------------------------------
REPOS="
heygen-com/hyperframes acd8514bad3d9e76ee16bb3def678d3ddcd6427b
remotion-dev/skills 10b5cd071dbddba63e0cf14f651a0dea529eae53
OpenMontageInc/OpenMontage ba0f204eabf9e9e7ecbc7ad2f14a0c4988e39745
greensock/gsap-skills aed9cfd3277740755f6bfc1155c7aa645403b760
Vincentwei1021/video-shotcraft 4f563b92a0faa6d401ed67249c369609cc304c60
Tejashmakwana/motionmaxxing 8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c
ahujasid/mcp-for-blender 69efd711b98d028424098e6deeb77f0327e2dcd6
arjun988/blender-skills 904f095d8f36a6e72adaebb08d07f884a074743d
achimala/dream-loop 9bddb901f7d071cfefdd21e264267c757177a9df
majidmanzarpour/threejs-game-skills 8cbda8bbfeb9b47b4c683bc32edb9bf04e3e16e2
wheresryan22/anatomy 1482e8469b0a9e0d8cc18ea2740a01423d29ae80
viettranx/3dviz-pro-max d077e0e68915c25be8e71d74684d3144fd1c2aca
browser-use/video-use 43cfc566833548093455c9d4a46bd69913b7e552
Forward-Future/scarlet 9693690e922864bc640fbae04353d0ae4ffc88ea
Leonxlnx/cinetic 95252313ff821e8c450455e13bdf013acb557369
Leonxlnx/taste-skill 952435f63acece7d2fcb4b4d3c1786c1c43603e0
Nutlope/hallmark 04977e15f3dfd6ee4b74c887dac3eb52665d6c92
heydamir/unslop 8091f22aaf303843caf45528541f746b4767e3de
pbakaus/impeccable fd00b34ef636a3b69b82e500b18370664dc9274e
motion-canvas/motion-canvas 7b91435c301d530351dcf5ebb91dd139c002e405
"
OPEN_DESIGN_COMMIT=de4359c6ee6b4f36f9585b7d6c146e26ccb7f2bf

fetch_repo() { # fetch_repo <owner/name> <commit> [sparse folders...]
  local repo="$1" commit="$2"; shift 2
  local dir="$SRC/$repo"
  if [ "$(git -C "$dir" rev-parse HEAD 2>/dev/null)" = "$commit" ]; then return 0; fi
  mkdir -p "$dir" && cd "$dir" || return 1
  [ -d .git ] || git init -q
  git remote remove origin 2>/dev/null
  git remote add origin "https://github.com/$repo"
  if [ "$#" -gt 0 ]; then
    git sparse-checkout init --cone && git sparse-checkout set "$@"
    GIT_LFS_SKIP_SMUDGE=1 git fetch -q --depth 1 --filter=blob:none origin "$commit" || return 1
  else
    GIT_LFS_SKIP_SMUDGE=1 git fetch -q --depth 1 origin "$commit" || return 1
  fi
  GIT_LFS_SKIP_SMUDGE=1 git checkout -q FETCH_HEAD
}

step "Repositories"
while read -r repo commit; do
  [ -n "$repo" ] || continue
  try "repo-${repo##*/}" fetch_repo "$repo" "$commit"
done <<<"$REPOS"
# Open Design is 3.6 GB; only its skills, design systems and templates are fetched.
try "repo-open-design" fetch_repo nexu-io/open-design "$OPEN_DESIGN_COMMIT" \
  skills craft prompt-templates design-systems design-templates templates plugins

# --- 2. Skills ---------------------------------------------------------------------------------------
link_skill() { # link_skill <folder that holds SKILL.md> [name]
  local from="$1" name="${2:-$(basename "$1")}"
  [ -f "$from/SKILL.md" ] || { echo "no SKILL.md in $from"; return 1; }
  ln -sfn "$from" "$SKILLS/$name"
}
link_all() { local d; for d in "$1"/*/; do [ -f "$d/SKILL.md" ] && link_skill "${d%/}"; done; }
link_skills() {
  link_all "$SRC/heygen-com/hyperframes/skills" &&
    link_all "$SRC/remotion-dev/skills/skills" &&
    link_all "$SRC/greensock/gsap-skills/skills" &&
    link_all "$SRC/majidmanzarpour/threejs-game-skills/skills" &&
    link_skill "$SRC/Leonxlnx/cinetic/skills/cinetic" &&
    link_skill "$SRC/Leonxlnx/taste-skill/skills/taste-skill" design-taste-frontend &&
    link_skill "$SRC/Nutlope/hallmark/skills/hallmark" &&
    link_skill "$SRC/heydamir/unslop/skills/unslop" &&
    link_skill "$SRC/pbakaus/impeccable/plugin/skills/impeccable" &&
    link_skill "$SRC/viettranx/3dviz-pro-max/skills/3dviz-pro-max" &&
    link_skill "$SRC/Tejashmakwana/motionmaxxing" &&
    link_skill "$SRC/Vincentwei1021/video-shotcraft" &&
    link_skill "$SRC/achimala/dream-loop" &&
    link_skill "$SRC/wheresryan22/anatomy" &&
    link_skill "$SRC/browser-use/video-use" &&
    link_skill "$SRC/browser-use/video-use/skills/manim-video" &&
    link_all "$STUDIO_DIR/skills"
  # studio-toolbox is a project skill (.claude/skills in the repository); a second copy here would shadow it.
  rm -f "$SKILLS/studio-toolbox"
}
step "Skills"
try skills link_skills

# --- 3. System packages ------------------------------------------------------------------------------
system_packages() {
  local need=()
  command -v ffmpeg >/dev/null || need+=(ffmpeg)
  command -v xvfb-run >/dev/null || need+=(xvfb)
  command -v pkg-config >/dev/null || need+=(pkg-config)
  dpkg -s libcairo2-dev >/dev/null 2>&1 || need+=(libcairo2-dev)
  dpkg -s libpango1.0-dev >/dev/null 2>&1 || need+=(libpango1.0-dev)
  dpkg -s libxi6 >/dev/null 2>&1 || need+=(libxi6 libxrender1 libxxf86vm1 libxfixes3 libgl1 libegl1 libxkbcommon0 libsm6 libice6 libgl1-mesa-dri)
  [ "${#need[@]}" -eq 0 ] && return 0
  apt-get update -qq && DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${need[@]}"
}
step "System packages (FFmpeg, virtual screen, graphics libraries)"
try system-packages system_packages

# --- 4. Node packages: Remotion, HyperFrames, GSAP, three.js, Motion Canvas, Excalidraw --------------
node_packages() {
  cd "$STUDIO_DIR" || return 1
  [ -x node_modules/.bin/remotion ] && [ -x node_modules/.bin/hyperframes ] && [ -d node_modules/three ] && return 0
  npm ci --ignore-scripts --no-audit --no-fund --loglevel=error
}
step "Node packages"
try node-packages node_packages
try hyperframes-telemetry-off hyperframes telemetry disable

# --- 5. Blender and the MCP bridge -------------------------------------------------------------------
blender_install() {
  local dir="$STUDIO_TOOLS/blender"
  if [ ! -x "$dir/blender" ]; then
    mkdir -p "$dir" && cd "$dir" || return 1
    curl -fsSL --retry 3 -o blender.tar.xz \
      "https://download.blender.org/release/Blender${BLENDER_VERSION%.*}/blender-$BLENDER_VERSION-linux-x64.tar.xz" || return 1
    echo "$BLENDER_SHA256  blender.tar.xz" | sha256sum -c - || return 1
    tar -xf blender.tar.xz --strip-components=1 && rm blender.tar.xz
  fi
  uv tool install -q --force "$SRC/ahujasid/mcp-for-blender" || return 1
  local addons="$HOME/.config/blender/${BLENDER_VERSION%.*}/scripts/addons"
  mkdir -p "$addons" && cp "$SRC/ahujasid/mcp-for-blender/addon.py" "$addons/mcp_for_blender.py"
  "$dir/blender" -b --python-expr \
    "import bpy; bpy.ops.preferences.addon_enable(module='mcp_for_blender'); bpy.ops.wm.save_userpref()" >/dev/null
}
step "Blender $BLENDER_VERSION and the MCP bridge"
try blender blender_install

# --- 6. Python tools ---------------------------------------------------------------------------------
openmontage_setup() {
  cd "$SRC/OpenMontageInc/OpenMontage" || return 1
  [ -x .venv/bin/python ] || uv venv -q --python 3.13 .venv || return 1
  uv pip install -q --python .venv/bin/python -r requirements.txt piper-tts || return 1
  [ -d remotion-composer/node_modules ] ||
    (cd remotion-composer && npm install --ignore-scripts --no-audit --no-fund --loglevel=error) || return 1
  [ -f .env ] || cp .env.example .env
  # Public-domain voices only: several other Piper voices are licensed for non-commercial use.
  local voice
  for voice in en_US-ljspeech-high en_GB-cori-high en_US-kristin-medium; do
    [ -f "$STUDIO_TOOLS/voices/$voice.onnx" ] ||
      .venv/bin/python -m piper.download_voices "$voice" --data-dir "$STUDIO_TOOLS/voices" || return 1
  done
}
video_use_setup() { cd "$SRC/browser-use/video-use" && uv sync -q; }
step "Python tools"
try openmontage openmontage_setup
try video-use video_use_setup
try manim uv tool install -q manim
try whisper uv tool install -q whisper-ctranslate2

# --- 7. Scarlet's headless editing engine ------------------------------------------------------------
scarlet_build() {
  cd "$SRC/Forward-Future/scarlet" || return 1
  [ -f apps/server/dist/cli.js ] && return 0
  COREPACK_ENABLE_DOWNLOAD_PROMPT=0 corepack pnpm@12.16.1 install --frozen-lockfile --ignore-scripts &&
    COREPACK_ENABLE_DOWNLOAD_PROMPT=0 corepack pnpm@12.16.1 --filter "@scarlet/server..." build
}
step "Scarlet engine"
try scarlet scarlet_build

echo
if [ "${#failed[@]}" -eq 0 ]; then
  echo "All steps finished. Run: bash $STUDIO_DIR/check.sh"
else
  echo "Finished with ${#failed[@]} failed step(s): ${failed[*]}"
  exit 1
fi
