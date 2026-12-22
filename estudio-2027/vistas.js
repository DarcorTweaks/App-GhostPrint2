function rVentas(app){
  var inv=S.inventario||{};
  var tot=cart.reduce(function(a,i){return a+n(i.p);},0);
  var clis=[...new Set(clientesDeVentas().map(function(c){return c.name;}))];
  var mOpts=Object.keys(inv).map(function(m){return '<option value="'+safe(m)+'">'+safe(m)+' (stock: '+n(inv[m].stock).toFixed(1)+')</option>';}).join("");
  var pOpts=(S.productos||[]).map(function(p){return '<option value="'+safe(p.id)+'">'+safe(p.nombre)+' ($'+fmtP(p.precio)+' c/u)</option>';}).join("");
  var sOpts=(S.servicios||[]).map(function(s){return '<option value="'+safe(s)+'">'+safe(s)+'</option>';}).join("");
  var cCartHTML=cart.length===0?'<div class="empty">Aun no agregas productos</div>':cart.map(function(it,i){return '<div class="ci"><div style="flex:1;min-width:0"><div style="font-size:11px;font-weight:800;color:var(--o);text-transform:uppercase">'+safe(it.concepto)+'</div><div style="font-size:15px;font-weight:800;margin-top:2px">'+safe(it.m)+'</div><div class="mo">'+itemQtyLabel(it,true)+'</div></div><div style="font-family:Bebas Neue;font-size:22px">$'+money(it.p)+'</div><button onclick="rmItem('+i+')" style="background:rgba(239,68,68,.16);border:none;color:#f87171;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer;flex-shrink:0">&times;</button></div>';}).join("");
  if(!saleDraft.fecha)saleDraft.fecha=today();
  app.innerHTML=
    '<div class="sec fa"><div><div class="ps">Próxima factura · '+fmtFactura(siguienteFactura())+'</div><div class="pt">Vender</div></div></div>'+

    '<div class="c fa fa1">'+
    '<div class="step"><div class="stepn">1</div><div class="stept">Datos del cliente</div></div>'+
    '<label class="lbl" for="vDate">Fecha</label><input id="vDate" type="date" class="inp" value="'+safe(saleDraft.fecha)+'" onchange="saleDraft.fecha=this.value">'+
    '<datalist id="cliList">'+clis.map(function(c){return '<option value="'+safe(c)+'">';}).join("")+'</datalist>'+
    '<label class="lbl" for="vCli">Nombre del cliente</label><input id="vCli" list="cliList" placeholder="Nombre o razón social" class="inp" style="text-transform:uppercase;font-weight:800" value="'+safe(saleDraft.cliente)+'" oninput="cambiarClienteVenta(this.value)">'+
    '<details class="business-details" '+(saleDraft.detallesAbiertos?'open':'')+' ontoggle="if(this.isConnected)saleDraft.detallesAbiertos=this.open"><summary>Contacto, cédula y orden de compra</summary>'+
    '<label class="lbl" for="vWha">WhatsApp (opcional)</label><input id="vWha" type="tel" placeholder="04XX-XXXXXXX" class="inp" value="'+safe(saleDraft.whatsapp)+'" oninput="saleDraft.whatsapp=this.value">'+
    '<div class="g2"><div><label class="lbl" for="vIdent">Cédula / RIF</label><input id="vIdent" class="inp" value="'+safe(saleDraft.identificacion)+'" oninput="saleDraft.identificacion=this.value"></div>'+
    '<div><label class="lbl" for="vEmpresa">Empresa</label><input id="vEmpresa" class="inp" value="'+safe(saleDraft.empresa)+'" oninput="saleDraft.empresa=this.value"></div></div>'+
    '<label class="lbl" for="vEmail">Correo electrónico</label><input id="vEmail" type="email" class="inp" value="'+safe(saleDraft.email)+'" oninput="saleDraft.email=this.value">'+
    '<label class="lbl" for="vOrden">Referencia de orden de compra</label><input id="vOrden" class="inp" placeholder="Automática al registrar la venta" value="'+safe(saleDraft.ordenCompra)+'" oninput="saleDraft.ordenCompra=this.value" '+(saleDraft.sinOrden?'disabled':'')+'>'+
    '<label><input type="checkbox" '+(saleDraft.sinOrden?'checked':'')+' onchange="saleDraft.sinOrden=this.checked;document.getElementById(\'vOrden\').disabled=this.checked"> Omitir orden de compra</label></details>'+
    '</div>'+

    '<div class="c fa fa2">'+
    '<div class="step"><div class="stepn">2</div><div class="stept">Artículos de esta venta</div></div>'+
    '<label class="lbl">Descripcion del trabajo</label><input id="vConc" placeholder="Ej: banner de 3 × 2 m" class="inp" style="text-transform:uppercase">'+
    '<label class="lbl">Producto por unidad (opcional)</label><div class="product-picker"><select id="vProd" class="inp" style="flex:1;margin-bottom:0" onchange="onProdChange()"><option value="">-- Sin producto por unidad --</option>'+pOpts+'</select><button type="button" class="btn bs bsm" onclick="editarProductoVender()" style="flex-shrink:0;color:#60a5fa">Editar</button><button type="button" class="btn bs bsm" onclick="nuevoProductoRapido()" style="flex-shrink:0">Crear en catálogo</button></div>'+
    '<div id="vUnidWrap" style="display:none"><label class="lbl">Unidades pedidas</label><input id="vUnid" type="number" placeholder="Ej: 500" class="inp" oninput="autoPrice()"><div class="hint" id="vProdHint"></div></div>'+
    '<label class="lbl">Material (opcional)</label><select id="vMat" class="inp" onchange="autoPrice()"><option value="">-- Sin material --</option>'+mOpts+'</select>'+
    '<label class="lbl">Servicio (opcional)</label><select id="vServ" class="inp"><option value="">-- Sin servicio --</option>'+sOpts+'</select>'+
    '<div class="g2"><div id="vTipoWrap"><label class="lbl">Precio</label><select id="vTipo" class="inp" onchange="autoPrice()"><option value="DETAL">Detal</option><option value="MAYOR">Mayor</option><option value="LIBRE">Libre</option></select></div>'+
    '<div><label class="lbl" id="vCantLbl">Cantidad</label><input id="vCant" type="number" placeholder="1" class="inp" oninput="autoPrice()" value="1"></div></div>'+
    '<label class="lbl">Precio base del trabajo ($), antes de acabados por tiempo</label>'+
    '<input id="vPrec" type="number" placeholder="0.00" class="inp" style="font-family:Bebas Neue;font-size:36px;text-align:center;padding:16px;color:var(--o)" oninput="updBS()">'+
    '<div id="bsPrev" style="text-align:center;font-family:JetBrains Mono;font-size:12px;color:var(--mt);margin:-4px 0 12px">Bs. 0,00</div>'+
    '<button class="btn bp" onclick="addItem()">Añadir a esta venta</button>'+
    '</div>'+

    '<div class="fa fa3"><div class="ps" style="margin-bottom:8px">Carrito ('+cart.length+')</div>'+cCartHTML+'</div>'+

    (cart.length>0?
    '<div class="c co fa" style="text-align:center;margin-top:6px"><div class="ps">Total del pedido</div><div class="bn" style="margin:8px 0 4px">$'+money(tot)+'</div><div class="mo">Bs. '+fmtBS(tot)+'</div></div>'+
    (isFullAccess()?'<button class="btn bs fa" style="margin-bottom:12px" onclick="presupuestoDesdeCarrito()">Generar presupuesto de este carrito</button>':'')+
    '<div class="c fa fa1">'+
    '<div class="step"><div class="stepn">3</div><div class="stept">Cobro</div></div>'+
    '<label class="gp-send-work"><input type="checkbox" id="vTaller" '+(saleDraft.requiereTaller!==false?'checked':'')+' onchange="saleDraft.requiereTaller=this.checked"> Crear pedido de producción</label>'+
    '<label class="lbl">Método de pago</label><select id="vMetodo" class="inp" onchange="saleDraft.metodo=this.value">'+
    ["EFECTIVO","PAGO MOVIL","ZELLE","TRANSFERENCIA","BINANCE"].map(function(m){return '<option value="'+m+'"'+(saleDraft.metodo===m?" selected":"")+'>'+(m==="BINANCE"?"Binance/USDT":m.charAt(0)+m.slice(1).toLowerCase())+'</option>';}).join("")+
    '</select>'+
    '<label class="lbl">Estado del pago</label>'+
    '<div class="g2" style="margin-bottom:12px">'+
    '<button type="button" class="btn '+(saleDraft.pagoCompleto?"bgr":"bs")+'" onclick="setPagoCompleto(true)">Pagado completo</button>'+
    '<button type="button" class="btn '+(!saleDraft.pagoCompleto?"by":"bs")+'" onclick="setPagoCompleto(false)">A crédito / abono</button>'+
    '</div>'+
    (!saleDraft.pagoCompleto?('<label class="lbl">Abono recibido hoy (USD)</label><input id="vAbono" type="number" placeholder="0.00" class="inp" style="color:var(--g);font-weight:800" value="'+safe(saleDraft.abono)+'" oninput="saleDraft.abono=this.value">'):('<div class="hint">Se registrara como pagado por completo: $'+money(tot)+'</div>'))+
    '</div>'+
    '<button class="btn bo fa" onclick="saveVenta()" style="margin-bottom:12px">Registrar venta</button>'+(isFullAccess()?'<button class="btn bs fa" onclick="saveVenta(true)" style="margin-bottom:12px">Registrar y generar nota de entrega</button>':'')
    :'');
}
window.setPagoCompleto=function(v){saleDraft.pagoCompleto=v;if(v)saleDraft.abono="";render();};

