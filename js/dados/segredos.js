// Segredos do cinturão: tipos, onde aparecem e o texto do diário. A lógica fica em js/mundo/segredos.js.
// Expõe: SEG
/* c: corpo (entra no bloco) ou zona; t: rec (recompensa), sus (susto), arm (custo leve), dup (dupla); i0: primeiro trecho (0 a 7);
   w: peso no sorteio; bio: peso multiplicado por bioma; per: só em trecho com piratas; f: flag; d: texto do diário */
const SEG={
  geodo:{n:'Geodo',c:'corpo',t:'rec',i0:1,w:4,f:'sgGeodo',d:'Rocha comum com um brilho fino nas fendas. Por dentro, cristal.'},
  boias:{n:'Constelação de boias',c:'zona',t:'rec',i0:1,w:2,f:'sgBoias',d:'Quatro boias apagadas. Acesas, abrem um esconderijo.'},
  nave:{n:'Nave abandonada',c:'corpo',t:'rec',i0:2,w:3,bio:{cemiterio:3},f:'sgNave',d:'Casco antigo com a luz de emergência piscando. Na doca, vira sucata e uma carta.'},
  falso:{n:'Contêiner falso',c:'corpo',t:'arm',i0:2,w:2,f:'sgFalso',d:'Amarelo mais escuro, pisca fora de ritmo. Enganchado, vira mina: solte a tempo.'},
  termal:{n:'Fonte termal',c:'zona',t:'rec',i0:3,w:2,f:'sgTermal',d:'Jato de gás no meio do campo. Devagar dentro dele, a nave reabastece.'},
  instavel:{n:'Rocha instável',c:'corpo',t:'arm',i0:3,w:2,bio:{ions:3},f:'sgInst',d:'Pulsa em vermelho. Rebocada, explode; quebrada no lugar, solta irídio.'},
  isca:{n:'Sinal de socorro falso',c:'zona',t:'sus',i0:4,w:2,per:1,f:'sgIsca',d:'Baliza com bipe desafinado. É isca de pirata, e a emboscada paga em dobro.'},
  fenda:{n:'Fenda',c:'zona',t:'dup',i0:4,w:2,f:'sgFenda',d:'Anel de estrelas tortas. Leva a um lugar ainda não visitado; parte da carga pode ficar.'},
  /* lote 2 (l:2): sorteio próprio ('|sg2'), para não mudar os segredos do lote 1 dos cinturões salvos */
  eco:{n:'Eco fantasma',c:'zona',t:'sus',i0:3,w:2,l:2,f:'sgEco',d:'Contêiner no radar que não está lá. O Detector nível 2 desmascara.'},
  cometa:{n:'Ninho de cometa',c:'corpo',t:'rec',i0:4,w:2,l:2,bio:{gelo:3},f:'sgCometa',d:'Rocha com cauda curta e clara. Quebrada, rende gelo puro.'},
  minas:{n:'Campo minado',c:'zona',t:'arm',i0:4,w:2,l:2,f:'sgMinas',d:'Esferas escuras com brilho regular. Explodem quando a nave chega perto.'},
  colosso:{n:'Asteroide colossal',c:'corpo',t:'rec',i0:5,w:1.5,l:2,f:'sgColosso',d:'Grande demais para o cabo, com veios de irídio. Quebre em partes.'},
  nuvem:{n:'Nuvem corrosiva',c:'zona',t:'arm',i0:5,w:1.5,l:2,f:'sgNuvem',d:'Névoa esverdeada parada. Dentro, escudo e casco caem devagar; no centro, um contêiner.'},
  parasita:{n:'Parasita de casco',c:'corpo',t:'arm',i0:5,w:1.5,l:2,f:'sgParasita',d:'Rocha com manchas que se movem. Enganchada, o parasita gruda e dobra o gasto de combustível até a doca.'}
};
