/* ===================== CREAR POR VOZ ===================== */
var voiceRec=null,voiceActive=false;
function voiceListen(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast("Tu navegador no soporta dictado por voz. Usa Chrome en Android.","#f87171");return;}
  $("voiceOverlay").style.display="flex";
  $("voiceStatus").textContent="Escuchando...";
  $("voiceTranscript").textContent="";
  voiceRec=new SR();
  voiceRec.lang="es-VE";
  voiceRec.interimResults=true;
  voiceRec.maxAlternatives=1;
  voiceActive=true;
  voiceRec.onresult=function(e){
    var txt="";
    for(var i=0;i<e.results.length;i++){txt+=e.results[i][0].transcript;}
    $("voiceTranscript").textContent=txt;
    if(e.results[e.results.length-1].isFinal){
      $("voiceStatus").textContent="Procesando...";
      setTimeout(function(){voiceHandleCommand(txt);},250);
    }
  };
  voiceRec.onerror=function(e){
    voiceActive=false;
    $("voiceOverlay").style.display="none";
    if(e.error!=="aborted")toast("No se entendio, intenta de nuevo","#f87171");
  };
  voiceRec.onend=function(){
    if(voiceActive){voiceActive=false;$("voiceOverlay").style.display="none";}
  };
  try{voiceRec.start();}catch(err){toast("No se pudo iniciar el microfono","#f87171");$("voiceOverlay").style.display="none";}
}
function voiceCancel(){
  voiceActive=false;
  if(voiceRec){try{voiceRec.stop();}catch(e){}}
  $("voiceOverlay").style.display="none";
}
function voiceExtractAmount(txt){
  var m=txt.match(/(\d+([.,]\d+)?)/);
  if(m)return parseFloat(m[1].replace(",","."));
  return null;
}
function voiceExtractNumbers(txt){
  var out=[],re=/\d+(?:[.,]\d+)?/g,m;
  while((m=re.exec(txt))){out.push(parseFloat(m[0].replace(",",".")));}
  return out;
}
function voiceNormalize(s){
  return (s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
}
/* Busca, en cualquier parte de la frase, un nombre que ya conozcamos
   (clientes de ventas anteriores + clientes guardados en Presupuestos).
   Asi no hace falta decir "a" o "para": basta con mencionar el nombre. */
function voiceKnownClients(){
  var set={};
  (S.ventas||[]).forEach(function(v){if(v.cliente)set[v.cliente]=true;});
  try{
    var czList=JSON.parse(EstudioDatos.storage.getItem('gp_cz_clients_v1'))||[];
    czList.forEach(function(c){if(c.name)set[c.name]=true;});
  }catch(e){}
  return Object.keys(set);
}
function voiceFindKnownMatch(text,candidates){
  var norm=voiceNormalize(text),best=null,bestLen=0;
  (candidates||[]).forEach(function(c){
    if(!c)return;
    var nc=voiceNormalize(c);
    if(nc.length>=3&&norm.indexOf(nc)>-1&&nc.length>bestLen){best=c;bestLen=nc.length;}
  });
  return best;
}
function voiceExtractName(txt){
  var patterns=[
    /\b(?:para|a|cliente|del cliente|de parte de|proveedor)\b\s+([a-zA-ZñÑáéíóúÁÉÍÓÚ]+(?:\s+[a-zA-ZñÑáéíóúÁÉÍÓÚ]+){0,2})/i
  ];
  for(var i=0;i<patterns.length;i++){
    var m=txt.match(patterns[i]);
    if(m){
      var name=m[1].trim().replace(/\b(de|dolares|dolar|bolivares|pesos|por|cada|uno|una|unidades|unidad|hoy|gasto|venta|presupuesto|compra|entrega|cantidad|precio|en)\b.*$/i,'').trim();
      if(name&&name.split(' ').length<=4&&name.length>1)return name;
    }
  }
  return "";
}
function voiceHandleCommand(txt){
  $("voiceOverlay").style.display="none";
  var t=txt.toLowerCase().trim();
  var numbers=voiceExtractNumbers(t);
  var monto=numbers.length?numbers[numbers.length-1]:null;
  var cliente=voiceFindKnownMatch(t,voiceKnownClients())||voiceExtractName(t);
  var inv=(typeof S!=="undefined"&&S.inventario)?S.inventario:{};
  var knownMat=voiceFindKnownMatch(t,Object.keys(inv));
  var knownServ=voiceFindKnownMatch(t,(typeof S!=="undefined"&&S.servicios)||[]);
  var esMayor=/mayor|mayorista/.test(t);

  if(/gasto|gaste|gast[eé]|pagu[eé]/.test(t)){
    go("gastos");nuevoGasto();
    setTimeout(function(){
      if($("ef_monto")&&monto)$("ef_monto").value=monto;
      var desc=t.replace(/gasto|gaste|gast[eé]|registra|registrar|un|una|de|pagu[eé]/gi,'').replace(/\d+([.,]\d+)?/g,'').trim();
      if($("ef_desc")&&desc)$("ef_desc").value=desc.toUpperCase();
      var cat="OTROS";
      if(/luz|agua|alquiler|renta|gasolina|transporte|internet|telefono/.test(t))cat="OPERATIVO";
      else if(/sueldo|nomina|empleado/.test(t))cat="SUELDOS";
      else if(/publicidad|anuncio|marketing|promocion/.test(t))cat="PUBLICIDAD";
      else if(/insumo|material|papel|tinta/.test(t))cat="INSUMOS";
      if($("ef_cat"))$("ef_cat").value=cat;
      toast("Gasto por voz: revisa y pulsa Guardar gasto","#f59e0b");
    },300);
  } else if(/compra|compre|compr[eé]/.test(t)){
    go("compras");
    setTimeout(function(){
      if(knownMat&&$("cMat"))$("cMat").value=knownMat;
      if($("cCant")&&numbers.length>1)$("cCant").value=numbers[0];
      if($("cCosto")&&monto)$("cCosto").value=monto;
      if(cliente&&$("cProv"))$("cProv").value=cliente.toUpperCase();
      toast("Compra por voz: revisa y pulsa Ingresar stock","#f59e0b");
    },300);
  } else if(/nota de entrega|entrega/.test(t)){
    go("cotizaciones");
    setTimeout(function(){
      if(window.CZ)CZ.setDocType("entrega");
      if(cliente&&document.getElementById("clientName")){
        document.getElementById("clientName").value=cliente.toUpperCase();
        if(window.CZ)CZ.autoFillClient(cliente);
      }
      if(window.CZ)CZ.render();
      toast("Nota de entrega por voz: revisa y guarda","#a78bfa");
    },400);
  } else if(/presupuesto|cotizacion|cotizaci[oó]n/.test(t)){
    go("cotizaciones");
    setTimeout(function(){
      if(window.CZ)CZ.setDocType("presupuesto");
      if(cliente&&document.getElementById("clientName")){
        document.getElementById("clientName").value=cliente.toUpperCase();
        if(window.CZ)CZ.autoFillClient(cliente);
      }
      if(window.CZ)CZ.render();
      toast("Presupuesto por voz: revisa y guarda","#a78bfa");
    },400);
  } else if(/venta|vender|vend[ií]|factura/.test(t)){
    go("ventas");
    setTimeout(function(){
      if($("vCli")&&cliente){
        $("vCli").value=cliente.toUpperCase();
        $("vCli").dispatchEvent(new Event("input"));
      }
      if(knownMat&&$("vMat")){
        $("vMat").value=knownMat;
        if($("vTipo"))$("vTipo").value=esMayor?"MAYOR":"DETAL";
      } else if(knownServ&&$("vServ")){
        $("vServ").value=knownServ;
      }
      if($("vCant")&&numbers.length>1)$("vCant").value=numbers[0];
      if(!knownMat&&$("vPrec")&&monto)$("vPrec").value=monto;
      var concepto=t.replace(/venta|vender|vend[ií]|crea|registra|una|un|de|factura/gi,'').replace(/\d+([.,]\d+)?/g,'').trim();
      if($("vConc")&&concepto&&!knownMat)$("vConc").value=concepto.toUpperCase().slice(0,40);
      if(typeof autoPrice==="function")autoPrice();
      toast("Venta por voz: revisa y anade al carrito","#22c55e");
    },300);
  } else {
    toast('No entendi el comando. Di "venta", "gasto", "compra" o "presupuesto"',"#f87171");
  }
}


