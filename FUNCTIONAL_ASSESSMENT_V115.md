# Entreno PRO · Evaluación funcional · Validación V114 y versión V115

**Base de la versión:** V114, publicada 31/12/2026, commit ecf043bc5ea684411daebe46c471f0ed7341b298. Respaldo de V114 `backup/pre-v115-functional-20261231`. Publicación V115 autorizada; no desplegar reglas Firestore.

## Validación de V114
- Chromium real en GitHub Actions, solo en una página aislada que usa los estilos de producción y los módulos `functional.js` y `vault.js`; 320×640, 390×844, 768×1024, 1280×800, claro y oscuro. Sin desbordamiento horizontal, controles de cierre disponibles. [Prueba y capturas ficticias](https://github.com/shumb71/Boyle/actions/runs/52948219757).
- Se verificaron formularios, rechazo de registros incompletos, guardado, Test–Retest, descarga y restauración cifradas, clave errónea y conservación de datos al recibir permiso denegado, fusión y borrado en dos contextos de navegador independientes con backend simulado. No se conectó a Firestore real.
- La captura de reglas del 29/12/2026 no incluía la subcolección `evaluacion`. Verificar las reglas vigentes y añadir únicamente el bloque de [propuesta](FIRESTORE_EVALUATION_PROPOSAL.md) si falta. No se ha desplegado ningún cambio de seguridad.

## Correcciones V115
- Al iniciar Test–Retest, la observación inicial y el correctivo aparecen arriba, sin repetir la misma ficha histórica. Un botón lleva al campo del resultado posterior. No modifica la comparación, la regla de mismo montaje, las dosis ni la estructura de datos.
- En Lumbar, la sección desplegable «Observar la tolerancia cotidiana» se basa en Stuart McGill, *El mecánico de la espalda*, traducción española del original ©2015, pp. 56–57 (cap. 5), 60–62 (cap. 6), revisadas en el ejemplar aportado. Se propone anotar actividades habituales ya toleradas versus las que agravan, localización, evolución durante el día y qué alivia, sin provocar síntomas. Esto adapta el registro existente; no reproduce las preguntas del libro ni propone diagnósticos ni nuevas maniobras clínicas. El paquete de vídeos [oficial](https://www.backfitpro.com/books/back-mechanic-the-mcgill-method-to-fix-back-pain/) no confirma una nueva edición textual. Se distingue de las otras obras de McGill.
- No se desbloquean las referencias de 55/60° ni el capítulo de `Low Back Disorders` 4.ª edición (©2026) o `Ultimate Back Fitness and Performance` 6.ª (2017); faltan textos actuales. Sin cambios en entreno, Trail o Recovery.

## Validación pendiente
La prueba de navegador no equivale a un móvil físico/Safari ni a una cuenta real. El emulador de Firestore se ejecuta en proyecto ficticio y reproduce la captura anterior más el bloque propuesto, no las reglas activas del usuario. Tras revisar y autorizar el bloque actual, probar un registro legítimo y su sincronización en dos dispositivos con la misma cuenta y clave, guardando antes una copia cifrada.
