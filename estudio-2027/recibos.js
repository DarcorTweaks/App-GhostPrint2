/* ===== PUENTE VENDER <-> PRESUPUESTOS / NOTAS DE ENTREGA ===== */
function itemsToDocProducts(items,conMaterial){
  return (items||[]).map(function(it){
    var total=n(it.p),u=n(it.u);
    var qty=u>0?u:(n(it.c)>0?n(it.c):1);
    var price=(u>0&&n(it.pu)>0)?n(it.pu):total/qty;
    var p={desc:String(it.concepto||it.m||"TRABAJO").trim(),qty:qty,price:price};
    if(u>0)p.cat=true;
    if(it.codigo)p.codigo=it.codigo;
    if(conMaterial&&it.mat_key){p.mat=it.mat_key;p.matQty=n(it.c);}
    return p;
  });
}
/* Abre el generador con los datos de una venta ya registrada (misma factura, sin duplicar la venta). */
window.notaDesdeVenta=function(id,tipo){
  var v=(S.ventas||[]).find(function(x){return x.id===id;});
  if(!v&&window._lastVenta&&window._lastVenta.id===id)v=window._lastVenta;
  if(!v){toast("No encontre esa venta","#f87171");return;}
  closeForm();
  window._czPrefill={tipo:tipo||"entrega",ventaId:v.id,numero:v.numeroFactura||(v.origenDocumento&&v.origenDocumento.numero)||"",cliente:v.cliente,telefono:v.whatsapp||"",clienteDatos:datosVentaParaNota(v),ordenCompra:v.ordenCompra,totals:v.documentTotals||null,notes:v.documentNotes,showSignatures:v.documentShowSignatures,fecha:v.fecha,products:itemsToDocProducts(v.items,false)};
  go("cotizaciones");
};
/* Presupuesto con lo que ya armaste en el carrito, antes de vender. */
window.presupuestoDesdeCarrito=function(){
  if(!cart.length){toast("El carrito esta vacio","#f87171");return;}
  var campos=camposVentaDesdeBorrador();
  window._czPrefill={tipo:"presupuesto",ventaId:null,numero:"",cliente:campos.clienteDatos.name,telefono:campos.clienteDatos.phone,clienteDatos:campos.clienteDatos,ordenCompra:campos.ordenCompra,fecha:saleDraft.fecha||today(),products:itemsToDocProducts(cart,true)};
  go("cotizaciones");
};
/* Despues de registrar una venta: opciones directas, sin salir a buscar nada */
window.postVentaModal=function(v){
  window._lastVenta=v;
  $("formBody").innerHTML='<div style="padding:22px 20px 20px"><div class="pt" style="margin-bottom:4px">Venta registrada</div>'+
    '<div class="mo" style="margin-bottom:14px">'+safe(docRefLabel(v))+' - '+safe(v.cliente)+' - $'+money(v.total)+'</div>'+
    (isFullAccess()?'<button class="btn bp" onclick="notaDesdeVenta('+v.id+',\'entrega\')">Generar nota de entrega</button>':'')+
    '<button class="btn bs" style="margin-top:10px" onclick="closeForm();showRec('+v.id+')">Ver recibo / enviar por WhatsApp</button>'+
    '<button class="btn bs" style="margin-top:10px" onclick="closeForm()">Cerrar</button></div>';
  $("formModal").classList.add("open");
};
window.delGasto=async function(id){if(confirm("Eliminar gasto?")){await db.collection("gastos").doc(id.toString()).delete();await sync();}};
window.editGasto=function(id){
  var g=(S.gastos||[]).find(function(x){return x.id===id;});if(!g)return;
  openForm({
    title:"Editar gasto",
    fields:[
      {id:"cat",label:"Categoria",type:"select",value:g.cat||"OTROS",options:[{v:"INSUMOS",t:"Insumos"},{v:"OPERATIVO",t:"Operativo"},{v:"SUELDOS",t:"Sueldos"},{v:"PUBLICIDAD",t:"Publicidad"},{v:"OTROS",t:"Otros"}]},
      {id:"fecha",label:"Fecha",type:"date",value:g.fecha},
      {id:"monto",label:"Monto $",value:g.monto,type:"number",step:"0.01"},
      {id:"desc",label:"Concepto",value:g.desc,upper:true}
    ],
    onSave:async function(v){g.cat=v.cat;g.fecha=v.fecha;g.monto=n(v.monto);g.desc=String(v.desc).trim().toUpperCase();await db.collection("gastos").doc(g.id.toString()).set(g);await sync();toast("Gasto actualizado","#22c55e");},
    onDelete:async function(){await db.collection("gastos").doc(id.toString()).delete();await sync();toast("Gasto eliminado");}
  });
};
window.merma=async function(nm){
  var cant=prompt("Merma de "+nm+". ¿Cuánto material se perdió?");
  if(!cant)return;
  var cantidad=Number(cant.trim().replace(",","."));
  if(!Number.isFinite(cantidad)||cantidad<=0){toast("Indica una cantidad mayor que cero","#f87171");return;}
  try{
    await db.runTransaction(async function(tx){
      var meta=(await tx.get(DOC)).data()||{},inv=meta.inventario||{},mat=inv[nm];
      if(!mat||cantidad>n(mat.stock))throw Error("La cantidad supera el stock disponible");
      mat.stock=n(mat.stock)-cantidad;
      tx.set(DOC,{inventario:inv},{mergeFields:["inventario"]});
    });
    toast("Merma registrada");
  }catch(error){toast(error.message,"#f87171");}
};
window.editMat=function(nm){
  var it=S.inventario[nm];if(!it)return;
  openForm({
    title:"Editar material",
    fields:[
      {id:"nombre",label:"Nombre",value:nm,upper:true},
      {id:"stock",label:"Stock",type:"number",value:it.stock,step:"0.01"},
      {id:"detal",label:"Precio detal $",type:"number",value:it.precioDetal,step:"0.01"},
      {id:"mayor",label:"Precio mayor $",type:"number",value:it.precioMayor,step:"0.01"}
    ],
    onSave:async function(v){
      var nuevoNombre=String(v.nombre).trim().toUpperCase();
      if(!nuevoNombre){toast("El nombre no puede quedar vacio","#f87171");return false;}
      if(nuevoNombre!==nm&&S.inventario[nuevoNombre]){toast("Ya existe un material con ese nombre","#f87171");return false;}
      var data={stock:n(v.stock),precioDetal:n(v.detal),precioMayor:n(v.mayor)};
      if(nuevoNombre!==nm){
        delete S.inventario[nm];
        S.inventario[nuevoNombre]=data;
        // actualizar el nombre en compras registradas para que el costo promedio siga funcionando
        (S.compras||[]).forEach(function(c){if(c.m===nm)c.m=nuevoNombre;});
      }else{
        S.inventario[nm]=data;
      }
      await sync();toast("Material actualizado","#22c55e");
    },
    onDelete:async function(){delete S.inventario[nm];await sync();toast("Material eliminado");},
    deleteConfirm:"Se eliminara "+nm+" del catalogo. Las ventas ya registradas no se veran afectadas. Continuar?"
  });
};
window.crearMat=async function(){var nm=($("nMat")&&$("nMat").value||"").trim().toUpperCase();if(!nm){toast("Ingresa el nombre","#f87171");return;}S.inventario[nm]={stock:n($("nStock")&&$("nStock").value),precioDetal:n($("nDetal")&&$("nDetal").value),precioMayor:n($("nMayor")&&$("nMayor").value)};await sync();toast("Material creado","#22c55e");};
window.crearServicio=async function(){var nm=($("nServ")&&$("nServ").value||"").trim().toUpperCase();if(!nm){toast("Ingresa el nombre","#f87171");return;}if(!S.servicios)S.servicios=[];if(!S.servicios.includes(nm)){S.servicios.push(nm);await sync();toast("Servicio creado","#22c55e");}else toast("Ya existe");};
window.delServicio=async function(idx){if(confirm("Borrar servicio?")){S.servicios=(S.servicios||[]).filter(function(_,i){return i!==idx;});await sync();}};
window.editServ=function(idx){
  var nombre=(S.servicios||[])[idx];if(nombre===undefined)return;
  openForm({
    title:"Editar servicio",
    fields:[{id:"nombre",label:"Nombre",value:nombre,upper:true}],
    onSave:async function(v){
      var nuevo=String(v.nombre).trim().toUpperCase();
      if(!nuevo){toast("El nombre no puede quedar vacio","#f87171");return false;}
      S.servicios[idx]=nuevo;await sync();toast("Servicio actualizado","#22c55e");
    },
    onDelete:async function(){S.servicios=(S.servicios||[]).filter(function(_,i){return i!==idx;});await sync();toast("Servicio eliminado");}
  });
};
window.comprarUSDT=async function(){var bs=n(prompt("Bolivares enviados:"));if(!bs)return;var usdt=n(prompt("USDT recibidos:"));if(!usdt)return;var nId=Date.now().toString();var nU={id:Date.now(),fecha:today(),bs:bs,usdt:usdt,usdGastado:bs/(S.tasaBCV||1)};await db.collection("comprasUSDT").doc(nId).set(nU);await sync();toast("USDT registrado","#22c55e");};
window.delUSDT=async function(idx){
  var u=S.comprasUSDT[idx];
  if(u&&confirm("Borrar?")){await db.collection("comprasUSDT").doc(u.id.toString()).delete();await sync();}
};
window.cambiarMeta=async function(){var m=prompt("Meta mensual $:",S.metaMensual||0);if(m!==null){S.metaMensual=n(m);await sync();}};
window.syncRates=async function(){toast("Sincronizando tasas...");try{var results=await Promise.all([fetch("https://ve.dolarapi.com/v1/dolares/oficial").then(function(r){return r.json();}),fetch("https://criptoya.com/api/binancep2p/usdt/ves/1").then(function(r){return r.json();})]);var bcvRes=results[0];var binRes=results[1];if(bcvRes&&bcvRes.promedio)S.tasaBCV=n(bcvRes.promedio);if(binRes&&binRes.ask)S.tasaBinance=n(binRes.ask);S.tasaLastSync=Date.now();await sync();toast("BCV: Bs."+S.tasaBCV.toFixed(2)+" | Binance: Bs."+S.tasaBinance.toFixed(2),"#22c55e");}catch(e){toast("Error al sincronizar","#f87171");}};
window.cambiarTasa=window.syncRates;
async function autoSyncRates(){if(!dataLoaded)return; var last=S.tasaLastSync||0;if(Date.now()-last>21600000){await window.syncRates();}}
window.syncBCV=window.syncRates;

