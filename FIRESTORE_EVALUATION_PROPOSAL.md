# Evaluación funcional V114 — autorización Firestore (propuesta, no desplegada)
La captura del 29/12/2026 muestra reglas específicas para `/usuarios_v2/{uid}` y sus subcolecciones `sesiones`, `sets`, `planning`, `sensores`. La V114 usa exclusivamente `/usuarios_v2/{uid}/evaluacion/v1`, que las reglas mostradas no autorizan. La autorización del documento padre no se hereda por subcolecciones. Antes de aplicar, verificar el estado vigente; no sustituir reglas completas ni modificar las de sensores/entrenos/GPS.

Dentro del bloque existente `match /usuarios_v2/{uid} { ... }`, añadir como bloque hermano de `match /sensores/{provider}`:

```javascript
match /evaluacion/v1 {
  allow get: if request.auth != null && request.auth.uid == uid;
  allow create, update: if request.auth != null
    && request.auth.uid == uid
    && request.resource.data.keys().hasOnly(['box'])
    && request.resource.data.box is string
    && request.resource.data.box.size() > 0
    && request.resource.data.box.size() <= 940000;
  allow list, delete: if false;
}
```

La aplicación usa una transacción `get`/`set`, el único campo `box` y un máximo de 940000 caracteres ASCII en el envoltorio cifrado. `delete` no es necesario: una eliminación individual modifica el paquete cifrado conservando tombstones para sincronización de dispositivos. Las reglas no prueban criptográficamente que `box` esté cifrado; el cliente cifra y verifica con AES-GCM y clave del propietario, y rechaza cajas incompatibles. No copiar datos reales a otro entorno ni usar el Admin SDK para un ensayo de permisos (lo eludiría).

Pruebas previstas: propietario puede obtener y crear/actualizar `evaluacion/v1`; anónimo, otra cuenta, listar, borrar documento, otros IDs, campos extra, valores no string o tamaño excesivo quedan denegados. Comprobar con Rules Playground o emulador, primero anónimo y cuenta ficticia. Para validación de la aplicación, usar una cuenta de prueba o el propietario con su consentimiento y un registro real que ya desea conservar; no contaminar los datos de producción con observaciones ficticias. Verificar copia cifrada antes de sincronizar. Mantener el backup local, probar recuperación de la segunda sesión y confirmar el historial.

Referencias oficiales: https://firebase.google.com/docs/firestore/security/rules-structure y https://firebase.google.com/docs/firestore/security/rules-fields .
