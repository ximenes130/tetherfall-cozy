# Changelog

Formato: versões em `main` com tag `vX.Y.Z`. Datas no fuso de Brasília.

## Não publicado

### Encomendas entre estações

Regras em `docs/cinturao.md`, "Encomendas".

- A encomenda virou **frete de uma estação para outra**: carregar paga o minério do estoque e põe uma caixa no cabo; a entrega no posto de destino paga os créditos. O pedido na mesma doca saiu.
- Abre só com **um posto em outro trecho**. Paga mais pela distância (+25% por trecho).
- A caixa trinca (paga menos) mas não se parte. Não vai na viagem rápida. **Desistir** devolve o minério.
- Seta na borda até o destino, caixa verde no minimapa e no radar, fretes a entregar no mapa.
- **Modificadores:** parte dos pedidos sai **urgente** (bônus que cai com o tempo de voo), **frágil** (trinca custa mais), **visada** (emboscada pirata no caminho) ou **pesada** (caixa maior no cabo), com frete maior.
- **Configuração:** parâmetro novo `encD`; flag `enc` com o texto novo. Modificadores: flags `encUrg`, `encFra`, `encVis`, `encPes`; parâmetros `encXP`, `encUB`, `encUT`, `encFB`, `encFL`, `encVB`, `encPB`, `encPM`.
- **Testes:** encomendas em `tests/economia.spec.js`.

### Comerciante itinerante

Regras em `docs/cinturao.md`, "Comerciante".

- Uma nave comerciante mora nos **trechos 3 a 6** e salta de trecho a cada 8 min de voo, sorteado pela semente; não se move com o jogo fechado nem no menu.
- **Loja de 5 ofertas** por parada: vende minério, compra minério do estoque, peça com 25% de desconto, carta de segredos e contêiner selado (abre na hora).
- **Boato no mapa do cinturão** diz o trecho; depois de visto, o comerciante aparece como ponto no mapa, no minimapa, no radar e na seta da borda. Botão **NEGOCIAR** no raio dele; piratas fogem por perto.
- **Configuração:** flag `mc`; parâmetros `mcT`, `mcLo`, `mcHi`, `mcN`, `mcV`, `mcC`, `mcD`, `mcR`. Telemetria na origem e no gasto `comerciante`.
- **Som:** efeito `comerciante`.
- **Testes:** `tests/comerciante.spec.js`.

### Drone courier no lugar da cápsula do nano

- A Cápsula do nano virou **Drone courier**: um drone leva a carga dos nanorrobôs até a doca, sem perda, e volta. Parte com o compartimento cheio ou quando já tem carga para encher o drone. Cada nível voa mais rápido e carrega mais.
- **Enxame-rainha** dá um segundo drone courier.
- O drone aparece no minimapa; carga em voo vai no save e é creditada ao retomar.
- **Configuração:** parâmetros `courV`, `courVN`, `courCap` e `courCapN` no lugar de `capsLoss` e `capsCd`.

### Exploração, fase 4: ferramentas de descoberta e segundo lote de segredos

Regras em `docs/segredos.md`.

- **Detector de anomalias** (Doca 7, depois da Rede de radar): o minimapa e o radar marcam segredos por perto; no nível 2, armadilhas em vermelho e o eco fantasma desmascarado.
- **Varredura longa nível 3** (Vespa): o mapa mostra os segredos dos trechos já descobertos.
- **Seis segredos novos**, de um sorteio próprio que não muda os da fase 2: cometa (gelo), colosso (irídio), eco fantasma (contêiner no radar que não existe), campo minado, nuvem corrosiva (tira casco, contêiner no centro) e parasita (combustível em dobro até a doca).
- Rocha de segredo partida por trincas solta o prêmio do segredo.
- **Configuração:** flags `sgEco`, `sgCometa`, `sgMinas`, `sgColosso`, `sgNuvem`, `sgParasita`; parâmetro `sgN2`.
- **Testes:** `tests/segredos.spec.js`.

### Exploração, fase 3: traços de trecho

Todo trecho do 3 em diante ganha um traço, mais forte quanto mais longe. Regras em `docs/segredos.md`.

