# Cinturão

Regras do jogo depois da virada para cozy game de upgrades. Uma partida só: o jogador limpa um cinturão inteiro, no ritmo dele, e melhora as naves na doca a qualquer hora. Não há prazo, cota, nota nem fim de partida por falha.

## Mundo

- O cinturão é uma faixa de **40 × 4 blocos** de 1.600 de lado (64.000 × 6.400). O tamanho vem de `beltW`, `beltH` e `regW` em `PARS`, lido só ao criar o cinturão e guardado no save (`BT.nx`, `BT.ny`, `BT.rw`).
- **Bloco** (`js/mundo/blocos.js`): unidade de geração, carga e save. Cerca de 23 asteroides (`chN`), mais em trecho rico. Contêiner com chance `boxP` por bloco, maior em trecho com perigo.
- **Trecho** (`js/mundo/cinturao.js`): 5 blocos de comprimento, 8 no total. Cada um tem um setor visual (`mkSector`: bioma, céu, astro, facção), nome sem repetição, o perigo `dz` (0 a 4) e três notas de 0 a 2: `per` (piratas), `met` (meteoros) e `rich` (riqueza). O primeiro trecho é sempre calmo. Ver "Exploração".
- A Doca 7 fica no começo do cinturão, no meio da faixa. É a única que abre clareira na geração.

## Geração e save

- Bloco sai de `GEN.mkRng(semente+'|ch'+cx+','+cy)`; contêiner, de `'|bx'`; notas do trecho, de `'|rgx'`; nome, de `'|nm'`. Sufixo novo para sorteio novo.
- A sorte da nave **não** entra na geração: o mesmo bloco sai igual sempre. A sorte (Espectrômetro da nave e Sonda de levantamento da Doca 7) pesa quando um asteroide ainda fechado é aberto (`shatter`).
- Carga: a cada 0,5 s (`stepWorld`), blocos num raio de 1 em volta da nave entram; os que passam do raio 2 saem. Corpo que deriva para fora dos blocos carregados vai para o save do bloco onde parou.
- Save do mundo em `tf_belt` (objeto `BT`): semente, tamanho, blocos mexidos (`ch`, corpos compactos), progresso (`p`), massa inicial (`m0`), postos (`docks`), nave (`ship`: posição, combustível, casco e o que os nanorrobôs absorveram) e telemetria (`st`). Bloco nunca mexido não é salvo: é gerado de novo. Grava a cada 30 s, ao ancorar, ao sair pelo menu e quando a página some (`pagehide`, `visibilitychange`).
- Rochas soltas perdem velocidade aos poucos (`drift`), para o campo assentar.

## Progresso

- Bloco: `1 − massa restante / massa inicial`, contando só rochas e minérios. Com menos de `chClr`% (padrão 10%) da massa, o bloco conta como limpo.
- Trecho e cinturão: média dos blocos (bloco nunca visitado vale 0). O HUD mostra `Trecho 3 · 42% · Cinturão 18%`.
- Cinturão 100% abre a tela final. "Novo cinturão" troca a semente e mantém naves com as peças, Doca 7, créditos e estoque.

## Economia

Quatro moedas além dos créditos, todas persistentes em `M`:

| Origem | Vira |
|---|---|
| Rocha | créditos (1 cr/t) |
| Gelo, Irídio, Cristal | toneladas no estoque |
| Destroço de pirata | créditos e sucata |
| Contêiner | prêmios (créditos, minérios, sucata, nível de Oficina) |
| Encomenda entre estações | créditos no destino, pelo gelo, irídio ou cristal do estoque levado numa caixa no cabo |
| Entrega em posto distante | o ganho da entrega mais o frete de fronteira |
| Trecho descoberto | créditos e minérios, uma vez por trecho |
| Comerciante | créditos pelo minério que ele compra; minério, peça, carta ou contêiner pelo que ele vende |

Custos (todos multiplicados por `costK`; as peças da nave também por `treeK`):