// ===== MES NUEVO =====

window.mesNuevo=async function(){
  if(!confirm("¿Mostrar el resumen desde hoy? Se conservarán el inventario, las ventas y los saldos."))return;
  S.inicioPeriodo=today(); await sync(); go("inicio");
};
window.crearEmp=async function(){
  var nom=($("eNom")&&$("eNom").value||"").trim().toUpperCase();
  var pin=($("ePin")&&$("ePin").value||"").trim();
  var nivel=($("eNivel")&&$("eNivel").value)||"LIMITADO";
  if(!nom){toast("Ingresa el nombre","#f87171");return;}
  if(!/^[0-9]{4}$/.test(pin)){toast("El PIN debe tener 4 numeros","#f87171");return;}
  if(pin===MASTER){toast("Ese PIN esta reservado","#f87171");return;}
  if(!S.empleados)S.empleados=[];
  if(S.empleados.some(function(e){return e.pin===pin;})){toast("Ese PIN ya esta en uso","#f87171");return;}
  S.empleados.push({id:Date.now(),nombre:nom,pin:pin,nivel:nivel});
  await sync();toast("Empleado agregado","#22c55e");
  if($("eNom"))$("eNom").value="";if($("ePin"))$("ePin").value="";
};
window.editEmp=function(id){
  var e=(S.empleados||[]).find(function(x){return x.id===id;});if(!e)return;
  openForm({
    title:"Editar empleado",
    fields:[
      {id:"nombre",label:"Nombre",value:e.nombre,upper:true},
      {id:"pin",label:"PIN de 4 digitos",value:e.pin},
      {id:"nivel",label:"Nivel de acceso",type:"select",value:e.nivel||"LIMITADO",options:[{v:"LIMITADO",t:"Solo ventas y stock"},{v:"COMPLETO",t:"Acceso completo"}]}
    ],
    onSave:async function(v){
      var pin=String(v.pin).trim();
      if(!/^[0-9]{4}$/.test(pin)){toast("PIN invalido, deben ser 4 numeros","#f87171");return false;}
      if(pin===MASTER){toast("Ese PIN esta reservado","#f87171");return false;}
      var dup=(S.empleados||[]).some(function(o){return o.id!==e.id&&o.pin===pin;});
      if(dup){toast("Ese PIN ya esta en uso","#f87171");return false;}
      e.nombre=String(v.nombre).trim().toUpperCase();e.pin=pin;e.nivel=v.nivel;
      await sync();toast("Empleado actualizado","#22c55e");
    },
    onDelete:async function(){S.empleados=(S.empleados||[]).filter(function(x){return x.id!==id;});await sync();toast("Empleado eliminado");},
    deleteLabel:"Quitar acceso",
    deleteConfirm:"Se quitara el acceso de "+e.nombre+". No se borra ninguna venta que haya hecho. Continuar?"
  });
};

