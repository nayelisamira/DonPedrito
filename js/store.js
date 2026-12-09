// Capa de datos: modo LOCAL (localStorage) o FIREBASE (compartido entre dispositivos)
const SEED = [
 {name:'Ceviche Clásico',price:32,cat:'Entradas',emoji:'🐟',desc:'Pescado fresco del día marinado en limón, ají limo, cebolla morada y camote glaseado.',img:'img/1.jpg'},
 {name:'Papa a la Huancaína',price:16,cat:'Entradas',emoji:'🥔',desc:'Papas amarillas bañadas en cremosa salsa de ají amarillo, con huevo y aceituna.',img:'img/2.jpg'},
 {name:'Lomo Saltado',price:34,cat:'Platos de fondo',emoji:'🥩',desc:'Lomo fino salteado al wok con cebolla, tomate y papas fritas, acompañado de arroz.',img:'img/3.jpg'},
 {name:'Ají de Gallina',price:28,cat:'Platos de fondo',emoji:'🍛',desc:'Pollo deshilachado en salsa cremosa de ají amarillo, con arroz blanco y papa sancochada.',img:'img/4.jpg'},
 {name:'Trucha Frita',price:30,cat:'Platos de fondo',emoji:'🐠',desc:'Trucha crocante con ensalada fresca, papas doradas y salsa criolla.',img:'img/5.jpg'},
 {name:'Sopa a la Minuta',price:18,cat:'Sopas',emoji:'🍜',desc:'Caldo reconfortante con carne, fideos, papa, huevo y un toque de leche.',img:'img/6.jpg'},
 {name:'Suspiro a la Limeña',price:14,cat:'Postres',emoji:'🍮',desc:'Dulce de leche suave coronado con merengue al oporto.',img:'img/7.jpg'},
 {name:'Chicha Morada',price:9,cat:'Bebidas',emoji:'🍷',desc:'Refresco tradicional de maíz morado, piña y canela. Jarra personal.',img:'img/8.jpg'}
].map((p,i)=>({...p,available:true,ts:i+1}));

const Store = (() => {
  const useFb = CFG.firebase && CFG.firebase.apiKey && window.firebase;
  if (useFb) {
    firebase.initializeApp(CFG.firebase);
    const db = firebase.firestore();
    return {
      mode: 'firebase',
      onProducts: cb => db.collection('products').onSnapshot(s => cb(s.docs.map(d => ({id:d.id,...d.data()})).sort((a,b)=>(a.ts||0)-(b.ts||0)))),
      saveProduct: p => { const {id,...d} = p; return id ? db.collection('products').doc(id).set(d) : db.collection('products').add({...d,ts:Date.now()}); },
      removeProduct: id => db.collection('products').doc(id).delete(),
      onOrders: cb => db.collection('orders').orderBy('ts','desc').onSnapshot(s => cb(s.docs.map(d => ({id:d.id,...d.data()})))),
      addOrder: o => db.collection('orders').add(o),
      setStatus: (id,st) => db.collection('orders').doc(id).update({status:st}),
      seed: () => Promise.all(SEED.map(p => db.collection('products').add(p)))
    };
  }
  // ---- Modo local ----
  const KP = 'dp_products', KO = 'dp_orders';
  const bc = 'BroadcastChannel' in window ? new BroadcastChannel('dp') : null;
  const read = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } };
  const subs = {p:new Set(), o:new Set()};
  const emit = () => { subs.p.forEach(f=>f(read(KP,[]))); subs.o.forEach(f=>f(read(KO,[]))); };
  const write = (k,v) => { localStorage.setItem(k, JSON.stringify(v)); emit(); bc && bc.postMessage(1); };
  if (localStorage.getItem(KP) === null) localStorage.setItem(KP, JSON.stringify(SEED.map((p,i)=>({...p,id:'p'+(i+1)}))));
  window.addEventListener('storage', emit); bc && (bc.onmessage = emit);
  const uid = () => Math.random().toString(36).slice(2,10);
  const sub = (set,get) => cb => { set.add(cb); cb(get()); return () => set.delete(cb); };
  return {
    mode: 'local',
    onProducts: sub(subs.p, () => read(KP,[])),
    saveProduct: async p => { const l = read(KP,[]); if (p.id) { const i = l.findIndex(x=>x.id===p.id); l[i] = p; } else l.push({...p,id:uid(),ts:Date.now()}); write(KP,l); },
    removeProduct: async id => write(KP, read(KP,[]).filter(x=>x.id!==id)),
    onOrders: sub(subs.o, () => read(KO,[]).sort((a,b)=>b.ts-a.ts)),
    addOrder: async o => write(KO, [...read(KO,[]), {...o,id:uid()}]),
    setStatus: async (id,st) => write(KO, read(KO,[]).map(o => o.id===id ? {...o,status:st} : o)),
    seed: async () => write(KP, SEED.map((p,i)=>({...p,id:'p'+(i+1)})))
  };
})();