| Compra | Custo |
|---|---|
| Nível da nave | créditos e irídio, ×1,35 por nível |
| Desbloquear nave | créditos e cristal |
| Peça da nave | 4 × custo base em créditos e o material da peça: custo × `matK` (3) ÷ preço do minério (irídio 8, gelo 3, cristal 25, sucata 4), com fator `mq` nas de sucata; ×1,45 por nível |
| Doca 7 | tabela `OF`, ×1,6 por nível |
| Pintura | créditos e cristal |
| Posto | 300 + 200 por trecho em créditos, gelo e irídio |
| Reparo | créditos por ponto de casco (`repair`, 1,5) |

### Encomendas

Frete de minério de uma estação para outra, mostrado no menu da doca (flag `enc`, código em `js/mundo/encomendas.js`). Transforma o estoque em créditos, sem prazo, mas pede a viagem com a carga no cabo.

- **Desbloqueio**: só com um posto em outro trecho além da Doca 7 (`encOn`: `BT.docks` em 2 trechos ou mais). Antes disso o menu mostra "Construa um posto em outro trecho para abrir as encomendas entre estações".
- **Vagas**: `encN` (3) por estação. A estação é identificada pelo trecho (`regI(d.x)`), uma por trecho. Estado em `BT.enc[trecho]`: fretes concluídos por vaga (`n`) e quando cada vaga reabre (`t`). Fretes aceitos em `BT.encA` (`{id,o,d,v,m,q,cr}`), com o contador `BT.encI`.
- **Pedido**: `GEN.mkRng(semente+'|enr'+trecho+','+vaga+','+n)`. Destino sorteado entre as outras estações (trechos em ordem); muda se um posto novo surgir antes de o pedido ser aceito. Com `k` = o trecho mais distante entre origem e destino, minério por peso: gelo 1, irídio 0,35 + 0,15 × k, cristal 0,12 × k. Toneladas: `(90 + 60 × k) × 0,7 a 1,3 ÷ preço do minério`, mínimo 2 t, múltiplo de 5 acima de 20 t.
- **Pagamento**: toneladas × preço do minério × `encK` (1,5) × (1 + `encD`% (25) × trechos de distância), em créditos. Ex.: 40 t de gelo da Doca 7 ao Posto 3 valem 270 cr.
- **Carregar**: paga o minério do estoque na origem e põe uma caixa verde (`mkBox` com `b.pk` = id do frete) ao lado da nave, já no cabo se houver gancho e capacidade.
- **Entregar**: só na estação do destino, pelo cabo, por arremesso ou pelo raio trator. Paga o frete × `crackK` (as trincas descontam). Em outra estação a caixa segue no cabo e o aviso lembra o destino. Não entra na viagem (`G.trip`), no frete de fronteira nem no anúncio de dobrar a viagem.
- **Trinca**: a caixa trinca como uma rocha (o seguro vale), mas para em `crackMax` − 1 trincas: não se parte.
- **Viagem rápida**: recusada com caixa de encomenda no cabo; o mapa mostra "caixa de encomenda no cabo, siga voando".
- **Desistir**: no menu de qualquer estação. Tira a caixa de onde estiver (blocos carregados ou save do bloco), devolve o minério ao estoque e fecha a vaga.
- **Espera**: concluído ou desistido, a vaga fica vazia por `encCd` s (180) de tempo de cinturão (`BT.st.t`, que só anda em voo).
- **Achar o caminho**: com a caixa no cabo, seta na borda para o destino, com nome e distância, e o rótulo "Encomenda → Posto N". Solta, a caixa aparece em verde no minimapa e no radar. O mapa mostra os fretes a entregar em cada trecho.
- A caixa vai no save do bloco (`pk`), como o resto da carga; no socorro, fica no espaço.
- O ganho conta na origem `encomenda` e o minério, no gasto `encomenda` (desistir devolve o gasto).

**Modificadores** (tabela `ENX`, um por flag): com chance `encXP`% (40) o pedido sai com um, sorteado à parte (`'|enx'` + trecho, vaga e n) entre os ligados, sem mudar o pedido base. O menu, o rótulo da caixa e o mapa mostram o modificador.

