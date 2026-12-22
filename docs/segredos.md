# Segredos

Fases 2 a 4 da atualização de exploração. A fase 1 (escada de perigo, frete de fronteira, contêiner de fronteira, descoberta e névoa) está em `docs/cinturao.md`, seção "Exploração". As fases 2 e 3 estão feitas; a 4 é plano.

## Regras

- **Sinal antes do gatilho**: todo segredo, bom ou ruim, se mostra para quem presta atenção (brilho, som, movimento, eco no radar).
- **Armadilha de susto**: emboscada, chuva, teleporte; sem perda direta.
- **Armadilha de custo leve**: tempo, combustível, casco ou parte da carga presa. Nunca estoque, créditos ou peças compradas (`M` não muda).
- **Semente**: tipo e posição saem de `GEN.mkRng(seed+'|sg'+trecho)`, sem tocar em `'|ch'` e `'|bx'`; os blocos continuam iguais com os segredos ligados ou desligados.
- **Cores**: segredo não usa as cores reservadas dos minérios, salvo a do minério que ele dá.
- Mais segredos nos trechos distantes: `round(sgN × (1 + 0,35 × trecho))`, com `sgN` 1,5 (trecho 8: cerca de 5).

## Fase 2: como funciona

- **Tabela** `SEG` em `js/dados/segredos.js`: nome, corpo ou zona, tipo, primeiro trecho (`i0`), peso, peso por bioma, exigência de piratas, flag e texto do diário.
- **Sorteio** (`sgGen`, em `js/mundo/segredos.js`): `GEN.mkRng(seed+'|sg'+trecho)` escolhe tipo (pelo peso, entre os liberados no trecho) e ponto: longe 1.400 da Doca 7, 600 do posto do trecho e 900 dos outros segredos. Id `trecho.ordem`. Guardado no objeto do trecho (`rg.sg`). O trecho 1 não tem nenhum (todo tipo começa no 2 ou depois).
- **Corpos** (geodo, rocha instável, nave abandonada, contêiner falso): `chMake` (bloco gerado de novo) é `chGen` mais `sgAdd`, que põe o corpo do segredo não resolvido no bloco dele e afasta as rochas sobrepostas (dentro do bloco). O save compacto leva o id em `s`. Drone coletor, nanorrobôs, raio trator e rota comercial ignoram corpo de segredo. Varredura longa não mostra contêiner falso.
- **Zonas** (boias, fonte termal, sinal falso, fenda): agem pela etapa `stepSecrets` (depois de `stepCollect`), só no trecho da nave e nos vizinhos.
- **Estado** em `BT.sg[id]`: `f` achado, `d` resolvido, `n` boias acesas. Cartas em `BT.sgC`, diários completos em `BT.sgM`. Telemetria: `BT.st.sg` (achados por tipo) e origem de ganho `segredo`.
- **Desenho**: camada `drawSecrets` (entre `drawField` e `drawBodies`) para as zonas; `sgDrawBody` no fim de cada corpo de segredo em `drawBodies`.
- **Diário** no mapa: trecho descoberto mostra "segredos 2 de 5"; com todos achados, selo ★ e prêmio único de 100 × trecho em créditos e (trecho − 1) t de cristal.
- **Sons**: `segredo` (achado), `armadilha` (pavio aceso) e `isca` (bipe desafinado de propósito, fora da pentatônica).
- **Configuração**: flag geral `segredos`, uma por tipo (`sgGeodo`, `sgBoias`, `sgNave`, `sgCarta`, `sgFalso`, `sgTermal`, `sgInst`, `sgIsca`, `sgFenda`) e o parâmetro `sgN` (1,5). Tipo desligado não entra em bloco gerado nem age.

| Segredo | Trecho | Sinal | Efeito |
|---|---|---|---|
| Geodo | 2+ | brilho magenta nas fendas, de tempos em tempos | quebrado: núcleo de cristal de 12 + 2 × i t; levado inteiro à doca: o mesmo em cristal no estoque |
| Constelação de boias | 2+ | 4 losangos apagados com luz piscando, linha pontilhada entre as acesas | chegar a 70 de cada uma acende; as 4 acesas abrem um contêiner (sequência de sorte) |
| Nave abandonada | 3+, ×3 no Cemitério de naves | casco de destroço com luz vermelha piscando; pesada e não quebra | na doca: 40 + 20 × i cr (arredondado), 15 + 4 × i de sucata e uma carta |
| Contêiner falso | 3+ | amarelo mais escuro, pisca fora de ritmo | enganchado, vira mina de 3 s. Solto a tempo: desarma e rende 5 + 2 × i de sucata. No cabo ao fim: explode (casco 20 + 3 × i, raio 160, trinca a carga perto). Na doca: desmontado, sem prêmio |
| Fonte termal | 4+ | jato de gás com névoa clara | a menos de 140 e abaixo de 90 de velocidade: +30 de combustível por segundo; não se gasta |
| Rocha instável | 4+, ×3 na Tempestade de íons | anel vermelho pulsando | enganchada: 6 s (soltar acalma). No cabo ao fim: explode (casco 12 + 2 × i, raio 130). Quebrada: irídio de 8 + 2 × i t |
| Sinal de socorro falso | 5+, só com piratas | baliza com anel vermelho e bipe desafinado a menos de 900 | a menos de 240: emboscada de 2 + i piratas (até 7) em 1,2 s, que pagam recompensa em dobro |
| Fenda | 5+ | disco escuro com arcos girando | a menos de 70: leva a um bloco não visitado do trecho ou do seguinte; cada peça presa tem 50% de ficar para trás. Uma vez só |
| Carta | prêmio | ícone de mapa | o trecho mais próximo à frente com segredo não achado aparece no mapa com ✦ em cada segredo (apagado depois de achado). Vem da nave abandonada e de 4% dos prêmios de contêiner |

