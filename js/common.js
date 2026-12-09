const CFG = window.DON_PEDRITO_CONFIG || {};
const CATS = ['Entradas','Platos de fondo','Sopas','Postres','Bebidas'];
const ST = {'Nuevo':'#FF5263','En preparación':'#FF9F43','Listo':'#5425A8','Entregado':'#242033','Cancelado':'#a32b2b'};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => (CFG.CURRENCY || 'S/') + ' ' + Number(n || 0).toFixed(2);
const DISH_IMAGES = {
  'Ceviche Clásico':'img/1.jpg',
  'Papa a la Huancaína':'img/2.jpg',
  'Lomo Saltado':'img/3.jpg',
  'Ají de Gallina':'img/4.jpg',
  'Trucha Frita':'img/5.jpg',
  'Sopa a la Minuta':'img/6.jpg',
  'Suspiro a la Limeña':'img/7.jpg',
  'Chicha Morada':'img/8.jpg'
};
const PAL = {'Entradas':['#FF9F43','#FFD166','#5BAA5B'],'Platos de fondo':['#B5532B','#FFC857','#FFF3E9'],'Sopas':['#F2B84B','#E4572E','#7FB069'],'Postres':['#F4D6A0','#FF5263','#FFF3E9'],'Bebidas':['#7A1F5C','#FF5263','#FFF3E9']};
// Imagen de respaldo (plato ilustrado) cuando el producto no tiene foto
function plate(p){
  let h = 0; for (const c of p.name || '') h = (h*31 + c.charCodeAt(0)) % 997;
  const [a,b,c2] = PAL[p.cat] || PAL['Entradas']; let f = '';
  for (let i=0;i<7;i++){const r=14+(h*(i+3))%12,x=70+(h*(i+5)*7)%60,y=52+(h*(i+2)*5)%38;f+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${i%3?a:b}"/>`}
  for (let i=0;i<5;i++){f+=`<ellipse cx="${75+(h*(i+1)*11)%55}" cy="${55+(h*(i+4)*3)%35}" rx="9" ry="4" fill="${c2}" transform="rotate(${(h*i*13)%180} 100 70)"/>`}
  const bev = p.cat==='Bebidas', pst = p.cat==='Postres';
  const body = bev ? `<path d="M72 30h56l-6 80a8 8 0 0 1-8 7H86a8 8 0 0 1-8-7z" fill="${a}"/><path d="M76 52h48l-3 56H79z" fill="${b}" opacity=".5"/><circle cx="118" cy="38" r="9" fill="${c2}"/>`
    : `<ellipse cx="100" cy="118" rx="78" ry="10" fill="#0003"/><circle cx="100" cy="70" r="58" fill="#fff"/><circle cx="100" cy="70" r="48" fill="#f1e6da"/><circle cx="100" cy="70" r="40" fill="#fff"/>${pst?`<path d="M68 82q32-50 64 0z" fill="${a}"/><path d="M80 66q20-24 40 0z" fill="${c2}"/><circle cx="100" cy="46" r="6" fill="${b}"/>`:f}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><defs><radialGradient id="g" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#6b3fc4"/><stop offset="1" stop-color="#242033"/></radialGradient></defs><rect width="200" height="140" fill="url(#g)"/><circle cx="30" cy="20" r="26" fill="#FF9F43" opacity=".18"/>${body}</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
const imgOf = p => p.img || DISH_IMAGES[p.name] || plate(p);