| Modificador | Flag | Risco | Frete |
|---|---|---|---|
| Urgente | `encUrg` | bônus de `encUB`% (60) na saída, caindo em linha reta até zero em `encUT` s (60) de voo por trecho de distância (guarda `t0` e `ut`) | base + bônus que resta |
| Frágil | `encFra` | cada trinca tira `encFL`% (25) em vez de `crackLoss` | +`encFB`% (50) |
| Visada | `encVis` | só se o caminho cruza trecho com piratas. Marca um ponto (`ax`) num desses trechos, de 20% a 30% do trecho longe do meio (onde fica o posto), do lado da viagem nos trechos das pontas. A nave com a caixa no cabo que passa dele, no sentido da viagem, chama uma emboscada (uma vez, `amb`): 2 + trecho ÷ 2 piratas (até 5), que pagam em dobro como a do sinal falso | +`encVB`% (80) |
| Pesada | `encPes` | caixa `encPM` × (2,5) mais pesada (`mkBox` com escala `bk`, guardada nos vértices do save) | +`encPB`% (50) |

### Comerciante

Nave que mora nos trechos do meio e salta de trecho com o tempo de voo (flag `mc`, código em `js/mundo/comerciante.js`, loja em `js/telas/loja.js`). Converte estoque fora das encomendas (e antes do primeiro posto, quando elas ainda não abriram) e dá motivo para voltar a trechos já explorados.

- **Parada**: `n = ⌊tempo de cinturão ÷ mcT⌋` (`mcT` 480 s). O tempo de cinturão (`BT.st.t`) só anda em voo: ancorar, ficar no menu ou fechar o jogo não mexe no comerciante.
- **Trecho**: só de `mcLo` a `mcHi` (3 a 6). Os trechos seguem voltas embaralhadas (`'|mcp'` + volta); se a volta começa no trecho onde a anterior terminou, troca os dois primeiros. Nunca repete o trecho em paradas seguidas.
- **Ponto**: `'|mc'` + parada, até 30 tentativas, a 300 da borda do trecho, a 400 da borda da faixa e a mais de 700 do lugar do posto e dos segredos.
- **Nome**: um por cinturão (`'|mcn'`), como "Regatão Ilsa".
- **Loja**: `mcN` (5) vagas sorteadas ao começar a parada (`'|mci'` + parada) e gravadas em `BT.mc` com as vendidas (`s`, em bits). Cada vaga fecha negócio uma vez. Peso por tipo: venda 3, compra 3, peça 2, carta 1, contêiner 1.
  - **Venda**: ele vende `q` t de gelo, irídio, cristal ou sucata por `q × preço × mcV` (1,6) cr. Tamanho como o das encomendas: `(90 + 60 × trecho) × 0,7 a 1,3 ÷ preço`.
  - **Compra**: ele paga `q × preço × mcC` (1,3) cr pelo minério do estoque. Menos que a encomenda (1,5), mas sem espera.
  - **Peça**: um nível de Doca 7 ou de peça que a nave em uso pode instalar (o mesmo filtro do prêmio de contêiner, `upFree`), pelo custo de hoje menos `mcD`% (25). Vale só para aquela nave e aquele nível: com outra nave em uso ou o nível já comprado, a oferta fica recusada. Sem peça disponível, a vaga vira compra.
  - **Carta**: `150 + 50 × trecho` cr, revela os segredos de um trecho (`sgCarta`). Sem trecho a revelar, a vaga vira venda.
  - **Contêiner selado**: `120 + 40 × trecho` cr, abre na hora com o bônus de fronteira do trecho dele e volta à loja.
- **Negociar**: no raio `mcR` (110), abaixo de `dockV`, o botão da doca vira **NEGOCIAR** (tecla F). Não reabastece, não entrega carga, não repara. Piratas fogem perto dele como perto da doca, e as rochas soltas são afastadas do raio.
- **Achar**: o mapa do cinturão (aberto pela doca ou pela pausa) mostra o boato ("o Regatão Ilsa negocia no trecho 4 · parte em ~6 min de voo"). Na primeira vez que aparece na tela na parada, grava `BT.mc.v` e avisa; só então entra no mapa (ponto e linha do trecho), no minimapa, no radar e na seta da borda (até 3.000).
- **Partida**: com a nave a menos de 1.400 quando a parada troca, faísca e faixa "O COMERCIANTE PARTIU".
- O ganho conta na origem `comerciante` e o que se paga, no gasto `comerciante`. Não entra na viagem (`G.trip`). Negócios fechados em `G.stats.mc`.