function filtrarListado(input,tipo){
  filt[tipo]=input.value;
  var lista=document.createElement("div");
  if(tipo==="hist")rHistorial(lista);else rCobrar(lista);
  var desde=lista.querySelector("input");
  while(input.nextSibling)input.nextSibling.remove();
  while(desde.nextSibling)input.parentNode.append(desde.nextSibling);
}
function rHistorial(app){
  var q=(filt.hist||"").trim().toUpperCase();
  var base=(S.ventas||[]).slice().reverse();
  if(!isFullAccess())base=base.filter(function(v){return v.vendedor===user.nombre;});
  var ventas=base.filter(function(v){if(!q)return true;var its=(v.items||[]).map(function(i){return (i.concepto||"")+" "+(i.m||"");}).join(" ");return ([v.numeroFactura,v.ordenCompra,v.clienteDatos&&v.clienteDatos.id,v.origenDocumento&&v.origenDocumento.numero,v.cliente,v.fecha].filter(Boolean).join(" ")+" "+its).toUpperCase().includes(q);});
  var byCli=Object.create(null);
  ventas.forEach(function(v){var k=(v.cliente||"DESCONOCIDO").trim().toUpperCase();if(!byCli[k])byCli[k]={total:0,cobrado:0,deuda:0,tks:[]};byCli[k].total+=n(v.total);byCli[k].cobrado+=n(v.abono);byCli[k].deuda+=sDebt(v);byCli[k].tks.push(v);});
  var cliList=Object.entries(byCli).sort(function(a,b){return b[1].deuda-a[1].deuda||b[1].total-a[1].total;});
  if(!window._histOpen)window._histOpen=Object.create(null);
  var h='<div class="sec fa"><div><div class="ps">'+(isFullAccess()?"Libro de ventas":"Tus ventas")+'</div><div class="pt">Historial</div></div></div>'+
    '<input class="inp fa fa1" placeholder="Cliente, factura, orden, fecha o material" value="'+safe(filt.hist)+'" oninput="filtrarListado(this,\'hist\')">';
  cliList.forEach(function(e,ci){
    var cli=e[0],d=e[1];
    var isOpen=window._histOpen[cli];
    var hasDebt=Math.round(d.deuda*100)>0;
    h+='<div class="c '+(hasDebt?'cr':'cg')+'" style="padding:0;overflow:hidden;animation:fadeUp .3s ease '+(ci*.05)+'s both">'+
      '<div style="padding:15px 17px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;border-bottom:'+(isOpen?'1px solid rgba(255,255,255,.08)':'none')+'" data-cliente="'+safe(cli)+'" onclick="window._histOpen[this.dataset.cliente]='+(isOpen?'false':'true')+';render()">'+
      '<div><div style="font-family:Bebas Neue;font-size:20px;letter-spacing:.5px">'+safe(cli)+'</div>'+
      '<div class="mo">'+d.tks.length+' factura'+(d.tks.length>1?'s':'')+' &middot; Total $'+money(d.total)+'</div>'+
      '<div style="margin-top:4px">'+(hasDebt?'<span class="pill pr">DEBE $'+money(d.deuda)+'</span>':'<span class="pill pg">AL DIA</span>')+' <span style="font-size:10px;color:var(--g);font-weight:800">Pagado $'+money(d.cobrado)+'</span></div></div>'+
      '<div style="display:flex;align-items:center;gap:12px">'+(hasDebt?'<button class="btn bs bsm" style="padding:4px 8px;font-size:12px" data-cliente="'+safe(cli)+'" onclick="event.stopPropagation();shareClientDebtImage(this.dataset.cliente)">COMPARTIR</button>':'')+'<div style="font-size:18px;color:var(--mt);transition:transform .2s;transform:rotate('+(isOpen?'180':'0')+'deg)">&#9660;</div></div></div>';
    if(isOpen){
      h+='<div style="padding:10px 14px">';
      d.tks.forEach(function(v){
        var aH="";
        if((v.historialAbonos||[]).length>0){aH='<div style="margin-top:10px"><div style="font-size:10px;font-weight:800;color:var(--g);text-transform:uppercase;margin-bottom:5px">Pagos registrados</div>';v.historialAbonos.forEach(function(hh,hi){aH+='<div class="ae"><div class="mo">'+hh.fecha+' - '+(hh.nota||"Abono")+'</div><div style="display:flex;align-items:center;gap:9px"><span style="font-family:JetBrains Mono;font-size:13px;font-weight:800;color:var(--g)">+$'+money(hh.monto)+'</span>'+(isFullAccess()?'<button onclick="delAbono('+v.id+','+hi+')" style="background:none;border:none;color:#f87171;font-size:15px;cursor:pointer">&times;</button>':'')+'</div></div>';});aH+='</div>';}
        var iH=(v.items||[]).map(function(it){return '<div style="font-size:12px;color:var(--mt);margin-bottom:3px">- '+safe(it.concepto||"TRABAJO")+' - '+safe(it.m||"")+' $'+money(it.p)+'</div>';}).join("");
        var actions=isFullAccess()?'<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn bp bsm" onclick="showRec('+v.id+')">Recibo</button><button class="btn bs bsm" onclick="notaDesdeVenta('+v.id+',\'entrega\')">Nota</button><button class="btn bs bsm" onclick="editV('+v.id+')">Editar</button></div>':'<button class="btn bp bsm" onclick="showRec('+v.id+')">Recibo</button>';
        h+='<div class="mc" style="position:relative">'+
          (isFullAccess()?'<button onclick="delVenta('+v.id+')" style="position:absolute;top:8px;right:8px;background:rgba(239,68,68,.16);border:1px solid rgba(239,68,68,.25);color:#f87171;width:26px;height:26px;border-radius:50%;font-size:13px;cursor:pointer">&times;</button>':'')+
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;padding-right:'+(isFullAccess()?'34px':'0')+'"><div class="mo">'+v.fecha+' - '+(v.metodoPago||"CONTADO")+' - '+(v.vendedor||"ADMIN")+(docRefLabel(v)?' &middot; <span style="color:var(--p2);font-weight:800">'+safe(docRefLabel(v))+'</span>':'')+'</div><span class="pill '+(isPaid(v)?'pg':'pr')+'" style="font-size:9px">'+(isPaid(v)?'PAGADO':'DEBE $'+money(sDebt(v)))+'</span></div>'+
          iH+aH+
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:1px solid var(--bd)">'+
          '<div style="font-family:JetBrains Mono;font-size:13px">$'+money(v.abono)+' / $'+money(v.total)+'</div>'+actions+'</div></div>';
      });
      h+='</div>';
    }
    h+='</div>';
  });
  if(cliList.length===0)h+='<div class="empty">Sin resultados</div>';
  app.innerHTML=h;
}

