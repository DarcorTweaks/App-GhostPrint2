/* Operaciones locales de GhostPrint Estudio. Todos los movimientos relacionados
   con una compra se confirman juntos en el almacén del espacio de revisión. */
(function () {
  "use strict";
  const cents = value => Math.round(Number(value) * 100);
  const amount = value => cents(value) / 100;
  const dateOK = value => /^\d{4}-\d{2}-\d{2}$/.test(value);
  const code = () => crypto.randomUUID();
  const read = id => String($(id)?.value || "").trim();
  const ref = (collection, id) => db.collection(collection).doc(String(id));
  const fail = error => toast(error.message || "No se pudo guardar el cambio.", "#bf3731");

  function number(value, label, optional = false) {
    const raw = String(value ?? "").trim().replace(",", ".");
    if (optional && !raw) return 0;
    const result = Number(raw);
    if (!raw || !Number.isFinite(result) || result < 0) throw Error("Revisa " + label + ".");
    return result;
  }

  function payment(value, label) {
    const result = number(value, label);
    if (Math.abs(result - amount(result)) > 0.000001 || !Number.isSafeInteger(cents(result))) {
      throw Error("Usa hasta dos decimales para " + label + ".");
    }
    return amount(result);
  }

  window.estudioCostoEmitido = function (line, material) {
    if (material) line.costoMaterialEmitido = n(line.c) * n(material.costoUnitario);
  };
  const previousCost = window.itemCost;
  window.itemCost = function (line) {
    return Number.isFinite(line.costoMaterialEmitido) ? line.costoMaterialEmitido : previousCost(line);
  };
  const previousAverage = window.avgCost;
  window.avgCost = function (key) {
    const material = S.inventario?.[key];
    return material && Number.isFinite(material.costoUnitario) ? material.costoUnitario : previousAverage(key);
  };

  function expenseForPurchase(purchase, entry) {
    return {id:entry.pid, compraId:purchase.id, abonoPid:entry.pid, origen:"compra", cat:"INSUMOS",
      desc:"Pago a proveedor · " + (purchase.proveedor || purchase.m), fecha:entry.fecha, monto:entry.monto};
  }
  function addPayment(tx, purchase, entry) {
    purchase.historialAbonos = (purchase.historialAbonos || []).concat(entry);
    purchase.abono = amount(n(purchase.abono) + entry.monto);
    tx.set(ref("gastos", entry.pid), expenseForPurchase(purchase, entry));
  }
  let savingPurchase = false;
  window.saveCompra = async function () {
    if (savingPurchase) return;
    savingPurchase = true;
    try {
      const materialKey = read("cMat");
      const qty = number(read("cCant"), "la cantidad");
      const cost = payment(read("cCosto"), "el costo total");
      const paid = $("cPagoComp")?.checked ? cost : payment(read("cAbono") || "0", "el abono");
      const retail = read("cDetal"), wholesale = read("cMayor");
      const date = read("cDate");
      if (!materialKey || qty <= 0) throw Error("Selecciona el material e indica una cantidad positiva.");
      if (!dateOK(date)) throw Error("Selecciona la fecha de la compra.");
      if (paid > cost) throw Error("El abono supera el costo de la compra.");
      const purchase = {id:code(), m:materialKey, c:qty, costo:cost, f:date, abono:0,
        proveedor:read("cProv").toUpperCase(), historialAbonos:[]};
      await db.runTransaction(async tx => {
        const meta = (await tx.get(DOC)).data() || {};
        const inventory = meta.inventario || {}, material = inventory[materialKey];
        if (!material) throw Error("El material ya no está en el catálogo.");
        const previousStock = Math.max(0, n(material.stock));
        material.costoUnitario = (previousStock * n(material.costoUnitario) + cost) / (previousStock + qty);
        material.stock = Math.round((n(material.stock) + qty) * 1e6) / 1e6;
        if (retail) material.precioDetal = number(retail, "el precio detal");
        if (wholesale) material.precioMayor = number(wholesale, "el precio mayorista");
        const record = {...purchase};
        if (paid) addPayment(tx, record, {pid:"p-" + purchase.id, fecha:date, monto:paid, nota:"Pago inicial"});
        tx.set(ref("compras", record.id), record);
        tx.set(DOC, {inventario:inventory}, {mergeFields:["inventario"]});
      });
      render();
      toast(paid < cost ? "Stock cargado. Saldo al proveedor $" + money(cost-paid) : "Compra y pago registrados.");
    } catch (error) { fail(error); }
    finally { savingPurchase = false; }
  };

  function payPurchases(purchases, full) {
    if (!purchases.length) return;
    const outstanding = amount(purchases.reduce((sum, c) => sum + compraDebt(c), 0));
    if (!outstanding) return toast("La compra ya está pagada.");
    const fields = full ? [] : [{id:"monto", label:"Monto a abonar (USD)", type:"number", step:"0.01"}];
    fields.push({id:"fecha", label:"Fecha del pago", type:"date", value:today()});
    const operation = code();
    let pending = false;
    openForm({title:full ? "Liquidar compra" : "Pagar a proveedor",
      sub:(purchases[0].proveedor || "Sin proveedor") + " · Saldo $" + money(outstanding),
      fields, saveLabel:full ? "Pagar $" + money(outstanding) : "Registrar abono",
      onSave:async values => {
        if (pending) return false;
        pending = true;
        try {
          const requested = full ? outstanding : payment(values.monto, "el monto a pagar");
          if (!dateOK(values.fecha) || !requested || requested > outstanding) throw Error("Revisa el monto y la fecha del pago.");
          await db.runTransaction(async tx => {
            const fresh = [];
            for (const source of purchases) {
              const purchase = (await tx.get(ref("compras", source.id))).data();
              if (!purchase) throw Error("Una compra cambió. Abre de nuevo el saldo.");
              fresh.push(purchase);
            }
            if (fresh.some(c => (c.historialAbonos || []).some(p => p.operacion === operation))) return;
            const available = fresh.reduce((sum, c) => sum + cents(compraDebt(c)), 0);
            let remaining = cents(requested);
            if (remaining > available || (full && remaining !== available)) throw Error("El saldo cambió. Abre de nuevo la compra.");
            for (const purchase of fresh) {
              const portion = Math.min(remaining, cents(compraDebt(purchase)));
              if (!portion) continue;
              addPayment(tx, purchase, {pid:"p-" + operation + "-" + purchase.id, operacion:operation, fecha:values.fecha,
                monto:portion / 100, nota:full ? "Liquidación" : "Abono"});
              tx.set(ref("compras", purchase.id), purchase);
              remaining -= portion;
            }
          });
          toast("Pago al proveedor registrado.");
        } catch (error) { fail(error); return false; }
        finally { pending = false; }
      }});
  }
  const byId = id => (S.compras || []).filter(c => String(c.id) === String(id));
  window.abonarCompra = id => payPurchases(byId(id), false);
  window.liquidarCompra = id => payPurchases(byId(id), true);
  window.abonarProveedor = name => payPurchases(deudasProveedores().find(p => p.nombre === name)?.compras || [], false);

  async function cancelPayment(purchaseId, pid, expenseId, total) {
    if (!pid || !confirm("¿Anular el pago de $" + money(total) + " y reabrir el saldo al proveedor?")) return;
    try {
      await db.runTransaction(async tx => {
        const purchaseRef = ref("compras", purchaseId), expenseRef = ref("gastos", expenseId);
        const purchase = (await tx.get(purchaseRef)).data(), expense = (await tx.get(expenseRef)).data();
        const entry = purchase?.historialAbonos?.find(item => item.pid === pid);
        if (!entry && !expense) return;
        if (!entry || !expense || expense.abonoPid !== pid) throw Error("No se encontró el movimiento vinculado.");
        purchase.abono = amount(n(purchase.abono) - n(entry.monto));
        purchase.historialAbonos = purchase.historialAbonos.filter(item => item.pid !== pid);
        tx.set(purchaseRef, purchase);
        tx.delete(expenseRef);
      });
      toast("Pago anulado. Se actualizó la deuda.");
    } catch (error) { fail(error); }
  }
  window.delAbonoCompra = (id, index) => {
    const purchase = byId(id)[0], entry = purchase?.historialAbonos?.[index];
    const expense = entry && (S.gastos || []).find(g => g.abonoPid === entry.pid && String(g.compraId) === String(id));
    if (expense) return cancelPayment(id, entry.pid, expense.id, entry.monto);
  };
  window.anularPagoProveedor = id => {
    const expense = (S.gastos || []).find(g => String(g.id) === String(id));
    if (expense) return cancelPayment(expense.compraId, expense.abonoPid, expense.id, expense.monto);
  };

  function stockAudit() {
    const rows = Object.entries(S.inventario || {}).map(([key, material]) => {
      const bought = (S.compras || []).reduce((sum, c) => sum + (c.m === key ? n(c.c) : 0), 0);
      const used = (S.ventas || []).reduce((sum, v) => sum + (v.items || []).reduce((s, i) => s + (i.mat_key === key ? n(i.c) : 0), 0), 0);
      const adjustments = n(material.ajusteStock), loss = n(material.mermaAcumulada);
      const expected = n(material.stockInicial) + bought + adjustments - used - loss;
      return {material, key, bought, used, adjustments, loss, expected, difference:n(material.stock) - expected};
    });
    return rows.sort((a,b) => Math.abs(b.difference) - Math.abs(a.difference));
  }
  window.rCuadre = app => {
    const rows = stockAudit(), conflicts = rows.filter(row => Math.abs(row.difference) > 1e-6).length;
    const qty = x => Number(x).toLocaleString("es-VE", {maximumFractionDigits:4});
    const title = '<div class="sec"><div><div class="ps">Inventario</div><div class="pt">Cuadre de stock</div></div></div>';
    app.innerHTML = title + (rows.length ? '<div class="c"><strong>' + (conflicts ? conflicts + " diferencias por revisar" : "Las existencias cuadran") + '</strong></div>' :
      '<div class="c"><p>El cuadre aparecerá al cargar tu primer material.</p><button class="btn bp" onclick="go(\'catalogo\')">Abrir catálogo</button></div>') +
      rows.map(r => '<details class="c business-details"><summary><strong>' + safe(r.material.nombre || r.key) +
      '</strong> · ' + qty(r.material.stock) + ' ' + safe(r.material.unidad || "ud") +
      (Math.abs(r.difference) > 1e-6 ? " · Diferencia " + qty(r.difference) : " · Cuadra") +
      '</summary>' + [["Inicial",r.material.stockInicial],["Comprado",r.bought],["Ajustes",r.adjustments],["Consumido",r.used],
        ["Merma",r.loss],["Esperado",r.expected]].map(([label,v]) =>
        '<div class="profitline"><span>' + label + '</span><strong>' + qty(n(v)) + '</strong></div>').join("") + '</details>').join("");
  };
  window.merma = function(key) {
    const material = S.inventario?.[key];
    if (!material) return;
    let pending = false;
    openForm({title:"Registrar merma",sub:material.nombre || key,saveLabel:"Descontar merma",
      fields:[{id:"cantidad",label:"Cantidad perdida (" + safe(material.unidad || "ud") + ")",type:"number",step:"any"}],
      onSave:async v => {
        if (pending) return false;
        pending = true;
        try {
          const qty = number(v.cantidad, "la cantidad perdida");
          await db.runTransaction(async tx => {
            const meta = (await tx.get(DOC)).data() || {}, inv = meta.inventario || {}, m = inv[key];
            if (!qty || !m || qty > n(m.stock)) throw Error("La cantidad debe estar entre cero y el stock disponible.");
            m.stock = n(m.stock) - qty;
            m.mermaAcumulada = n(m.mermaAcumulada) + qty;
            tx.set(DOC, {inventario:inv}, {mergeFields:["inventario"]});
          });
          toast("Merma descontada del stock.");
        } catch (error) { fail(error); return false; }
        finally { pending = false; }
      }});
  };

  window.nuevoPeriodo = window.mesNuevo = async function() {
    if (!confirm("¿Mostrar en Inicio los movimientos a partir de hoy?")) return;
    try {
      await DOC.set({inicioPeriodo:today()},{mergeFields:["inicioPeriodo"]});
      toast("Período actualizado."); go("inicio");
    } catch (error) { fail(error); }
  };

  window.exportBK = async function() {
    try {
      const backup = await EstudioDatos.exportar();
      const blob = new Blob([JSON.stringify(backup)], {type:"application/json;charset=utf-8"});
      const url = URL.createObjectURL(blob), link = document.createElement("a");
      link.href = url; link.download = "GhostPrint-Estudio-2027-" + today() + ".json";
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast("Respaldo preparado para descargar.");
    } catch (error) { fail(error); }
  };
  function assertBackup(data) {
    const record = object => object && typeof object === "object" && !Array.isArray(object);
    if (data?.formato !== "ghostprint-estudio-2027" || data.version !== 1 ||
      !record(data.colecciones) || !record(data.documentos)) throw Error("Selecciona un respaldo de GhostPrint Estudio 2027.");
    const sets = data.colecciones;
    if (!["sistema","ventas","compras","gastos","comprasUSDT"].every(k => record(sets[k]))) {
      throw Error("Faltan secciones del respaldo.");
    }
    const validNumber = n => typeof n === "number" && Number.isFinite(n) && n >= 0;
    for (const [key, v] of Object.entries(sets.ventas)) {
      if (!record(v) || String(v.id) !== key || !validNumber(v.total) || !validNumber(v.abono) ||
        cents(v.abono) > cents(v.total) || !Array.isArray(v.items)) throw Error("Hay una venta con datos incompletos.");
    }
    for (const [key,c] of Object.entries(sets.compras)) {
      if (!record(c) || String(c.id) !== key || !validNumber(c.costo) || !validNumber(c.c) ||
        !validNumber(c.abono) || cents(c.abono) > cents(c.costo)) throw Error("Hay una compra con datos incompletos.");
    }
    for (const [key,g] of Object.entries(sets.gastos)) {
      if (!record(g) || String(g.id) !== key || !validNumber(g.monto)) throw Error("Hay un gasto con datos incompletos.");
    }
    for (const [key,u] of Object.entries(sets.comprasUSDT)) {
      if (!record(u) || String(u.id) !== key || !validNumber(u.bs) || !validNumber(u.usdt)) throw Error("Hay un movimiento de USDT con datos incompletos.");
    }
  }
  window.importBK = async function(ev) {
    const input = ev.target, file = input.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      assertBackup(backup);
      if (!confirm("¿Reemplazar los datos de Estudio 2027 en este navegador con este respaldo de " +
          Object.keys(backup.colecciones.ventas).length + " venta(s)?")) return;
      await EstudioDatos.restaurar(backup);
      location.reload();
    } catch (error) { fail(error); }
    finally { input.value = ""; }
  };
})();
