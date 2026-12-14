#!/bin/sh
# Pinned Apple Silicon preview dependencies, kept outside the public site.
set -eu
[ "$(uname -sm)" = "Darwin arm64" ] || { echo "Use LLAMA_SERVER and SCULPT_MODEL on other platforms (see README)." >&2; exit 1; }
mkdir -p "$HOME/.cache/magic-system"
cd "$HOME/.cache/magic-system"
fetch_checked() {
  if [ ! -f "$1" ]; then
    curl -fsSL --retry 2 "$2" -o "$1.partial"
    echo "$3  $1.partial" | shasum -a 256 -c -
    mv "$1.partial" "$1"
  else
    echo "$3  $1" | shasum -a 256 -c -
  fi
}
fetch_checked llama.tar.gz https://github.com/ggml-org/llama.cpp/releases/download/b13171/llama-b13171-bin-macos-arm64.tar.gz 2aabc6be47f7287c30c734c6af2118a765b8e1db17bde84af3a34c134561d84b
tar -xzf llama.tar.gz
fetch_checked qwen3.gguf https://huggingface.co/unsloth/Qwen3-4B-Instruct-2507-GGUF/resolve/main/Qwen3-4B-Instruct-2507-Q4_K_M.gguf 3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597