function rCobrar(app){
  var q=(filt.debt||"").trim().toUpperCase();
  var deudas=(S.ventas||[]).filter(function(v){return Math.round(sDebt(v)*100)>0;}).filter(function(v){if(!q)return true;return ([v.numeroFactura,v.ordenCompra,v.clienteDatos&&v.clienteDatos.id,v.origenDocumento&&v.origenDocumento.numero,v.cliente,v.fecha].filter(Boolean).join(" ")).toUpperCase().includes(q);});
  var byCli=Object.create(null);
  deudas.forEach(function(v){var k=(v.cliente||"DESCONOCIDO").trim().toUpperCase();if(!byCli[k])byCli[k]={d:0,tks:[]};byCli[k].d+=sDebt(v);byCli[k].tks.push(v);});
  var cliList=Object.entries(byCli).sort(function(a,b){return b[1].d-a[1].d;});
  if(!window._debtOpen)window._debtOpen=Object.create(null);
  var totalDeuda=deudas.reduce(function(a,v){return a+sDebt(v);},0);
  var h='<div class="sec fa"><div><div class="ps">Cuentas por cobrar</div><div class="pt" style="color:#f87171">Deudas</div></div></div>'+
    '<input class="inp fa fa1" placeholder="Cliente, factura, orden o fecha" value="'+safe(filt.debt)+'" oninput="filtrarListado(this,\'debt\')">'+
    (Math.round(totalDeuda*100)>0?'<div class="c cr fa fa1" style="border-color:rgba(239,68,68,.25)"><div style="display:flex;justify-content:space-between;align-items:center"><div class="ps" style="color:#f87171">Total por cobrar</div><div class="bns" style="color:#f87171">$'+money(totalDeuda)+'</div></div><div class="mo" style="margin-top:4px">'+cliList.length+' cliente'+(cliList.length>1?'s':'')+' con deuda</div></div>':'');
  cliList.forEach(function(e,i){var cli=e[0],d=e[1];
    var isOpen=window._debtOpen[cli];
    h+='<div class="c cr" style="padding:0;overflow:hidden;animation:fadeUp .3s ease '+(i*.05)+'s both">'+
      '<div style="padding:15px 17px;cursor:pointer;display:flex;justify-content:space-between;align-items:center;border-bottom:'+(isOpen?'1px solid rgba(239,68,68,.18)':'none')+'" data-cliente="'+safe(cli)+'" onclick="window._debtOpen[this.dataset.cliente]='+(isOpen?'false':'true')+';render()">'+
      '<div><div style="font-family:Bebas Neue;font-size:20px">'+safe(cli)+'</div>'+
      '<div class="mo">'+d.tks.length+' factura'+(d.tks.length>1?'s':'')+' pendiente'+(d.tks.length>1?'s':'')+'</div></div>'+
      '<div style="display:flex;align-items:center;gap:12px"><button class="btn bs bsm" style="padding:4px 8px;font-size:12px;background:rgba(239,68,68,.15);color:#f87171;border-color:rgba(239,68,68,.3)" data-cliente="'+safe(cli)+'" onclick="event.stopPropagation();shareClientDebtImage(this.dataset.cliente)">COMPARTIR</button><div style="font-family:Bebas Neue;font-size:27px;color:#f87171">$'+money(d.d)+'</div>'+
      '<div style="font-size:18px;color:var(--mt);transition:transform .2s;transform:rotate('+(isOpen?'180':'0')+'deg)">&#9660;</div></div></div>';
    if(isOpen){
      h+='<div style="padding:14px">';
      d.tks.forEach(function(v){
        var it=(v.items||[]).map(function(i){return safe(i.concepto||i.m||"");}).filter(Boolean).join(" - ");
        var aH="";
        if((v.historialAbonos||[]).length>0){aH='<div style="margin-top:10px"><div style="font-size:10px;font-weight:800;color:var(--g);text-transform:uppercase;margin-bottom:5px">Pagos registrados</div>';v.historialAbonos.forEach(function(hh,hi){aH+='<div class="ae"><div class="mo">'+hh.fecha+' - '+(hh.nota||"Abono")+'</div><div style="display:flex;align-items:center;gap:9px"><span style="font-family:JetBrains Mono;font-size:13px;font-weight:800;color:var(--g)">+$'+money(hh.monto)+'</span></div></div>';});aH+='</div>';}
        h+='<div class="mc"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px"><span class="mo">'+safe(docRefLabel(v))+' · '+safe(v.fecha)+' - $'+money(v.total)+'</span><span style="font-family:JetBrains Mono;font-size:15px;font-weight:800;color:#f87171">Debe $'+money(sDebt(v))+'</span></div><div class="mo" style="margin-bottom:11px">'+it+'</div>'+aH+'<div class="g2" style="gap:6px"><button class="btn bgr bsm" onclick="abonar('+v.id+')">Abonar</button><button class="btn bp bsm" onclick="liquidar('+v.id+')">Liquidar</button><button class="btn bs bsm" style="color:#60a5fa" onclick="showRec('+v.id+')">Recibo</button><button class="btn bs bsm" onclick="editV('+v.id+')">Editar</button></div></div>';
      });
      h+='</div>';
    }
    h+='</div>';
  });
  if(cliList.length===0)h+='<div class="empty">'+(q?'Sin coincidencias':'Sin deudas pendientes')+'</div>';
  app.innerHTML=h;
}

function rInventario(app){

  var inv=S.inventario||{};
  var mats=Object.entries(inv);
  var h='<div class="sec fa"><div><div class="ps">Almacen</div><div class="pt">Stock</div></div>'+(canAccess("compras")?'<div style="display:flex;gap:7px"><button class="btn bs bsm" onclick="go(\'compras\')">+ Stock</button></div>':'')+'</div>'+
    '<input class="inp fa fa1" placeholder="Buscar material..." value="'+safe(filt.inv)+'" aria-label="Buscar material" oninput="filtrarMateriales(this.value)">';
  mats.forEach(function(e,i){var nm=e[0],it=e[1];var low=n(it.stock)<=5;var cu=avgCost(nm);
    h+='<div data-material="'+safe(nm)+'" style="background:rgba(255,255,255,.035);border:1.5px solid '+(low?"rgba(239,68,68,.3)":"var(--bd)")+';border-left:5px solid '+(low?"var(--r)":"var(--g)")+';border-radius:16px;padding:16px;margin-bottom:10px;animation:fadeUp .28s ease '+(i*.04)+'s both">'+
    '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">'+
    '<div style="flex:1"><div style="font-family:Bebas Neue;font-size:19px;letter-spacing:.5px">'+safe(nm)+'</div><div class="mo">costo prom: $'+money(cu)+' / unidad</div>'+
    '<div class="g2" style="gap:7px;margin-top:9px">'+
    '<div style="background:rgba(240,112,32,.08);border:1px solid rgba(240,112,32,.2);border-radius:11px;padding:10px"><div style="font-size:9px;font-weight:800;color:rgba(240,112,32,.85);text-transform:uppercase">Detal</div><div style="font-family:Bebas Neue;font-size:20px">$'+money(it.precioDetal)+'</div></div>'+
    '<div style="background:rgba(123,63,160,.08);border:1px solid rgba(123,63,160,.22);border-radius:11px;padding:10px"><div style="font-size:9px;font-weight:800;color:rgba(155,95,192,.95);text-transform:uppercase">Mayor</div><div style="font-family:Bebas Neue;font-size:20px">$'+money(it.precioMayor)+'</div></div>'+
    '</div></div>'+
    '<div style="text-align:right;flex-shrink:0"><div style="font-size:9px;color:var(--mt);font-weight:800;text-transform:uppercase">Stock</div><div style="font-family:Bebas Neue;font-size:42px;line-height:1;'+(low?"color:var(--r)":"")+'">'+n(it.stock).toFixed(1)+'</div>'+(low?'<div style="font-size:9px;font-weight:800;color:var(--r)">BAJO</div>':"")+'</div></div>'+
    '<div class="g2" style="gap:6px;margin-top:13px;padding-top:13px;border-top:1px solid var(--bd)"><button class="btn br bsm" onclick="merma(\''+safe(nm)+'\')">Merma</button>'+(isFullAccess()?'<button class="btn bs bsm" style="color:#60a5fa" onclick="editMat(\''+safe(nm)+'\')">Editar</button>':'')+'</div></div>';
  });
  h+='<div id="invVacio" class="empty" hidden></div>';
  if(canAccess('catalogo'))h+='<button class="btn bp fa" style="margin-top:6px" onclick="go(\'catalogo\')">+ Crear nuevo material o servicio</button>';
  app.innerHTML=h;filtrarMateriales(filt.inv||"");
}

