// Recupera el catálogo y las ventas históricas en la sesión de GhostPrint.
const normalizarNombre = texto => String(texto || "").trim().toUpperCase().replace(/\s+/g, " ").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function leerRespaldoVentas(datos) {
  if (!Array.isArray(datos.productos) || !Array.isArray(datos.servicios) || !Array.isArray(datos.ventas)) {
    throw Error("Elige un respaldo de GhostPrint con productos, servicios y ventas.");
  }
  const ids = new Set(), folios = new Set();
  for (const p of datos.productos) {
    if (!p || !p.id || !normalizarNombre(p.nombre) || !Number.isFinite(p.precio) || p.precio < 0) throw Error("Hay un producto sin identificador, nombre o precio válido.");
  }
  if (!datos.servicios.every(s => typeof s === "string" && normalizarNombre(s))) throw Error("Hay un servicio sin nombre.");
  for (const v of datos.ventas) {
    if (!v || !Number.isSafeInteger(v.id) || v.id <= 0 || !Array.isArray(v.items) || !Number.isFinite(v.total) || !v.fecha) throw Error("Hay una venta histórica incompleta.");
    if (ids.has(v.id)) throw Error("El respaldo repite un identificador de venta.");
    ids.add(v.id);
    if (v.numeroFactura != null && v.numeroFactura !== "") {
      if (!/^\d+$/.test(String(v.numeroFactura)) || !numeroPositivo(v.numeroFactura) || folios.has(Number(v.numeroFactura))) throw Error("Hay números de factura ambiguos en el respaldo.");
      folios.add(Number(v.numeroFactura));
    }
  }
  return datos;
}

function unirCatalogo(meta, respaldo, resultado) {
  const productos = (meta.productos || SEED_PROD).slice(), servicios = (meta.servicios || ["DISENO","IMPRESION","CORTE"]).slice();
  for (const p of respaldo.productos) {
    if (productos.some(actual => normalizarNombre(actual.nombre) === normalizarNombre(p.nombre))) continue;
    const mismoId = productos.find(actual => String(actual.id) === String(p.id));
    let id = p.id;
    if (mismoId) {
      const semilla = SEED_PROD.find(original => original.id === p.id && normalizarNombre(original.nombre) === normalizarNombre(mismoId.nombre));
      id = "recuperado-" + p.id;
      if (!semilla || productos.some(actual => String(actual.id) === id)) {
        resultado.revisar.push("Producto con identificador compartido: " + p.nombre);
        continue;
      }
    }
    productos.push({id:id, nombre:p.nombre, precio:p.precio});
    resultado.productos++;
  }
  const nombres = new Set(servicios.map(normalizarNombre));
  for (const s of respaldo.servicios) {
    const nombre = normalizarNombre(s);
    if (!nombres.has(nombre)) { servicios.push(s); nombres.add(nombre); resultado.servicios++; }
  }
  return {productos, servicios};
}