## Oficina

Tela única de upgrades (`ovTree`, `js/telas/arvore.js`), aberta pela doca (na nave em uso, aba Ferramenta, volta à doca) ou pelo Hangar (na nave escolhida, volta ao Hangar). Os ramos seguem o lugar da peça: **peça instalada na nave é da nave; o que é da estação vale para todas**. Toda nave tem as mesmas sete abas, e cada etiqueta do blueprint fica presa à parte da nave onde a peça vai:

| Ramo | Onde | Peças |
|---|---|---|
| Ferramenta | nariz | a arma própria da nave, descrita pelo efeito na rocha e no pirata; Leitor de fendas (crítico); peça de ponta da nave |
| Fluxo | núcleo | Acumulador de fluxo, Bobina de fluxo, Lente de fluxo, Retenção; escolha final entre Tempo lento e Sobrecarga |
| Reboque | popa | Cabo reforçado, Amortecedor, Cabo de aço, Porão ampliado → Porão de cargueiro, Guincho pesado → Guindaste orbital, Gancho extra → Garra múltipla, Estabilizador de carga → Giroscópio de carga; Cabo de nanotubo |
| Casco | laterais | Blindagem → Couraça de irídio → Casco de fortaleza, Escudo de energia → Escudo prismático, Regenerador de escudo (Vespa), Drone de escolta; Casco de ressonância |
| Motor | bocais | Tanque → Reservatório criogênico, Turbo → Turbina de plasma, Retrofoguete; Pós-combustão (Vespa); Investida (Aríete); Motor de fusão |
| Prospecção | dorso | Espectrômetro (Sorte), Nanorrobôs → Colmeia nano, Compartimento nano, Drone coletor → Revoada coletora, Drone courier; Varredura longa (Vespa); Prospector e Sonda de veio (Broca); Enxame-rainha |
| Doca 7 | fora da nave | Rede de radar → Sonda de levantamento; Seguro de carga; Robôs de reparo; Raio trator → Rota comercial |

- **Peças da nave** (`js/dados/pecas.js` e `js/dados/naves.js`): compradas em cada nave, guardadas em `M.s[id].tree` (um id por nível). A classe decide quais peças existem e quantos níveis cada uma tem (`kit`); cada nível abre com o nível da nave, espaçado do nível de entrada da peça até 10 (`pLvs`). Pardal equilibrada; Mula e Cargueiro carga; Broca prospecção; Aríete casco e impacto; Vespa exploração, combate e escudo.
- **Evoluções** (`ev` no `PEC`, montadas por `pcs`): peça a que a classe dá mais de 3 níveis vira uma cadeia de peças de até 3 níveis cada (4 → 2+2, 5 → 3+2, 6 → 3+3, 7 → 3+2+2), com o mesmo efeito por nível e nome próprio. Encaixes e custos são os da peça inteira, fatiados; cada evolução pede a anterior. Só aparecem as evoluções que a classe alcança (Blindagem 7 do Aríete chega ao Casco de fortaleza; Blindagem 4 da Pardal para na Couraça). Save antigo com níveis além do máximo de uma peça é ajustado por `evFix` (passam para a evolução seguinte).
- **Peças de ponta** (`pt`, flag `ponta`): uma no fim de cada ramo da nave, nível 1 só, em cristal (sucata na Prospecção), abertas com a nave no nível 9 ou 10. Pedem a última evolução da peça anterior na nave (resolvido no `kit`). Têm selo ★ no tile e não saem como prêmio de contêiner.
- **Doca 7** (`DOCA`, nós = itens de `OF` em `js/dados/oficina.js`, marcados com `fr`): vale para todas as naves, níveis em `M.up`, sem exigência de nível da nave. Aparece em verde, com a etiqueta saindo da nave pela borda do blueprint.
- O detalhe de cada peça mostra o efeito, o valor de hoje e o do próximo nível na nave aberta (`v` do nó, calculado por `shipP`), e uma linha de catálogo (`h`) com o contexto da peça.

