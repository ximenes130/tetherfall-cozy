// Árvores das 6 naves, ramo a ramo pelo lugar da peça (ferramenta, reboque, casco, motor, prospecção, mais a Doca 7), e as naves (SHIPS).
// Expõe: VR, VA, VD, leit, BRS, kit, TREE_P, TREE_M, TREE_V, TREE_B, TREE_C, TREE_A, SHIPS, SHIP_IDS, TREE, TNODES
/* atributos mostrados antes e depois nos nós de ferramenta */
const VR=[['rate','Cadência','/s']],VA=[['range','Alcance','']],VD=[['dmg','Dano','']];
/* Leitor de fendas (crítico): mesma peça na ferramenta de várias naves */
function leit(lv,req){return{id:'leit',mod:'olho',flag:'crit',req,n:'Leitor de fendas',d:'+4% de chance de crítico: o disparo acha o ponto fraco da rocha ou do casco pirata.',h:'Câmera de fenda que marca onde a rocha vai ceder.',c:40,m:'cry',lv,f:P=>P.critB+=4,v:[['critB','Crítico extra','%']]}}
/* ramos de peças compartilhadas: chave, nome curto da coluna (0: o mesmo), nome, subtítulo, peças na ordem */
const BRS=[
 ['reb','Reboq.','Reboque','Tudo que segura a carga entre o asteroide e a doca.',['cabo','amort','aco','porao','guincho','gancho','estab','nanot']],
 ['cas',0,'Casco','O que a nave aguenta: pancada de rocha, meteoro e tiro pirata.',['blind','escudo','regen','drone','resso']],
 ['mot',0,'Motor','Combustível e propulsão: ir mais longe e voltar mais depressa com a carga.',['tanque','turbo','retro','fusao']],
 ['pro','Prosp.','Prospecção','Achar minério melhor e juntar as peças pequenas sem parar.',['espec','ima','comp','dcol','capsula','varre','rainha']]
];
/* árvore de uma nave: ferramenta própria, peças por classe (sp: id → níveis, ou [níveis, ajustes]; peça de ponta entra sozinha), peças extras por ramo (ex) e a Doca 7.
   Peça com mais de 3 níveis vira evoluções (pcs); o req da peça de ponta vai para a última evolução */
function kit(fer,sp,ex){for(const n of fer)n.m=n.m||'iri';const q=i=>sp[i]||(PEC[i].pt?1:0);
 const t=[{b:'Ferramenta',c:'Ferram.',k:'fer',s:'A ferramenta da nave: quebra rocha e, nos trechos distantes, defende a carga.',nodes:fer},
  ...BRS.map(([k,c,b,s,ids])=>({b,c:c||b,k,s,nodes:[...ids.filter(q).flatMap(i=>Array.isArray(sp[i])?pcs(i,sp[i][0],sp[i][1]):pcs(i,q(i))),...((ex||{})[k]||[])]})),DOCA],all=t.flatMap(x=>x.nodes);
 for(const n of all)if(n.pt&&n.req){let r=all.find(x=>x.id===n.req);while(r&&r.evN)r=all.find(x=>x.id===r.evN);if(r)n.req=r.id}return t}
