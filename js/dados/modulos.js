// Módulos da árvore e ícones extras.
// Expõe: MODS, XIC, MI, SORTE
const MODS=[
 {id:'cabo',c:60,n:'Cabo reforçado',d:'Peças trincam só com impactos 40% mais fortes.',f:P=>P.crackV*=1.4,ic:'<rect x="2" y="8" width="11" height="8" rx="4"/><rect x="11" y="8" width="11" height="8" rx="4"/>'},
 {id:'alcance',c:50,n:'Canhão longo',d:'Alcance dos tiros +30%.',f:P=>P.range*=1.3,ic:'<circle cx="12" cy="12" r="6.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>'},
 {id:'cadencia',c:60,n:'Cadência',d:'Atira 35% mais rápido.',f:P=>P.rate*=1.35,ic:'<path d="M3 7l5 5-5 5M10 7l5 5-5 5M17 7l5 5-5 5"/>'},
 {id:'pesada',c:80,n:'Munição pesada',d:'+1 de dano por tiro.',f:P=>P.dmg+=1,ic:'<circle cx="12" cy="12" r="5.5" fill="currentColor"/><path d="M3 12h2M19 12h2M12 3v2M12 19v2"/>'},
 {id:'panico',c:70,n:'Propulsor de pânico',d:'Propulsão +25%.',f:P=>P.thrust*=1.25,ic:'<path d="M12 2c4 5 6 8 6 12a6 6 0 0 1-12 0c0-4 2-7 6-12z"/><path d="M12 13c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z"/>'},
 {id:'tanque',c:40,n:'Tanque extra',d:'Combustível máximo +40.',f:P=>P.fuelMax+=40,ic:'<rect x="5" y="6" width="14" height="16" rx="2"/><path d="M9 6V2h6v4M8 13h8"/>'},
 {id:'gancho',c:90,n:'Gancho extra',d:'+1 fragmento no cabo (máx. 6).',f:P=>P.slots+=1,ic:'<path d="M12 2v11a4.5 4.5 0 1 1-6.5 4"/><path d="M5.5 17l-2.5-1"/>'},
 {id:'casco',c:60,n:'Casco reforçado',d:'Casco máximo e atual +30.',f:P=>{P.hullMax+=30;G.ship.hull+=30},ic:'<path d="M12 2l8 3v7c0 5-4 8.5-8 10-4-1.5-8-5-8-10V5z"/>'},
 {id:'ima',c:50,n:'Nanorrobôs coletores',d:'Coletam sozinhos peças pequenas perto da nave. Cada nível aumenta raio e tamanho.',f:P=>P.magnet+=1,ic:'<path d="M6 3v9a6 6 0 0 0 12 0V3"/><path d="M6 7h4M14 7h4"/>'},
 {id:'fluxo',c:70,n:'Fluxo rápido',d:'Fluxo enche com 1 quebra limpa a menos (mín. 3).',f:P=>P.fluxN=Math.max(3,P.fluxN-1),ic:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'},
 {id:'guindaste',c:100,n:'Guindaste',d:'Fragmento máximo +30 t e capacidade +50 t.',f:P=>{P.maxFrag+=30;P.cap+=50},ic:'<path d="M3 22h18M7 22V4h12M19 4v6"/><path d="M16 10h6l-1.5 5h-3z"/>'},
 {id:'retro',c:40,n:'Retrofoguete eficiente',d:'Freio gasta 40% menos combustível.',f:P=>P.brakeCost*=0.6,ic:'<path d="M21 6l-6 6 6 6M13 6l-6 6 6 6M4 5v14"/>'}];
const XIC=[{id:'nano',ic:'<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><circle cx="7.5" cy="9.5" r="1.2" fill="currentColor"/><circle cx="16.5" cy="9.5" r="1.2" fill="currentColor"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>'},{id:'amort',ic:'<path d="M12 2v3M12 19v3M6 5h12L6 8.5h12L6 12h12L6 15.5h12L6 19h12"/>'},{id:'trevo',ic:'<circle cx="8.5" cy="8.5" r="3.5"/><circle cx="15.5" cy="8.5" r="3.5"/><circle cx="8.5" cy="15.5" r="3.5"/><circle cx="15.5" cy="15.5" r="3.5"/><path d="M13 13l5 8"/>'},{id:'olho',ic:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'},{id:'coin',ic:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5M12 7v2M12 16v2"/>'},{id:'gear',ic:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'},{id:'star',ic:'<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5-4.9-4.5 6.6-.8z"/>'},{id:'sobrecarga',ic:'<path d="M2 12h4l3-7 5 14 3-7h5"/>'},{id:'perfurante',ic:'<path d="M3 12h12M11 7l5 5-5 5M20 5v14"/>'}];
const MI=id=>MODS.find(m=>m.id===id)||XIC.find(m=>m.id===id)||OF.find(m=>m.id===id)||PEC[id];
const SORTE=()=>S.f.sorte&&G&&G.P?(G.P.sorte||0)*S.r.sorteK:0;
