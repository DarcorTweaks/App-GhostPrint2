// ===== ACCIONES =====
window.addItem=function(){
  var mat=$("vMat")&&$("vMat").value||"";
  var serv=$("vServ")&&$("vServ").value||"";
  var conc=($("vConc")&&$("vConc").value||"").trim().toUpperCase()||"TRABAJO GENERAL";
  var prec=n($("vPrec")&&$("vPrec").value);
  var cant=n($("vCant")&&$("vCant").value)||1;
  var tipo=$("vTipo")&&$("vTipo").value||"DETAL";
  var prodId=$("vProd")&&$("vProd").value||"";
  if(prodId){
    var pr=(S.productos||[]).find(function(x){return String(x.id)===String(prodId);});
    if(!pr){toast("Producto no encontrado","#f87171");return;}
    var uds=n($("vUnid")&&$("vUnid").value);
    if(!(uds>0)){toast("Indica cuantas unidades","#f87171");return;}
    if(!prec){toast("Ingresa el precio","#f87171");return;}
    var cm=n($("vCant")&&$("vCant").value);
    if(mat&&!(cm>0)){toast("Indica cuanto material gastaste","#f87171");return;}
    var concRaw=($("vConc")&&$("vConc").value||"").trim().toUpperCase();
    cart.push({m:pr.nombre,p:prec,c:mat?cm:uds,t:"UNIDAD",mat_key:mat||"",concepto:concRaw||pr.nombre,prod:pr.nombre,u:uds,pu:prec/uds});
    render();return;
  }
  if(!prec){toast("Ingresa el precio","#f87171");return;}
  cart.push({m:mat||serv||conc,p:prec,c:cant,t:tipo,mat_key:mat||"",concepto:conc});
  if($("vMat"))$("vMat").value="";if($("vServ"))$("vServ").value="";if($("vConc"))$("vConc").value="";if($("vPrec"))$("vPrec").value="";if($("vCant"))$("vCant").value="1";if($("bsPrev"))$("bsPrev").textContent="Bs. 0,00";
  render();
};
window.rmItem=function(i){cart.splice(i,1);render();};
window.autoPrice=function(){var _pid=$("vProd")&&$("vProd").value;if(_pid){var _p=(S.productos||[]).find(function(x){return String(x.id)===String(_pid);});var _u=n($("vUnid")&&$("vUnid").value);if($("vPrec"))$("vPrec").value=(_p&&_u>0)?(_u*n(_p.precio)).toFixed(2):"";updBS();return;}var mat=$("vMat")&&$("vMat").value;var tipo=$("vTipo")&&$("vTipo").value;var cant=n($("vCant")&&$("vCant").value)||1;if(tipo!=="LIBRE"&&mat&&S.inventario[mat]){var inf=S.inventario[mat];var p=tipo==="MAYOR"?n(inf.precioMayor):n(inf.precioDetal);if($("vPrec"))$("vPrec").value=(cant*p).toFixed(2);updBS();}};
window.updBS=function(){var v=n($("vPrec")&&$("vPrec").value);var el=$("bsPrev");if(el)el.textContent="Bs. "+fmtBS(v);};
function clientesDeVentas(){
  var perfiles=[];
  var ventas=(S.ventas||[]).slice().sort(function(a,b){return Number(b.id)-Number(a.id);});
  ventas.forEach(function(v){
    if(v.clienteDatos)perfiles.push(Object.assign({},v.clienteDatos,{name:v.cliente}));
  });
  try{
    var locales=JSON.parse(EstudioDatos.storage.getItem("gp_cz_clients_v1")||"[]");
    if(Array.isArray(locales))perfiles=locales.concat(perfiles);
  }catch(e){}
  ventas.forEach(function(v){if(!v.clienteDatos)perfiles.push({name:v.cliente,phone:v.whatsapp||""});});
  return perfiles.filter(function(c){return c&&c.name;});
}
function buscarClienteGuardado(nombre){
  var clave=String(nombre||"").trim().toUpperCase();
  var opciones=clientesDeVentas().filter(function(c){return String(c.name).trim().toUpperCase()===clave;});
  var ids=new Set(opciones.map(function(c){return String(c.id||"").trim().toUpperCase();}).filter(Boolean));
  if(ids.size>1)return null;
  return opciones[0]||null;
}
function datosVentaParaNota(v){
  var c=v.clienteDatos||buscarClienteGuardado(v.cliente)||{};
  return {name:v.cliente||c.name||"",company:c.company||"",id:c.id||"",phone:v.clienteDatos?c.phone||"":v.whatsapp||c.phone||"",email:c.email||""};
}
function camposVentaDesdeBorrador(){
  function valor(k){return String(saleDraft[k]||"").trim();}
  return {clienteDatos:{name:valor("cliente").toUpperCase(),company:valor("empresa"),id:valor("identificacion"),phone:valor("whatsapp"),email:valor("email")},
    ordenCompra:saleDraft.sinOrden?"":valor("ordenCompra")||null};
}
window.cambiarClienteVenta=function(valor){
  var anterior=(saleDraft.cliente||"").trim().toUpperCase();
  saleDraft.cliente=valor;
  var nombre=valor.trim().toUpperCase();
  if(nombre===anterior)return;
  var c=buscarClienteGuardado(nombre);
  if(c||anterior){
    [["vWha","whatsapp","phone"],["vEmpresa","empresa","company"],["vIdent","identificacion","id"],["vEmail","email","email"]].forEach(function(f){
      saleDraft[f[1]]=c&&c[f[2]]||"";
      if($(f[0]))$(f[0]).value=saleDraft[f[1]];
    });
  }
};