const TREE_P=kit([
 {id:'cad1',mod:'cadencia',n:'Gatilho leve',d:'Dispara 20% mais rápido: quebra rocha mais depressa e segura piratas por mais tempo.',h:'Mola de gatilho afinada na bancada da Doca 7.',c:15,lv:1,f:P=>P.rate*=1.2,v:VR},
 {id:'alc',mod:'alcance',alt:'c1',req:'cad1',n:'Cano longo',d:'Alcance dos tiros +25%: abre rocha de longe, sem entrar no meio do campo.',h:'Cano de sonda geológica reaproveitado.',c:25,lv:2,f:P=>P.range*=1.25,v:VA},
 {id:'pes',mod:'pesada',alt:'c1',req:'cad1',n:'Projétil de tungstênio',d:'+1 de dano por tiro: rocha grande abre com menos tiros e pirata cai mais rápido.',h:'Ponta pesada de tungstênio, comprada a peso.',c:25,lv:2,f:P=>P.dmg+=1,v:VD},
 {id:'cad2',mod:'cadencia',req:'cad1',n:'Gatilho leve II',d:'Mais 20% de cadência.',h:'Segunda mola, mais fina.',c:40,lv:4,f:P=>P.rate*=1.2,v:VR},
 {id:'flx',mod:'fluxo',req:'cad1',n:'Fluxo rápido',d:'O Fluxo enche com 1 quebra limpa a menos.',h:'Quem pega o ritmo da quebra limpa entra no Fluxo mais cedo.',c:40,lv:6,f:P=>P.fluxN-=1,v:[['fluxN','Quebras para o Fluxo','']]},
 leit(7,'cad1'),
 {id:'cad3',mod:'cadencia',alt:'c2',req:'cad2',nw:1,n:'Gatilho leve III',d:'Mais 20% de cadência.',h:'Gatilho de competição, sem folga nenhuma.',c:55,lv:9,f:P=>P.rate*=1.2,v:VR},
 {id:'pes2',mod:'pesada',alt:'c2',req:'flx',nw:1,n:'Projétil de tungstênio II',d:'Mais +1 de dano por tiro.',h:'Núcleo maciço, para rocha que não quer abrir.',c:60,lv:9,f:P=>P.dmg+=1,v:VD},
 {id:'gem',mod:'cadencia',req:'cad2',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Canhão gêmeo',d:'Segundo cano em paralelo: cadência +25% e +1 de dano por tiro.',h:'Dois canos sincronizados pela mesma mola de gatilho.',f:P=>{P.rate*=1.25;P.dmg+=1},v:[...VR,...VD]}
],{cabo:1,amort:1,porao:3,guincho:2,gancho:2,estab:2,blind:4,escudo:2,drone:2,tanque:3,turbo:3,retro:1,espec:3,ima:5,comp:3,dcol:2,capsula:2});
const TREE_M=kit([
 {id:'arp1',mod:'cadencia',n:'Disparo rápido',d:'Dispara o arpão 25% mais rápido por nível.',h:'Câmara de ar comprimido com recarga dupla.',c:15,lv:1,max:2,lvs:[1,10],cs:[15,60],f:P=>P.rate*=1.25,v:VR},
 {id:'arpR',mod:'guindaste',req:'arp1',n:'Carretel',d:'Puxa as peças arpoadas 50% mais rápido: menos tempo parado no campo.',h:'Carretel de pesca de profundidade, adaptado.',c:20,lv:1,f:P=>P.reel*=1.5,v:[['reel','Carretel','']]},
 {id:'arpA',mod:'alcance',req:'arp1',n:'Cabo longo',d:'Alcance do arpão +25%: fisga a peça sem entrar no meio das rochas.',h:'Mais cem metros de cabo no tambor.',c:25,lv:3,f:P=>P.range*=1.25,v:VA},
 {id:'arpD',mod:'pesada',req:'arpR',n:'Ponta de tungstênio',d:'+1 de dano por disparo: abre rocha e fura casco pirata com menos tiros.',h:'Ponta trocável, afiada na doca.',c:40,lv:4,f:P=>P.dmg+=1,v:VD},
 {id:'arpM',mod:'perfurante',req:'arpA',n:'Arpão perfurante',d:'O arpão atravessa 1 asteroide antes de parar.',h:'Haste fina que passa pela rocha mole.',c:40,lv:6,f:P=>P.pierce+=1,v:[['pierce','Atravessa','']]},
 {id:'arpX',mod:'sobrecarga',req:'arpD',n:'Carga de demolição',d:'O impacto abala tudo num raio de 35: racha as rochas vizinhas e fere piratas por perto.',h:'Carga de pedreira presa na ponta do arpão.',c:55,lv:8,f:P=>{P.splash=Math.max(P.splash,35)}},
 leit(8,'arp1'),
 {id:'arpG',mod:'perfurante',req:'arpM',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Arpão de garra dupla',d:'O arpão atravessa mais 1 asteroide e o carretel puxa 50% mais rápido.',h:'Duas pontas na mesma haste: fisga as peças em fila.',f:P=>{P.pierce+=1;P.reel*=1.5},v:[['pierce','Atravessa',''],['reel','Carretel','']]}
],{cabo:1,amort:1,aco:1,porao:5,guincho:4,gancho:4,estab:3,blind:4,escudo:1,drone:1,tanque:4,turbo:2,retro:1,espec:2,ima:[5,{lv:2}],comp:3,dcol:3,capsula:3});
const TREE_V=kit([
 {id:'ms1',mod:'cadencia',n:'Lançador rápido',d:'Lança mísseis 25% mais rápido por nível.',h:'Trilho duplo de carga, recarrega enquanto o outro dispara.',c:15,lv:1,max:2,lvs:[1,10],cs:[15,60],f:P=>P.rate*=1.25,v:VR},
 {id:'msS',mod:'alcance',req:'ms1',n:'Rastreio',d:'Mísseis viram 50% mais rápido e vão 15% mais longe: não perdem pirata em curva.',h:'Buscador térmico tirado de míssil pirata.',c:20,m:'cry',lv:2,f:P=>{P.seek*=1.5;P.range*=1.15},v:VA},
 {id:'msN',mod:'perfurante',req:'ms1',n:'Salva dupla',d:'Cada disparo lança +1 míssil.',h:'Segundo tubo no mesmo lançador.',c:30,lv:3,f:P=>P.msN+=1,v:[['msN','Mísseis por disparo','']]},
 {id:'msD',mod:'pesada',req:'msS',n:'Ogiva pesada',d:'+1 de dano por míssil: rocha grande abre de uma vez.',h:'Mais carga, mesma ogiva.',c:40,lv:4,f:P=>P.dmg+=1,v:VD},
 {id:'msF',mod:'sobrecarga',req:'msN',n:'Ogiva de fragmentação',d:'A explosão abala tudo num raio de 40: estilhaça rochas em volta e pega piratas em grupo.',h:'Ogiva que se parte antes do impacto.',c:45,lv:6,f:P=>{P.splash=Math.max(P.splash,40)}},
 {id:'msN2',mod:'perfurante',req:'msF',n:'Salva tripla',d:'Mais +1 míssil por disparo.',h:'Terceiro tubo, encaixado no lugar do farol.',c:55,lv:8,f:P=>P.msN+=1,v:[['msN','Mísseis por disparo','']]},
 {id:'bty1',mod:'olho',n:'Licença de patrulha',d:'A Doca 7 paga 30% a mais por pirata abatido.',h:'Registro de patrulheira no sindicato: pirata abatido vira prêmio na doca.',c:15,m:'cry',lv:1,f:P=>P.bty*=1.3,v:[['bty','Prêmio por pirata','×']]},
 {id:'bty2',mod:'olho',req:'bty1',n:'Patrulheira veterana',d:'Mais 40% de prêmio por pirata.',h:'Quem limpa os trechos distantes ganha nome na doca.',c:40,m:'cry',lv:5,f:P=>P.bty*=1.4,v:[['bty','Prêmio por pirata','×']]},
 leit(6,'ms1'),
 {id:'msE',mod:'perfurante',req:'msN2',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Enxame de mísseis',d:'Mais +1 míssil por disparo e dano 20% maior.',h:'Casulo de microogivas que se abre no meio do voo.',f:P=>{P.msN+=1;P.dmg*=1.2},v:[['msN','Mísseis por disparo',''],...VD]}
],{cabo:1,porao:2,gancho:1,estab:2,blind:4,escudo:[5,{lv:1}],regen:3,drone:[3,{lv:2}],tanque:5,turbo:6,retro:1,espec:2,ima:[3,{lv:2}],comp:1,dcol:1,capsula:1,varre:2},
 {mot:[{id:'pos',mod:'tanque',req:'turbo',n:'Pós-combustão',d:'Propulsão +15% e combustível +30.',h:'Queima o resto do gelo na saída do bocal. Barulhenta e rápida.',c:50,m:'ice',lv:9,f:P=>{P.thrust*=1.15;P.fuelMax+=30},v:[['thrust','Propulsão',''],['fuelMax','Combustível','']]}]});
const TREE_B=kit([
 {id:'bm1',mod:'pesada',n:'Foco',d:'Potência do laser +30% por nível: corta rocha dura mais depressa.',h:'Lentes de cristal polidas a mão na Doca 7.',c:15,m:'cry',lv:1,max:3,lvs:[1,4,10],cs:[15,40,60],f:P=>P.dmg*=1.3,v:VD},
 {id:'bmR',mod:'alcance',req:'bm1',n:'Lente longa',d:'Alcance do laser +25%.',h:'Lente de telescópio, montada de cabeça para baixo.',c:20,m:'cry',lv:2,f:P=>P.range*=1.25,v:VA},
 {id:'bmK',mod:'cabo',req:'bm1',n:'Corte limpo',d:'Quase nada se perde no corte: as peças somam 98% da massa do asteroide.',h:'Feixe estreito que não derrete a borda.',c:25,lv:3,f:P=>P.cutKeep=.98,v:[['cutKeep','Massa aproveitada','×']]},
 leit(5,'bm1'),
 {id:'bmF',mod:'sobrecarga',req:'bmK',n:'Corte fino',d:'O laser divide os asteroides em até 6 peças menores, boas para os nanorrobôs.',h:'Varredura em grade, como fatiar pão.',c:30,lv:6,f:P=>P.cutN=6,v:[['cutN','Peças por corte','']]},
 {id:'bmX',mod:'perfurante',req:'bmR',n:'Feixe de plasma',d:'Mais 30% de potência e o feixe atravessa 1 alvo: corta duas rochas em fila, ou o pirata atrás da rocha.',h:'Plasma de gelo ionizado no lugar do feixe comum.',c:55,m:'cry',lv:8,f:P=>{P.dmg*=1.3;P.bpierce=1},v:VD},
 {id:'bmL',mod:'pesada',req:'bmX',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Lança de fusão',d:'Potência do laser +40% e alcance +20%: corta rocha dura do outro lado do campo.',h:'Feixe confinado num tubo magnético, como uma lança acesa.',f:P=>{P.dmg*=1.4;P.range*=1.2},v:[...VD,...VA]}
],{cabo:1,amort:1,porao:3,guincho:2,gancho:1,estab:2,blind:4,escudo:2,drone:1,tanque:3,turbo:3,retro:1,espec:3,ima:5,comp:3,dcol:4,capsula:3},
 {pro:[{id:'prsp',mod:'star',req:'espec',n:'Prospector',d:'+12 de Sorte: minério mais raro no que o laser corta.',h:'Programa de prospecção do sindicato, ligado ao espectrômetro.',c:40,m:'cry',lv:5,f:P=>P.sorte+=12,v:[['sorte','Sorte','']]},
  {id:'vein',flag:'vein',req:'espec',n:'Sonda de veio',d:'Veio-mãe 70% mais frequente por nível nos asteroides cortados pelo laser.',h:'Agulha que o laser crava na rocha antes do corte.',c:30,m:'cry',lv:3,max:2,lvs:[3,8],cs:[30,55],f:P=>P.veinB+=.7,ic:'<path d="M12 2v13M8 11l4 11 4-11"/><circle cx="12" cy="6" r="2"/>'}]});
const TREE_C=kit([
 {id:'pl1',mod:'cadencia',n:'Bobina rápida',d:'Pulsos 25% mais frequentes por nível.',h:'Bobina de gravidade enrolada de novo, com fio mais fino.',c:15,lv:1,max:2,lvs:[1,10],cs:[15,60],f:P=>P.rate*=1.25,v:VR},
 {id:'plW',mod:'sobrecarga',req:'pl1',n:'Emissor amplo',d:'Cone do pulso 40% mais largo: pega mais rochas de uma vez.',h:'Boca do emissor alargada a martelo.',c:20,lv:2,f:P=>P.pcone*=1.4},
 {id:'plA',mod:'alcance',req:'pl1',n:'Antena de pulso',d:'Alcance do pulso +25%.',h:'Antena comprida na proa, que foca a onda.',c:25,lv:3,f:P=>P.range*=1.25,v:VA},
 {id:'plD',mod:'escudo',req:'plW',n:'Defletor',d:'O pulso desfaz tiros e mísseis inimigos dentro do cone.',h:'Afinado para a frequência das armas piratas.',c:35,m:'cry',lv:4,f:P=>P.deflect=1},
 {id:'plF',mod:'pesada',req:'plA',n:'Pulso forte',d:'+1 de dano e empurrão 40% mais forte: espalha o campo e afasta pirata.',h:'Mais corrente na bobina, mais calor também.',c:45,lv:6,f:P=>{P.dmg+=1;P.push*=1.4},v:VD},
 leit(7,'pl1'),
 {id:'plO',mod:'sobrecarga',req:'plD',n:'Anel gravitacional',d:'O pulso vira um anel de 360 graus em volta da nave.',h:'Emissores em volta do casco inteiro, disparando juntos.',c:55,lv:8,f:P=>P.pcone=Math.PI},
 {id:'plM',mod:'sobrecarga',req:'plO',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Pulso de maré',d:'+1 de dano, empurrão 50% mais forte e alcance +20%: o pulso varre o campo como uma onda.',h:'Bobina de estação, grande demais para qualquer outra nave.',f:P=>{P.dmg+=1;P.push*=1.5;P.range*=1.2},v:[...VD,...VA]}
],{cabo:1,amort:1,aco:1,porao:6,guincho:4,gancho:3,estab:4,blind:6,escudo:3,drone:2,tanque:5,turbo:2,retro:1,espec:2,ima:5,comp:3,dcol:4,capsula:3});
const TREE_A=kit([
 {id:'pr1',mod:'casco',n:'Proa reforçada',d:'+1 de dano de impacto no nível 1 e +2 no nível 2.',h:'Placas de irídio no bico, soldadas em camadas.',c:15,lv:1,max:2,lvs:[1,8],cs:[15,55],f:P=>{P.prw=(P.prw||0)+1;P.dmg+=P.prw},v:VD},
 {id:'prA',mod:'escudo',req:'pr1',n:'Proa larga',d:'A área protegida da proa fica 40% mais larga.',h:'Abas laterais que viram junto com o bico.',c:20,lv:2,f:P=>P.prowA*=1.4},
 {id:'prD',mod:'pesada',req:'prA',n:'Proa de diamante',d:'Impactos causam dano a partir de metade da velocidade e +20% de dano.',h:'Cristal prensado na ponta: corta antes de bater.',c:30,m:'cry',lv:3,f:P=>{P.ramMin*=.5;P.dmg*=1.2},v:VD},
 {id:'prS',mod:'sobrecarga',req:'pr1',n:'Onda de choque',d:'Cada impacto fere tudo num raio de 45.',h:'O tranco da batida passa pelo campo como um sino.',c:40,lv:4,f:P=>P.shock=Math.max(P.shock,45)},
 {id:'prP',mod:'perfurante',req:'prS',n:'Atravessar',d:'Quando o impacto quebra o asteroide, a nave segue em frente quase sem perder velocidade.',h:'Amortecedor no bico que devolve o embalo.',c:45,lv:6,f:P=>P.pass=1},
 {id:'prX',mod:'sobrecarga',req:'prP',n:'Núcleo de impacto',d:'Mais 30% de dano e onda de choque maior.',h:'Massa de tungstênio no núcleo da proa.',c:60,lv:10,f:P=>{P.dmg*=1.3;P.shock+=25},v:VD},
 {id:'prN',mod:'sobrecarga',req:'prX',flag:'ponta',pt:1,c:90,m:'cry',lv:10,n:'Proa de nêutron',d:'Dano de impacto +25%, onda de choque maior e proa 20% mais larga.',h:'Ponta de matéria densa que pesa como uma lua pequena.',f:P=>{P.dmg*=1.25;P.shock+=25;P.prowA*=1.2},v:VD}
],{cabo:1,amort:1,porao:3,guincho:2,gancho:2,estab:2,blind:7,escudo:1,drone:1,tanque:3,turbo:4,retro:1,espec:2,ima:[3,{lv:3}],comp:1,dcol:2,capsula:1},
 {mot:[{id:'ds1',mod:'cadencia',n:'Recarga rápida',d:'Investida recarrega 30% mais rápido por nível.',h:'Ignição de investida com dois capacitores.',c:15,m:'ice',lv:1,max:2,lvs:[1,9],cs:[15,55],f:P=>P.rate*=1.3},
  {id:'dsF',mod:'panico',req:'ds1',n:'Investida forte',d:'Investida 30% mais forte.',h:'Mais gelo por disparo do motor.',c:25,m:'ice',lv:3,f:P=>P.dash*=1.3},
  {id:'dsE',mod:'tanque',req:'ds1',n:'Injetor econômico',d:'Investida gasta 70% menos combustível.',h:'Injeção em pulsos curtos.',c:35,m:'ice',lv:5,f:P=>P.dashF*=.3},
  {id:'dsS',mod:'escudo',req:'dsF',n:'Escudo de investida',d:'Imune a dano durante a investida.',h:'Campo que só liga com o motor no máximo.',c:45,m:'cry',lv:7,f:P=>P.dashSh=1}]});
const SHIPS={
 pardal:{n:'Pardal',cls:'Caça de mineração',arma:'Canhão de rajada',d:'Equilibrada: tiro rápido e carga média.',tree:TREE_P,attr:'Cadência',col:'#22e6ff',base:P=>{},bonus:(P,L)=>{P.rate*=1+.03*(L-1)}},
 mula:{n:'Mula',cls:'Rebocador',arma:'Arpão',d:'Dispara devagar e forte. Peças que cabem no gancho são arpoadas à distância e puxadas até a nave. Começa com 4 ganchos e mais capacidade.',tree:TREE_M,attr:'Capacidade de carga',col:'#ffb070',base:P=>{P.harp=1;P.rate=1.8;P.dmg=3;P.range=340;P.slots+=1;P.cap+=30;P.thrust*=.92},bonus:(P,L)=>{P.cap=Math.round(P.cap*(1+.03*(L-1)))},req:{any:['pardal'],lv:3,rep:60}},
 vespa:{n:'Vespa',cls:'Interceptadora',arma:'Mísseis teleguiados',d:'Batedora: mísseis que perseguem piratas, motor, tanque e escudo maiores na Oficina. Chega primeiro aos trechos distantes e segura o ataque, mas carrega pouco. Ganha 25% a mais por pirata abatido.',tree:TREE_V,attr:'Dano',col:'#ff5f8f',base:P=>{P.ms=1;P.rate=2.4;P.dmg=2;P.range=520;P.thrust*=1.12;P.cap-=20;P.hullMax-=10;P.bty*=1.25},bonus:(P,L)=>{P.dmg*=1+.03*(L-1)},req:{any:['pardal'],lv:3,rep:60}},
 ariete:{n:'Aríete',cls:'Quebra-rochas',arma:'Proa de impacto',d:'Não atira: minera batendo de frente nos asteroides. A proa blindada não sofre dano em colisões frontais, e o disparo vira uma investida na direção da mira. Laterais e traseira continuam vulneráveis.',tree:TREE_A,attr:'Dano de impacto',col:'#7fe08a',base:P=>{P.ram=1;P.rate=.6;P.dmg=3;P.prowA=.75;P.ramMin=60;P.dash=380;P.dashF=5;P.hullMax+=40;P.thrust*=1.08},bonus:(P,L)=>{P.dmg*=1+.03*(L-1)},req:{any:['pardal'],lv:4,rep:100}},
 broca:{n:'Broca',cls:'Perfuratriz',arma:'Laser contínuo',d:'Feixe contínuo enquanto você segura o disparo. Corta os asteroides em poucas peças grandes, com menos perda de minério.',tree:TREE_B,attr:'Potência do laser',col:'#ff7a59',base:P=>{P.beam=1;P.rate=7;P.dmg=1;P.range=250;P.cutN=3;P.cutKeep=.92},bonus:(P,L)=>{P.dmg*=1+.03*(L-1)},req:{any:['mula','vespa'],lv:5,rep:150}},
 cargueiro:{n:'Cargueiro',cls:'Nave de carga',arma:'Pulso gravitacional',d:'Onda em cone que empurra e fere tudo à frente, quebrando vários asteroides de uma vez. Começa com 5 ganchos, muita capacidade e casco reforçado, mas é lenta.',tree:TREE_C,attr:'Casco',col:'#9b8cff',base:P=>{P.pulse=1;P.rate=1.3;P.dmg=3;P.range=210;P.pcone=.6;P.push=150;P.slots+=2;P.cap+=80;P.hullMax+=30;P.fuelMax+=30;P.thrust*=.85},bonus:(P,L)=>{P.hullMax=Math.round(P.hullMax*(1+.03*(L-1)))},req:{any:['mula','vespa'],lv:5,rep:150}}};
const SHIP_IDS=['pardal','mula','vespa','ariete','broca','cargueiro'];
let TREE=TREE_P,TNODES=TREE.flatMap(t=>t.nodes);
