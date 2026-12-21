# Cinturão

Regras do jogo depois da virada para cozy game de upgrades. Uma partida só: o jogador limpa um cinturão inteiro, no ritmo dele, e melhora as naves na doca a qualquer hora. Não há prazo, cota, nota nem fim de partida por falha.

## Mundo

- O cinturão é uma faixa de **40 × 4 blocos** de 1.600 de lado (64.000 × 6.400). O tamanho vem de `beltW`, `beltH` e `regW` em `PARS`, lido só ao criar o cinturão e guardado no save (`BT.nx`, `BT.ny`, `BT.rw`).
- **Bloco** (`js/mundo/blocos.js`): unidade de geração, carga e save. Cerca de 23 asteroides (`chN`), mais em trecho rico. Contêiner com chance `boxP` por bloco, maior em trecho com perigo.
- **Trecho** (`js/mundo/cinturao.js`): 5 blocos de comprimento, 8 no total. Cada um tem um setor visual (`mkSector`: bioma, céu, astro, facção), nome sem repetição e três notas de 0 a 2: `per` (piratas), `met` (meteoros) e `rich` (riqueza). O primeiro trecho é sempre calmo.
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

Custos (todos multiplicados por `costK`; as peças da nave também por `treeK`):

| Compra | Custo |
|---|---|
| Nível da nave | créditos e irídio, ×1,35 por nível |
| Desbloquear nave | créditos e cristal |
| Peça da nave | 4 × custo base em créditos e o material da peça: custo × `matK` (3) ÷ preço do minério (irídio 8, gelo 3, cristal 25, sucata 4), com fator `mq` nas de sucata; ×1,45 por nível |
| Doca 7 | tabela `OF`, ×1,6 por nível |
| Pintura | créditos e cristal |
| Posto | 300 + 200 por trecho em créditos, gelo e irídio |
| Reparo | créditos por ponto de casco (`repair`) |

## Oficina

Tela única de upgrades (`ovTree`, `js/telas/arvore.js`), aberta pela doca (na nave em uso, aba Ferramenta, volta à doca) ou pelo Hangar (na nave escolhida, volta ao Hangar). Os ramos seguem o lugar da peça: **peça instalada na nave é da nave; o que é da estação vale para todas**. Toda nave tem as mesmas seis abas, e cada etiqueta do blueprint fica presa à parte da nave onde a peça vai:

| Ramo | Onde | Peças |
|---|---|---|
| Ferramenta | nariz | a arma própria da nave, descrita pelo efeito na rocha e no pirata; Leitor de fendas (crítico) |
| Reboque | popa | Cabo reforçado, Amortecedor, Cabo de aço, Porão ampliado, Guincho pesado, Gancho extra, Estabilizador de carga |
| Casco | laterais | Blindagem, Escudo de energia, Regenerador de escudo (Vespa), Drone de escolta |
| Motor | bocais | Tanque, Turbo, Retrofoguete; Pós-combustão (Vespa); Investida (Aríete) |
| Prospecção | dorso | Espectrômetro (Sorte), Nanorrobôs, Compartimento nano, Drone coletor, Cápsula do nano; Varredura longa (Vespa); Prospector e Sonda de veio (Broca) |
| Doca 7 | fora da nave | Rede de radar → Sonda de levantamento; Seguro de carga; Raio trator → Rota comercial |

- **Peças da nave** (`js/dados/pecas.js` e `js/dados/naves.js`): compradas em cada nave, guardadas em `M.s[id].tree` (um id por nível). A classe decide quais peças existem e quantos níveis cada uma tem (`kit`); cada nível abre com o nível da nave, espaçado do nível de entrada da peça até 10 (`pLvs`). Pardal equilibrada; Mula e Cargueiro carga; Broca prospecção; Aríete casco e impacto; Vespa exploração, combate e escudo.
- **Doca 7** (`DOCA`, nós = itens de `OF` em `js/dados/oficina.js`, marcados com `fr`): vale para todas as naves, níveis em `M.up`, sem exigência de nível da nave. Aparece em verde, com a etiqueta saindo da nave pela borda do blueprint.
- O detalhe de cada peça mostra o efeito, o valor de hoje e o do próximo nível na nave aberta (`v` do nó, calculado por `shipP`), e uma linha de catálogo (`h`) com o contexto da peça.

Item com `flag` desligada some da Oficina e perde o efeito; o nível comprado fica guardado. Um nó cujo pré-requisito está com a flag desligada, ou não existe naquela nave, fica liberado.

**Varredura longa** (Vespa, flag `varre`): no nível 1 o mapa mostra a riqueza de cada trecho; no nível 2, também os blocos com contêiner fechado (`chBox`: corpos se o bloco está carregado, o save se foi mexido, o mesmo sorteio de `chGen` se nunca foi).

