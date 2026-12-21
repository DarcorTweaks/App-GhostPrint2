/* Tasas por unidad de moneda en bolívares. El libro conserva el valor y la fecha de cada fuente. */
(function () {
  'use strict';
  const monedas = [
    {campo:'tasaBCV', clave:'bcv', titulo:'Dólar BCV', unidad:'USD', signo:'$'},
    {campo:'tasaBinance', clave:'binance', titulo:'Binance P2P', unidad:'USDT'},
    {campo:'tasaEuro', clave:'euro', titulo:'Euro BCV', unidad:'EUR', signo:'€'}
  ];
  const formato = new Intl.NumberFormat('es-VE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const fecha = new Intl.DateTimeFormat('es-VE',{day:'2-digit',month:'short',timeZone:'America/Caracas'});
  const fechaCompleta = new Intl.DateTimeFormat('es-VE',{dateStyle:'long',timeStyle:'short',timeZone:'America/Caracas'});
  const diamantes = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5l6.2 6.2-2.5 2.5L12 6.5l-3.7 3.7-2.5-2.5zM1.5 12 4 9.5 6.5 12 4 14.5zm8 0 2.5-2.5 2.5 2.5-2.5 2.5zm8 0L20 9.5l2.5 2.5-2.5 2.5zM12 22.5l-6.2-6.2 2.5-2.5 3.7 3.7 3.7-3.7 2.5 2.5z"/></svg>';
  let enCurso=false, ultimoIntento=0;
  const fallidas=new Set();
  const valido=v=>Number.isFinite(Number(v))&&Number(v)>0;
  function panel(){
    const items=monedas.map(m=>{
      const valor=S[m.campo], info=(S.tasasDetalle||{})[m.campo]||{};
      const fechaMs=Number(info.fecha)||0;
      const tiempo=fechaMs>0&&Number.isFinite(new Date(fechaMs).getTime());
      const fuente=String(info.fuente||'Guardada');
      const estado=valido(valor) ? ((fallidas.has(m.campo)?'Guardada · ':fuente==='Manual'?'Manual · ':'')+(tiempo?fecha.format(fechaMs):'Sin fecha')) : enCurso?'Consultando…':'Sin cotización';
      const etiqueta=valido(valor)?'Bs. '+formato.format(valor):'—';
      const detalle='Bolívares por 1 '+m.unidad+(valido(valor)?' · '+fuente+(tiempo?' · '+fechaCompleta.format(fechaMs):''):'');
      return '<div class="gp-rate" title="'+safe(detalle)+'"><span aria-hidden="true" class="gp-coin gp-'+m.clave+'">'+(m.signo||diamantes)+'</span><div class="gp-quote"><span class="gp-rate-name">'+m.titulo+'</span><strong>'+etiqueta+'</strong><small>'+estado+'</small></div></div>';
    }).join('');
    return '<section class="gp-rates" aria-label="Tasas de cambio en bolívares">'+items+
      '<button type="button" class="gp-rates-refresh" aria-label="Actualizar tasas de cambio" title="Actualizar tasas de cambio" onclick="syncRates()" '+(enCurso?'disabled':'')+'><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M20 6v5h-5M4 18v-5h5M5.3 9a7.4 7.4 0 0 1 12.4-3l2.2 2.4M4.2 15.5l2.1 2.3a7.4 7.4 0 0 0 12.5-2.5"/></svg></button></section>';
  }
  function repintar(){
    const el=document.querySelector('.gp-rates');
    if(el)el.outerHTML=panel();
  }
  async function json(url){
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),7000);
    try{
      const r=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
      if(!r.ok)throw Error('Fuente no disponible');
      return await r.json();
    } finally{clearTimeout(timer);}
  }
  function cotizacion(valor,ms,fuente){
    if(!valido(valor)||!Number.isFinite(ms)||ms<=0)throw Error('Cotización incompleta');
    return {valor:Number(valor),fecha:ms,fuente};
  }
  async function obtener(m,respaldo){
    if(m.clave==='binance'){
      try {
        const d=await respaldo();
        return cotizacion(d.binance,Date.parse(d.binance_ts),'Binance P2P vía Tu Repo');
      } catch(_){
        const d=await json('https://criptoya.com/api/binancep2p/usdt/ves/1');
        return cotizacion(d.ask,Number(d.time)*1000,'Binance P2P vía CriptoYa');
      }
    }
    try {
      const ruta=m.clave==='bcv'?'dolares':'euros';
      const d=await json('https://ve.dolarapi.com/v1/'+ruta+'/oficial');
      if(d.moneda!==m.unidad||d.fuente!=='oficial')throw Error('Moneda no válida');
      return cotizacion(d.promedio,Date.parse(d.fechaActualizacion),'BCV vía DolarAPI');
    } catch(_){
      const d=await respaldo();
      if(!/^\d{4}-\d{2}-\d{2}$/.test(d.bcv_fecha_valor)||d.bcv_fecha_valor>today())throw Error('Sin tasa vigente');
      return cotizacion(d[m.clave],Date.parse(d.bcv_fecha_valor+'T00:00:00-04:00'),'BCV vía Tu Repo');
    }
  }
  async function actualizar(forzar=false){
    if(enCurso||!dataLoaded)return;
    const inicio=Date.now(), detalles=S.tasasDetalle||{};
    if(!forzar&&inicio-ultimoIntento<300000)return;
    const buscar=monedas.filter(m=>forzar || (!detalles[m.campo]?.manual && inicio-(detalles[m.campo]?.consultada||0)>=1800000));
    if(!buscar.length)return;
    enCurso=true;ultimoIntento=inicio;repintar();
    let alterno;
    const respaldo=()=>alterno||(alterno=json('https://turepo.com/api/tasas'));
    try {
      const respuestas=await Promise.allSettled(buscar.map(m=>obtener(m,respaldo)));
      respuestas.forEach((r,i)=>r.status==='fulfilled'?fallidas.delete(buscar[i].campo):fallidas.add(buscar[i].campo));
      if(respuestas.some(r=>r.status==='fulfilled')){
        await db.runTransaction(async tx=>{
          const actual=(await tx.get(DOC)).data()||{}, perfil={...actual.tasasDetalle}, cambios={};
          respuestas.forEach((r,i)=>{
            if(r.status!=='fulfilled')return;
            const campo=buscar[i].campo,prev=perfil[campo]||{},q=r.value;
            if(prev.consultada>inicio || (prev.manual&&!forzar) || (!prev.manual && prev.fecha>q.fecha))return;
            cambios[campo]=q.valor;perfil[campo]={fecha:q.fecha,fuente:q.fuente,consultada:inicio,manual:false};
          });
          if(Object.keys(cambios).length)tx.set(DOC,{...cambios,tasasDetalle:perfil,tasaLastSync:inicio},{merge:true});
        });
      }
      if(forzar)toast(respuestas.every(r=>r.status==='fulfilled')?'Tasas consultadas.': 'Algunas fuentes no respondieron. Se conservan los valores guardados.');
    } catch(_){if(forzar)toast('No se pudieron guardar las tasas.');}
    finally{enCurso=false;repintar();}
  }
  function editar(){
    const originales=Object.fromEntries(monedas.map(m=>[m.campo,String(S[m.campo]||'')]));
    openForm({title:'Tasas de cambio',sub:'Bolívares por una unidad de moneda. Los valores manuales se conservan hasta que elijas actualizar en línea.',
      fields:monedas.map(m=>({id:m.campo,label:m.titulo+' (Bs./'+m.unidad+')',step:'any',type:'number',value:originales[m.campo]})),
      onSave:async v=>{
        const cambios={};
        for(const m of monedas){const valor=v[m.campo].trim();if(!valor||valor===originales[m.campo])continue;
          if(!valido(valor)){toast('Ingresa una tasa mayor que cero.');return false;}cambios[m.campo]=Number(valor);}
        if(!Object.keys(cambios).length)return true;
        try{
          await db.runTransaction(async tx=>{
            const actual=(await tx.get(DOC)).data()||{},perfil={...actual.tasasDetalle},ahora=Date.now();
            for(const campo of Object.keys(cambios))perfil[campo]={fecha:ahora,fuente:'Manual',consultada:ahora,manual:true};
            tx.set(DOC,{...cambios,tasasDetalle:perfil,tasaLastSync:ahora},{merge:true});
          });Object.keys(cambios).forEach(k=>fallidas.delete(k));toast('Tasas guardadas.');
        } catch(_){toast('No se pudieron guardar las tasas.');return false;}
      }});
    const b=document.createElement('button');b.type='button';b.className='btn bs';b.textContent='Consultar las tres tasas en línea';b.onclick=()=>{closeForm();actualizar(true);};$('formBody').firstElementChild.append(b);
  }
  window.EstudioTasas={panel,automatico:()=>actualizar(false)};
  window.syncRates=window.syncBCV=window.cambiarTasa=()=>actualizar(true);
  window.estudioTasas=editar;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='inicio')actualizar(false);});
  setInterval(()=>{if(!document.hidden&&view==='inicio')actualizar(false);},300000);
})();