// ===== RECIBO =====
function datosRecibo(v){
  var cliente=v.clienteDatos||{};
  return [["Cédula / RIF",cliente.id],["Empresa",cliente.company],["WhatsApp",v.whatsapp||cliente.phone],
    ["Correo",cliente.email],["Orden de compra",v.ordenCompra]].filter(function(d){return d[1];});
}
window.showRec=function(id){
  var v=S.ventas.find(function(x){return x.id===id;});if(!v)return;
  recId=id;var tasa=S.tasaBCV||0;var deuda=sDebt(v);
  var totalBs=(n(v.total)*tasa).toLocaleString("es-VE",{minimumFractionDigits:2});
  var iH=(v.items||[]).map(function(it){return '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;padding:9px 0;border-bottom:1px solid #eee"><div style="flex:1"><div style="font-weight:800;font-size:12px">'+safe(it.concepto||"TRABAJO")+'</div><div style="font-size:10px;color:#666;margin-top:1px">'+safe(it.m||it.mat_key||"LIBRE")+' - '+itemQtyLabel(it)+'</div></div><div style="font-weight:900;font-size:13px;flex-shrink:0">$'+money(it.p)+'</div></div>';}).join("");
  $("recContent").innerHTML='<div style="background:#fff;color:#111;font-family:DM Sans,sans-serif">'+
    '<div style="background:#7B3FA0;padding:17px 19px;display:flex;align-items:center;gap:12px">'+
    '<img src="'+LOGO_ICON+'" alt="Ghost Print" style="height:52px;width:auto;flex-shrink:0;object-fit:contain">'+
    '<div><div style="font-weight:900;font-size:18px;letter-spacing:1.2px;color:#fff">GHOST PRINT</div><div style="font-size:9px;color:rgba(255,255,255,.65);text-transform:uppercase;letter-spacing:.15em">Publicidad & Soluciones Graficas</div></div></div>'+
    '<div style="background:#F07020;padding:8px 16px;display:flex;justify-content:space-between;align-items:center"><div style="font-size:12px;font-weight:900;letter-spacing:.15em;color:#fff">RECIBO</div>'+(docRefLabel(v)?'<div style="font-size:12px;font-weight:900;color:#fff">N\u00b0 '+safe(v.numeroFactura||(v.origenDocumento&&v.origenDocumento.numero))+'</div>':'')+'</div>'+
    '<div style="padding:18px 19px">'+
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:14px;font-size:11px">'+
    '<div><div style="color:#888;font-size:9px;font-weight:800;text-transform:uppercase">Cliente</div><div style="font-weight:800;margin-top:2px">'+safe(v.cliente)+'</div></div>'+
    '<div><div style="color:#888;font-size:9px;font-weight:800;text-transform:uppercase">Fecha</div><div style="font-weight:700;margin-top:2px">'+v.fecha+'</div></div>'+
    '<div><div style="color:#888;font-size:9px;font-weight:800;text-transform:uppercase">Pago</div><div style="font-weight:700;margin-top:2px">'+(v.metodoPago||"CONTADO")+'</div></div>'+
    '<div><div style="color:#888;font-size:9px;font-weight:800;text-transform:uppercase">Vendedor</div><div style="font-weight:700;margin-top:2px">'+(v.vendedor||"ADMIN")+'</div></div>'+
    datosRecibo(v).map(function(d){return '<div><div style="color:#888;font-size:9px;font-weight:800;text-transform:uppercase">'+d[0]+'</div><div style="overflow-wrap:anywhere">'+safe(d[1])+'</div></div>';}).join("")+
    '</div>'+
    (v.origenDocumento&&v.origenDocumento.numero?'<div style="background:rgba(123,63,160,.08);border:1px solid rgba(123,63,160,.25);border-radius:8px;padding:7px 10px;margin-bottom:14px;font-size:11px;font-weight:800;color:#7B3FA0">&#128203; Generado desde: '+safe(origenVentaLabel(v))+'</div>':'')+
    '<div style="border-top:2px solid #111;padding-top:11px;margin-bottom:11px">'+iH+'</div>'+
    '<div style="display:flex;justify-content:space-between;font-weight:800;font-size:16px;padding:9px 0;border-top:2px solid #111"><span>TOTAL</span><span>$'+money(v.total)+'</span></div>'+
    '<div style="display:flex;justify-content:space-between;font-size:12px;color:#444;padding:4px 0"><span>Abonado</span><span>$'+money(v.abono)+'</span></div>'+
    (deuda>0.01?'<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;color:#dc2626;padding:4px 0"><span>PENDIENTE</span><span>$'+money(deuda)+'</span></div>':"")+
    '<div style="margin-top:12px;background:#f8f8f8;border:1px solid #e5e5e5;padding:10px;border-radius:9px;text-align:center">'+
    '<div style="font-size:10px;font-weight:700;color:#888;text-transform:uppercase">Equivalente en Bolivares</div>'+
    '<div style="font-size:16px;font-weight:900;color:#111;margin-top:4px">Bs. '+totalBs+'</div>'+
    '<div style="font-size:9px;color:#888;margin-top:2px">Tasa: '+tasa.toFixed(2)+'</div></div>'+
    '<div style="margin-top:18px;border-top:1px dashed #ccc;padding-top:14px"><div style="width:58%;height:1px;background:#111;margin:30px 0 4px"></div><div style="font-size:10px;color:#888">Firma / Sello del cliente</div></div>'+
    '<div style="text-align:center;margin-top:14px;font-size:10px;color:#888;font-style:italic">Gracias por su confianza! - Ghost Print</div>'+
    '</div></div>';
  $("recModal").classList.add("open");
};
window.closeRec=function(){$("recModal").classList.remove("open");};
window.shareWA=function(){var txt=$("recContent").innerText;window.open("https://wa.me/?text="+encodeURIComponent("*GHOST PRINT - RECIBO*\n"+"-".repeat(26)+"\n\n"+txt+"\n\nGracias por su confianza!"));};

