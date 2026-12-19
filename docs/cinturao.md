# Cinturão

Regras do jogo depois da virada para cozy game de upgrades. Uma partida só: o jogador limpa um cinturão inteiro, no ritmo dele, e melhora as naves na doca a qualquer hora. Não há prazo, cota, nota nem fim de partida por falha.

## Mundo

- O cinturão é uma faixa de **40 × 4 blocos** de 1.600 de lado (64.000 × 6.400). O tamanho vem de `beltW`, `beltH` e `regW` em `PARS`, lido só ao criar o cinturão e guardado no save (`BT.nx`, `BT.ny`, `BT.rw`).
- **Bloco** (`js/mundo/blocos.js`): unidade de geração, carga e save. Cerca de 23 asteroides (`chN`), mais em trecho rico. Contêiner com chance `boxP` por bloco, maior em trecho com perigo.
- **Trecho** (`js/mundo/cinturao.js`): 5 blocos de comprimento, 8 no total. Cada um tem um setor visual (`mkSector`: bioma, céu, astro, facção), nome sem repetição e três notas de 0 a 2: `per` (piratas), `met` (meteoros) e `rich` (riqueza). O primeiro trecho é sempre calmo.
- A Doca 7 fica no começo do cinturão, no meio da faixa. É a única que abre clareira na geração.

## Geração e save

- Bloco sai de `GEN.mkRng(semente+'|ch'+cx+','+cy)`; contêiner, de `'|bx'`; notas do trecho, de `'|rgx'`; nome, de `'|nm'`. Sufixo novo para sorteio novo.
- A sorte da nave **não** entra na geração: o mesmo bloco sai igual sempre. A sorte (árvore e Sonda da Oficina) pesa quando um asteroide ainda fechado é aberto (`shatter`).
- Carga: a cada 0,5 s (`stepWorld`), blocos num raio de 1 em volta da nave entram; os que passam do raio 2 saem. Corpo que deriva para fora dos blocos carregados vai para o save do bloco onde parou.
- Save do mundo em `tf_belt` (objeto `BT`): semente, tamanho, blocos mexidos (`ch`, corpos compactos), progresso (`p`), massa inicial (`m0`), postos (`docks`), nave (`ship`: posição, combustível, casco e o que os nanorrobôs absorveram) e telemetria (`st`). Bloco nunca mexido não é salvo: é gerado de novo. Grava a cada 30 s, ao ancorar, ao sair pelo menu e quando a página some (`pagehide`, `visibilitychange`).
- Rochas soltas perdem velocidade aos poucos (`drift`), para o campo assentar.

## Progresso

- Bloco: `1 − massa restante / massa inicial`, contando só rochas e minérios. Com menos de `chClr`% (padrão 10%) da massa, o bloco conta como limpo.
- Trecho e cinturão: média dos blocos (bloco nunca visitado vale 0). O HUD mostra `Trecho 3 · 42% · Cinturão 18%`.
- Cinturão 100% abre a tela final. "Novo cinturão" troca a semente e mantém naves, árvore, Oficina, créditos e estoque.

## Economia

Quatro moedas além dos créditos, todas persistentes em `M`:

| Origem | Vira |
|---|---|
| Rocha | créditos (1 cr/t) |
| Gelo, Irídio, Cristal | toneladas no estoque |
| Destroço de pirata | créditos e sucata |
| Contêiner | prêmios (créditos, minérios, sucata, nível de Oficina) |

Custos (todos multiplicados por `costK`; a árvore também por `treeK`):

| Compra | Custo |
|---|---|
| Nível da nave | créditos e irídio, ×1,35 por nível |
| Desbloquear nave | créditos e cristal |
| Nó da árvore | créditos e o minério do ramo (arma: irídio; carga e nave: gelo; sorte e sensores: cristal) |
| Oficina | tabela `OF`, ×1,6 por nível |
| Pintura | créditos e cristal |
| Posto | 300 + 200 por trecho em créditos, gelo e irídio |
| Reparo | créditos por ponto de casco (`repair`) |

## Oficina

Melhorias globais (`js/dados/oficina.js`), valem para toda nave e entram em `rebuildShip()` depois da árvore: tanque, blindagem, turbo, seguro de carga, compartimento nano, escudo, sonda de prospecção, radar de minério e drone de escolta, mais as de coleta (abaixo). Item com `flag` desligada some da Oficina e perde o efeito; o nível comprado fica guardado.

## Coleta

Melhorias para coletar mais, todas pagas: nada disso vem por padrão. Sem a compra, a nave e a doca se comportam como antes. Cada uma tem flag no grupo "Coleta" das configurações.

| Melhoria | Onde | Efeito |
|---|---|---|
| Porão ampliado | Oficina, 4 níveis | capacidade +30 t por nível |
| Guincho pesado | Oficina, 3 níveis | fragmento máximo +12 t por nível |
| Gancho da frota | Oficina, 2 níveis | +1 fragmento no cabo por nível |
| Estabilizador de carga | Oficina, 3 níveis | a carga pesa 20% menos na aceleração por nível (`cargoK`, mínimo 0,25) |
| Cápsula do nano | Oficina, 3 níveis | compartimento cheio vai sozinho à doca, perdendo `capsLoss`% (30) menos 10 por nível; uma cápsula a cada `capsCd` s (20) |
| Drone coletor | Oficina, 3 níveis | um drone por nível busca peças soltas pequenas (até 8 + 4 × nível t) a até 420 da nave e põe no compartimento; sem nanorrobôs, o compartimento é o menor (30 t) |
| Raio trator da doca | Oficina, 3 níveis | a doca ou posto mais próximo puxa e entrega peças soltas já quebradas (alcance 260/360/460 além da borda, até 35/55/80 t, 2/4/6 peças por vez: mantém as que já puxa e completa com as mais próximas). Pega também a peça solta em movimento (arremessada), menos a que já vai acertar a doca; peça pesada demais mostra um aviso. A velocidade é guiada rumo ao centro (parâmetro `tratV`), então a peça não orbita; um feixe liga a doca a cada peça puxada. Só nos blocos carregados, perto da nave |
| Rota comercial | Oficina, 4 níveis | um drone cargueiro por nível, nos trechos 2, 3, 4 e 5, em sequência. A cada `rotaCd` s (45) de jogo, recolhe até `rotaT` t (60) de peças soltas (reveladas, sem contêiner) dos blocos salvos e não carregados do trecho, da menor para a maior, e envia à doca. Não minera asteroide intacto, não mexe perto da nave e não trabalha com o jogo fechado |
| Porão de rebocador | árvore da Mula, nível 6 | capacidade +60 t |
| Lastro inteligente | árvore da Mula, nível 8 | a carga pesa 30% menos na aceleração |
| Porão expandido | árvore do Cargueiro, nível 5 | capacidade +80 t |
| Drone coletor de bordo | árvore do Cargueiro, nível 7 | +1 drone coletor, peças até 12 t |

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
