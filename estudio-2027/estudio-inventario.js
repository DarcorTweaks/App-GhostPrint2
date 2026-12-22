// Catálogo del taller. La clave original de material enlaza compras y consumos históricos.
(function () {
  "use strict";
  const tipos = {
    producto: { plural: "Productos por unidad", singular: "producto", prefijo: "PRO", ejemplo: "Sticker 10×10, taza sublimada…" },
    servicio: { plural: "Servicios", singular: "servicio", prefijo: "SER", ejemplo: "Diseño gráfico, instalación…" },
    material: { plural: "Materiales", singular: "material", prefijo: "MAT", ejemplo: "Vinil blanco, lona, tazas en blanco…" }
  };
  const monedas = new Intl.NumberFormat("es-VE", {style:"currency",currency:"USD",maximumFractionDigits:4});
  const unidades = ["ud", "m", "m²", "ml", "kg"];
  let tipoActivo = "producto";
  let busqueda = "";
  const normal = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[×✕]/g,"X").replace(/\s*X\s*(?=\d)/g,"X").trim();
  const rotulo = (codigo,nombre) => codigo ? codigo + " · " + nombre : nombre;
  function filas(meta) {
    const productos = (meta.productos || []).map(p => ({...p, tipo:"producto", clave:String(p.id)}));
    const servicios = (meta.servicios || []).map(nombre => ({...(meta.servicioFichas || {})[nombre], nombre, tipo:"servicio", clave:nombre}));
    const materiales = Object.entries(meta.inventario || {}).map(([clave,m])=>({...m, nombre:m.nombre || clave, tipo:"material", clave}));
    return [...productos,...servicios,...materiales];
  }
  function buscar(meta,tipo,clave) {
    return filas(meta).find(x => x.tipo === tipo && x.clave === clave);
  }
  function siguienteCodigo(tipo, disponibles, secuencias) {
    const prefijo = tipos[tipo].prefijo;
    let max = Number((secuencias || {})[tipo]) || 0;
    const re = new RegExp("^"+prefijo+"-(\\d+)$");
    for (const ficha of disponibles) {
      const m = re.exec(ficha.codigo || "");
      if (m) max = Math.max(max,Number(m[1]));
    }
    return prefijo+"-"+String(max+1).padStart(4,"0");
  }
  function numero(value,nombre,positivo=false) {
    const cantidad = Number(String(value ?? "").trim().replace(",","."));
    if (!Number.isFinite(cantidad) || cantidad < 0 || (positivo && cantidad <= 0)) throw Error("Revisa "+nombre+".");
    return cantidad;
  }
  function aplicar(meta,tipo,clave,form,idNuevo) {
    const todas=filas(meta);
    const original=clave==null ? null : buscar(meta,tipo,clave);
    if(clave!=null && !original) throw Error("Este artículo cambió. Abre su ficha de nuevo.");
    const nombre=String(form.nombre || "").trim().toUpperCase();
    if(!nombre || nombre.length>120) throw Error("Escribe un nombre de hasta 120 caracteres.");
    const otras=todas.filter(f=>f.tipo!==tipo || f.clave!==clave);
    if(otras.some(f=>f.tipo===tipo && normal(f.nombre)===normal(nombre))) throw Error("Ya existe ese nombre en esta categoría.");
    const codigo = original?.codigo || String(form.codigo||"").trim().toUpperCase() || siguienteCodigo(tipo,todas,meta.catalogoSecuencias);
    if(!/^[A-Z0-9][A-Z0-9._-]{0,31}$/.test(codigo)) throw Error("Usa hasta 32 letras, números, puntos, guiones o guiones bajos en el código.");
    if(otras.some(f=>normal(f.codigo)===codigo)) throw Error("El código ya está asignado a otro artículo.");
    const series={...meta.catalogoSecuencias};
    const numSerie=new RegExp("^"+tipos[tipo].prefijo+"-(\\d+)$").exec(codigo);
    if(numSerie) series[tipo]=Math.max(Number(series[tipo])||0,Number(numSerie[1]));
    const cambios={catalogoSecuencias:series};
    let id=clave;
    if(tipo==="producto") {
      const precio=numero(form.precio,"el precio por unidad",true);
      const material=String(form.material || "");
      if(material && !Object.hasOwn(meta.inventario||{}, material)) throw Error("El material seleccionado ya no está en el catálogo.");
      const consumo=material ? numero(form.consumo,"el consumo de material por unidad",true) : 0;
      id=original ? original.clave : idNuevo;
      const nuevo={...(meta.productos||[]).find(p=>String(p.id)===id), id, nombre, precio, codigo, materialBase:material, consumo,usoTinta:form.usoTinta||"auto"};
      cambios.productos=original ? meta.productos.map(p=>String(p.id)===id ? nuevo : p) : [...(meta.productos||[]),nuevo];
    } else if(tipo==="servicio") {
      const precio=numero(form.precio,"la tarifa del servicio");
      const fichas={...meta.servicioFichas};
      if(original) delete fichas[clave];
      fichas[nombre]={codigo,precio};
      cambios.servicios=original ? meta.servicios.map(s=>s===clave ? nombre : s) : [...(meta.servicios||[]),nombre];
      cambios.servicioFichas=fichas;
      id=nombre;
    } else {
      const inv={...meta.inventario};
      id=original ? original.clave : nombre;
      if(!original && Object.hasOwn(inv,id)) throw Error("Ese nombre identifica otro material. Usa un nombre distinto.");
      const anterior=inv[id];
      const ficha=anterior ? {...anterior} : {stock:numero(form.stock,"las existencias iniciales"),costoUnitario:numero(form.costo,"el costo por unidad")};
      if(!anterior) ficha.stockInicial=ficha.stock;
      ficha.codigo=codigo; ficha.nombre=nombre;
      ficha.unidad=anterior?.unidad || (unidades.includes(form.unidad) ? form.unidad : "ud");
      ficha.precioDetal=numero(form.detal,"el precio al detal");
      ficha.precioMayor=numero(form.mayor,"el precio al mayor");
      inv[id]=ficha;
      cambios.inventario=inv;
    }
    return {cambios,id};
  }
  const campo=(id,label,value="",resto={})=>({id,label,value,...resto});
  const monto=(id,label,value="")=>campo(id,label,value,{type:"number",step:"any"});
  function formulario(tipo,clave=null,seleccionar=false) {
    const obj=clave==null ? {} : buscar(S,tipo,clave);
    if(!obj) { toast("Este artículo ya no está disponible.");return; }
    const editar=clave!==null;
    const fields=[campo("nombre","Nombre",obj.nombre || "")];
    if(!obj.codigo) fields.push(campo("codigo","Código propio (opcional)"));
    if(tipo==="producto"){
      fields.push(monto("precio","Precio base por unidad (USD)",obj.precio),campo("usoTinta","Impresión",obj.usoTinta||"auto",{type:"select",options:[{v:"auto",t:"Según descripción o servicio"},{v:"si",t:"Siempre con impresión"},{v:"no",t:"Sin impresión por defecto"}]}));
      const opciones=filas(S).filter(f=>f.tipo==="material").map(f=>({v:f.clave,t:rotulo(f.codigo,f.nombre)}));
      if(opciones.length) fields.push(campo("material","Material que consume (opcional)",obj.materialBase,{type:"select",options:[{v:"",t:"Sin consumo automático"},...opciones]}),monto("consumo","Consumo de material por unidad",obj.consumo||1));
    } else if(tipo==="servicio") {
      fields.push(monto("precio","Tarifa por servicio (USD, opcional)",obj.precio));
    } else {
      if(!editar)fields.push(campo("unidad","Unidad de inventario","ud",{type:"select",options:unidades.map(u=>({v:u,t:u}))}),monto("stock","Cantidad inicial"),monto("costo","Costo por unidad inicial (USD)"));
      fields.push(monto("detal","Precio al detal por "+(obj.unidad||"unidad")+" (USD)",obj.precioDetal), monto("mayor","Precio al mayor por "+(obj.unidad||"unidad")+" (USD)",obj.precioMayor));
    }
    const idNuevo=tipo==="producto" && !editar ? crypto.randomUUID() : null;
    let guardando=false;
    const opciones={
      title:(editar?"Editar ":"Nuevo ")+tipos[tipo].singular,
      sub:obj.codigo || ("Código automático si lo dejas en blanco. Ejemplo: "+siguienteCodigo(tipo,filas(S))),
      saveLabel:seleccionar?"Guardar y usar":"Guardar",fields,
      async onSave(val){
        if(guardando)return false;
        guardando=true;
        try {
          let result;
          await db.runTransaction(async tx=>{
            const meta=(await tx.get(DOC)).data()||{};
            result=aplicar(meta,tipo,clave,val,idNuevo);
            tx.set(DOC,result.cambios,{mergeFields:Object.keys(result.cambios)});
          });
          Object.assign(S,result.cambios);
          if(view==="catalogo"){tipoActivo=tipo;busqueda="";}
          render();
          if(seleccionar && $("vProd")){$("vProd").value=result.id;onProdChange();}
          toast("Ficha guardada.");
        } catch(e) {toast(e.message);return false;} finally {guardando=false;}
      }
    };
    if(editar) {
      opciones.deleteLabel="Eliminar del catálogo";
      opciones.deleteConfirm="¿Eliminar esta ficha? Se conservarán las ventas y los documentos emitidos.";
      opciones.onDelete=async ()=>{
        try{
          let cambios;
          await db.runTransaction(async tx=>{
            const meta=(await tx.get(DOC)).data()||{};
            if(tipo==="material") {
              const inventario={...meta.inventario};
              if(numero(inventario[clave]?.stock,"el stock")>0 || (S.compras||[]).some(c=>c.m===clave) || (meta.productos||[]).some(p=>p.materialBase===clave) || (S.ventas||[]).some(v=>(v.items||[]).some(it=>it.mat_key===clave)))throw Error("Conserva esta ficha: tiene stock, consumos o movimientos vinculados.");
              delete inventario[clave]; cambios={inventario};
            } else if(tipo==="servicio") {
              const servicioFichas={...meta.servicioFichas};delete servicioFichas[clave];
              cambios={servicios:(meta.servicios||[]).filter(n=>n!==clave),servicioFichas};
            } else cambios={productos:(meta.productos||[]).filter(p=>String(p.id)!==clave)};
            tx.set(DOC,cambios,{mergeFields:Object.keys(cambios)});
          });
          Object.assign(S,cambios);render();toast("Ficha eliminada.");
        }catch(e){toast(e.message);}
      };
    }
    openForm(opciones);
    if($("ef_nombre"))$("ef_nombre").placeholder=tipos[tipo].ejemplo;
    if($("ef_codigo"))$("ef_codigo").placeholder="Automático";
    if($("ef_material")){
      const mat=$("ef_material"),cons=$("ef_consumo");
      function toggle(){cons.hidden=!mat.value;cons.previousElementSibling.hidden=cons.hidden;}
      mat.addEventListener("change",toggle);toggle();
    }
  }
  function catalogo(app) {
    const todas=filas(S);
    app.innerHTML='<section class="catalogo-estudio"><header class="sec"><div><div class="ps">Inventario</div><h1 class="pt">Catálogo</h1></div><button class="btn bp bsm" data-crear></button></header><div class="cat-tipos" role="group" aria-label="Tipo de artículo"></div><div class="cat-barra"><label class="lbl" for="catBuscar">Buscar en el catálogo</label><input class="inp" type="search" id="catBuscar" placeholder="Nombre, medida o código"></div><div class="cat-lista" aria-live="polite"></div></section>';
    const crear=app.querySelector("[data-crear]");
    crear.textContent="+ Nuevo "+tipos[tipoActivo].singular;
    crear.onclick=()=>formulario(tipoActivo);
    const tabs=app.querySelector(".cat-tipos");
    for(const [key,categoria] of Object.entries(tipos)){
      const b=document.createElement("button");
      b.type="button";b.className="btn bs bsm";b.setAttribute("aria-pressed",String(key===tipoActivo));
      b.textContent=categoria.plural+" ("+todas.filter(f=>f.tipo===key).length+")";
      b.onclick=()=>{tipoActivo=key;busqueda="";catalogo(app);};tabs.appendChild(b);
    }
    const lista=app.querySelector(".cat-lista"),input=$("catBuscar");
    input.value=busqueda;
    function mostrar(){
      const termino=normal(busqueda);
      const visibles=todas.filter(f=>f.tipo===tipoActivo && (!termino || normal(f.nombre+" "+(f.codigo||"")).includes(termino))).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es",{numeric:true}));
      lista.replaceChildren();
      if(!visibles.length){
        const empty=document.createElement("div");empty.className="c empty";
        empty.textContent=termino ? "No hay coincidencias en esta categoría." : "Aún no has cargado "+tipos[tipoActivo].plural.toLowerCase()+".";
        lista.appendChild(empty);return;
      }
      for(const f of visibles){
        const row=document.createElement("div");row.className="ci cat-fila";
        const info=document.createElement("div");info.className="cat-detalle";
        const code=document.createElement("span");code.className="cat-codigo";code.textContent=f.codigo||"Sin código";
        const name=document.createElement("strong");name.textContent=f.nombre;
        const detalle=document.createElement("div");detalle.className="mo";
        if(f.tipo==="material") detalle.textContent=f.stock+" "+(f.unidad||"ud")+" disponibles · "+monedas.format(f.precioDetal||0)+" al detal";
        else detalle.textContent=f.tipo==="servicio" && !f.precio ? "Precio al cotizar" : monedas.format(f.precio||0)+(f.tipo==="producto"?" / ud":" / servicio");
        info.append(code,document.createTextNode(" "),name,detalle);
        const b=document.createElement("button");b.type="button";b.className="btn bs bsm";b.textContent="Editar";b.setAttribute("aria-label","Editar "+f.nombre);
        b.onclick=()=>formulario(f.tipo,f.clave);row.append(info,b);lista.appendChild(row);
      }
    }
    input.oninput=()=>{busqueda=input.value;mostrar();};mostrar();
  }
  window.rCatalogo=catalogo;
  window.EstudioCatalogo={nuevo:tipo=>formulario(tipos[tipo]?tipo:"producto")};
  window.editProducto=id=>formulario("producto",String(id));
  window.editMat=key=>formulario("material",key);
  window.editServ=i=>formulario("servicio",S.servicios[i]);
  window.nuevoProductoRapido=()=>formulario("producto",null,true);
  window.editarProductoVender=()=>{
    if(!$("vProd")?.value){toast("Selecciona un producto.");return;}
    formulario("producto",$("vProd").value,true);
  };
  const baseVenta=rVentas,baseCompra=rCompras,basePrecio=autoPrice,baseAdd=addItem,baseProducto=onProdChange;
  function selectRows(id,tipo) {
    const select=$(id);if(!select)return;
    const porClave=new Map(filas(S).filter(f=>f.tipo===tipo).map(f=>[f.clave,f]));
    for(const opt of select.options){
      const f=porClave.get(opt.value);if(!f)continue;
      const label=rotulo(f.codigo,f.nombre);
      opt.textContent=tipo==="material" ? label+" · "+f.stock+" "+(f.unidad||"ud") : tipo==="producto" ? label+" · "+monedas.format(f.precio)+"/ud" : label;
    }
  }
  function ajustesTinta(){
    const a=S.tallerImpresion||{};
    return {clave:a.clave||'', corte:n(a.corte),lamina:n(a.lamina),aviso:a.aviso??500};
  }
  function configurarTinta(){
    const a=ajustesTinta();
    const opciones=Object.entries(S.inventario||{}).filter(([,m])=>m.unidad==='ml').map(([v,m])=>({v,t:m.nombre||v}));
    if(!opciones.length){toast('Primero crea Tinta CMYK en Catálogo → Materiales, con unidad ml y tu existencia real.');return;}
    openForm({title:'Tinta y tarifas del taller',sub:'Un kit completo equivale a 4.000 ml. Las tarifas por hora se aplican al tiempo de cada trabajo.',fields:[
      {id:'clave',label:'Inventario de tinta (ml)',type:'select',value:a.clave,options:opciones},
      ...[['corte','Corte por hora (USD)'],['lamina','Mano de obra de laminado por hora (USD)'],['aviso','Avisar al llegar a (ml)']].map(([id,label])=>({id,label,type:'number',step:'any',value:a[id]}))],
      onSave:async v=>{const conf={clave:v.clave};for(const k of ['corte','lamina','aviso']){conf[k]=Number(v[k]);if(!Number.isFinite(conf[k])||conf[k]<0){toast('Revisa las tarifas y el nivel de aviso.');return false;}}
        try{await DOC.set({tallerImpresion:conf},{mergeFields:['tallerImpresion']});S.tallerImpresion=conf;actualizarTrabajo();toast('Configuración guardada.');}catch(e){toast(e.message);return false;}}
    });
  }
  const esenciales=['Diseño','Impresión','Corte','Laminado'];
  function desglosarServicio(nombre){
    const partes=String(nombre||'').trim().split(/\s*(?:\+|,|\s+y\s+)\s*/i).filter(Boolean);
    return partes.map(x=>esenciales.find(k=>normal(x)===normal(k))||x);
  }
  function elegidos(){return Array.from(document.querySelectorAll('#serviciosTrabajo input:checked'),el=>el.value);}
  function opcionesTrabajo(){
    const sel=$('vServ'),rotulo=sel.previousElementSibling;
    const fs=document.createElement('fieldset');fs.id='serviciosTrabajo';fs.className='gp-servicios';
    fs.innerHTML='<legend>Servicios del trabajo</legend><small>Marca todos los que lleva este artículo.</small><div></div>';
    const disponibles=new Map();for(const x of [...esenciales,...(S.servicios||[]).flatMap(desglosarServicio)])disponibles.set(normal(x),x);
    for(const x of disponibles.values()){
      const l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.value=x;l.append(c,document.createTextNode(x));fs.lastElementChild.append(l);
      if(!Array.from(sel.options).some(o=>o.value===x))sel.add(new Option(x,x));
    }
    sel.hidden=true;sel.style.display='none';rotulo.hidden=true;rotulo.style.display='none';sel.after(fs);
    fs.onchange=()=>{const lista=elegidos();sel.value=lista[0]||'';ajustarAcabados();autoPrice();actualizarTrabajo();};
    sel.addEventListener('change',()=>{const lista=desglosarServicio(sel.value).map(normal);fs.querySelectorAll('input').forEach(el=>el.checked=lista.includes(normal(el.value)));ajustarAcabados();});
  }
  function ajustarAcabados(){
    const lista=elegidos().map(normal);
    for(const [id,clave] of [['gpCorte','CORTE'],['gpLamina','LAMINADO']]){
      const el=$(id);el.disabled=!lista.includes(clave);el.parentElement.hidden=el.disabled;if(el.disabled)el.value='';
    }
  }
  function trabajoVenta(){
    const p=buscar(S,'producto',$('vProd').value), mat=S.inventario?.[$('vMat').value];
    const lista=elegidos().map(normal),nombre=normal(p?.nombre||'');
    const imp=$('gpImprime').value;
    const imprimir=imp==='si'||(imp==='auto' && (lista.length ? lista.includes('IMPRESION') : (p?.usoTinta==='si'||(p?.usoTinta!=='no' && !/SIN (?:IMPRES|IMPRIM)/.test(nombre) && /IMPRES|IMPRIM|STICKER|CALCOMAN/.test(nombre)))));
    const metros=$('gpMetros').value!==''?Number($('gpMetros').value):mat?.unidad==='m'?Number($('vCant').value):0;
    const minutosC=Number($('gpCorte').value),minutosL=Number($('gpLamina').value),a=ajustesTinta();
    const corte=Math.round(minutosC*a.corte/60*100)/100,lamina=Math.round(minutosL*a.lamina/60*100)/100;
    return {imprimir,metros,ml:Math.round(metros*10*1000)/1000,minutosC,minutosL,corte,lamina,a};
  }
  function actualizarTrabajo(){
    if(!$('gpImprime'))return;
    const t=trabajoVenta(),m=S.inventario?.[t.a.clave];
    $('gpInfo').textContent=(t.imprimir?'Impresión · '+(t.ml>0?t.ml+' ml estimados':'indica los metros lineales impresos'):'Sin consumo de tinta')+
      ' · Corte $'+money(t.corte)+' · Laminado $'+money(t.lamina)+' · Total $'+money(n($('vPrec').value)+t.corte+t.lamina)+
      (m?' · Tinta disponible: '+money(m.stock)+' ml'+(m.stock-(t.imprimir?t.ml:0)<=t.a.aviso?' · Reponer tinta':''):'');
  }
  function panelTrabajo(){
    const panel=document.createElement('section');panel.className='c';
    panel.innerHTML='<strong>Impresión y acabados</strong><label class="lbl">Consumo de tinta<select class="inp" id="gpImprime"><option value="auto">Según producto o servicio</option><option value="si">Con impresión</option><option value="no">Sin impresión</option></select></label><label class="lbl">Metros lineales impresos<input type="number" class="inp" min="0" step="any" id="gpMetros" placeholder="Automático si el material se mide en m"></label><div class="g2"><label class="lbl">Corte (min)<input class="inp" id="gpCorte" type="number" min="0" step="any" placeholder="0"></label><label class="lbl">Laminado (min)<input class="inp" id="gpLamina" type="number" min="0" step="any" placeholder="0"></label></div><p id="gpInfo" aria-live="polite"></p><button class="btn bs bsm" type="button">Configurar tinta y tarifas</button>';
    $('bsPrev').after(panel);panel.querySelector('button').onclick=configurarTinta;
    panel.oninput=e=>{if(['gpCorte','gpLamina'].includes(e.target.id)&&!$('vProd').value&&!$('vMat').value&&$('vTipo').value!=='LIBRE')autoPrice();actualizarTrabajo();};
    for(const id of ['vProd','vServ','vMat','vCant','vUnid','vPrec','vTipo'])$(id)?.addEventListener('input',()=>queueMicrotask(actualizarTrabajo));
    actualizarTrabajo();
  }

  window.rVentas=function(app){
    baseVenta(app);
    selectRows("vProd","producto");selectRows("vMat","material");selectRows("vServ","servicio");
    opcionesTrabajo();panelTrabajo();ajustarAcabados();
    if($("vServ"))$("vServ").addEventListener("change",()=>{autoPrice();actualizarTrabajo();});
    if($("vUnid"))$("vUnid").addEventListener("input",()=>{
      const p=buscar(S,"producto",$("vProd").value);
      if(p?.materialBase && $("vMat").value===p.materialBase) $("vCant").value=Number((Number($("vUnid").value)*p.consumo).toFixed(6))||"";
    });
  };
  window.rCompras=function(app){baseCompra(app);selectRows("cMat","material");};
  window.onProdChange=function(){
    baseProducto();
    const p=buscar(S,"producto",$("vProd")?.value);
    if(p?.materialBase && Object.hasOwn(S.inventario||{},p.materialBase)){
      $("vMat").value=p.materialBase;
      $("vCantLbl").textContent="Consumo de material ("+(S.inventario[p.materialBase].unidad||"ud")+")";
      $("vCant").value=Number((Number($("vUnid").value||0)*p.consumo).toFixed(6))||"";
    }
  };
  window.autoPrice=function(){
    const serv=$("vServ")?.value,prod=$("vProd")?.value,mat=$("vMat")?.value;
    if(serv && !prod && !mat && $("vTipo")?.value!=="LIBRE"){
      const tarifa=elegidos().reduce((acc,nombre)=>{
        if((normal(nombre)==="CORTE"&&n($("gpCorte")?.value)>0)||(normal(nombre)==="LAMINADO"&&n($("gpLamina")?.value)>0))return acc;
        const key=Object.keys(S.servicioFichas||{}).find(k=>normal(k)===normal(nombre));return acc+n(S.servicioFichas?.[key]?.precio);
      },0);
      $("vPrec").value=tarifa>0 ? (n($("vCant").value)*tarifa).toFixed(2) : "";
      updBS();return;
    }
    basePrecio();
  };
  window.addItem=function(){
    const prod=$("vProd")?.value,mat=$("vMat")?.value,serv=$("vServ")?.value;
    const qty = prod ? Number($("vUnid")?.value) : Number($("vCant")?.value);
    const total=Number($("vPrec")?.value);
    const servicios=elegidos(),trabajo=trabajoVenta();
    if(!Number.isFinite(total)||total<0||!(total+trabajo.corte+trabajo.lamina>0) || !Number.isFinite(qty)||qty<=0 || (prod && !Number.isSafeInteger(qty))){toast("Revisa la cantidad y el precio total. Los productos por unidad llevan cantidades enteras.");return;}
    const f=prod ? buscar(S,"producto",prod) : serv ? buscar(S,"servicio",serv) : mat ? buscar(S,"material",mat) : null;
    const concepto=$("vConc");
    if(f && concepto && !concepto.value.trim())concepto.value=f.nombre;
    const t=trabajoVenta(),clave=t.a.clave;
    if(t.imprimir && (!(t.ml>0)||!Number.isFinite(t.ml)||S.inventario?.[clave]?.unidad!=="ml"||clave===mat)){toast("Para imprimir, configura la tinta en ml e indica los metros lineales del trabajo.");return;}
    if([t.minutosC,t.minutosL,t.corte,t.lamina].some(x=>!Number.isFinite(x)||x<0)||(t.minutosC&&!t.a.corte)||(t.minutosL&&!t.a.lamina)){toast("Configura una tarifa positiva para cada acabado seleccionado y revisa los minutos.");return;}
    const antes=cart.length;
    $('vPrec').value=(total+t.corte+t.lamina).toFixed(2);
    baseAdd();
    if(cart.length===antes && $('vPrec'))$('vPrec').value=String(total);
    if(cart.length>antes){
      const it=cart[antes];
      if(servicios.length){
        it.servicios=servicios.slice();
        const faltan=servicios.filter(x=>!normal(it.concepto).split(/\s*\+\s*/).includes(normal(x)));
        if(faltan.length)it.concepto+=' + '+faltan.join(' + ');
      }
      if(t.imprimir)it.tinta={clave,ml:t.ml};
      if(t.corte||t.lamina){
        it.acabados={corte:t.corte,laminado:t.lamina,minutosCorte:t.minutosC,minutosLaminado:t.minutosL,base:total};
        if(it.u)it.pu=it.p/it.u;
      }
    }
    if(cart.length>antes && f){
      const item=cart[cart.length-1];item.codigo=f.codigo||"";
      if(f.tipo==="material" || f.tipo==="servicio") item.m=f.nombre;
    }
    if(cart.length>antes)render();
  };
})();
