# Changelog

Formato: versões em `main` com tag `vX.Y.Z`. Datas no fuso de Brasília.

## Não publicado

### Coleta

Melhorias para coletar mais recursos, todas compradas na Oficina ou na árvore; sem a compra, nada muda. Regras em `docs/cinturao.md`.

- **Mais carga por viagem:** Oficina ganha Porão ampliado, Guincho pesado e Gancho da frota; a Mula ganha Porão de rebocador e o Cargueiro, Porão expandido.
- **Viagens mais curtas:** Estabilizador de carga na Oficina e Lastro inteligente na Mula (o peso da carga atrapalha menos a aceleração); Cápsula do nano manda o compartimento cheio à doca, com perda.
- **Coleta automática:** Drone coletor (Oficina e Cargueiro) busca peças pequenas soltas; Raio trator da doca puxa e entrega peças quebradas perto dela; Rota comercial põe um drone cargueiro por trecho, em sequência a partir da doca, que recolhe as peças soltas deixadas lá e envia à doca, com o jogo aberto. O mapa mostra a rota.
- **Raio trator:** puxa 2, 4 ou 6 peças por vez conforme o nível, as mais próximas primeiro; a peça vai direto à doca em vez de orbitar; feixe de laser animado liga a doca a cada peça puxada. Peça máxima sobe para 35/55/80 t; pega também a carga solta em movimento perto da doca (antes ela saía do alcance) e avisa quando a peça é pesada demais. Parâmetro novo de velocidade da peça puxada.
- **Configurações:** grupo "Coleta" com uma flag por mecânica e parâmetros da cápsula e da rota. Trocar uma flag remonta a nave na hora.
- **Telemetria:** ganho por origem (cabo, arremesso, nano, cápsula, trator, rota, anúncio) com valor por hora, e toneladas da rota por trecho, no painel e no CSV.
- **Testes:** `coleta.spec.js` novo, incluindo que nada muda sem a compra.

### Tetherfall Cozy

O projeto virou um cozy game de upgrades, separado do Tetherfall original (save `tfc_`, nome próprio). Regras em `docs/cinturao.md`.

- **Sem contratos:** saem o quadro, a cota, o prazo de 6 minutos, as notas, a loja da doca, as evoluções e os anúncios que dependiam deles. O jogo não acaba por falha.
- **Economia persistente:** rocha vira créditos; gelo, irídio, cristal e sucata vão para o estoque e pagam níveis, naves, árvore, pinturas, Oficina e postos.
- **Doca:** ancorar abre o menu com reparo, Hangar, Oficina, mapa e partir. Trocar de nave não mexe no cinturão.
- **Oficina:** 9 melhorias globais com níveis (tanque, blindagem, turbo, seguro, nano, escudo, sonda, radar, drone).
- **Cinturão contínuo:** 40 × 4 blocos gerados pela semente, em 8 trechos com cenário, nome, perigo, meteoros e riqueza. Blocos voltam do save como foram deixados; o jogo retoma de onde a nave parou.
- **Mapa:** progresso por bloco, perigo e meteoros de cada trecho, construção de postos e viagem rápida entre eles.
- **Perigo opcional:** piratas só em trechos marcados e mais ricos; meteoros conforme o trecho; trincas mais brandas (−10%, a peça se parte na 4ª em fragmentos); socorro grátis com a carga ficando no espaço.
- **Fim:** cinturão 100% abre a tela final; um cinturão novo mantém naves, Oficina, créditos e estoque.
- **Telemetria:** tempo por trecho, ganho por hora e gasto por categoria, no painel e no CSV.
- **Testes:** `economia.spec.js` e `mundo.spec.js` novos; `contracts.spec.js` removido.

### Modularização

- **Código dividido em arquivos:** `index.html` ficou só com as telas; CSS em `css/` e o script em `js/`, um assunto por arquivo, carregados em ordem. Sem mudança de comportamento.
- **Fronteiras:** utilitários em `js/nucleo/util.js`; todo acesso ao `localStorage` em `js/nucleo/persistencia.js`; ouvintes de eventos em funções `init*()` chamadas por `main.js`; CSS dividido em `base`, `hud`, `telas`, `hangar` e `arvore`, com estilo computado idêntico ao original em todas as telas.
- **Legibilidade:** cada arquivo abre com propósito e `Expõe:` (conferido pelo `npm run check`); `step()`, `render()` e `frame()` divididos em etapas nomeadas, com estado e pixels idênticos aos anteriores numa partida determinística; `FLAGS`, `PARS`, `FAV`, `QT` e `PT` com um item por linha.
- **Checagens:** `npm run check` acusa arquivo de `js/` não carregado e nome global repetido entre arquivos. Teste novo confere que todos os arquivos locais carregam.
- **Deploy:** copia `css/` e `js/` e acrescenta `?v=<commit>` aos endereços, contra cache misturado.

## v0.1.0 · 2026-12-03

Primeira versão no repositório, exportada do protótipo.

- **Mecânicas base:** reboque por cabo, doca, cota de contrato em 6 minutos, zonas de risco, ondas de piratas, chefe Couraçado, Fluxo, sorte, módulos e árvore por nave, loja da doca, anúncios simulados e telemetria em CSV.
- **Naves:** Pardal, Mula, Vespa, Aríete, Broca e Cargueiro, com cascos 3D gerados por semente e pinturas de facção liberadas por reputação.
- **Hangar 3D:** plataforma, cidade, outdoors e prévia 3D na árvore de módulos.
- **Contratos:** quadro com 3 ofertas, 13 cláusulas de risco, 4 condições favoráveis, pontos de risco (PR), níveis I a V, recordes por nave.
- **Porte da encomenda:** Pequena, Padrão, Grande e Lote gigante, com cota de referência configurável.
- **Cobrador do pedágio:** Couraçado de guarda na zona 3, com combate por proximidade e recuperação de vida.
- **Cenário procedural:** 7 biomas, céu, astro principal com variação de paleta, superfície, anéis, fase e luas, estruturas distantes, partículas e eventos de ambiente, luz por setor, cartões-postais no quadro.
- **HUD:** cartão enxuto, notificações sem obstruir a tela, botão de ancorar redesenhado.
- **Repositório:** ambientes de produção e homologação no GitHub Pages, saves separados por ambiente, Three.js local, testes Playwright.
