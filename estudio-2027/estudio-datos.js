/* Contabilidad local de Estudio. Una transacción de IndexedDB confirma juntas
   la venta, sus existencias y la reserva de su número de factura. */
(function () {
  'use strict';
  const databaseName = 'GhostPrint.Estudio.2027.v1';
  const prefix = databaseName + ':';
  const storeName = 'contabilidad';
  const metadataKey = 'datos_principales';
  const allowed = ['sistema', 'ventas', 'compras', 'gastos', 'comprasUSDT'];
  const observers = new Set();
  let generation;
  const peer = typeof BroadcastChannel === 'function' ? new BroadcastChannel(databaseName) : null;
  const copy = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
  const freshId = () => crypto.randomUUID();
  const freshBook = () => ({
    generation: 'inicial',
    revision: 0,
    tables: {
      sistema: {datos_principales: {ventas: [], servicios: [], servicioFichas: {}, productos: [], inventario: {}, empleados: [],
        tasaBCV: 0, tasaBinance: 0, metaMensual: 0, facturaCounter: 1, saldoInicial: 0, fondoReset: true}},
      ventas: {}, compras: {}, gastos: {}, comprasUSDT: {}
    }
  });
  const safeKey = key => typeof key === 'string' && !!key && !['__proto__', 'constructor', 'prototype'].includes(key);
  const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const database = new Promise((resolve, reject) => {
    if (!window.indexedDB) throw Error('Este navegador no permite guardar el estudio local.');
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });

  function collectionSnapshot(book, name) {
    const docs = Object.keys(book.tables[name]).map(id => documentSnapshot(book, {name, id}));
    return {docs, empty: !docs.length, size: docs.length, metadata: {fromCache: false}, forEach(fn) {docs.forEach(fn);}};
  }
  function documentSnapshot(book, ref) {
    const value = copy(book.tables[ref.name][ref.id]);
    return {id: ref.id, exists: value !== undefined, data: () => copy(value)};
  }
  function takeSnapshot(book, ref) {
    return ref.id === undefined ? collectionSnapshot(book, ref.name) : documentSnapshot(book, ref);
  }
  async function read() {
    const handle = await database;
    return new Promise((resolve, reject) => {
      const request = handle.transaction(storeName).objectStore(storeName).get('libro');
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || freshBook());
    });
  }
  function deliver(book) {
    generation = book.generation;
    for (const item of observers) {
      if (item.revision >= book.revision) continue;
      item.revision = book.revision;
      const raw = item.ref.id === undefined ? book.tables[item.ref.name] : book.tables[item.ref.name][item.ref.id];
      const token = JSON.stringify(raw);
      if (item.fingerprint === token) continue;
      item.fingerprint = token;
      try { item.next(takeSnapshot(book, item.ref)); } catch(e) { console.error('No se pudo dibujar la vista',e); }
    }
  }
  function refresh() { return read().then(deliver); }
  if (peer) peer.onmessage = refresh;
  window.addEventListener('storage', event => {
    if (event.key === prefix + 'cambio') refresh();
  });
  const ready = read().then(book => { generation = book.generation; });

  function listen(ref, next, error) {
    const item = {ref, next, revision: -1, fingerprint: null};
    observers.add(item);
    refresh().catch(failure => { if (error) error(failure); });
    return () => observers.delete(item);
  }
  function transaction(work) {
    return database.then(handle => new Promise((resolve, reject) => {
      const event = handle.transaction(storeName, 'readwrite');
      const table = event.objectStore(storeName);
      const readBook = table.get('libro');
      let result, thrown, book, changed = false;
      event.onabort = () => reject(thrown || event.error || Error('La operación se canceló.'));
      event.oncomplete = () => {
        if (changed) {
          deliver(book);
          if (peer) peer.postMessage(book.revision);
          else try { localStorage.setItem(prefix+'cambio',String(book.revision)); } catch (_) {}
        }
        resolve(result);
      };
      readBook.onsuccess = () => {
        book = readBook.result || freshBook();
        function set(ref, data, options) {
          if (!isObject(data)) throw Error('El registro debe ser un objeto.');
          const docs = book.tables[ref.name];
          const next = options && (options.merge || options.mergeFields) ? {...docs[ref.id]} : {};
          const keys = options && options.mergeFields || Object.keys(data);
          for (const key of keys) {
            if (!safeKey(key)) throw Error('Campo incorrecto.');
            next[key] = copy(data[key]);
          }
          if (JSON.stringify(docs[ref.id]) === JSON.stringify(next)) return;
          docs[ref.id] = next;
          changed = true;
        }
        const tx = {
          get: async ref => takeSnapshot(book, ref), set,
          update(ref, data) {
            if (!Object.hasOwn(book.tables[ref.name], ref.id)) throw Error('El registro ya no existe.');
            set(ref, data, {merge: true});
          },
          delete(ref) {
            if (Object.hasOwn(book.tables[ref.name], ref.id)) {
              delete book.tables[ref.name][ref.id]; changed = true;
            }
          }
        };
        // Los callbacks de negocio esperan únicamente tx.get (microtareas). No
        // se hacen peticiones de red durante la transacción del navegador.
        Promise.resolve().then(() => work(tx, book)).then(value => {
          result = value;
          if (changed || value === swapBook) {
            changed = true;
            book.revision++;
            table.put(book, 'libro');
          }
        }).catch(error => {
          thrown = error;
          try { event.abort(); } catch (_) { reject(error); }
        });
      };
    }));
  }
  function collection(name) {
    if (!allowed.includes(name)) throw Error('Colección desconocida.');
    const ref = {name};
    return {
      get: () => read().then(book => takeSnapshot(book, ref)),
      onSnapshot: (next, error) => listen(ref, next, error),
      doc(identifier) {
        const id = identifier === undefined ? freshId() : String(identifier);
        if (!safeKey(id)) throw Error('Código de registro incorrecto.');
        const ref = {name, id};
        return Object.assign(ref, {
          get: () => read().then(book => documentSnapshot(book, ref)),
          set: (data, options) => transaction(tx => tx.set(ref, data, options)),
          update: data => transaction(tx => tx.update(ref, data)),
          delete: () => transaction(tx => tx.delete(ref)),
          onSnapshot: (next, error) => listen(ref, next, error)
        });
      }
    };
  }

  // Las pantallas del cotizador usan una API síncrona. Cada restauración crea
  // otra generación de claves y activa esa generación con el libro contable.
  function documentPrefix(gen) {
    if (gen === undefined) throw Error('Espera a que termine la carga local.');
    return prefix + 'documentos:' + gen + ':';
  }
  function documentKeys(gen) {
    const base = documentPrefix(gen);
    return Object.keys(localStorage).filter(key => key.startsWith(base)).map(key => key.slice(base.length));
  }
  const storage = {
    getItem: key => localStorage.getItem(documentPrefix(generation) + key),
    setItem: (key, value) => localStorage.setItem(documentPrefix(generation) + key, value),
    removeItem: key => localStorage.removeItem(documentPrefix(generation) + key),
    key: index => documentKeys(generation)[index] || null,
    get length() { return documentKeys(generation).length; }
  };
  const swapBook = Symbol('restaurar');
  async function exportar() {
    const book = await read();
    const documentos = Object.fromEntries(documentKeys(book.generation).map(key =>
      [key, localStorage.getItem(documentPrefix(book.generation) + key)]));
    return {formato: 'ghostprint-estudio-2027', version: 1, colecciones: book.tables, documentos};
  }
  async function restaurar(backup) {
    if (!isObject(backup) || backup.formato !== 'ghostprint-estudio-2027' || backup.version !== 1 ||
        !isObject(backup.colecciones) || !isObject(backup.documentos)) throw Error('Archivo de Estudio 2027 inválido.');
    const {colecciones, documentos} = backup;
    if (Object.keys(colecciones).length !== allowed.length ||
        !allowed.every(name => isObject(colecciones[name]) && Object.entries(colecciones[name]).every(([id, v]) => safeKey(id) && isObject(v))) ||
        !isObject(colecciones.sistema[metadataKey]) ||
        !Object.entries(documentos).every(([k,v]) => safeKey(k) && typeof v === 'string')) throw Error('El respaldo está incompleto.');
    const next = freshId();
    const base = documentPrefix(next);
    const previous = await read();
    const staged = [];
    try {
      for (const [key,value] of Object.entries(documentos)) {
        localStorage.setItem(base+key, value);
        staged.push(base+key);
      }
      await transaction((tx, book) => {
        if (book.revision !== previous.revision) throw Error('Los datos cambiaron mientras restaurabas. Vuelve a intentarlo.');
        book.tables = copy(colecciones);
        book.generation = next;
        return swapBook;
      });
    } catch(error) {
      staged.forEach(key => localStorage.removeItem(key));
      throw error;
    }
    // Después del commit la generación previa ya no es parte del libro activo.
    documentKeys(previous.generation).forEach(key => localStorage.removeItem(documentPrefix(previous.generation)+key));
  }
  window.EstudioDatos = {db: {collection, runTransaction: fn => transaction(tx => fn(tx))}, storage, ready, exportar, restaurar};
})();
