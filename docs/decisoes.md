# Decisões

Registro das decisões do Luiz durante o protótipo, com o motivo quando houve.

## Identidade visual

- Naves em **3D em tempo real** (não sprites pré-renderizados).
- **Casco por jogador**: cada nave tem semente própria por save.
- **Pinturas** são as facções, compradas no Hangar com créditos e cristal.
- Removida a cidade à esquerda da fase; a doca virou um hangar modelado.
- Fogo dos meteoros com a mesma técnica facetada dos asteroides.

## HUD e controles

- Cartão do HUD enxuto. Desligados por padrão: nome e nível da nave, indicadores de reboque e peso, sorte, valor estimado da carga.
- Notificações não podem obstruir a tela: feed compacto, faixa de eventos e dicas no próprio botão.
- Botão de ancorar embaixo e centralizado no toque.
- Vespa: no desktop, o alvo preferido é o mais próximo do mouse; mísseis saem em cone aleatório à frente.

## Virada para cozy game (2026-12-18)

O Tetherfall Cozy nasceu como cópia do Tetherfall (roguelike por contratos). Decisões do Luiz para a nova direção:

- **Mapa contínuo único**: um cinturão só, sem setores separados nem telas de carga. O jogador limpa tudo numa partida que não acaba por falha.
- **Combate opcional**: piratas só em trechos marcados, que valem a pena (veios mais ricos, sucata de nave abatida, mais contêineres). Meteoros continuam, com frequência diferente por trecho. **Trincas suavizadas**, para dar mais liberdade ao jogador.
- **Minérios como moeda**: créditos mais estoque de gelo, irídio, cristal e sucata, cada um pagando um tipo de melhoria.
- **Contratos removidos**, junto com a loja temporária da doca, o prazo e as notas. Upgrades só permanentes (Hangar, árvore e Oficina), comprados na doca a qualquer hora.

Detalhes que vieram junto:

- Save próprio (`tfc_`) e nome "Tetherfall Cozy", para conviver com o original no mesmo domínio.
- Morte e falta de combustível sem custo: a nave volta à doca e a carga fica no espaço.
- Evoluções de módulo saíram com a loja; voltam pela Oficina se fizer falta (backlog).
- O primeiro trecho é sempre calmo, para o começo ser tranquilo.
- Só a doca inicial abre clareira na geração; posto construído depois não muda os blocos.

## Coleta (2026-12-18)

Melhorias para aumentar a capacidade de coletar recursos. Decisões do Luiz:

- **Frentes:** mais carga por viagem, viagens mais curtas e coleta automática. "Mais valor por tonelada" (refinaria, beneficiamento) ficou para depois.
- **Onde:** Oficina (global) e árvore, com nós novos na Mula e no Cargueiro, as naves de carga.
- **Tudo depende de compra:** nenhuma facilidade vem por padrão. A flag só libera o item para compra; sem comprar, a nave e a doca ficam como antes.
- **Rota comercial no lugar do salto pago a partir do espaço:** em vez de viagem rápida fora da doca, um drone cargueiro por trecho, em sequência a partir da doca (nível 1 no trecho 2, nível 2 no trecho 3...).
- **A rota só trabalha com o jogo aberto e só recolhe peças soltas** que o jogador quebrou e deixou. Asteroide intacto continua sendo trabalho do jogador, e não há renda offline.
- **Raio trator** só pega peça já quebrada e só nos blocos carregados: é "solte perto da doca e siga", não coleta passiva.

## Drone courier no lugar da cápsula (2026-12-22)

A cápsula do nano sumia com o compartimento cheio e creditava na hora, com perda. Não havia nada no mundo. Decisões do Luiz:

- **Um drone de verdade** leva a carga até a doca e volta. Enquanto está fora, o compartimento enche de novo e espera.
- **Sem perda**: o custo é o tempo de viagem e a carga que o drone leva. Os níveis aumentam a velocidade e a carga por viagem.
- **Parte** com o compartimento cheio ou quando já há carga para encher o drone.
- **Intocável**: piratas e meteoros não o atingem, combinando com o jogo sem falha.
- **A peça de ponta** do ramo Prospecção (Enxame-rainha) dá um segundo drone.
- A peça manteve o id `capsula` e a flag `colCaps`, para não mexer em saves e árvores; a origem do ganho na telemetria continua `capsula`.