`i` é o índice do trecho, de 0 a 7. Nenhuma armadilha mexe no estoque, nos créditos ou nas peças.

## Fase 3: traços de trecho

Código em `js/mundo/tracos.js`. Todo trecho do 3 em diante tem um traço, sorteado por `'|tr'+trecho` (sorteio próprio: não muda blocos, perigo nem segredos), com força `tk` de 0,4 a 1 conforme a distância, vezes o parâmetro `trK`. Assim a escada continua só subindo. O nome aparece no mapa (trecho descoberto), no briefing e embaixo do minimapa ou do radar.

| Traço | Efeito |
|---|---|
| Correnteza | empurra a nave numa direção fixa do trecho, `22 × tk` por segundo², a mais de 3 raios da doca mais próxima; riscos claros correm na direção dela |
| Tempestade solar | aviso 2 s antes; o minimapa (ou o radar do toque) vira estática "SEM SINAL" e as setas de pirata somem por `5 + 5 × tk` s; volta depois de 22 a 38 s (menos com a distância). Tela com brilho âmbar durante o pulso |
| Nebulosa espessa | névoa escura em volta da nave a partir de `600 − 300 × tk` de distância, quase opaca a 1,8 vez isso; as naves 3D continuam visíveis |

Flags `tracos`, `trCorr`, `trSol`, `trNeb`; parâmetro `trK`. Estado da tempestade em `G.storm` (segundos restantes) e `G.stN` (próximo pulso).

## Fase 4: ferramentas de descoberta e segundo lote

- **Segundo lote**: os tipos novos têm `l:2` na tabela e saem de um sorteio próprio, `'|sg2'+trecho`, com `sgN2 × (1 + 0,35 × i)` segredos (`sgN2` = 1). O lote 1 continua com `'|sg'+trecho` e vem antes na lista, então os ids e as posições dos segredos da fase 2 não mudam. Os pontos do lote 2 respeitam a distância de 900 dos segredos do lote 1.
- **Detector de anomalias** (Doca 7, exige a Rede de radar, 2 níveis, 180 cr e 4 t de cristal no nível 1): nível 1 marca no minimapa e no radar do toque, com losango creme, os segredos por perto (corpos carregados e pontos das zonas ainda ativos: boias apagadas, minas, fonte termal, nuvem). Nível 2 pinta de vermelho as armadilhas e sustos e mostra o eco em cinza, sem a forma de contêiner. Atributo `P.det`.
- **Varredura longa nível 3** (Vespa): o mapa mostra com ✦ os segredos dos trechos já descobertos, como a carta faz.
- **Parasita** dobra o gasto de combustível (`G.fuelK = 2`) até ancorar ou ser socorrido.
- Rocha de segredo que se parte por trincas (no cabo) também solta o prêmio do segredo, como se fosse quebrada no lugar.

| Segredo | Trecho | Sinal | Efeito |
|---|---|---|---|
| Eco fantasma | 4+ | contêiner amarelo no minimapa (com a Rede de radar nível 2) ou marca do Detector; no espaço não há nada | a menos de 120 some ("não havia nada aqui"). Só custa tempo. Detector nível 2 o mostra em cinza |
| Cometa | 5+, ×3 no Campo de gelo | rocha média com cauda clara | quebrado: 3 pedaços de gelo de 10 + 3 × i t; levado inteiro à doca: 20 + 5 × i t de gelo no estoque |
| Campo minado | 5+ | seis esferas escuras com brilho branco sincronizado, a até 260 do centro | a menos de 60 de uma mina, ela explode (casco 10 + 2 × i, raio 120); cada uma uma vez só |
| Colosso | 6+ | rocha enorme (raio 150) com veios lavanda que brilham de tempos em tempos | quebrado: 4 pedaços de irídio de 10 + 2 × i t |
| Nuvem corrosiva | 6+ | névoa verde parada, raio 260 | dentro: casco cai 4 + 0,5 × i por segundo (o escudo absorve antes). Na primeira entrada aparece um contêiner no centro, do trecho da nuvem. Não se gasta |
| Parasita de casco | 6+ | rocha pequena com manchas escuras girando | enganchada: combustível em dobro até a próxima doca. Uma vez só |

