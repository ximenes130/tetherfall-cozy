# Backlog

Pendências e ideias, em ordem sugerida. Marque `[x]` ao concluir e registre no `CHANGELOG.md`.

## Projeto

- [ ] Criar o repositório próprio (`scripts/setup-github.sh tetherfall-cozy`) e trocar o `origin`, que ainda aponta para o Tetherfall original. O script recusa enviar se o `origin` for de outro repositório.
- [ ] Rodar `npm test` com o Playwright de verdade (a virada foi testada com um executor próprio sobre o Edge, sem npm na máquina).

## Código

- [x] **Dividir o `index.html` em arquivos** (sem build): `css/` e `js/`, carregados em ordem.
- [x] Modularização, fase 2 (fronteiras) e fase 3 (legibilidade).
- [ ] Opcional: dividir `js/gen/estaleiro.js` (46 KB) em `gen/rng.js`, `gen/malha.js`, `gen/tipos.js`, `gen/faccoes.js`, mantendo `GEN.generate` e `GEN.mkRng`.
- [ ] Limpar constantes de `C` que eram dos contratos (`turns`, `maxFail`, `taxBase`, `taxG`, `rerollBase`, `repairCost`), sem uso hoje, e o `nextSec` dos outdoors do Hangar.
- [ ] Medir o tamanho do `tf_belt` com o cinturão inteiro mexido (estimativa: até 500 KB) e comprimir os vértices se passar disso.

## Áudio

- [ ] Ouvir as faixas e efeitos no celular (`audio/index.html` na homologação) e ajustar mixagem (`MIX`), andamento e timbres pelo ouvido.
- [ ] Camadas dinâmicas (stems): bateria e melodia que entram e saem conforme a ação, sem trocar de faixa.
- [ ] Converter para Opus ou AAC se o peso incomodar (40 MB em WAV); o gerador continua produzindo WAV como master.
- [ ] Faixa própria para o Hangar e variações por trecho do mesmo bioma (outra semente, mesma tonalidade).
- [ ] Som ambiente por bioma (vento solar, estática, zumbido do gigante) em camada separada da música.

## Jogo

- [ ] **Balancear** com a telemetria do cinturão: minério por hora, tempo por trecho e gasto por categoria. Rocha rende pouco (1 cr/t); conferir se níveis e Oficina (ramos da nave e globais) têm ritmo bom do trecho 1 ao 8.
- [ ] **Custo das peças por nave**: as peças que eram globais agora se compram em cada nave (×1,45 por nível, material pela peça). Conferir com a telemetria se trocar de nave não vira moagem e se a sucata dos drones não força combate cedo demais.
- [x] ~~Ramos da nave mais magros~~: resolvido com as peças por nave (ver `docs/decisoes.md`, "Oficina pelo lugar da peça").
- [ ] **Níveis por classe**: a tabela de `kit` em `js/dados/naves.js` é um primeiro chute; ajustar com o tempo de jogo de cada nave.
- [ ] **Evoluções de módulo pela Oficina** (saíram com a loja da doca).
- [x] **Exploração, fase 1**: escada de perigo, frete de fronteira, contêiner de fronteira, descoberta e névoa no mapa.
- [x] **Exploração, fase 2: segredos** (8 tipos e a carta), regras em `docs/segredos.md`.
- [ ] Segredos: pintura exclusiva da nave abandonada (precisa de pintura nova em `LIV`) e forma da nave sorteada pela semente (hoje muda a cada geração do bloco).
- [x] **Exploração, fase 3: traços de trecho**: correnteza, tempestade solar e nebulosa espessa, um por trecho a partir do 3 (ver `docs/segredos.md`).
- [ ] Traços que ficaram de fora: campo minado e gelo que não reabastece.
- [x] **Exploração, fase 4**: Detector de anomalias (Doca 7), Varredura longa nível 3 e seis segredos novos (cometa, colosso, eco, minas, nuvem, parasita).
- [ ] Segredos que ficaram de fora: estação dormente, esconderijo pirata, cardume de luzes, satélite antigo, leviatã adormecido, clareira escondida e doca fantasma (`docs/segredos.md`).
- [ ] **Balancear a exploração** com a telemetria (origens `fronteira` e `descoberta`, tempo por trecho): `dzK`, `frK`, `boxFr`, `dsc`.
- [ ] **Novo cinturão com variação** (NG+): cinturão mais longo, trechos mais perigosos ou traços novos a cada volta.
- [ ] Mapa: cartão-postal do trecho (`postcard`) ao tocar no cartão; tocar no mapa para marcar destino com seta no HUD.
- [x] ~~Viagem rápida também a partir do espaço~~: substituída pela Rota comercial da Oficina (ver `docs/decisoes.md`).
- [ ] **Balancear a coleta** com a telemetria por origem: custo e força de porão, drones, trator, cápsula e rota comercial; conferir se a rota não substitui o jogador.
- [ ] **Balancear as encomendas** com a telemetria (origem `encomenda`): prêmio `encK`, bônus por distância `encD`, espera `encCd`, tamanho dos pedidos e da caixa, chance e bônus dos modificadores (`encXP`, `encUB`, `encUT`, `encFB`, `encFL`, `encVB`, `encPB`, `encPM`). Conferir se o crédito delas não deixa a rocha irrelevante e se o começo sem encomenda (antes do primeiro posto) não fica sem crédito.
- [ ] Encomendas: mostrar no mapa quantos pedidos abertos cada posto tem (hoje mostra só os fretes a entregar).
- [ ] **Balancear o comerciante** com a telemetria (origem e gasto `comerciante`, `G.stats.mc`): preços `mcV` e `mcC`, desconto `mcD`, tempo por parada `mcT` e pesos das vagas (`MCK`). Conferir se a compra não esvazia as encomendas.
- [ ] Comerciante: pintura exclusiva à venda (precisa de pintura nova em `LIV`) e encomenda própria dele, com prazo até partir.
- [ ] **Valor por tonelada**: refinaria (rocha paga mais créditos), beneficiamento (+% de minério entregue), recuperação de peça partida.
- [ ] Rota comercial offline, com teto de horas (hoje só com o jogo aberto).
- [x] Contêiner de trecho perigoso com prêmio melhor (contêiner de fronteira).
- [ ] Rever a frequência de planetas rochosos muito escuros (fase com luz por trás).
- [ ] Medir desempenho do cenário, do 3D e da carga de blocos em aparelhos reais (o teste usa WebGL por software).
- [ ] Subtipos de astro: planeta oceânico, vulcânico com brilho nas fendas, cometa gigante.