- **Correnteza:** empurra a nave numa direção, longe das docas.
- **Tempestade solar:** em pulsos, o minimapa e o radar saem do ar e as setas de pirata somem.
- **Nebulosa espessa:** a visão encurta em volta da nave.
- O traço aparece no mapa, no briefing e embaixo do minimapa.
- **Configuração:** flags `tracos`, `trCorr`, `trSol`, `trNeb`; parâmetro `trK`.
- **Testes:** `tests/tracos.spec.js`.

### Exploração, fase 2: segredos

Oito segredos espalhados pelo cinturão, mais numerosos nos trechos distantes, cada um com um sinal antes do gatilho. Regras em `docs/segredos.md`.

- **Recompensas:** geodo (núcleo de cristal), constelação de boias (acender as quatro abre um contêiner), nave abandonada (sucata, créditos e uma carta), fonte termal (reabastece no espaço).
- **Armadilhas:** contêiner falso (vira mina ao enganchar; solto a tempo, desarma e rende sucata), rocha instável (explode no cabo; quebrada no lugar, solta irídio), sinal de socorro falso (emboscada que paga em dobro), fenda (leva a um bloco não visitado, e parte da carga pode ficar). Nenhuma mexe no estoque, nos créditos ou nas peças.
- **Carta:** mostra no mapa os segredos de outro trecho. Vem da nave abandonada e, às vezes, de contêiner.
- **Diário:** o mapa mostra "segredos N de M" por trecho descoberto; achar todos paga um prêmio e põe o selo ★.
- **Configuração:** flag `segredos`, uma por tipo, parâmetro `sgN`. Sons `segredo`, `armadilha` e `isca`. Telemetria: origem `segredo`, achados por tipo em `BT.st.sg`.
- **Testes:** `tests/segredos.spec.js`.

### Exploração, fase 1: escada de perigo e prêmio pela distância

Ir longe fica mais difícil e paga mais. Regras em `docs/cinturao.md`; motivos em `docs/decisoes.md`.

- **Escada de perigo:** o perigo de cada trecho (piratas + meteoros, 0 a 4) cresce com a distância e nunca cai; o sorteio só escolhe se o perigo vem de piratas ou de meteoros. Riqueza e chance de contêiner seguem o perigo. Piratas ganham 8% de vida e dano por trecho.
- **Frete de fronteira:** entregar num posto do trecho N rende +6% × (N − 1) (trecho 8: +42%), creditado na origem `fronteira`.
- **Contêiner de fronteira:** o contêiner lembra o trecho onde foi enganchado; cada trecho soma 1,5 ponto na chance de 5 prêmios e 3 na de 3.
- **Descoberta:** a primeira entrada em cada trecho mostra "TRECHO N DESCOBERTO" e paga créditos, gelo, irídio e, do trecho 5 em diante, cristal (origem `descoberta`).
- **Névoa no mapa:** trecho não explorado aparece como "???", só com o nível de perigo (e a riqueza, com a Varredura longa da Vespa). Mapa e briefing mostram "perigo N de 4" e quanto o posto do trecho paga a mais.
- **Configuração:** flags `escada`, `fronteira`, `nevoa`; parâmetros `dzMax`, `dzK`, `frK`, `boxFr`, `dsc`.
- **Save:** a escada vale em cinturão novo (`BT.dz`); o cinturão salvo segue com o sorteio antigo. Trechos já visitados contam como descobertos.
- **Testes:** `tests/exploracao.spec.js`.

### Robôs de reparo

- **Doca 7:** melhoria nova, Robôs de reparo (3 níveis, créditos e sucata). Ao ancorar em doca ou posto, consertam de graça 40% e 80% do casco que falta; no nível 3, tudo.
- **Reparo pago mais barato:** 1,5 cr por ponto de casco (era 3). Ajustes salvos com o valor antigo passam para o novo.
- **Configuração:** flag `robos`, parâmetro `robo`. Telemetria: `G.stats.robo`.
- **Testes:** `tests/economia.spec.js` (conserto grátis nos níveis 1 e 3).

### Encomendas da doca