function filtrarMateriales(texto){
  filt.inv=texto;var q=texto.trim().toUpperCase(),visibles=0;
  document.querySelectorAll("#app [data-material]").forEach(function(fila){fila.hidden=!fila.dataset.material.toUpperCase().includes(q);if(!fila.hidden)visibles++;});
  var vacio=$("invVacio");vacio.hidden=visibles>0;vacio.textContent=q?"Sin materiales que coincidan":"Sin materiales registrados";
}
function rCuadre(app){
  var inv=S.inventario||{},usage={};
  (S.ventas||[]).forEach(function(v){
    var tot=n(v.total),pag=Math.min(n(v.abono),tot);
    var frac=tot>0?Math.min(pag/tot,1):0;
    (v.items||[]).filter(function(i){return i.mat_key&&i.mat_key.trim()!=="";}).forEach(function(i){
      if(!usage[i.mat_key])usage[i.mat_key]={sold:0,rev:0,revCob:0,costoCob:0};
      usage[i.mat_key].sold+=n(i.c);
      usage[i.mat_key].rev+=n(i.p);
      // proporcional a lo pagado
      usage[i.mat_key].revCob+=n(i.p)*frac;
      usage[i.mat_key].costoCob+=itemCost(i)*frac;
    });
  });
  var rows=Object.entries(inv).map(function(e){
    var nm=e[0],it=e[1];
    var bought=(S.compras||[]).filter(function(c){return c.m===nm;}).reduce(function(a,c){return a+n(c.c);},0);
    var sold=usage[nm]?usage[nm].sold:0;
    var stk=n(it.stock),exp=bought-sold,diff=exp-stk;
    var cu=avgCost(nm);
    var costoUsado=cu*sold;
    var rev=usage[nm]?usage[nm].rev:0;
    var revCob=usage[nm]?usage[nm].revCob:0;
    var costoCob=usage[nm]?usage[nm].costoCob:0;
    var ganancia=rev-costoUsado;
    var gananciaCob=revCob-costoCob;
    var margen=rev>0?((ganancia/rev)*100):0;
    var margenCob=revCob>0?((gananciaCob/revCob)*100):0;
    return{nm:nm,bought:bought,sold:sold,stk:stk,exp:exp,diff:diff,rev:rev,revCob:revCob,cu:cu,costoUsado:costoUsado,costoCob:costoCob,ganancia:ganancia,gananciaCob:gananciaCob,margen:margen,margenCob:margenCob};
  }).sort(function(a,b){return Math.abs(b.diff)-Math.abs(a.diff);});
  var alerts=rows.filter(function(r){return Math.abs(r.diff)>0.01;}).length;
  var totalReservaCob=rows.reduce(function(a,r){return a+r.costoCob;},0);
  var totalLibreCob=rows.reduce(function(a,r){return a+r.gananciaCob;},0);
  var totalReservaTot=rows.reduce(function(a,r){return a+r.costoUsado;},0);
  var totalLibreTot=rows.reduce(function(a,r){return a+r.ganancia;},0);
  var h='<div class="sec fa"><div><div class="ps">Auditoria de materiales</div><div class="pt" style="color:var(--g)">Cuadre</div></div></div>'+
    '<div class="c fa fa1" style="background:rgba(13,8,16,.9);border:1.5px solid rgba(255,255,255,.1);margin-bottom:14px;padding:0;overflow:hidden">'+
      '<div style="background:linear-gradient(135deg,rgba(239,68,68,.15),rgba(123,63,160,.1));padding:12px 16px;border-bottom:1px solid rgba(255,255,255,.07);display:flex;justify-content:space-between;align-items:center">'+
        '<div style="font-size:10px;font-weight:800;color:var(--mt);text-transform:uppercase;letter-spacing:.1em">Resumen global</div>'+
        '<div style="font-size:9px;font-weight:800;color:var(--y)">'+alerts+' alertas de stock</div>'+
      '</div>'+
      '<div style="padding:4px 0 2px;text-align:center;font-size:8px;font-weight:800;color:var(--g);text-transform:uppercase;letter-spacing:.1em;background:rgba(34,197,94,.04);border-bottom:1px solid rgba(255,255,255,.06)">&#9679; Tiempo real — solo lo cobrado</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(255,255,255,.06)">'+
        '<div style="background:rgba(13,8,16,.85);padding:14px 16px;text-align:center">'+
          '<div style="font-size:9px;font-weight:800;color:rgba(239,68,68,.85);text-transform:uppercase;letter-spacing:.08em;margin-bottom:5px">&#127974; Reservar ahora</div>'+
          '<div style="font-family:Bebas Neue;font-size:28px;color:#f87171">$'+money(totalReservaCob)+'</div>'+
          '<div style="font-size:9px;color:var(--mt)">Del dinero que ya entraste</div>'+
        '</div>'+
        '<div style="background:rgba(13,8,16,.85);padding:14px 16px;text-align:center">'+
          '<div style="font-size:9px;font-weight:800;color:'+(totalLibreCob>=0?'rgba(34,197,94,.85)':'rgba(239,68,68,.85)')+';text-transform:uppercase;letter-spacing:.08em;margin-bottom:5px">&#128176; Libre ahora</div>'+
          '<div style="font-family:Bebas Neue;font-size:28px;color:'+(totalLibreCob>=0?'var(--g)':'#f87171')+'">'+(totalLibreCob>=0?'':'-')+'$'+money(Math.abs(totalLibreCob))+'</div>'+
          '<div style="font-size:9px;color:var(--mt)">Puedes gastar esto</div>'+
        '</div>'+
      '</div>'+
      '<div style="background:rgba(255,255,255,.025);border-top:1px solid rgba(255,255,255,.06);padding:9px 16px;display:flex;justify-content:space-between;align-items:center">'+
        '<div style="font-size:9px;font-weight:800;color:var(--mt);text-transform:uppercase;letter-spacing:.08em">&#128313; Si cobras todo lo que deben</div>'+
        '<div style="display:flex;gap:14px">'+
          '<div style="text-align:center"><div style="font-size:8px;color:rgba(239,68,68,.7);font-weight:800">Reservar</div><div style="font-family:Bebas Neue;font-size:15px;color:#f87171">$'+money(totalReservaTot)+'</div></div>'+
          '<div style="text-align:center"><div style="font-size:8px;color:'+(totalLibreTot>=0?'rgba(34,197,94,.7)':'rgba(239,68,68,.7)')+';font-weight:800">Libre</div><div style="font-family:Bebas Neue;font-size:15px;color:'+(totalLibreTot>=0?'var(--g)':'#f87171')+'">$'+money(totalLibreTot)+'</div></div>'+
        '</div>'+
      '</div>'+
    '</div>'+
    '<div class="ps fa" style="margin:4px 0 12px">Detalle por material</div>';
  rows.forEach(function(r,i){
    var al=Math.abs(r.diff)>0.01;
    var ganPos=r.ganancia>=0;
    h+='<div style="background:rgba(255,255,255,.03);border:1.5px solid '+(al?'rgba(245,158,11,.32)':'rgba(34,197,94,.2)')+';border-radius:18px;overflow:hidden;margin-bottom:12px;animation:fadeUp .28s ease '+(i*.05)+'s both">'+
      '<div style="padding:14px 16px 12px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;border-bottom:1px solid rgba(255,255,255,.07)">'+
        '<div style="flex:1">'+
          '<div style="font-family:Bebas Neue;font-size:20px;letter-spacing:.5px">'+safe(r.nm)+'</div>'+
          '<div class="mo">Vendido: '+r.sold.toFixed(1)+' u | Costo prom: $'+money(r.cu)+'/u</div>'+
        '</div>'+
        '<div style="text-align:right;flex-shrink:0">'+
          '<div style="font-size:9px;font-weight:800;color:var(--mt);text-transform:uppercase">Stock</div>'+
          '<div style="font-family:Bebas Neue;font-size:34px;line-height:1;'+(r.stk<=5?'color:var(--r)':'')+'">'+r.stk.toFixed(1)+'</div>'+
          (r.stk<=5?'<div style="font-size:9px;font-weight:800;color:var(--r)">&#9888; BAJO</div>':'')+
        '</div>'+
      '</div>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px;background:rgba(255,255,255,.05)">'+
        '<div style="background:rgba(9,6,12,.9);padding:11px 8px;text-align:center">'+
          '<div style="font-size:8px;font-weight:800;color:rgba(96,165,250,.8);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px">Cobrado</div>'+
          '<div style="font-family:Bebas Neue;font-size:18px;color:#60a5fa">$'+money(r.rev)+'</div>'+
        '</div>'+
        '<div style="background:rgba(9,6,12,.9);padding:11px 8px;text-align:center">'+
          '<div style="font-size:8px;font-weight:800;color:rgba(239,68,68,.8);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px">Costo</div>'+
          '<div style="font-family:Bebas Neue;font-size:18px;color:#f87171">$'+money(r.costoUsado)+'</div>'+
        '</div>'+
        '<div style="background:rgba(9,6,12,.9);padding:11px 8px;text-align:center">'+
          '<div style="font-size:8px;font-weight:800;color:'+(ganPos?'rgba(34,197,94,.8)':'rgba(239,68,68,.8)')+';text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px">Ganancia</div>'+
          '<div style="font-family:Bebas Neue;font-size:18px;color:'+(ganPos?'var(--g)':'#f87171')+'">'+(ganPos?'':'-')+'$'+money(Math.abs(r.ganancia))+'</div>'+
        '</div>'+
      '</div>'+
      '<div style="padding:12px 16px;display:grid;grid-template-columns:1fr 1fr;gap:8px">'+
        '<div style="background:rgba(239,68,68,.07);border:1px solid rgba(239,68,68,.18);border-radius:12px;padding:10px 12px">'+
          '<div style="font-size:9px;font-weight:800;color:rgba(239,68,68,.8);text-transform:uppercase;letter-spacing:.06em">&#127974; Guardar en caja</div>'+
          '<div style="font-family:Bebas Neue;font-size:24px;color:#f87171;margin-top:3px">$'+money(r.costoUsado)+'</div>'+
          '<div style="font-size:9px;color:var(--mt)">Para reponer material</div>'+
        '</div>'+
        '<div style="background:'+(ganPos?'rgba(34,197,94,.07)':'rgba(239,68,68,.07)')+';border:1px solid '+(ganPos?'rgba(34,197,94,.18)':'rgba(239,68,68,.18)')+';border-radius:12px;padding:10px 12px">'+
          '<div style="font-size:9px;font-weight:800;color:'+(ganPos?'rgba(34,197,94,.8)':'rgba(239,68,68,.8)')+';text-transform:uppercase;letter-spacing:.06em">'+(ganPos?'&#128176;':'&#9888;')+' Ganancia libre</div>'+
          '<div style="font-family:Bebas Neue;font-size:24px;color:'+(ganPos?'var(--g)':'#f87171')+';margin-top:3px">'+(ganPos?'':'-')+'$'+money(Math.abs(r.ganancia))+'</div>'+
          '<div style="font-size:9px;color:var(--mt)">Margen: '+r.margen.toFixed(0)+'%</div>'+
        '</div>'+
      '</div>'+
      (al?
        '<div style="padding:0 16px 12px">'+
          '<div style="background:rgba(245,158,11,.07);border:1px solid rgba(245,158,11,.2);border-radius:10px;padding:10px 13px">'+
            '<div style="font-size:10px;font-weight:800;color:var(--y);margin-bottom:6px">&#9888; Los numeros del historial no coinciden con el stock fisico</div>'+
            '<div style="font-size:10px;color:var(--mt);line-height:1.5">'+
              'Segun lo que compraste y vendiste historicamente, deberian quedar <b style="color:var(--tx)">'+r.exp.toFixed(1)+'u</b> — '+
              'pero el sistema muestra <b style="color:var(--tx)">'+r.stk.toFixed(1)+'u</b>. '+
              'Diferencia de <b style="color:var(--y)">'+Math.abs(r.diff).toFixed(1)+'u</b>. '+
              'Esto pasa si cargaste el stock manualmente o hubo merma no registrada.'+
            '</div>'+
          '</div>'+
        '</div>'
        :
        '<div style="padding:0 16px 10px;text-align:center;font-size:10px;font-weight:800;color:rgba(34,197,94,.6)">&#10003; El stock cuadra con el historial de compras y ventas</div>'
      )+
    '</div>';
  });
  if(rows.length===0)h+='<div class="empty">Sin materiales</div>';
  app.innerHTML=h;
}

