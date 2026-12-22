// Identidade visual: pinturas, especificação das naves 3D, setor procedural, briefing e chefe.
// Expõe: KAI, LIV, SHIP3D, PIR3D, PIRF, hullSeed, livOf, shipSpec, pirSpec, specKey, GV, SECN, NEB, ROCKP,
//   BRIEF, mkSector, nextSec, briefShow, bossIntro
const KAI='Kaiden Orbital';
const LIV=[['cinturao',0],['rebeldes',50],['cacadores',80],['coalizao',120],['neon',160],['corp',220]];
const SHIP3D={pardal:{tipo:'cacador'},mula:{tipo:'cargueiro',k:.5},vespa:{tipo:'interceptador'},ariete:{tipo:'bombardeiro',drill:1},broca:{tipo:'batedor'},cargueiro:{tipo:'cargueiro'}};
const PIR3D={scout:['batedor',2],laser:['interceptador',4],missile:['bombardeiro',5],boss:['guerra',5]};
const PIRF=['neon','cacadores','rebeldes'];
const hullSeed=id=>{const st=M.s[id];if(!st.seed){st.seed=GEN.randSeed();saveM()}return st.seed};
const livOf=id=>{const p=M.s[id]&&M.s[id].pin;return p&&(M.liv||[]).includes(p)?p:'cinturao'};
function shipSpec(id,lv,fac){const m=SHIP3D[id]||SHIP3D.pardal;return{tipo:m.tipo,nivel:Math.max(1,Math.round(lv*(m.k||1))),faccao:fac||livOf(id),asa:'auto',pers:Math.min(95,25+lv*7),det:Math.min(60,15+lv*4),des:Math.max(4,Math.round(38-lv*3.5)),seed:hullSeed(id),drill:m.drill?1:0}}
function pirSpec(t,v,n){const[tipo,lv]=PIR3D[t]||PIR3D.scout,sec=G&&G.sec;return{tipo,nivel:Math.min(10,lv+(t==='boss'?Math.floor((n||6)/4):0)),faccao:sec?sec.fac:'neon',asa:'auto',pers:70,det:30,des:35,seed:t==='boss'?(sec?sec.seed:'x')+'|boss'+(n||0):(sec?sec.vr[v]:'pv'+v)}}
const specKey=o=>[o.tipo,o.nivel,o.faccao,o.pers,o.det,o.des,o.seed,o.drill?1:0].join('|');
const GV=new Map();function genV(sp){const k=specKey(sp);let V=GV.get(k);if(!V){V=GEN.generate(sp);GV.set(k,V);if(GV.size>90)GV.delete(GV.keys().next().value)}return V}

/* setores: um por trecho do cinturão, pela semente do cinturão */
const SECN=['Vesta Baixa','Hígia','Anel de Ceres','Cinturão Externo','Palas Sul','Themis','Eunomia','Juno Alta','Psique','Cibele','Interamnia','Davida'];
const NEB=[['#ff2bd6','#22e6ff'],['#7b2cff','#ff2bd6'],['#22e6ff','#2b8bff'],['#ffb000','#ff2bd6'],['#5ef0d0','#7b2cff'],['#ff5f3d','#7b2cff']];
const ROCKP=[['#6e665c','#34302c'],['#5d6570','#2c3036'],['#6e5c68','#332a31'],['#5f6a58','#2c3129'],['#74624c','#382f26'],['#5a5f78','#2a2c38']];
const BRIEF=['Sem pressa: o cinturão não vai a lugar nenhum.','A doca fica acesa a noite toda. Volte quando quiser.','Gelo e irídio movem a oficina. Cristal faz a festa.','Dizem que tem veio rico mais para dentro. Dizem.','O café da doca é ruim, mas é quente.','Cada rocha limpa é uma rota a mais para alguém.','Os piratas ficam nos trechos marcados. O resto é sossego.','Cristal paga bem. Voltar inteiro paga melhor.'];
function mkSector(seed){const r=GEN.mkRng(seed+'|sec'),cl=r.p(GEN.CORPS)+' '+r.p(GEN.CSUF),fac=r.p(PIRF),F=GEN.FAC[fac],on=S.f.sector;
 return{seed,on,vis:mkVis(seed),name:r.p(SECN)+' '+r.i(2,98),neb:on?r.p(NEB):null,rock:on?r.p(ROCKP):ROCKP[0],fac:on?fac:'neon',facN:on?F.nome:GEN.FAC.neon.nome,client:cl,brief:r.p(BRIEF),code:'KDN-'+r.i(1000,9999),
  ads:[...F.ads.map(a=>a.replace('{CORP}',cl.toUpperCase())),'KAIDEN ORBITAL ◆ O CINTURÃO TRABALHA PARA VOCÊ','SEU ANÚNCIO AQUI ◆ ASSISTA E GANHE'],vr:[0,1,2].map(i=>seed+'|v'+i)}}
const nextSec=()=>{if(!M.nx){M.nx=GEN.randSeed();saveM()}return mkSector(M.nx)};
function briefShow(){const s=G.sec,el=$('brief');if(!el||!s)return;const rg=s.i!=null;el.innerHTML=`<small>${rg?`Trecho ${s.i+1}`:s.client}${S.f.scene&&s.vis?` · ${s.vis.B.n}`:''}</small><b>${s.name}</b><span>“${s.brief}”</span><em>${rg?`${BT&&BT.dz?`Perigo ${s.dz} de ${BT.dz} · `:''}${PERN[s.per]} · ${METN[s.met]}${trTxt(s.i)}${s.per?` · ${s.facN}`:''}${S.f.fronteira&&s.i&&S.r.frK?` · posto paga +${S.r.frK*s.i}%`:''}`:`piratas da região: ${s.facN}`}</em>`;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),7000)}
function bossIntro(n){if(!S.f.sector||!G.sec)return;const V=genV(pirSpec('boss',0,n)),bty=V.lore.find(l=>/Recompensa|Prêmio|Custo|Valor|Dívida/.test(l[0]));G.boss={name:V.name};const el=$('bossT');if(!el)return;$('brief').classList.remove('show');
 el.innerHTML=`<small>Transmissão interceptada</small><b>${V.name}</b><span>${V.F.nome} · ${V.reg}${bty?` · ${bty[0]} ${bty[1]}`:''}</span><q>${V.quote}</q>`;el.classList.add('show');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('show'),6500)}

/* mundo low poly */
