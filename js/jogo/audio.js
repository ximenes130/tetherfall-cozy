// Áudio em arquivo: barramentos de música e efeitos, trilha por bioma e perigo com crossfade, efeitos WAV com o bipe de reserva.
// Expõe: AUD, audCtx, audUrl, audLoad, sfx, musWant, musPlay, musStop, audSet, musSync, audUnlock, initAudio
const AUD={ok:false,mus:null,lp:null,sfx:null,buf:{},ld:{},bad:{},cur:null,want:null,since:0,pos:{},voices:{},duckT:0,pre:false,w:null};
// Contexto a 22.050 Hz (a taxa dos arquivos); se o navegador recusar, usa a taxa padrão.
function audCtx(){if(AUD.ok)return AC;const K=window.AudioContext||window.webkitAudioContext;if(!K)return null;
 try{if(!AC){try{AC=new K({sampleRate:22050})}catch(e){AC=new K()}}const m=AC.createGain(),lp=AC.createBiquadFilter(),s=AC.createGain();lp.type='lowpass';lp.frequency.value=AC.sampleRate/2;m.connect(lp).connect(AC.destination);s.connect(AC.destination);Object.assign(AUD,{mus:m,lp,sfx:s,ok:true});return AC}catch(e){return null}}
const audUrl=(k,id)=>`audio/${k}/${id}.wav`;
// Baixa e decodifica sob demanda; arquivo ausente fica marcado e não é pedido de novo.
function audLoad(k,id){const key=(k==='musica'?'m:':'s:')+id;if(AUD.buf[key])return Promise.resolve(AUD.buf[key]);if(AUD.bad[key])return Promise.resolve(null);if(AUD.ld[key])return AUD.ld[key];if(!audCtx())return Promise.resolve(null);
 return AUD.ld[key]=fetch(audUrl(k,id)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>AC.decodeAudioData(a,ok,no))).then(b=>{AUD.buf[key]=b;return b}).catch(()=>{AUD.bad[key]=1;return null}).finally(()=>{delete AUD.ld[key]})}
// Toca um efeito. Devolve false se não tocou (som desligado, flag desligada ou arquivo ainda não carregado): quem chama usa o bipe.
function sfx(id,o){if(!S.sound||!S.f.sfxWav)return false;const b=AUD.buf['s:'+id];if(!b){if(AUD.ok)audLoad('sfx',id);return false}if(AC.state!=='running')return false;
 const L=SFXL[id]||[.7,3,0,0],n=AUD.voices[id]||0;if(n>=L[1])return true;
 try{const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.playbackRate.value=(o&&o.rate||1)*(L[2]?1+(Math.random()*2-1)*.03:1);g.gain.value=L[0]*(o&&o.v||1);s.connect(g).connect(AUD.sfx);AUD.voices[id]=n+1;s.onended=()=>{AUD.voices[id]=Math.max(0,(AUD.voices[id]||1)-1)};s.start();if(L[3])AUD.duckT=1.5}catch(e){return false}return true}
// Faixa desejada agora: {id, hold (s estável antes de trocar), fade (s), lp (Hz), vol}.
// bio: faixa do bioma do trecho atual, que fica pré-carregada até na doca.
function musWant(){
 const bio=G&&G.sec?(scOn()&&MUS[G.sec.vis.bk]?G.sec.vis.bk:MUSB[((G.sec.i||0)%MUSB.length+MUSB.length)%MUSB.length]):null;
 if(mode==='ad')return{id:'',bio,hold:0,fade:.6};
 if(mode==='pause'||mode==='set'||mode==='help'||mode==='box'){const p=mode==='pause'&&S.f.musDuck;return{id:AUD.cur?AUD.cur.id:'doca',bio,hold:0,fade:3,lp:p?600:0,vol:p?.4:1}}
 if(mode!=='play'||!bio)return{id:'doca',bio,hold:0,fade:3};
 const pir=!!(G.pending||G.pirates.some(q=>!q.flee&&!q.gone&&!q.toll)),ch=!!(G.sh&&G.sh.on);
 if(S.f.musPerigo){if(pir)return{id:'piratas',bio,hold:0,fade:1.5};if(ch)return{id:'chuva',bio,hold:0,fade:1.5}}
 const c=AUD.cur&&AUD.cur.id;return{id:bio,bio,hold:MUSP.includes(c)?4:MUSB.includes(c)?2:0,fade:3,lp:(pir||ch)&&!S.f.musPerigo?1800:0}}
