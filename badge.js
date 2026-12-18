// Selo de ambiente: aparece em homologação e local, nunca em produção.
// Mostra ambiente, versão e commit, e oferece apagar o save deste ambiente.
(()=>{const E=window.TF_ENV||{};if(!E.name||E.name==='prod')return;
 const show=()=>{const b=document.createElement('div');b.id='envBadge';
  b.style.cssText='position:fixed;right:calc(50% + 56px);top:0;z-index:9999;display:flex;gap:5px;align-items:center;font:600 9px/1.3 system-ui,sans-serif;white-space:nowrap;color:#0a0812;background:#ffd166e6;padding:1px 6px 2px;border-radius:0 0 6px 6px;pointer-events:none';
  const t=document.createElement('span');t.textContent=`${E.name.toUpperCase()} · ${E.version||'?'} · ${E.commit||'?'}`;
  const x=document.createElement('button');x.type='button';x.textContent='apagar save';x.title='Apaga o save deste ambiente';x.style.cssText='pointer-events:auto;font:inherit;border:0;border-radius:4px;padding:0 5px;background:#0a0812;color:#ffd166;cursor:pointer';
  x.onclick=()=>{if(!confirm(`Apagar o save de ${E.name}?`))return;const p='tfc_'+(E.prefix||'');Object.keys(localStorage).filter(k=>E.prefix&&k.startsWith(p)).forEach(k=>localStorage.removeItem(k));location.reload()};
  b.append(t,x);document.body.appendChild(b)};
 document.readyState==='loading'?addEventListener('DOMContentLoaded',show):show()})();