| Peça de ponta | Ramo | Nave nível | Requer | Efeito |
|---|---|---|---|---|
| Cabo de nanotubo | Reboque | 9 | Gancho extra (última evolução) | tensão do cabo ×1,5, impacto que trinca ×1,3, entrega intacta +15% (`intB`) |
| Casco de ressonância | Casco | 9 | Drone de escolta | casco +40, escudo +30 |
| Motor de fusão | Motor | 10 | Turbo (última evolução) | propulsão +15%, combustível +40, freio 30% mais barato |
| Enxame-rainha | Prospecção | 9 | Drone courier | compartimento nano +50%, Sorte +15, um segundo drone courier |
| Canhão gêmeo | Ferramenta (Pardal) | 10 | Gatilho leve II | cadência ×1,25, +1 de dano |
| Arpão de garra dupla | Ferramenta (Mula) | 10 | Arpão perfurante | atravessa +1, carretel ×1,5 |
| Enxame de mísseis | Ferramenta (Vespa) | 10 | Salva tripla | +1 míssil por disparo, dano ×1,2 |
| Lança de fusão | Ferramenta (Broca) | 10 | Feixe de plasma | potência ×1,4, alcance ×1,2 |
| Pulso de maré | Ferramenta (Cargueiro) | 10 | Anel gravitacional | +1 de dano, empurrão ×1,5, alcance ×1,2 |
| Proa de nêutron | Ferramenta (Aríete) | 10 | Núcleo de impacto | dano ×1,25, onda de choque +25, proa 20% mais larga |

Item com `flag` desligada some da Oficina e perde o efeito; o nível comprado fica guardado. Um nó cujo pré-requisito está com a flag desligada, ou não existe naquela nave, fica liberado.

**Varredura longa** (Vespa, flag `varre`): no nível 1 o mapa mostra a riqueza de cada trecho; no nível 2, também os blocos com contêiner fechado (`chBox`: corpos se o bloco está carregado, o save se foi mexido, o mesmo sorteio de `chGen` se nunca foi).

## Fluxo

Bônus de ritmo, ativado pelo jogador (flag `fluxo`). Antes ligava sozinho na quebra seguinte à barra cheia, com câmera lenta, e o jogo parecia travar.

- **Carga**: quebra limpa (sem tiro perdido e sem encostar), quebra cinética, desvio de laser e bloqueio perfeito somam 1, até `P.fluxN` (6). Cheia, fica cheia: aviso na nave e o botão **FLUXO** pulsa.
- **Ativação**: botão FLUXO (no toque, no arco do controle de mira) ou tecla R (`fluxGo`). Sem carga, o botão nega.
- **Efeito**: por `P.fluxDur` (6 s), as peças quebradas valem `P.fluxMult` (×1,5) e a carga não trinca. Sem câmera lenta, salvo com Tempo lento.
- **Ramo Fluxo** (`FLX` em `js/dados/pecas.js`): igual em toda nave, comprado por nave. Quem tinha o antigo Fluxo rápido do Pardal fica com o nível 1 do Acumulador (mesmo id).

| Peça | Nave nível | Efeito |
|---|---|---|
| Acumulador de fluxo (2 níveis) | 2, 6 | −1 quebra para encher por nível |
| Bobina de fluxo (2 níveis) | 3, 7 | +2 s por nível |
| Lente de fluxo | 5 | multiplicador +0,25 (×1,75) |
| Retenção | 7 | ao acabar, a barra fica com 2 quebras |
| Tempo lento **ou** Sobrecarga | 9 | tempo a `S.r.fluxSlow`% (60) durante o Fluxo **ou** multiplicador +0,5 com duração pela metade |

A escolha final é exclusiva (`alt`, flag `excl`), com troca grátis.

## Coleta

Melhorias para coletar mais, todas pagas: nada disso vem por padrão. Sem a compra, a nave e a doca se comportam como antes. Cada uma tem flag no grupo "Coleta" das configurações.