Flags `sgEco`, `sgCometa`, `sgMinas`, `sgColosso`, `sgNuvem`, `sgParasita`; parâmetro `sgN2`. Estado das minas em `BT.sg[id].n` (bits, como as boias); `b` marca o contêiner da nuvem já criado.

## Brainstorm

**R** recompensa, **S** armadilha de susto, **C** armadilha de custo leve, **D** dupla (depende de como o jogador age).

| # | Segredo | Tipo | Onde | Sinal | Gatilho e resultado | Fase |
|---|---|---|---|---|---|---|
| 1 | Nave abandonada | R | T3+, mais no Cemitério de naves | casco escuro à deriva com uma luz piscando | rebocar à doca (pesada, lenta) dá sucata alta e chance de pintura exclusiva | 2 |
| 2 | Geodo | R | T2+ | rocha comum com brilho fino nas fendas quando a luz do astro bate | quebrar revela um núcleo de cristal grande e intacto | 2 |
| 3 | Constelação de boias | R | T2+ | 4 boias apagadas espalhadas pelo trecho | tocar todas acende uma de cada vez; a última abre um contêiner de 3 ou 5 prêmios | 2 |
| 4 | Fonte termal | R | T4+ | jato de gás com névoa clara no meio do campo | parar dentro reabastece combustível no espaço; apoio para ir mais longe | 2 |
| 5 | Fragmento de carta | R | dentro de contêiner ou nave abandonada | prêmio com ícone de mapa | revela no mapa os segredos de um trecho mais distante | 2 |
| 6 | Contêiner falso | C | T3+ | amarelo um tom mais escuro, pisca fora de ritmo | ao enganchar vira mina: 3 s de aviso; soltar a tempo não custa nada, não soltar tira casco e trinca a carga presa | 2 |
| 7 | Rocha instável | C | T4+, mais na Tempestade de íons | pulso avermelhado e faíscas | rebocar dispara contagem e a explosão trinca a carga presa; quebrar no lugar dá irídio extra | 2 |
| 8 | Sinal de socorro falso | S | T5+, trecho com piratas | baliza com bipe de três notas desafinadas (o verdadeiro é afinado) | chegar perto dispara emboscada; abater o cobrador paga dobrado | 2 |
| 9 | Fenda | D | T5+ | anel distorcido, estrelas tortas em volta | teleporta para um bloco ainda não visitado do mesmo trecho ou do seguinte; carga presa pode se soltar | 2 |
| 10 | Veio-mãe gigante | R | T6+ | rocha de raio 180+ que não cabe no cabo | quebrar em várias partes; muito irídio | 4 (colosso) |
| 11 | Estação dormente | R | T4+ | ruína apagada com três encaixes | levar 3 rochas de gelo reativa: vira posto pela metade do preço | depois |
| 12 | Esconderijo pirata | D | T6+, piratas sempre | torres paradas em volta de um cofre | destruir as torres abre o cofre: sucata e contêiner de 5 prêmios | depois |
| 13 | Cardume de luzes | R | Nebulosa densa e Tempestade de íons | bolinhas que seguem a nave de longe | voar devagar perto delas por 10 s dá Sorte temporária no trecho | depois |
| 14 | Ninho de cometa | R | T5+, Campo de gelo | cometa parado com cauda curta | quebrar rende gelo puro em quantidade | 4 |
| 15 | Satélite antigo | R | qualquer | antena girando que transmite uma frase | tocar registra uma página no diário; todas juntas liberam uma pintura | depois |
| 16 | Campo minado | C | T5+ | rochas pequenas com brilho metálico regular | minas explodem ao chegar perto; o Detector mostra | 4 |
| 17 | Nuvem corrosiva | C | T6+ | névoa esverdeada parada | dentro, escudo e casco caem devagar; no centro, contêiner | 4 |
| 18 | Eco fantasma | S | T4+ | contêiner no radar que não está lá | perda de tempo; Detector nível 2 marca como eco | 4 |
| 19 | Leviatã adormecido | S | T7+ | rocha gigante que "respira" (escala oscila) | mexer acorda e solta chuva local de meteoritos, com cristal | depois |
| 20 | Parasita de casco | C | T6+ | rocha com manchas que se movem | enganchar prende o parasita: combustível em dobro até a próxima doca | 4 |
| 21 | Clareira escondida | R | bordas da faixa (linhas 0 e 3) | anel de rochas denso demais para passar | quebrar o anel leva a um bolsão com 2 contêineres | depois |
| 22 | Doca fantasma | D | T8 | doca idêntica à Doca 7 no fim do cinturão | ancorar dá um prêmio único por cinturão ou dispara a maior onda do jogo, conforme a semente | depois |
