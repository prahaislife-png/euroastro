# Source this before using the studio tools:  . studio/bin/env.sh
# Puts the tools on PATH and turns off usage reporting in every tool that has it.
STUDIO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
export STUDIO_DIR
export STUDIO_TOOLS="${STUDIO_TOOLS:-/home/user/studio-tools}"
export PATH="$STUDIO_DIR/bin:$STUDIO_DIR/node_modules/.bin:$HOME/.local/bin:$PATH"
export DO_NOT_TRACK=1
export DISABLE_TELEMETRY=true
export IMPECCABLE_NO_TELEMETRY=1
export SCARLET_TELEMETRY_ENABLED=false
export HYPERFRAMES_SKIP_SKILLS=1
export CHROME_PATH="${CHROME_PATH:-/opt/pw-browsers/chromium}"
export PIPER_VOICES="$STUDIO_TOOLS/voices"
