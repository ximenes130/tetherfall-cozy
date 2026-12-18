// Ícones SVG dos módulos, como texto e como imagem pré-carregada.
// Expõe: svgIc, ICIMG
const svgIc=(m,col)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" color="${col}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${m.ic}</svg>`;
const ICIMG={};for(const m of [...MODS,...XIC,...OF]){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgIc(m,'#22e6ff'));ICIMG[m.id]=im}
{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgIc(XIC.find(x=>x.id==='star'),'#ffd166'));ICIMG.star=im}