var guardandoVenta=false;
window.saveVenta=async function(conNota){
  if(guardandoVenta)return;
  var cli=(saleDraft.cliente||"").trim().toUpperCase();
  if(!cli){toast("Ingresa el nombre del cliente","#f87171");return;}
  if(!cart.length){toast("El carrito esta vacio","#f87171");return;}
  var tot=cart.reduce(function(a,i){return a+n(i.p);},0);
  var abono=saleDraft.pagoCompleto?tot:Math.max(0,Math.min(n(saleDraft.abono),tot));
  var fecha=saleDraft.fecha||today();
  var metodo=saleDraft.metodo||"EFECTIVO";
  var wha=saleDraft.whatsapp||"";
  var falt=cart.filter(function(i){return i.mat_key&&i.mat_key.trim()!==""&&S.inventario[i.mat_key]&&n(S.inventario[i.mat_key].stock)<n(i.c);});
  if(falt.length){var lst=falt.map(function(i){return i.mat_key+": stock "+n(S.inventario[i.mat_key].stock).toFixed(1)+", necesitas "+n(i.c).toFixed(1);}).join("\n");if(!confirm("Stock insuficiente:\n\n"+lst+"\n\nRegistrar igual?"))return;}
  var hAb=abono>0?[{fecha:fecha,monto:abono,nota:"Abono inicial"}]:[];
  var newV={id:Date.now(),cliente:cli,vendedor:user.nombre,total:tot,abono:abono,historialAbonos:hAb,fecha:fecha,items:cart.slice(),metodoPago:metodo,whatsapp:wha};
  Object.assign(newV,camposVentaDesdeBorrador(),{requiereTaller:saleDraft.requiereTaller!==false});
  guardandoVenta=true;
  try {newV=await commitVentaNumerada(newV);}
  catch(error){toast("No se pudo registrar la venta: "+error.message,"#f87171");return;}
  finally{guardandoVenta=false;}
  cart=[];resetDraft();render();toast("Venta registrada - Factura N\u00b0 "+newV.numeroFactura,"#22c55e");if(conNota===true&&isFullAccess()){window._lastVenta=newV;notaDesdeVenta(newV.id,"entrega");}else postVentaModal(newV);
};

