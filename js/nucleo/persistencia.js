// Persistência: todo acesso ao localStorage passa por aqui. KP separa os saves deste jogo (tfc_) e de cada ambiente (hml_, dev_).
// Expõe: KP, ldJ, svJ
const KP='tfc_'+((window.TF_ENV&&TF_ENV.prefix)||'');
const ldJ=(k,d)=>{try{const v=localStorage.getItem(KP+k);return v?JSON.parse(v):d}catch(e){return d}};
const svJ=(k,v)=>{try{localStorage.setItem(KP+k,JSON.stringify(v))}catch(e){}};