async function combinarRespaldo(datos) {
  if (!unlocked || !fbUser || user.rol !== "MAESTRO") throw Error("Entra con el acceso de administrador.");
  const respaldo = leerRespaldoVentas(datos);
  const ventas = db.collection("ventas");
  const lista = await ventas.get({source:"server"});
  const numeros = new Set();
  lista.forEach(doc => {
    const v = doc.data();
    if (numeroPositivo(v.numeroFactura)) numeros.add(Number(v.numeroFactura));
    if (v.origenDocumento && v.origenDocumento.tipo === "entrega" && numeroPositivo(v.origenDocumento.numero)) numeros.add(Number(v.origenDocumento.numero));
  });
  return db.runTransaction(async tx => {
    const principal = await tx.get(DOC);
    if (!principal.exists) throw Error("No se encontró la configuración actual del negocio.");
    const meta = principal.data();
    const resultado = {productos:0, servicios:0, ventas:0, existentes:0, revisar:[]};
    const catalogo = unirCatalogo(meta, respaldo, resultado);
    const pendientes = [];
    let siguiente = Math.max(numeroPositivo(meta.facturaCounter), numeroPositivo(respaldo.facturaCounter), 126);
    numeros.forEach(n => {siguiente=Math.max(siguiente,n+1);});
    for (const v of respaldo.ventas) {
      const ref = ventas.doc(String(v.id)), actual = await tx.get(ref);
      if (actual.exists) {
        const previa = actual.data();
        if (previa.fecha !== v.fecha && normalizarNombre(previa.cliente) !== normalizarNombre(v.cliente)) resultado.revisar.push("Venta con identificador compartido: " + v.id);
        else resultado.existentes++;
        continue;
      }
      const numero = numeroPositivo(v.numeroFactura);
      let reserva = null;
      if (numero) {
        reserva = db.collection("sistema").doc("factura_" + fmtFactura(numero));
        const ocupado = await tx.get(reserva);
        if (ocupado.exists || numeros.has(numero)) {
          resultado.revisar.push("Factura ya usada o reservada: " + fmtFactura(numero));
          continue;
        }
        siguiente = Math.max(siguiente, numero + 1);
      }
      pendientes.push({ref, venta:v, reserva});
    }
    // Todas las lecturas terminan antes de escribir. Una venta histórica ya tuvo su movimiento de stock.
    const cambios = {};
    if (resultado.productos) cambios.productos = catalogo.productos;
    if (resultado.servicios) cambios.servicios = catalogo.servicios;
    if (siguiente > numeroPositivo(meta.facturaCounter)) cambios.facturaCounter = siguiente;
    if (Object.keys(cambios).length) tx.set(DOC,cambios,{mergeFields:Object.keys(cambios)});
    for (const p of pendientes) {
      tx.set(p.ref,p.venta);
      if (p.reserva) tx.set(p.reserva,{docId:null,ventaId:p.venta.id});
    }
    resultado.ventas = pendientes.length;
    return resultado;
  });
}

window.abrirRecuperacion=function(){
  if(!unlocked || user.rol!=="MAESTRO")return;
  const body=$("formBody");
  body.innerHTML='<div style="padding:22px"><div class="pt">Recuperar catálogo y ventas</div><p>Selecciona el respaldo del 7 de diciembre. Se conservarán los precios, saldos y ventas que ya estén en Firebase.</p><label class="lbl" for="archivoRecuperar">Respaldo de GhostPrint (.json)</label><input class="inp" id="archivoRecuperar" type="file" accept=".json,application/json"><p id="estadoRecuperar" role="status"></p><button class="btn bp" id="aplicarRecuperacion" disabled>Agregar faltantes a Firebase</button><button class="btn bs" id="terminarRecuperacion" style="margin-top:10px">Cerrar</button></div>';
  $("formModal").classList.add("open");
  const archivo=$("archivoRecuperar"),boton=$("aplicarRecuperacion"),fin=$("terminarRecuperacion"),estado=$("estadoRecuperar");
  let datos=null;
  fin.onclick=closeForm;
  archivo.onchange=async()=>{
    boton.disabled=true; datos=null;
    const elegido=archivo.files[0];
    if(!elegido)return;
    try{
      const candidato=leerRespaldoVentas(JSON.parse(await elegido.text()));
      if(archivo.files[0]!==elegido)return;
      datos=candidato;
      estado.textContent=datos.productos.length+" productos, "+datos.servicios.length+" servicios y "+datos.ventas.length+" ventas en el archivo.";
      boton.disabled=false;
    }catch(error){estado.textContent=error.message;}
  };
  boton.onclick=async()=>{
    if(!datos || boton.disabled)return;
    boton.disabled=true;archivo.disabled=true;fin.disabled=true;estado.textContent="Comparando con Firebase…";
    try{
      const r=await combinarRespaldo(datos);
      estado.style.whiteSpace="pre-line";
      estado.textContent="Recuperación terminada. Productos agregados: "+r.productos+". Servicios: "+r.servicios+". Ventas agregadas: "+r.ventas+". Ventas que ya existían: "+r.existentes+"."+(r.revisar.length?"\nPara revisar:\n"+r.revisar.join("\n"):"");
      fin.textContent="Ir a Vender";fin.onclick=()=>{closeForm();go("ventas");};
    }catch(error){estado.textContent="No se confirmó la recuperación. Puedes reintentar. "+error.message;archivo.disabled=false;boton.disabled=false;}
    finally{fin.disabled=false;}
  };
};