function rCompras(app){
  var inv=S.inventario||{};
  var opts=Object.keys(inv).map(function(m){return '<option value="'+safe(m)+'">'+safe(m)+'</option>';}).join("");
  var provs=[...new Set((S.compras||[]).map(function(c){return c.proveedor;}).filter(Boolean))];
  var provOpts=provs.map(function(p){return '<option value="'+safe(p)+'">';}).join("");
  var compras=(S.compras||[]).slice().sort(function(a,b){return (b.f||"").localeCompare(a.f||"");}).slice(0,40);
  var h='<div class="sec fa"><div><div class="ps">Almacen</div><div class="pt">Cargar Stock</div></div></div>'+
    '<div class="c fa fa1"><label class="lbl">Material</label><select id="cMat" class="inp"><option value="">-- Selecciona --</option>'+opts+'</select>'+
    '<div class="g2"><div><label class="lbl">Cantidad</label><input id="cCant" type="number" placeholder="0" class="inp"></div><div><label class="lbl">Costo total ($)</label><input id="cCosto" type="number" placeholder="0.00" class="inp"></div></div>'+
    '<div class="hint">El costo total se usa para calcular tu costo promedio por unidad y la ganancia real.</div>'+
    '<div class="g2"><div><label class="lbl">Precio detal ($)</label><input id="cDetal" type="number" placeholder="opcional" class="inp"></div><div><label class="lbl">Precio mayor ($)</label><input id="cMayor" type="number" placeholder="opcional" class="inp"></div></div>'+
    '<datalist id="provList">'+provOpts+'</datalist>'+
    '<div class="g2"><div><label class="lbl">Proveedor</label><input id="cProv" list="provList" placeholder="Ej: FERRETERIA" class="inp" style="text-transform:uppercase"></div><div><label class="lbl">Fecha de compra</label><input id="cDate" type="date" class="inp" value="'+today()+'"></div></div>'+
    '<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><input type="checkbox" id="cPagoComp" checked onchange="var ab=document.getElementById(\'cAbonoWrap\');if(ab)ab.style.display=this.checked?\'none\':\'block\'"><label for="cPagoComp" style="font-size:12px;font-weight:800;color:var(--mt)">Pago completo</label></div>'+
    '<div id="cAbonoWrap" style="display:none"><label class="lbl">Abono inicial ($)</label><input id="cAbono" type="number" placeholder="0.00" class="inp"><div class="hint" style="color:#fb923c">El saldo queda como deuda al proveedor. Los siguientes abonos se hacen desde Gastos &rsaquo; Cuentas por pagar.</div></div>'+
    '<button class="btn bp" onclick="saveCompra()">Ingresar stock</button></div>'+
    '<div class="ps" style="margin:6px 0 10px">Ultimas cargas de material</div>';
  compras.forEach(function(c,i){
    h+='<div class="ci" style="animation:fadeUp .28s ease '+(i*.03)+'s both"><div><div style="font-weight:800;font-size:14px;text-transform:uppercase">'+safe(c.m)+'</div><div class="mo">'+(c.f||"").slice(0,10)+(c.proveedor?' - '+safe(c.proveedor):'')+'</div></div><div style="text-align:right"><div class="mo">Cant: '+n(c.c)+'</div><div class="mo">Costo: $'+money(c.costo)+'</div></div></div>';
  });
  if(compras.length===0)h+='<div class="empty">Sin compras registradas</div>';
  app.innerHTML=h;
}

