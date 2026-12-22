
var db=EstudioDatos.db;
var DOC=db.collection("sistema").doc("datos_principales");
var fbUser=true;
var LOGO_FULL="marca.png";
var LOGO_ICON="marca-icono.png";
var LOGO=LOGO_FULL;
var SEED_PROD=[];
var MASTER=null;
var DEFAULT_EMP=[];
var S={ventas:[],inventario:{},compras:[],gastos:[],comprasUSDT:[],servicios:[],servicioFichas:{},productos:[],facturaCounter:1,fondoReset:true,metaMensual:0,tasaBCV:0,tasaBinance:0,tasaLastSync:null,empleados:null};
var user={nombre:"Estudio",rol:"MAESTRO"};
var unlocked=false,pinBuf="",view="inicio",cart=[],recId=null,charts={},selMonth=null;
var filt={hist:"",debt:"",inv:""};
var saleDraft={cliente:"",fecha:"",whatsapp:"",metodo:"EFECTIVO",pagoCompleto:true,abono:""};
function resetDraft(){saleDraft={cliente:"",fecha:today(),whatsapp:"",metodo:"EFECTIVO",pagoCompleto:true,abono:""};}
var $=function(id){return document.getElementById(id);};
var n=function(v){return parseFloat(v)||0;};
var money=function(v){return n(v).toLocaleString("es-VE",{minimumFractionDigits:2,maximumFractionDigits:2});};
var safe=function(v){return String(v||"").replace(/[&<>"']/g,function(c){var m={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};return m[c];});};
var sDebt=function(v){return Math.max(n(v.total)-n(v.abono),0);};
/* Etiqueta de referencia al Presupuesto/Nota de Entrega que origino esta venta
   (usa el mismo N° del documento), o el N° de factura propio si la venta
   se registro directo. Toda venta nueva queda con un numero visible. */
function origenVentaLabel(v){
  var origen=v&&v.origenDocumento;
  if(!origen||!origen.numero)return "";
  var tipo=origen.tipo==="entrega"?"Nota de entrega":origen.tipo==="presupuesto"?"Presupuesto":"Documento";
  return tipo+" N° "+origen.numero;
}
var docRefLabel=function(v){return v&&v.numeroFactura?"Factura N° "+v.numeroFactura:origenVentaLabel(v);};
var isPaid=function(v){return sDebt(v)<0.01;};
var compraDebt=function(c){return Math.max(n(c.costo)-n(c.abono!=null?c.abono:c.costo),0);};
var isCompraPaid=function(c){return compraDebt(c)<0.01;};
var fmtBS=function(usd){return (n(usd)*(S.tasaBCV||0)).toLocaleString("es-VE",{minimumFractionDigits:2});};
var fechaNegocio=new Intl.DateTimeFormat("sv-SE",{timeZone:"America/Caracas",year:"numeric",month:"2-digit",day:"2-digit"});
var today=function(){return fechaNegocio.format(new Date());};

function toast(msg,clr){var t=$("tst");t.textContent=msg;t.style.color=clr||"";t.classList.add("on");setTimeout(function(){t.classList.remove("on");},2600);}

// ===== FORMULARIO GENERICO DE EDICION (editar/eliminar cualquier registro) =====
function fieldHTML(f){
  if(f.type==="select"){
    return '<label class="lbl">'+f.label+'</label><select id="ef_'+f.id+'" class="inp">'+f.options.map(function(o){return '<option value="'+safe(o.v)+'"'+(String(o.v)===String(f.value)?" selected":"")+'>'+safe(o.t)+'</option>';}).join("")+'</select>';
  }
  return '<label class="lbl">'+f.label+'</label><input id="ef_'+f.id+'" type="'+(f.type||"text")+'" class="inp" value="'+safe(f.value)+'"'+(f.upper?' style="text-transform:uppercase"':'')+(f.step?' step="'+f.step+'"':'')+'>';
}
function openForm(opts){
  var fields=opts.fields;
  var html='<div style="padding:22px 20px 20px">'+
    '<div class="pt" style="margin-bottom:4px">'+safe(opts.title)+'</div>'+
    (opts.sub?'<div class="mo" style="margin-bottom:14px">'+safe(opts.sub)+'</div>':'<div style="height:12px"></div>')+
    fields.map(fieldHTML).join("")+
    '<button class="btn bp" onclick="_formSave()" style="margin-top:6px">'+(opts.saveLabel||"Guardar cambios")+'</button>'+
    (opts.onDelete?'<button class="btn br" style="margin-top:10px" onclick="_formDelete()">'+(opts.deleteLabel||"Eliminar")+'</button>':'')+
    '<button class="btn bs" style="margin-top:10px" onclick="closeForm()">Cancelar</button>'+
    '</div>';
  $("formBody").innerHTML=html;
  $("formModal").classList.add("open");
  window._formSave=async function(){
    var vals={};
    fields.forEach(function(f){var el=$("ef_"+f.id);vals[f.id]=el?el.value:"";});
    var ok=await opts.onSave(vals);
    if(ok!==false)closeForm();
  };
  window._formDelete=async function(){
    if(confirm(opts.deleteConfirm||"Esta accion no se puede deshacer. Continuar?")){
      await opts.onDelete();closeForm();
    }
  };
}
window.closeForm=function(){$("formModal").classList.remove("open");};

function norm(d){
  var emp=(d&&d.empleados)?d.empleados:DEFAULT_EMP.slice();
  emp=emp.map(function(e){if(!e.nivel)e.nivel="LIMITADO";return e;});
  return{tallerImpresion:d?.tallerImpresion||{},ventas:d&&d.ventas?d.ventas:S.ventas||[],inventario:d&&d.inventario?d.inventario:{},compras:d&&d.compras?d.compras:S.compras||[],gastos:d&&d.gastos?d.gastos:S.gastos||[],comprasUSDT:d&&d.comprasUSDT?d.comprasUSDT:S.comprasUSDT||[],servicios:d&&d.servicios?d.servicios:[],servicioFichas:d&&d.servicioFichas||{},metaMensual:d&&d.metaMensual?d.metaMensual:0,tasaBCV:d&&d.tasaBCV?d.tasaBCV:0,tasaBinance:d&&d.tasaBinance?d.tasaBinance:0,tasaEuro:d&&d.tasaEuro||0,tasasDetalle:d&&d.tasasDetalle||{},tasaLastSync:d&&d.tasaLastSync?d.tasaLastSync:null,empleados:emp,inicioPeriodo:d&&d.inicioPeriodo?d.inicioPeriodo:null,saldoInicial:d&&d.saldoInicial?parseFloat(d.saldoInicial)||0:0,productos:d&&d.productos?d.productos:SEED_PROD.map(function(p){return Object.assign({},p);}),facturaCounter:d&&d.facturaCounter?d.facturaCounter:1,fondoReset:!!(d&&d.fondoReset)};
}
var coleccionesRecibidas={};
var estudioBaseMeta={};
function normSorted(d){var r=norm(d);Object.keys(coleccionesRecibidas).forEach(function(k){r[k]=S[k];});var prev=S;S=r;sortProductos();S=prev;return r;}
async function sync(){
  try {
    sortProductos();
    var metadata = {
      inventario: S.inventario || {},
      servicios: S.servicios || [],
      servicioFichas: S.servicioFichas || {},
      metaMensual: S.metaMensual||0,
      tasaBCV: S.tasaBCV || 0,
      tasaBinance: S.tasaBinance || 0,
      tasaLastSync: S.tasaLastSync || null,
      empleados: S.empleados || DEFAULT_EMP,
      inicioPeriodo: S.inicioPeriodo || null,
      saldoInicial: S.saldoInicial || 0,
      productos: S.productos || [],
      fondoReset: !!S.fondoReset
    };
    
    var cambios=Object.keys(metadata).filter(function(k){return JSON.stringify(metadata[k])!==estudioBaseMeta[k];});
    if(cambios.length){
      var base=Object.assign({},estudioBaseMeta);
      var copia=JSON.parse(JSON.stringify(metadata));
      await db.runTransaction(async function(tx){
        var actual=(await tx.get(DOC)).data()||{};
        for(var campo of cambios){
          var remoto=JSON.stringify(actual[campo]);
          if(remoto!==undefined && base[campo]!==undefined && remoto!==base[campo] && remoto!==JSON.stringify(copia[campo]))
            throw Error("Este dato cambió en otra pestaña. Revisa el valor y repite el cambio.");
        }
        tx.set(DOC,copia,{mergeFields:cambios});
      });
    }
    render();
  } catch (error) {
    console.error("Error guardando los datos locales:", error);
    alert("Hubo un error al guardar en la base de datos:\n" + error.message);
  }
}
/* Numero de factura correlativo (4 digitos), compartido para todas las ventas
   que no vengan ya con un numero de Presupuesto/Nota de Entrega propio. */
function fmtFactura(num){return String(num).padStart(4,"0");}
/* Numeros ya usados por facturas/ventas y notas de entrega (ventas + historial guardado), para no repetir nunca. */
function numerosUsados(excluirDocId){
  var set={};
  function add(x){var k=parseInt(String(x||"").replace(/\D/g,""),10);if(k>0)set[k]=true;}
  (S.ventas||[]).forEach(function(v){add(v.numeroFactura);if(v.origenDocumento&&v.origenDocumento.tipo==="entrega")add(v.origenDocumento.numero);});
  try{for(var i=0;i<EstudioDatos.storage.length;i++){var k=EstudioDatos.storage.key(i);if(k&&k.indexOf("gp_doc_")===0&&k.slice(3)!==excluirDocId){var d=JSON.parse(EstudioDatos.storage.getItem(k));if(d&&d.type==="entrega")add(d.number);}}}catch(e){}
  return set;
}
function siguienteFactura(excluirDocId){
  var u=numerosUsados(excluirDocId),mx=0;
  Object.keys(u).forEach(function(k){if(+k>mx)mx=+k;});
  return Math.max(1,S.facturaCounter||1,mx+1);
}
var ventasServidorListas=false;
async function prepararSerie(){
  if(ventasServidorListas)return;
  var snap=await db.collection("ventas").get({source:"server"});
  S.ventas=snap.docs.map(function(doc){return doc.data();});
  coleccionesRecibidas.ventas=true;
  ventasServidorListas=true;
}
function referenciaOrigen(docId){return db.collection("sistema").doc("documento_"+docId);}
function numeroPositivo(valor){var num=Number(valor);return Number.isSafeInteger(num)&&num>0?num:0;}
async function avanzarSerieHasta(minimo){
  await prepararSerie();
  var proximo=await db.runTransaction(async function(tx){
    var remoto=(await tx.get(DOC)).data()||{};
    var num=Math.max(siguienteFactura(),numeroPositivo(remoto.facturaCounter),numeroPositivo(minimo));
    tx.set(DOC,{facturaCounter:num},{merge:true});
    return num;
  });
  S.facturaCounter=Math.max(S.facturaCounter||0,proximo);
  return proximo;
}
async function emitirDocumento(venta,opciones){
  opciones=opciones||{};
  await prepararSerie();
  var docId=opciones.docId;
  var origenRef=docId?referenciaOrigen(docId):null;
  var resultado=await db.runTransaction(async function(tx){
    var meta=(await tx.get(DOC)).data()||{};
    var origen=origenRef?(await tx.get(origenRef)).data()||{}:{};
    var serie=Math.max(numeroPositivo(meta.facturaCounter),siguienteFactura(docId));
    var entrega=!venta||(venta.origenDocumento&&venta.origenDocumento.tipo==="entrega");
    var historico=entrega&&numeroPositivo(opciones.numeroHistorico);
    var numero=numeroPositivo(origen.numeroFactura)||historico||Math.max(serie,entrega?numeroPositivo(opciones.numeroSolicitado):0);
    var numeroTexto=fmtFactura(numero);
    if(origen.ventaId){
      if(!venta)return {numero:numeroTexto,siguiente:serie};
      var previa=(await tx.get(db.collection("ventas").doc(String(origen.ventaId)))).data();
      if(!previa)throw new Error("La venta asociada fue eliminada. Revisa el historial.");
      return {venta:previa,numero:previa.numeroFactura,siguiente:serie};
    }
    var newV;
    var numeroRef=db.collection("sistema").doc("factura_"+numeroTexto);
    var titular=(await tx.get(numeroRef)).data();
    if(titular&&(!docId||titular.docId!==docId))throw new Error("El correlativo "+numeroTexto+" ya pertenece a otro documento. Revisa el historial.");
    if(historico&&!origen.numeroFactura&&(S.ventas||[]).some(function(v){
      return numeroPositivo(v.numeroFactura)===numero||v.origenDocumento&&v.origenDocumento.tipo==="entrega"&&numeroPositivo(v.origenDocumento.numero)===numero;
    }))throw new Error("La nota historica "+numeroTexto+" coincide con una venta. Abrela desde el historial de ventas.");
    var stockModificado=false;
    var inventario=meta.inventario||{};
    if(venta){
      var ventaId=venta.id;
      var ventaRef=db.collection("ventas").doc(String(ventaId));
      var existente=(await tx.get(ventaRef)).data();
      if(opciones.numerarExistente){
        if(!existente)throw new Error("No se encontro la venta original.");
        if(existente.numeroFactura||existente.origenDocumento&&existente.origenDocumento.numero)
          return {venta:existente,siguiente:serie};
        newV=Object.assign({},existente,{numeroFactura:numeroTexto});
      }else{
        while(existente){
          ventaId=Number(ventaId)+1;
          ventaRef=db.collection("ventas").doc(String(ventaId));
          existente=(await tx.get(ventaRef)).data();
        }
        newV=Object.assign({},venta,{id:ventaId,numeroFactura:numeroTexto});
        if(venta.requiereTaller!==false)newV.produccion=nuevoPedidoProduccion();
        if(newV.ordenCompra==null)newV.ordenCompra="OC-"+numeroTexto;
        if(newV.origenDocumento&&entrega)newV.origenDocumento=Object.assign({},newV.origenDocumento,{numero:numeroTexto});
        (newV.items||[]).forEach(function(item){
          var material=inventario[item.mat_key];
          if(typeof estudioCostoEmitido==="function")estudioCostoEmitido(item,material);
          if(item.tinta){
            const ink=inventario[item.tinta.clave], ml=item.tinta.ml;
            if(!ink||ink.unidad!=="ml"||!Number.isFinite(ml)||ml<=0||ink.stock<ml)throw Error("Tinta insuficiente o material de tinta inválido. Revisa las existencias en ml.");
            ink.stock=Math.round((ink.stock-ml)*1000)/1000;
            item.costoMaterialEmitido=n(item.costoMaterialEmitido)+ml*n(ink.costoUnitario);stockModificado=true;
          }
          if(item.mat_key&&material){material.stock=n(material.stock)-n(item.c);stockModificado=true;}
        });
      }
    }
    var siguiente=Math.max(serie,numero+1);
    var cambios={facturaCounter:siguiente};
    if(stockModificado)cambios.inventario=inventario;
    tx.set(DOC,cambios,{mergeFields:Object.keys(cambios)});
    tx.set(numeroRef,{docId:docId||null,ventaId:newV?newV.id:null},{merge:true});
    if(origenRef)tx.set(origenRef,Object.assign({numeroFactura:numeroTexto},newV?{ventaId:newV.id}:{}),{merge:true});
    if(newV)tx.set(ventaRef,newV);
    return {venta:newV,numero:numeroTexto,siguiente:siguiente};
  });
  S.facturaCounter=Math.max(S.facturaCounter||0,resultado.siguiente);
  if(resultado.venta&&!S.ventas.some(function(v){return v.id===resultado.venta.id;}))S.ventas.push(resultado.venta);
  return resultado;
}
async function reservarEntrega(docId,numeroSolicitado,numeroHistorico){
  if(!docId)throw new Error("Falta el identificador de la nota.");
  return (await emitirDocumento(null,{docId:docId,numeroSolicitado:numeroSolicitado,numeroHistorico:numeroHistorico})).numero;
}
async function commitVentaNumerada(venta,opciones){
  return (await emitirDocumento(venta,opciones)).venta;
}
var _softPend=false;
function _typing(){var a=document.activeElement;return !!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&$("app").contains(a));}
function softRender(){if(_typing()){_softPend=true;return;}render();}
document.addEventListener("focusout",function(){if(_softPend)setTimeout(function(){if(!_typing()){_softPend=false;render();}},300);});
var dataLoaded=false;
DOC.onSnapshot(
  function(doc){if(doc.exists){S=normSorted(doc.data()); estudioBaseMeta={}; Object.keys(S).forEach(function(k){estudioBaseMeta[k]=JSON.stringify(S[k]);}); softRender();}else{S=norm(null);} dataLoaded=true; },
  function(error) {
    console.error("Error leyendo de el estudio local:", error);
    alert("Hubo un error al leer de la base de datos:\n" + error.message);
  }
);
db.collection("ventas").onSnapshot(function(snap){
  if(!snap.metadata.fromCache)ventasServidorListas=true;
  var arr=[]; snap.forEach(function(d){arr.push(d.data());}); coleccionesRecibidas.ventas=true; S.ventas=arr; softRender();
});
db.collection("compras").onSnapshot(function(snap){
  var arr=[]; snap.forEach(function(d){arr.push(d.data());}); coleccionesRecibidas.compras=true; S.compras=arr; softRender();
});
db.collection("gastos").onSnapshot(function(snap){
  var arr=[]; snap.forEach(function(d){arr.push(d.data());}); coleccionesRecibidas.gastos=true; S.gastos=arr; softRender();
});
db.collection("comprasUSDT").onSnapshot(function(snap){
  var arr=[]; snap.forEach(function(d){arr.push(d.data());}); coleccionesRecibidas.comprasUSDT=true; S.comprasUSDT=arr; softRender();
});

// ===== COSTO PROMEDIO / GANANCIA REAL =====
function avgCost(matKey){
  if(!matKey)return 0;
  var hist=(S.compras||[]).filter(function(c){return c.m===matKey;});
  var qty=hist.reduce(function(a,c){return a+n(c.c);},0);
  var cost=hist.reduce(function(a,c){return a+n(c.costo);},0);
  return qty>0?cost/qty:0;
}
function itemCost(item){
  if(!item.mat_key||item.mat_key.trim()==="")return 0;
  return avgCost(item.mat_key)*n(item.c);
}
function ventaCOGS(v){return (v.items||[]).reduce(function(a,it){return a+itemCost(it);},0);}

// ===== PERMISOS =====
var VIEWS_ADMIN=["inicio","ventas","historial","cobrar","meses","inventario","compras","gastos","cuadre","reportes","catalogo","usdt","empleados","vendedores","cotizaciones","more"];
var VIEWS_LIMITADO=["ventas","historial","inventario","produccion","more"];
function isFullAccess(){return user.rol==="MAESTRO"||user.rol==="COMPLETO";}
function canAccess(v){return isFullAccess()?true:VIEWS_LIMITADO.indexOf(v)>-1;}

window.go=function(v){
  if(!unlocked)return;
  if(!canAccess(v))v="ventas";
  view=v;
  buildNav();
  render();
};


window.logout=function(){ verPerfilEstudio(); };
function verPerfilEstudio(){
  var employees=S.empleados||[];
  var app=$("app");
  var fragment=document.createDocumentFragment();
  var section=document.createElement("div");section.className="c";fragment.append(section);
  var title=document.createElement("h2");title.textContent="Probar un perfil";section.append(title);
  var note=document.createElement("p");note.textContent="En esta edición de revisión puedes simular las vistas del equipo en este dispositivo.";section.append(note);
  [{nombre:"Estudio",rol:"MAESTRO"}].concat(employees.map(e=>({nombre:e.nombre,rol:e.nivel}))).forEach(e=>{
    var button=document.createElement("button");button.type="button";button.className="btn bs";button.textContent=e.nombre;
    button.onclick=function(){user=e;$("ubadge").textContent=e.nombre;go(e.rol==="LIMITADO"?"ventas":"inicio");};section.append(button);
  });
  app.replaceChildren(fragment);
}
function buildNav(){
  var nav=$("nav");
  var items;
  if(isFullAccess()){
    items=[{v:"inicio",ic:"&#9672;",t:"Inicio"},{v:"ventas",ic:"&#9889;",t:"Vender"},{v:"gastos",ic:"&#128184;",t:"Gastos"},{v:"cobrar",ic:"&#9899;",t:"Cobrar"},{v:"more",ic:"&#8801;",t:"Mas"}];
  }else{
    items=[{v:"ventas",ic:"&#9889;",t:"Vender"},{v:"inventario",ic:"&#9635;",t:"Stock"},{v:"historial",ic:"&#9898;",t:"Mis ventas"},{v:"more",ic:"&#8801;",t:"Mas"}];
  }
  nav.innerHTML=items.map(function(it){return '<button class="nb'+(view===it.v?' on':'')+'" id="n-'+it.v+'" onclick="go(\''+it.v+'\')"><span class="ic">'+it.ic+'</span>'+it.t+'</button>';}).join("");
}

window.render=function(){
  var app=$("app");
  
  if(!unlocked){app.textContent="Abriendo el estudio…";return;}
  document.querySelectorAll(".nb").forEach(function(b){b.classList.toggle("on",b.id==="n-"+view);});
  var views={inicio:rInicio,ventas:rVentas,historial:rHistorial,cobrar:rCobrar,meses:rMeses,inventario:rInventario,compras:rCompras,gastos:rGastos,cuadre:rCuadre,reportes:rReportes,catalogo:rCatalogo,usdt:rUSDT,empleados:rEmpleados,vendedores:rVendedores,cotizaciones:rCotizaciones,clientes:rClientes,produccion:rProduccion,more:rMore};
  (views[canAccess(view)?view:"ventas"]||rMore)(app);
};

// ===== ESTADISTICAS MENSUALES (con ganancia real) =====
// El saldo abonado es el total de control. Las diferencias sin fecha de las
// ventas antiguas se imputan a la venta; las entradas fechadas se conservan.
function cobrosVenta(v){
  var restante=Math.max(0,n(v.abono));
  var pagos=[];
  (Array.isArray(v.historialAbonos)?v.historialAbonos:[]).forEach(function(h){
    if(!h || restante<=0)return;
    var monto=Math.min(restante,Math.max(0,n(h.monto)));
    if(monto>0){
      pagos.push({fecha:h.fecha||v.fecha||"",monto:monto});
      restante-=monto;
    }
  });
  if(restante>0.0000001)pagos.unshift({fecha:v.fecha||"",monto:restante});
  return pagos.sort(function(a,b){return String(a.fecha).localeCompare(String(b.fecha));});
}
function resumenVacio(){
  return {facturado:0,cobrado:0,cogs:0,costoFacturado:0,gastos:0,pagosProveedor:0,deuda:0,tickets:0,gananciaReal:0,gananciaBruta:0};
}
function resumenPorFecha(ventas,gastos,clave){
  var grupos=Object.create(null);
  function grupo(fecha){
    var k=clave(String(fecha||""));
    if(!k)return null;
    if(!grupos[k])grupos[k]=resumenVacio();
    return grupos[k];
  }
  ventas.forEach(function(v){
    var costo=ventaCOGS(v),total=n(v.total);
    var venta=grupo(v.fecha);
    if(venta){
      venta.facturado+=total;venta.tickets++;venta.deuda+=sDebt(v);venta.costoFacturado+=costo;
    }
    var baseRestante=Math.max(0,total);
    cobrosVenta(v).forEach(function(p){
      var base=Math.min(baseRestante,p.monto);
      baseRestante-=base;
      var cobro=grupo(p.fecha);
      if(cobro){
        cobro.cobrado+=p.monto;
        if(total>0)cobro.cogs+=costo*base/total;
      }
    });
  });
  gastos.forEach(function(g){
    var salida=grupo(g.fecha);
    if(!salida)return;
    salida.gastos+=n(g.monto);
    if(g.origen==="compra")salida.pagosProveedor+=n(g.monto);
  });
  Object.values(grupos).forEach(function(r){
    r.gananciaBruta=r.facturado-r.costoFacturado;
    r.gananciaReal=r.cobrado-r.cogs-(r.gastos-r.pagosProveedor);
  });
  return grupos;
}
function mesMovimiento(fecha){return /^\d{4}-\d{2}/.test(fecha)?fecha.slice(0,7):"SIN FECHA";}
function mStats(){
  var meses=resumenPorFecha(S.ventas||[],S.gastos||[],mesMovimiento);
  return Object.entries(meses).sort(function(a,b){return b[0].localeCompare(a[0]);});
}
function periodStart(){return S.inicioPeriodo||(today().slice(0,7)+"-01");}
function periodStats(){
  var inicio=periodStart();
  var r=resumenPorFecha(S.ventas||[],S.gastos||[],function(fecha){return fecha>=inicio?"periodo":null;}).periodo||resumenVacio();
  r.inicio=inicio;
  return r;
}
window.nuevoPeriodo=async function(){
  if(confirm("Esto NO borra ninguna venta, gasto ni deuda. Solo hace que el resumen de Inicio empiece a contar desde hoy. Todo tu historial sigue disponible en 'Detalle por Mes'. Continuar?")){
    S.inicioPeriodo=today();S.saldoInicial=0;await sync();toast("Periodo reiniciado desde hoy","#22c55e");go("inicio");
  }
};

function rInicio(app){
  var cs=cajaStats(),rows=mStats(),mes=today().slice(0,7);
  var m=(rows.find(function(e){return e[0]===mes;})||[mes,{cobrado:0,gastos:0,gananciaReal:0}])[1];
  var meDeben=(S.ventas||[]).reduce(function(a,v){return a+sDebt(v);},0);
  var debo=(S.compras||[]).reduce(function(a,c){return a+compraDebt(c);},0);
  var fechaHoy=today(),dia={ventas:0,cobros:0,gastos:0};
  (S.ventas||[]).forEach(function(v){
    if(v.fecha===fechaHoy)dia.ventas+=n(v.total);
    cobrosVenta(v).forEach(function(p){if(p.fecha===fechaHoy)dia.cobros+=p.monto;});
  });
  (S.gastos||[]).forEach(function(g){if(g.fecha===fechaHoy)dia.gastos+=n(g.monto);});
  var gan=m.gananciaReal;
  app.innerHTML=
    '<div class="fa sec"><div><div class="ps">Hola, '+safe(user.nombre)+'</div><div class="pt">Inicio</div></div>'+(S.tasaBCV>0?'<div class="mo" style="text-align:right">BCV<br><b>Bs. '+S.tasaBCV.toFixed(2)+'</b></div>':'')+'</div>'+
    '<div class="g2 fa" style="margin-bottom:14px"><button class="btn bo" onclick="go(\'ventas\')">Nueva venta</button><button class="btn bs" onclick="nuevoGasto()">Registrar gasto</button></div>'+
    '<div class="c fa"><div class="ps">Hoy · '+today().split("-").reverse().join("/")+'</div><div class="daily-summary">'+
    [['Vendido',dia.ventas],['Cobrado',dia.cobros],['Gastos',dia.gastos]].map(function(d){return '<div><span>'+d[0]+'</span><strong>$'+money(d[1])+'</strong></div>';}).join("")+'</div></div>'+
    cajaCardHTML(cs,"fa1")+
    '<div class="c fa fa1"><div class="ps">Este mes</div><div class="g2" style="gap:10px;margin-top:10px">'+
      '<div class="tile"><div class="tlbl" style="color:var(--g)">COBRADO</div><div class="bns" style="color:var(--g)">$'+money(m.cobrado)+'</div></div>'+
      '<div class="tile"><div class="tlbl" style="color:#f87171">GASTOS</div><div class="bns" style="color:#f87171">$'+money(m.gastos)+'</div></div></div>'+
      '<div class="profitline" style="margin-top:12px"><span class="mo">Ganancia real del mes</span><span style="font-weight:800;color:'+(gan>=0?"var(--g)":"#f87171")+'">'+(gan<0?"-":"")+'$'+money(Math.abs(gan))+'</span></div>'+
      '<div class="mo">Cobrado - costo de materiales - gastos operativos</div></div>'+
    '<div class="g2 fa fa2" style="margin-bottom:14px">'+
      '<div class="c" style="cursor:pointer;margin:0" onclick="go(\'cobrar\')"><div class="ps">Te deben</div><div class="bns" style="color:var(--y);margin-top:6px">$'+money(meDeben)+'</div></div>'+
      '<div class="c" style="cursor:pointer;margin:0" onclick="go(\'gastos\')"><div class="ps">Debes a proveedores</div><div class="bns" style="color:#fb923c;margin-top:6px">$'+money(debo)+'</div></div></div>'+
    '<div class="c fa fa1"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><div class="ps">Tasas del dia</div>'+(S.tasaLastSync?'<div class="mo">'+new Date(S.tasaLastSync).toLocaleString("es-VE",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+'</div>':'')+'</div>'+
      '<div class="g2" style="gap:10px"><div class="tile"><div class="tlbl">BCV</div><div class="bns">'+(S.tasaBCV>0?'Bs.'+S.tasaBCV.toFixed(2):'---')+'</div></div>'+
      '<div class="tile"><div class="tlbl">Binance</div><div class="bns">'+(S.tasaBinance>0?'Bs.'+S.tasaBinance.toFixed(2):'---')+'</div></div></div>'+
      (isFullAccess()?'<button class="btn bs bsm" style="margin-top:12px" onclick="syncRates()">&#128260; Actualizar tasas</button>':'')+'</div>';
}

function rMeses(app){
  var rows=mStats();
  if(rows.length&&!rows.some(function(row){return row[0]===selMonth;}))selMonth=rows[0][0];
  var cur=rows.find(function(e){return e[0]===selMonth;});
  var d=cur?cur[1]:{facturado:0,cobrado:0,cogs:0,gastos:0,deuda:0,tickets:0,gananciaReal:0,gananciaBruta:0};
  var opts=rows.map(function(e){return '<option value="'+e[0]+'"'+(e[0]===selMonth?" selected":"")+'>'+e[0]+'</option>';}).join("");

  // detalle de ventas de ese mes
  var ventasMes=(S.ventas||[]).filter(function(v){return mesMovimiento(v.fecha)===selMonth;});
  var gastosMes=(S.gastos||[]).filter(function(g){return mesMovimiento(g.fecha)===selMonth;});

  var vH=ventasMes.slice().reverse().slice(0,25).map(function(v){var cogs=ventaCOGS(v);var gan=n(v.total)-cogs;return '<div class="ci"><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">'+safe(v.cliente)+'</div><div class="mo">'+v.fecha+' - '+(isPaid(v)?"Pagado":"Debe $"+money(sDebt(v)))+'</div></div><div style="text-align:right"><div style="font-family:JetBrains Mono;font-weight:800">$'+money(v.total)+'</div><div class="mo" style="color:'+(gan>=0?"var(--g)":"#f87171")+'">margen bruto $'+money(gan)+'</div></div></div>';}).join("");

  var gH=gastosMes.length?gastosMes.slice().reverse().map(function(g){return '<div class="ci"><div><div style="font-weight:800;font-size:13px;text-transform:uppercase">'+safe(g.desc||g.cat)+'</div><div class="mo">'+(g.cat||"OTROS")+' - '+g.fecha+'</div></div><div style="font-family:JetBrains Mono;font-weight:800;color:#f87171">-$'+money(g.monto)+'</div></div>';}).join(""):'<div class="empty">Sin gastos este mes</div>';

  app.innerHTML='<div class="sec fa"><div><div class="ps">Detalle financiero</div><div class="pt">Por mes</div></div></div>'+
    '<select class="inp fa" onchange="selMonth=this.value;render()">'+opts+'</select>'+
    '<div class="c cp fa fa1"><div class="ps" style="color:rgba(155,95,192,.95)">Resultado sobre cobros</div>'+
    '<div class="bn" style="margin:8px 0 4px;color:'+(d.gananciaReal>=0?"#fff":"#f87171")+'">$'+money(d.gananciaReal)+'</div>'+
    '<div class="dv"></div>'+
    '<div class="profitline"><span>Facturado ('+d.tickets+' ventas)</span><span style="font-weight:800">$'+money(d.facturado)+'</span></div>'+
    '<div class="profitline"><span>Cobrado</span><span style="font-weight:800;color:var(--g)">$'+money(d.cobrado)+'</span></div>'+
    '<div class="profitline"><span>Saldo actual de las ventas del mes</span><span style="font-weight:800;color:var(--y)">$'+money(d.deuda)+'</span></div>'+
    '<div class="profitline"><span>Costo de materiales de lo cobrado</span><span style="font-weight:800;color:var(--y)">-$'+money(d.cogs)+'</span></div>'+
    '<div class="profitline"><span>Gastos operativos</span><span style="font-weight:800;color:#f87171">-$'+money(d.gastos-(d.pagosProveedor||0))+'</span></div>'+
    '<div class="profitline"><span>Movimiento neto de caja del mes</span><span style="font-weight:800;color:'+(d.cobrado-d.gastos>=0?"var(--g)":"#f87171")+'">$'+money(d.cobrado-d.gastos)+'</span></div>'+
    '<div class="profitline"><span>Ganancia bruta (sobre facturado)</span><span style="font-weight:800">$'+money(d.gananciaBruta)+'</span></div>'+
    (d.pagosProveedor?'<div class="dv"></div><div class="profitline"><span>Pagado a proveedores</span><span style="font-weight:800;color:#a78bfa">-$'+money(d.pagosProveedor)+'</span></div><div class="mo" style="margin-top:-4px">Ya incluido en el costo de materiales al vender - no resta dos veces la ganancia.</div>':'')+
    '</div>'+
    '<div class="c fa fa2"><div class="ps" style="margin-bottom:10px">Ventas del mes</div>'+(vH||'<div class="empty">Sin ventas</div>')+'</div>'+
    '<div class="c fa fa3"><div class="ps" style="margin-bottom:10px">Gastos del mes</div>'+gH+'</div>';
}

function rVendedores(app){
  var vendors=user.nombre==="ADMIN"?["ADMIN"]:["ADMIN",user.nombre];
  (S.empleados||[]).forEach(function(e){if(vendors.indexOf(e.nombre)===-1)vendors.push(e.nombre);});
  (S.ventas||[]).forEach(function(v){if(v.vendedor&&vendors.indexOf(v.vendedor)===-1)vendors.push(v.vendedor);});
  if(!isFullAccess())vendors=[user.nombre];
  if(!window._selVendedor||vendors.indexOf(window._selVendedor)===-1)window._selVendedor=user.nombre;
  // Incluir vendedores con cobros de facturas emitidas en meses anteriores.
  var ventasPorVendedor=Object.create(null),resumenes=Object.create(null),monthSet=new Set();
  (S.ventas||[]).forEach(function(v){
    var vendedor=v.vendedor||"ADMIN";
    if(!ventasPorVendedor[vendedor])ventasPorVendedor[vendedor]=[];
    ventasPorVendedor[vendedor].push(v);
  });
  vendors.forEach(function(vendedor){
    resumenes[vendedor]=resumenPorFecha(ventasPorVendedor[vendedor]||[],[],mesMovimiento);
    Object.keys(resumenes[vendedor]).forEach(function(mes){monthSet.add(mes);});
  });
  var months=Array.from(monthSet).sort().reverse();
  if(!months.length)months=[today().slice(0,7)];
  if(!window._selVendMes||months.indexOf(window._selVendMes)===-1)window._selVendMes=months[0];
  var sv=window._selVendedor,sm=window._selVendMes;
  var ventas=(ventasPorVendedor[sv]||[]).filter(function(v){return mesMovimiento(v.fecha)===sm;});
  var resumen=(resumenes[sv]||{})[sm]||resumenVacio();
  var facturado=resumen.facturado,cobrado=resumen.cobrado,deuda=resumen.deuda,ganancia=cobrado-resumen.cogs;
  var ticket=ventas.length?facturado/ventas.length:0;
  var compData=Object.create(null);
  vendors.forEach(function(vendedor){
    var r=resumenes[vendedor][sm];
    if(r)compData[vendedor]={facturado:r.facturado,cobrado:r.cobrado,ventas:r.tickets};
  });
  var vOpts=vendors.map(function(v){return '<option value="'+safe(v)+'"'+(v===sv?' selected':'')+'>'+safe(v)+'</option>';}).join("");
  var mOpts=months.map(function(m){return '<option value="'+m+'"'+(m===sm?' selected':'')+'>'+m+'</option>';}).join("");
  var vH=ventas.slice().reverse().map(function(v){return '<div class="ci"><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:14px">'+safe(v.cliente)+'</div><div class="mo">'+v.fecha+' - '+(v.metodoPago||"CONTADO")+'</div></div><div style="text-align:right"><div style="font-family:JetBrains Mono;font-weight:800">$'+money(v.total)+'</div><span class="pill '+(isPaid(v)?"pg":"pr")+'">'+( isPaid(v)?"PAGADO":"DEBE $"+money(sDebt(v)))+'</span></div></div>';}).join("");
  app.innerHTML='<div class="sec fa"><div><div class="ps">Rendimiento individual</div><div class="pt" style="color:#60a5fa">Vendedores</div></div></div>'+
    '<div class="g2 fa fa1" style="margin-bottom:14px"><div><label class="lbl">Vendedor</label><select class="inp" onchange="window._selVendedor=this.value;render()">'+vOpts+'</select></div><div><label class="lbl">Periodo</label><select class="inp" onchange="window._selVendMes=this.value;render()">'+mOpts+'</select></div></div>'+
    '<div class="c cp fa fa2"><div class="ps" style="color:rgba(155,95,192,.95)">'+safe(sv)+' \u2014 '+sm+'</div>'+
    '<div class="g2" style="margin-top:12px;gap:10px">'+
    '<div class="tile"><div class="tlbl">Facturado</div><div class="bns">$'+money(facturado)+'</div></div>'+
    '<div class="tile"><div class="tlbl">Cobrado</div><div class="bns" style="color:var(--g)">$'+money(cobrado)+'</div></div>'+
    '<div class="tile"><div class="tlbl">Ventas</div><div class="bns">'+ventas.length+'</div></div>'+
    '<div class="tile"><div class="tlbl">Ticket prom.</div><div class="bns">$'+money(ticket)+'</div></div>'+
    '<div class="tile cg"><div class="tlbl">Margen sobre cobros</div><div class="bns" style="color:'+(ganancia>=0?"var(--g)":"#f87171")+'">$'+money(ganancia)+'</div></div>'+
    '<div class="tile cr"><div class="tlbl">Saldo de estas ventas</div><div class="bns" style="color:#f87171">$'+money(deuda)+'</div></div>'+
    '</div></div>'+
    '<div class="c fa fa3"><div class="ps" style="margin-bottom:10px">Comparativo del mes</div><div class="ch2"><canvas id="vChart"></canvas></div></div>'+
    '<div class="c fa"><div class="ps" style="margin-bottom:10px">Ventas de '+safe(sv)+' ('+ventas.length+')</div>'+(vH||'<div class="empty">Sin ventas en este periodo</div>')+'</div>';
  setTimeout(function(){initVC(compData);},80);
}

