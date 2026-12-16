# Boyle Warm-Up 2.0 · vEXT_086-beta.2

Rama de validación `warmup-v2-beta`. La actualización de versión afecta al título, Hoy, la referencia de la aplicación y la caché de esta rama. Sin despliegue en Pages.

## Consulta independiente

En Entreno, abre Warm-Up 2.0 o Daily Mobility y pulsa **Según el libro** sin completar la valoración. Se muestran las 22 fichas comunes y el bloque previsto de 14 ejercicios lineales o 7 laterales. Elige la otra dirección para comparar. El botón de acceso directo lleva al bloque dinámico. «Ver las 12 semanas» señala el turno previsto dentro del ciclo de 36 sesiones. La previsión sigue la paridad del contador aunque se haya hecho una sustitución manual.

Consultar no escribe en Firebase ni habilita controles de ejecución. Al volver a «Mi plan adaptado» se aplican los bloqueos y selecciones vigentes. La secuencia de referencia reúne los movimientos en el orden de exposición del libro. No implica que todos sean obligatorios.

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

Fuente cotejada con el texto y los pies de figura de *New Functional Training for Sports*, Michael Boyle, 3.ª edición (portadilla del PDF 3). Los números indican páginas del archivo de 264 páginas, no de la edición impresa. Se usó reconocimiento de texto sobre las páginas renderizadas. El PDF no se incluye en el repositorio. La beta anterior y el JSON original están en el commit `d2e7ba1`.

- Capítulo 4 (36–54). El rodillo dorsal reaparece en movilidad (50). La respiración se expresa en tiempos (45). Los 27 segundos del reloj son una conversión de interfaz. Para aductores, la descripción cuantifica los dos primeros tercios y ubica el último sin repetir la cifra (42). La beta identifica la extrapolación. La figura 4.17 corresponde al split squat, cuya ficha de movilidad continúa desactivada.
- Capítulo 5 (55–68). Se cotejaron los listados y las leyendas 5.1–5.20. No se asigna figura al cross-under ni a la región suboccipital. Frente a la referencia general de 20 yardas o metros (56), para la zancada atrás con estiramiento el autor prefiere tres repeticiones por lado (58). La secuencia lateral no hereda la distancia lineal. Se indican los tiempos de los bloques descritos en la página 64 y la pausa de la sentadilla lateral (65).
- Capítulo 13 (227–247). Secuencia general en la página 228. Las tablas 13.7–13.10 presentan fuerza para tres días y la 13.15 corresponde a acondicionamiento. No justifican asignar una progresión de calentamiento por fase. La alternancia fija y Daily Mobility son adaptaciones personales.

Las 43 fichas son consultables. Hay 60 esquemas propios para las 30 fichas elegibles en el plan adaptado. El rodillo lumbar, ambas sentadillas laterales, hip1, heel_up y ocho fichas de carrera o skipping solo se presentan como texto. Las fotos no aparecen en los espacios de las figuras de esta copia. Quedan pendientes el contraste visual de las poses y los detalles técnicos y dosis que el texto no concreta.

## Pruebas reproducibles

- `node --test tests/warmup.cjs` y `node --check warmup.js`, `node --check sw.js`.
- `node tests/activity-manager.cjs`, `node tests/energy.cjs`, `node tests/recovery.cjs` y `python -m unittest discover -s tests`.
- `CHROME=/usr/bin/chromium python tests/browser.py` con Playwright. Incluye las cuatro fases, variantes, imágenes, temporizadores, cambio de dirección, molestias, descanso y anchos de 360 y 1280 píxeles.
- `PYTHONPATH=. CHROME=/usr/bin/chromium SDK_DIR=/ruta/sdk python tests/emulator.py` con google-cloud-firestore y emulador local en 127.0.0.1:8787, proyecto demo-recovery y reglas sensors/test-only.rules. El directorio SDK contiene app.js y firestore.js de Firebase compat 10.12.0. Incluye dos clientes, 36 sesiones, duplicados, recarga y el botón de finalización. No utilizar las reglas de prueba en producción.

No se probaron OAuth de Google real, dispositivos físicos, integraciones externas en vivo, despliegue de Pages ni actualización de una PWA ya instalada.