// Começa uma faixa em loop: retoma a posição salva ou um compasso sorteado.
function musPlay(id,b,fade){const t=AC.currentTime,m=MUS[id]||{bpm:60,bars:1},off=AUD.pos[id]!=null?AUD.pos[id]:Math.floor(Math.random()*m.bars)*240/m.bpm;
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;s.loop=true;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+fade);s.connect(g).connect(AUD.mus);s.start(t,off%b.duration);AUD.cur={id,s,g,t0:t-off,dur:b.duration}}
// Para a faixa atual com fade e guarda onde ela estava.
function musStop(fade){const c=AUD.cur;if(!c)return;const t=AC.currentTime;AUD.pos[c.id]=((t-c.t0)%c.dur+c.dur)%c.dur;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+fade);try{c.s.stop(t+fade+.05)}catch(e){}AUD.cur=null}
// Ajusta um AudioParam só quando o valor muda.
const audSet=(p,v,tc)=>{if(p._v===v)return;p._v=v;p.setTargetAtTime(v,AC.currentTime,tc)};
// A cada quadro: escolhe a faixa (com histerese), troca com crossfade, aplica volume, filtro e o abaixar dos stingers.
function musSync(dt){const w=musWant();AUD.w=w;if(w.id!==AUD.want){AUD.want=w.id;AUD.since=0}else AUD.since+=dt;if(AUD.duckT>0)AUD.duckT-=dt;
 if(!AUD.ok||AC.state!=='running')return;
 const on=S.sound&&S.music;audSet(AUD.mus.gain,on?S.r.musVol/100*(w.vol||1)*(AUD.duckT>0?.6:1):0,.25);audSet(AUD.sfx.gain,S.r.sfxVol/100,.05);audSet(AUD.lp.frequency,w.lp||AC.sampleRate/2,.3);
 if(!on){musStop(.3);return}
 if(w.bio){audLoad('musica',w.bio);if(S.f.musPerigo&&AUD.buf['m:'+w.bio])for(const p of MUSP)audLoad('musica',p)}
 if(AUD.since<w.hold||(AUD.cur?AUD.cur.id:'')===w.id)return;
 if(!w.id){musStop(w.fade);return}
 const b=AUD.buf['m:'+w.id];if(!b){audLoad('musica',w.id);return}
 musStop(w.fade);musPlay(w.id,b,w.fade);
 const keep=['doca',w.id,w.bio,...(S.f.musPerigo?MUSP:[])];for(const k in AUD.buf)if(k.startsWith('m:')&&!keep.includes(k.slice(2)))delete AUD.buf[k]}
// Destrava o áudio a cada gesto enquanto o contexto não roda: o toque só vale como gesto no pointerup/touchend/click,
// o iOS suspende ('interrupted') em ligação ou bloqueio e o iOS antigo exige tocar um buffer dentro do gesto.
// Sessão 'playback' (iOS 17+): o som sai mesmo com a chave de silencioso ligada.
function audUnlock(){const c=audCtx();if(!c)return;const as=navigator.audioSession;if(as)try{as.type=S.f.audPlay?'playback':'auto'}catch(e){}
 if(c.state!=='running'){try{c.resume().catch(()=>{})}catch(e){}try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,c.sampleRate);s.connect(c.destination);s.start()}catch(e){}}
 if(!AUD.pre){AUD.pre=true;for(const id in SFXL)audLoad('sfx',id)}}
// Ouve os gestos, pré-carrega os efeitos e pausa com a aba escondida.
function initAudio(){for(const e of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(e,audUnlock,true);
 document.addEventListener('visibilitychange',()=>{if(!AC||!AUD.pre)return;try{(document.hidden?AC.suspend():AC.resume()).catch(()=>{})}catch(e){}})}
