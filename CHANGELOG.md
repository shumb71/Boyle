## Entreno_V105 · 29/12/2026 · Garmin Trail Analytics

- Descarga automática del FIT original y decodificación con Garmin FIT SDK. Conserva solo referencias compactas y resultados derivados en documentos privados separados; no publica GPX/FIT ni coordenadas.
- Programa → Trail: compara pasadas ascendentes con vueltas registradas sobre puertas fijas. Los informes muestran tiempo, FC y potencia; reconoce dirección, rechaza cruces dudosos y no inventa datos ausentes.
- Planificar Trail por fecha; Hoy y Calendario ofrecen candidatos Garmin tras confirmar las dos fuentes y resolver duplicidades. Vincular completa/parcial, rechazar y deshacer sin avanzar automáticamente el microciclo. El registro local anterior queda intacto.
- Versión, título, manifiesto y caché coherentes. El sincronizador normal no depende del paso FIT opcional. V104 de evaluación funcional permanece separado.
- Validación: pruebas sintéticas y descarga real de una actividad, con ocho pasadas reconocidas. Pendientes: verificación de la primera sincronización privada y comparación con una segunda fecha real.

## vEXT_085 · Boyle Energy Balance 1.0

- Nutrición y Calendario muestran el gasto diario por fuente, la ingesta guardada y las sesiones reconciliadas. Garmin aporta el total y las activas. La parte no activa se estima por diferencia dentro del mismo dispositivo.
- El saldo diario compara el gasto adaptativo de Boyle con la ingesta completa. El día abierto queda fuera del acumulado de 7 o 30 días. El panel indica cuántos días tienen datos suficientes.
- Los entrenamientos se muestran por separado. Se mantienen los objetivos nutricionales, las sincronizaciones y los originales.

## vEXT_084 · 15/12/2026

- Calendario abre la fecha local de hoy y actualiza la selección al llegar datos de Garmin o Fitbit.
- La × de cada registro permite quitarlo de Boyle y de los cálculos. Se puede restaurar en Gestión de actividades → Actividades quitadas. El original y los totales diarios del dispositivo se conservan.

## vEXT_083 · 15/12/2026

- Solo se presentan coincidencias nuevas de Garmin y Fitbit desde las 18:48:12 UTC. Las actividades individuales cuentan sin intervención y las anteriores mantienen el criterio previo de Recovery, incluso al volver a sincronizar.

## vEXT_083-beta.1 · Boyle Activity Manager 1.0

- HOY muestra las coincidencias pendientes. Gestión de actividades permite filtrar el historial, revisar las dos fuentes y cambiar decisiones sin borrar los registros.
- Detección por intervalos UTC, con umbral inicial del 60 % del tramo más corto. Los tramos conectados se revisan juntos. Sin horarios fiables se requieren indicios adicionales y revisión manual.
- Preguntar siempre es el modo inicial. El modo automático solo aplica preferencias en parejas compatibles con inicio y fin conocidos. La gestión manual abre la lista completa.
- Recovery, el calendario y Body Composition usan la selección. Los minutos provisionales proceden de una sola fuente. La carga interna por RPE, el tonelaje de Boyle y las zonas diarias conservan su propio origen.
- Balance energético separa Fitbit, gasto adaptativo, ingesta, déficit y entrenamientos. El objetivo nutricional no aumenta por sesión.
- Preferencias y decisiones en Firebase por usuario. El importador privado de Garmin incorpora ID, fin calculado y distancia. Fitbit recoge la distancia cuando la API la ofrece.

## vEXT_082-beta.1 · 14/12/2026

- Rigidez 0–5 y dolor 0–10 en Hoy, histórico y calentamiento. Se conserva la escala antigua por separado. Para clientes anteriores, pain almacena el máximo entre rigidez y la mitad del dolor redondeada hacia arriba.
- Comparación antes y después por sesión. Un empeoramiento pausa la fuerza. La resolución de rigidez leve aislada permite reconsiderar la fuerza según Recovery, sin activar explosivos. Criterios orientativos en Cómo se calcula.
- Motivos de adaptación y selector de fecha sin superposición.

# Boyle
## vEXT_081-beta.1 · 14 de diciembre de 2026

Preparación según movimientos de la sesión y variantes activas. Seis pares nuevos de imágenes. Ensayo opcional del Hang Clean con pica, sin prescribir kilos.

## vEXT_080-beta.2 · 14 de diciembre de 2026

Dos ilustraciones ampliables por ejercicio de calentamiento, con indicaciones de inicio y final.

## vEXT_080-beta.1 · Calentamiento adaptativo

Una rutina de calentamiento en Entreno, ajustada a la sesión y Recovery. Valoraciones lumbares separadas, temporizador, registro de molestias y aproximaciones opcionales. Se conservan las configuraciones anteriores sin aplicarlas.

## vEXT_079-beta.3 · 14 de diciembre de 2026

Fecha visible al navegar por Recovery. Sueño, medias, cambios y déficit en horas y minutos.

## vEXT_079-beta.2 · 14 de diciembre de 2026

Diagnóstico privado de la última consulta de zonas de Google Health. Sin cambios en las puntuaciones. El flujo Fitbit se ejecuta también al actualizar el recolector en main.

## vEXT_079-beta.1 · Recovery 2.1 en desarrollo

Lectura privada de sensores, control por métrica, sueño observado de 24 y 72 horas y pruebas de Firestore en emulador. Requiere migración antes del despliegue.
Flujos privados de Fitbit y Garmin con comprobación de lectura después de escribir. Pendiente de prueba en main.

## vEXT_078-beta.3 · 13 de diciembre de 2026

Doble indicador, comparación con media personal, déficit acumulado, sensaciones y pauta por actividad. Sin cambios en las fórmulas.



## vEXT_078-beta.2 · 13 de diciembre de 2026

Beta en la aplicación habitual. Se despliegan la interfaz y el motor con lectura de los archivos actuales. Los cambios de recolectores quedan en desarrollo para evitar ampliar el contenido de los archivos públicos.

## vEXT_078-beta.1 · 13 de diciembre de 2026

Rama de desarrollo sobre vEXT_077. Sin despliegue.

- Recovery calcula por separado fisiología y disponibilidad. La valoración lumbar limita la pauta y la pliometría se aplaza.
- Vista por fecha, objetivos de sueño locales, descanso manual, tendencias y estado por métrica.
- Carga de 7, 14 y 28 días, con RPE global opcional al terminar una sesión.
- Importadores con sellos por campo, agrupación del sueño y petición independiente de tiempo en zonas.
- Se conserva Google, el esquema de valoraciones, el refresco visible cada cinco minutos y la integración con Body Composition.
- La vista de Recovery sustituye al antiguo informe de estadísticas por turno. El cambio de turno sigue disponible por fecha. Limitaciones y pruebas en RECOVERY.md.
