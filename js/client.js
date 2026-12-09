let cat='Todos', cart={}, products=[], view='m', prof={}, flash='', placed=null, loaded=false;
try { prof = JSON.parse(localStorage.getItem('dp_prof')) || {}; } catch(e){}
const total = () => Object.entries(cart).reduce((s,[id,q]) => { const p = products.find(x=>x.id===id); return s + (p ? p.price*q : 0); }, 0);

function menuHTML(){
  const list = products.filter(p => p.available!==false && (cat==='Todos' || p.cat===cat));
  return `<div class="hero"><div class="k">RESTAURANTE</div><h1>Sabores de casa,<br>hechos con cariño</h1><p>Cocina criolla preparada al momento. Elige tus platos y haz tu pedido en línea.</p><div class="hb"><span>🕐 Lun–Dom 11:00–22:00</span><span>🛵 Delivery y recojo</span><span>⭐ Ingredientes frescos</span></div></div>
  <div class="cats">${['Todos',...CATS].map(c=>`<button class="chip ${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join('')}</div>
  ${!loaded?'<p class="small">Cargando carta…</p>':list.length?`<div class="grid">${list.map(p=>`<div class="card"><div class="pic"><img src="${esc(imgOf(p))}" alt="${esc(p.name)}" loading="lazy"></div><div class="cb"><div class="row"><h3>${esc(p.name)}</h3><span class="tag">${esc(p.cat)}</span></div><p>${esc(p.desc)}</p><div class="row"><span class="pr">${money(p.price)}</span><button class="btn" data-add="${p.id}">Agregar</button></div></div></div>`).join('')}</div>`:'<p class="small">Aún no hay platos en esta categoría.</p>'}`;
}
function cartHTML(){
  if (placed) return `<div class="panel"><h2>¡Gracias, ${esc(placed.name)}!</h2><p>Tu pedido fue enviado a la cocina. Total: <b>${money(placed.total)}</b>. Te contactaremos al ${esc(placed.phone)}.</p><button class="btn" data-go="m">Volver a la carta</button></div>`;
  const ids = Object.keys(cart).filter(id => products.find(p=>p.id===id));
  if (!ids.length) return `<div class="panel"><h2>Tu pedido</h2><p>Todavía no agregaste nada.</p><button class="btn" data-go="m">Ver la carta</button></div>`;
  return `${flash?`<div class="msg warn">${esc(flash)}</div>`:''}<div class="panel"><h2>Tu pedido</h2>${ids.map(id=>{const p=products.find(x=>x.id===id);return `<div class="item"><div>${esc(p.emoji||'🍽️')} ${esc(p.name)}<div class="small">${money(p.price)} c/u</div></div><div class="q"><button data-q="${id}" data-d="-1">−</button> <b>${cart[id]}</b> <button data-q="${id}" data-d="1">+</button> <b class="pr" style="margin-left:8px">${money(p.price*cart[id])}</b></div></div>`}).join('')}
  <div class="row" style="margin-top:10px"><b>Total</b><span class="pr">${money(total())}</span></div></div>
  <div class="panel"><h2>Tus datos</h2><div class="f2"><div><label>Nombre completo</label><input id="pn" value="${esc(prof.name)}"></div><div><label>Teléfono</label><input id="pp" value="${esc(prof.phone)}"></div></div>
  <label>Dirección de entrega (o escribe "Recojo en local")</label><input id="pa" value="${esc(prof.address)}"><label>Notas (opcional)</label><textarea id="pt" rows="2"></textarea>
  <p class="small">Tus datos se guardan en este dispositivo para tus próximos pedidos.</p><button class="btn g" id="send">Confirmar pedido</button></div>`;
}
function render(){
  const n = Object.values(cart).reduce((a,b)=>a+b,0);
  $('#cn').textContent = n ? '('+n+')' : '';
  $('#nM').classList.toggle('on', view==='m'); $('#nC').classList.toggle('on', view==='c');
  $('#app').innerHTML = view==='m' ? menuHTML() : cartHTML();
  const f = $('#fab'); f.classList.toggle('hid', !(n && view==='m')); f.textContent = '🛒 Ver pedido · ' + money(total());
}
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id==='nM') view='m'; else if (t.id==='nC'||t.id==='fab') { view='c'; placed=null; }
  else if (t.dataset.cat) cat=t.dataset.cat;
  else if (t.dataset.add) cart[t.dataset.add]=(cart[t.dataset.add]||0)+1;
  else if (t.dataset.go) view=t.dataset.go;
  else if (t.dataset.q) { const id=t.dataset.q; cart[id]=(cart[id]||0)+Number(t.dataset.d); if (cart[id]<=0) delete cart[id]; }
  else if (t.id==='send') return send(t);
  else return;
  flash=''; render();
});
async function send(btn){
  const name=$('#pn').value.trim(), phone=$('#pp').value.trim(), address=$('#pa').value.trim(), notes=$('#pt').value.trim();
  if (!name||!phone||!address){ flash='Completa nombre, teléfono y dirección.'; render(); return; }
  prof={name,phone,address}; try{localStorage.setItem('dp_prof',JSON.stringify(prof))}catch(e){}
  const items = Object.entries(cart).map(([id,q])=>{const p=products.find(x=>x.id===id);return p&&{n:p.name,p:p.price,q}}).filter(Boolean);
  const o = {name,phone,address,notes,items,total:total(),status:'Nuevo',ts:Date.now()};
  btn.disabled=true; btn.textContent='Enviando…';
  try { await Store.addOrder(o); placed=o; cart={}; flash=''; }
  catch(x){ flash='No se pudo enviar el pedido. Intenta de nuevo.'; }
  render();
}
Store.onProducts(l => { products=l; loaded=true; if (!(view==='c' && document.activeElement && document.activeElement.tagName==='INPUT')) render(); });
render();
