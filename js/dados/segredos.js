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
  fenda:{n:'Fenda',c:'zona',t:'dup',i0:4,w:2,f:'sgFenda',d:'Anel de estrelas tortas. Leva a um lugar ainda não visitado; parte da carga pode ficar.'}
};
