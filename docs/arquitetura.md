# Arquitetura

## Visão geral

- `index.html` tem as telas em HTML (início, doca, Hangar, Oficina, mapa, configurações, briefing), carrega os estilos de `css/` e os scripts de `js/`.
- Canvas 2D em tela cheia para o jogo. Three.js (r128, `vendor/`) é usado offscreen: naves e Doca 7 são renderizadas em WebGL e coladas no canvas 2D. O Hangar tem um segundo renderizador (`HG3`).
- Sem dependências de runtime além do Three.js e das fontes. Sem build.

## Arquivos e ordem de carga

Os arquivos de `js/` são scripts clássicos, sem `import`/`export`. As declarações de topo dividem o escopo global, então qualquer função enxerga os nomes dos outros arquivos quando é chamada. A ordem dos `<script>` no `index.html` é a ordem de execução, e ela só importa para o código que roda **durante a carga** (tabelas, ouvintes de eventos, `main.js`).

Camadas, na ordem de carga:

| Pasta | Papel |
|---|---|
| `nucleo/`, `dados/` | configuração, tabelas (módulos, peças, naves, Doca 7), progresso e economia |
| `jogo/` | estado do jogo, física, cabo, coleta automática (drones coletores, raio trator, drone courier, rota comercial), armas, piratas, entrada, áudio, `step` |
| `mundo/` | cinturão contínuo: save do mundo, trechos, blocos e postos |
| `telas/` | telas em HTML: fluxo e doca, Oficina (peças da nave e Doca 7), configurações, Hangar, mapa, fim, anúncios |
| `render/`, `hud/` | desenho no canvas 2D e HUD |
| `gen/`, `visual/`, `tres/` | gerador de naves, setor, Three.js (naves, hangar, estação) |
| `cenario/` | biomas, céu, astros, estruturas, ambiente |
| `main.js` | laço `frame`, `window.TF` e início do jogo |

Ouvintes de eventos ficam em funções `init*()` de cada tela, chamadas por `main.js`; durante a carga só rodam declarações e preparo de dados. Todo acesso ao `localStorage` passa por `ldJ`/`svJ` (`js/nucleo/persistencia.js`).

Cada arquivo de `js/` abre com uma linha de propósito e `// Expõe:` com seus nomes de topo, conferida pelo `npm run check`. `step()` e `render()` são sequências de etapas nomeadas (`stepShip`, `drawField` etc.), cada uma recebendo só o que usa.

O mapa arquivo por arquivo está no `CLAUDE.md`. `npm run check` confere a sintaxe de cada arquivo, acusa arquivo de `js/` que o `index.html` não carrega e nome global declarado em dois arquivos (`scripts/check-globals.mjs`).

O áudio (`audio/`, WAV) é gerado por `scripts/gerar-audio.mjs` e não vai para o git; o workflow gera antes dos testes e do deploy. `js/jogo/audio.js` baixa sob demanda, e `musSync` roda a cada quadro no `frame`. Detalhes em `docs/audio.md`.

No deploy, `scripts/build-site.sh` acrescenta `?v=<commit>` aos endereços de `js/` e `css/`, para o cache do GitHub Pages não misturar arquivos de versões diferentes.

## Estado

