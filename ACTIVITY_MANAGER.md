# Boyle Activity Manager 1.0

## Auditoría de vEXT_082-beta.1

Se revisó la revisión 48ca71b de main. Se verificó una copia Git del código y los archivos versionados antes de editar. No se exportaron datos de Firebase.

Los flujos programados ejecutan sensors.ingest y los importadores de sensors/. Los scripts antiguos de la raíz y los JSON públicos no son el canal de producción. Garmin guardaba tipo, duración redondeada, calorías, FC media y máxima e inicio GMT opcional. Descartaba ID, distancia y tiempo transcurrido. Fitbit guardaba ID, inicio y fin, tipo, duración, calorías y FC cuando estaban disponibles. La distancia diaria no equivale a la de cada entrenamiento.

Recovery2 comparaba por día, categoría, duración y proximidad del inicio, con prioridad silenciosa para Garmin. El emparejamiento uno a uno perdía fragmentos y cruces de fecha. Otras vistas consultaban directamente el registro Garmin. Los registros ocultos previamente en Fitbit se siguen respetando.

## Alcance de producción

La revisión solo incluye coincidencias a partir del 15 de diciembre de 2026 a las 18:48:12 UTC. Se toma el inicio de la actividad, en su defecto el fin y, si faltan ambos, solo fechas posteriores al día de activación. La fecha de descarga no modifica este criterio. Recovery sigue aplicando su función anterior a las sesiones históricas.

## Criterios

- El reloj de las tarjetas usa la zona local del navegador. La fecha es la del historial del proveedor. Garmin calcula el fin a partir del tiempo transcurrido o, en su defecto, de la duración. Fitbit conserva el día de finalización si está disponible.
- El solapamiento divide la intersección por el intervalo más corto. Sin hora fiable se exige el mismo día y al menos una métrica similar si coincide el deporte conocido, o dos en los demás casos. Tolerancias relativas iniciales de 22 % en distancia y duración, 12 % en FC y 35 % en calorías. Requieren validación personal.
- La preferencia automática exige dos registros, mismo deporte reconocido, horas de inicio y fin presentes, duración similar y concordancia en las demás métricas comparables. Los tramos se resuelven por grupo. Si se aplaza, se prioriza Garmin provisionalmente salvo exclusión previa.
- Las sesiones de sensores aportan minutos y frecuencia. El volumen de fuerza y la carga interna siguen dependiendo de las series y el RPE introducidos en Boyle. La fatiga externa es una aproximación por minutos ponderados de tres días. En recuperación buena, 45 minutos de cardio hoy, 150 en tres días o 120 ponderados sugieren recuperación suave en cardio automático. Son valores orientativos sin validación clínica.
- Las vistas de origen pueden seguir mostrando registros excluidos. El balance no suma calorías de sesiones a las diarias. Las distancias de Fitbit dependen de que metricsSummary entregue milímetros o metros.

## Persistencia y verificación

El documento usuarios_v2/{uid} recibe solo escrituras parciales en activityManager.settings y activityManager.events. El último evento por registro prevalece. Un cambio agrega una decisión y conserva las anteriores. Sin ID se usa fecha, tipo, inicio, duración y ordinal. Si cambian esos campos sin ID estable, hay que revisar la coincidencia. Vigilar el límite de 1 MiB del documento antes de acumular historiales muy extensos.

Pruebas locales desde la raíz con datos sintéticos, Chromium y el emulador aislado con sensors/test-only.rules en 127.0.0.1, puerto 8787. SDK_DIR debe contener app.js y firestore.js de Firebase compat. No desplegar las reglas de ensayo.

    node tests/activity-manager.cjs
    node tests/recovery.cjs
    python -m unittest discover -s tests
    CHROME=/usr/bin/chromium python tests/browser.py
    CHROME=/usr/bin/chromium SDK_DIR=/ruta/sdk python -m tests.emulator
