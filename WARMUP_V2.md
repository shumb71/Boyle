# Boyle Warm-Up 2.0 · vEXT_086-beta.1

Rama de validación `warmup-v2-beta`. La actualización de versión afecta al título, Hoy, la referencia de la aplicación y la caché de esta rama. Sin despliegue en Pages.

## Validación funcional

1. Usar una cuenta de prueba y abrir Entreno en el día actual. Completar Recovery y la valoración lumbar previa. Comprobar que faltan los ejercicios si falta la valoración o la conexión.
2. En un día de fuerza con estado favorable, revisar la secuencia descendente, elegir una alternativa para los isquiotibiales y probar las dos imágenes, su ampliación, el reloj y las marcas. El cronómetro libre evita inferir segundos de una distancia, un número de pases o una dosis pendiente.
3. Probar Lineal y Lateral. El catálogo no contiene ningún lateral activo por defecto. Hay que seleccionar individualmente un movimiento tolerado o saltar el bloque. Los opcionales se guardan por sesión. Para Hang Clean hace falta confirmar dominio y tolerancia. Las aproximaciones y los ensayos son adaptaciones personales.
4. Finalizar la sesión con una serie real. Reabrir en otro navegador con la misma cuenta. Comprobar la dirección prevista y la registrada. Volver a registrar la sesión no suma otra. La alternancia personal L-A-L / A-L-A se mantiene durante las 36 sesiones y continúa por paridad. El número mostrado se reinicia cada 36.
5. En descanso, abrir Daily Mobility y registrar la valoración final. Revisar que se conservan las marcas propias y el contador de fuerza. En cualquier modo, el empeoramiento o «Molesta» activa la pausa para la fecha. La alternativa con apoyo aparece automáticamente si hay precaución lumbar.
6. Validar en los dispositivos de destino con un entorno aislado. Una copia de la web que apunte al Firebase habitual puede escribir en la cuenta utilizada.

## Datos y recuperación

El documento existente de usuario conserva sus campos. Las escrituras parciales en `warmupV3` mantienen las valoraciones, añaden las preferencias y las marcas, y usan el sufijo `_daily` en descanso. Las señales lumbares se comparten con Recovery. No se recalculan sesiones históricas.

La transacción añade `warmupCycleV2.count` y `warmupCycleV2.sessions[fecha]`. La clave por cuenta y fecha sigue el modelo de una sesión confirmada por fecha del historial. Se registra día, ordinal, dirección prevista, dirección seleccionada y si hubo cambio manual. La dirección recoge la selección, no certifica que se haya hecho cada ejercicio. La primera confirmación registrada fija la paridad. El punto de entrada es Finalizar en D1–D3 con al menos una serie de fuerza con peso o repeticiones positivos. No se cuentan aperturas, descansos, días omitidos, registros vacíos ni finalizadores aislados. Una cola local por cuenta reintenta al conectar. Requiere volver a conectar el dispositivo si el cierre quedó sin sincronizar.

La copia Git anterior es `backup/pre-warmup-v2-dae03b0` en `dae03b0c2cff9408d10a3e6d21e55d79752cb30d`. Para revertir esta entrega en una rama limpia, aplicar `git revert <commit-de-la-entrega>` y pasar las pruebas de la versión restaurada. Si se sirvió la beta, renovar la clave de caché y el parámetro del service worker. Mantener intactos los registros de usuario y los campos aditivos. La copia de Git contiene código, no una exportación de datos privados.

## Alcance bibliográfico e imágenes

Se conserva el JSON suministrado sin cambios. La fuente declarada es Michael Boyle, *New Functional Training for Sports*, 3.ª edición. Las figuras identificadas proceden del catálogo provisional. No se ha cotejado directamente el PDF ni incorporado material de otras ediciones. El tiempo respiratorio de 27 segundos es una ayuda de interfaz. La duración de Daily Mobility y la alternancia son adaptaciones personales.

De 43 fichas, 30 pueden aparecer en el plan con los filtros y selecciones adecuados. Hay 60 esquemas WebP originales para ellas. Los ensayos específicos y la alternativa conservadora reutilizan recursos de la aplicación. La decodificación y revisión visual no equivalen a validar la técnica. Se mantiene el estado pendiente de ambas poses.

Quedan fuera el rodillo lumbar, ambas sentadillas laterales, hip1, heel_up y ocho fichas de carrera o skipping. No se crearon imágenes para estas 13 fichas. Antes de publicar faltan el cotejo de técnicas y figuras del capítulo 5, dosis laterales y otras dosis incompletas, completar estiramientos y movilidad del 4 y verificar tablas del 13. No se añaden progresiones de calentamiento por fase.

## Pruebas reproducibles

- `node --test tests/warmup.cjs` y `node --check warmup.js`, `node --check sw.js`.
- `node tests/activity-manager.cjs`, `node tests/energy.cjs`, `node tests/recovery.cjs` y `python -m unittest discover -s tests`.
- `CHROME=/usr/bin/chromium python tests/browser.py` con Playwright. Incluye las cuatro fases, variantes, imágenes, temporizadores, cambio de dirección, molestias, descanso y anchos de 360 y 1280 píxeles.
- `PYTHONPATH=. CHROME=/usr/bin/chromium SDK_DIR=/ruta/sdk python tests/emulator.py` con google-cloud-firestore y emulador local en 127.0.0.1:8787, proyecto demo-recovery y reglas sensors/test-only.rules. El directorio SDK contiene app.js y firestore.js de Firebase compat 10.12.0. Incluye dos clientes, 36 sesiones, duplicados, recarga y el botón de finalización. No utilizar las reglas de prueba en producción.

No se probaron OAuth de Google real, dispositivos físicos, integraciones externas en vivo, despliegue de Pages ni actualización de una PWA ya instalada.