Porão, guincho, gancho e estabilizador ficam no ramo Reboque de cada nave; compartimento, drone coletor e drone courier, na Prospecção; raio trator e rota comercial, na Doca 7. Pré-requisitos: Porão → Guincho → Gancho; Porão → Estabilizador; Nanorrobôs → Compartimento nano → Drone courier; Nanorrobôs → Drone coletor; Raio trator → Rota comercial. Os níveis máximos abaixo somam a peça e suas evoluções na classe que vai mais longe; as outras têm menos (ver `kit` em `js/dados/naves.js`).

| Melhoria | Níveis | Efeito |
|---|---|---|
| Porão ampliado → Porão de cargueiro | até 6 (Cargueiro) | capacidade +30 t por nível |
| Guincho pesado → Guindaste orbital | até 4 | fragmento máximo +16 t por nível |
| Gancho extra → Garra múltipla | até 4 (Mula) | +1 fragmento no cabo por nível |
| Estabilizador de carga → Giroscópio de carga | até 4 | a carga pesa 0,2 a menos na aceleração por nível (`cargoK`, mínimo 0,25) |
| Drone courier | até 3 | um drone leva a carga dos nanorrobôs até a doca, sem perda, e volta à nave. Parte quando o compartimento enche (95%, ou uma peça não coube) ou quando já tem carga para encher o drone; não parte com a nave na doca. Leva até `courCap` t (40) + `courCapN` (30) por nível, proporcional ao conteúdo, a `courV` (220) + `courVN` (90) por nível. Vai à doca mais próxima no lançamento; é intocável. A Enxame-rainha dá um segundo drone. Fora da nave aparece no minimapa, e o HUD do nano mostra COURIER quando o compartimento está cheio e nenhum está em casa. Carga em voo vai no save (`BT.ship.c`) e é creditada ao retomar |
| Drone coletor → Revoada coletora | até 4 | um drone por nível busca peças soltas pequenas (até 8 + 4 × nível t) a até 420 da nave e põe no compartimento; sem nanorrobôs, o compartimento é o menor (30 t) |
| Raio trator da doca | 3 | a doca ou posto mais próximo puxa e entrega peças soltas já quebradas (alcance 260/360/460 além da borda, até 35/55/80 t, 2/4/6 peças por vez: mantém as que já puxa e completa com as mais próximas). Pega também a peça solta em movimento (arremessada), menos a que já vai acertar a doca; peça pesada demais mostra um aviso. A velocidade é guiada rumo ao centro (parâmetro `tratV`), então a peça não orbita; um feixe liga a doca a cada peça puxada. Só nos blocos carregados, perto da nave |
| Rota comercial | 4 | um drone cargueiro por nível, nos trechos 2, 3, 4 e 5, em sequência. A cada `rotaCd` s (45) de jogo, recolhe até `rotaT` t (60) de peças soltas (reveladas, sem contêiner) dos blocos salvos e não carregados do trecho, da menor para a maior, e envia à doca. Não minera asteroide intacto, não mexe perto da nave e não trabalha com o jogo fechado |

O mapa mostra um losango verde nos trechos com rota comercial, as toneladas enviadas e, no próximo trecho da sequência, que a rota está disponível na Oficina.

## Doca e postos

- Ancorar entrega a carga, reabastece, recarrega o escudo e o seguro, e abre o menu: reparo, Hangar, Oficina, mapa e partir.
- **Robôs de reparo** (Doca 7, 3 níveis, flag `robos`): ao ancorar em qualquer doca ou posto, consertam de graça `robo`% (40) do casco que falta por nível; no nível 3, o casco inteiro. O que sobra o jogador paga no botão de reparo. Telemetria em `G.stats.robo` (pontos consertados).
- Trocar de nave no Hangar não mexe no cinturão.
- **Posto**: um por trecho, no meio dele, construído pelo mapa depois de visitar o trecho. Funciona como a doca. Da doca, o mapa faz **viagem rápida** até qualquer posto.

## Exploração

Quanto mais longe da Doca 7, mais difícil e mais rentável. Os segredos (fase 2) estão em `docs/segredos.md`.

