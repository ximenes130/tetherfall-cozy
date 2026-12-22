// Configuração: canvas, constantes do mundo (C), materiais, flags e parâmetros ajustáveis (S, FLAGS, PARS).
// Expõe: $, cv, ctx, W, H, DPR, VS, rotOk, uid, isTouch, C, MATS, wSuc, DEF_F, FORCE_HANGAR, DEF_R, S, RM,
//   FLAGS, FGH, PARS, saveS
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
let W=0,H=0,DPR=1,VS=1,rotOk=false,uid=0;
const isTouch=matchMedia('(pointer:coarse)').matches;
const C={WW:5200,WH:3600,dock:{x:380,y:1800,r:120},thrust:260,maxV:430,shotV:760,fuel:100,thrustCost:4,brakeCost:6,brakeDec:340,hull:100,shipR:14,shipM:100,hookR:110,slots:3,maxFrag:70,cap:150,crackV:90,fluxN:6,fluxDur:6,fluxMult:1.5,taxBase:400,taxG:1.32,turns:7,maxFail:3,repairCost:4,rerollBase:20};
const MATS={rock:{n:'Rocha',p:1,c:'#c9bfb0',f:'#6e665c'},ice:{n:'Gelo',p:3,c:'#7fd8ff',f:'#2d5d75'},iri:{n:'Irídio',p:8,c:'#c3a6ff',f:'#4b3a75'},cry:{n:'Cristal',p:25,c:'#ff5fd2',f:'#6e2160'},wreck:{n:'Destroço',p:4,c:'#ffb070',f:'#4a3328'},box:{n:'Contêiner',p:0,c:'#ffd166',f:'#5a4614'}};
const wSuc=b=>Math.floor(b.m/5*crackK(b));
const DEF_F={hudShip:false,hudCargo:false,hudLuck:false,n3d:true,lowpoly:true,sector:true,scene:true,ambient:true,box:true,vein:true,crit:true,crackSplit:true,sorte:true,throw:true,kin:true,shieldc:true,cover:true,damp:true,ads:true,ad1:true,ad3:true,hangar:true,excl:true,ponta:true,colCarga:true,colEstab:true,colCaps:true,colRota:true,colDrone:true,colTrator:true,varre:true,sfxWav:true,musPerigo:true,musDuck:true,audPlay:true,intro:true,fluxo:true,enc:true};
const FORCE_HANGAR=true;
const DEF_R={r3q:1,beltW:40,beltH:4,regW:5,chN:23,chClr:10,drift:3,boxP:8,crackV:130,crackLoss:10,crackMax:4,p3:25,p5:5,veinBase:1,veinFar:3,crit:8,critMult:3,sorteK:1,dropP:1.5,dropCd:90,repair:3,towBase:0,towK:0,dockV:140,nanoPen:0,shGapMin:40,shGapMax:110,shDurMin:15,shDurMax:40,metAmb:2,nanoRate:15,nanoCapK:1,thrB:10,thrCap:50,kinK:1,dampK:50,intact:20,costK:1,treeK:1,matK:3,shRegen:4,adDur:15,adFail:0,adDay:20,ad1N:2,ad1Min:60,eCPMr:15,capsLoss:30,capsCd:20,rotaCd:45,rotaT:60,tratV:240,musVol:55,sfxVol:80,introT:2.2,fluxSlow:60,encK:1.5,encCd:180,encN:3};
const S={autoBrake:false,gravity:true,hitbox:false,sound:true,music:true,shakeOn:true,vib:true,f:{...DEF_F},r:{...DEF_R}};
try{const sv=ldJ('tf_s',{});Object.assign(S,sv,{f:{...DEF_F,...(sv.f||{})},r:{...DEF_R,...(sv.r||{})}});if((sv.v||0)<2){S.r.dropP=DEF_R.dropP;S.r.dropCd=DEF_R.dropCd}if((sv.v||0)<3){S.r.nanoRate=DEF_R.nanoRate;S.r.nanoCapK=DEF_R.nanoCapK}if((sv.v||0)<4)S.r.nanoPen=DEF_R.nanoPen;if((sv.v||0)<6){S.r.towBase=DEF_R.towBase;S.r.towK=DEF_R.towK;S.r.treeK=DEF_R.treeK}for(const k in S.r)if(!(k in DEF_R))delete S.r[k];for(const k in S.f)if(!(k in DEF_F))delete S.f[k];delete S.turnDur;S.v=7}catch(e){}S.f.hangar=true;
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLAGS=[
  ['hudShip','HUD: nome e nível da nave no card','hud'],
  ['hudCargo','HUD: ganchos em uso e peso da carga no card','hud'],
  ['hudLuck','HUD: indicador de sorte no card','hud'],
  ['n3d','Naves em 3D em tempo real (Three.js), Hangar 3D','v'],
  ['lowpoly','Mundo low poly: asteroides facetados, doca neon e hangar da Doca 7 (requer naves 3D)','v'],
  ['sector','Setores procedurais: nebulosa, rochas, piratas por facção, briefing e chefes','v'],
  ['scene','Cenário procedural por setor: bioma, céu, astro, estruturas, luz e rochas','v'],
  ['ambient','Partículas e eventos de ambiente (cometas, raios, auroras, tráfego)','v'],
  ['intro','Abertura: a câmera desce até a nave ao começar','v'],
  ['box','Contêineres e roleta de prêmios'],
  ['vein','Veio-mãe (jackpot ao quebrar)'],
  ['crit','Tiro crítico'],
  ['crackSplit','Peça que quebra de tanta trinca vira fragmentos do mesmo minério'],
  ['sorte','Atributo Sorte (árvore e loja)'],
  ['throw','Arremesso pelo cabo (entrega à distância)','h'],
  ['kin','Projétil cinético','h'],
  ['shieldc','Carga como escudo (bloqueio perfeito)','h'],
  ['cover','Asteroides bloqueiam o laser','h'],
  ['damp','Amortecedor inercial e Entrega intacta','h'],
  ['fluxo','Fluxo: carga por quebra limpa, ativado pelo botão FLUXO (tecla R), com ramo na Oficina','h'],
  ['ads','Anúncios simulados (chave geral)','a'],
  ['ad1','1 · Dobrar créditos da viagem','a'],
  ['ad3','3 · Reparo completo grátis','a'],
  ['excl','Escolhas exclusivas na árvore (Pardal e final do ramo Fluxo)','m'],
  ['varre','Varredura longa da Vespa: riqueza dos trechos e contêineres no mapa','m'],
  ['ponta','Oficina: peças de ponta no fim de cada ramo (nave nível 9 e 10)','m'],
  ['enc','Encomendas da doca: pedidos de gelo, irídio e cristal do estoque, pagos em créditos','m'],
  ['colCarga','Oficina, ramo Reboque: porão, guincho e gancho extra','c'],
  ['colEstab','Estabilizador de carga: o peso atrapalha menos a aceleração','c'],
  ['colCaps','Cápsula do nano: compartimento cheio vai sozinho para a doca','c'],
  ['colRota','Rota comercial: drone cargueiro recolhe peças soltas nos trechos','c'],
  ['colDrone','Drone coletor: busca peças pequenas e põe no compartimento','c'],
  ['colTrator','Raio trator da doca: puxa e entrega peças soltas perto dela','c'],
  ['sfxWav','Efeitos sonoros em WAV no lugar dos bipes sintetizados','au'],
  ['musPerigo','Faixas próprias para ataque pirata e chuva de meteoros (desligado: o bioma segue, abafado)','au'],
  ['musDuck','Música abafa na pausa','au'],
  ['audPlay','iPhone: som toca mesmo no modo silencioso (pausa a música de outros apps)','au']
];
const FGH={hud:'HUD',v:'Identidade visual',h:'Mecânicas de habilidade',a:'Anúncios recompensados (simulação)',m:'Progressão',c:'Coleta (só vale depois de comprar)',au:'Áudio'};
const PARS=[
  ['r3q','Naves 3D: resolução da camada (fração da tela)',.5,1,.25,'n3d','Identidade visual'],
  ['introT','Abertura: duração da descida da câmera (s)',.5,5,.1,'intro'],
  ['costK','Custo de níveis, naves, Oficina e postos (×)',.25,5,.25,null,'Progressão'],
  ['treeK','Custo das peças da nave (×)',.25,5,.25,null],
  ['matK','Peças da nave: material por custo (minério = custo × fator ÷ preço do minério)',.5,10,.5,null],
  ['beltW','Comprimento do cinturão em blocos de 1.600 (vale no próximo cinturão)',10,80,5,null,'Cinturão'],
  ['beltH','Largura do cinturão em blocos (vale no próximo cinturão)',2,8,1,null],
  ['regW','Comprimento de cada trecho em blocos (vale no próximo cinturão)',2,10,1,null],
  ['chN','Asteroides por bloco (blocos ainda não visitados)',6,50,1,null],
  ['chClr','Bloco conta como limpo com menos de (% da massa)',0,50,5,null],
  ['drift','Rochas soltas perdem velocidade (% por segundo)',0,50,1,null],
  ['crackV','Impacto mínimo que trinca a carga',60,300,10,null,'Carga e trincas'],
  ['crackLoss','Valor perdido por trinca (%)',0,50,5,null],
  ['crackMax','Trincas até a peça se partir',1,8,1,null],
  ['repair','Reparo: custo por ponto de casco (cr)',0,20,.5,null,'Economia'],
  ['encK','Encomendas: pagamento sobre o preço do minério (×)',.5,5,.25,'enc'],
  ['encCd','Encomendas: espera até o próximo pedido da vaga (s de voo)',0,900,30,'enc'],
  ['encN','Encomendas: pedidos por doca ou posto',1,5,1,'enc'],
  ['shGapMin','Chuva: intervalo mínimo até a próxima (s)',5,300,5,null,'Chuva de meteoros'],
  ['shGapMax','Chuva: intervalo máximo até a próxima (s)',5,400,5,null],
  ['shDurMin','Chuva: duração mínima (s)',5,120,5,null],
  ['shDurMax','Chuva: duração máxima (s)',5,180,5,null],
  ['metAmb','Meteoros avulsos fora da chuva (por minuto)',0,20,.5,null],
  ['nanoPen','Nanorrobôs: perda de valor do material (%)',0,90,5,null,'Nanorrobôs'],
  ['nanoRate','Nanorrobôs: descarga na doca (t por segundo)',1,60,1,null],
  ['nanoCapK','Nanorrobôs: capacidade do compartimento (×)',.25,4,.25,null],
  ['dockV','Velocidade máxima para ancorar',40,430,10,null],
  ['towBase','Reboque: taxa fixa (cr)',0,200,5,null],
  ['towK','Reboque: custo a cada 1.000 de distância da doca (cr)',0,200,5,null],
  ['boxP','Chance de contêiner por bloco (%; ×2 e ×3 com perigo)',0,50,1,'box'],
  ['p3','Chance de 3 prêmios (%)',0,100,1,'box'],
  ['p5','Chance de 5 prêmios (%)',0,100,1,'box'],
  ['dropP','Drop de contêiner por pirata (%, Batedor; Caçador ×1,5, Fragata ×2,5, Couraçado ×8)',0,20,.25,'box'],
  ['dropCd','Intervalo mínimo entre drops (s)',0,240,10,'box'],
  ['veinBase','Veio-mãe no início do cinturão (%)',0,50,.5,'vein'],
  ['veinFar','Veio-mãe extra nos trechos ricos (%)',0,50,.5,'vein'],
  ['crit','Chance de crítico (%)',0,100,1,'crit'],
  ['critMult','Dano do crítico (×)',1,10,.5,'crit'],
  ['sorteK','Força da Sorte (×)',0,5,.25,'sorte'],
  ['thrB','Arremesso: bônus a cada 500 de distância (%)',0,50,1,'throw'],
  ['thrCap','Arremesso: bônus máximo (%)',0,200,5,'throw'],
  ['kinK','Força do dano cinético (×)',0,5,.25,'kin'],
  ['dampK','Amortecedor: redução do impacto (%)',0,90,5,'damp'],
  ['intact','Entrega intacta: bônus (%)',0,100,5,'damp'],
  ['fluxSlow','Fluxo, Tempo lento: velocidade do tempo (%)',20,100,5,'fluxo'],
  ['shRegen','Regenerador de escudo: recarga por nível (por segundo)',1,20,1,null,'Casco'],
  ['capsLoss','Cápsula do nano: perda no nível 1 (%; −10 por nível)',0,90,5,'colCaps','Coleta'],
  ['capsCd','Cápsula do nano: intervalo entre envios (s)',0,120,5,'colCaps'],
  ['rotaCd','Rota comercial: intervalo entre remessas (s)',10,300,5,'colRota'],
  ['rotaT','Rota comercial: toneladas por drone a cada remessa',10,300,10,'colRota'],
  ['tratV','Raio trator: velocidade da peça puxada',60,600,20,'colTrator'],
  ['adDur','Duração do anúncio (s)',3,30,1,'ads','Anúncios simulados'],
  ['adFail','Falha ao carregar o anúncio (%)',0,60,5,'ads'],
  ['adDay','Limite diário de anúncios',0,60,1,'ads'],
  ['ad1N','Dobrar viagem: usos por turno',0,6,1,'ads'],
  ['ad1Min','Dobrar viagem: valor mínimo da viagem (cr)',0,600,10,'ads'],
  ['eCPMr','eCPM estimado do rewarded (US$)',1,60,1,'ads'],
  ['musVol','Volume da música (%)',0,100,5,null,'Áudio'],
  ['sfxVol','Volume dos efeitos (%)',0,100,5,null]
];
const saveS=()=>{svJ('tf_s',S)};