Gelo, irídio e cristal passam a render créditos. Regras em `docs/cinturao.md`; motivos em `docs/decisoes.md`.

- **Pedidos por doca e posto:** 3 vagas, cada uma com um pedido de minério do estoque (ex.: "40 t gelo → 180 cr"), sorteado pela semente. Cristal só a partir do trecho 2; pedidos maiores mais adiante.
- **Sem prazo:** entregar paga créditos na hora (prêmio `encK` ×1,5 sobre o preço do minério). A vaga reabre com outro pedido depois de `encCd` s de voo (180).
- **Configuração:** flag `enc`, parâmetros `encK`, `encCd` e `encN`. Telemetria: origem `encomenda` no ganho e categoria `encomenda` no gasto. O ganho não entra na viagem nem no anúncio de dobrar a viagem.
- **Testes:** `tests/economia.spec.js` (entrega paga e fecha a vaga; sem estoque, nada muda).

### Oficina mais funda

Ramos com mais passos e uma meta no fim de cada um. Regras em `docs/cinturao.md`; motivos em `docs/decisoes.md`.

- **Evoluções:** peça com mais de 3 níveis vira uma cadeia com nomes próprios (Blindagem → Couraça de irídio → Casco de fortaleza, Porão ampliado → Porão de cargueiro, Turbo → Turbina de plasma...). Mesmo efeito, custo e encaixes de antes.
- **Peças de ponta:** uma no fim de cada ramo de toda nave, com selo ★, nave no nível 9 ou 10, em cristal: Cabo de nanotubo, Casco de ressonância, Motor de fusão, Enxame-rainha e uma de Ferramenta por nave (Canhão gêmeo, Arpão de garra dupla, Enxame de mísseis, Lança de fusão, Pulso de maré, Proa de nêutron). Flag `ponta`. Não saem como prêmio de contêiner.
- **Save:** sem mudar a versão; níveis a mais de uma peça passam para a evolução seguinte (`evFix`).
- **Testes:** `tests/oficina.spec.js` (cadeias, peças de ponta, ajuste do save e bônus da entrega intacta).

### Oficina pelo lugar da peça

A Oficina se organiza pela parte da nave onde a peça vai. Regras em `docs/cinturao.md`; motivos em `docs/decisoes.md`.

- **Seis abas em toda nave:** Ferramenta (nariz), Reboque (popa), Casco (laterais), Motor (bocais), Prospecção (dorso) e Doca 7 (global, fora da nave). Cada etiqueta do blueprint fica presa à parte certa.
- **Peças por nave:** blindagem, escudo, drone de escolta, tanque, turbo, porão, guincho, gancho, estabilizador, compartimento nano, drone coletor e cápsula deixam de ser globais. Cada classe tem suas peças e níveis.
- **Doca 7:** Rede de radar, Sonda de levantamento, Seguro de carga, Raio trator e Rota comercial valem para todas as naves.
- **Nomes e textos:** a arma vira ferramenta de mineração (Gatilho leve, Projétil de tungstênio, Carga de demolição, Anel gravitacional...), Trevo vira Espectrômetro, Olho clínico vira Leitor de fendas, Contrato de caça vira Licença de patrulha. Cada peça diz o efeito na rocha e no pirata e ganha uma linha de catálogo.
- **Antes e depois:** o detalhe mostra o valor de hoje e o do próximo nível (ex.: "Capacidade 150 t → 180 t") e em que nível da nave o próximo encaixe abre.
- **Custo pelo material:** irídio para metal, gelo para fluido e propulsão, cristal para óptica e eletrônica, sucata para drones. Parâmetro `matK`.
- **Vespa:** escudo até 5, Regenerador de escudo novo (parâmetro `shRegen`), tanque 5, turbo 6 e Varredura longa (flag `varre`): o mapa mostra a riqueza dos trechos e, no nível 2, os blocos com contêiner fechado.
- **Contêiner:** o prêmio de Oficina dá um nível da Doca 7 ou de uma peça que a nave em uso já pode instalar.
- **Save:** versão 4; o save anterior é descartado.
- **Testes:** gancho `TF.instala`; testes novos de ramos por nave, Doca 7 global, custo por material e Varredura longa.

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
