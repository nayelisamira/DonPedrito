let products=[], orders=[], editing=null, msg='';
const PASS = CFG.ADMIN_PASSWORD || 'admin';
const authed = () => sessionStorage.getItem('dp_admin') === '1';

function loginHTML(){ return `<div class="panel login"><h2>Acceso administrador</h2><label>Contraseña</label><input type="password" id="pw" autofocus><p class="small" id="lerr"></p><button class="btn" id="login">Entrar</button></div>`; }
function adminHTML(){
  const nw = orders.filter(o=>o.status==='Nuevo').length;
  const e = editing || {};
  return `${msg?`<div class="msg">${esc(msg)}</div>`:''}
  <div class="panel"><h2>Pedidos recibidos ${nw?`<span class="st" style="background:var(--te)">${nw} nuevos</span>`:''}</h2>${orders.length?orders.map(o=>`<div class="item" style="align-items:flex-start"><div><b>${esc(o.name)}</b> · ${esc(o.phone)}<div class="small">${esc(o.address)}${o.notes?' · “'+esc(o.notes)+'”':''}</div><div>${(o.items||[]).map(i=>`${i.q}× ${esc(i.n)}`).join(', ')}</div><div class="small">${new Date(o.ts).toLocaleString('es-PE')}</div></div><div style="text-align:right"><div class="pr">${money(o.total)}</div><select data-st="${o.id}">${Object.keys(ST).map(s=>`<option ${s===o.status?'selected':''}>${s}</option>`).join('')}</select></div></div>`).join(''):'<p class="small">Aún no hay pedidos.</p>'}</div>
  <div class="panel" id="formp"><h2>${e.id?'Editar':'Agregar'} producto</h2><input type="hidden" id="eid" value="${esc(e.id)}">
  <div class="f2"><div><label>Nombre</label><input id="en" value="${esc(e.name)}"></div><div><label>Precio (${esc(CFG.CURRENCY||'S/')})</label><input id="ep" type="number" step="0.5" min="0" value="${esc(e.price)}"></div></div>
  <div class="f2"><div><label>Categoría</label><select id="ec">${CATS.map(c=>`<option ${c===e.cat?'selected':''}>${c}</option>`).join('')}</select></div><div><label>Emoji (opcional)</label><input id="ee" value="${esc(e.emoji||'🍽️')}"></div></div>
  <label>Descripción</label><textarea id="ed" rows="2">${esc(e.desc)}</textarea>
  <label>Imagen: pega un enlace (https://…) o sube una foto</label><input id="eimg" placeholder="https://…" value="${esc(e.img && !e.img.startsWith('data:') ? e.img : '')}">
  <input type="file" id="ei" accept="image/*" style="margin-top:6px"><p class="small" id="eis">${e.img&&e.img.startsWith('data:')?'Foto subida conservada.':''}</p>
  <button class="btn g" id="save">Guardar producto</button> <button class="btn o" id="clr">Limpiar</button></div>
  <div class="panel"><h2>Productos (${products.length})</h2>${products.map(p=>`<div class="item"><div class="row" style="justify-content:flex-start"><img class="thumb" src="${esc(imgOf(p))}" alt=""><div><b>${esc(p.name)}</b> <span class="tag">${esc(p.cat)}</span>${p.available===false?' <span class="st" style="background:#a32b2b">Oculto</span>':''}<div class="small">${money(p.price)}</div></div></div><div><button class="btn o" data-ed="${p.id}">Editar</button> <button class="btn o" data-tg="${p.id}">${p.available===false?'Mostrar':'Ocultar'}</button> <button class="btn d" data-del="${p.id}">Eliminar</button></div></div>`).join('')||'<p class="small">Sin productos.</p>'}
  <p><button class="btn o" id="seed">Cargar platos de ejemplo</button></p></div>`;
}
function render(){
  $('#app').innerHTML = authed() ? adminHTML() : loginHTML();
  $('#out').classList.toggle('hid', !authed());
}
function resize(file, max=700){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onerror=rej; r.onload=()=>{ const im=new Image(); im.onerror=rej; im.onload=()=>{ const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas'); c.width=im.width*k; c.height=im.height*k; c.getContext('2d').drawImage(im,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',.8)); }; im.src=r.result; }; r.readAsDataURL(file); }); }
let uploaded = '';
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.id==='login'){ if ($('#pw').value===PASS){ sessionStorage.setItem('dp_admin','1'); render(); } else $('#lerr').textContent='Contraseña incorrecta.'; return; }
  if (t.id==='out'){ sessionStorage.removeItem('dp_admin'); render(); return; }
  if (!authed()) return;
  if (t.id==='save'){
    const name=$('#en').value.trim(), price=parseFloat($('#ep').value);
    if (!name||isNaN(price)){ $('#eis').textContent='Escribe nombre y precio.'; return; }
    const old = products.find(p=>p.id===$('#eid').value) || {};
    const url = $('#eimg').value.trim();
    const p = {...old, id:$('#eid').value||undefined, name, price, cat:$('#ec').value, emoji:$('#ee').value||'🍽️', desc:$('#ed').value.trim(), img: uploaded || url || (old.img&&old.img.startsWith('data:')&&!url?old.img:''), available: old.available!==false};
    if (!p.id) delete p.id;
    try { await Store.saveProduct(p); msg='Producto guardado ✓'; editing=null; uploaded=''; } catch(x){ msg='No se pudo guardar (¿imagen muy pesada?).'; }
    render(); setTimeout(()=>{msg='';},3000);
  } else if (t.id==='clr'){ editing=null; uploaded=''; render(); }
  else if (t.id==='seed'){ if (!products.length || confirm('Esto agregará los platos de ejemplo. ¿Continuar?')) { await Store.seed(); } }
  else if (t.dataset.ed){ editing=products.find(p=>p.id===t.dataset.ed); uploaded=''; render(); $('#formp').scrollIntoView({behavior:'smooth'}); }
  else if (t.dataset.tg){ const p=products.find(x=>x.id===t.dataset.tg); await Store.saveProduct({...p,available:p.available===false}); }
  else if (t.dataset.del){ if (t.dataset.arm===t.dataset.del) await Store.removeProduct(t.dataset.del); else { t.dataset.arm=t.dataset.del; t.textContent='¿Seguro?'; } }
});
document.addEventListener('change', async e => {
  if (e.target.dataset.st) await Store.setStatus(e.target.dataset.st, e.target.value);
  if (e.target.id==='ei' && e.target.files[0]){ $('#eis').textContent='Procesando imagen…'; try{ uploaded=await resize(e.target.files[0]); $('#eis').textContent='Foto lista ✓ (pulsa Guardar)'; }catch(x){ $('#eis').textContent='No se pudo leer la imagen.'; } }
});
document.addEventListener('keydown', e => { if (e.key==='Enter' && e.target.id==='pw') $('#login').click(); });
const redraw = () => { if (authed() && document.activeElement && ['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)) return; render(); };
Store.onProducts(l => { products=l; redraw(); });
Store.onOrders(l => { orders=l; redraw(); });
render();
