# GhostPrint · comprobantes compartidos

Base DarcorTweaks/App-GhostPrint2 main c13e5cccf521da1d1a7ae739f6fe0a4caee1028b. Sustituir solo index.html en una copia del repositorio. Mantener los demás recursos. El HTML conserva la configuración Firebase original. No abrirlo para pruebas sin aislar primero Auth y Firestore en un proyecto de prueba o emuladores.

## Antes de usar

1. Integrar las funciones y los dos match de firestore.rules dentro de /databases/{database}/documents. No reemplazar las reglas existentes. Revisar cualquier permiso recursivo que pueda conceder acceso en paralelo. Conservar restringidos los datos contables y el acceso a e27_sistema. Esta entrega no cambia sus permisos.
2. Desde un entorno administrativo de confianza asignar el atributo personalizado booleano gpFiscalEstudioNuevo1 a las cuentas Firebase autorizadas, conservando sus otros atributos. Renovar sesión. La autorización abarca todo estudioNuevo1 y sus períodos. El PIN local no separa usuarios que comparten una cuenta Firebase. Usar cuentas separadas si sus permisos difieren.
3. Validar en Emulator Suite acceso anónimo y sin atributo denegado, espacio incorrecto, cuenta válida, escrituras inmutables, doble vinculación concurrente y cambio de período. Probar con dos navegadores y archivos de prueba. Comprobar costos y cuotas de lecturas, escrituras y almacenamiento. No se necesita Firebase Storage.
4. En el origen web y perfil originales, abrir Fiscal y pulsar Migrar archivos locales en cada dispositivo. Confirmar el período antes de compartir las pendientes antiguas de la cuenta, que carecen de año. Se incluyen los principales y anexos de fiscalGP activo. Los años archivados no se recorren. Revisar faltantes en sus equipos de origen. Conservar originales y comprobar descargas antes de limpiar un navegador.

## Funcionamiento y límites

IndexedDB antiguo se consulta en modo de solo lectura. El ID original identifica el comprobante y SHA-256 identifica los bytes compartidos en fragmentos de hasta 700000 bytes. Repetir la migración no recrea pendientes retiradas. Dos altas manuales con IDs distintos pueden compartir contenido y conservar fichas distintas. Una carga interrumpida puede dejar fragmentos sin ficha. La publicación requiere conexión. Los binarios quedan fuera del CSV y del respaldo JSON.

Eliminar pendiente la retira de la bandeja. Quitar respaldo desvincula la referencia fiscal. No hay borrado físico ni revocación de acceso histórico para cuentas fiscales. Definir retención y limpieza administrativa considerando períodos archivados y referencias compartidas. La transición desde pendiente se protege mediante las reglas dentro de la escritura transaccional. Desactivar clientes antiguos antes de operar conjuntamente.

## Prueba local

Ejecutar node test.mjs con Node 26 desde esta carpeta. Usa funciones del HTML con Firestore, sesión y lectura local simulados. No contacta Firebase. Se verificaron sintaxis, transferencia entre dos clientes simulados, migración repetida, PDF sintético de 10 MiB, foto sintética, rechazo de formato y sesión cerrada, transición repetida, reemplazo y retiro de pendientes y vinculados, promoción de anexo y conservación de venta y saldo. No valida el SDK, reglas, IndexedDB real, OCR ni interfaz completa.

