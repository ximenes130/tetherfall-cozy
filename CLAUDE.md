# Tetherfall Cozy: contexto para o Claude Code

Cozy game mobile de mineração espacial com upgrades, em paisagem. O jogador pilota uma nave, reboca asteroides com um cabo até a doca e limpa, no seu ritmo, um cinturão inteiro e contínuo. Rocha vira créditos; gelo, irídio, cristal e sucata vão para o estoque e pagam níveis, naves, Oficina (peças de cada nave por ramo, mais a Doca 7, global) e postos, comprados na doca a qualquer hora. Sem prazo, cota ou fim por falha. Nasceu como cópia do Tetherfall (roguelike por contratos); regras em `docs/cinturao.md`. Este repositório é a **prova de conceito das mecânicas**: o objetivo é testar ideias rápido, medir e decidir o que fica.

Dono do projeto: Luiz. Toda comunicação em **português do Brasil**, prosa enxuta e direta, sem travessão (—) e sem frases de enchimento. Isso vale para textos do jogo, commits, PRs e docs.

## Como rodar

```bash
python3 -m http.server 8080        # ou scripts/serve.sh; abra http://localhost:8080/
npm ci && npx playwright install chromium
npm run check                      # sintaxe do script embutido
npm test                           # Playwright, perfis mobile (844x390) e desktop (1280x720)
CHROME_PATH=/usr/bin/google-chrome npm test   # usa um Chrome já instalado
npm run build:site                 # gera _site/ como o deploy faria
npm run audio                      # gera audio/ (trilha e efeitos em WAV); sem ele, o jogo usa os bipes
npm run audio:verificar            # confere formato, nível e emenda do loop
```

Não há build: o `index.html` carrega os estilos de `css/` e os arquivos de `js/` por `<script>`, em ordem. Abrir o arquivo direto (`file://`) funciona, mas o Three.js local só carrega via servidor; sem ele, o jogo tenta o CDN.

## Ambientes e fluxo

| Branch | Ambiente | Endereço | Prefixo do save |
|---|---|---|---|
| `main` | produção | `https://<usuário>.github.io/tetherfall-cozy/` | `tfc_` |
| `develop` | homologação | `https://<usuário>.github.io/tetherfall-cozy/hml/` | `tfc_hml_` |
| local | dev | `http://localhost:8080/` | `tfc_dev_` |

- O `origin` desta pasta ainda aponta para o repositório do Tetherfall original: **não envie para lá**. Crie o repositório próprio com `scripts/setup-github.sh tetherfall-cozy` (ele recusa um `origin` diferente).
- Trabalhe em `develop` (ou em branches a partir dela). Push em `develop` publica a homologação.
- Produção: PR de `develop` para `main`. Ao publicar uma versão, crie tag `vX.Y.Z` e registre no `CHANGELOG.md`.
- O workflow `.github/workflows/pages.yml` roda sintaxe e testes; se falhar, não publica. A publicação sempre monta as duas branches juntas (`scripts/build-site.sh`).
- `env.js` define `window.TF_ENV` (nome, prefixo do save, versão, commit). O deploy sobrescreve o arquivo. `KP` (`tfc_` mais o prefixo do ambiente) entra nas chaves `tf_meta`, `tf_belt`, `tf_s` e `tf_ads` do `localStorage`; o `tfc_` evita colidir com o save do Tetherfall original no mesmo domínio.
- `badge.js` mostra o selo de ambiente fora de produção, com botão para apagar o save daquele ambiente.
- PWA: `manifest.webmanifest`, `sw.js` (rede primeiro, cache como reserva offline) e `icons/` (fonte em `icons/icone.svg`). O registro e o botão Instalar ficam em `js/telas/tela-cheia.js`; `build-site.sh` copia os arquivos e renomeia o app fora de produção.

## Arquitetura

`index.html` tem só o HTML das telas e carrega 5 arquivos de `css/` e 60 de `js/`, um assunto por arquivo. São **scripts clássicos** (sem `import`): as declarações de topo de todos os arquivos dividem o escopo global, e a ordem dos `<script>` no `index.html` é a ordem de execução. Three.js r128 fica em `vendor/`. Fontes do Google Fonts (Chakra Petch, Pixelify Sans e Fredoka, esta só na abertura).

