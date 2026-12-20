#!/usr/bin/env bash
set -euo pipefail

# Vercel's Linux build image may not include TeX Live.
if ! command -v pdflatex >/dev/null; then
    work=$(mktemp -d)
    trap 'rm -rf "$work"' EXIT
    case "$(uname -m)" in
        x86_64) arch=x86_64
            digest=8928c620301fe959ec41e8cdd0e1c6113d739c0207c5851807213d5336898fca ;;
        aarch64) arch=arm64
            digest=1392e1e90b971ca604686643da2f9dacc8836e007a7550a522bc8d184cd9464e ;;
        *) echo 'Install pdfLaTeX on this build platform.' >&2; exit 1 ;;
    esac
    curl --fail --location --retry 3 --max-time 180 \
        "https://github.com/rstudio/tinytex-releases/releases/download/v2026.06/TinyTeX-1-linux-${arch}-v2026.06.tar.xz" \
        --output "$work/tex.tar.xz"
    echo "$digest  $work/tex.tar.xz" | sha256sum --check -
    tar -xJf "$work/tex.tar.xz" -C "$work"
    export PATH="$work/.TinyTeX/bin/$(uname -m)-linux:$PATH"
fi

npm run build
