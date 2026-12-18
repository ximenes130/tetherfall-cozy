# Tetherfall Cozy

Cozy game mobile de mineração espacial com upgrades: reboque asteroides com um cabo, limpe um cinturão inteiro no seu ritmo e melhore suas naves na doca. Piratas e meteoros só nos trechos que você escolher enfrentar. Prova de conceito das mecânicas, nascida como cópia do Tetherfall.

- **Produção:** `https://<usuário>.github.io/tetherfall-cozy/` (branch `main`)
- **Homologação:** `https://<usuário>.github.io/tetherfall-cozy/hml/` (branch `develop`)

## Rodar localmente

```bash
python3 -m http.server 8080
# abra http://localhost:8080/
```

## Testes

```bash
npm ci
npx playwright install chromium
npm run check
npm test
```

## Primeira publicação

Com o [GitHub CLI](https://cli.github.com) autenticado (`gh auth login`):

```bash
scripts/setup-github.sh tetherfall-cozy public
```

Esta pasta veio do Tetherfall e o `origin` ainda aponta para lá: o script recusa enviar enquanto o `origin` for de outro repositório. Troque antes com `git remote set-url origin https://github.com/<usuário>/tetherfall-cozy.git` (ou remova o `origin` e deixe o script criar).

O script cria o repositório, envia `main` e `develop`, ativa o GitHub Pages via Actions e libera o deploy das duas branches. No plano gratuito do GitHub, o Pages exige repositório público.

## Estrutura

```
index.html            telas em HTML; carrega o CSS e os scripts em ordem
css/                  estilos
js/                   o jogo, um assunto por arquivo (mapa no CLAUDE.md)
env.js                ambiente (sobrescrito no deploy)
badge.js              selo de ambiente fora de produção
vendor/three.min.js   Three.js r128 (MIT)
tests/                testes Playwright
scripts/              publicação, servidor local, checagem de sintaxe
docs/                 documentação de design e decisões
.github/workflows/    testes e publicação
CLAUDE.md             contexto para o Claude Code
```
