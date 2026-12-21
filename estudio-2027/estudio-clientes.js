/* El directorio reutiliza las fichas del cotizador y las instantáneas de las ventas. */
(function () {
  const clave = c => [c.name,c.id].map(v=>String(v||'').trim().toUpperCase()).join('|');
  const directoryKey='gp_cz_clients_v1';
  let filter='';
  function saved() { return JSON.parse(EstudioDatos.storage.getItem(directoryKey)||'[]'); }
  function clients() {
    const unique = new Map();
    for(const c of [...clientesDeVentas().reverse(),...saved()]) if(c.name) unique.set(clave(c),c);
    return [...unique.values()].sort((a,b)=>a.name.localeCompare(b.name,'es'));
  }
  function rows(box) {
    const list=clients().filter(c=>[c.name,c.company,c.id,c.phone,c.email].join(' ').toLocaleLowerCase().includes(filter));
    box.replaceChildren();
    if(!list.length) {
      const p=document.createElement('p'); p.className='empty'; p.textContent=filter?'Ningún cliente coincide con la búsqueda.':'Agrega tu primer cliente o registra una venta para crear su ficha.';box.append(p);return;
    }
    for(const c of list){
      const row=document.createElement('div');row.className='ci';
      const details=document.createElement('div');details.style.flex='1';
      const name=document.createElement('strong');name.textContent=c.name;
      const summary=document.createElement('div');summary.className='mo';summary.textContent=[c.id,c.company,c.phone,c.email].filter(Boolean).join(' · ');
      details.append(name,summary);
      const btn=document.createElement('button');btn.className='btn bs bsm';btn.textContent='Vender';btn.onclick=()=>{
        Object.assign(saleDraft,{cliente:c.name,empresa:c.company||'',identificacion:c.id||'',whatsapp:c.phone||'',email:c.email||''});go('ventas');
      };
      row.append(details,btn);box.append(row);
    }
  }
  window.rClientes=function(app){
    app.innerHTML='<div class="sec"><h1 class="pt">Clientes</h1><button class="btn bo bsm" type="button" id="studioNuevoCliente">Nuevo cliente</button></div><section class="c"><label class="lbl" for="studioBuscarCliente">Buscar por nombre, cédula o contacto</label><input class="inp" id="studioBuscarCliente" type="search"><div id="studioDirectorio"></div></section>';
    const input=$('studioBuscarCliente'),box=$('studioDirectorio');
    input.value=filter;input.oninput=()=>{filter=input.value.trim().toLocaleLowerCase();rows(box);};
    $('studioNuevoCliente').onclick=()=>openForm({title:'Nuevo cliente',fields:[{id:'name',label:'Nombre del cliente'},{id:'id',label:'Cédula o RIF'},{id:'company',label:'Empresa'},{id:'phone',label:'Teléfono',type:'tel'},{id:'email',label:'Correo',type:'email'}],onSave:v=>{
      const c=Object.fromEntries(Object.entries(v).map(([k,value])=>[k,value.trim()]));
      if(!c.name){toast('Escribe el nombre del cliente.');return false;}
      const list=saved();
      const existing=list.findIndex(other=>clave(other)===clave(c));if(existing<0)list.push(c);else list[existing]=c;
      try{EstudioDatos.storage.setItem(directoryKey,JSON.stringify(list));}catch(e){toast('No se pudo guardar la ficha.');return false;}
      filter='';render();toast('Cliente guardado.');
    }});rows(box);
  };
})();
window.estudioEmisor=function(){go('cotizaciones');CZ.openSettings();};
window.estudioTasas=function(){
  openForm({title:'Tasas de cambio',sub:'Indica cuántos bolívares equivalen a un dólar. Puedes actualizar cada tasa por separado.',fields:[{id:'oficial',label:'Tasa BCV (Bs./USD)',step:'any',type:'number',value:S.tasaBCV||''},{id:'usdt',label:'Referencia USDT (Bs./USDT)',step:'any',type:'number',value:S.tasaBinance||''}],onSave:async valores=>{
    const cambios={};
    for(const [k,campo] of [['oficial','tasaBCV'],['usdt','tasaBinance']]){
      if(!valores[k].trim())continue;
      const cambio=Number(valores[k]);if(!Number.isFinite(cambio)||cambio<=0){toast('La tasa debe ser mayor que cero.');return false;}
      cambios[campo]=cambio;
    }
    if(!Object.keys(cambios).length){toast('Ingresa al menos una tasa.');return false;}
    cambios.tasaLastSync=Date.now();
    await DOC.set(cambios,{merge:true});toast('Tasas guardadas.');
  }});
  const form=$('formBody');const b=document.createElement('button');b.className='btn bs';b.textContent='Consultar tasas en línea';b.onclick=()=>{closeForm();syncRates();};form.firstElementChild.append(b);
};
