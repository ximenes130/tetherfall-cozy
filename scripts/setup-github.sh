#!/usr/bin/env bash
# Cria o repositório no GitHub, envia main e develop e ativa o GitHub Pages via Actions.
# Requer o GitHub CLI autenticado (gh auth login).
# Uso: scripts/setup-github.sh [nome] [public|private]
set -euo pipefail
NAME=${1:-tetherfall-cozy}
VIS=${2:-public}

command -v gh >/dev/null || { echo "Instale o GitHub CLI: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Faça login antes: gh auth login"; exit 1; }
cd "$(git rev-parse --show-toplevel)"

OWNER=$(gh api user -q .login)
REPO="$OWNER/$NAME"
[ "$VIS" = "private" ] && echo "Aviso: no plano gratuito, o GitHub Pages só funciona em repositório público."

if gh repo view "$REPO" >/dev/null 2>&1; then
  echo "Repositório $REPO já existe, reaproveitando."
else
  gh repo create "$REPO" --"$VIS" --description "Tetherfall Cozy: prova de conceito das mecânicas"
fi
URL="https://github.com/$REPO.git"
if CUR=$(git remote get-url origin 2>/dev/null); then
  # Esta pasta nasceu como cópia do Tetherfall: nunca enviar para o repositório de outro projeto.
  [ "$CUR" = "$URL" ] || { echo "O origin aponta para $CUR, não para $URL. Confira e troque com: git remote set-url origin $URL"; exit 1; }
else
  git remote add origin "$URL"
fi

echo "Enviando main"
git push -u origin main

echo "Ativando o GitHub Pages com build via Actions"
gh api -X POST "repos/$REPO/pages" -f build_type=workflow >/dev/null 2>&1 \
  || gh api -X PUT "repos/$REPO/pages" -f build_type=workflow >/dev/null
gh api -X PATCH "repos/$REPO" -f default_branch=main >/dev/null

echo "Liberando deploy a partir de main e develop no ambiente github-pages"
gh api -X PUT "repos/$REPO/environments/github-pages" --input - >/dev/null <<'JSON'
{"deployment_branch_policy":{"protected_branches":false,"custom_branch_policies":true}}
JSON
for b in main develop; do
  gh api -X POST "repos/$REPO/environments/github-pages/deployment-branch-policies" -f name="$b" >/dev/null 2>&1 || true
done

echo "Enviando develop"
git push -u origin develop
git push origin --tags

echo "Disparando a publicação"
sleep 3
gh workflow run pages.yml --ref main >/dev/null 2>&1 || true

cat <<EOF

Pronto. Acompanhe em: https://github.com/$REPO/actions
Produção:    https://$OWNER.github.io/$NAME/
Homologação: https://$OWNER.github.io/$NAME/hml/
EOF