Onde está cada coisa (ordem de carga):

| Arquivo | Conteúdo |
|---|---|
| `js/nucleo/util.js` | `rnd`, `shRnd`, `fmt`, cores (`rgbOf`, `shc`), `cl01`, `sst` |
| `js/nucleo/persistencia.js` | `KP` e `ldJ`/`svJ`: único acesso ao `localStorage` |
| `js/nucleo/config.js` | `$`, canvas, `C`, `MATS`, flags e parâmetros (`DEF_F`, `DEF_R`, `S`, `FLAGS`, `PARS`) |
| `js/dados/modulos.js` | módulos (`MODS`, `XIC`, `MI`), `SORTE` |
| `js/dados/oficina.js` | Doca 7, o ramo global da Oficina (`OF`, `DOCA`, `ofLv`, `ofOn`, `ofMax`, `ofC`, `ofApply`): radar, detector de anomalias, sonda, seguro, robôs de reparo, raio trator e rota comercial |
| `js/dados/segredos.js` | tipos de segredo (`SEG`): onde aparecem, peso, flag e texto do diário |
| `js/dados/pecas.js` | peças da nave usadas por várias classes (`PEC`: reboque, casco, motor, prospecção), a cópia por classe com níveis e encaixes (`pc`, `pLvs`), evoluções de peça com mais de 3 níveis (`pcs`, `ev`), peças de ponta (`pt`) e o ramo Fluxo (`FLX`) |
| `js/dados/naves.js` | árvore de cada nave (`kit`: Ferramenta própria, Fluxo, Reboque, Casco, Motor, Prospecção e Doca 7), as 6 naves (`SHIPS`) |
| `js/dados/audio.js` | faixas da trilha (`MUS`, biomas `MUSB`, perigo `MUSP`) e efeitos (`SFXL`: ganho, vozes, variação, abaixa a música) |
| `js/nucleo/meta.js` | progresso do jogador `M` (`M0`, créditos, estoque, naves com as peças, níveis da Doca 7) e `saveM` |
| `js/nucleo/economia.js` | moedas (`ORE`), ganho por corpo (`gainOf`), `canPay`/`pay`/`spend`, custos (`lvC`, `unlockC`, `livC`, `nodeC` pelo material da peça), `walletHtml`, `costHtml` |
| `js/render/nave2d.js` | nave em 2D (`SHP`, `drawShip`) |
| `js/jogo/auxiliares.js` | efeitos de módulo (`magR`, `magM`, `nanoCap`), níveis da árvore (`tLv`, `ndLv`, `nMax`) |
| `js/hud/icones.js` | ícones SVG (`svgIc`, `ICIMG`) |
| `js/jogo/geometria.js` | polígonos, corpos (`rockPoly`, `mkBody`), materiais (`matW`, `pickMat`), `crackK`, `value` |
| `js/jogo/estado.js` | `G`, `mode`, `shipP` (atributos sem mexer no jogo), `rebuildShip` (base, nível, peças, Doca 7), `startWorld` (retoma o cinturão), `spawnBox` |
| `js/mundo/cinturao.js` | save do mundo (`BT`, `loadBT`, `saveBT`, `dropBT`), trechos (`regAt`, `mkRegion` com a escada de perigo, `regSync`), descoberta (`regFind`), riqueza (`richD`), progresso (`regPct`, `beltPct`), `nearDock` |
| `js/mundo/blocos.js` | blocos: `chGen` pela semente, `chBox` (contêiner previsto), `chPack`/`chUnpack`, carga e descarga (`stepWorld`), progresso por massa |
| `js/mundo/postos.js` | postos por trecho: `postC`, `buildPost`, viagem rápida (`travelTo`) |
| `js/mundo/encomendas.js` | encomendas entre estações (com um posto em outro trecho): pedidos pela semente (`encGen`), vagas (`encOf`), caixa no cabo (`encTake`), entrega no destino (`encIn`), desistência (`encDrop`), modificadores (`ENX`: urgente, frágil, visada, pesada; emboscada em `stepEnc`), seta e legenda do mapa |
| `js/mundo/comerciante.js` | comerciante itinerante: paradas pelo tempo de voo nos trechos do meio (`mcStop`, `mcSync`), vagas da loja (`mcItems`), negócio (`mcBuy`), boato (`mcTxt`), etapa `stepMc`, desenho (`drawMc`, `mcRadar`) |
| `js/mundo/segredos.js` | segredos por trecho (`sgGen`, `sgOf`), corpos nos blocos (`sgAdd`), gatilhos (`sgHook`, `sgRelease`, `sgBreak`, `sgIn`, `stepSecrets`), carta e diário, desenho (`drawSecrets`, `sgDrawBody`), marcas no minimapa e no radar (`sgMarks`, `sgRadar`) |
| `js/mundo/tracos.js` | traços de trecho (`TRC`, `trOf`, `trAt`): correnteza e tempestade solar (`stepTraits`), névoa e estática (`drawTraits`, `drawTraitHud`) |
| `js/jogo/efeitos.js` | bipe sintetizado (`snd`, reserva dos WAV), vibração, `toast`, partículas |
| `js/jogo/audio.js` | áudio em arquivo (`AUD`): `sfx`, trilha por bioma e perigo (`musWant`, `musSync`), carga sob demanda, `initAudio` |
| `js/jogo/reboque.js` | cabo e doca: `hook`, `release`, `crack`, `crackSplit`, `hurt`, `credit` (com a origem do ganho), `deliver`, `anchor` |
| `js/jogo/coleta.js` | coleta automática comprada: drone courier do nano (`nanoSend`, `stepCour`, `courSync`, `binCap`), drones coletores (`stepCD`), raio trator da doca (`stepTrator`), rota comercial (`rotaTr`, `stepRota`); etapa `stepCollect` |
| `js/jogo/armas.js` | tiro, feixe, pulso, investida, mísseis, `shatter`, Fluxo (`fluxGo`, `fluxTick`) |
| `js/jogo/piratas.js` | tipos (`PT`), ondas (`spawnWave`), `hitPirate`, destroços, `boom` |
| `js/jogo/sorte.js` | efeitos de sorte, contêineres (`openBox`, prêmios em créditos, minérios e Oficina; `upFree`: níveis que dá para ganhar fora da Oficina) |
| `js/jogo/socorro.js` | morte e socorro (grátis por padrão, a carga fica no espaço), reparo |
| `js/jogo/entrada.js` | toque, teclado e mouse (`inp`, `readInput`, mira assistida) |
| `js/jogo/simulacao.js` | `step(dt)` em etapas: `stepShip`, `stepBodies`, `stepContact`, `stepDock`, `stepMc`, `stepCollect`, `stepSecrets`, `stepEnc`, `stepTraits`, `stepShots`, `stepPirates`, `stepEnemyFire`, `stepMeteors`, `stepWorld`; `fx` |
| `js/telas/fluxo.js` | `show`, `setMode`, início (`playGame`, `newBelt`), menu da doca (`openDock`) |
| `js/telas/arvore.js` | Oficina: ramos da nave e Doca 7 (`openTree`, `paintTree`, antes e depois em `ndVals`, compra) |
| `js/telas/config.js` | ajuda e tela de configurações |
| `js/telas/hangar.js` | `openHangar`, `paintHangar`: níveis, naves, troca de nave, pinturas |
| `js/telas/mapa.js` | mapa do cinturão (`openMap`, `paintMap`), construir posto e viajar |
| `js/telas/loja.js` | loja do comerciante (`openMc`, `paintMc`) |
| `js/telas/fim.js` | cinturão completo (`openEnd`), `nextBelt` |
| `js/telas/anuncios.js` | anúncios simulados, telemetria (`T` e `beltTel`), sessão, CSV |
| `js/telas/tela-cheia.js` | rotação, tela cheia |
| `js/render/desenho.js` | estrelas, radar (toque), tela de abertura |
| `js/gen/estaleiro.js` | gerador procedural de naves (`GEN.generate`, `GEN.mkRng`, facções `GEN.FAC`) |
| `js/visual/setor.js` | pinturas (`LIV`), `shipSpec`, `pirSpec`, `mkSector`, briefing do trecho |
| `js/render/rochas.js` | asteroides facetados, doca, nebulosa |
| `js/tres/r3.js` | `R3`: naves 3D renderizadas offscreen e coladas no canvas 2D |
| `js/tres/hangar3d.js` | `HG3`: plataforma, cidade e outdoors do Hangar |
| `js/tres/estacao.js` | Doca 7 em 3D (`stationBuild`, `drawHangarSt`), prévia da árvore |
| `js/render/meteoros.js` | fogo dos meteoros |
| `js/hud/cartao.js` | `hudCard`, arcos de casco e combustível |
| `js/hud/avisos.js` | `feedP`, `band`, `btnNo` |
| `js/hud/tutorial.js` | dicas de controle, `dockBtn` |
| `js/cenario/biomas.js` | biomas (`BIO`), `mkVis`, luz do setor (`SL`) |
| `js/cenario/ceu.js` | ruído e céu |
| `js/cenario/astros.js` | astros (`mkAP`, `astroPaint`, `astroSet`) |
| `js/cenario/estruturas.js` | estruturas distantes, fundo em cache (`scBG`) |
| `js/cenario/cena.js` | `drawBG`, `drawScene` (paralaxe por trecho), eventos e partículas de ambiente, cartões-postais |
| `js/render/render.js` | `render()` em camadas: `drawField`, `drawSecrets`, `drawMc`, `drawBodies`, `drawTether`, `drawHostiles`, `drawPlayer`, `drawEffects`, `drawTraits`, `drawHudTop`, `drawMinimap`, `drawTraitHud`, `drawTouch`, `syncHud` |
| `js/main.js` | layout, `resize`, laço `frame` (temporizadores em `tickTimers`), `window.TF`, chamada dos `init*()`, início |