## Áudio (2026-12-18)

- **Trilha lo-fi** no espírito da Lofi Girl: uma faixa por bioma, uma para a doca e menus, e duas de perigo (ataque pirata e chuva de meteoros) que entram por cima do bioma e devolvem a vez na posição em que ele parou.
- **Síntese procedural** em vez de gravação: um script Node gera tudo, determinístico e ajustável por parâmetro, sem dependências (roda até no Electron do VS Code).
- **WAV 22.050 Hz mono 16 bit**: o lo-fi não precisa dos agudos, e o arquivo fica a um quarto do estéreo 44,1 kHz. Mesmo assim são cerca de 40 MB de música, então cada faixa é baixada só quando vai tocar.
- **`audio/` fora do git**: é saída do gerador; o workflow gera antes dos testes e do deploy.
- **Tonalidades compatíveis com a pentatônica de Dó** em todas as faixas, para os efeitos tonais nunca desafinarem contra a música.
- **Bipe sintetizado como reserva**: toda chamada é `sfx('id')||snd(...)`, e a flag `sfxWav` volta aos bipes.

## Trilha híbrida lo-fi e synthwave (2026-12-22)

- **Referência nova**: o "synthwave radio" da Lofi Girl, além do jazz hop. A trilha ganha ritmo reto, caixa gated, baixo em colcheias, arpejos, pads com chorus e melodia em gancho repetido, sem perder a fita e o vinil.
- **Dose por faixa**, não troca total: a doca e o cemitério seguem quase lo-fi (swing leve, Rhodes, feltro); gelo, nebulosa, gigante e chuva ficam no meio; ferro, íons e piratas são os mais synthwave. Assim o jogo muda de clima por bioma e a doca continua "casa".
- **Doca sem melodia**: o gancho em semínimas retas ficou quadrado e cansativo; como o jogador passa muito tempo nos menus, a doca é só fundo (acordes, baixo, vassourinha e arpejo baixo).
- **Harmonia mais simples**: tríades, sus e add9 no lugar de boa parte das 9ª e 13ª, e progressões diretas (Am F C G no ferro). Os tons não mudaram, e os efeitos seguem afinados.
- **Gancho repetido**: a melodia é um motivo de 2 compassos que volta igual, só reencaixado no acorde; é o que torna a faixa reconhecível num loop de 1,5 minuto.
- **Andamentos de 64 a 100 BPM** (antes 60 a 92): as faixas encurtam um pouco, e a música soma cerca de 37 MB.
- **Sem flag no jogo**: a música é asset gerado; comparar versões é gerar cada uma numa pasta (`--out`).

## Abertura cozy (2026-12-18)

A tela inicial ainda era a do roguelike (neon, piratas atirando, meteoros em chamas). Decisões do Luiz:

- **Nome**: continua só "Tetherfall"; o tom cozy vem da letra, das cores e da cena.
- **Estilo**: noite estrelada aconchegante. Fundo escuro mantido, neon trocado por âmbar e creme, letra arredondada (Fredoka).
- **Cena**: doca e reboque calmo, sem combate; meteoros viraram estrelas cadentes.
- **Junto**: ícone do app, textos da abertura e transição ao começar (a câmera desce até a nave).
- Fora desta etapa: levar a paleta para doca, Hangar e Oficina, e música de menu.

## Oficina e árvore fundidas (2026-12-21)

Havia dois sistemas de upgrade paralelos (Oficina global em lista e árvore por nave), com vários efeitos repetidos. Decisões do Luiz:

- **Tela única**: a árvore virou a Oficina. Os itens da antiga Oficina são ramos globais, **Frota** e **Coleta**, presentes na árvore de toda nave; o que se compra neles vale para todas. Dois ramos em vez de um para caber no celular.
- **Duplicatas fundidas**: casco, tanque, propulsor, guindaste, ganchos extras, porões da Mula e do Cargueiro, lastro, drone coletor de bordo e o ramo Sensores saíram das naves. O item global que ficou ganhou os níveis dos absorvidos, com o efeito por nível recalculado para o total ficar perto do antigo.
- **Ficam como identidade de nave**: Esquiva e Pós-combustão da Vespa, Trevo e Prospector (Sorte é outro mecanismo que a Sonda).
- **Save apagado**: o jogo não foi publicado, então não há migração; a versão do save subiu para 3.

