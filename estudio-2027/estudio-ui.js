/* Navegación y mesa de trabajo de la edición local de GhostPrint. */
(function () {
  'use strict';

  const paths = {
    produccion:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M9 4v16M15 4v16M5 8h2m4 0h2m4 0h2"/>',
    inicio:'<path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/>',
    ventas:'<path d="M12 4v16M4 12h16"/>',
    historial:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8M8 12h6"/>',
    cotizaciones:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h6"/>',
    cobros:'<path d="M4 7h16v12H4zM4 11h16M7 15h4"/>',
    catalogo:'<path d="M3 4h8v7H3zM14 4h7v7h-7zM3 14h8v7H3zM14 14h7v7h-7z"/>',
    inventario:'<path d="m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5"/>',
    compras:'<path d="M2 5h3l3 11h10l3-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
    gastos:'<path d="M3 7h17v13H3zM3 7l13-4v4M15 11h6v5h-6z"/>',
    reportes:'<path d="M3 3v17h18M7 16v-4m5 4V6m5 10v-7"/>',
    meses:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    cuadre:'<path d="M5 4h14v17H5zM8 12l3 3 5-7"/>',
    clientes:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    empleados:'<circle cx="10" cy="8" r="3"/><path d="M3 20v-2a7 7 0 0 1 14 0v2m0-15a3 3 0 0 1 0 6m2 3c2 1 3 3 3 6"/>',
    vendedores:'<path d="m3 17 6-6 4 4 8-10m-6 0h6v6"/>',
    usdt:'<circle cx="12" cy="12" r="9"/><path d="M8 8h8m-4 0v9m-5-6c2 2 8 2 10 0"/>',
    more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    upRight:'<path d="M6 18 18 6M7 6h11v11"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
    layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    printer:'<path d="M7 8V3h10v5M7 17H3V9h18v8h-4M7 14h10v7H7zM17 11h1"/>',
    monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-4 0h8"/>',
    trend:'<path d="m3 17 6-6 4 4 8-9m-6 0h6v6"/>',
    settings:'<path d="M4 6h9m4 0h3M4 12h3m4 0h9M4 18h9m4 0h3"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
    save:'<path d="M12 3v11m-4-4 4 4 4-4M4 16v5h16v-5"/>'
  };
  function icon(name) {
    return '<svg class="studio-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.layers)+'</svg>';
  }
  const sections = [
    {label:'Taller', pages:[['inicio','Resumen'],['ventas','Nueva venta'],['produccion','Producción'],['historial','Facturas'],['clientes','Clientes'],['cotizaciones','Presupuestos y entregas']]},
    {label:'Inventario', pages:[['catalogo','Catálogo'],['inventario','Existencias'],['compras','Compras'],['cuadre','Cuadre de stock']]},
    {label:'Finanzas', pages:[['cobrar','Por cobrar'],['gastos','Caja y gastos'],['reportes','Reportes'],['meses','Detalle por mes'],['usdt','Billetera USDT']]},
    {label:'Administración', pages:[['empleados','Equipo'],['vendedores','Ventas por persona'],['more','Herramientas']]}
  ];
  const pageNames = Object.fromEntries(sections.flatMap(g=>g.pages));
  const compact = ['inicio','ventas','produccion','cobrar','more'];
  const compactNames = {inicio:'Inicio',ventas:'Vender',produccion:'Taller',cobrar:'Cobrar',more:'Más',inventario:'Stock',historial:'Facturas'};
  const desktopPages = {Taller:['inicio','ventas','produccion','historial','clientes','cotizaciones'],Inventario:['catalogo','inventario'],Finanzas:['cobrar','gastos','reportes'],Administración:['more']};
  const mark = '<img class="gp-brand-icon" src="marca-icono.png" width="42" height="42" alt="GhostPrint">';
  let mobilePages = compact;
  let dashboardPeriod = 'mes';
  const amounts = new Intl.NumberFormat('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const dollars = x=>'$'+amounts.format(Number(x)||0);

  function navButton(id, name, mobile) {
    const active=view===id || (mobile && id==='more' && !mobilePages.includes(view));
    return '<button type="button" id="'+(mobile?'studio-mobile-':'n-')+id+'" class="nb'+(mobile?' studio-mobile':'')+(active?' on':'')+'" data-studio-to="'+id+'"'+(active?' aria-current="page"':'')+'><span class="ic">'+icon(id==='cobrar'?'cobros':id)+'</span><span>'+name+'</span></button>';
  }
  function buildHeader() {
    const header=document.getElementById('hdr');
    if(!header.querySelector('.studio-header-location')) {
      header.innerHTML='<div class="studio-header-location"><span class="studio-mobile">'+mark+'</span><span class="studio-header-path"></span></div><span class="studio-header-status" title="Los datos de esta edición se guardan en este navegador">'+icon('monitor')+' Vista previa local</span><span id="ubadge" hidden></span>';
    }
    const section = sections.find(group=>group.pages.some(page=>page[0]===view));
    const path=header.querySelector('.studio-header-path');
    path.innerHTML='<span class="studio-path-parent">'+(section?section.label:'GhostPrint')+' <span aria-hidden="true">/</span> </span><strong>'+safe(pageNames[view]||'Herramientas')+'</strong>';
    header.querySelector('#ubadge').textContent=user.nombre;
  }
  function drawNav() {
    const nav=document.getElementById('nav');
    mobilePages=isFullAccess()?compact:['ventas','produccion','historial','inventario','more'];
    document.body.dataset.view=view;
    document.getElementById('app').dataset.view=view;
    nav.setAttribute('aria-label','Navegación principal');
    let html='<div class="studio-nav-brand studio-desktop">'+mark+'<div><div class="studio-brand-name">GhostPrint</div><div class="studio-brand-sub">Estudio 2027</div></div></div>';
    sections.forEach(section=>{
      const pages=section.pages.filter(([id])=>canAccess(id)&&(desktopPages[section.label].includes(id)||view===id));
      if(pages.length) html+='<div class="studio-nav-group studio-desktop"><div class="studio-nav-caption">'+section.label+'</div>'+pages.map(([id,name])=>navButton(id,name,false)).join('')+'</div>';
    });
    html+=mobilePages.map(id=>navButton(id,compactNames[id],true)).join('');
    if(nav.innerHTML!==html) nav.innerHTML=html;
    buildHeader();
  }
  function localDayLabel(iso) {
    return new Intl.DateTimeFormat('es-VE',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(iso+'T12:00:00Z'));
  }
  function metric(label,value,caption,symbol,accent,route) {
    return '<button type="button" class="studio-metric '+accent+'" data-studio-to="'+route+'"><span class="studio-metric-top"><span class="studio-metric-label">'+label+'</span><span class="studio-metric-icon">'+icon(symbol)+'</span></span><strong>'+dollars(value)+'</strong><small>'+caption+'</small></button>';
  }
  function quick(route,label,detail,symbol) {
    return '<button type="button" class="studio-quick-action" data-studio-to="'+route+'"><span class="studio-quick-icon">'+icon(symbol)+'</span><span><strong>'+label+'</strong><small>'+detail+'</small></span><span class="studio-arrow">'+icon('arrow')+'</span></button>';
  }
  function activity() {
    const date=today();
    const days=Array.from({length:7},(_,i)=>{
      const utc=new Date(date+'T12:00:00Z'); utc.setUTCDate(utc.getUTCDate()-6+i);
      return utc.toISOString().slice(0,10);
    });
    const weeks=resumenPorFecha(S.ventas||[],S.gastos||[],x=>days.includes(x.slice(0,10))?x.slice(0,10):null);
    const max=Math.max(0,...Object.values(weeks).map(row=>Math.max(row.cobrado,row.gastos)));
    const plot=days.map(d=>{
      const row=weeks[d]||resumenVacio();
      const name=localDayLabel(d);
      return '<div class="studio-chart-day" title="'+name+' · Cobros '+dollars(row.cobrado)+' · Salidas '+dollars(row.gastos)+'"><div class="studio-bar-pair" aria-hidden="true"><i style="height:'+(max?row.cobrado/max*100:0)+'%"></i><i style="height:'+(max?row.gastos/max*100:0)+'%"></i></div><span>'+d.slice(-2)+'</span><span class="studio-sr">'+name+', cobros '+dollars(row.cobrado)+', salidas '+dollars(row.gastos)+'</span></div>';
    }).join('');
    return '<section class="studio-panel studio-chart-panel"><div class="studio-panel-heading"><div><h2>Flujo de caja</h2><p>'+localDayLabel(days[0])+' – '+localDayLabel(date)+'</p></div><span class="studio-legend"><i></i>Cobros <i></i>Salidas</span></div><div class="studio-chart"><div aria-hidden="true" class="studio-chart-grid"></div>'+plot+'</div>'+(max===0?'<p class="studio-chart-note">Sin cobros ni salidas en estos siete días.</p>':'')+'</section>';
  }
  function recentSales(ventas) {
    const recent=ventas.slice().sort((a,b)=>String(b.fecha||'').localeCompare(String(a.fecha||''))||Number(b.id)-Number(a.id)).slice(0,5);
    let rows;
    if(!recent.length) {
      rows='<div class="studio-empty"><span class="studio-empty-icon">'+icon('historial')+'</span><div><strong>Todavía no hay facturas</strong><p>Al registrar tu primera venta, aparecerá aquí.</p></div></div>';
    } else {
      rows=recent.map(v=>'<button class="studio-movement" type="button" data-studio-receipt="'+safe(String(v.id))+'"><span class="studio-row-icon">'+icon('historial')+'</span><span class="studio-row-copy"><strong>'+safe(v.cliente||'Consumidor final')+'</strong><small>'+safe(v.numeroFactura?'Factura '+v.numeroFactura:'Venta')+' · '+safe(v.fecha||'')+'</small></span><span class="studio-row-money"><strong>'+dollars(v.total)+'</strong><small>'+(sDebt(v)>0.005?'Saldo '+dollars(sDebt(v)):'Pagada')+'</small></span></button>').join('');
    }
    return '<section class="studio-panel"><div class="studio-panel-heading"><h2>Últimas facturas</h2><button type="button" class="studio-text-btn" data-studio-to="historial">Ver todas '+icon('arrow')+'</button></div>'+rows+'</section>';
  }
  function renderHome(app) {
    const ventas=S.ventas||[], gastos=S.gastos||[], date=today();
    const currentPeriod=dashboardPeriod==='hoy'?'Hoy':dashboardPeriod==='todo'?'Todo el historial':'Este mes';
    const matches=x=>dashboardPeriod==='todo'||(dashboardPeriod==='hoy'?x.slice(0,10)===date:x.slice(0,7)===date.slice(0,7));
    const summary=resumenPorFecha(ventas,gastos,x=>matches(x)?'r':null).r||resumenVacio();
    const receivable=ventas.reduce((sum,v)=>sum+sDebt(v),0);
    const pending=ventas.filter(v=>sDebt(v)>0.005).length;
    app.innerHTML='<main class="studio-home"><div class="studio-home-heading"><div><h1>Resumen del taller</h1><p>'+new Intl.DateTimeFormat('es-VE',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))+'</p></div>'+EstudioTasas.panel()+'<div class="studio-home-actions"><button type="button" class="studio-secondary" data-studio-to="cotizaciones">'+icon('cotizaciones')+' Presupuesto</button><button type="button" class="studio-primary" data-studio-to="ventas">'+icon('ventas')+' Nueva venta</button></div></div>'+
      '<div class="studio-summary-title"><h2>Resumen financiero</h2><label class="studio-period"><span class="studio-sr">Período del resumen financiero</span><select id="studioPeriod">'+[['hoy','Hoy'],['mes','Este mes'],['todo','Todo el historial']].map(([key,label])=>'<option value="'+key+'"'+(dashboardPeriod===key?' selected':'')+'>'+label+'</option>').join('')+'</select></label></div>'+
      '<div class="studio-metrics">'+metric('Facturado',summary.facturado,summary.tickets+' '+(summary.tickets===1?'venta':'ventas')+' · '+currentPeriod,'historial','accent-orange','historial')+metric('Cobrado',summary.cobrado,'Pagos recibidos · '+currentPeriod,'cobros','accent-violet','meses')+metric('Por cobrar',receivable,pending+' '+(pending===1?'factura pendiente':'facturas pendientes')+' en total','clock','accent-amber','cobrar')+'</div>'+
      '<div class="studio-columns"><div class="studio-main-column">'+activity()+recentSales(ventas)+'</div><section class="studio-panel studio-tools"><div class="studio-panel-heading"><h2>Accesos rápidos</h2></div>'+quick('catalogo','Configurar catálogo','Productos, servicios y materiales','layers')+quick('compras','Registrar compra','Entradas de material y proveedores','compras')+quick('gastos','Ver caja y gastos','Disponible, pagos y egresos','gastos')+quick('cotizaciones','Preparar documento','Presupuestos y notas de entrega','printer')+'</section></div></main>';
    queueMicrotask(EstudioTasas.automatico);
  }
  function toolsMenu(app) {
    let groups=sections.map(section=>{
      const entries=section.pages.filter(([id])=>id!=='more'&&canAccess(id));
      if(!entries.length) return '';
      return '<section class="studio-panel studio-tools"><div class="studio-panel-heading"><h2>'+section.label+'</h2></div>'+entries.map(([id,label])=>'<button class="studio-quick-action" type="button" data-studio-to="'+id+'"><span class="studio-quick-icon">'+icon(id==='cobrar'?'cobros':id)+'</span><strong>'+label+'</strong><span class="studio-arrow">'+icon('arrow')+'</span></button>').join('')+'</section>';
    }).join('');
    let config='';
    if(isFullAccess()) {
      config='<section class="studio-panel studio-tools"><div class="studio-panel-heading"><h2>Configuración y respaldo</h2></div><p class="studio-config-note">Esta edición guarda los datos en este navegador. Descarga un respaldo para conservar una copia.</p><div class="studio-config-actions"><button type="button" class="studio-secondary" onclick="exportBK()">Descargar respaldo</button><label class="studio-secondary studio-file">Restaurar respaldo<input type="file" accept=".json,application/json" onchange="importBK(event)"></label><button type="button" class="studio-secondary" onclick="cambiarMeta()">Meta mensual</button><button type="button" class="studio-secondary" onclick="estudioTasas()">Tasas de cambio</button><button type="button" class="studio-secondary" onclick="estudioEmisor()">Datos de mi empresa</button><button type="button" class="studio-secondary" onclick="verPerfilEstudio()">Probar perfil de equipo</button><button type="button" class="studio-secondary" onclick="ajustarCaja()">Fondo de caja</button></div></section>';
    }
    app.innerHTML='<div class="studio-home"><div class="studio-home-heading"><div><h1>Herramientas</h1></div></div><div class="studio-tools-grid">'+groups+config+'</div></div>';
  }
  document.addEventListener('click',e=>{
    const target=e.target.closest('[data-studio-to], [data-studio-receipt]');
    if(!target)return;
    if(target.dataset.studioTo) {go(target.dataset.studioTo);window.scrollTo(0,0);return;}
    const sale=(S.ventas||[]).find(v=>String(v.id)===target.dataset.studioReceipt);
    if(sale) showRec(sale.id);
  });
  document.addEventListener('change',e=>{
    if(e.target.id!=='studioPeriod')return;
    dashboardPeriod=e.target.value;
    render();
    document.getElementById('studioPeriod')?.focus();
  });
  window.buildNav=drawNav;
  window.rInicio=renderHome;
  window.rMore=toolsMenu;
  if(typeof unlocked!=='undefined'&&unlocked){drawNav();render();}
})();

if($("hdrLogo"))$("hdrLogo").src=LOGO_ICON;
EstudioDatos.ready.then(function(){
  unlocked=true;
  $("hdr").style.display="flex";$("nav").style.display="flex";$("ubadge").textContent=user.nombre;
  if($("voiceFab") && typeof webkitSpeechRecognition!=="undefined") $("voiceFab").style.display="flex";
  buildNav();render();
}).catch(function(){
  $("app").textContent="El navegador no permite guardar datos locales. Activa el almacenamiento de este sitio para abrir el estudio.";
});
