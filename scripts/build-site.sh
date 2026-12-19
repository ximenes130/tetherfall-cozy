#!/usr/bin/env bash
# Monta o site do GitHub Pages:
#   produção (branch main)       -> _site/
#   homologação (branch develop) -> _site/hml/
# Uso: scripts/build-site.sh [pasta-main] [pasta-develop]
# No workflow, as duas branches são baixadas em ./prod e ./hml.
# Localmente: scripts/build-site.sh . .   (gera as duas versões a partir da pasta atual)
set -euo pipefail
PROD=${1:-prod}
HML=${2:-hml}
OUT=${OUT:-_site}

rm -rf "$OUT"
mkdir -p "$OUT"

copy() {
  local src=$1 dst=$2 name=$3 prefix=$4 ver commit built
  mkdir -p "$dst"
  cp "$src/index.html" "$src/badge.js" "$dst/"
  cp -r "$src/vendor" "$dst/"
  # audio/ é gerado (npm run audio) e não vai para o git; o workflow gera antes de montar.
  for d in css js icons audio; do if [ -d "$src/$d" ]; then cp -r "$src/$d" "$dst/"; fi; done
  # PWA: manifesto e service worker (só se a branch já tiver). Fora de produção, o app instalado leva o nome do ambiente.
  for f in manifest.webmanifest sw.js; do if [ -f "$src/$f" ]; then cp "$src/$f" "$dst/"; fi; done
  if [ -n "$prefix" ] && [ -f "$dst/manifest.webmanifest" ]; then
    sed -i -E "s/\"(short_)?name\": \"Tetherfall Cozy\"/\"\1name\": \"Tetherfall Cozy $name\"/" "$dst/manifest.webmanifest"
  fi
  ver=$(git -C "$src" describe --tags --always 2>/dev/null || echo dev)
  commit=$(git -C "$src" rev-parse --short HEAD 2>/dev/null || echo local)
  built=$(date -u +%Y-%m-%dT%H:%MZ)
  # Versão nos endereços locais: o Pages guarda cache por 10 min e misturaria arquivos de deploys diferentes.
  sed -i -E "s#(src|href)=\"((js|css)/[^\"?]+|env\.js|badge\.js)\"#\1=\"\2?v=$commit\"#g" "$dst/index.html"
  printf "window.TF_ENV={name:'%s',prefix:'%s',version:'%s',commit:'%s',built:'%s'};\n" \
    "$name" "$prefix" "$ver" "$commit" "$built" > "$dst/env.js"
  echo "  $name -> $dst ($ver, $commit)"
}

echo "Montando $OUT"
copy "$PROD" "$OUT" prod ""
if [ -f "$HML/index.html" ]; then
  copy "$HML" "$OUT/hml" hml "hml_"
else
  echo "  homologação ausente ($HML), publicando só produção"
fi
touch "$OUT/.nojekyll"
