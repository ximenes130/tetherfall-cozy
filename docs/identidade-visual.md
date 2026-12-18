# Identidade visual

Base: o artifact "Estaleiro Low Poly" do Luiz (gerador de naves low poly por semente). Tudo pode ser desligado no grupo "Identidade visual" das configurações.

## Naves (3D em tempo real)

- Cascos gerados por `GEN.generate` a partir de uma semente própria de cada nave em cada save (`M.s[id].seed`).
- Renderização: `R3` desenha cada nave num WebGL offscreen com câmera ortográfica vista de cima e cola o recorte no canvas 2D, com brilho ciano (jogador) ou vermelho (piratas). Modelos ficam em cache e são clonados. Resolução reduzida em telas densas (`r3q`).
- Mapeamento: Pardal → caçador, Mula → cargueiro leve, Vespa → interceptador, Aríete → bombardeiro com broca, Broca → batedor com broca, Cargueiro → cargueiro.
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