function saldoEnCentavos(v){
  return Math.max(0,Math.round(n(v.total)*100)-Math.round(n(v.abono)*100));
}
function montoDeCobro(valor){
  var partes=String(valor||"").trim().match(/^(\d+)(?:[.,](\d{1,2}))?$/);
  if(!partes)return 0;
  var centavos=Number(partes[1])*100+Number((partes[2]||"").padEnd(2,"0"));
  return Number.isSafeInteger(centavos)?centavos:0;
}
function abrirCobro(id,completo){
  var v=S.ventas.find(function(x){return x.id===id;});
  if(!v||!isFullAccess())return;
  var inicial=saldoEnCentavos(v);
  if(!inicial){toast("Esta factura ya está pagada.");return;}
  var operacion=Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  var guardando=false;
  var fields=completo?[]:[{id:"monto",label:"Monto recibido ($)",type:"number",step:"0.01",value:""}];
  fields.push({id:"fecha",label:"Fecha del cobro",type:"date",value:today()});
  openForm({
    title:completo?"Cobrar saldo completo":"Registrar abono",
    sub:[v.cliente,docRefLabel(v),"Saldo pendiente $"+money(inicial/100)].filter(Boolean).join(" · "),
    fields:fields,
    saveLabel:completo?"Confirmar cobro de $"+money(inicial/100):"Registrar cobro",
    onSave:async function(valores){
      if(guardando)return false;
      var centavos=completo?inicial:montoDeCobro(valores.monto);
      if(!centavos){toast("Ingresa un monto positivo con hasta dos decimales.","#f87171");return false;}
      if(!/^\d{4}-\d{2}-\d{2}$/.test(valores.fecha)){toast("Selecciona la fecha del cobro.","#f87171");return false;}
      if(centavos>inicial){toast("El monto supera el saldo de $"+money(inicial/100)+".","#f87171");return false;}
      guardando=true;
      var botones=$("formBody").querySelectorAll("button");
      botones.forEach(function(btn){btn.disabled=true;});
      try{
        var ref=db.collection("ventas").doc(String(id));
        await db.runTransaction(async function(tx){
          var snap=await tx.get(ref);
          if(!snap.exists)throw new Error("Esta factura ya no está disponible.");
          var actual=snap.data(),pagos=actual.historialAbonos||[];
          if(pagos.some(function(p){return p.id===operacion;}))return;
          var saldo=saldoEnCentavos(actual);
          if(centavos>saldo||(completo&&saldo!==inicial)){
            throw new Error("El saldo cambió a $"+money(saldo/100)+". Vuelve a abrir esta factura.");
          }
          var pago={id:operacion,fecha:valores.fecha,monto:centavos/100,nota:centavos===saldo?"Pago completo":"Abono"};
          tx.update(ref,{abono:(Math.round(n(actual.abono)*100)+centavos)/100,historialAbonos:pagos.concat(pago)});
        });
        toast("Cobro registrado por $"+money(centavos/100),"#22c55e");
      }catch(e){
        toast("No se confirmó el cobro. "+e.message,"#f87171");
        return false;
      }finally{
        guardando=false;
        botones.forEach(function(btn){btn.disabled=false;});
      }
    }
  });
}
window.liquidar=function(id){abrirCobro(id,true);};
window.abonar=function(id){abrirCobro(id,false);};
window.delAbono=async function(vId,idx){var v=S.ventas.find(function(x){return x.id===vId;});if(!v||!v.historialAbonos)return;var m=v.historialAbonos[idx].monto;if(confirm("Eliminar pago de $"+money(m)+"?")){v.historialAbonos.splice(idx,1);v.abono=Math.max(n(v.abono)-m,0);await db.collection("ventas").doc(v.id.toString()).update({abono:v.abono,historialAbonos:v.historialAbonos});await sync();toast("Pago eliminado");}};
window.editV=function(id){
  var v=S.ventas.find(function(x){return x.id===id;});if(!v)return;
  var c=datosVentaParaNota(v);
  openForm({
    title:"Editar venta",
    fields:[
      {id:"cliente",label:"Cliente",value:v.cliente,upper:true},
      {id:"empresa",label:"Empresa",value:c.company},
      {id:"ident",label:"Cédula / RIF",value:c.id},
      {id:"telefono",label:"Teléfono / WhatsApp",value:c.phone},
      {id:"email",label:"Correo electrónico",value:c.email},
      {id:"ordenCompra",label:"Referencia de orden de compra",value:v.ordenCompra==null&&v.numeroFactura?"OC-"+v.numeroFactura:v.ordenCompra||""},
      {id:"fecha",label:"Fecha",type:"date",value:v.fecha},
      {id:"metodo",label:"Metodo de pago",type:"select",value:v.metodoPago||"EFECTIVO",options:[{v:"EFECTIVO",t:"Efectivo"},{v:"PAGO MOVIL",t:"Pago Movil"},{v:"ZELLE",t:"Zelle"},{v:"TRANSFERENCIA",t:"Transferencia"},{v:"BINANCE",t:"Binance/USDT"}]},
      {id:"total",label:"Total $",type:"number",value:v.total,step:"0.01"},
      {id:"abono",label:"Abonado $",type:"number",value:v.abono,step:"0.01"}
    ],
    onSave:async function(vals){
      v.cliente=String(vals.cliente).trim().toUpperCase();
      v.whatsapp=vals.telefono.trim();
      v.clienteDatos={name:v.cliente,company:vals.empresa.trim(),id:vals.ident.trim(),phone:v.whatsapp,email:vals.email.trim()};
      v.ordenCompra=vals.ordenCompra.trim();
      v.fecha=vals.fecha;
      v.metodoPago=vals.metodo;
      v.total=n(vals.total);
      v.abono=Math.min(n(vals.abono),v.total);
      await db.collection("ventas").doc(v.id.toString()).update({cliente:v.cliente,whatsapp:v.whatsapp,clienteDatos:v.clienteDatos,ordenCompra:v.ordenCompra,fecha:v.fecha,metodoPago:v.metodoPago,total:v.total,abono:v.abono});await sync();toast("Venta actualizada","#22c55e");
    },
    onDelete:async function(){
      await devolverVenta(id);
    },
    deleteConfirm:"Se eliminara esta venta y se restaurara el stock usado. Continuar?"
  });
};
async function devolverVenta(id){
  const ref=db.collection("ventas").doc(String(id));
  await db.runTransaction(async tx=>{
    const v=(await tx.get(ref)).data();if(!v)return;
    const inv=(await tx.get(DOC)).data()?.inventario||{};
    for(const it of v.items||[]){
      if(it.mat_key && inv[it.mat_key])inv[it.mat_key].stock=n(inv[it.mat_key].stock)+n(it.c);
      if(it.tinta){const tinta=inv[it.tinta.clave];if(!tinta)throw Error("Falta la ficha de tinta original.");tinta.stock=Math.round((n(tinta.stock)+it.tinta.ml)*1000)/1000;}
    }
    tx.set(DOC,{inventario:inv},{mergeFields:["inventario"]});tx.delete(ref);
  });toast("Venta eliminada y existencias restauradas");
}
window.delVenta=async function(id){if(confirm("¿Eliminar la venta y devolver sus materiales?"))try{await devolverVenta(id);}catch(e){toast(e.message);}};
async function gastoProveedor(compraId,pid,material,proveedor,monto,fecha){
  var g={id:Date.now().toString()+"_"+pid,cat:"INSUMOS",monto:monto,desc:"PAGO PROVEEDOR: "+material+(proveedor?" ("+proveedor+")":""),fecha:fecha,origen:"compra",compraId:compraId,abonoPid:pid};
  await db.collection("gastos").doc(g.id).set(g);
}
async function delGastoProveedor(compraId,pid){
  var g=(S.gastos||[]).find(function(x){return x.origen==="compra"&&x.compraId===compraId&&x.abonoPid===pid;});
  if(g)await db.collection("gastos").doc(g.id.toString()).delete();
}
window.saveCompra=async function(){var m=$("cMat")&&$("cMat").value;var cant=n($("cCant")&&$("cCant").value);var costo=n($("cCosto")&&$("cCosto").value);var prov=($("cProv")&&$("cProv").value||"").trim().toUpperCase();var fecha=$("cDate")&&$("cDate").value||today();var pagoComp=$("cPagoComp")&&$("cPagoComp").checked;var abono=pagoComp?costo:n($("cAbono")&&$("cAbono").value);if(!m){toast("Selecciona material","#f87171");return;}if(!cant){toast("Ingresa cantidad","#f87171");return;}if(abono>costo){toast("El abono no puede ser mayor al costo","#f87171");return;}S.inventario[m].stock=n(S.inventario[m].stock)+cant;if($("cDetal")&&$("cDetal").value)S.inventario[m].precioDetal=n($("cDetal").value);if($("cMayor")&&$("cMayor").value)S.inventario[m].precioMayor=n($("cMayor").value);var nId=Date.now().toString();var hAb=[];if(abono>0){var pid1=nId+"_p1";hAb=[{fecha:fecha,monto:abono,nota:"Pago inicial",pid:pid1}];await gastoProveedor(nId,pid1,m,prov,abono,fecha);}await db.collection("compras").doc(nId).set({id:nId,m:m,c:cant,costo:costo,f:fecha,abono:abono,proveedor:prov,historialAbonos:hAb});await sync();toast(costo-abono>0.01?("Stock cargado. Quedaron $"+money(costo-abono)+" por pagar (Gastos > Cuentas por pagar)"):"Stock cargado","#22c55e");};
window.abonarCompra=async function(id){var c=(S.compras||[]).find(function(x){return x.id===id;});if(!c)return;var debt=compraDebt(c);var val=prompt("Abonar a compra de "+c.m+(c.proveedor?" ("+c.proveedor+")":"")+"\nDeuda: $"+money(debt));if(!val)return;var monto=n(String(val).replace(",","."));if(isNaN(monto)||monto<=0){toast("Monto invalido","#f87171");return;}if(monto>debt+0.01){toast("El abono ($"+money(monto)+") supera la deuda ($"+money(debt)+")","#f87171");return;}if(!c.historialAbonos)c.historialAbonos=[];var pidA=c.id+"_p"+(c.historialAbonos.length+1)+"_"+Date.now();c.historialAbonos.push({fecha:today(),monto:monto,nota:"Abono manual",pid:pidA});c.abono=n(c.abono!=null?c.abono:c.costo)+monto;await gastoProveedor(c.id,pidA,c.m,c.proveedor,monto,today());await db.collection("compras").doc(c.id.toString()).set(c);await sync();toast("Abono registrado","#22c55e");};
window.liquidarCompra=async function(id){var c=(S.compras||[]).find(function(x){return x.id===id;});if(!c)return;var debt=compraDebt(c);if(debt<0.01){toast("Esta compra ya esta pagada","#22c55e");return;}if(!c.historialAbonos)c.historialAbonos=[];var pidL=c.id+"_p"+(c.historialAbonos.length+1)+"_"+Date.now();c.historialAbonos.push({fecha:today(),monto:debt,nota:"Liquidacion completa",pid:pidL});c.abono=n(c.costo);await gastoProveedor(c.id,pidL,c.m,c.proveedor,debt,today());await db.collection("compras").doc(c.id.toString()).set(c);await sync();toast("Compra liquidada","#22c55e");};
window.delAbonoCompra=async function(id,idx){var c=(S.compras||[]).find(function(x){return x.id===id;});if(!c||!c.historialAbonos)return;var ab=c.historialAbonos[idx];var m=ab.monto;if(confirm("Eliminar pago de $"+money(m)+"?")){if(ab.pid)await delGastoProveedor(id,ab.pid);c.historialAbonos.splice(idx,1);c.abono=Math.max(n(c.abono!=null?c.abono:c.costo)-m,0);await db.collection("compras").doc(c.id.toString()).set(c);await sync();toast("Pago eliminado");}};
/* Abono a un proveedor: se reparte automaticamente desde la compra mas antigua a la mas nueva. */
window.abonarProveedor=function(nombre){
  var p=deudasProveedores().find(function(x){return x.nombre===nombre;});
  if(!p){toast("Este proveedor no tiene deuda","#22c55e");return;}
  openForm({
    title:"Abonar a "+(p.nombre||"proveedor sin nombre"),
    sub:"Deuda actual: $"+money(p.deuda)+" - se aplica primero a la compra mas antigua",
    saveLabel:"Registrar abono",
    fields:[
      {id:"monto",label:"Monto a abonar ($)",type:"number",step:"0.01",value:""},
      {id:"fecha",label:"Fecha del pago",type:"date",value:today()}
    ],
    onSave:async function(v){
      var monto=n(v.monto);
      if(monto<=0){toast("Monto invalido","#f87171");return false;}
      if(monto>p.deuda+0.01){toast("El abono ($"+money(monto)+") supera la deuda ($"+money(p.deuda)+")","#f87171");return false;}
      var fecha=v.fecha||today(),resto=monto;
      for(var i=0;i<p.compras.length&&resto>0.004;i++){
        var c=p.compras[i],aplicar=Math.min(resto,compraDebt(c));
        if(aplicar<=0)continue;
        if(!c.historialAbonos)c.historialAbonos=[];
        var pid=c.id+"_p"+(c.historialAbonos.length+1)+"_"+Date.now();
        c.historialAbonos.push({fecha:fecha,monto:aplicar,nota:"Abono a proveedor",pid:pid});
        c.abono=n(c.abono!=null?c.abono:c.costo)+aplicar;
        await gastoProveedor(c.id,pid,c.m,c.proveedor,aplicar,fecha);
        await db.collection("compras").doc(c.id.toString()).set(c);
        resto-=aplicar;
      }
      await sync();toast("Abono registrado - descontado de tu caja","#22c55e");
    }
  });
};
/* Anular un pago a proveedor desde el historial de gastos (devuelve la deuda a la compra). */
window.anularPagoProveedor=async function(gid){
  var g=(S.gastos||[]).find(function(x){return String(x.id)===String(gid);});if(!g)return;
  var c=(S.compras||[]).find(function(x){return x.id===g.compraId;});
  var idx=c&&c.historialAbonos?c.historialAbonos.findIndex(function(a){return a.pid===g.abonoPid;}):-1;
  if(c&&idx>-1){await delAbonoCompra(c.id,idx);return;}
  if(confirm("Este pago no esta ligado a ninguna compra. Eliminar el gasto de $"+money(g.monto)+"?")){await db.collection("gastos").doc(String(g.id)).delete();await sync();toast("Gasto eliminado");}
};
/* ===== PRODUCTOS POR UNIDAD (stickers): precio fijo por pieza, sin stock ===== */
var fmtP=function(v){var x=parseFloat(v)||0;var s=x.toFixed(4).replace(/0+$/,"");if((s.split(".")[1]||"").length<2)s=x.toFixed(2);return s;};
/* Medida de un producto (ej. "STICKER 5X5 MECHAR" -> "5X5"). Productos con la misma medida comparten precio. */
function prodSize(nombre){
  var m=String(nombre||"").toUpperCase().match(/(\d+(?:[.,]\d+)?)\s*X\s*(\d+(?:[.,]\d+)?)/);
  return m?(m[1].replace(",",".")+"X"+m[2].replace(",",".")):"";
}
/* Aplica el nuevo precio a todos los demas productos con la misma medida. Devuelve cuantos cambio. */
function syncPrecioMedida(p,precio){
  var sz=prodSize(p.nombre);if(!sz)return 0;
  var c=0;
  (S.productos||[]).forEach(function(o){
    if(o!==p&&prodSize(o.nombre)===sz&&parseFloat(o.precio)!==precio){o.precio=precio;c++;}
  });
  return c;
}
/* Orden de productos: primero por medida (5X5, 6X4, 7X7...), luego por nombre; sin medida al final. */
function sortProductos(){
  if(!S.productos)return;
  function key(p){var sz=prodSize(p.nombre);if(!sz)return[1e9,1e9];var a=sz.split("X");return[parseFloat(a[0]),parseFloat(a[1])];}
  S.productos.sort(function(a,b){
    var ka=key(a),kb=key(b);
    return (ka[0]-kb[0])||(ka[1]-kb[1])||String(a.nombre).localeCompare(String(b.nombre));
  });
}
function prodCatalogHTML(){
  var list=S.productos||[];
  var rows=list.map(function(p){return '<div class="ci"><div><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(p.nombre)+'</div><div class="mo">$'+fmtP(p.precio)+' c/u</div></div><button onclick="editProducto(\''+safe(p.id)+'\')" style="background:rgba(96,165,250,.14);border:none;color:#60a5fa;padding:6px 13px;border-radius:9px;font-size:11px;font-weight:800;cursor:pointer">Editar</button></div>';}).join("");
  return '<div class="dv" style="margin:20px 0 12px"></div>'+
    '<div class="c" style="margin-top:0"><div class="ps" style="margin-bottom:10px;color:var(--o)">Nuevo producto por unidad (stickers)</div>'+
    '<label class="lbl">Nombre</label><input id="nProd" placeholder="Ej: STICKER 5X5" class="inp" style="text-transform:uppercase">'+
    '<label class="lbl">Precio por unidad ($)</label><input id="nProdPrecio" type="number" step="any" placeholder="0.044" class="inp">'+
    '<button class="btn bo" onclick="crearProducto()">Crear producto</button></div>'+
    '<div class="ps" style="margin:6px 0 10px">Productos por unidad ('+list.length+')</div>'+(rows||'<div class="empty">Sin productos</div>');
}
window.crearProducto=async function(){
  var nm=($("nProd")&&$("nProd").value||"").trim().toUpperCase();var pr=parseFloat($("nProdPrecio")&&$("nProdPrecio").value);
  if(!nm){toast("Ingresa el nombre","#f87171");return;}
  if(!(pr>0)){toast("Ingresa el precio por unidad","#f87171");return;}
  if(!S.productos)S.productos=[];
  S.productos.push({id:"p"+Date.now(),nombre:nm,precio:pr});
  await sync();toast("Producto creado","#22c55e");
};
window.editProducto=function(id){
  var p=(S.productos||[]).find(function(x){return String(x.id)===String(id);});if(!p)return;
  openForm({
    title:"Editar producto",
    fields:[{id:"nombre",label:"Nombre",value:p.nombre,upper:true},{id:"precio",label:"Precio por unidad ($)",type:"number",step:"any",value:p.precio}],
    onSave:async function(v){
      var nm=String(v.nombre).trim().toUpperCase(),pr=parseFloat(v.precio);
      if(!nm||!(pr>0)){toast("Nombre y precio son obligatorios","#f87171");return false;}
      p.nombre=nm;p.precio=pr;var cn=syncPrecioMedida(p,pr);await sync();toast(cn?("Producto actualizado + "+cn+" de la misma medida"):"Producto actualizado","#22c55e");
    },
    onDelete:async function(){S.productos=(S.productos||[]).filter(function(x){return String(x.id)!==String(id);});await sync();toast("Producto eliminado");}
  });
};
/* ===== VENTA POR UNIDAD (stickers) en la pantalla Vender ===== */
function itemQtyLabel(it,internal){
  if(it&&n(it.u)>0){
    var s=n(it.u)+" uds x $"+fmtP(it.pu);
    if(internal&&it.mat_key)s+=" - material gastado: "+n(it.c).toFixed(1);
    return s;
  }
  return internal?("Cant: "+it.c+" - "+it.t+(it.mat_key?" - material":"")):("Cant: "+n(it.c).toFixed(1));
}
window.onProdChange=function(){
  var id=$("vProd")&&$("vProd").value;
  var p=(S.productos||[]).find(function(x){return String(x.id)===String(id);});
  var wrap=$("vUnidWrap"),tw=$("vTipoWrap"),lbl=$("vCantLbl"),cant=$("vCant"),conc=$("vConc"),hint=$("vProdHint");
  if(p){
    wrap.style.display="block";tw.style.display="none";
    lbl.textContent="Material gastado (opcional)";cant.value="";cant.placeholder="Ej: 3.5";
    if(conc&&!conc.value.trim())conc.value=p.nombre;
    if(hint)hint.textContent="$"+fmtP(p.precio)+" por unidad. El total se calcula con las unidades pedidas.";
    setTimeout(function(){var u=$("vUnid");if(u)u.focus();},30);
  }else{
    wrap.style.display="none";tw.style.display="";lbl.textContent="Cantidad";cant.value="1";cant.placeholder="1";
    if($("vUnid"))$("vUnid").value="";if($("vPrec"))$("vPrec").value="";
  }
  autoPrice();
};
/* Crear un producto nuevo sin salir de Vender: queda en el catalogo y seleccionado */
window.nuevoProductoRapido=function(){
  openForm({
    title:"Nuevo producto por unidad",
    sub:"Queda guardado en el catalogo y listo para vender",
    saveLabel:"Crear y usar",
    fields:[{id:"nombre",label:"Nombre",value:"",upper:true},{id:"precio",label:"Precio por unidad ($)",type:"number",step:"any",value:""}],
    onSave:async function(v){
      var nm=String(v.nombre).trim().toUpperCase(),pr=parseFloat(v.precio);
      if(!nm||!(pr>0)){toast("Nombre y precio son obligatorios","#f87171");return false;}
      if(!S.productos)S.productos=[];
      var id="p"+Date.now();S.productos.push({id:id,nombre:nm,precio:pr});
      await sync();
      setTimeout(function(){var el=$("vProd");if(el){el.value=id;onProdChange();}},80);
      toast("Producto creado","#22c55e");
    }
  });
};
/* Editar (nombre/precio) o eliminar el producto por unidad seleccionado, sin salir de Vender */
window.editarProductoVender=function(){
  var sel=$("vProd"),id=sel&&sel.value;
  if(!id){toast("Primero selecciona un producto","#f87171");return;}
  var p=(S.productos||[]).find(function(x){return String(x.id)===String(id);});
  if(!p){toast("Producto no encontrado","#f87171");return;}
  var reselect=function(keep){setTimeout(function(){var el=$("vProd");if(el&&keep){el.value=id;onProdChange();}},80);};
  openForm({
    title:"Editar producto",
    sub:"Cambia el nombre o el precio por unidad",
    fields:[{id:"nombre",label:"Nombre",value:p.nombre,upper:true},{id:"precio",label:"Precio por unidad ($)",type:"number",step:"any",value:p.precio}],
    onSave:async function(v){
      var nm=String(v.nombre).trim().toUpperCase(),pr=parseFloat(v.precio);
      if(!nm||!(pr>0)){toast("Nombre y precio son obligatorios","#f87171");return false;}
      p.nombre=nm;p.precio=pr;var cn=syncPrecioMedida(p,pr);
      await sync();reselect(true);toast(cn?("Producto actualizado + "+cn+" de la misma medida"):"Producto actualizado","#22c55e");
    },
    onDelete:async function(){
      S.productos=(S.productos||[]).filter(function(x){return String(x.id)!==String(id);});
      await sync();toast("Producto eliminado");
    },
    deleteConfirm:"Se eliminara este producto del catalogo. Las ventas ya registradas no se afectan. Continuar?"
  });
};