function loadImg(src){return new Promise(function(res,rej){var img=new Image();img.onload=function(){res(img);};img.onerror=rej;img.src=src;});}

window.shareImg=async function(){
  var v=S.ventas.find(function(x){return x.id===recId;});if(!v){toast("Abre un recibo primero","#f87171");return;}
  var detalles=datosRecibo(v),alturaDetalles=detalles.length*20;
  var W=760,rowH=56,H=Math.max(960,720+((v.items||[]).length*rowH))+alturaDetalles;
  var cv=document.createElement("canvas");cv.width=W;cv.height=H;
  var c=cv.getContext("2d");
  c.fillStyle="#fff";c.fillRect(0,0,W,H);
  c.fillStyle="#7B3FA0";c.fillRect(0,0,W,90);
  try{var li=await loadImg(LOGO_ICON);var lh=64,lw=lh*(li.width/li.height);c.drawImage(li,26,13,lw,lh);}catch(e){c.fillStyle="#F07020";c.fillRect(18,20,50,50);c.fillStyle="#fff";c.font="bold 20px Arial";c.fillText("GP",30,52);}
  c.fillStyle="#fff";c.font="bold 26px Arial";c.fillText("GHOST PRINT",132,44);
  c.font="12px Arial";c.fillStyle="rgba(255,255,255,.7)";c.fillText("Publicidad & Soluciones Graficas",132,64);
  c.fillStyle="#F07020";c.fillRect(0,90,W,35);
  c.fillStyle="#fff";c.font="bold 14px Arial";var bt="RECIBO";c.fillText(bt,28,114);
  if(docRefLabel(v)){var fn="N\u00b0 "+(v.numeroFactura||(v.origenDocumento&&v.origenDocumento.numero));c.font="bold 14px Arial";c.fillText(fn,W-28-c.measureText(fn).width,114);}
  c.fillStyle="#111";c.font="bold 13px Arial";
  c.fillText("CLIENTE: "+String(v.cliente).toUpperCase(),28,152);c.fillText("FECHA: "+(v.fecha||""),28,174);
  c.fillText("PAGO: "+(v.metodoPago||"CONTADO"),28,196);c.fillText("VENDEDOR: "+(v.vendedor||"ADMIN"),400,152);
  if(v.origenDocumento&&v.origenDocumento.numero){c.fillStyle="#7B3FA0";c.font="bold 11px Arial";c.fillText("REF: "+origenVentaLabel(v),400,174);}
  c.fillStyle="#333";c.font="12px Arial";
  detalles.forEach(function(d,i){c.fillText(d[0]+": "+d[1],28,217+i*20,W-56);});
  c.strokeStyle="#ddd";c.lineWidth=1;c.beginPath();c.moveTo(28,212+alturaDetalles);c.lineTo(W-28,212+alturaDetalles);c.stroke();
  var y=242+alturaDetalles;
  (v.items||[]).forEach(function(it){c.fillStyle="#111";c.font="bold 13px Arial";c.fillText(String(it.concepto||"TRABAJO").slice(0,54),32,y);c.fillStyle="#555";c.font="11px Arial";c.fillText(String(it.m||it.mat_key||"LIBRE")+" - "+itemQtyLabel(it),32,y+17);c.fillStyle="#111";c.font="bold 16px Arial";c.fillText("$"+money(it.p),W-106,y);c.strokeStyle="#eee";c.lineWidth=1;c.beginPath();c.moveTo(28,y+29);c.lineTo(W-28,y+29);c.stroke();y+=rowH;});
  var ty=y+18;c.fillStyle="#7B3FA0";c.fillRect(28,ty,W-56,34);c.fillStyle="#fff";c.font="bold 18px Arial";c.fillText("TOTAL: $"+money(v.total),36,ty+23);
  c.fillStyle="#555";c.font="13px Arial";c.fillText("Abonado: $"+money(v.abono),36,ty+56);
  var deuda=sDebt(v);if(deuda>0.01){c.fillStyle="#dc2626";c.font="bold 14px Arial";c.fillText("PENDIENTE: $"+money(deuda),36,ty+80);}
  var bsY=ty+106;c.fillStyle="#f8f8f8";c.fillRect(28,bsY,W-56,48);c.strokeStyle="#e0d0f0";c.strokeRect(28,bsY,W-56,48);
  c.fillStyle="#888";c.font="10px Arial";var bsLbl="Equivalente en Bolivares";c.fillText(bsLbl,(W-c.measureText(bsLbl).width)/2,bsY+15);
  var bsVal="Bs. "+(n(v.total)*(S.tasaBCV||0)).toLocaleString("es-VE",{minimumFractionDigits:2});c.fillStyle="#111";c.font="bold 18px Arial";c.fillText(bsVal,(W-c.measureText(bsVal).width)/2,bsY+36);
  c.fillStyle="#7B3FA0";c.fillRect(0,H-32,W,32);c.fillStyle="rgba(255,255,255,.8)";c.font="11px Arial";var ft="Gracias por su confianza! - Ghost Print";c.fillText(ft,(W-c.measureText(ft).width)/2,H-9);
  var blob=await new Promise(function(res){cv.toBlob(res,"image/png",0.96);});
  var file=new File([blob],"RECIBO_GP_"+v.id+".png",{type:"image/png"});
  var isMobile=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  if(isMobile&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"Recibo Ghost Print"});return;}catch(e){}}
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;a.click();URL.revokeObjectURL(a.href);toast("Imagen descargada");
};

