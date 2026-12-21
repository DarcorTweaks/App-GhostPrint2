/* Cada pedido pertenece a una venta. Los cambios de etapa actualizan únicamente su ficha de taller. */
(function () {
  'use strict';
  const etapas={
    pendiente:{titulo:'Pendiente',acciones:[['diseno','Iniciar diseño'],['produccion','Pasar a producción']]},
    diseno:{titulo:'Diseño',acciones:[['produccion','Diseño aprobado · producir']]},
    produccion:{titulo:'En producción',acciones:[['listo','Marcar listo']]},
    listo:{titulo:'Listo',acciones:[['entregado','Confirmar entrega']]},
    entregado:{titulo:'Entregado',acciones:[]}
  };
  const activas=['pendiente','diseno','produccion','listo'];
  const hora=new Intl.DateTimeFormat('es-VE',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'America/Caracas'});
  const cantidades=new Intl.NumberFormat('es-VE',{maximumFractionDigits:4});
  const visibles=v=>isFullAccess()||v.vendedor===user.nombre;
  let archivo=false, filtro='';
  function evento(estado){return {estado,fecha:new Date().toISOString(),persona:user.nombre};}
  function nuevo(){return {estado:'pendiente',historial:[evento('pendiente')]};}
  function fechaHora(fecha){
    const t=Date.parse(fecha);
    return Number.isFinite(t)?hora.format(t):'';
  }
  function numero(v){return v.numeroFactura?'Factura '+v.numeroFactura:'Venta del '+(v.fecha||'');}
  function listado(){return (S.ventas||[]).filter(visibles);}
  async function cambiar(id,anterior,siguiente){
    const ref=db.collection('ventas').doc(String(id));
    await db.runTransaction(async tx=>{
      const v=(await tx.get(ref)).data();
      if(!v||!visibles(v))throw Error('La venta ya no está disponible.');
      const ficha=v.produccion,estado=ficha?.estado||'';
      if(estado===siguiente)return;
      if(estado!==anterior)throw Error('El pedido cambió de etapa. Revisa su posición actual.');
      if(!estado && siguiente==='pendiente'){tx.update(ref,{requiereTaller:true,produccion:nuevo()});return;}
      if(!etapas[estado]?.acciones.some(([destino])=>destino===siguiente))throw Error('Este cambio de etapa no está disponible.');
      tx.update(ref,{produccion:{...ficha,estado:siguiente,historial:[...(ficha.historial||[]),evento(siguiente)]}});
    });
  }
  function tarjeta(v){
    const p=v.produccion, items=v.items||[];
    const historial=(p.historial||[]).map(h=>'<li><strong>'+safe(etapas[h.estado]?.titulo||h.estado)+'</strong> · '+safe(fechaHora(h.fecha))+' · '+safe(h.persona)+'</li>').join('');
    const articulos=items.map(i=>{
      const texto=i.concepto||i.prod||i.m||'Trabajo',qty=Number(i.u??i.c);
      const unidad=i.u?' ud':(i.mat_key&&S.inventario?.[i.mat_key]?.unidad?' '+S.inventario[i.mat_key].unidad:'');
      return '<li><strong>'+safe(Number.isFinite(qty)?cantidades.format(qty)+unidad:'')+'</strong><span>'+safe(texto)+(i.prod&&i.prod!==texto?' · '+safe(i.prod):'')+(i.codigo?' <small>'+safe(i.codigo)+'</small>':'')+'</span></li>';
    }).join('');
    const botones=etapas[p.estado].acciones.map(([destino,label],i)=>'<button class="gp-job-action'+(i?' secondary':'')+'" data-destino="'+destino+'">'+label+'</button>').join('');
    return '<article class="gp-job" data-venta="'+safe(v.id)+'" data-estado="'+p.estado+'"><span class="gp-job-ref">'+safe(numero(v))+'</span><h3>'+safe(v.cliente)+'</h3><ul class="gp-job-items">'+articulos+'</ul>'+
      (v.ordenCompra?'<p class="gp-job-oc">'+safe(v.ordenCompra)+'</p>':'')+
      '<details><summary>Historial del pedido</summary><ul class="gp-job-history">'+historial+'</ul></details><div class="gp-job-actions">'+botones+'</div></article>';
  }
  function tablero(app){
    const conFicha=listado().filter(v=>Object.hasOwn(etapas,v.produccion?.estado));
    const entregados=conFicha.filter(v=>v.produccion.estado==='entregado');
    const seleccion=archivo?['entregado']:activas;
    const grupo=estado=>{
      const lista=conFicha.filter(v=>v.produccion.estado===estado);
      return '<section class="gp-lane gp-lane-'+estado+'"><header><h2>'+etapas[estado].titulo+'</h2><span>'+lista.length+'</span></header>'+
        (lista.length?lista.map(tarjeta).join(''):'<p class="gp-lane-empty">Sin pedidos</p>')+'</section>';
    };
    app.innerHTML='<section class="gp-work"><div class="gp-work-heading"><div><h1 class="pt">Producción de pedidos</h1></div><button class="studio-secondary" id="gpVincular">Vincular venta existente</button></div><div class="gp-work-tabs"><button aria-pressed="'+!archivo+'" data-tab="activos">En taller · '+(conFicha.length-entregados.length)+'</button><button aria-pressed="'+archivo+'" data-tab="archivo">Entregados · '+entregados.length+'</button></div>'+
      (!archivo?'<label class="gp-work-filter">Mostrar etapa <select id="gpFiltro"><option value="">Todas</option>'+activas.map(x=>'<option value="'+x+'"'+(filtro===x?' selected':'')+'>'+etapas[x].titulo+'</option>').join('')+'</select></label>':'')+
      '<div class="gp-work-grid'+(archivo||filtro?' gp-one-lane':'')+'">'+seleccion.filter(e=>archivo||!filtro||e===filtro).map(grupo).join('')+'</div></section>';
    const root=app.firstElementChild;
    root.querySelector('#gpVincular').onclick=vincular;
    root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{archivo=b.dataset.tab==='archivo';tablero(app);});
    const select=root.querySelector('#gpFiltro');if(select)select.onchange=()=>{filtro=select.value;tablero(app);};
    root.addEventListener('click',async e=>{
      const b=e.target.closest('button[data-destino]');if(!b)return;
      const card=b.closest('[data-venta]');b.disabled=true;
      try{await cambiar(card.dataset.venta,card.dataset.estado,b.dataset.destino);toast('Pedido actualizado · '+etapas[b.dataset.destino].titulo);}
      catch(err){toast(err.message);}finally{b.disabled=false;}
    });
  }
  function vincular(){
    const ventas=listado().filter(v=>!v.produccion).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))||Number(b.id)-Number(a.id));
    if(!ventas.length){toast('Todas las ventas disponibles ya están vinculadas o aún no hay ventas.');return;}
    openForm({title:'Vincular venta al taller',fields:[{id:'venta',label:'Venta',type:'select',options:ventas.map(v=>({v:v.id,t:numero(v)+' · '+v.cliente}))}],saveLabel:'Crear pedido pendiente',onSave:async datos=>{
      try{await cambiar(datos.venta,'','pendiente');archivo=false;filtro='';render();toast('Pedido vinculado.');}
      catch(e){toast(e.message);return false;}
    }});
  }
  window.rProduccion=tablero;
  window.nuevoPedidoProduccion=nuevo;
})();