CSS, carregado nesta ordem: `css/base.css` (elementos e botões genéricos), `css/hud.css` (controles de toque, doca, toast, briefing), `css/telas.css` (início, ajuda, doca, loja do comerciante, Oficina, mapa, anúncios, configurações, carteira e custos, animações de sorte), `css/hangar.css` (hangar, pinturas), `css/arvore.css` (Oficina e árvore de módulos, contêiner).

Detalhes em `docs/arquitetura.md`. Regras de jogo em `docs/cinturao.md` e `docs/identidade-visual.md`.

## Convenções

- **Código compacto**, no estilo do arquivo: funções em uma ou poucas linhas, nomes curtos. Mantenha o estilo existente ao editar.
- **Toda opção nova vira configuração**: booleanos em `FLAGS` (com padrão em `DEF_F`) e números em `PARS` (padrão em `DEF_R`). Mecânicas experimentais devem poder ser desligadas.
- **Determinismo**: o que depende do cinturão, do trecho ou do bloco sai da semente (`GEN.mkRng(seed+'|sufixo')`). Use um sufixo novo para cada fluxo de sorteio, para não alterar sorteios existentes.
- **Desempenho**: tudo que é estático é gerado uma vez (por trecho ou por tamanho de tela) e guardado em cache no objeto do trecho (`sec._bg`, `sec._hg` etc.); só o trecho atual e o anterior guardam cache (`regTrim`). No quadro, só cópias de imagem.
- **Cores reservadas**: ciano (gelo), lavanda (irídio), magenta (cristal), laranja (sucata) e amarelo (caixa) identificam minérios. Decoração não usa essas cores nas rochas.
- **Cabeçalho**: todo arquivo de `js/` começa com uma linha de propósito e `// Expõe:` com os nomes que ele declara no topo (continuação em `//   `). Ao criar, renomear ou remover um nome global, atualize a lista; `npm run check` recusa cabeçalho desatualizado.
- **Funções longas em etapas**: `step()` e `render()` só chamam etapas nomeadas. Lógica nova entra na etapa do assunto; se não couber em nenhuma, crie outra e chame na ordem certa.
- **Tabelas de dados** (`FLAGS`, `PARS`, `MODS`, `CL`, `BIO` etc.) têm um item por linha. Lógica continua compacta.
- **Um assunto por arquivo.** Código novo vai no arquivo do assunto (tabela acima). Arquivo novo exige um `<script src>` no `index.html` na posição certa da ordem de carga; `npm run check` acusa arquivo esquecido e nome global repetido entre arquivos.
- **Ouvintes de eventos** ficam numa função `init*()` no arquivo da tela (`initHangar`, `initConfig` etc.), chamada por `main.js`. Durante a carga, só declarações e preparo de dados.
- **CSS**: regra nova vai no arquivo do assunto. Uma regra que sobrescreve outra (mesma especificidade) tem de ficar no mesmo arquivo, depois, ou num arquivo carregado depois; vale também para blocos `@media`.
- **Ordem de carga**: um arquivo só pode usar, **durante a carga**, o que arquivos anteriores já declararam. Dentro de funções chamadas depois, qualquer nome global serve. Ao mover código entre arquivos, mover para mais cedo é seguro; para mais tarde, confira se algo o usa na carga.
- **Mudanças grandes**: edite por substituição exata de trechos únicos e confira a contagem de ocorrências. Depois rode `npm run check` e os testes.
- **Ganchos de teste**: exponha em `window.TF` o que os testes precisarem.
- Textos do jogo em português, sem travessão.
- **Som**: efeito novo é `sfx('id')||snd(...)`, com receita em `scripts/audio/efeitos.mjs` e linha em `SFXL`. A pasta `audio/` é gerada (`npm run audio`) e fica fora do git; regras em `docs/audio.md`.