## Oficina pelo lugar da peça (2026-12-21)

A fusão deixou a árvore com vocabulário de RPG (Cadência, Trevo, Contrato de caça), ramos de sobra ("Nave", "Carga" com retrofoguete), globais que eram peças físicas e custo pelo tipo do ramo, não pela peça. Decisões do Luiz:

- **Peça instalada na nave é da nave**, inclusive as que eram globais: Blindagem, Escudo, Drone de escolta, Tanque, Turbo, Porão, Guincho, Gancho, Estabilizador, Compartimento nano, Drone coletor e Cápsula. A classe decide quais peças existem e quantos níveis cada uma tem; é isso que dá identidade (Cargueiro com porão 6, Vespa com escudo 5, Aríete com blindagem 7).
- **Global só o que é da estação**, num ramo: **Doca 7**. Radar virou Rede de radar (o dado aparece no mapa), Sonda de prospecção virou Sonda de levantamento (sonda da estação, separada da Sorte), Seguro é serviço; Raio trator e Rota comercial já eram da doca.
- **Seis abas iguais em toda nave**: Ferramenta, Reboque, Casco, Motor, Prospecção e Doca 7, cada uma presa à parte da nave onde a peça vai. Visual blueprint mantido.
- **Custo pelo material da peça**: irídio para metal, gelo para fluido e propulsão, cristal para óptica e eletrônica, sucata para drones.
- **Combate não é só opcional**: nos trechos distantes ele vem sem escolha. A arma vira ferramenta de mineração, mas a descrição diz o efeito na rocha e no pirata.
- **Vespa** focada em exploração, combate e escudo: escudo até 5, Regenerador de escudo (o mecanismo existia sem compra), tanque 5, turbo 6 (absorve a Esquiva) e Varredura longa, que mostra riqueza dos trechos e contêineres no mapa.
- **Contexto por linha de catálogo**, sem personagem: cada peça tem uma frase curta de onde vem. O detalhe mostra o valor de hoje e o do próximo nível.
- **Sem desconto para repetir peça em outra nave** ("molde arquivado" foi proposto e recusado): cada nave paga as suas.
- Save sobe para `v:4`, sem migração (jogo não publicado).

## Oficina mais funda (2026-12-21)

Os ramos eram rasos (3 a 7 peças, quase todas a 1 ou 2 passos do início) e as peças fortes de cada classe eram um nó só com muitos níveis. Faltava algo "lá na frente" para buscar. Decisões do Luiz:

- **Evoluções**: peça com mais de 3 níveis vira uma cadeia de peças com o mesmo efeito por nível e nome mais chamativo (Blindagem → Couraça de irídio → Casco de fortaleza). Total de níveis, custo e encaixes iguais aos de antes; a árvore fica mais funda e cada passo tem nome.
- **Peças de ponta**: uma peça nova no fim de cada ramo da nave, cara, em cristal, com efeito combinado forte. Ficam visíveis (trancadas) desde o começo, como meta.
- **Abrem pelo nível da nave** (9 e 10), como as outras peças. Recusado: abrir por níveis comprados no ramo ou pelo progresso do cinturão.
- **Nível máximo da nave continua 10**; maestria sem fim e mais níveis nas peças atuais ficaram de fora.
- Peça de ponta não sai como prêmio de contêiner: é meta, não sorte.
- Save sem subir a versão: `evFix` passa os níveis a mais para a evolução seguinte.

## Fluxo manual (2026-12-21)

O Fluxo ligava sozinho na quebra seguinte à barra cheia e deixava o tempo a 60%: sem aviso, o jogo parecia travado. Decisões do Luiz:

- **Só liga pelo jogador**: botão FLUXO e tecla R. A barra cheia espera.
- **Câmera lenta saiu do Fluxo básico** e virou uma das duas escolhas finais do ramo (Tempo lento ou Sobrecarga).
- **Ramo próprio por nave**, com 4 peças (6 níveis) antes da escolha. Recusado: ramo global como a Doca 7.