| Objeto | O que guarda | Persistência |
|---|---|---|
| `S` | configurações: `S.f` (flags), `S.r` (parâmetros) | `localStorage[KP+'tf_s']` |
| `M` | progresso do jogador: créditos (`cr`), estoque (`inv`: gelo, irídio, cristal, sucata), naves (`M.s[id]`: nível, peças instaladas em `tree`, semente, pintura), nave escolhida (`sel`), níveis da Doca 7 (`up`), pinturas; versão `v:4` (save de versão anterior é descartado) | `localStorage[KP+'tf_meta']` |
| `BT` | o cinturão: semente, tamanho, blocos mexidos, progresso, massa inicial, postos, encomendas por estação (`enc`) e fretes aceitos (`encA`, `encI`), comerciante (`mc`: parada, trecho, ponto, vagas, vendidas, vista), trechos descobertos (`dsc`), segredos (`sg` estado, `sgC` cartas, `sgM` diários completos), nave (posição, combustível, casco e compartimento dos nanorrobôs) e telemetria (`st`: tempo por trecho, ganho total e por origem `o`, toneladas da rota comercial `rt`, gasto por categoria, segredos achados `sg`) | `localStorage[KP+'tf_belt']` |
| `T` | telemetria de anúncios (exportável em CSV, junto com a do cinturão) | `localStorage[KP+'tf_ads']` |
| `G` | jogo em andamento: nave, corpos carregados, piratas, cabo, viagem atual, trecho da câmera (`G.sec`) | só memória (recriado de `M` e `BT`) |
| `C` | constantes; `C.WW`/`C.WH` recebem o tamanho do cinturão e `C.dock` aponta para o posto mais próximo | |

`KP` é `tfc_` mais o prefixo do ambiente, para o save não colidir com o Tetherfall original no mesmo domínio. `G.credits` é um atalho para `M.cr`.

## Ciclo do jogo

1. Início: "Começar" ou "Continuar" chama `startWorld()`, que lê `BT` (ou cria um cinturão), monta a nave com `rebuildShip()` e põe a nave onde ela parou.
2. Loop: `step(dt)` simula (nave, corpos, contato, doca, coleta automática em `stepCollect`, tiros, piratas, meteoros) e termina em `stepWorld`, que carrega e descarrega blocos, atualiza progresso, posto mais próximo e trecho. `render()` desenha.
3. Ancorar (`anchor`): entrega, reabastece, grava `M` e `BT`, abre a doca (ou o contêiner).
4. Doca: Hangar (níveis, naves, pinturas e Oficina da nave escolhida), Oficina (nave em uso, aba Ferramenta), mapa (postos e viagem rápida) e partir. Cada compra chama `rebuildShip()` se mexe na nave em uso.
5. Cinturão 100%: tela final; "Novo cinturão" apaga só `BT`.

## Configurações

- `FLAGS`: lista `[chave, rótulo, grupo]`; padrões em `DEF_F`. Grupos com título em `FGH`.
- `PARS`: lista `[chave, rótulo, mín, máx, passo, flag, grupo]`; padrões em `DEF_R`.
- A tela de configurações é gerada a partir dessas listas.

## Procedural

- `GEN.mkRng(semente)`: gerador determinístico (xmur3 + mulberry32). Funções: `r()`, `r.f(a,b)`, `r.i(a,b)`, `r.p(lista)`, `r.c(prob)`.
- `mkSector(seed)`: nome, facção pirata, paleta de rocha e `vis` (cenário). Determinístico. No jogo, um por trecho.
- Cinturão: cada bloco sai de `GEN.mkRng(semente+'|ch'+cx+','+cy)` (`chGen`); cada trecho usa `mkSector(semente+'|rg'+i)`. Regras em `docs/cinturao.md`.

## Ganchos de teste (`window.TF`)

Getters para `G`, `M`, `S`, `BT`, `SL`, `mode`; constantes `C` e `BS`; funções de mundo (`chGen`, `chK`, `stepWorld`, `regAt`, `nearDock`, `saveBT`, `buildPost`, `travelTo`), de economia (`gainOf`, `canPay`, `pay`, `lvC`, `nodeC`, `ofC`, `postC`), de telas (`openDock`, `openHangar`, `openTree`, `openMap`, `openEnd`, `playGame`, `newBelt`) de jogo (`anchor`, `deliver`, `hook`, `crack`, `shatter`, `spawnWave`) e de áudio (`AUD`, `sfx`, `musWant`, `musSync`, `MUS`, `SFXL`). Use nos testes e na depuração pelo console.

## Ambientes

`env.js` define `window.TF_ENV = {name, prefix, version, commit}` antes do jogo. `KP` (prefixo) separa os saves de produção, homologação e dev no mesmo domínio. `badge.js` mostra o selo fora de produção.