/* ===== CUENTAS POR PAGAR (deudas a proveedores) + CAJA ===== */
var encArg=function(s){return encodeURIComponent(s||"").replace(/'/g,"%27");};
function deudasProveedores(){
  var map={};
  (S.compras||[]).forEach(function(c){
    var d=compraDebt(c);if(d<0.01)return;
    var k=(c.proveedor||"").trim().toUpperCase();
    if(!map[k])map[k]={nombre:k,deuda:0,compras:[]};
    map[k].deuda+=d;map[k].compras.push(c);
  });
  return Object.values(map).sort(function(a,b){return b.deuda-a.deuda;}).map(function(p){
    p.compras.sort(function(a,b){return (a.f||"").localeCompare(b.f||"");});return p;
  });
}
/* Dinero disponible = lo cobrado de facturas - TODOS los egresos (gastos operativos + pagos a proveedores). */
function cajaStats(){
  var cobrado=(S.ventas||[]).reduce(function(a,v){return a+n(v.abono);},0);
  var gastos=(S.gastos||[]).reduce(function(a,g){return a+n(g.monto);},0);
  var saldo=n(S.saldoInicial);
  return{saldo:saldo,cobrado:cobrado,gastos:gastos,disponible:saldo+cobrado-gastos};
}
function cajaCardHTML(cs,extra){
  var neg=cs.disponible<0;
  return '<div class="c cg fa '+(extra||"")+'"><div class="ps" style="color:var(--g)">&#128176; Dinero disponible</div>'+
    '<div class="bn" style="margin:8px 0 4px;color:'+(neg?"#f87171":"#fff")+'">'+(neg?"-":"")+'$'+money(Math.abs(cs.disponible))+'</div>'+
    '<details class="business-details"><summary>Ver movimientos acumulados de caja</summary>'+
    '<div class="profitline"><span class="mo">Fondo inicial</span><span style="font-weight:800">$'+money(cs.saldo)+'</span></div>'+
    '<div class="profitline"><span class="mo">Cobrado (ventas y abonos)</span><span style="font-weight:800;color:var(--g)">+$'+money(cs.cobrado)+'</span></div>'+
    '<div class="profitline"><span class="mo">Gastos (incluye pagos a proveedores)</span><span style="font-weight:800;color:#f87171">-$'+money(cs.gastos)+'</span></div>'+
    (isFullAccess()?'<button class="btn bs bsm" style="margin-top:12px" onclick="ajustarCaja()">Ajustar a lo que tengo hoy</button>':'')+'</details></div>';
}
/* Escribes cuanto dinero tienes de verdad HOY y la app calcula el fondo inicial para que cuadre. */
window.ajustarCaja=function(){
  openForm({title:"Ajustar mi fondo",sub:"Escribe cuanto dinero tienes realmente hoy. La app calcula el resto.",saveLabel:"Guardar",
    fields:[{id:"real",label:"Dinero que tengo hoy ($)",type:"number",step:"0.01",value:cajaStats().disponible.toFixed(2)}],
    onSave:async function(v){
      var r=parseFloat(String(v.real).replace(",","."));
      if(isNaN(r)){toast("Escribe un monto","#f87171");return false;}
      var c=cajaStats();S.saldoInicial=r-c.cobrado+c.gastos;S.inicioPeriodo=null;await sync();toast("Fondo ajustado","#22c55e");
    }});
};
window.nuevoGasto=function(){
  openForm({title:"Nuevo gasto",sub:"Se descuenta de tu dinero disponible, sea cual sea la fecha",saveLabel:"Guardar gasto",
    fields:[
      {id:"monto",label:"Monto ($)",type:"number",step:"0.01",value:""},
      {id:"desc",label:"Concepto",value:"",upper:true},
      {id:"cat",label:"Categoria",type:"select",value:"OPERATIVO",options:[{v:"INSUMOS",t:"Insumos"},{v:"OPERATIVO",t:"Operativo"},{v:"SUELDOS",t:"Sueldos"},{v:"PUBLICIDAD",t:"Publicidad"},{v:"OTROS",t:"Otros"}]},
      {id:"fecha",label:"Fecha",type:"date",value:today()}],
    onSave:async function(v){
      var monto=parseFloat(String(v.monto).replace(",","."));
      if(!(monto>0)){toast("Escribe el monto","#f87171");return false;}
      if(!/^\d{4}-\d{2}-\d{2}$/.test(v.fecha||"")){toast("Elige la fecha","#f87171");return false;}
      var g={id:Date.now(),cat:v.cat||"OTROS",monto:monto,desc:String(v.desc||"").trim().toUpperCase()||"GASTO",fecha:v.fecha};
      db.collection("gastos").doc(String(g.id)).set(g).catch(function(e){alert("No se pudo guardar el gasto: "+e.message);});
      S.gastos=(S.gastos||[]).concat([g]);render();toast("Gasto registrado: -$"+money(monto),"#22c55e");
    }});
};
window.saveGasto=function(){window.nuevoGasto();};
function rGastos(app){
  var gastos=(S.gastos||[]).slice().sort(function(a,b){return String(b.fecha||"").localeCompare(String(a.fecha||""))||String(b.id).localeCompare(String(a.id));});
  var tot=gastos.reduce(function(a,g){return a+n(g.monto);},0);
  var totProv=gastos.reduce(function(a,g){return a+(g.origen==="compra"?n(g.monto):0);},0);
  var deudas=deudasProveedores();
  var deudaTotal=deudas.reduce(function(a,p){return a+p.deuda;},0);
  var h='<div class="sec fa"><div><div class="ps">Egresos</div><div class="pt" style="color:#f87171">Gastos</div></div></div>'+
    cajaCardHTML(cajaStats(),"fa1");
  if(deudas.length){
    h+='<div class="c fa fa2" style="border-color:rgba(251,146,60,.28);background:rgba(251,146,60,.04)"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><div class="ps" style="color:#fb923c">&#127978; Cuentas por pagar</div><div class="bns" style="color:#fb923c">$'+money(deudaTotal)+'</div></div>';
    deudas.forEach(function(p){
      var enc=encArg(p.nombre);
      h+='<div style="border-top:1px solid rgba(255,255,255,.07);padding-top:12px;margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><div><div style="font-weight:800;font-size:15px;text-transform:uppercase">'+(p.nombre?safe(p.nombre):"Sin proveedor")+'</div><div class="mo">'+p.compras.length+' compra'+(p.compras.length>1?'s':'')+' pendiente'+(p.compras.length>1?'s':'')+'</div></div><div style="text-align:right"><div style="font-family:Bebas Neue;font-size:24px;color:#fb923c">$'+money(p.deuda)+'</div><button class="btn bp bsm" style="margin-top:4px" onclick="abonarProveedor(decodeURIComponent(\''+enc+'\'))">Abonar al proveedor</button></div></div>';
      p.compras.forEach(function(c){
        var debt=compraDebt(c),abH="";
        if((c.historialAbonos||[]).length>0){abH='<div style="margin-top:8px">';(c.historialAbonos||[]).forEach(function(hh,hi){abH+='<div class="ae"><div class="mo">'+(hh.fecha||"")+' - '+safe(hh.nota||"Abono")+'</div><div style="display:flex;align-items:center;gap:9px"><span style="font-family:JetBrains Mono;font-size:13px;font-weight:800;color:var(--g)">+$'+money(hh.monto)+'</span><button onclick="delAbonoCompra(\''+c.id+'\','+hi+')" style="background:none;border:none;color:#f87171;font-size:15px;cursor:pointer">&times;</button></div></div>';});abH+='</div>';}
        h+='<div class="ci" style="display:block"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px"><div><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(c.m)+'</div><div class="mo">'+(c.f||"").slice(0,10)+' &middot; Cant: '+n(c.c)+'</div><div class="mo">Costo: $'+money(c.costo)+' &middot; Abonado: $'+money(n(c.abono!=null?c.abono:c.costo))+'</div></div><span class="pill pr">DEBE $'+money(debt)+'</span></div>'+abH+
          '<div style="display:flex;gap:6px;margin-top:10px"><button class="btn bgr bsm" onclick="abonarCompra(\''+c.id+'\')" style="flex:1">Abonar</button><button class="btn bs bsm" onclick="liquidarCompra(\''+c.id+'\')" style="flex:1">Liquidar</button></div></div>';
      });
      h+='</div>';
    });
    h+='</div>';
  }
  h+='<div class="g2 fa fa2"><div class="c cr"><div class="ps">Total historico</div><div class="bns" style="color:#f87171;margin-top:6px">$'+money(tot)+'</div></div><div class="c" style="border-color:rgba(167,139,250,.25)"><div class="ps">Pagado a proveedores</div><div class="bns" style="color:#a78bfa;margin-top:6px">$'+money(totProv)+'</div></div></div>'+
    '<button class="btn br fa fa2" style="margin-bottom:14px" onclick="nuevoGasto()">+ Registrar gasto</button>'+
    '<div class="ps" style="margin:6px 0 10px">Historial</div>';
  gastos.forEach(function(g,i){var esProv=g.origen==="compra";h+='<div class="ci" style="animation:fadeUp .28s ease '+(i*.03)+'s both"><div><div style="font-weight:800;font-size:14px;text-transform:uppercase">'+safe(g.desc||"Sin descripcion")+'</div><div class="mo">'+(g.cat||"OTROS")+' - '+(g.fecha||"")+'</div></div><div style="display:flex;align-items:center;gap:8px"><div style="font-family:JetBrains Mono;font-weight:800;color:#f87171">$'+money(g.monto)+'</div>'+(esProv?'<span style="background:rgba(167,139,250,.14);color:#a78bfa;padding:6px 11px;border-radius:9px;font-size:10px;font-weight:800">PROVEEDOR</span><button onclick="anularPagoProveedor(\''+g.id+'\')" title="Anular pago" style="background:none;border:none;color:#f87171;font-size:17px;cursor:pointer">&times;</button>':'<button onclick="editGasto('+g.id+')" style="background:rgba(96,165,250,.14);border:none;color:#60a5fa;padding:6px 11px;border-radius:9px;font-size:11px;font-weight:800;cursor:pointer">Editar</button>')+'</div></div>';});
  if(gastos.length===0)h+='<div class="empty">Sin gastos</div>';
  app.innerHTML=h;
}

function rCatalogo(app){
  var inv=S.inventario||{};
  var mList=Object.keys(inv).map(function(m){return '<div class="ci"><div style="font-family:Bebas Neue;font-size:16px">'+safe(m)+'</div><button onclick="editMat(\''+safe(m)+'\')" style="background:rgba(96,165,250,.14);border:none;color:#60a5fa;padding:6px 13px;border-radius:9px;font-size:11px;font-weight:800;cursor:pointer">Editar</button></div>';}).join("");
  var prodHTML=prodCatalogHTML();
  var sList=(S.servicios||[]).map(function(s,i){return '<div class="ci"><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(s)+'</div><button onclick="editServ('+i+')" style="background:rgba(96,165,250,.14);border:none;color:#60a5fa;padding:6px 13px;border-radius:9px;font-size:11px;font-weight:800;cursor:pointer">Editar</button></div>';}).join("");
  app.innerHTML='<div class="sec fa"><div><div class="ps">Gestion</div><div class="pt">Catalogo</div></div></div>'+
    '<div class="c fa fa1"><div class="ps" style="margin-bottom:10px;color:#60a5fa">Nuevo material</div>'+
    '<label class="lbl">Nombre</label><input id="nMat" placeholder="Ej: LONA 13 ONZ" class="inp" style="text-transform:uppercase">'+
    '<div class="g3"><div><label class="lbl">Stock</label><input id="nStock" type="number" placeholder="0" class="inp"></div><div><label class="lbl">Detal $</label><input id="nDetal" type="number" placeholder="0" class="inp"></div><div><label class="lbl">Mayor $</label><input id="nMayor" type="number" placeholder="0" class="inp"></div></div>'+
    '<button class="btn bp" onclick="crearMat()">Crear material</button></div>'+
    '<div class="ps" style="margin:6px 0 10px">Materiales ('+Object.keys(inv).length+')</div>'+mList+
    '<div class="dv" style="margin:20px 0 12px"></div>'+
    '<div class="c" style="margin-top:0"><div class="ps" style="margin-bottom:10px;color:var(--g)">Nuevo servicio</div><label class="lbl">Nombre</label><input id="nServ" placeholder="Ej: LAMINADO" class="inp" style="text-transform:uppercase"><button class="btn bgr" onclick="crearServicio()">Crear servicio</button></div>'+
    '<div class="ps" style="margin:6px 0 10px">Servicios ('+(S.servicios||[]).length+')</div>'+sList+prodHTML;
}

function rReportes(app){
  var rows=mStats();
  var tots=rows.reduce(function(a,e){var r=e[1];return{facturado:a.facturado+r.facturado,cobrado:a.cobrado+r.cobrado,cogs:a.cogs+r.cogs,gastos:a.gastos+r.gastos,pagosProveedor:a.pagosProveedor+(r.pagosProveedor||0),gananciaReal:a.gananciaReal+r.gananciaReal};},{facturado:0,cobrado:0,cogs:0,gastos:0,pagosProveedor:0,gananciaReal:0});
  var matS={},servS={};
  (S.ventas||[]).forEach(function(v){(v.items||[]).forEach(function(i){var hasMat=i.mat_key&&i.mat_key.trim()!=="";var nm=hasMat?i.mat_key:(i.m||"SERVICIO");var tgt=hasMat?matS:servS;if(!tgt[nm])tgt[nm]={qty:0,total:0,tks:0,costo:0};tgt[nm].qty+=n(i.c);tgt[nm].total+=n(i.p);tgt[nm].tks++;tgt[nm].costo+=itemCost(i);});});
  var topCli=Object.entries((S.ventas||[]).reduce(function(a,v){var k=(v.cliente||"SIN CLIENTE").trim().toUpperCase();if(!a[k])a[k]={v:0,d:0,t:0};a[k].v+=n(v.total);a[k].d+=sDebt(v);a[k].t++;return a;},{})).sort(function(a,b){return b[1].v-a[1].v;}).slice(0,5);
  var matR=Object.entries(matS).sort(function(a,b){return (b[1].total-b[1].costo)-(a[1].total-a[1].costo);}).map(function(e){var g=e[1].total-e[1].costo;return '<div class="ci"><div><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(e[0])+'</div><div class="mo">'+e[1].qty.toFixed(1)+' usados - '+e[1].tks+' tickets</div></div><div style="text-align:right"><div style="font-family:Bebas Neue;font-size:18px;color:var(--g)">$'+money(g)+'</div><div class="mo">ganancia</div></div></div>';}).join("");
  var srvR=Object.entries(servS).sort(function(a,b){return b[1].total-a[1].total;}).map(function(e){return '<div class="ci"><div><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(e[0])+'</div><div class="mo">'+e[1].qty.toFixed(1)+' uds - '+e[1].tks+' tickets</div></div><div style="font-family:Bebas Neue;font-size:18px;color:#60a5fa">$'+money(e[1].total)+'</div></div>';}).join("");
  var cliR=topCli.map(function(e){return '<div class="ci"><div><div style="font-weight:800;font-size:13px">'+safe(e[0])+'</div><div class="mo">'+e[1].t+' ventas - deuda $'+money(e[1].d)+'</div></div><div style="font-family:Bebas Neue;font-size:18px;color:var(--p2)">$'+money(e[1].v)+'</div></div>';}).join("");
  app.innerHTML='<div class="sec fa"><div><div class="ps">Analitica completa</div><div class="pt" style="color:#60a5fa">Reporte</div></div><button class="btn bs bsm" onclick="exportBK()">Backup</button></div>'+
    '<div class="g2 fa fa1" style="margin-bottom:14px"><div class="tile cp"><div class="tlbl">Resultado sobre cobros</div><div class="bns" style="color:'+(tots.gananciaReal>=0?"var(--g)":"#f87171")+'">$'+money(tots.gananciaReal)+'</div></div><div class="tile cy"><div class="tlbl">Costo de lo cobrado</div><div class="bns" style="color:var(--y)">$'+money(tots.cogs)+'</div></div><div class="tile cg"><div class="tlbl">Cobrado</div><div class="bns" style="color:var(--g)">$'+money(tots.cobrado)+'</div></div><div class="tile cr"><div class="tlbl">Gastos</div><div class="bns" style="color:#f87171">$'+money(tots.gastos)+'</div></div><div class="tile" style="border-color:rgba(167,139,250,.25)"><div class="tlbl">Pagado a proveedores</div><div class="bns" style="color:#a78bfa">$'+money(tots.pagosProveedor)+'</div></div></div>'+
    '<div class="c fa fa2"><div class="ps" style="margin-bottom:10px">Grafico mensual</div><div class="ch2"><canvas id="rChart"></canvas></div></div>'+
    '<div class="c fa"><div class="ps" style="margin-bottom:10px">Ganancia por material</div>'+(matR||'<div class="empty">Sin datos</div>')+'</div>'+
    '<div class="c fa"><div class="ps" style="margin-bottom:10px">Por servicio</div>'+(srvR||'<div class="empty">Sin datos</div>')+'</div>'+
    '<div class="c fa"><div class="ps" style="margin-bottom:10px">Top clientes</div>'+(cliR||'<div class="empty">Sin datos</div>')+'</div>';
  setTimeout(function(){initRC(rows.slice(0,8).reverse());},80);
}

function rUSDT(app){
  var cs=S.comprasUSDT||[];
  var recBN=(S.ventas||[]).filter(function(v){return v.metodoPago==="BINANCE";}).reduce(function(a,v){return a+n(v.abono);},0);
  var compU=cs.reduce(function(a,c){return a+n(c.usdt);},0);
  var tot=compU+recBN;
  var rr=cs.slice().reverse().map(function(c,i){return '<div class="ci" style="animation:fadeUp .28s ease '+(i*.04)+'s both"><div><div style="font-family:Bebas Neue;font-size:22px;color:var(--y)">+'+n(c.usdt).toFixed(2)+' USDT</div><div class="mo">Bs. '+n(c.bs).toLocaleString()+' - '+c.fecha+'</div></div><button onclick="delUSDT('+(cs.length-1-i)+')" style="background:rgba(239,68,68,.12);border:none;color:#f87171;width:30px;height:30px;border-radius:50%;font-size:14px;cursor:pointer">&times;</button></div>';}).join("");
  app.innerHTML='<div class="sec fa"><div><div class="ps">Cripto</div><div class="pt" style="color:var(--y)">USDT</div></div></div>'+
    '<div class="c cy fa fa1" style="text-align:center"><div class="ps" style="color:rgba(245,158,11,.85)">Billetera total</div><div class="bn" style="color:var(--y);margin:8px 0 4px">'+tot.toFixed(2)+' USDT</div><div class="mo">Comprado: '+compU.toFixed(2)+' - Binance: '+recBN.toFixed(2)+'</div><button class="btn by" onclick="comprarUSDT()" style="margin-top:14px">+ Comprar USDT</button></div>'+
    (rr||'<div class="empty">Sin compras de USDT</div>');
}

function rEmpleados(app){
  var emp=S.empleados||[];
  var eH=emp.length?emp.map(function(e){var completo=e.nivel==="COMPLETO";return '<div class="ci"><div><div style="font-family:Bebas Neue;font-size:19px;letter-spacing:.5px">'+safe(e.nombre)+'</div><div class="mo">PIN: &bull;&bull;&bull;&bull; - <span style="color:'+(completo?"var(--o)":"var(--mt)")+';font-weight:800">'+(completo?"Acceso completo":"Solo ventas y stock")+'</span></div></div><div style="display:flex;gap:7px"><button class="btn bs bsm" onclick="editEmp('+e.id+')">Editar</button></div></div>';}).join(""):'<div class="empty">Sin empleados registrados</div>';
  app.innerHTML='<div class="sec fa"><div><div class="ps">Acceso del equipo</div><div class="pt">Empleados</div></div></div>'+
    '<div class="c cp fa fa1"><div class="ps" style="margin-bottom:10px;color:var(--p2)">Agregar empleado</div>'+
    '<label class="lbl">Nombre</label><input id="eNom" placeholder="Ej: CARLOS" class="inp" style="text-transform:uppercase">'+
    '<label class="lbl">PIN de 4 digitos</label><input id="ePin" type="tel" maxlength="4" placeholder="0000" class="inp" style="font-family:JetBrains Mono;letter-spacing:.3em;text-align:center;font-size:22px">'+
    '<label class="lbl">Nivel de acceso</label><select id="eNivel" class="inp">'+
    '<option value="LIMITADO">Solo ventas y stock</option>'+
    '<option value="COMPLETO">Acceso completo (igual que administrador)</option>'+
    '</select>'+
    '<div class="hint" style="margin-top:-4px">Solo ventas y stock: puede vender, ver sus propias ventas y consultar/editar inventario. No ve deudas, gastos ni reportes.<br>Acceso completo: ve y edita todo, igual que tu.</div>'+
    '<button class="btn bp" onclick="crearEmp()">Crear acceso</button></div>'+
    '<div class="ps fa" style="margin:6px 0 10px">Equipo ('+emp.length+')</div>'+eH;
}

function rMore(app){
  var admin=[
    {i:"&#9898;",t:"Historial de ventas",s:"Todas las ventas y facturas",v:"historial",c:"var(--p2)"},
    {i:"&#128197;",t:"Detalle por Mes",s:"Ganancia real y gastos",v:"meses",c:"var(--p2)"},
    {i:"&#9635;",t:"Inventario y precios",s:"Stock, detal y mayor",v:"inventario",c:"var(--p2)"},
    {i:"&#128722;",t:"Cargar stock",s:"Ingresar mercancia",v:"compras",c:"#60a5fa"},
    {i:"&#128184;",t:"Gastos",s:"Egresos y cuentas por pagar",v:"gastos",c:"#f87171"},
    {i:"&#10003;",t:"Cuadre de stock",s:"Auditoria de materiales",v:"cuadre",c:"var(--g)"},
    {i:"&#9638;",t:"Reporte ejecutivo",s:"Analitica completa",v:"reportes",c:"#60a5fa"},
    {i:"+",t:"Catalogo",s:"Materiales y servicios",v:"catalogo",c:"var(--p2)"},
    {i:"&#128196;",t:"Presupuestos y Entregas",s:"Cotizaciones y notas de entrega",v:"cotizaciones",c:"#a78bfa"},
    {i:"&#128100;",t:"Empleados",s:"Agregar acceso al equipo",v:"empleados",c:"var(--o)"},
    {i:"&#128310;",t:"Billetera USDT",s:"Historial cripto",v:"usdt",c:"var(--y)"},
    {i:"&#128202;",t:"Reporte vendedores",s:"Rendimiento por persona",v:"vendedores",c:"#60a5fa"}
  ];
  var extra=admin.filter(function(o){return ["cuadre","reportes","catalogo","empleados","usdt","vendedores"].indexOf(o.v)>-1;});
  admin=admin.filter(function(o){return extra.indexOf(o)<0&&o.v!=="gastos";});
  var h='<div class="sec fa"><div><div class="ps">Ghost Print</div><div class="pt">Mas opciones</div></div></div>'+
    '<div class="c fa" style="display:flex;align-items:center;gap:12px"><div class="logo-badge">'+safe(user.nombre.charAt(0))+'</div><div><div style="font-weight:800;font-size:16px">'+safe(user.nombre)+'</div><span class="badge-role">'+(user.rol==="MAESTRO"?"Administrador":user.rol==="COMPLETO"?"Acceso completo":"Acceso limitado")+'</span></div></div>';
  if(isFullAccess()){
    admin.forEach(function(o,i){h+='<div onclick="go(\''+o.v+'\')" class="c fa" style="animation-delay:'+(i*.04)+'s;cursor:pointer;display:flex;align-items:center;gap:14px;padding:15px 17px;margin-bottom:9px"><div style="font-size:22px;width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid var(--bd);display:flex;align-items:center;justify-content:center;flex-shrink:0">'+o.i+'</div><div><div style="font-weight:800;font-size:15px;color:'+o.c+'">'+o.t+'</div><div class="mo">'+o.s+'</div></div></div>';});
    if(extra.length){h+='<details style="margin-bottom:9px"><summary class="btn bs" style="list-style:none;text-align:center;cursor:pointer;margin-bottom:9px">Mas herramientas</summary>';extra.forEach(function(o){h+='<div onclick="go(\''+o.v+'\')" class="c" style="cursor:pointer;display:flex;align-items:center;gap:14px;padding:13px 17px;margin-bottom:9px"><div style="font-size:20px">'+o.i+'</div><div style="flex:1"><div style="font-weight:800;font-size:14px">'+o.t+'</div><div class="mo">'+o.s+'</div></div></div>';});h+='</details>';}
    h+='<div class="dv"></div>'+
      '<div class="g2" style="gap:8px;margin-bottom:9px"><button class="btn bs" onclick="exportBK()">Backup JSON</button><label class="btn bs" style="text-align:center;cursor:pointer">Restaurar<input type="file" accept="application/json" onchange="importBK(event)" style="display:none"></label></div>'+
      '<button class="btn by" onclick="cambiarMeta()" style="margin-bottom:9px">Meta mensual: $'+(S.metaMensual||0)+'</button>'+
      '<button class="btn bs" onclick="syncRates()" style="margin-bottom:9px">&#128260; Actualizar tasas \u2014 BCV: '+(S.tasaBCV>0?"Bs."+S.tasaBCV.toFixed(2):"---")+' | Binance: '+(S.tasaBinance>0?"Bs."+S.tasaBinance.toFixed(2):"---")+'</button>';
  }
  h+='<button class="btn br" onclick="logout()" style="margin-top:12px;margin-bottom:30px">Probar otro perfil</button>';
  app.innerHTML=h;
}