## Encomendas da doca (2026-12-22)

Só rocha e destroço pagavam créditos, e quem minerava gelo, irídio e cristal ficava sem crédito para níveis, peças e postos. Decisão do Luiz: **encomendas** em cada doca e posto.

- **Pedido em vez de venda livre**: um mercado aberto transformaria todo minério em créditos e apagaria o papel de cada um. A encomenda limita o volume (3 vagas e espera de 3 min de voo por vaga), dá um objetivo leve e um motivo para visitar os postos.
- **Sem prazo**: o pedido fica até o jogador cumprir, como pede o cozy. A espera conta só o tempo de voo, para ancorar e sair não renovar pedidos.
- **Pelo estoque, não pela carga**: o minério já entregue fica guardado e o jogador decide quando trocar.
- Recusados, por ora: frete automático em toda entrega e mercado com preço por posto.

## Encomendas entre estações (2026-12-22)

A encomenda trocava estoque por créditos na própria doca, sem voo nem risco. Decisões do Luiz:

- **Substituir**: toda encomenda passa a ser frete de uma estação para outra. O pedido na mesma doca saiu.
- **Caixa no cabo**: aceitar põe uma caixa que o jogador reboca até o destino, com trinca, pirata e meteoro. A viagem rápida não leva a caixa. Recusado: manifesto abstrato no porão, sem risco.
- **Desbloqueio pelo posto**: só com um posto em outro trecho; os destinos são as estações já construídas. Recusado: abrir ao descobrir um trecho.
- **Consequência**: antes do primeiro posto o estoque só vira crédito pelo comerciante (trechos 3 a 6). O primeiro posto passa a ser também o marco que abre o frete.
- **Modificadores** (pedido do Luiz): urgente, frágil, visada e pesada, cada um com flag. O urgente não tem prazo nem falha, para seguir o cozy: atrasar só perde o bônus. A visada reaproveita a emboscada do sinal falso (piratas que pagam em dobro) e só sai em caminho com piratas.
- **A confirmar** (modificadores): chance de 40% por pedido; bônus de 60% (urgente), 50% (frágil e pesada) e 80% (visada); a frágil também não se parte; a emboscada da visada não traz chefe (até 5 piratas).
- **A confirmar** (escolhas da implementação): a caixa trinca mas não se parte (para em `crackMax` − 1), para não perder o frete; desistir devolve o minério; o bônus por distância (`encD`, 25% por trecho) substitui o frete de fronteira na encomenda; o minério e o tamanho do pedido usam o trecho mais distante entre origem e destino.

## Robôs de reparo e reparo mais barato (2026-12-22)

Pagar o casco a cada volta à doca cobrava imposto de quem só minera. Decisão do Luiz: **robôs de reparo** na Doca 7, gratuitos no uso, e o reparo pago caiu de 3 para 1,5 cr por ponto.

- **Ao ancorar, não em voo**: o conserto acontece onde o reparo já acontecia, e a nave não se cura no meio de um ataque.
- **Compra única por nível**: o robô custa como as outras melhorias da Doca 7 (créditos e sucata); depois disso o conserto não cobra nada. Nível 3 conserta tudo e tira o reparo pago da rotina.

## Exploração (2026-12-22)

O perigo de cada trecho era sorteado (um trecho distante podia ser mais calmo que um próximo) e só a riqueza pagava a viagem longa. Decisões do Luiz:

- **Escada garantida**: cada trecho é no mínimo tão perigoso quanto o anterior e o trecho 8 é sempre o mais difícil. O sorteio só escolhe o tipo de perigo (piratas ou meteoros). Recusado: tendência com variação (respiro).
- **Mesmo tamanho**: 8 trechos de 40 × 4 blocos. Recusados: fronteira de trechos extras além do cinturão e cinturão mais longo.
- **A distância paga**: frete maior nos postos distantes, contêiner melhor pelo trecho de origem e prêmio na primeira entrada de cada trecho. O frete pede posto, para a viagem longa virar base avançada e não só ida e volta.
- **Névoa no mapa**: trecho não explorado mostra só o perigo, para a descoberta ter o que revelar.
- **Armadilhas dos segredos**: de susto (emboscada, chuva, teleporte) ou de custo leve (tempo, combustível, casco, parte da carga presa). Nunca tiram estoque, créditos ou peças, e sempre têm sinal antes. Brainstorm em `docs/segredos.md`.
- **Save**: a escada é gravada no cinturão ao criá-lo; o cinturão já salvo segue com o sorteio antigo, sem apagar nada.
- **Segredos, primeiro corte** (plano aprovado): 8 tipos e a carta. Segredo não muda os blocos da semente: entra por cima, com sorteio próprio, e só em bloco gerado de novo.
- **A confirmar** (escolhas da implementação): a coleta automática não pega corpo de segredo, para a descoberta ser do jogador; mina solta a tempo rende sucata, para prestar atenção ao sinal ser recompensado e não só poupado.
- **A confirmar** (traços): o plano punha o traço só onde piratas e meteoros já estão no teto, o que com `dzMax` 4 só valeria no trecho 8. Ficou um traço em todo trecho do 3 em diante, com força crescente pela distância, sem mexer na escada.
- **A confirmar** (fase 4): o "veio-mãe que não cabe no cabo" virou o colosso, rocha de raio 150 que se reboca como as outras, para não criar regra nova de cabo. A nuvem corrosiva só tira casco (o escudo absorve antes, como em qualquer dano). Rocha de segredo partida por trincas no cabo passa a soltar o prêmio do segredo, em vez de virar pedaços de rocha comum.

## Comerciante itinerante (2026-12-22)

Os trechos do meio só ofereciam rocha, segredos e frete de posto, e as encomendas eram o único jeito de trocar estoque por créditos. Decisões do Luiz:

- **Trechos do meio** (3 a 6): longe o bastante da Doca 7 para pedir viagem, antes da fronteira dura. Recusados: fronteira entre trechos e trechos sem posto.
- **Loja de 5 vagas sorteadas** entre venda e compra de minério, peças e itens raros. Recusado: câmbio direto de minério por minério e doca móvel que recebe carga.
- **Salta pelo tempo de voo**, sorteado pela semente: não anda com o jogo fechado nem no menu. Recusados: viajar voando entre paradas (código de rota e carga de blocos) e sumir depois da compra.
- **Boato no mapa**: o mapa do cinturão diz o trecho; o ponto do comerciante só aparece depois de visto na parada, para achar ser um pequeno passeio. O boato começou no menu da doca e passou para o mapa, onde o jogador já planeja a viagem. Recusados: ponto no mapa sempre e só com Rede de radar.
- **A confirmar** (escolhas da implementação): a peça com desconto vale para a nave em uso quando a parada começou; compra paga 1,3 × o preço do minério, abaixo da encomenda (1,5), porque não tem espera; o contêiner comprado abre na hora com o bônus de fronteira do trecho dele.

## Cenário

- Bioma é **só visual**.
- Começar com **7 biomas** bem feitos.
- **Sem galeria** de setores. Os cartões-postais eram do quadro de contratos e hoje só servem aos testes (candidatos ao mapa).
- Desempenho em aparelho fraco não é prioridade agora; tudo pode ser desligado nas configurações.
- Astros com variação de paleta, parâmetros por tipo, fase e luas.

## Repositório

- Exportado como **arquivo único**, igual ao protótipo publicado. Depois dividido em `css/` e `js/` (45 arquivos, um assunto por arquivo) para facilitar a manutenção por pessoas e por IA.
- **Sem build e sem ES modules**: scripts clássicos carregados em ordem. Mantém `file://` e o deploy simples; o estado compartilhado (`G`, `M`, `mode`) não poderia ser reatribuído via `import`.
- A divisão foi mecânica (fatias contíguas na ordem original, conferidas byte a byte). Arrumar fronteiras, dividir o CSS e quebrar funções longas ficaram para etapas seguintes, cada uma com testes.
- Produção em `main` (raiz do Pages) e homologação em `develop` (`/hml/`), no mesmo repositório, com saves separados.
- **PWA**: `manifest.webmanifest` (paisagem, tela cheia) e `sw.js` com rede primeiro e cache só como reserva offline, para nunca servir versão velha. Cada ambiente tem escopo, cache e nome de app próprios (`Tetherfall hml`).