window.backfillFacturas=async function(){
  var pendientes=(S.ventas||[]).filter(function(v){return !v.numeroFactura&&!(v.origenDocumento&&v.origenDocumento.numero);}).sort(function(a,b){return a.id-b.id;});
  if(!pendientes.length){toast("Todas las ventas ya tienen numero de factura","#22c55e");return;}
  if(!confirm("Se asignara un numero de factura a "+pendientes.length+" venta(s) antigua(s), empezando por la mas vieja. Esto no se puede deshacer. Continuar?"))return;
  toast("Asignando numeros...");
  try {
    for(var i=0;i<pendientes.length;i++)await commitVentaNumerada(pendientes[i],{numerarExistente:true});
  }catch(err){toast("Numeracion interrumpida: "+err.message,"#f87171");return;}
  toast(pendientes.length+" factura(s) numeradas con exito","#22c55e");
};

window.exportBK=function(){var a=document.createElement("a");a.href="data:text/json;charset=utf-8,"+encodeURIComponent(JSON.stringify(S));a.download="GHOSTPRINT_"+today()+".json";document.body.appendChild(a);a.click();a.remove();toast("Backup descargado","#22c55e");};

window.shareClientDebtImage=async function(cliName){
  var deudas=(S.ventas||[]).filter(function(v){return (v.cliente||"").trim().toUpperCase()===cliName.toUpperCase()&&(isFullAccess()||v.vendedor===user.nombre)&&Math.round(sDebt(v)*100)>0;}).sort(function(a,b){return a.id-b.id;});
  if(deudas.length===0){toast("El cliente no tiene deudas pendientes","#22c55e");return;}
  var totalDeuda=deudas.reduce(function(a,v){return a+sDebt(v);},0);
  
  var W=760,rowH=58,H=Math.max(860,620+(deudas.length*rowH));
  var cv=document.createElement("canvas");cv.width=W;cv.height=H;
  var c=cv.getContext("2d");
  c.fillStyle="#fff";c.fillRect(0,0,W,H);
  c.fillStyle="#7B3FA0";c.fillRect(0,0,W,90);
  try{var li=await loadImg(LOGO_ICON);var lh=64,lw=lh*(li.width/li.height);c.drawImage(li,26,13,lw,lh);}catch(e){c.fillStyle="#F07020";c.fillRect(18,20,50,50);c.fillStyle="#fff";c.font="bold 20px Arial";c.fillText("GP",30,52);}
  c.fillStyle="#fff";c.font="bold 26px Arial";c.fillText("GHOST PRINT",132,44);
  c.font="12px Arial";c.fillStyle="rgba(255,255,255,.7)";c.fillText("Publicidad & Soluciones Graficas",132,64);
  c.fillStyle="#F07020";c.fillRect(0,90,W,35);
  c.fillStyle="#fff";c.font="bold 14px Arial";var bt="ESTADO DE CUENTA";c.fillText(bt,(W-c.measureText(bt).width)/2,114);
  
  c.fillStyle="#111";c.font="bold 13px Arial";
  c.fillText("CLIENTE: "+cliName.toUpperCase(),28,152);
  c.fillText("FECHA DE EMISION: "+today(),400,152);
  
  c.strokeStyle="#ddd";c.lineWidth=1;c.beginPath();c.moveTo(28,172);c.lineTo(W-28,172);c.stroke();
  
  var y=222;
  c.fillStyle="#888";c.font="bold 11px Arial";
  c.fillText("FECHA",32,y-32);
  c.fillText("DETALLE",130,y-32);
  c.fillText("MONTO",W-160,y-32);
  c.fillText("DEUDA",W-80,y-32);
  c.strokeStyle="#eee";c.lineWidth=1;c.beginPath();c.moveTo(28,y-20);c.lineTo(W-28,y-20);c.stroke();
  
  deudas.forEach(function(v){
    var desc=((v.items||[])[0]?(v.items[0].concepto||"TRABAJO"):"FACTURA") + (v.items&&v.items.length>1?" (+"+(v.items.length-1)+")":"");
    c.fillStyle="#111";c.font="bold 13px Arial";
    c.fillText(v.fecha||"",32,y);
    c.fillText(desc.slice(0,35),130,y);
    c.fillStyle="#555";
    c.fillText("$"+money(v.total),W-160,y);
    c.fillStyle="#dc2626";
    c.fillText("$"+money(sDebt(v)),W-80,y);
    var ref=docRefLabel(v);
    if(ref){c.fillStyle="#7B3FA0";c.font="10px Arial";c.fillText(ref,130,y+15);}
    
    c.strokeStyle="#eee";c.lineWidth=1;c.beginPath();c.moveTo(28,y+28);c.lineTo(W-28,y+28);c.stroke();
    y+=rowH;
  });
  
  var ty=y+18;
  c.fillStyle="#7B3FA0";c.fillRect(28,ty,W-56,34);
  c.fillStyle="#fff";c.font="bold 18px Arial";
  c.fillText("TOTAL DEUDA: $"+money(totalDeuda),36,ty+23);
  
  var bsY=ty+60;
  c.fillStyle="#f8f8f8";c.fillRect(28,bsY,W-56,48);c.strokeStyle="#e0d0f0";c.strokeRect(28,bsY,W-56,48);
  c.fillStyle="#888";c.font="10px Arial";var bsLbl="Equivalente en Bolivares";c.fillText(bsLbl,(W-c.measureText(bsLbl).width)/2,bsY+15);
  var bsVal="Bs. "+(totalDeuda*(S.tasaBCV||0)).toLocaleString("es-VE",{minimumFractionDigits:2});c.fillStyle="#111";c.font="bold 18px Arial";c.fillText(bsVal,(W-c.measureText(bsVal).width)/2,bsY+36);
  
  c.fillStyle="#7B3FA0";c.fillRect(0,H-32,W,32);c.fillStyle="rgba(255,255,255,.8)";c.font="11px Arial";var ft="Gracias por su confianza! - Ghost Print";c.fillText(ft,(W-c.measureText(ft).width)/2,H-9);
  
  var blob=await new Promise(function(res){cv.toBlob(res,"image/png",0.96);});
  var file=new File([blob],"ESTADO_CUENTA_"+cliName.replace(/[^a-z0-9]/gi,"_")+".png",{type:"image/png"});
  var isMobile=/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  if(isMobile&&navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:"Estado de Cuenta Ghost Print"});return;}catch(e){}}
  var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;a.click();URL.revokeObjectURL(a.href);toast("Imagen descargada");
};
window.importBK=async function(ev){var file=ev.target.files&&ev.target.files[0];if(!file)return;try{var data=JSON.parse(await file.text());if(!data||!Array.isArray(data.ventas)){toast("Backup invalido","#f87171");return;}if(confirm("Restaurar? Se reemplazaran los datos actuales.")){await avanzarSerieHasta(data.facturaCounter);S=norm(data);toast("Restaurando datos en este navegador…");var i;for(i=0;i<S.ventas.length;i++){await db.collection("ventas").doc(S.ventas[i].id.toString()).set(S.ventas[i]);}for(i=0;i<(S.compras||[]).length;i++){var c=S.compras[i];await db.collection("compras").doc(c.id.toString()).set(c);}for(i=0;i<(S.gastos||[]).length;i++){var g=S.gastos[i];await db.collection("gastos").doc(g.id.toString()).set(g);}for(i=0;i<(S.comprasUSDT||[]).length;i++){var u=S.comprasUSDT[i];await db.collection("comprasUSDT").doc(u.id.toString()).set(u);}await sync();toast("Backup restaurado completamente","#22c55e");}}catch(e){toast("Error al leer el archivo","#f87171");}finally{ev.target.value="";}};

