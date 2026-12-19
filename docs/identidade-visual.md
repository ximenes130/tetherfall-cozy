# Identidade visual

Base: o artifact "Estaleiro Low Poly" do Luiz (gerador de naves low poly por semente). Tudo pode ser desligado no grupo "Identidade visual" das configurações.

## Abertura e logo

Tom de noite estrelada aconchegante, para combinar com o jogo cozy. Só a tela inicial e o ícone usam esta paleta; doca, Hangar e Oficina seguem como estão.

- **Paleta**: creme `#fff1dc` (letras), âmbar `#ffcf8a` (cabo, acentos, botão Começar), ameixa `#2a1a24` e `#5a3346` (texto sobre âmbar, sombra da logo), rosa `#f4a6b8` (planeta, luzes da doca), fundo de `#0d0a14` a `#2a1a2c`. Rochas decorativas em cinza quente; só o bloco rebocado é gelo (ciano), por ser minério.
- **Logo**: "Tetherfall" em Fredoka 700, creme com sombra ameixa e brilho âmbar. Do último "l" pende um cabo âmbar com uma rochinha e uma estrela que pisca (SVG no `h1`, balanço suave, parado com movimento reduzido).
- **Cena de fundo** (`drawAttract` em `js/render/desenho.js`): céu, estrelas fixas e planeta em crescente com anel em cache por tamanho de tela (`atrBg`); estrelas que piscam devagar; estrelas cadentes; rochas à deriva; doca com janelas acesas (`atrDock`); dois drones indo e voltando; a nave do jogador sai da doca, engata um bloco de gelo, volta rebocando e entrega (`atrTow`). Sem piratas, tiros nem meteoros em chamas. Com movimento reduzido, sem cintilação, drones e estrelas cadentes, e o reboque fica mais lento.
- **Transição**: ao começar ou continuar (não ao voltar da pausa), a câmera desce até a nave em `introT` segundos (2,2 por padrão) e um véu ameixa clareia (`G.intro`, `drawIntro`). Flag `intro` no grupo Identidade visual; desligada também com movimento reduzido.
- **Ícone** (`icons/icone.svg`, PNG 512, 192 e 180 gerados a partir dele): nave creme rebocando um bloco de gelo por cabo âmbar, diante de um planeta quente, tudo dentro da zona segura do `maskable`.

## Naves (3D em tempo real)

- Cascos gerados por `GEN.generate` a partir de uma semente própria de cada nave em cada save (`M.s[id].seed`).
- Renderização: `R3` desenha cada nave num WebGL offscreen com câmera ortográfica vista de cima e cola o recorte no canvas 2D, com brilho ciano (jogador) ou vermelho (piratas). Modelos ficam em cache e são clonados. Resolução reduzida em telas densas (`r3q`).
- Mapeamento: Pardal → caçador, Mula → cargueiro leve, Vespa → interceptador, Aríete → bombardeiro com broca, Broca → batedor, Cargueiro → cargueiro. Só o Aríete leva a broca no nariz; nas outras naves do jogador ela é tirada mesmo na pintura Cinturão (piratas continuam sorteando).
- Piratas: Batedor → batedor, Caçador → interceptador, Fragata → bombardeiro, Couraçado → nave de guerra, sempre na facção do setor.
- **Pinturas**: facções compradas no Hangar com créditos e cristal (Cinturão grátis; Rebeldes, Caçadores, Coalizão, Neon e Corp em preço crescente).

## Hangar 3D

Plataforma com grade, cidade em blocos, outdoors holográficos e rotação por arrasto. A árvore de módulos tem prévia 3D da nave.

## Mundo low poly

- Asteroides facetados (`facetPoly`, `facetBody`) com luz do setor; meteoros com fogo facetado.
- Doca 7: modelo 3D de hangar renderizado uma vez por setor (`stationBuild`) com sombras e luzes piscando.

## Cenário procedural por setor (só visual)

Cada trecho do cinturão gera um cenário pela semente do trecho (`mkVis`). Não afeta a jogabilidade. Ao cruzar de um trecho para outro, o fundo troca com transição de 1,5 s e cada rocha usa a cor do trecho onde está.

| Bioma | Paleta | Astros possíveis | Partículas | Eventos | Estruturas |
|---|---|---|---|---|---|
| Campo de gelo | azul e branco | lua, planeta de gelo, nenhum | brilho | aurora, cometa | anel, estação |
| Nebulosa densa | magenta, violeta, ciano | estrela, buraco negro, nenhum | poeira | raios, cometa | estação |
| Cinturão de ferro | ferrugem e laranja | planeta vermelho, lua, estrela | brasas | tráfego, cometa | elevador, estação |
| Cemitério de naves | cinza e âmbar | rochoso, lua, nenhum | estilhaços | tráfego, cometa | cascos GEN, estação |
| Órbita de gigante | creme, ocre, azul | gigante gasoso com anéis | névoa | aurora, cometa | anel, estação |
| Vazio profundo | quase preto com neon | buraco negro, nenhum, lua | pontos de neon | cometa | estação |
| Tempestade de íons | verde e turquesa | gigante verde, estrela | poeira | raios, aurora | elevador |

Camadas, do fundo para a frente:

1. **Céu**: ruído FBM com distorção de domínio (384x216, ampliado), brilho limitado; estrelas e vinheta. Gerado uma vez por setor e tamanho de tela.
2. **Astro**: pintado pixel a pixel. Parâmetros por setor (`mkAP`): desvio de paleta (matiz, saturação, brilho e tom do bioma), faixas e tempestades do gigante, anéis (largura, divisões, opacidade), crateras, mares, fendas e calotas, tipo de estrela (comum, anã vermelha, branca, binária), disco do buraco negro, fase (luz vindo de trás) e até 3 luas.
3. **Estruturas**: fragmento de anel, estação abandonada girando, elevador espacial com cabines, cascos GEN projetados de cima. Paralaxe 0,05.
4. **Rochas**: formato (vértices, irregularidade, alongamento), paleta e detalhes de superfície por bioma (crateras, brilho de gelo, ferrugem, veios, placas), nunca nas cores dos minérios.
5. **Primeiro plano**: partículas com paralaxe 1,3; a Correnteza estica as partículas no sentido do fluxo.
6. **Luz do setor**: direção e cor aplicadas a rochas, meteoros, naves 3D e Doca 7. Com estrela, a luz vem dela. Na Tempestade solar, um clarão vem da mesma direção.

Cartões-postais (192x96) do setor eram das ofertas do quadro de contratos; hoje estão sem uso na interface.

Configurações: `scene` (cenário procedural) e `ambient` (partículas e eventos). A preferência de movimento reduzido do sistema desliga partículas e eventos.
