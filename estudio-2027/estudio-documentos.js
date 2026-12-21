/* Documentos comerciales del espacio de revisión. La numeración se confirma al guardar la venta. */
(function () {
  'use strict';
  const decimal = new Intl.NumberFormat('es-VE', { maximumFractionDigits: 4 });
  const precio = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const importe = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const usd = valor => 'US$ ' + importe.format(valor);
  const redondear = valor => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
  function emisorActual() {
    const datos = JSON.parse(EstudioDatos.storage.getItem('gp_company') || '{}') || {};
    return {
      name: datos.name || 'GhostPrint',
      taxId: datos.taxId || '',
      address: datos.address || '',
      phone: datos.phone || '',
      email: datos.email || ''
    };
  }

  window.siguienteFactura = function (excluirDocId) {
    const numeros = numerosUsados(excluirDocId);
    return Object.keys(numeros).reduce((sig, num) => Math.max(sig, Number(num) + 1),
      Math.max(1, numeroPositivo(S.facturaCounter)));
  };
  function validarVenta(venta) {
    const totales = venta.documentTotals || {};
    const moneda = String(totales.currency || '$').trim().toUpperCase();
    if (!['$', 'US$', 'USD', '$US'].includes(moneda)) {
      throw new Error('La contabilidad se registra en USD. Convierte los precios a dólares antes de registrar esta venta.');
    }
    if ([totales.taxPct, totales.discountPct].some(p => p != null && (!Number.isFinite(Number(p)) || p < 0 || p > 100))) {
      throw new Error('Usa porcentajes de impuesto y descuento entre 0 y 100.');
    }
    if (!venta.items || !venta.items.length || venta.items.some(it =>
      !Number.isFinite(Number(it.p)) || it.p < 0 || !Number.isFinite(Number(it.c)) || it.c <= 0 ||
      (it.u != null && (!Number.isFinite(Number(it.u)) || it.u <= 0)))) {
      throw new Error('Revisa el precio y la cantidad de cada partida.');
    }
    if (!Number.isFinite(Number(venta.total)) || redondear(venta.total) <= 0) {
      throw new Error('El total de la venta debe ser mayor que cero.');
    }
    const subtotal = venta.items.reduce((suma, it) => suma + Number(it.p), 0);
    const neto = subtotal * (1 - (totales.useDiscount ? Number(totales.discountPct || 0) / 100 : 0));
    const valor = neto * (1 + (totales.useTax ? Number(totales.taxPct || 0) / 100 : 0));
    if (redondear(valor) !== redondear(venta.total)) {
      throw new Error('Las partidas y el total del documento no coinciden. Revisa las descripciones y los importes.');
    }
  }
  const registrar = window.commitVentaNumerada;
  window.commitVentaNumerada = function (venta, opciones) {
    if (opciones && opciones.numerarExistente) return registrar(venta, opciones);
    validarVenta(venta);
    const copia = Object.assign({}, venta, {
      total: redondear(venta.total),
      abono: redondear(venta.abono || 0),
      emisorFactura: emisorActual(),
      tasaFactura: Number(S.tasaBCV) || 0,
      historialAbonos: (venta.historialAbonos || []).map(p => Object.assign({}, p, {monto: redondear(p.monto)}))
    });
    return registrar(copia, opciones);
  };

  function fechaCorta(valor) {
    const fecha = String(valor || '').slice(0, 10);
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
    return partes ? partes[3] + '/' + partes[2] + '/' + partes[1] : fecha;
  }
  function identificacion(titulo, lineas) {
    return '<section><h3>' + safe(titulo) + '</h3>' + lineas.filter(Boolean)
      .map(texto => '<div>' + safe(texto) + '</div>').join('') + '</section>';
  }
  function filaTotal(etiqueta, monto, principal) {
    return '<div' + (principal ? ' class="ef-total"' : '') + '><span>' + safe(etiqueta) +
      '</span><strong>' + usd(monto) + '</strong></div>';
  }
  function cuerpoFactura(venta) {
    const emisor = venta.emisorFactura || emisorActual();
    const cliente = venta.clienteDatos || {};
    const doc = venta.documentTotals || {};
    const filas = (venta.items || []).map(it => {
      const cantidad = Number(it.u) || Number(it.c) || 1;
      const unitario = it.u && it.pu != null ? Number(it.pu) : Number(it.p) / cantidad;
      return '<tr><td>' + (it.codigo ? '<small>' + safe(it.codigo) + '</small>' : '') +
        safe(it.concepto || it.m || 'Trabajo') + '</td><td>' + decimal.format(cantidad) + '</td><td>' +
        precio.format(unitario) + '</td><td>' + importe.format(it.p) + '</td></tr>';
    }).join('');
    const subtotal = (venta.items || []).reduce((suma, it) => suma + Number(it.p || 0), 0);
    const descuento = doc.useDiscount ? subtotal * Number(doc.discountPct || 0) / 100 : 0;
    const impuesto = doc.useTax ? (subtotal - descuento) * Number(doc.taxPct || 0) / 100 : 0;
    let resumen = '';
    if (descuento || impuesto) resumen += filaTotal('Subtotal', subtotal);
    if (descuento) resumen += filaTotal('Descuento ' + decimal.format(doc.discountPct) + ' %', -descuento);
    if (impuesto) resumen += filaTotal('Impuesto ' + decimal.format(doc.taxPct) + ' %', impuesto);
    resumen += filaTotal('Total', venta.total, true) + filaTotal('Cobrado', venta.abono || 0) +
      filaTotal('Por cobrar', Math.max(0, redondear(venta.total - (venta.abono || 0))));
    const referencia = venta.origenDocumento;
    const detalles = [venta.ordenCompra ? 'Orden de compra · ' + venta.ordenCompra : '',
      referencia && referencia.numero ? (referencia.tipo === 'entrega' ? 'Nota de entrega' : 'Presupuesto') + ' · ' + referencia.numero : ''];
    return '<article class="ef-hoja"><header><div><small>FACTURA DE VENTA</small><h2>N.º ' + safe(venta.numeroFactura) +
      '</h2></div><strong>' + safe(fechaCorta(venta.fecha)) + '</strong></header><div class="ef-partes">' +
      identificacion('Emitida por', [emisor.name, emisor.taxId && 'RIF · ' + emisor.taxId, emisor.address, emisor.phone, emisor.email]) +
      identificacion('Cliente', [cliente.name || venta.cliente, cliente.company, cliente.id && 'Cédula / RIF · ' + cliente.id,
        cliente.phone || venta.whatsapp, cliente.email]) + '</div>' +
      (detalles.some(Boolean) ? '<p class="ef-referencia">' + detalles.filter(Boolean).map(safe).join(' &nbsp; · &nbsp; ') + '</p>' : '') +
      '<table><thead><tr><th>Detalle</th><th>Cant.</th><th>Precio unit. US$</th><th>Importe US$</th></tr></thead><tbody>' + filas +
      '</tbody></table><div class="ef-totales">' + resumen + '</div>' +
      (venta.tasaFactura > 0 ? '<p class="ef-equivalencia">Equivalente a la fecha de venta · Bs. ' +
        importe.format(venta.total * venta.tasaFactura) + ' (Bs. ' + precio.format(venta.tasaFactura) + ' por US$)</p>' : '') +
      (venta.documentNotes ? '<p class="ef-notas">' + safe(venta.documentNotes) + '</p>' : '') + '</article>';
  }
  const estilos = document.createElement('style');
  estilos.textContent = `
    .ef-dialogo{color:#29232d;background:#fbf9f6;border:1px solid #d6ccc4;border-radius:18px;padding:0;width:min(760px,94vw);max-width:94vw;max-height:90dvh;overflow:auto;margin:auto;box-shadow:0 22px 80px #21152940;font:15px/1.5 system-ui,sans-serif}
    .ef-dialogo::backdrop{background:#24172f78}
    .ef-acciones{background:#fbf9f6;border-bottom:1px solid #ded4ce;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px}
    .ef-acciones button{min-height:42px;background:white;color:#382541;border:1px solid #cfc5d5;border-radius:8px;padding:8px 16px;font:600 14px system-ui;cursor:pointer}
    .ef-acciones button.ef-imprimir{color:white;background:#9a3c07;border-color:#9a3c07}
    .ef-hoja{background:white;color:#231d27;padding:clamp(15px,4vw,44px);text-align:left;font:14px/1.5 system-ui,sans-serif}
    .ef-hoja header,.ef-totales>div{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
    .ef-hoja header{border-bottom:3px solid #c85513;padding-bottom:15px}.ef-hoja header small{color:#9a3c07;font-weight:760;letter-spacing:.08em}
    .ef-hoja h2,.ef-hoja h3{color:#362140;line-height:1.15;margin:2px 0 7px}
    .ef-hoja h2{font-size:clamp(23px,4vw,36px)}.ef-hoja h3{font-size:13px;color:#715174}
    .ef-partes{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0;overflow-wrap:anywhere}
    .ef-referencia,.ef-notas,.ef-equivalencia{overflow-wrap:anywhere;white-space:pre-line;font-size:13px}.ef-equivalencia{text-align:right;color:#554858}
    .ef-hoja table{width:100%;border-collapse:collapse;color:inherit;font:inherit;table-layout:fixed}
    .ef-hoja th,.ef-hoja td{padding:8px 4px;border-bottom:1px solid #ddd3ca;text-align:right;overflow-wrap:anywhere;vertical-align:top}
    .ef-hoja th{font-size:12px;color:#554858}.ef-hoja th:first-child,.ef-hoja td:first-child{width:43%;text-align:left}
    .ef-hoja th:nth-child(2){width:13%}.ef-hoja td small{display:block;color:#715174}
    .ef-totales{margin:18px 0 0 auto;width:min(290px,100%);break-inside:avoid}
    .ef-totales>div{padding:4px 0}.ef-total{font-size:19px;border-bottom:1px solid #cbbeb3}
    @media(max-width:480px){.ef-dialogo{width:98vw;max-width:98vw}.ef-hoja{font-size:12px}.ef-acciones button{padding:7px 10px}.ef-hoja th{font-size:10px}}
    @page estudioFactura{size:letter;margin:15mm}
    @media print{
      html:has(.ef-dialogo[open]),body:has(.ef-dialogo[open]){page:estudioFactura;margin:0!important;padding:0!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important}
      body:has(.ef-dialogo[open])>*:not(.ef-dialogo){display:none!important}
      dialog.ef-dialogo[open],dialog.ef-dialogo[open] *{visibility:visible!important}
      dialog.ef-dialogo[open]{display:block!important;position:static!important;width:100%!important;max-width:none!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important;overflow:visible!important}
      dialog.ef-dialogo[open]::backdrop,dialog.ef-dialogo[open] .ef-acciones{display:none!important}
      .ef-hoja{padding:0!important;background:white!important}.ef-hoja thead{display:table-header-group}.ef-hoja tr,.ef-partes{break-inside:avoid}
    }`;
  document.head.append(estilos);

  window.verFacturaEstudio = function (id) {
    const venta = (S.ventas || []).find(v => String(v.id) === String(id));
    if (!venta || !venta.numeroFactura) {
      toast('Esta venta aún no tiene número de factura.');
      return;
    }
    let dialogo = document.getElementById('estudioFactura');
    if (!dialogo) {
      dialogo = document.createElement('dialog');
      dialogo.className = 'ef-dialogo';
      dialogo.id = 'estudioFactura';
      document.body.append(dialogo);
    }
    dialogo.setAttribute('aria-label', 'Factura ' + venta.numeroFactura);
    dialogo.innerHTML = '<div class="ef-acciones"><button type="button" data-cerrar>Cerrar</button>' +
      '<button type="button" class="ef-imprimir">Imprimir / Guardar PDF</button></div>' + cuerpoFactura(venta);
    dialogo.querySelector('[data-cerrar]').onclick = () => dialogo.close();
    dialogo.querySelector('.ef-imprimir').onclick = () => window.print();
    if (!dialogo.open) dialogo.showModal();
  };
  function botonFactura(id, pequeno) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = pequeno ? 'btn bs bsm' : 'btn bp';
    boton.textContent = pequeno ? 'Factura' : 'Abrir factura';
    boton.onclick = () => window.verFacturaEstudio(id);
    return boton;
  }
  const mostrarVenta = window.postVentaModal;
  window.postVentaModal = function (venta) {
    mostrarVenta(venta);
    const primerBoton = document.querySelector('#formBody button');
    if (primerBoton) primerBoton.before(botonFactura(venta.id, false));
  };
  const historial = window.rHistorial;
  window.rHistorial = function (contenedor) {
    historial(contenedor);
    for (const recibo of contenedor.querySelectorAll('button[onclick^="showRec("]')) {
      const id = /^showRec\((\d+)\)$/.exec(recibo.getAttribute('onclick'));
      if (id) recibo.before(botonFactura(id[1], true));
    }
  };
}());