## Armadilhas conhecidas

- Declarações `const`/`let` não existem antes de serem executadas, e uma `function` de um arquivo posterior ainda não existe durante a carga de um anterior: não chame, durante a carga, nada declarado mais adiante.
- Nomes globais como `top`, `name`, `status`, `location` colidem com `window`; `npm run check` recusa.
- Substituições com "substituir tudo" já corromperam definições de função (ex.: `drawRadar`). Prefira trechos únicos.
- CSS `position:relative` em `#bBrake,#bHook,#bDock` quebra o layout dos botões de toque.
- Animações de "negado" usam a propriedade `translate:` para não sobrescrever `transform`.
- Ao iterar filhos de um objeto Three.js enquanto adiciona outros, use `.slice()` (já causou laço infinito).
- No WebGL por software (testes), o 3D custa bastante; os números de quadros são relativos.
- Contagem de piratas ativos da onda exclui o cobrador (`!q.toll`).
- Mexer na sequência de sorteios de `mkVis` muda bioma, astro e luz de setores existentes. Do mesmo jeito, mexer em `chGen`, `rockPoly(r,R,g)` ou `pickMat(big,d,R)` muda os blocos de cinturões salvos (blocos intactos são gerados de novo).
- Na geração de bloco, use só o sorteio da semente: nada de `Math.random` nem de `G.luck`. Ela só olha a doca inicial (`BT.docks[0]`), para posto novo não mudar blocos.
- `G.bodies` só tem os blocos carregados (raio 1 a 2 em volta da nave). `C.dock` muda para o posto mais próximo: não guarde referência a ele.
- O `check` lê nomes depois de vírgula numa linha `const` como globais: numa arrow de topo com `const a=..,b=..` dentro, use `function`.

## Documentos

- `docs/arquitetura.md`: módulos e fluxo de dados.
- `docs/cinturao.md`: mundo, blocos, trechos, economia, Oficina, postos, exploração, perigo e telemetria.
- `docs/segredos.md`: segredos (recompensas e armadilhas), traços de trecho e ferramentas de descoberta.
- `docs/identidade-visual.md`: 3D, naves, pinturas, hangar, biomas e astros.
- `docs/audio.md`: trilha lo-fi, efeitos, gerador procedural e comportamento da música no jogo.
- `docs/decisoes.md`: decisões tomadas e o motivo.
- `docs/backlog.md`: pendências e próximas ideias.