## Coleta

Melhorias para coletar mais, todas pagas: nada disso vem por padrão. Sem a compra, a nave e a doca se comportam como antes. Cada uma tem flag no grupo "Coleta" das configurações.

Porão, guincho, gancho e estabilizador ficam no ramo Reboque de cada nave; compartimento, drone coletor e cápsula, na Prospecção; raio trator e rota comercial, na Doca 7. Pré-requisitos: Porão → Guincho → Gancho; Porão → Estabilizador; Nanorrobôs → Compartimento nano → Cápsula; Nanorrobôs → Drone coletor; Raio trator → Rota comercial. Os níveis máximos abaixo são os da classe que vai mais longe; as outras têm menos (ver `kit` em `js/dados/naves.js`).

| Melhoria | Níveis | Efeito |
|---|---|---|
| Porão ampliado | até 6 (Cargueiro) | capacidade +30 t por nível |
| Guincho pesado | até 4 | fragmento máximo +16 t por nível |
| Gancho extra | até 4 (Mula) | +1 fragmento no cabo por nível |
| Estabilizador de carga | até 4 | a carga pesa 0,2 a menos na aceleração por nível (`cargoK`, mínimo 0,25) |
| Cápsula do nano | até 3 | compartimento cheio vai sozinho à doca, perdendo `capsLoss`% (30) menos 10 por nível; uma cápsula a cada `capsCd` s (20) |
| Drone coletor | até 4 | um drone por nível busca peças soltas pequenas (até 8 + 4 × nível t) a até 420 da nave e põe no compartimento; sem nanorrobôs, o compartimento é o menor (30 t) |
| Raio trator da doca | 3 | a doca ou posto mais próximo puxa e entrega peças soltas já quebradas (alcance 260/360/460 além da borda, até 35/55/80 t, 2/4/6 peças por vez: mantém as que já puxa e completa com as mais próximas). Pega também a peça solta em movimento (arremessada), menos a que já vai acertar a doca; peça pesada demais mostra um aviso. A velocidade é guiada rumo ao centro (parâmetro `tratV`), então a peça não orbita; um feixe liga a doca a cada peça puxada. Só nos blocos carregados, perto da nave |
| Rota comercial | 4 | um drone cargueiro por nível, nos trechos 2, 3, 4 e 5, em sequência. A cada `rotaCd` s (45) de jogo, recolhe até `rotaT` t (60) de peças soltas (reveladas, sem contêiner) dos blocos salvos e não carregados do trecho, da menor para a maior, e envia à doca. Não minera asteroide intacto, não mexe perto da nave e não trabalha com o jogo fechado |

O mapa mostra um losango verde nos trechos com rota comercial, as toneladas enviadas e, no próximo trecho da sequência, que a rota está disponível na Oficina.

## Doca e postos

- Ancorar entrega a carga, reabastece, recarrega o escudo e o seguro, e abre o menu: reparo, Hangar, Oficina, mapa e partir.
- Trocar de nave no Hangar não mexe no cinturão.
- **Posto**: um por trecho, no meio dele, construído pelo mapa depois de visitar o trecho. Funciona como a doca. Da doca, o mapa faz **viagem rápida** até qualquer posto.

## Perigo

O perigo é opcional e paga melhor: trecho com piratas tem `rich` maior (mais irídio, cristal e asteroides grandes) e mais contêineres.

- **Piratas** (`stepPirates`): `per` 0 nunca, 1 só com carga acima de 30% da capacidade, 2 sempre. Em trecho calmo, perto da doca ou com a nave morta, os piratas fogem. A força da onda tem teto pelo trecho.
- **Meteoros** (`stepMeteors`): `met` 0 sem meteoros (a chuva em curso acaba ao entrar), 1 raros (chuvas com o dobro do intervalo, avulsos pela metade), 2 frequentes.
- **Trincas**: impacto acima de `crackV` (130) trinca a carga; cada trinca tira `crackLoss`% (10) do valor; na `crackMax`ª (4) a peça se parte. Com `crackSplit`, ela vira 2 ou 3 fragmentos do mesmo minério com 70% da massa.
- **Socorro**: casco zerado ou sem combustível leva a nave à doca mais próxima sem custo (`towBase` e `towK` em 0). A carga fica no espaço, onde estava.

## Telemetria

`BT.st` guarda tempo por trecho, ganho total, ganho por origem (`o`: `cabo`, `arremesso`, `nano`, `capsula`, `trator`, `rota`, `anuncio`, `outro`), toneladas da rota comercial por trecho (`rt`) e gasto por categoria (`nivel`, `nave`, `arvore`, `oficina`, `pintura`, `posto`, `reparo`). Aparece em Ajustes (com ganho por hora por origem), na tela final e no CSV.
