// Som sintetizado (reserva dos efeitos em WAV), vibração, toast, partículas e textos flutuantes.
// Expõe: AC, snd, buzz, toastT, toast, burst, floatT
let AC=null;
// Bipe por oscilador: toca quando o efeito em arquivo não está disponível. Passa pelo barramento de efeitos (volume).
function snd(f,d=.08,type='square',v=.04,slide=0){if(!S.sound||!audCtx())return;try{const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AUD.sfx);o.start(t);o.stop(t+d+.02)}catch(e){}}
const buzz=ms=>{if(!S.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
let toastT=0;
function toast(t,warn){const el=$('toast');el.textContent=t;el.className='show'+(warn?' warn':'');clearTimeout(toastT);toastT=setTimeout(()=>el.className=warn?'warn':'',2200)}
function burst(x,y,n,c,sp=120,life=.6,sz=2.5){for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(.2,1)*sp;G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life,max:life,c,s:sz})}}
const floatT=(x,y,txt,c)=>G.texts.push({x,y,txt,c,life:1.4});