- **Escada de perigo** (flag `escada`, `mkRegion`): o trecho `i` (0 a 7) tem perigo `dz = round(dzMax × i ÷ 7)`; com `dzMax` 4, os trechos 1 a 8 ficam com 0, 1, 1, 2, 2, 3, 3, 4. O sorteio `'|rgx'` só reparte `dz` entre `per` e `met` (cada um até 2). `rich = round(2 × dz ÷ dzMax)` e o contêiner por bloco vale `boxP × (1 + 2 × dz ÷ dzMax)` (`bxK`). `dzMax` é gravado no cinturão ao criar (`BT.dz`): mudar o parâmetro ou a flag vale no próximo cinturão. Cinturão sem `BT.dz` (salvo antes) usa o sorteio antigo, com `bxK = 1 + per`.
- **Força pirata**: com a escada, vida e dano das ondas ×(1 + `dzK`% × `i`) (padrão 8%; trecho 8: ×1,56).
- **Frete de fronteira** (flag `fronteira`, `frete` em `js/jogo/reboque.js`): entrega pelo cabo ou por arremesso numa doca do trecho `i` rende `frK`% × `i` a mais (padrão 6%; trecho 8: +42%). A parte extra é creditada à parte, na origem `fronteira`. A Doca 7 fica no trecho 1 e não ganha frete: o bônus pede posto.
- **Contêiner de fronteira**: o contêiner guarda o trecho onde foi enganchado (`b.ri`, no save como `ri`) e entra na fila `G.boxR` ao chegar à doca (`boxIn`). Ao abrir, a chance de 5 prêmios ganha `boxFr` pontos (1,5) por trecho e a de 3 prêmios, o dobro.
- **Descoberta** (`regFind`): a primeira entrada num trecho grava `BT.dsc[i]`, mostra a faixa "TRECHO N DESCOBERTO" e paga `dsc` × `i` créditos (60), 5 × `i` t de gelo, 2 × `i` t de irídio e `i − 3` t de cristal do trecho 5 em diante (origem `descoberta`). Save sem `dsc` conta como descoberto todo trecho com bloco carregado.
- **Névoa** (flag `nevoa`): no mapa, trecho não descoberto mostra "???", o perigo em pontos neutros e "não explorado"; com a Varredura longa, também a riqueza. Mapa e briefing mostram "perigo N de 4" e "posto paga +X%".

## Perigo

O perigo cresce com a distância (ver "Exploração") e paga melhor: trecho mais perigoso tem `rich` maior (mais irídio, cristal e asteroides grandes) e mais contêineres.

- **Piratas** (`stepPirates`): `per` 0 nunca, 1 só com carga acima de 30% da capacidade, 2 sempre. Em trecho calmo, perto da doca ou com a nave morta, os piratas fogem. A força da onda tem teto pelo trecho e, com a escada, vida e dano crescem com ele.
- **Meteoros** (`stepMeteors`): `met` 0 sem meteoros (a chuva em curso acaba ao entrar), 1 raros (chuvas com o dobro do intervalo, avulsos pela metade), 2 frequentes.
- **Trincas**: impacto acima de `crackV` (130) trinca a carga; cada trinca tira `crackLoss`% (10) do valor; na `crackMax`ª (4) a peça se parte. Com `crackSplit`, ela vira 2 ou 3 fragmentos do mesmo minério com 70% da massa.
- **Socorro**: casco zerado ou sem combustível leva a nave à doca mais próxima sem custo (`towBase` e `towK` em 0). A carga fica no espaço, onde estava.

## Telemetria

`BT.st` guarda tempo por trecho, ganho total, ganho por origem (`o`: `cabo`, `arremesso`, `nano`, `capsula`, `trator`, `rota`, `encomenda`, `fronteira`, `descoberta`, `segredo`, `comerciante`, `anuncio`, `outro`), segredos achados por tipo (`sg`), toneladas da rota comercial por trecho (`rt`) e gasto por categoria (`nivel`, `nave`, `arvore`, `oficina`, `pintura`, `posto`, `reparo`, `encomenda`, `comerciante`). Aparece em Ajustes (com ganho por hora por origem), na tela final e no CSV.