// ===== GRAFICOS =====
function initDC(rows){var ctx=$("dChart");if(!ctx||typeof Chart==="undefined")return;if(charts.d){charts.d.destroy();charts.d=null;}charts.d=new Chart(ctx,{type:"bar",data:{labels:rows.map(function(e){return e[0];}),datasets:[{label:"Cobrado",data:rows.map(function(e){return e[1].cobrado;}),backgroundColor:"rgba(34,197,94,.6)",borderColor:"#22c55e",borderWidth:1,borderRadius:5},{label:"Resultado sobre cobros",data:rows.map(function(e){return e[1].gananciaReal;}),backgroundColor:"rgba(123,63,160,.55)",borderColor:"#9B5FC0",borderWidth:1,borderRadius:5},{label:"Gastos",data:rows.map(function(e){return e[1].gastos;}),backgroundColor:"rgba(239,68,68,.5)",borderColor:"#ef4444",borderWidth:1,borderRadius:5}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:"rgba(247,243,255,.7)",boxWidth:10,font:{size:10,weight:"bold"}}}},scales:{x:{ticks:{color:"rgba(247,243,255,.45)",font:{size:9}},grid:{display:false}},y:{ticks:{color:"rgba(247,243,255,.45)",font:{size:9},callback:function(v){return "$"+money(v);}},grid:{color:"rgba(255,255,255,.05)"}}}}})}
function initRC(rows){var ctx=$("rChart");if(!ctx||typeof Chart==="undefined")return;if(charts.r){charts.r.destroy();charts.r=null;}charts.r=new Chart(ctx,{type:"bar",data:{labels:rows.map(function(e){return e[0];}),datasets:[{label:"Ganancia real",data:rows.map(function(e){return e[1].gananciaReal;}),backgroundColor:"rgba(123,63,160,.55)",borderColor:"#9B5FC0",borderWidth:1,borderRadius:4},{label:"Costo materiales",data:rows.map(function(e){return e[1].cogs;}),backgroundColor:"rgba(245,158,11,.5)",borderColor:"#f59e0b",borderWidth:1,borderRadius:4},{label:"Gastos",data:rows.map(function(e){return e[1].gastos;}),backgroundColor:"rgba(239,68,68,.5)",borderColor:"#ef4444",borderWidth:1,borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:"rgba(247,243,255,.7)",boxWidth:10,font:{size:10,weight:"bold"}}}},scales:{x:{ticks:{color:"rgba(247,243,255,.45)",font:{size:9}},grid:{display:false}},y:{ticks:{color:"rgba(247,243,255,.45)",font:{size:9},callback:function(v){return "$"+money(v);}},grid:{color:"rgba(255,255,255,.05)"}}}}})}
function initVC(data){var ctx=$("vChart");if(!ctx||typeof Chart==="undefined")return;if(charts.v){charts.v.destroy();charts.v=null;}var labels=Object.keys(data);charts.v=new Chart(ctx,{type:"bar",data:{labels:labels,datasets:[{label:"Facturado",data:labels.map(function(k){return data[k].facturado;}),backgroundColor:"rgba(96,165,250,.55)",borderColor:"#60a5fa",borderWidth:1,borderRadius:5},{label:"Cobrado",data:labels.map(function(k){return data[k].cobrado;}),backgroundColor:"rgba(34,197,94,.55)",borderColor:"#22c55e",borderWidth:1,borderRadius:5}]},options:{responsive:true,maintainAspectRatio:false,indexAxis:"y",plugins:{legend:{labels:{color:"rgba(247,243,255,.7)",boxWidth:10,font:{size:10,weight:"bold"}}}},scales:{x:{ticks:{color:"rgba(247,243,255,.45)",font:{size:9},callback:function(v){return "$"+money(v);}},grid:{color:"rgba(255,255,255,.05)"}},y:{ticks:{color:"rgba(247,243,255,.65)",font:{size:11,weight:"bold"}},grid:{display:false}}}}});}


// ===== MODULO: PRESUPUESTOS Y NOTAS DE ENTREGA (Cotizaciones) =====