function aplicarCambiosLista(campo, anterior, local, remota) {
  const clave = v => campo === "productos" ? String(v.id) : normalizarNombre(v);
  const valor = v => campo === "productos" ? JSON.stringify([v.nombre,v.precio]) : String(v);
  const mapa = lista => new Map(lista.map(v => [clave(v),v]));
  const antes = mapa(anterior), despues = mapa(local), final = mapa(remota);
  for (const k of new Set([...antes.keys(), ...despues.keys()])) {
    const a = antes.get(k), b = despues.get(k), c = final.get(k);
    if (a === b || (a && b && valor(a) === valor(b))) continue;
    if (b && c && valor(b) === valor(c)) continue;
    if (!b && !c) continue;
    if ((a && !c) || (!a && c) || (a && c && valor(a) !== valor(c))) throw Error("Este registro cambió en otro equipo. Revisa el catálogo y repite la edición.");
    if (b) final.set(k, c && campo === "productos" ? Object.assign({},c,b) : b);
    else final.delete(k);
  }
  return Array.from(final.values());
}

// Este módulo se ejecuta en la aplicación del negocio, después de su inicio de sesión habitual.
(function instalarRecuperacion(){
  const normalizarOriginal = normSorted;
  const campos = ["inventario","metaMensual","tasaBCV","tasaBinance","tasaLastSync","empleados","inicioPeriodo","saldoInicial","productos","servicios","fondoReset"];
  let base = null;
  function copiarEstado(estado) {
    const copia = {};
    for (const campo of campos) if (estado[campo] !== undefined) copia[campo] = JSON.parse(JSON.stringify(estado[campo]));
    return copia;
  }
  normSorted = function(datos) {
    const estado = normalizarOriginal(datos);
    base = copiarEstado(estado);
    return estado;
  };
  if (dataLoaded) base = copiarEstado(S);
  sync = async function(){
    try{
      if(!base)throw Error("Espera a que se carguen los datos del negocio.");
      const antes=base, actual=copiarEstado(S);
      const camposCambiados=campos.filter(k=>actual[k]!==undefined && JSON.stringify(actual[k])!==JSON.stringify(antes[k]));
      if(!camposCambiados.length){render();return;}
      await db.runTransaction(async tx=>{
        const doc=await tx.get(DOC);
        if(!doc.exists)throw Error("No se encontró la configuración del negocio.");
        const remoto=norm(doc.data()), cambios={};
        for(const campo of camposCambiados){
          if(campo==="productos" || campo==="servicios"){
            cambios[campo]=aplicarCambiosLista(campo,antes[campo]||[],actual[campo],remoto[campo]||[]);
          }else{
            if(JSON.stringify(remoto[campo])!==JSON.stringify(antes[campo]) && JSON.stringify(remoto[campo])!==JSON.stringify(actual[campo])){
              throw Error("Los datos cambiaron en otro equipo. Revisa la operación antes de repetirla.");
            }
            cambios[campo]=actual[campo];
          }
        }
        tx.set(DOC,cambios,{mergeFields:Object.keys(cambios)});
      });
      render();
    }catch(error){
      try{const doc=await DOC.get({source:"server"});if(doc.exists){S=normSorted(doc.data());softRender();}}catch(ignore){}
      alert(error.message);
      throw error;
    }
  };
  const menuOriginal=rMore;
  rMore=function(app){
    menuOriginal(app);
    if(!unlocked || user.rol!=="MAESTRO")return;
    const boton=document.createElement("button");
    boton.className="btn bp";boton.style.marginBottom="12px";
    boton.textContent="Recuperar catálogo y ventas";boton.onclick=abrirRecuperacion;
    const titulo=app.querySelector(".sec");
    if(titulo)titulo.after(boton);else app.prepend(boton);
  };
  if(unlocked && view==="more")render();
})();
